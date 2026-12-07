// Fábrica de currículos para las tecnologías añadidas. Cada tecnología declara
// 30 módulos con cuatro temas explicados y un ejemplo real. La fábrica genera
// los dos niveles, las cuatro lecciones, los ocho retos y los dos laboratorios
// que exige el resto de la aplicación. Así el contenido queda homogéneo y
// cualquier tecnología nueva solo necesita su archivo de datos.

function parseTopics(raw) {
  // El separador es |, pero algunos textos usan || o | dentro de una
  // explicación. Solo abrimos un tema nuevo cuando el fragmento trae título::body.
  const parts = raw.split('|');
  const entries = [];
  for (const part of parts) {
    if (entries.length === 0 || part.includes('::')) entries.push(part);
    else entries[entries.length - 1] += `|${part}`;
  }
  return entries.map((entry) => {
    const separator = entry.indexOf('::');
    const title = separator === -1 ? entry : entry.slice(0, separator);
    const body = separator === -1 ? '' : entry.slice(separator + 2);
    return { title: title.trim(), body: body.trim() };
  });
}

function linesOf(code) {
  return code
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function windowOf(lines, index, size = 5) {
  const usable = lines.filter((line) => line.length > 3);
  if (usable.length <= size) return usable;
  const start = (index * 3) % Math.max(1, usable.length - size);
  return usable.slice(start, start + size);
}

function fillToken(window) {
  const joined = window.join(' ');
  const counts = new Map();
  for (const match of joined.matchAll(/@?[A-Za-z_][A-Za-z0-9_.-]{2,}/g)) {
    counts.set(match[0], (counts.get(match[0]) ?? 0) + 1);
  }
  const stop = new Set([
    'public',
    'private',
    'static',
    'void',
    'class',
    'return',
    'import',
    'from',
    'const',
    'let',
    'function',
    'true',
    'false',
    'null',
    'this',
    'new',
  ]);
  const candidates = [...counts.entries()]
    .filter(([token, count]) => count === 1 && token.length >= 3 && !stop.has(token))
    .map(([token]) => token)
    .sort((a, b) => {
      const aScore = (a.startsWith('@') ? 4 : 0) + (/[A-Z]/.test(a) ? 2 : 0) + a.length / 20;
      const bScore = (b.startsWith('@') ? 4 : 0) + (/[A-Z]/.test(b) ? 2 : 0) + b.length / 20;
      return bScore - aScore;
    });
  return candidates[0] ?? null;
}

function buildLesson(topic, context) {
  const { techName, moduleTitle, example, fence, index, pitfalls, runner } = context;
  const isValidation = runner === 'validate';
  const codeLines = linesOf(example);
  const segment =
    index === 1
      ? codeLines.slice(0, Math.max(2, Math.ceil(codeLines.length * 0.7))).join('\n')
      : index === 2
        ? codeLines.slice(Math.max(0, Math.floor(codeLines.length * 0.25))).join('\n')
        : example.trim();

  const practice = isValidation
    ? 'Este ejemplo se valida como archivo de proyecto: importa la estructura, las anotaciones y las dependencias, no solo el texto.'
    : 'Copia el ejemplo en el editor del laboratorio, ejecútalo y compara la salida con la tarjeta amarilla antes de modificarlo.';

  return `## ${topic.title}

${topic.body}

En **${techName}** este concepto aparece dentro de «${moduleTitle}». ${context.intro}

### Cómo se ve

\`\`\`${fence}
${segment}
\`\`\`

### Paso a paso

1. Lee la primera línea y localiza la pieza que abre el bloque (clase, función, etiqueta o configuración).
2. Sigue el flujo de arriba abajo y fíjate qué valor entra y qué valor sale.
3. Ejecuta o valida el ejemplo; si falla, revisa primero los nombres y la puntuación.
4. Cambia un valor pequeño y predice el resultado antes de volver a ejecutar.

> **Ojo con esto:** ${pitfalls[index % pitfalls.length]}

### Tu turno

${practice}

**Idea clave:** ${topic.body}`;
}

function buildChallenges(example, moduleTitle, index) {
  const lines = linesOf(example);
  const window = windowOf(lines, index);
  const token = fillToken(window);
  const challenges = [];

  if (window.length >= 2) {
    const sentence = window.slice(0, 4).join(' ').replace(/`/g, '');
    challenges.push({
      type: 'order_code',
      question: `Ordena las piezas para reconstruir este fragmento de «${moduleTitle}».`,
      pieces: window,
      explanation: `El orden correcto mantiene la estructura de «${moduleTitle}»: ${sentence.slice(0, 140)}…`,
    });
  }

  if (token) {
    const snippet = window.join('\n').replace(token, '___');
    challenges.push({
      type: 'code_fill',
      question: `Completa el hueco con el token exacto que falta:\n${snippet}`,
      answer: token,
      explanation: `El token «${token}» es la pieza que cierra esta instrucción del módulo «${moduleTitle}».`,
    });
  } else {
    challenges.push({
      type: 'code_fill',
      question: `Escribe la primera palabra clave del ejemplo del módulo «${moduleTitle}».`,
      answer: (window[0] ?? 'class').split(/\s+/)[0],
      explanation: 'La primera palabra clave abre la estructura del ejemplo.',
    });
  }

  return challenges.slice(0, 2);
}

function starterFor(module, guide, runner, fromScratch = false) {
  const lines = linesOf(module.example);
  const hints = fromScratch
    ? ''
    : lines
        .slice(0, 4)
        .map((line) => `// ${line.slice(0, 76)}`)
        .join('\n');

  if (runner === 'validate') {
    return `// ${module.title}\n// Objetivo: ${module.description}\n// Pistas: revisa las anotaciones, imports y etiquetas del ejemplo.\n${hints ? `\n${hints}\n` : ''}\n// Escribe aquí el archivo completo del proyecto.\n`;
  }

  if (runner === 'java') {
    return `public class Main {\n    public static void main(String[] args) {\n        // ${guide}\n${hints
      .split('\n')
      .filter(Boolean)
      .map((line) => `        ${line}`)
      .join('\n')}\n    }\n}\n`;
  }

  return `# ${module.title}\n# ${guide}\n${hints}\n`;
}

export function makeTechCurriculum(config) {
  if (!Array.isArray(config.modules) || config.modules.length < 30) {
    throw new Error(`${config.name} necesita al menos 30 módulos`);
  }

  const plan = [];
  const modules = [];

  config.modules.forEach((raw, moduleIndex) => {
    const [title, description, topicsRaw, example] = raw;
    const topics = parseTopics(topicsRaw);
    if (topics.length !== 4) {
      throw new Error(`El módulo ${config.key}-${moduleIndex + 1} necesita 4 temas`);
    }
    if (!example || !example.trim()) {
      throw new Error(`El módulo ${config.key}-${moduleIndex + 1} necesita un ejemplo`);
    }

    const moduleKey = `${config.prefix}-m${moduleIndex + 1}`;
    const levelAKey = `${moduleKey}-a`;
    const levelBKey = `${moduleKey}-b`;

    const lessons = topics.map((topic, index) => ({
      title: topic.title,
      contentMarkdown: buildLesson(topic, {
        techName: config.name,
        moduleTitle: title,
        example,
        fence: config.fence,
        index,
        pitfalls: config.pitfalls,
        intro: config.intro,
        runner: config.runner,
      }),
      challenges: buildChallenges(example, title, index),
    }));

    const guide = `Objetivo: ${description}`;
    const validation = config.runner === 'validate';
    const expected = validation ? '✅ Validación superada' : '';
    const instructions = `**Objetivo:** ${description}

**Qué vas a practicar:** ${topics.map((topic) => topic.title).join(' · ')}.

**Pasos:**
1. Lee el ejemplo de la lección y localiza la estructura principal.
2. Escribe el archivo en el editor siguiendo el orden de la explicación.
3. ${validation ? 'Pulsa «Ejecutar» para validar anotaciones, imports y estructura.' : 'Pulsa «Ejecutar» y corrige los errores de compilación si aparecen.'}
4. Comprueba la salida y solo entonces pulsa «Comprobar misión».

**Salida esperada:**
\`\`\`
{{salida}}
\`\`\``;

    modules.push({
      key: moduleKey,
      runner: config.runner,
      levels: [levelAKey, levelBKey].map((levelKey, levelIndex) => ({
        key: levelKey,
        lessons: levelIndex === 0 ? lessons.slice(0, 2) : lessons.slice(2),
        lab: {
          title: `Laboratorio: ${title}${levelIndex === 1 ? ' desde cero' : ''}`,
          instructions,
          starterCode: starterFor(
            { title, description, example },
            guide,
            config.runner,
            levelIndex === 1,
          ),
          solutionCode: example,
          expectedOutput: expected,
          runner: config.runner,
        },
      })),
    });

    plan.push({
      key: moduleKey,
      language: config.language,
      title,
      description,
      kind: 'language',
      levels: [
        { key: levelAKey, title: topics[0].title, description: topics[0].body },
        { key: levelBKey, title: topics[2].title, description: topics[2].body },
      ],
    });
  });

  return { plan, modules };
}
