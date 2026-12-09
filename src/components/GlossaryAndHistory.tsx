import { BookOpen, History, Search, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { playPokemonCry } from '../skills/audio-cry-engine';
import { DIFFICULTIES, GAME_MODES } from '../skills/difficulty-and-rules';
import {
  FALLBACK_POKEMON,
  fetchAllPokemon,
  GENERATIONS,
  getArtworkUrl,
  getGenerationById,
  getPrimaryTypeStyle,
  getTypeLabel,
} from '../skills/pokedex-catalog';
import { formatDexNumber } from '../skills/silhouette-stage';
import {
  clearAllTrainerData,
  getRankInfo,
  loadGlossary,
  loadMatchHistory,
  loadPersistedStats,
} from '../skills/trainer-progression';
import type { GlossaryEntry, MatchHistoryEntry, PokemonSpecies } from '../skills/types';

interface GlossaryAndHistoryProps {
  dataVersion: number;
  onDataCleared: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function GlossaryAndHistory({ dataVersion, onDataCleared }: GlossaryAndHistoryProps) {
  const [catalog, setCatalog] = useState<PokemonSpecies[]>(FALLBACK_POKEMON);
  const [glossary, setGlossary] = useState<Record<number, GlossaryEntry>>(() => loadGlossary());
  const [history, setHistory] = useState<MatchHistoryEntry[]>(() => loadMatchHistory());
  const [stats, setStats] = useState(() => loadPersistedStats());

  const [confirmingClear, setConfirmingClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGen, setSelectedGen] = useState<number | 'all'>('all');
  const [scopeFilter, setScopeFilter] = useState<'discovered' | 'all'>('discovered');

  useEffect(() => {
    let cancelled = false;
    fetchAllPokemon().then((res) => {
      if (!cancelled) setCatalog(res.species);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setGlossary(loadGlossary());
    setHistory(loadMatchHistory());
    setStats(loadPersistedStats());
  }, [dataVersion]);

  const discoveredEntries = useMemo(() => Object.values(glossary), [glossary]);
  const totalDiscovered = discoveredEntries.length;
  const totalCatalog = catalog.length;
  const rankInfo = useMemo(() => getRankInfo(stats.trainerXP), [stats.trainerXP]);

  const filteredGlossaryList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const baseList: Array<{ species: PokemonSpecies; entry: GlossaryEntry | null }> =
      scopeFilter === 'discovered'
        ? discoveredEntries
            .sort((a, b) => a.id - b.id)
            .map((entry) => ({
              species: { id: entry.id, rawName: entry.name.toLowerCase(), name: entry.name },
              entry,
            }))
        : catalog.map((species) => ({
            species,
            entry: glossary[species.id] ?? null,
          }));

    return baseList.filter(({ species, entry }) => {
      if (selectedGen !== 'all') {
        const gen = GENERATIONS.find((g) => g.id === selectedGen);
        if (!gen || species.id < gen.start || species.id > gen.end) return false;
      }

      if (!q) return true;
      const dexStr = formatDexNumber(species.id).toLowerCase();
      const idStr = String(species.id);
      if (entry) {
        const typeStr = entry.types?.map(getTypeLabel).join(' ').toLowerCase() ?? '';
        return (
          entry.name.toLowerCase().includes(q) ||
          typeStr.includes(q) ||
          dexStr.includes(q) ||
          idStr === q
        );
      }
      return dexStr.includes(q) || idStr === q;
    });
  }, [catalog, discoveredEntries, glossary, scopeFilter, searchTerm, selectedGen]);

  function handleConfirmClear() {
    clearAllTrainerData();
    setGlossary({});
    setHistory([]);
    setStats({ highscore: 0, bestStreak: 0, trainerXP: 0, hintsCount: 0 });
    setConfirmingClear(false);
    setClearedNotice(true);
    onDataCleared();
    window.setTimeout(() => setClearedNotice(false), 3000);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Cabeçalho com Métricas & Ação de Apagar Dados */}
      <div className="mb-8 flex flex-col gap-5 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium text-slate-400">
            {rankInfo.current.title} · {stats.trainerXP} XP · Recorde {stats.highscore} pts · Melhor
            sequência {stats.bestStreak} · Dicas: {stats.hintsCount}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl [text-wrap:balance]">
            Glossário Pokédex e Histórico de Pontuação
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Base de conhecimento construída com suas descobertas ({totalDiscovered} de{' '}
            {totalCatalog} espécies identificadas) e registro das partidas encerradas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!confirmingClear ? (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 transition-colors hover:border-red-500/70 hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Apagar Dados Salvos
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-950/40 p-1.5">
              <span className="px-2 text-xs font-semibold text-red-200">
                Apagar histórico, glossário, dicas e XP?
              </span>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="whitespace-nowrap rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {clearedNotice && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300"
        >
          Todos os dados de pontuação, histórico, dicas, XP e glossário foram apagados com sucesso.
        </div>
      )}

      {/* Seção 1: Histórico de Pontuação */}
      <section className="mb-8 rounded-xl border border-slate-800 bg-[#131b2e]">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-white">
              Histórico de Pontuação
            </h3>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {history.length} {history.length === 1 ? 'partida' : 'partidas'}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            Nenhuma partida registrada ainda. Finalize uma partida ou reinicie após pontuar para
            registrar aqui.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="px-6 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 font-semibold">Modalidade</th>
                  <th className="px-4 py-3 font-semibold">Dificuldade</th>
                  <th className="px-4 py-3 text-right font-semibold">Pontos</th>
                  <th className="px-4 py-3 text-right font-semibold">Acertos</th>
                  <th className="px-4 py-3 text-right font-semibold">Melhor Seq.</th>
                  <th className="px-6 py-3 text-right font-semibold">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {history.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-slate-800/30">
                    <td className="whitespace-nowrap px-6 py-3 font-mono text-slate-300 tabular-nums">
                      {formatDateTime(item.playedAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-100">
                      {GAME_MODES[item.mode]?.name ?? item.mode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                      {DIFFICULTIES[item.difficulty]?.name ?? item.difficulty}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-bold text-blue-300 tabular-nums">
                      {item.score}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-emerald-400 tabular-nums">
                      {item.discoveredCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-amber-400 tabular-nums">
                      {item.bestStreakInMatch}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-right text-slate-400">
                      {item.outcome === 'game_over' ? 'Fim de jogo' : 'Reiniciada'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Seção 2: Glossário Pokédex */}
      <section className="rounded-xl border border-slate-800 bg-[#131b2e]">
        <div className="flex flex-col gap-4 border-b border-slate-800 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Glossário de Conhecimento
              </h3>
              <p className="text-xs text-slate-400 tabular-nums">
                {totalDiscovered} de {totalCatalog} espécies descobertas
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex rounded-lg border border-slate-800 bg-[#0f1626] p-1"
              role="group"
              aria-label="Filtrar exibição do glossário"
            >
              <button
                type="button"
                onClick={() => setScopeFilter('discovered')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  scopeFilter === 'discovered'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Descobertas ({totalDiscovered})
              </button>
              <button
                type="button"
                onClick={() => setScopeFilter('all')}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  scopeFilter === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Catálogo ({totalCatalog})
              </button>
            </div>

            <select
              value={selectedGen}
              onChange={(e) =>
                setSelectedGen(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filtrar por geração"
              className="rounded-lg border border-slate-800 bg-[#0f1626] px-3 py-2 text-xs font-semibold text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Todas as gerações</option>
              {GENERATIONS.map((gen) => (
                <option key={gen.id} value={gen.id}>
                  {gen.label}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nome, tipo ou #ID..."
                aria-label="Buscar no glossário"
                className="w-full rounded-lg border border-slate-800 bg-[#0f1626] py-2 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {filteredGlossaryList.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            {totalDiscovered === 0 && scopeFilter === 'discovered'
              ? 'Seu glossário ainda está vazio. Acerte Pokémon no quiz para construir sua base de conhecimento.'
              : 'Nenhuma espécie encontrada para este filtro.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-slate-800/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {filteredGlossaryList.slice(0, 180).map(({ species, entry }) => {
              const discovered = entry !== null;
              const typeStyle =
                discovered && entry.types && entry.types.length > 0
                  ? getPrimaryTypeStyle(entry.types)
                  : null;

              return (
                <div
                  key={species.id}
                  className="flex items-start gap-4 border-b border-slate-800/70 p-4 sm:border-r"
                >
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border bg-[#0f1626]"
                    style={{
                      borderColor: typeStyle ? typeStyle.borderHex : '#1e293b',
                      backgroundColor: typeStyle ? typeStyle.softBg : '#0f1626',
                    }}
                  >
                    <img
                      src={getArtworkUrl(species.id)}
                      alt={discovered ? species.name : 'Espécie não descoberta'}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`h-13 w-13 object-contain ${
                        discovered ? '' : 'silhouette-hidden opacity-45'
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-mono text-blue-300 tabular-nums">
                        {formatDexNumber(species.id)}
                        {discovered && entry.types && entry.types.length > 0 && (
                          <span className={`ml-1.5 font-sans ${typeStyle?.textClass ?? ''}`}>
                            · {entry.types.map(getTypeLabel).join(' / ')}
                          </span>
                        )}
                      </span>
                      <span className="truncate">{getGenerationById(species.id)}</span>
                    </div>

                    <p className="mt-0.5 truncate text-sm font-bold text-slate-100">
                      {discovered ? entry.name : '???'}
                    </p>

                    {discovered && (entry.color || entry.weightKg || entry.heightMeters) && (
                      <p className="mt-0.5 truncate text-xs text-slate-400 tabular-nums">
                        {[
                          entry.color,
                          entry.weightKg ? `${entry.weightKg} kg` : null,
                          entry.heightMeters ? `${entry.heightMeters} m` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}

                    {discovered && entry.diet && (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500">
                        {entry.habitat ? `${entry.habitat} · ` : ''}
                        {entry.diet}
                      </p>
                    )}

                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                      <span>
                        {discovered
                          ? `${entry.hits} ${entry.hits === 1 ? 'acerto' : 'acertos'}`
                          : 'Ainda não descoberto'}
                      </span>

                      {discovered && (
                        <button
                          type="button"
                          onClick={() => playPokemonCry(species.id, true)}
                          className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                          title={`Ouvir som de ${entry.name}`}
                          aria-label={`Ouvir som de ${entry.name}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredGlossaryList.length > 180 && (
          <div className="border-t border-slate-800 px-6 py-3 text-center text-xs text-slate-500">
            Exibindo os primeiros 180 resultados. Use o filtro de geração ou busca para localizar
            espécies específicas.
          </div>
        )}
      </section>
    </div>
  );
}
