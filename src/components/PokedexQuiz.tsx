import { ArrowRight, Lightbulb, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isOptionMatch, isTypedNameMatch } from '../skills/answer-validation';
import {
  playErrorThenCry,
  playPokemonCry,
  playSuccessThenCry,
  stopActiveCry,
} from '../skills/audio-cry-engine';
import { PokeballConfetti } from './PokeballConfetti';
import {
  DIFFICULTIES,
  GAME_MODES,
  getEffectiveInitialLives,
  pickRoundCandidates,
} from '../skills/difficulty-and-rules';
import {
  FALLBACK_POKEMON,
  fetchAllPokemon,
  fetchPokemonDetails,
  filterPokemonPool,
  GENERATIONS,
  getArtworkUrl,
  getGenerationById,
  getPrimaryTypeStyle,
  getTypeLabel,
} from '../skills/pokedex-catalog';
import { getTimerPercentage, getTimerSeverity } from '../skills/round-timer';
import { formatDexNumber, preloadImageStrictly } from '../skills/silhouette-stage';
import {
  appendMatchHistory,
  calculateRoundRewards,
  getRankInfo,
  loadPersistedStats,
  persistStats,
  recordGlossaryDiscovery,
} from '../skills/trainer-progression';
import type {
  DifficultyKey,
  GameMode,
  HintCategory,
  PokemonDetails,
  PokemonSpecies,
  RevealedHint,
  RoundPhase,
} from '../skills/types';

interface PokedexQuizProps {
  resetSignal: number;
  dataVersion: number;
}

const HINT_OPTIONS: Array<{ category: HintCategory; label: string }> = [
  { category: 'type', label: 'Tipo' },
  { category: 'color', label: 'Cor' },
  { category: 'measurements', label: 'Peso e Altura' },
  { category: 'ecology', label: 'Hábito e Dieta' },
];

function PokeballLifeIcon({ lost }: { lost: boolean }) {
  return (
    <svg
      className={`h-6 w-6 transition-all duration-200 ${
        lost ? 'scale-90 opacity-25 grayscale' : 'drop-shadow-sm'
      }`}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#0f172a" strokeWidth="7" />
      <path d="M 5 50 A 45 45 0 0 1 95 50 Z" fill="#ef4444" />
      <line x1="5" y1="50" x2="95" y2="50" stroke="#0f172a" strokeWidth="8" />
      <circle cx="50" cy="50" r="15" fill="#ffffff" stroke="#0f172a" strokeWidth="7" />
      <circle cx="50" cy="50" r="6" fill="#94a3b8" />
    </svg>
  );
}

function buildHintContent(category: HintCategory, details: PokemonDetails): RevealedHint {
  switch (category) {
    case 'type':
      return {
        category,
        label: 'Tipo',
        value: details.types.map(getTypeLabel).join(' · '),
      };
    case 'color':
      return {
        category,
        label: 'Cor predominante',
        value: details.color,
      };
    case 'measurements':
      return {
        category,
        label: 'Peso e Altura',
        value: `${details.weightKg} kg · ${details.heightMeters} m`,
      };
    case 'ecology':
      return {
        category,
        label: 'Hábito e Dieta',
        value: `${details.habitat} · ${details.diet}`,
      };
  }
}

export function PokedexQuiz({ resetSignal, dataVersion }: PokedexQuizProps) {
  const initialStats = useMemo(() => loadPersistedStats(), []);

  // Catalog skill state
  const [pokemonList, setPokemonList] = useState<PokemonSpecies[]>(FALLBACK_POKEMON);
  const [catalogSource, setCatalogSource] = useState<'loading' | 'online' | 'offline'>('loading');
  const [selectedGens, setSelectedGens] = useState<Set<number>>(
    () => new Set([1, 2, 3, 4, 5, 6, 7, 8, 9])
  );

  // Mode, difficulty & match state
  const [gameMode, setGameMode] = useState<GameMode>('timed');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');
  const [lives, setLives] = useState<number>(() => getEffectiveInitialLives('timed', 'easy'));
  const [maxLivesSlot, setMaxLivesSlot] = useState<number>(() =>
    getEffectiveInitialLives('timed', 'easy')
  );
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestMatchStreak, setBestMatchStreak] = useState<number>(0);
  const [discoveredCount, setDiscoveredCount] = useState<number>(0);
  const [highscore, setHighscore] = useState<number>(initialStats.highscore);
  const [bestStreak, setBestStreak] = useState<number>(initialStats.bestStreak);
  const [trainerXP, setTrainerXP] = useState<number>(initialStats.trainerXP);
  const [hintsCount, setHintsCount] = useState<number>(initialStats.hintsCount);
  const [xpGainBadge, setXpGainBadge] = useState<number | null>(null);

  // Round state
  const [phase, setPhase] = useState<RoundPhase>('LOADING');
  const [currentPokemon, setCurrentPokemon] = useState<PokemonSpecies | null>(null);
  const [pokemonDetails, setPokemonDetails] = useState<PokemonDetails | null>(null);
  const [revealedHints, setRevealedHints] = useState<RevealedHint[]>([]);
  const [hintLoading, setHintLoading] = useState<boolean>(false);
  const [options, setOptions] = useState<PokemonSpecies[]>([]);
  const [imageReady, setImageReady] = useState<boolean>(false);
  const [imageFailed, setImageFailed] = useState<boolean>(false);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [clickedOptionId, setClickedOptionId] = useState<number | null>(null);
  const [typedGuess, setTypedGuess] = useState<string>('');
  const [inputState, setInputState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'win' | 'lose' }>({
    text: 'Carregando catálogo Pokédex...',
    tone: 'neutral',
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [confettiBurstKey, setConfettiBurstKey] = useState<number>(0);

  // Timer state
  const [timeRemaining, setTimeRemaining] = useState<number>(DIFFICULTIES.easy.timeLimit);

  // Refs
  const loadTokenRef = useRef<number>(0);
  const timerIntervalRef = useRef<number | null>(null);
  const roundStartTimeRef = useRef<number>(0);
  const recentIdsRef = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const xpBadgeTimerRef = useRef<number | null>(null);
  const matchRecordedRef = useRef<boolean>(false);

  const modeCfg = GAME_MODES[gameMode];
  const diffCfg = DIFFICULTIES[difficulty];
  const activePool = useMemo(
    () => filterPokemonPool(pokemonList, selectedGens),
    [pokemonList, selectedGens]
  );
  const rankInfo = useMemo(() => getRankInfo(trainerXP), [trainerXP]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAllPokemon().then((result) => {
      if (cancelled) return;
      setPokemonList(result.species);
      setCatalogSource(result.source);
    });
    return () => {
      cancelled = true;
      stopTimer();
      stopActiveCry();
    };
  }, [stopTimer]);

  const finalizeMatchRecord = useCallback(
    (
      outcome: 'game_over' | 'manual_reset',
      finalScore: number,
      finalDiscovered: number,
      finalBestStreak: number
    ) => {
      if (matchRecordedRef.current) return;
      if (outcome === 'manual_reset' && finalScore <= 0 && finalDiscovered <= 0) return;

      matchRecordedRef.current = true;
      appendMatchHistory({
        mode: gameMode,
        difficulty,
        score: finalScore,
        discoveredCount: finalDiscovered,
        bestStreakInMatch: finalBestStreak,
        outcome,
      });
    },
    [difficulty, gameMode]
  );

  const handleTimeout = useCallback(
    (target: PokemonSpecies) => {
      stopTimer();
      setRevealed(true);
      setInputState('idle');
      setStreak(0);
      playErrorThenCry(target.id, soundEnabled);

      setLives((prevLives) => {
        const nextLives = prevLives - 1;
        if (nextLives <= 0) {
          setPhase('GAME_OVER');
          finalizeMatchRecord('game_over', score, discoveredCount, bestMatchStreak);
          setFeedback({
            text: `Tempo esgotado. Era ${target.name}. Pontuação final: ${score}`,
            tone: 'lose',
          });
        } else {
          setPhase('ROUND_LOST');
          setFeedback({
            text: `Tempo esgotado. Era ${target.name}.`,
            tone: 'lose',
          });
        }
        return nextLives;
      });
    },
    [bestMatchStreak, discoveredCount, finalizeMatchRecord, score, soundEnabled, stopTimer]
  );

  const startTimer = useCallback(
    (seconds: number, target: PokemonSpecies) => {
      stopTimer();
      setTimeRemaining(seconds);
      const startTime = performance.now();
      roundStartTimeRef.current = startTime;

      timerIntervalRef.current = window.setInterval(() => {
        const elapsed = (performance.now() - startTime) / 1000;
        const remaining = Math.max(0, seconds - elapsed);
        setTimeRemaining(remaining);

        if (remaining <= 0) {
          stopTimer();
          handleTimeout(target);
        }
      }, 100);
    },
    [handleTimeout, stopTimer]
  );

  const startNewRound = useCallback(
    async (
      poolOverride?: PokemonSpecies[],
      diffOverride?: DifficultyKey,
      modeOverride?: GameMode
    ) => {
      const token = ++loadTokenRef.current;
      const activeDiffKey = diffOverride ?? difficulty;
      const activeModeKey = modeOverride ?? gameMode;
      const cfg = DIFFICULTIES[activeDiffKey];
      const mCfg = GAME_MODES[activeModeKey];
      const pool = poolOverride ?? activePool;

      stopTimer();
      stopActiveCry();

      setPhase('LOADING');
      setImageReady(false);
      setImageFailed(false);
      setRevealed(false);
      setConfettiBurstKey(0);
      setPokemonDetails(null);
      setRevealedHints([]);
      setClickedOptionId(null);
      setTypedGuess('');
      setInputState('idle');
      setTimeRemaining(cfg.timeLimit);
      setFeedback({ text: 'Carregando silhueta...', tone: 'neutral' });

      const excludeSet = new Set(recentIdsRef.current);
      const { answer, options: nextOptions } = pickRoundCandidates(
        pool,
        cfg.optionsCount,
        excludeSet
      );

      recentIdsRef.current = [...recentIdsRef.current.slice(-15), answer.id];
      setCurrentPokemon(answer);
      setOptions(nextOptions);

      // Prefetch species details in parallel (types, color, height, weight, habitat, diet)
      fetchPokemonDetails(answer.id).then((details) => {
        if (token === loadTokenRef.current) {
          setPokemonDetails(details);
        }
      });

      try {
        await preloadImageStrictly(getArtworkUrl(answer.id));
        if (token !== loadTokenRef.current) return;
        setImageReady(true);
      } catch {
        if (token !== loadTokenRef.current) return;
        setImageFailed(true);
        setImageReady(true);
      }

      if (token !== loadTokenRef.current) return;

      setPhase('PLAYING');
      setFeedback({
        text:
          cfg.showButtons && cfg.allowInput
            ? 'Digite o nome ou escolha uma opção abaixo.'
            : cfg.allowInput
              ? 'Digite o nome exato do Pokémon.'
              : 'Quem é esse Pokémon?',
        tone: 'neutral',
      });

      if (mCfg.usesTimer) {
        startTimer(cfg.timeLimit, answer);
      }

      if (cfg.allowInput) {
        window.requestAnimationFrame(() => inputRef.current?.focus());
      }
    },
    [activePool, difficulty, gameMode, startTimer, stopTimer]
  );

  const initializedRef = useRef(false);
  useEffect(() => {
    if (catalogSource !== 'loading' && !initializedRef.current) {
      initializedRef.current = true;
      startNewRound(filterPokemonPool(pokemonList, selectedGens), difficulty, gameMode);
    }
  }, [catalogSource, difficulty, gameMode, pokemonList, selectedGens, startNewRound]);

  const resetMatch = useCallback(
    (
      nextDiff: DifficultyKey = difficulty,
      nextMode: GameMode = gameMode,
      poolOverride?: PokemonSpecies[],
      skipHistorySave = false
    ) => {
      if (!skipHistorySave && phase !== 'GAME_OVER') {
        finalizeMatchRecord('manual_reset', score, discoveredCount, bestMatchStreak);
      }

      const initialLives = getEffectiveInitialLives(nextMode, nextDiff);
      matchRecordedRef.current = false;
      setDifficulty(nextDiff);
      setGameMode(nextMode);
      setMaxLivesSlot(initialLives);
      setLives(initialLives);
      setScore(0);
      setStreak(0);
      setBestMatchStreak(0);
      setDiscoveredCount(0);
      recentIdsRef.current = [];
      startNewRound(poolOverride ?? activePool, nextDiff, nextMode);
    },
    [
      activePool,
      bestMatchStreak,
      difficulty,
      discoveredCount,
      finalizeMatchRecord,
      gameMode,
      phase,
      score,
      startNewRound,
    ]
  );

  const prevResetSignalRef = useRef(resetSignal);
  useEffect(() => {
    if (resetSignal !== prevResetSignalRef.current) {
      prevResetSignalRef.current = resetSignal;
      resetMatch(difficulty, gameMode);
    }
  }, [difficulty, gameMode, resetMatch, resetSignal]);

  const prevDataVersionRef = useRef(dataVersion);
  useEffect(() => {
    if (dataVersion !== prevDataVersionRef.current) {
      prevDataVersionRef.current = dataVersion;
      const fresh = loadPersistedStats();
      setHighscore(fresh.highscore);
      setBestStreak(fresh.bestStreak);
      setTrainerXP(fresh.trainerXP);
      setHintsCount(fresh.hintsCount);
      resetMatch(difficulty, gameMode, activePool, true);
    }
  }, [activePool, dataVersion, difficulty, gameMode, resetMatch]);

  const processGuessResult = useCallback(
    (isCorrect: boolean, optionId: number | null, fromInput: boolean) => {
      if (phase !== 'PLAYING' || !currentPokemon) return;

      stopTimer();
      setRevealed(true);
      setClickedOptionId(optionId);

      if (isCorrect) {
        if (fromInput) {
          setInputState('correct');
          setTypedGuess(currentPokemon.name);
        }

        playSuccessThenCry(currentPokemon.id, soundEnabled);
        setConfettiBurstKey((k) => k + 1);

        if (pokemonDetails) {
          recordGlossaryDiscovery(currentPokemon, pokemonDetails);
        } else {
          // Ensure glossary still gets enriched as soon as details resolve
          recordGlossaryDiscovery(currentPokemon, null);
          fetchPokemonDetails(currentPokemon.id).then((fetched) => {
            setPokemonDetails((prev) => prev ?? fetched);
            recordGlossaryDiscovery(currentPokemon, fetched);
          });
        }

        const exactRemaining = modeCfg.usesTimer
          ? Math.max(
              0,
              diffCfg.timeLimit - (performance.now() - roundStartTimeRef.current) / 1000
            )
          : undefined;
        if (exactRemaining !== undefined) {
          setTimeRemaining(exactRemaining);
        }

        const nextStreak = streak + 1;
        const nextBestMatchStreak = Math.max(bestMatchStreak, nextStreak);
        const nextDiscovered = discoveredCount + 1;
        const { earnedPoints, earnedXP, gainedExtraLife, gainedHint } = calculateRoundRewards(
          diffCfg,
          nextStreak,
          nextDiscovered,
          gameMode,
          exactRemaining
        );

        const nextScore = score + earnedPoints;
        const prevRankTitle = getRankInfo(trainerXP).current.title;
        const nextXP = trainerXP + earnedXP;
        const nextRankTitle = getRankInfo(nextXP).current.title;

        setStreak(nextStreak);
        setBestMatchStreak(nextBestMatchStreak);
        setDiscoveredCount(nextDiscovered);
        setScore(nextScore);
        setTrainerXP(nextXP);

        if (gainedHint) {
          setHintsCount((prev) => {
            const updated = prev + 1;
            persistStats({ hintsCount: updated });
            return updated;
          });
          showToast('10 acertos seguidos: +1 dica desbloqueada!');
        }

        setXpGainBadge(earnedXP);
        if (xpBadgeTimerRef.current) window.clearTimeout(xpBadgeTimerRef.current);
        xpBadgeTimerRef.current = window.setTimeout(() => setXpGainBadge(null), 1300);

        if (nextRankTitle !== prevRankTitle && !gainedHint) {
          showToast(`Evolução de Treinador: você alcançou ${nextRankTitle}`);
        }

        if (nextScore > highscore) {
          setHighscore(nextScore);
          persistStats({ highscore: nextScore });
        }
        if (nextStreak > bestStreak) {
          setBestStreak(nextStreak);
          persistStats({ bestStreak: nextStreak });
        }
        persistStats({ trainerXP: nextXP });

        let extraMsg = '';
        if (gainedHint) {
          extraMsg += ' · +1 dica';
        }
        if (gainedExtraLife) {
          setLives((prev) => {
            const updated = prev + 1;
            setMaxLivesSlot((m) => Math.max(m, updated));
            return updated;
          });
          extraMsg += ' · +1 vida bônus';
          showToast(`Marco de ${nextDiscovered} Pokémon: você ganhou +1 vida.`);
        }

        setPhase('ROUND_WON');
        setFeedback({
          text: `Acertou! É ${currentPokemon.name} (+${earnedPoints} pts${extraMsg})`,
          tone: 'win',
        });
      } else {
        if (fromInput) {
          setInputState('wrong');
        }
        playErrorThenCry(currentPokemon.id, soundEnabled);
        setStreak(0);
        const nextLives = lives - 1;
        setLives(nextLives);

        if (nextLives <= 0) {
          setPhase('GAME_OVER');
          finalizeMatchRecord('game_over', score, discoveredCount, bestMatchStreak);
          setFeedback({
            text: `Fim de jogo. Era ${currentPokemon.name}. Pontuação final: ${score}`,
            tone: 'lose',
          });
        } else {
          setPhase('ROUND_LOST');
          setFeedback({
            text: `Errou! Era ${currentPokemon.name}.`,
            tone: 'lose',
          });
        }
      }
    },
    [
      bestMatchStreak,
      bestStreak,
      currentPokemon,
      diffCfg,
      discoveredCount,
      finalizeMatchRecord,
      gameMode,
      highscore,
      lives,
      phase,
      pokemonDetails,
      score,
      showToast,
      soundEnabled,
      stopTimer,
      streak,
      trainerXP,
    ]
  );

  async function handleChooseHint(category: HintCategory) {
    if (phase !== 'PLAYING' || !currentPokemon || hintsCount <= 0 || hintLoading) return;
    if (revealedHints.some((h) => h.category === category)) return;

    let details = pokemonDetails;
    if (!details) {
      setHintLoading(true);
      details = await fetchPokemonDetails(currentPokemon.id);
      setPokemonDetails(details);
      setHintLoading(false);
    }

    const hintItem = buildHintContent(category, details);
    setRevealedHints((prev) => [...prev, hintItem]);
    setHintsCount((prev) => {
      const updated = Math.max(0, prev - 1);
      persistStats({ hintsCount: updated });
      return updated;
    });
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (phase === 'ROUND_WON' || phase === 'ROUND_LOST' || phase === 'GAME_OVER') {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (phase === 'GAME_OVER') {
            resetMatch(difficulty, gameMode);
          } else {
            startNewRound();
          }
        }
        return;
      }

      if (phase === 'PLAYING' && diffCfg.showButtons && currentPokemon) {
        const isTyping = document.activeElement === inputRef.current;
        if (!isTyping && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          const opt = options[idx];
          if (opt) {
            processGuessResult(isOptionMatch(opt.id, currentPokemon), opt.id, false);
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentPokemon,
    diffCfg.showButtons,
    difficulty,
    gameMode,
    options,
    phase,
    processGuessResult,
    resetMatch,
    startNewRound,
  ]);

  function toggleGeneration(genId: number) {
    setSelectedGens((prev) => {
      if (prev.has(genId) && prev.size === 1) {
        showToast('Mantenha pelo menos 1 geração selecionada.');
        return prev;
      }
      const next = new Set(prev);
      if (next.has(genId)) {
        next.delete(genId);
      } else {
        next.add(genId);
      }
      const nextPool = filterPokemonPool(pokemonList, next);
      if (phase === 'PLAYING' || phase === 'LOADING') {
        startNewRound(nextPool, difficulty, gameMode);
      }
      return next;
    });
  }

  function selectAllGens() {
    const next = new Set(GENERATIONS.map((g) => g.id));
    setSelectedGens(next);
    const nextPool = filterPokemonPool(pokemonList, next);
    if (phase === 'PLAYING' || phase === 'LOADING') {
      startNewRound(nextPool, difficulty, gameMode);
    }
  }

  function keepOnlyKanto() {
    const next = new Set([1]);
    setSelectedGens(next);
    showToast('Mantida apenas Gen 1 (Kanto).');
    const nextPool = filterPokemonPool(pokemonList, next);
    if (phase === 'PLAYING' || phase === 'LOADING') {
      startNewRound(nextPool, difficulty, gameMode);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phase !== 'PLAYING' || !currentPokemon) return;
    if (!typedGuess.trim()) {
      inputRef.current?.focus();
      return;
    }
    const isCorrect = isTypedNameMatch(typedGuess, currentPokemon);
    processGuessResult(isCorrect, null, true);
  }

  const timerPct = modeCfg.usesTimer ? getTimerPercentage(timeRemaining, diffCfg.timeLimit) : 100;
  const timerSeverity = getTimerSeverity(timeRemaining, diffCfg.timeLimit);
  const timerColorClass = !modeCfg.usesTimer
    ? 'bg-emerald-500/70'
    : timerSeverity === 'danger'
      ? 'bg-red-500'
      : timerSeverity === 'warning'
        ? 'bg-amber-500'
        : 'bg-blue-500';

  const roundFinished = phase === 'ROUND_WON' || phase === 'ROUND_LOST' || phase === 'GAME_OVER';
  const showTypeAccent = phase === 'ROUND_WON' && pokemonDetails !== null;
  const primaryTypeStyle = showTypeAccent
    ? getPrimaryTypeStyle(pokemonDetails.types)
    : null;

  const totalSlots = Math.max(maxLivesSlot, lives);
  const hintStreakProgress = streak % 10;

  const dynamicRuleSummary =
    gameMode === 'classic'
      ? `${diffCfg.initialLives} vidas · Sem contagem regressiva · ${
          diffCfg.allowInput && diffCfg.showButtons
            ? 'Digite ou escolha entre 4 opções'
            : diffCfg.allowInput
              ? 'Apenas digitação (geração oculta)'
              : 'Escolha entre 4 nomes'
        }`
      : gameMode === 'sudden_death'
        ? `1 vida única · ${diffCfg.timeLimit}s no relógio · 1 a 50 pts por velocidade · 1.5x XP`
        : diffCfg.ruleText;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Coluna Esquerda: Arena da Silhueta & Opções */}
        <section className="rounded-xl border border-slate-800 bg-[#131b2e] p-5 sm:p-6">
          {/* Box ao redor da imagem (colorido pelo tipo após acerto) */}
          <div
            className="relative flex h-64 items-center justify-center overflow-hidden rounded-lg border-2 transition-colors duration-300 sm:h-80"
            style={{
              borderColor: primaryTypeStyle ? primaryTypeStyle.borderHex : '#334155',
              boxShadow: primaryTypeStyle
                ? `inset 0 0 0 1px ${primaryTypeStyle.borderHex}, 0 0 24px ${primaryTypeStyle.softBg}`
                : undefined,
              background: primaryTypeStyle
                ? `radial-gradient(circle at center, #f8fafc 0%, ${primaryTypeStyle.hex}66 48%, #0f172a 100%)`
                : 'radial-gradient(circle at center, #dbeafe 0%, #93c5fd 42%, #1e293b 100%)',
            }}
            aria-live="polite"
          >
            <div
              className="pointer-events-none absolute h-52 w-52 rounded-full border-[12px] border-slate-900/10"
              aria-hidden="true"
            />

            <PokeballConfetti burstKey={confettiBurstKey} />

            {/* Número da carta + Tipo do Pokémon após acerto */}
            <div className="absolute top-3 right-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <div
                className={`inline-flex items-center gap-2 rounded-md bg-[#0b0f19]/90 px-2.5 py-1 transition-opacity duration-200 ${
                  revealed && currentPokemon ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <span className="font-mono text-blue-300 tabular-nums">
                  {currentPokemon ? formatDexNumber(currentPokemon.id) : '#0000'}
                </span>

                {phase === 'ROUND_WON' && pokemonDetails && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className={primaryTypeStyle?.textClass ?? 'text-slate-200'}>
                      {pokemonDetails.types.map(getTypeLabel).join(' / ')}
                    </span>
                  </>
                )}
              </div>

              <span className="rounded-md bg-[#0b0f19]/90 px-2.5 py-1 text-slate-100">
                {revealed && currentPokemon
                  ? getGenerationById(currentPokemon.id)
                  : diffCfg.showGenHint && currentPokemon
                    ? getGenerationById(currentPokemon.id)
                    : 'Gen desconhecida'}
              </span>
            </div>

            {!imageReady && (
              <div
                className="h-10 w-10 animate-spin rounded-full border-4 border-slate-900/20 border-t-red-500"
                role="status"
                aria-label="Carregando silhueta"
              />
            )}

            {currentPokemon && !imageFailed && (
              <img
                src={getArtworkUrl(currentPokemon.id)}
                alt={
                  revealed
                    ? `Ilustração oficial de ${currentPokemon.name}`
                    : 'Silhueta de um Pokémon misterioso'
                }
                referrerPolicy="no-referrer"
                draggable={false}
                className={`z-10 h-44 w-44 select-none object-contain transition-all duration-300 sm:h-52 sm:w-52 ${
                  imageReady ? 'opacity-100' : 'opacity-0'
                } ${revealed ? 'silhouette-revealed scale-105' : 'silhouette-hidden scale-100'}`}
              />
            )}

            {currentPokemon && imageFailed && imageReady && (
              <div className="z-10 flex flex-col items-center gap-2 text-center">
                <PokeballLifeIcon lost={false} />
                <span className="rounded bg-[#0b0f19]/85 px-3 py-1 text-xs font-semibold text-slate-200">
                  {revealed ? currentPokemon.name : 'Artwork indisponível offline'}
                </span>
              </div>
            )}

            <div className="absolute right-3 bottom-3.5 left-3 z-10 flex items-center justify-between gap-2">
              {revealed && currentPokemon ? (
                <button
                  type="button"
                  onClick={() => playPokemonCry(currentPokemon.id, soundEnabled)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0b0f19]/90 px-3 py-1.5 text-xs font-semibold text-blue-300 transition-colors hover:bg-blue-950"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Ouvir som
                </button>
              ) : (
                <span />
              )}

              <span className="rounded-md bg-[#0b0f19]/90 px-2.5 py-1 font-mono text-xs font-bold text-slate-100 tabular-nums">
                {modeCfg.usesTimer ? `${timeRemaining.toFixed(1)}s` : 'Clássico · Sem tempo'}
              </span>
            </div>

            <div className="absolute right-0 bottom-0 left-0 z-10 h-1.5 bg-[#0b0f19]/60">
              <div
                className={`h-full transition-[width] duration-100 ease-linear ${timerColorClass}`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          {/* Seletor de Dica (Extra: 1 dica a cada 10 acertos consecutivos) */}
          <div className="mt-4 rounded-lg border border-slate-800 bg-[#0f1626] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <Lightbulb className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Escolher Dica
              </span>
              <span className="font-mono text-slate-400 tabular-nums">
                Disponíveis: <strong className="text-amber-300">{hintsCount}</strong> · Próxima:{' '}
                {hintStreakProgress}/10 seg.
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {HINT_OPTIONS.map((opt) => {
                const alreadyUsed = revealedHints.some((h) => h.category === opt.category);
                const disabled =
                  phase !== 'PLAYING' || hintsCount <= 0 || alreadyUsed || hintLoading;

                return (
                  <button
                    key={opt.category}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleChooseHint(opt.category)}
                    className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      alreadyUsed
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                        : disabled
                          ? 'cursor-not-allowed border-slate-800 bg-[#131b2e] text-slate-500 opacity-60'
                          : 'border-slate-700 bg-[#131b2e] text-slate-200 hover:border-amber-400/60 hover:text-amber-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {revealedHints.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-2.5 text-xs">
                {revealedHints.map((hint) => (
                  <div key={hint.category} className="flex flex-wrap gap-1.5">
                    <span className="font-semibold text-amber-300">{hint.label}:</span>
                    <span className="text-slate-200">{hint.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Box ao redor das opções/entrada (colorido pelo tipo após acerto) */}
          <div
            className="mt-4 rounded-lg border-2 p-3.5 transition-colors duration-300"
            style={{
              borderColor: primaryTypeStyle ? primaryTypeStyle.borderHex : 'transparent',
              backgroundColor: primaryTypeStyle ? primaryTypeStyle.softBg : 'transparent',
              padding: primaryTypeStyle ? '14px' : '0px',
            }}
          >
            {diffCfg.allowInput && (
              <form onSubmit={handleFormSubmit} className="flex gap-2.5" autoComplete="off">
                <input
                  ref={inputRef}
                  type="text"
                  value={typedGuess}
                  onChange={(e) => setTypedGuess(e.target.value)}
                  disabled={phase !== 'PLAYING'}
                  placeholder="Digite o nome do Pokémon..."
                  aria-label="Nome do Pokémon"
                  className={`min-w-0 flex-1 rounded-lg border px-4 py-3 text-sm font-semibold text-slate-100 placeholder:text-slate-500 focus:outline-none ${
                    inputState === 'correct'
                      ? 'border-emerald-500 bg-emerald-500/15'
                      : inputState === 'wrong'
                        ? 'border-red-500 bg-red-500/15'
                        : 'border-slate-700 bg-[#0f1626] focus:border-blue-500'
                  }`}
                />
                <button
                  type="submit"
                  disabled={phase !== 'PLAYING'}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Confirmar
                </button>
              </form>
            )}

            {diffCfg.showButtons && (
              <div
                className={`${diffCfg.allowInput ? 'mt-3' : ''} grid grid-cols-1 gap-3 sm:grid-cols-2`}
              >
                {options.map((opt, idx) => {
                  const isAnswer = currentPokemon && opt.id === currentPokemon.id;
                  const isClicked = clickedOptionId === opt.id;

                  let btnStyle =
                    'border-slate-700/90 bg-[#19233c] text-slate-100 hover:border-blue-500 hover:bg-blue-500/15';
                  let inlineBorder: string | undefined;

                  if (roundFinished) {
                    if (isAnswer) {
                      btnStyle =
                        phase === 'ROUND_WON' && primaryTypeStyle
                          ? 'bg-[#0b0f19]/85 text-white'
                          : 'border-emerald-500 bg-emerald-500/20 text-emerald-200';
                      if (phase === 'ROUND_WON' && primaryTypeStyle) {
                        inlineBorder = primaryTypeStyle.borderHex;
                      }
                    } else if (isClicked) {
                      btnStyle = 'border-red-500 bg-red-500/20 text-red-200';
                    } else {
                      btnStyle = 'border-slate-800/80 bg-[#0f1626]/80 text-slate-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={phase !== 'PLAYING'}
                      onClick={() =>
                        currentPokemon &&
                        processGuessResult(isOptionMatch(opt.id, currentPokemon), opt.id, false)
                      }
                      style={inlineBorder ? { borderColor: inlineBorder } : undefined}
                      className={`flex min-h-12 items-center justify-between gap-2 rounded-lg border-2 px-4 py-3 text-left text-sm font-semibold transition-colors disabled:cursor-default ${btnStyle}`}
                    >
                      <span className="truncate">{opt.name}</span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Feedback e Ação de Próxima Rodada */}
          <div className="mt-5 border-t border-slate-800 pt-4">
            <p
              className={`min-h-6 text-center text-sm font-semibold ${
                feedback.tone === 'win'
                  ? 'text-emerald-400'
                  : feedback.tone === 'lose'
                    ? 'text-red-400'
                    : 'text-slate-400'
              }`}
            >
              {feedback.text}
            </p>

            {roundFinished && (
              <button
                type="button"
                onClick={() =>
                  phase === 'GAME_OVER' ? resetMatch(difficulty, gameMode) : startNewRound()
                }
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-colors ${
                  phase === 'GAME_OVER'
                    ? 'bg-red-600 hover:bg-red-500'
                    : 'bg-blue-600 hover:bg-blue-500'
                }`}
              >
                {phase === 'GAME_OVER' ? (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Jogar Novamente
                  </>
                ) : (
                  <>
                    Próximo Pokémon
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            )}
          </div>
        </section>

        {/* Coluna Direita: Progresso do Treinador, Modalidade, Dificuldade & Gerações */}
        <aside className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#131b2e]">
          {/* Patente e XP */}
          <div className="relative p-5">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Patente Atual</p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-100">
                  {rankInfo.current.title}
                </h2>
              </div>
              <div className="text-right font-mono text-xs text-slate-400 tabular-nums">
                <strong className="text-slate-100">{trainerXP}</strong>
                <span> / {rankInfo.next ? rankInfo.next.minXP : 'MÁX'} XP</span>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0b0f19]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-amber-400 transition-[width] duration-500 ease-out"
                style={{ width: `${rankInfo.progressPct}%` }}
              />
            </div>

            {xpGainBadge !== null && (
              <span className="mt-2 inline-block font-mono text-xs font-bold text-emerald-400 tabular-nums">
                +{xpGainBadge} XP ganhos
              </span>
            )}
          </div>

          {/* Vidas, Placar & Som */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" aria-label="Vidas restantes">
                {Array.from({ length: totalSlots }).map((_, idx) => (
                  <PokeballLifeIcon key={idx} lost={idx >= lives} />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (!next) stopActiveCry();
                  showToast(next ? 'Som ativado.' : 'Som silenciado.');
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0f1626] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    Som Ativo
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Silenciado
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-800/80 pt-3.5 text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-slate-400">Pontos</span>
                <span className="font-mono font-bold text-slate-100 tabular-nums">{score}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-slate-400">Recorde</span>
                <span className="font-mono font-bold text-slate-100 tabular-nums">{highscore}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-slate-400">Sequência</span>
                <span className="font-mono font-bold text-amber-400 tabular-nums">
                  {streak} (Máx {bestStreak})
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-slate-400">Vida Extra</span>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  {gameMode === 'sudden_death'
                    ? 'Desativada'
                    : `${discoveredCount % 50}/50 (${discoveredCount})`}
                </span>
              </div>
            </div>
          </div>

          {/* Modalidade e Dificuldade */}
          <div className="space-y-4 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">Modalidade</span>
                <span className="text-xs text-slate-500">
                  {catalogSource === 'online'
                    ? '1.025 espécies online'
                    : catalogSource === 'offline'
                      ? 'Base offline ativa'
                      : 'Sincronizando...'}
                </span>
              </div>

              <div
                className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-[#0f1626] p-1"
                role="group"
                aria-label="Selecionar modalidade de jogo"
              >
                {(['classic', 'timed', 'sudden_death'] as GameMode[]).map((mKey) => {
                  const cfg = GAME_MODES[mKey];
                  const isActive = gameMode === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      onClick={() => mKey !== gameMode && resetMatch(difficulty, mKey)}
                      className={`truncate whitespace-nowrap rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? mKey === 'classic'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : mKey === 'timed'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-red-500/20 text-red-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cfg.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-300">Dificuldade</span>
              <div
                className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-[#0f1626] p-1"
                role="group"
                aria-label="Selecionar dificuldade"
              >
                {(['easy', 'medium', 'hard'] as DifficultyKey[]).map((key) => {
                  const cfg = DIFFICULTIES[key];
                  const isActive = difficulty === key;
                  const livesLabel =
                    gameMode === 'sudden_death' ? '1 vida' : `${cfg.initialLives} vidas`;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => key !== difficulty && resetMatch(key, gameMode)}
                      className={`truncate whitespace-nowrap rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? key === 'easy'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : key === 'medium'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-red-500/20 text-red-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cfg.name} ({livesLabel})
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-slate-400">{dynamicRuleSummary}</p>
            </div>
          </div>

          {/* Gerações Ativas */}
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-300 tabular-nums">
                Gerações Ativas · {activePool.length} espécies
              </span>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={selectAllGens}
                  className="text-blue-400 hover:text-blue-300 hover:underline"
                >
                  Todas
                </button>
                <span className="text-slate-700" aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={keepOnlyKanto}
                  className="text-slate-400 hover:text-slate-200 hover:underline"
                >
                  Só Kanto
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GENERATIONS.map((gen) => {
                const checked = selectedGens.has(gen.id);
                return (
                  <label
                    key={gen.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors select-none ${
                      checked
                        ? 'border-blue-500/50 bg-blue-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#0f1626] text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleGeneration(gen.id)}
                      className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-blue-500"
                    />
                    <span className="truncate">{gen.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
