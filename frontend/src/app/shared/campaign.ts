import { JourneyModule } from '../core/models';

export interface Guardian {
  name: string;
  icon: string;
  title: string;
  taunt: string;
  hurt: string;
  defeat: string;
}

export interface CampaignAct {
  number: number;
  name: string;
  intro: string;
}

export interface RegionStatus {
  moduleId: number;
  title: string;
  orderIndex: number;
  guardian: Guardian;
  act: CampaignAct;
  /** Vida restante del guardián, de 0 a 100. */
  bossPercent: number;
  conquered: boolean;
  current: boolean;
  available: boolean;
}

export interface Campaign {
  act: CampaignAct;
  region: RegionStatus;
  guardian: Guardian;
  mentorLine: string;
  conquered: number;
  total: number;
  bossPercent: number;
  finalBoss: boolean;
  conquestPhase: number;
  nextLevelId: number | null;
  regions: RegionStatus[];
}

const ACTS: Omit<CampaignAct, 'number'>[] = [
  {
    name: 'La Falla',
    intro: 'Una grieta de errores se abrió en el Reino del Código y empieza a devorar la lógica.',
  },
  {
    name: 'El Bosque de Datos',
    intro: 'Las variables huyen y los datos se corrompen entre ramas de condiciones retorcidas.',
  },
  {
    name: 'La Fortaleza Lógica',
    intro: 'Los guardianes encerraron la lógica del reino en mazmorras de bucles y promesas.',
  },
  {
    name: 'El Abismo de Memoria',
    intro: 'Aquí se pierden las referencias y hasta los héroes olvidan su propio nombre.',
  },
  {
    name: 'El Núcleo Roto',
    intro: 'La Grieta alcanzó el corazón del sistema. Cada región liberada lo hace latir de nuevo.',
  },
  {
    name: 'La Grieta Final',
    intro: 'Solo queda un camino: sellar la Grieta antes de que el Reino del Código desaparezca.',
  },
];

const MENTOR_LINES = [
  'La primera fisura está aquí. Derrota al guardián y recupera el fragmento de lógica.',
  'Cada región libre debilita a Null. La Grieta ya siente tus pasos, héroe.',
  'La fortaleza no se conquista con fuerza, sino con código bien pensado.',
  'En el abismo, mantén la calma: un error a tiempo vale más que mil líneas a ciegas.',
  'El Núcleo te reconoce. Sigue así y la Grieta no tendrá dónde esconderse.',
  'Este es el último guardián. Todo lo que aprendiste te trajo hasta aquí.',
];

const CODENAMES = [
  'Glitch',
  'Null',
  'Overflow',
  'Segfault',
  'Deadlock',
  'Kraken',
  'Hydra',
  'Golem',
  'Wraith',
  'Titan',
  'Specter',
  'Vortex',
  'Ragnar',
  'Cipher',
];

const EPITHETS = [
  'el Corruptor',
  'la Sombra',
  'el Devorador de Lógica',
  'el Señor del Caos',
  'la Bestia de Datos',
  'el Rompehechizos',
  'el Error Fatal',
  'la Grieta Viviente',
  'el Coleccionista de Bugs',
  'la Pesadilla del Compilador',
];

const ICONS = ['👾', '🐛', '🦠', '🕷️', '🐙', '🐲', '👹', '💀', '🤖', '🌀', '🦑', '🧟'];

const TAUNTS = [
  'Tu código tiene más agujeros que mi caldera.',
  '¿Eso es lógica o una declaración de rendición?',
  'La Grieta ya devoró a mejores aprendices que tú.',
  'Puedes intentarlo... pero el null siempre gana.',
  'Siento cómo tu concentración se corrompe.',
  '¡Ja! Mis bugs son más rápidos que tus dedos.',
];

const HURT_LINES = [
  '¡Imposible! ¿Dónde aprendiste eso?',
  'Mi armadura de errores se está rompiendo...',
  '¡No! Esa respuesta era perfecta.',
  'La Grieta... se debilita...',
];

const DEFEAT_LINES = [
  '¡Mi lógica se desmorona! La región vuelve a brillar.',
  'La Grieta retrocede. Has ganado este territorio.',
  '¡No puede ser! Un héroe de verdad...',
  'Está bien, estás bien. Me retiro a las sombras.',
];

const PRAISES = [
  '¡Golpe de lógica! ⚡',
  '¡Crítico de compilación! 💥',
  '¡Ataque perfecto! 🗡️',
  '¡La Grieta tiembla! ✨',
  '¡Ese código duele! 🔥',
];

function hash(value: number): number {
  return Math.abs((value * 2654435761) % 1000003);
}

export function actFor(orderIndex: number): CampaignAct {
  const index = Math.min(Math.max(Math.floor((orderIndex - 1) / 5), 0), ACTS.length - 1);
  return { number: index + 1, ...ACTS[index] };
}

export function guardianFor(moduleId: number, moduleTitle: string): Guardian {
  const seed = hash(moduleId);
  const codename = CODENAMES[seed % CODENAMES.length];
  const epithet = EPITHETS[Math.floor(seed / 7) % EPITHETS.length];
  return {
    name: `${codename}, ${epithet}`,
    icon: ICONS[Math.floor(seed / 3) % ICONS.length],
    title: `Guardián de ${moduleTitle}`,
    taunt: TAUNTS[Math.floor(seed / 11) % TAUNTS.length],
    hurt: HURT_LINES[Math.floor(seed / 13) % HURT_LINES.length],
    defeat: DEFEAT_LINES[Math.floor(seed / 17) % DEFEAT_LINES.length],
  };
}

export function praiseAttack(): string {
  return PRAISES[Math.floor(Math.random() * PRAISES.length)];
}

function bossPercentFor(module: JourneyModule): number {
  const total = module.levels.reduce((sum, level) => sum + level.challengesCount, 0);
  const solved = module.levels.reduce((sum, level) => sum + Math.min(level.score, level.challengesCount), 0);
  if (total === 0) return 100;
  const remaining = Math.round(100 - (solved / total) * 100);
  return Math.max(0, Math.min(100, remaining));
}

function regionFrom(module: JourneyModule): RegionStatus {
  const guardian = guardianFor(module.id, module.title);
  const conquered = module.levels.every((level) => level.status === 'completed');
  return {
    moduleId: module.id,
    title: module.title,
    orderIndex: module.orderIndex,
    guardian,
    act: actFor(module.orderIndex),
    bossPercent: conquered ? 0 : bossPercentFor(module),
    conquered,
    current: false,
    available: module.levels.some((level) => level.status === 'available'),
  };
}

export function buildCampaign(modules: JourneyModule[]): Campaign | null {
  if (modules.length === 0) return null;

  const regions = modules.map(regionFrom);

  const currentRegion =
    regions.find((region) => region.available) ??
    regions.find((region) => !region.conquered) ??
    regions[regions.length - 1];
  currentRegion.current = true;

  const nextLevel =
    modules
      .flatMap((module) => module.levels)
      .find((level) => level.status === 'available') ??
    modules
      .flatMap((module) => module.levels)
      .find((level) => level.status !== 'completed') ??
    null;

  const conquered = regions.filter((region) => region.conquered).length;
  const act = currentRegion.act;
  const finalBoss = conquered >= Math.max(1, regions.length - 1);
  const conquestPhase = Math.min(5, Math.max(1, Math.round((conquered / Math.max(1, regions.length)) * 5)));

  return {
    act,
    region: currentRegion,
    guardian: currentRegion.guardian,
    mentorLine: finalBoss
      ? '«La Grieta final ya vacila en el borde del reino. Este es el último asalto antes de sellarla.»'
      : `«${MENTOR_LINES[act.number - 1]}» Derrota a ${currentRegion.guardian.name} y libera ${currentRegion.title}.`,
    conquered,
    total: regions.length,
    bossPercent: currentRegion.bossPercent,
    finalBoss,
    conquestPhase,
    nextLevelId: nextLevel?.id ?? null,
    regions,
  };
}
