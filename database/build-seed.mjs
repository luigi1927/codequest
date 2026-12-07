// Genera database/seed.sql a partir del plan de currículo y los archivos de
// contenido. El seed generado es el artefacto que se importa a MySQL.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCode } from '../backend/src/lib/runner.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = async (name) =>
  JSON.parse(await readFile(path.join(here, name), 'utf8'));

const plan = await readJson('curriculum-plan.json');
const contentFiles = [
  'content/csharp-a.mjs',
  'content/csharp-b.mjs',
  'content/python-c.mjs',
  'content/python-d.mjs',
];
const techFiles = [
  'content/tech/java.mjs',
  'content/tech/spring-boot.mjs',
  'content/tech/spring-security.mjs',
  'content/tech/spring-data-jpa.mjs',
  'content/tech/hibernate.mjs',
  'content/tech/maven.mjs',
  'content/tech/gradle.mjs',
  'content/tech/angular.mjs',
  'content/tech/angular-microfrontends.mjs',
  'content/tech/react.mjs',
  'content/tech/nestjs.mjs',
];
const contentModules = new Map();

for (const file of [...contentFiles, ...techFiles]) {
  const data = (await import(new URL(file, import.meta.url))).default;
  if (data.plan) plan.push(...data.plan);
  for (const module of data.modules ?? []) {
    if (contentModules.has(module.key)) throw new Error(`Módulo duplicado: ${module.key}`);
    contentModules.set(module.key, module);
  }
}

const sqlString = (value) => {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "''")
    .replace(/\u0000/g, '')}'`;
};
const sqlJson = (value) => sqlString(JSON.stringify(value));

const languages = [
  { id: 1, key: 'csharp', name: 'C# / .NET', slug: 'csharp-dotnet', icon: '💜', prefix: 'cs', runner: 'csharp', legacy: true },
  { id: 2, key: 'python', name: 'Python', slug: 'python', icon: '🐍', prefix: 'py', runner: 'python', legacy: true },
  { id: 3, key: 'java', name: 'Java 8+', slug: 'java', icon: '☕', prefix: 'java', runner: 'java' },
  { id: 4, key: 'springboot', name: 'Spring Boot', slug: 'spring-boot', icon: '🌱', prefix: 'sb', runner: 'validate' },
  { id: 5, key: 'springsecurity', name: 'Spring Security', slug: 'spring-security', icon: '🔐', prefix: 'sec', runner: 'validate' },
  { id: 6, key: 'springdatajpa', name: 'Spring Data JPA', slug: 'spring-data-jpa', icon: '🗄️', prefix: 'jpa', runner: 'validate' },
  { id: 7, key: 'hibernate', name: 'Hibernate', slug: 'hibernate', icon: '🐻', prefix: 'hib', runner: 'validate' },
  { id: 8, key: 'maven', name: 'Maven', slug: 'maven', icon: '📦', prefix: 'mvn', runner: 'validate' },
  { id: 9, key: 'gradle', name: 'Gradle', slug: 'gradle', icon: '🐘', prefix: 'grad', runner: 'validate' },
  { id: 10, key: 'angular', name: 'Angular', slug: 'angular', icon: '🅰️', prefix: 'ng', runner: 'validate' },
  { id: 11, key: 'angularmicrofrontends', name: 'Angular Microfrontends', slug: 'angular-microfrontends', icon: '🧩', prefix: 'mfe', runner: 'validate' },
  { id: 12, key: 'react', name: 'React', slug: 'react', icon: '⚛️', prefix: 'react', runner: 'validate' },
  { id: 13, key: 'nestjs', name: 'NestJS', slug: 'nestjs', icon: '🐈', prefix: 'nest', runner: 'validate' },
];

const moduleRows = [];
const levelRows = [];
const lessonRows = [];
const challengeRows = [];
const labRows = [];
const levelByKey = new Map();
const moduleByKey = new Map();

let moduleId = 0;
let levelId = 0;
let lessonId = 0;
let challengeId = 0;
let labId = 0;
const moduleOrder = new Map();

function seededShuffle(items, seed) {
  const copy = [...items];
  let state = seed * 2654435761 + 12345;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOrderAnswer(pieces, seed) {
  const tagged = pieces.map((piece, index) => ({ piece, index }));
  const shuffled = seededShuffle(tagged, seed);
  const answer = tagged
    .map((entry) => shuffled.findIndex((candidate) => candidate.index === entry.index))
    .join(',');
  return { options: shuffled.map((entry) => entry.piece), answer };
}

for (const modulePlan of plan) {
  const content = contentModules.get(modulePlan.key);
  if (!content) throw new Error(`Falta el contenido del módulo ${modulePlan.key}`);

  const language = languages.find((entry) => entry.key === modulePlan.language);
  if (!language) throw new Error(`Lenguaje desconocido en ${modulePlan.key}`);
  const languageOrder = (moduleOrder.get(language.key) ?? 0) + 1;
  moduleOrder.set(language.key, languageOrder);

  moduleId += 1;
  moduleByKey.set(modulePlan.key, moduleId);
  moduleRows.push({
    id: moduleId,
    languageId: language.id,
    title: modulePlan.title,
    description: modulePlan.description,
    kind: modulePlan.kind,
    orderIndex: plan.indexOf(modulePlan) + 1,
  });

  if ((content.levels ?? []).length !== modulePlan.levels.length) {
    throw new Error(`El módulo ${modulePlan.key} debe tener ${modulePlan.levels.length} niveles`);
  }

  for (const [levelIndex, levelPlan] of modulePlan.levels.entries()) {
    const levelContent = content.levels.find((level) => level.key === levelPlan.key);
    if (!levelContent) throw new Error(`Falta el nivel ${levelPlan.key}`);

    levelId += 1;
    levelByKey.set(levelPlan.key, levelId);
    levelRows.push({
      id: levelId,
      moduleId,
      title: levelPlan.title,
      description: levelPlan.description,
      orderIndex: levelIndex,
      xpReward: 100 + (languageOrder - 1) * 6 + levelIndex * 12,
      coinReward: 50 + (languageOrder - 1) * 4 + levelIndex * 6,
    });

    if ((levelContent.lessons ?? []).length !== 2) {
      throw new Error(`El nivel ${levelPlan.key} debe tener 2 lecciones`);
    }

    for (const [lessonIndex, lesson] of levelContent.lessons.entries()) {
      lessonId += 1;
      lessonRows.push({
        id: lessonId,
        levelId,
        title: lesson.title,
        content: lesson.contentMarkdown,
        orderIndex: lessonIndex,
      });

      if ((lesson.challenges ?? []).length !== 2) {
        throw new Error(`La lección "${lesson.title}" debe tener 2 retos`);
      }

      for (const challenge of lesson.challenges) {
        challengeId += 1;
        const base = {
          id: challengeId,
          lessonId,
          type: challenge.type,
          question: challenge.question,
          explanation: challenge.explanation,
        };

        if (challenge.type === 'multiple_choice') {
          if (!Array.isArray(challenge.options) || challenge.options.length !== 4) {
            throw new Error(`El reto ${challengeId} necesita 4 opciones`);
          }
          if (!Number.isInteger(challenge.answerIndex) || challenge.answerIndex < 0 || challenge.answerIndex > 3) {
            throw new Error(`El reto ${challengeId} tiene answerIndex inválido`);
          }
          challengeRows.push({
            ...base,
            options: challenge.options,
            answer: String(challenge.answerIndex),
          });
        } else if (challenge.type === 'order_code') {
          if (!Array.isArray(challenge.pieces) || challenge.pieces.length < 2) {
            throw new Error(`El reto ${challengeId} necesita piezas para ordenar`);
          }
          const ordered = buildOrderAnswer(challenge.pieces, challengeId);
          challengeRows.push({ ...base, options: ordered.options, answer: ordered.answer });
        } else if (challenge.type === 'code_fill') {
          if (!challenge.answer) throw new Error(`El reto ${challengeId} necesita respuesta`);
          challengeRows.push({ ...base, options: null, answer: challenge.answer });
        } else {
          throw new Error(`Tipo de reto desconocido en ${challengeId}: ${challenge.type}`);
        }
      }
    }

    if (!levelContent.lab) throw new Error(`El nivel ${levelPlan.key} no tiene laboratorio`);
    labId += 1;
    labRows.push({
      id: labId,
      levelId,
      title: levelContent.lab.title,
      instructions: levelContent.lab.instructions,
      starterCode: levelContent.lab.starterCode,
      solutionCode: levelContent.lab.solutionCode,
      expectedOutput: levelContent.lab.expectedOutput,
      runner: levelContent.lab.runner ?? language.runner,
    });
  }
}

// La salida esperada de los laboratorios ejecutables se calcula una sola vez
// ejecutando la solución. La caché evita recompilar en cada regeneración.
const cachePath = path.join(here, '.lab-cache.json');
let outputCache = {};
try {
  outputCache = JSON.parse(await readFile(cachePath, 'utf8'));
} catch {
  outputCache = {};
}

for (const lab of labRows) {
  if (!lab.expectedOutput) {
    if (lab.runner === 'validate') {
      lab.expectedOutput = '✅ Validación superada';
    } else {
      const cacheKey = createHash('sha256')
        .update(`${lab.runner}:${lab.solutionCode}`)
        .digest('hex');
      if (!outputCache[cacheKey]) {
        const result = await runCode(lab.runner, lab.solutionCode);
        if (!result.ok || !result.output) {
          throw new Error(
            `La solución del laboratorio «${lab.title}» no se ejecutó: ${result.error ?? 'sin salida'}`,
          );
        }
        outputCache[cacheKey] = result.output;
        console.log(`Ejecutado ${lab.runner}: ${lab.title}`);
      }
      lab.expectedOutput = outputCache[cacheKey];
    }
  }
  lab.instructions = lab.instructions.replace('{{salida}}', lab.expectedOutput);
}

await writeFile(cachePath, `${JSON.stringify(outputCache, null, 2)}\n`, 'utf8');

// Cadena de desbloqueo: dentro de un módulo y entre módulos del mismo lenguaje.
// Las dos ramas de arquitectura cuelgan del último nivel de lenguaje.
const languageModules = (languageKey) =>
  plan.filter((module) => module.language === languageKey).map((module) => module.key);

const languageChain = {};
for (const language of languages) {
  const keys = languageModules(language.key);
  const languageOnly = keys.filter((key) => plan.find((module) => module.key === key).kind === 'language');
  const archModules = keys.filter((key) => plan.find((module) => module.key === key).kind === 'architecture');

  let previousLevelId = null;
  for (const moduleKey of languageOnly) {
    const moduleLevels = levelRows.filter((level) => level.moduleId === moduleByKey.get(moduleKey));
    moduleLevels.forEach((level, index) => {
      level.requiredLevelId = index === 0 ? previousLevelId : moduleLevels[index - 1].id;
    });
    previousLevelId = moduleLevels[moduleLevels.length - 1].id;
  }

  for (const moduleKey of archModules) {
    const moduleLevels = levelRows.filter((level) => level.moduleId === moduleByKey.get(moduleKey));
    moduleLevels.forEach((level, index) => {
      level.requiredLevelId = index === 0 ? previousLevelId : moduleLevels[index - 1].id;
    });
  }

  languageChain[language.prefix] = {
    languageOnly,
    archModules,
    lastLanguageLevelId: previousLevelId,
  };
}

const pathRows = [];
const pathModuleRows = [];
let pathId = 0;

const pathCopy = {
  java: ['Java desde cero', 'Sintaxis, POO, colecciones, genéricos, streams, concurrencia y pruebas con Java 8+.'],
  springboot: ['Spring Boot desde cero', 'APIs REST, inyección de dependencias, configuración, validación, pruebas y despliegue.'],
  springsecurity: ['Seguridad con Spring Security', 'Autenticación, autorización, JWT, OAuth2 y protección de APIs reales.'],
  springdatajpa: ['Datos con Spring Data JPA', 'Entidades, repositorios, consultas, paginación, transacciones y auditoría.'],
  hibernate: ['Hibernate a fondo', 'Mapeo objeto-relacional, ciclos de vida, cachés, consultas y rendimiento.'],
  maven: ['Maven: construye y publica', 'Estructura de proyectos, ciclos de vida, dependencias, plugins y multi-módulo.'],
  gradle: ['Gradle: builds modernos', 'Kotlin DSL, tareas, plugins, dependencias, builds incrementales y publicación.'],
  angular: ['Angular desde cero', 'Componentes, rutas, formularios, signals, HTTP, pruebas y rendimiento.'],
  angularmicrofrontends: ['Microfrontends con Angular', 'Module Federation, contratos, shells, comunicación y despliegue independiente.'],
  react: ['React desde cero', 'Componentes, hooks, estado, rutas, formularios, pruebas y patrones de composición.'],
  nestjs: ['NestJS: backend con TypeScript', 'Módulos, controladores, servicios, validación, TypeORM, pruebas y seguridad.'],
};

for (const language of languages) {
  const chain = languageChain[language.prefix];
  const [baseTitle, baseDescription] = pathCopy[language.key] ?? [
    language.prefix === 'cs' ? 'C# desde cero' : 'Python desde cero',
    language.prefix === 'cs'
      ? 'El lenguaje completo, de variables y tipos hasta async, LINQ y pruebas.'
      : 'El lenguaje completo, de variables y listas hasta decoradores, async y pruebas.',
  ];
  const variants = [
    {
      architecture: null,
      title: baseTitle,
      description: baseDescription,
      icon: language.icon,
      modules: chain.languageOnly,
    },
  ];

  if (language.legacy) {
    variants.push(
      {
        architecture: 'hexagonal',
        title: `${language.name} + Hexagonal`,
        description: 'Aprende el lenguaje a fondo y protege tu dominio con puertos y adaptadores.',
        icon: '🏰',
        modules: [...chain.languageOnly, `${language.prefix}-hexagonal`],
      },
      {
        architecture: 'clean',
        title: `${language.name} + Clean Architecture`,
        description: 'El lenguaje completo y la regla de dependencia de Clean Architecture.',
        icon: '🧱',
        modules: [...chain.languageOnly, `${language.prefix}-clean`],
      },
    );
  }

  for (const variant of variants) {
    pathId += 1;
    pathRows.push({
      id: pathId,
      languageId: language.id,
      architecture: variant.architecture,
      title: variant.title,
      description: variant.description,
      icon: variant.icon,
      orderIndex: pathId - 1,
    });
    variant.modules.forEach((moduleKey, index) => {
      pathModuleRows.push({ pathId, moduleId: moduleByKey.get(moduleKey), orderIndex: index });
    });
  }
}

const avatarItems = [
  ['corto', 'hair', 'Corto', 0, '💇', 0],
  ['largo', 'hair', 'Melena', 0, '💇', 1],
  ['picos', 'hair', 'Picos', 40, '⚡', 2],
  ['mono', 'hair', 'Moño', 60, '🎀', 3],
  ['afro', 'hair', 'Afro', 80, '🌟', 4],
  ['rayos', 'hair', 'Rayos', 100, '⚡', 5],
  ['camiseta', 'outfit', 'Camiseta', 0, '👕', 0],
  ['sudadera', 'outfit', 'Sudadera', 0, '🧥', 1],
  ['tunica', 'outfit', 'Túnica', 50, '🥋', 2],
  ['chaqueta', 'outfit', 'Chaqueta', 70, '🧥', 3],
  ['traje-espacial', 'outfit', 'Traje espacial', 120, '🚀', 4],
  ['ninja', 'outfit', 'Ninja', 90, '🥷', 5],
  ['peto', 'armor', 'Peto de cuero', 80, '🦺', 0],
  ['hierro', 'armor', 'Armadura de hierro', 140, '🛡️', 1],
  ['dorada', 'armor', 'Armadura dorada', 220, '🏅', 2],
  ['cristal', 'armor', 'Armadura de cristal', 300, '💎', 3],
  ['gafas', 'accessory', 'Gafas', 0, '👓', 0],
  ['auriculares', 'accessory', 'Auriculares', 40, '🎧', 1],
  ['mascara', 'accessory', 'Máscara', 60, '🎭', 2],
  ['corona', 'accessory', 'Corona', 250, '👑', 3],
  ['gafas-sol', 'accessory', 'Gafas de sol', 90, '🕶️', 4],
  ['chispas', 'aura', 'Aura de chispas', 60, '✨', 0],
  ['fuego', 'aura', 'Aura de fuego', 120, '🔥', 1],
  ['hielo', 'aura', 'Aura de hielo', 120, '❄️', 2],
  ['cosmos', 'aura', 'Aura cósmica', 200, '🌌', 3],
  ['gato', 'pet', 'Gato', 80, '🐱', 0],
  ['dragon', 'pet', 'Dragón', 180, '🐲', 1],
  ['robot', 'pet', 'Robot', 160, '🤖', 2],
].map(([slug, category, name, priceCoins, icon, sortOrder], index) => ({
  id: index + 1,
  slug,
  category,
  name,
  priceCoins,
  icon,
  sortOrder,
}));

const demoConfig = {
  skin: '#eab38c',
  hair: 'picos',
  hairColor: '#2b2118',
  outfit: 'sudadera',
  outfitColor: '#7c3aed',
  armor: 'peto',
  accessory: 'gafas',
  aura: 'chispas',
  pet: 'dragon',
};

const chunks = [];
const push = (text) => chunks.push(text);

push('-- Seed generado por database/build-seed.mjs. No editar a mano.');
push(`-- ${languages.length} lenguajes, ${pathRows.length} rutas, ${moduleRows.length} módulos, ${levelRows.length} niveles, ${lessonRows.length} lecciones, ${challengeRows.length} retos y ${labRows.length} laboratorios.`);
push('');

push('INSERT INTO languages (id, name, slug, icon) VALUES');
push(languages.map((language) => `  (${language.id}, ${sqlString(language.name)}, ${sqlString(language.slug)}, ${sqlString(language.icon)})`).join(',\n') + ';');
push('');

push('INSERT INTO modules (id, language_id, title, description, kind, order_index) VALUES');
push(moduleRows.map((row) => `  (${row.id}, ${row.languageId}, ${sqlString(row.title)}, ${sqlString(row.description)}, ${sqlString(row.kind)}, ${row.orderIndex})`).join(',\n') + ';');
push('');

push('INSERT INTO levels (id, module_id, title, description, order_index, xp_reward, coin_reward, required_level_id) VALUES');
push(levelRows.map((row) => `  (${row.id}, ${row.moduleId}, ${sqlString(row.title)}, ${sqlString(row.description)}, ${row.orderIndex}, ${row.xpReward}, ${row.coinReward}, ${row.requiredLevelId ?? 'NULL'})`).join(',\n') + ';');
push('');

push('INSERT INTO lessons (id, level_id, title, content_markdown, order_index) VALUES');
push(lessonRows.map((row) => `  (${row.id}, ${row.levelId}, ${sqlString(row.title)}, ${sqlString(row.content)}, ${row.orderIndex})`).join(',\n') + ';');
push('');

push('INSERT INTO challenges (id, lesson_id, type, question, options_json, correct_answer, explanation) VALUES');
push(challengeRows.map((row) => `  (${row.id}, ${row.lessonId}, ${sqlString(row.type)}, ${sqlString(row.question)}, ${row.options ? sqlJson(row.options) : 'NULL'}, ${sqlString(row.answer)}, ${sqlString(row.explanation)})`).join(',\n') + ';');
push('');

push('INSERT INTO code_labs (id, level_id, title, instructions, starter_code, solution_code, expected_output) VALUES');
push(labRows.map((row) => `  (${row.id}, ${row.levelId}, ${sqlString(row.title)}, ${sqlString(row.instructions)}, ${sqlString(row.starterCode)}, ${sqlString(row.solutionCode)}, ${sqlString(row.expectedOutput)})`).join(',\n') + ';');
push('');

push('INSERT INTO avatars (id, name, price_coins, asset_url) VALUES');
push([
  "  (1, 'Aprendiz Valiente', 0, '/avatars/aprendiz.svg')",
  "  (2, 'Mago del Código', 150, '/avatars/mago.svg')",
  "  (3, 'Arquitecto Hexagonal', 400, '/avatars/arquitecto.svg')",
].join(',\n') + ';');
push('');

push('INSERT INTO avatar_items (id, slug, category, name, price_coins, icon, sort_order) VALUES');
push(avatarItems.map((item) => `  (${item.id}, ${sqlString(item.slug)}, ${sqlString(item.category)}, ${sqlString(item.name)}, ${item.priceCoins}, ${sqlString(item.icon)}, ${item.sortOrder})`).join(',\n') + ';');
push('');

push('INSERT INTO learning_paths (id, language_id, architecture, title, description, icon, order_index) VALUES');
push(pathRows.map((row) => `  (${row.id}, ${row.languageId}, ${row.architecture ? sqlString(row.architecture) : 'NULL'}, ${sqlString(row.title)}, ${sqlString(row.description)}, ${sqlString(row.icon)}, ${row.orderIndex})`).join(',\n') + ';');
push('');

push('INSERT INTO path_modules (path_id, module_id, order_index) VALUES');
push(pathModuleRows.map((row) => `  (${row.pathId}, ${row.moduleId}, ${row.orderIndex})`).join(',\n') + ';');
push('');

push('-- Héroe de demostración: C# + Hexagonal, nivel 1 completado.');
push('INSERT INTO users (id, username, email, password_hash, xp_total, coins, avatar_id, avatar_config, path_id, streak_days, last_chest_date) VALUES');
push(
  `  (1, 'nova_hero', 'nova@codequest.dev', '$2b$10$kmgy/44/TNRKxlI.fvvPjexteBDV7S9sKoUw0HFRGGTwvyUcH1HNG', 275, 240, 1, ${sqlJson(demoConfig)}, 2, 1, NULL);`,
);
push('');

push('INSERT INTO user_avatars (user_id, avatar_id) VALUES (1, 1);');
push('');

push('INSERT INTO user_avatar_items (user_id, item_id) VALUES');
push('  (1, 13),\n  (1, 17),\n  (1, 22),\n  (1, 27);');
push('');

push('INSERT INTO user_progress (user_id, level_id, status, score, attempts, completed_at) VALUES');
push('  (1, 1, \'completed\', 4, 4, NOW());');
push('');

push('INSERT INTO user_challenges (user_id, challenge_id, is_correct) VALUES');
push('  (1, 1, 1),\n  (1, 2, 1),\n  (1, 3, 1),\n  (1, 4, 1);');
push('');

push('INSERT INTO user_labs (user_id, lab_id) VALUES (1, 1);');
push('');

const output = chunks.join('\n');
await writeFile(path.join(here, 'seed.sql'), `${output}\n`, 'utf8');

console.log(
  `seed.sql generado: ${languages.length} lenguajes, ${pathRows.length} rutas, ${moduleRows.length} módulos, ${levelRows.length} niveles, ${lessonRows.length} lecciones, ${challengeRows.length} retos, ${labRows.length} labs, ${avatarItems.length} piezas.`,
);
