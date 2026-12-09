import type {
  DifficultyConfig,
  DifficultyKey,
  GameMode,
  GameModeConfig,
  PokemonSpecies,
} from '../types';

export const GAME_MODES: Record<GameMode, GameModeConfig> = {
  classic: {
    key: 'classic',
    name: 'Clássico',
    usesTimer: false,
    fixedLives: null,
    summary: 'Sem contagem regressiva · Vidas conforme a dificuldade',
  },
  timed: {
    key: 'timed',
    name: 'Contra o Relógio',
    usesTimer: true,
    fixedLives: null,
    summary: 'Com contagem regressiva · Vidas conforme a dificuldade',
  },
  sudden_death: {
    key: 'sudden_death',
    name: 'Morte Súbita',
    usesTimer: true,
    fixedLives: 1,
    summary: 'Com contagem regressiva · Apenas 1 vida (sem vida bônus)',
  },
};

export function getEffectiveInitialLives(mode: GameMode, diff: DifficultyKey): number {
  const fixed = GAME_MODES[mode].fixedLives;
  return fixed !== null ? fixed : DIFFICULTIES[diff].initialLives;
}

export const DIFFICULTIES: Record<DifficultyKey, DifficultyConfig> = {
  easy: {
    key: 'easy',
    name: 'Fácil',
    initialLives: 5,
    allowInput: false,
    showButtons: true,
    optionsCount: 4,
    timeLimit: 25,
    showGenHint: true,
    baseXP: 10,
    basePoints: 10,
    ruleText: '5 vidas · 4 nomes · 25s no relógio (1 a 50 pts por velocidade)',
  },
  medium: {
    key: 'medium',
    name: 'Médio',
    initialLives: 4,
    allowInput: true,
    showButtons: true,
    optionsCount: 4,
    timeLimit: 20,
    showGenHint: true,
    baseXP: 20,
    basePoints: 20,
    ruleText: '4 vidas · Digite ou 4 opções · 20s no relógio (1 a 50 pts por velocidade)',
  },
  hard: {
    key: 'hard',
    name: 'Difícil',
    initialLives: 3,
    allowInput: true,
    showButtons: false,
    optionsCount: 0,
    timeLimit: 15,
    showGenHint: false,
    baseXP: 35,
    basePoints: 35,
    ruleText: '3 vidas · Apenas digitação · 15s no relógio (1 a 50 pts por velocidade)',
  },
};

export interface RoundCandidates {
  answer: PokemonSpecies;
  options: PokemonSpecies[];
}

export function pickRoundCandidates(
  pool: PokemonSpecies[],
  optionsCount: number,
  excludeIds: Set<number> = new Set()
): RoundCandidates {
  const available = pool.filter((p) => !excludeIds.has(p.id));
  const sourcePool = available.length >= 4 ? available : pool;

  const shuffled = [...sourcePool].sort(() => Math.random() - 0.5);
  const chosen = shuffled.slice(0, Math.max(optionsCount, 4));
  const answer = chosen[Math.floor(Math.random() * chosen.length)];
  const options =
    optionsCount > 0
      ? chosen.slice(0, optionsCount).sort(() => Math.random() - 0.5)
      : [];

  return { answer, options };
}
