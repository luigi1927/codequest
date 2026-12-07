import { outputMatches, runCode } from '../backend/src/lib/runner.js';

const files = [
  'content/csharp-a.mjs',
  'content/csharp-b.mjs',
  'content/python-c.mjs',
  'content/python-d.mjs',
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

const failures = [];
let total = 0;

for (const file of files) {
  const data = (await import(new URL(`./${file}`, import.meta.url))).default;
  for (const module of data.modules) {
    const language =
      module.runner ?? (module.key.startsWith('cs-') ? 'csharp' : 'python');
    for (const level of module.levels) {
      total += 1;
      const lab = level.lab;
      if (!lab) {
        failures.push(`${level.key}: sin laboratorio`);
        continue;
      }
      const result = await runCode(language, lab.solutionCode, {
        solution: lab.solutionCode,
      });
      if (!result.ok && !result.error) {
        failures.push(`${level.key}: error desconocido`);
      } else if (!result.ok) {
        failures.push(`${level.key}: ${result.error}`);
      } else if (!lab.expectedOutput) {
        console.log(`OK ${level.key} (salida calculada al generar el seed)`);
      } else if (!outputMatches(result.output, lab.expectedOutput)) {
        failures.push(
          `${level.key}: esperado ${JSON.stringify(lab.expectedOutput)} / obtenido ${JSON.stringify(result.output)} / error ${JSON.stringify(result.error)}`,
        );
      } else {
        console.log(`OK ${level.key}`);
      }
    }
  }
}

console.log(`\n${total - failures.length}/${total} laboratorios correctos`);
if (failures.length) {
  for (const failure of failures.slice(0, 40)) console.error(`FALLO ${failure}`);
  if (failures.length > 40) console.error(`… y ${failures.length - 40} fallos más`);
  process.exitCode = 1;
}
