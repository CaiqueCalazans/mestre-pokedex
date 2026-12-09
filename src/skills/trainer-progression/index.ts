import type {
  DifficultyConfig,
  GameMode,
  GlossaryEntry,
  MatchHistoryEntry,
  PokemonDetails,
  PokemonSpecies,
  TrainerRank,
} from '../types';

export const TRAINER_RANKS: TrainerRank[] = [
  { minXP: 0, title: 'Treinador Iniciante' },
  { minXP: 100, title: 'Explorador de Ginásio' },
  { minXP: 300, title: 'Líder de Ginásio' },
  { minXP: 650, title: 'Elite dos 4' },
  { minXP: 1200, title: 'Campeão da Liga' },
  { minXP: 2000, title: 'Mestre Pokédex' },
];

export const STORAGE_KEYS = {
  highscore: 'mestre_pokedex_highscore_v3',
  bestStreak: 'mestre_pokedex_best_streak_v3',
  xp: 'mestre_pokedex_xp_v3',
  hints: 'mestre_pokedex_hints_v1',
  improvements: 'mestre_pokedex_skill_backlog_v1',
  glossary: 'mestre_pokedex_glossary_v1',
  history: 'mestre_pokedex_history_v1',
};

export interface RankProgress {
  current: TrainerRank;
  next: TrainerRank | null;
  progressPct: number;
}

export function getRankInfo(xp: number): RankProgress {
  let currentIdx = 0;
  for (let i = 0; i < TRAINER_RANKS.length; i++) {
    if (xp >= TRAINER_RANKS[i].minXP) {
      currentIdx = i;
    }
  }
  const current = TRAINER_RANKS[currentIdx];
  const next = TRAINER_RANKS[currentIdx + 1] ?? null;

  if (!next) {
    return { current, next: null, progressPct: 100 };
  }

  const span = next.minXP - current.minXP;
  const pct = ((xp - current.minXP) / span) * 100;
  return {
    current,
    next,
    progressPct: Math.min(100, Math.max(0, pct)),
  };
}

export function calculateRoundRewards(
  diffCfg: DifficultyConfig,
  newStreak: number,
  discoveredCount: number,
  mode: GameMode = 'timed',
  timeRemaining?: number
): {
  earnedPoints: number;
  earnedXP: number;
  gainedExtraLife: boolean;
  gainedHint: boolean;
} {
  const comboBonus = Math.min(Math.max(0, newStreak - 1), 5) * 5;
  let earnedPoints: number;

  if (mode === 'timed' || mode === 'sudden_death') {
    const remaining = Math.max(0, Math.min(diffCfg.timeLimit, timeRemaining ?? diffCfg.timeLimit));
    const ratio = diffCfg.timeLimit > 0 ? remaining / diffCfg.timeLimit : 0;
    earnedPoints = Math.max(1, Math.min(50, Math.round(1 + ratio * 49)));
  } else {
    earnedPoints = Math.max(1, Math.min(50, diffCfg.basePoints + comboBonus));
  }

  const modeXpMultiplier = mode === 'sudden_death' ? 1.5 : 1;
  const earnedXP = Math.round((diffCfg.baseXP + comboBonus) * modeXpMultiplier);
  const gainedExtraLife =
    mode !== 'sudden_death' && discoveredCount > 0 && discoveredCount % 50 === 0;
  const gainedHint = newStreak > 0 && newStreak % 10 === 0;

  return { earnedPoints, earnedXP, gainedExtraLife, gainedHint };
}

export function loadPersistedStats(): {
  highscore: number;
  bestStreak: number;
  trainerXP: number;
  hintsCount: number;
} {
  try {
    return {
      highscore: Number(localStorage.getItem(STORAGE_KEYS.highscore) || 0),
      bestStreak: Number(localStorage.getItem(STORAGE_KEYS.bestStreak) || 0),
      trainerXP: Number(localStorage.getItem(STORAGE_KEYS.xp) || 0),
      hintsCount: Number(localStorage.getItem(STORAGE_KEYS.hints) || 0),
    };
  } catch {
    return { highscore: 0, bestStreak: 0, trainerXP: 0, hintsCount: 0 };
  }
}

export function persistStats(stats: {
  highscore?: number;
  bestStreak?: number;
  trainerXP?: number;
  hintsCount?: number;
}): void {
  try {
    if (stats.highscore !== undefined) {
      localStorage.setItem(STORAGE_KEYS.highscore, String(stats.highscore));
    }
    if (stats.bestStreak !== undefined) {
      localStorage.setItem(STORAGE_KEYS.bestStreak, String(stats.bestStreak));
    }
    if (stats.trainerXP !== undefined) {
      localStorage.setItem(STORAGE_KEYS.xp, String(stats.trainerXP));
    }
    if (stats.hintsCount !== undefined) {
      localStorage.setItem(STORAGE_KEYS.hints, String(stats.hintsCount));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGlossary(): Record<number, GlossaryEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.glossary);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordGlossaryDiscovery(
  pokemon: PokemonSpecies,
  details?: PokemonDetails | null
): Record<number, GlossaryEntry> {
  const current = loadGlossary();
  const now = new Date().toISOString();
  const existing = current[pokemon.id];

  const enrichedFields = details
    ? {
        types: details.types,
        color: details.color,
        heightMeters: details.heightMeters,
        weightKg: details.weightKg,
        habitat: details.habitat,
        diet: details.diet,
      }
    : {};

  const updated: Record<number, GlossaryEntry> = {
    ...current,
    [pokemon.id]: existing
      ? {
          ...existing,
          ...enrichedFields,
          name: pokemon.name,
          hits: existing.hits + 1,
          lastDiscoveredAt: now,
        }
      : {
          id: pokemon.id,
          name: pokemon.name,
          hits: 1,
          firstDiscoveredAt: now,
          lastDiscoveredAt: now,
          ...enrichedFields,
        },
  };

  try {
    localStorage.setItem(STORAGE_KEYS.glossary, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function loadMatchHistory(): MatchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendMatchHistory(
  entry: Omit<MatchHistoryEntry, 'id' | 'playedAt'>
): MatchHistoryEntry[] {
  const current = loadMatchHistory();
  const nextEntry: MatchHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playedAt: new Date().toISOString(),
  };
  const updated = [nextEntry, ...current].slice(0, 50);
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearAllTrainerData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.highscore);
    localStorage.removeItem(STORAGE_KEYS.bestStreak);
    localStorage.removeItem(STORAGE_KEYS.xp);
    localStorage.removeItem(STORAGE_KEYS.hints);
    localStorage.removeItem(STORAGE_KEYS.glossary);
    localStorage.removeItem(STORAGE_KEYS.history);
  } catch {
    // Ignore storage errors
  }
}
