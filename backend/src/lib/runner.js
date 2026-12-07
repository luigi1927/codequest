import { execFile } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Laboratorios: ejecución local con tiempo límite y directorio temporal.
// No es un sandbox de grado industrial; está pensado para una app educativa
// que corre en la máquina del estudiante. Aun así bloquea las APIs más
// peligrosas y limita el tiempo y el tamaño de la salida.
const RUN_TIMEOUT_MS = 6_000;
const COMPILE_TIMEOUT_MS = 15_000;
const MAX_CODE_LENGTH = 20_000;
const MAX_OUTPUT = 12_000;

const IS_WINDOWS = process.platform === 'win32';
const EXE = IS_WINDOWS ? '.exe' : '';
const PATH_SEP = IS_WINDOWS ? ';' : ':';

const CSC_CANDIDATES = [
  process.env.CSC_BIN,
  IS_WINDOWS ? 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe' : null,
  IS_WINDOWS ? 'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe' : null,
  '/usr/bin/mcs',
  '/usr/local/bin/mcs',
].filter(Boolean);

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const TOOLS_DIR = path.join(REPO_ROOT, '.tools');

function findJdk() {
  if (process.env.JAVA_HOME) {
    const javacPath = path.join(process.env.JAVA_HOME, 'bin', `javac${EXE}`);
    if (existsSync(javacPath)) return process.env.JAVA_HOME;
  }
  if (!IS_WINDOWS) {
    const systemJdks = ['/usr/lib/jvm'];
    for (const root of systemJdks) {
      try {
        const found = readdirSync(root, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => path.join(root, entry.name))
          .find((dir) => existsSync(path.join(dir, 'bin', 'javac')));
        if (found) return found;
      } catch {
        // Sin JDK del sistema.
      }
    }
  }
  try {
    const local = readdirSync(TOOLS_DIR, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith('jdk-'))
      .map((entry) => path.join(TOOLS_DIR, entry.name))
      .find((dir) => existsSync(path.join(dir, 'bin', `javac${EXE}`)));
    if (local) return local;
  } catch {
    // Sin carpeta .tools: se intenta el JDK del sistema.
  }
  return null;
}

const BLOCKED = {
  csharp: [
    /\bSystem\.Diagnostics\b/,
    /\bSystem\.Net\b/,
    /\bSystem\.Reflection\b/,
    /\bSystem\.Runtime\.InteropServices\b/,
    /\bMicrosoft\.Win32\b/,
    /\bAppDomain\b/,
    /\bEnvironment\.Exit\b/,
    /\bProcess(Start|\.Start)?\b/,
    /\bDllImport\b/,
    /\bunsafe\b/,
  ],
  python: [
    /\b(import|from)\s+(subprocess|socket|ctypes|multiprocessing|http|urllib|requests|ftplib|telnetlib|smtplib)\b/,
    /\b__import__\b/,
    /\bos\.(system|popen|exec|spawn|fork|kill|environ|chdir|remove|unlink|rmdir|removedirs|rename)\b/,
    /\bshutil\.(rmtree|move)\b/,
  ],
  java: [
    /\bRuntime\s*\.\s*getRuntime\b/,
    /\bProcessBuilder\b/,
    /\bSystem\s*\.\s*exit\b/,
    /\bSystem\s*\.\s*getenv\b/,
    /\bClass\s*\.\s*forName\b/,
    /\bjava\s*\.\s*(net|nio\s*\.\s*file|io\s*\.\s*File)\b/,
    /\bFiles\s*\./,
    /\bUnsafe\b/,
  ],
};

const VALIDATE_LANGUAGES = new Set([
  'spring-boot',
  'spring-security',
  'spring-data-jpa',
  'hibernate',
  'maven',
  'gradle',
  'angular',
  'angular-microfrontends',
  'react',
  'nestjs',
]);

function findCompiler() {
  return CSC_CANDIDATES.find((candidate) => existsSync(candidate)) ?? null;
}

function cleanOutput(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_OUTPUT);
}

function normalizeComparisonText(value) {
  return cleanOutput(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2019]/g, "'")
    .toLowerCase();
}

function blockedReason(language, code) {
  const rules = BLOCKED[language] ?? [];
  return rules.some((rule) => rule.test(code))
    ? 'Por seguridad, este laboratorio no permite usar APIs del sistema (procesos, red, reflexión o acceso al entorno).'
    : null;
}

function run(command, args, options) {
  return new Promise((resolve) => {
    execFile(
      command,
      args,
      {
        encoding: 'utf8',
        windowsHide: true,
        maxBuffer: 256 * 1024,
        ...options,
      },
      (error, stdout, stderr) => {
        resolve({
          error,
          stdout: stdout ?? '',
          stderr: stderr ?? '',
          timedOut: Boolean(error?.killed) || error?.signal === 'SIGTERM',
        });
      },
    );
  });
}

async function runPython(code, workdir) {
  await writeFile(path.join(workdir, 'main.py'), code, 'utf8');
  const python = process.env.PYTHON_BIN || (IS_WINDOWS ? 'python' : 'python3');
  return run(python, ['-I', '-X', 'utf8', '-u', 'main.py'], {
    cwd: workdir,
    timeout: RUN_TIMEOUT_MS,
    env: {
      PATH: process.env.PATH,
      ...(IS_WINDOWS ? { SystemRoot: process.env.SystemRoot } : {}),
      TEMP: workdir,
      TMP: workdir,
      PYTHONIOENCODING: 'utf-8',
      PYTHONUTF8: '1',
    },
  });
}

async function runCsharp(code, workdir) {
  const compiler = findCompiler();
  if (!compiler) {
    return {
      stdout: '',
      stderr: 'No se encontró el compilador de C# (csc.exe o mcs) en esta máquina.',
      timedOut: false,
      compileFailed: true,
    };
  }

  await writeFile(path.join(workdir, 'Program.cs'), code, 'utf8');
  const exe = path.join(workdir, `program${EXE}`);

  const compileArgs = IS_WINDOWS
    ? [
        '/nologo',
        '/target:exe',
        `/out:${exe}`,
        '/codepage:65001',
        '/r:System.Web.Extensions.dll',
        'Program.cs',
      ]
    : [
        '-nologo',
        `-out:${exe}`,
        '-codepage:65001',
        '-r:System.Web.Extensions.dll',
        'Program.cs',
      ];

  const compile = await run(compiler, compileArgs, {
    cwd: workdir,
    timeout: COMPILE_TIMEOUT_MS,
    env: {
      PATH: process.env.PATH,
      ...(IS_WINDOWS ? { SystemRoot: process.env.SystemRoot } : { LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', LC_CTYPE: 'C.UTF-8' }),
    },
  });

  if (!existsSync(exe)) {
    return {
      stdout: compile.stdout,
      stderr: compile.stderr || compile.stdout,
      timedOut: compile.timedOut,
      compileFailed: true,
    };
  }

  if (IS_WINDOWS) {
    // chcp 65001 hace que la consola de .NET escriba UTF-8 aunque el programa
    // no configure Console.OutputEncoding.
    return run('cmd.exe', ['/d', '/s', '/c', `chcp 65001>nul & "${exe}"`], {
      cwd: workdir,
      timeout: RUN_TIMEOUT_MS,
      windowsVerbatimArguments: true,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: workdir, TMP: workdir },
    });
  }

  return run(process.env.MONO_BIN || 'mono', [exe], {
    cwd: workdir,
    timeout: RUN_TIMEOUT_MS,
    env: {
      PATH: process.env.PATH,
      TEMP: workdir,
      TMP: workdir,
      LANG: 'C.UTF-8',
      LC_ALL: 'C.UTF-8',
      LC_CTYPE: 'C.UTF-8',
    },
  });
}

async function runJava(code, workdir) {
  const jdk = findJdk();
  if (!jdk) {
    return {
      stdout: '',
      stderr: 'No se encontró un JDK en esta máquina. Coloca el JDK en la carpeta .tools del proyecto o define JAVA_HOME.',
      timedOut: false,
      compileFailed: true,
    };
  }

  const javac = path.join(jdk, 'bin', `javac${EXE}`);
  const java = path.join(jdk, 'bin', `java${EXE}`);
  await writeFile(path.join(workdir, 'Main.java'), code, 'utf8');

  const compile = await run(
    javac,
    ['-encoding', 'UTF-8', '-J-Dfile.encoding=UTF-8', '-d', workdir, 'Main.java'],
    {
      cwd: workdir,
      timeout: COMPILE_TIMEOUT_MS,
      env: {
        PATH: `${path.join(jdk, 'bin')}${PATH_SEP}${process.env.PATH}`,
        ...(IS_WINDOWS ? { SystemRoot: process.env.SystemRoot } : {}),
      },
    },
  );

  if (compile.error) {
    return {
      stdout: compile.stdout,
      stderr: compile.stderr || compile.stdout,
      timedOut: compile.timedOut,
      compileFailed: true,
    };
  }

  return run(
    java,
    ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8', '-cp', workdir, 'Main'],
    {
      cwd: workdir,
      timeout: RUN_TIMEOUT_MS,
      env: {
        PATH: `${path.join(jdk, 'bin')}${PATH_SEP}${process.env.PATH}`,
        ...(IS_WINDOWS ? { SystemRoot: process.env.SystemRoot } : {}),
        TEMP: workdir,
        TMP: workdir,
      },
    },
  );
}

function normalizeLine(line) {
  return line
    .replace(/\/\/.*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Las pistas del editor vienen comentadas. Si no quitamos los comentarios,
// un archivo con la solución copiada en comentarios pasaría la validación.
function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .map((line) => line.replace(/^\s*(\/\/|#).*$/, ''))
    .join('\n');
}

// Los laboratorios de frameworks se validan como proyecto: el estudiante debe
// incluir las piezas clave del archivo de referencia (anotaciones, imports,
// dependencias y estructura). No se ejecuta un servidor completo.
function validateProject(code, solution) {
  const cleanCode = stripComments(code);
  if (!cleanCode.trim() || !solution) {
    return { ok: false, output: '', error: 'Escribe el archivo del proyecto antes de validar.' };
  }

  const cleanSolution = stripComments(solution);
  const solutionLines = cleanSolution
    .split('\n')
    .map(normalizeLine)
    .filter((line) => line.length > 8 && !line.startsWith('*'));

  const compactCode = cleanCode.replace(/\s+/g, ' ');
  const required = solutionLines;
  const matches = required.filter((line) => compactCode.includes(line.replace(/\s+/g, ' ')));
  const ratio = required.length === 0 ? 1 : matches.length / required.length;
  const annotations = [...cleanSolution.matchAll(/@[A-Za-z][\w.]*/g)].map((match) => match[0]);
  const missingAnnotations = [...new Set(annotations)].filter((annotation) => !cleanCode.includes(annotation));

  const imports = [...cleanSolution.matchAll(/^\s*import\s+([^;]+);/gm)].map((match) => match[1].trim());
  const missingImports = imports.filter((moduleName) => !cleanCode.includes(moduleName));

  const tags = [...cleanSolution.matchAll(/<([a-zA-Z][\w.-]*)>/g)].map((match) => match[1]);
  const missingTags = [...new Set(tags)].filter((tag) => !cleanCode.includes(`<${tag}`));

  const missing = [...missingAnnotations, ...missingImports, ...missingTags];
  const enoughLines = ratio >= 0.5;

  if ((!enoughLines || missing.length > 0) && cleanCode.trim().length > 0) {
    const detail = [];
    if (!enoughLines) {
      detail.push(`Faltan piezas del archivo: ${matches.length}/${required.length} líneas clave.`);
    }
    if (missing.length) detail.push(`No encuentro: ${missing.slice(0, 8).join(', ')}.`);
    return {
      ok: false,
      output: '',
      error: `${detail.join(' ')} Revisa la estructura y vuelve a intentarlo.`,
    };
  }

  return { ok: true, output: '✅ Validación superada', error: null, durationMs: 0 };
}

export async function runCode(language, code, options = {}) {
  if (typeof code !== 'string' || !code.trim()) {
    return { ok: false, output: '', error: 'Escribe algo de código antes de ejecutar.', stage: 'input' };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { ok: false, output: '', error: 'El código es demasiado largo para el laboratorio.', stage: 'input' };
  }

  if (language === 'validate') {
    const validation = validateProject(code, options.solution);
    return {
      ...validation,
      stage: validation.ok ? 'done' : 'input',
      timedOut: false,
      durationMs: 0,
    };
  }

  const blocked = blockedReason(language, code);
  if (blocked) return { ok: false, output: '', error: blocked, stage: 'input' };

  if (!['csharp', 'python', 'java'].includes(language)) {
    return { ok: false, output: '', error: 'Lenguaje no soportado en el laboratorio.', stage: 'input' };
  }

  const workdir = await mkdtemp(path.join(tmpdir(), 'codequest-'));
  const startedAt = Date.now();

  try {
    const result =
      language === 'csharp'
        ? await runCsharp(code, workdir)
        : language === 'java'
          ? await runJava(code, workdir)
          : await runPython(code, workdir);
    const output = cleanOutput(result.stdout);
    const error = cleanOutput(result.stderr);
    const timedOut = Boolean(result.timedOut);
    const compileFailed = Boolean(result.compileFailed);

    return {
      ok: !timedOut && !compileFailed && !result.error && !error,
      output,
      error: timedOut
        ? 'El programa tardó demasiado y se detuvo. Revisa si tienes un bucle infinito.'
        : compileFailed
          ? 'El código no compiló. Revisa los errores de abajo.'
          : error || null,
      stage: compileFailed ? 'compile' : timedOut || result.error ? 'run' : 'done',
      timedOut,
      durationMs: Date.now() - startedAt,
    };
  } finally {
    await rm(workdir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export function outputMatches(actual, expected) {
  return normalizeComparisonText(actual) === normalizeComparisonText(expected);
}

export { cleanOutput };
