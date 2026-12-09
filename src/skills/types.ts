export interface PokemonSpecies {
  id: number;
  rawName: string;
  name: string;
}

export type PokemonTypeKey =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export interface PokemonTypeStyle {
  key: PokemonTypeKey;
  label: string;
  hex: string;
  softBg: string;
  borderHex: string;
  textClass: string;
}

export interface PokemonDetails {
  id: number;
  types: PokemonTypeKey[];
  color: string;
  heightMeters: number;
  weightKg: number;
  habitat: string;
  diet: string;
}

export type HintCategory = 'type' | 'color' | 'measurements' | 'ecology';

export interface RevealedHint {
  category: HintCategory;
  label: string;
  value: string;
}

export interface GenerationRange {
  id: number;
  short: string;
  label: string;
  start: number;
  end: number;
}

export type DifficultyKey = 'easy' | 'medium' | 'hard';

export type GameMode = 'classic' | 'timed' | 'sudden_death';

export interface GameModeConfig {
  key: GameMode;
  name: string;
  usesTimer: boolean;
  fixedLives: number | null;
  summary: string;
}

export interface DifficultyConfig {
  key: DifficultyKey;
  name: string;
  initialLives: number;
  allowInput: boolean;
  showButtons: boolean;
  optionsCount: number;
  timeLimit: number;
  showGenHint: boolean;
  baseXP: number;
  basePoints: number;
  ruleText: string;
}

export interface TrainerRank {
  minXP: number;
  title: string;
}

export interface GlossaryEntry {
  id: number;
  name: string;
  hits: number;
  firstDiscoveredAt: string;
  lastDiscoveredAt: string;
  types?: PokemonTypeKey[];
  color?: string;
  heightMeters?: number;
  weightKg?: number;
  habitat?: string;
  diet?: string;
}

export interface MatchHistoryEntry {
  id: string;
  playedAt: string;
  mode: GameMode;
  difficulty: DifficultyKey;
  score: number;
  discoveredCount: number;
  bestStreakInMatch: number;
  outcome: 'game_over' | 'manual_reset';
}

export type RoundPhase = 'LOADING' | 'PLAYING' | 'ROUND_WON' | 'ROUND_LOST' | 'GAME_OVER';

export type SkillCategory = 'Dados' | 'Mecânica' | 'Interface' | 'Mídia' | 'Progressão';

export interface SkillImprovementItem {
  id: string;
  title: string;
  description: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  impact: string;
}

export interface SkillDefinition {
  id: string;
  name: string;
  title: string;
  category: SkillCategory;
  modulePath: string;
  docPath: string;
  summary: string;
  responsibilities: string[];
  inputs: string[];
  outputs: string[];
  dependencies: string[];
  originalLinesRef: string;
  improvements: SkillImprovementItem[];
  skillMarkdown: string;
}
