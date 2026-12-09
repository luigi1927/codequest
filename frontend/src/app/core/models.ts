// En desarrollo el frontend corre en :4200 y la API en :3000.
// En producción Express sirve el build y la API en el mismo origen.
function resolveApiUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:3000';
  const { hostname, port, origin } = window.location;
  const isLocalDev = (hostname === 'localhost' || hostname === '127.0.0.1') && port === '4200';
  return isLocalDev ? 'http://localhost:3000' : origin;
}

export const API_URL = resolveApiUrl();

export type LevelStatus = 'locked' | 'available' | 'completed';
export type Architecture = 'hexagonal' | 'clean' | null;

export interface Avatar {
  id: number;
  name: string;
  assetUrl: string;
}

export type AvatarCategory = 'hair' | 'outfit' | 'armor' | 'accessory' | 'aura' | 'pet';

export interface AvatarConfig {
  skin: string;
  hair: string;
  hairColor: string;
  outfit: string;
  outfitColor: string;
  armor: string | null;
  accessory: string | null;
  aura: string | null;
  pet: string | null;
}

export interface AvatarStudioItem {
  id: number;
  slug: string;
  category: AvatarCategory;
  name: string;
  priceCoins: number;
  icon: string;
  owned: boolean;
}

export interface AvatarStudio {
  coins: number;
  config: AvatarConfig;
  items: AvatarStudioItem[];
}

export interface ProgressItem {
  levelId: number;
  levelTitle: string;
  moduleTitle: string;
  status: LevelStatus;
  score: number;
  attempts: number;
}

export interface PathLanguage {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface LearningPath {
  id: number;
  title: string;
  description: string;
  architecture: Architecture;
  icon: string;
  orderIndex?: number;
  language: PathLanguage;
  modulesCount: number;
  levelsCount: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  xpTotal: number;
  coins: number;
  avatar: Avatar | null;
  ownedAvatarIds: number[];
  avatarConfig?: AvatarConfig;
  ownedItemSlugs?: string[];
  pathId: number | null;
  path: LearningPath | null;
  streakDays: number;
  lastChestDate: string | null;
  recoveryKey?: string | null;
  chestAvailable?: boolean;
  progress?: ProgressItem[];
  stats?: {
    levelsCompleted: number;
    levelsTotal: number;
    challengesSolved: number;
    labsCompleted?: number;
    streakDays: number;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
  recoveryKey?: string;
}

export interface Language {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface ModuleSummary {
  id: number;
  title: string;
  description: string;
  kind: 'language' | 'architecture';
  orderIndex: number;
  levelsCount: number;
}

export interface LevelSummary {
  id: number;
  title: string;
  description: string;
  orderIndex: number;
  xpReward: number;
  coinReward: number;
  lessonsCount: number;
  challengesCount: number;
  requiredLevelId: number | null;
  status: LevelStatus;
  score: number;
  attempts: number;
}

export interface JourneyModule extends ModuleSummary {
  levels: LevelSummary[];
}

export interface Journey {
  path: LearningPath;
  modules: JourneyModule[];
}

export interface Challenge {
  id: number;
  type: 'multiple_choice' | 'code_fill' | 'order_code';
  question: string;
  optionsJson: string[] | null;
}

export interface Lesson {
  id: number;
  title: string;
  contentMarkdown: string;
  orderIndex: number;
  challenges: Challenge[];
}

export interface LevelDetail {
  id: number;
  title: string;
  description: string;
  xpReward: number;
  coinReward: number;
  status: LevelStatus;
  module: { id: number; title: string };
  nextLevelId?: number | null;
  nextLevelTitle?: string | null;
  lessons: Lesson[];
  correctChallengeIds: number[];
}

export interface LabDetail {
  id: number;
  title: string;
  instructions: string;
  starterCode: string;
  expectedOutput: string;
  language: {
    slug: string;
    name: string;
    icon: string;
    runner: 'csharp' | 'python' | 'java' | 'validate';
  };
  completed: boolean;
  reward: Reward;
}

export interface LabRunResult {
  output: string;
  error: string | null;
  stage: 'done' | 'compile' | 'run' | 'input';
  timedOut: boolean;
  durationMs: number;
}

export interface LabCheckResult {
  correct: boolean;
  alreadyCompleted?: boolean;
  output: string;
  error?: string | null;
  expectedOutput?: string;
  reward: Reward | null;
  user?: User;
}

export interface AttemptResult {
  correct: boolean;
  explanation: string;
  xpGained: number;
  coinsGained: number;
  levelCompleted: boolean;
  levelStatus: LevelStatus;
  rhythmBonusXp?: number;
  rhythmBonusCoins?: number;
  user: User;
}

export interface Mission {
  key: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  xp: number;
  coins: number;
  progress: number;
  claimed: boolean;
  claimable: boolean;
}

export interface Reward {
  xp: number;
  coins: number;
  streak?: number;
}

export interface LeaderboardRow {
  id: number;
  username: string;
  xpTotal: number;
  avatar: { assetUrl: string } | null;
  avatarConfig?: AvatarConfig;
}

export interface Leaderboard {
  top: LeaderboardRow[];
  me: LeaderboardRow & { rank: number };
}
