import { Check, Copy, Download, FileCode2, FolderTree, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { buildCombinedSkillsMarkdown, SKILLS_REGISTRY } from '../skills/registry';
import { STORAGE_KEYS } from '../skills/trainer-progression';
import type { SkillCategory, SkillDefinition } from '../skills/types';

const CATEGORIES: Array<'Todas' | SkillCategory> = [
  'Todas',
  'Dados',
  'Mecânica',
  'Interface',
  'Mídia',
  'Progressão',
];

function loadCompletedBacklog(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.improvements);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

export function SkillsExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | SkillCategory>('Todas');
  const [query, setQuery] = useState('');
  const [activeSkillId, setActiveSkillId] = useState<string>(SKILLS_REGISTRY[0].id);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => loadCompletedBacklog());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILLS_REGISTRY.filter((skill) => {
      const matchesCat = selectedCategory === 'Todas' || skill.category === selectedCategory;
      const matchesQuery =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.title.toLowerCase().includes(q) ||
        skill.summary.toLowerCase().includes(q) ||
        skill.improvements.some((imp) => imp.title.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  const activeSkill: SkillDefinition =
    filteredSkills.find((s) => s.id === activeSkillId) ||
    filteredSkills[0] ||
    SKILLS_REGISTRY[0];

  const totalImprovements = SKILLS_REGISTRY.reduce(
    (acc, s) => acc + s.improvements.length,
    0
  );
  const completedCount = completedIds.size;

  function toggleImprovement(itemId: string) {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      try {
        localStorage.setItem(STORAGE_KEYS.improvements, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  async function handleCopySkillDoc(skill: SkillDefinition) {
    try {
      await navigator.clipboard.writeText(skill.skillMarkdown);
      setCopiedId(skill.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback ignored
    }
  }

  function handleDownloadAllMarkdown() {
    const md = buildCombinedSkillsMarkdown(completedIds);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mestre-pokedex-skills.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Cabeçalho da Arquitetura */}
      <div className="mb-8 flex flex-col gap-5 border-b border-slate-800 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium tracking-wide text-slate-400">
            Refatoração Modular · 1.767 linhas originais divididas em 7 módulos
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl [text-wrap:balance]">
            Arquitetura por Skills e Backlog de Evolução
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Cada capacidade do quiz original foi isolada em uma pasta própria sob{' '}
            <code className="font-mono text-xs text-slate-200">src/skills/</code> com
            contratos tipados e documento <code className="font-mono text-xs text-slate-200">SKILL.md</code>{' '}
            para facilitar melhorias futuras sem acoplamento.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="text-right text-xs text-slate-400 tabular-nums">
            <span className="block font-medium text-slate-200">
              {completedCount} de {totalImprovements} melhorias marcadas
            </span>
            <span>{SKILLS_REGISTRY.length} skills ativas em produção</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadAllMarkdown}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Exportar Skills (.md)
          </button>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0f1626] p-1"
          role="group"
          aria-label="Filtrar skills por categoria"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar skill ou melhoria..."
            aria-label="Buscar skill ou melhoria"
            className="w-full rounded-lg border border-slate-800 bg-[#0f1626] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Layout Principal: Lista de Skills (esquerda) + Detalhes & Backlog (direita) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_1fr]">
        {/* Coluna Esquerda: Índice de Skills */}
        <aside className="rounded-xl border border-slate-800 bg-[#131b2e]" aria-label="Lista de skills">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
              <FolderTree className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Módulos Extraídos
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {filteredSkills.length}/{SKILLS_REGISTRY.length}
            </span>
          </div>

          {filteredSkills.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-400">
              Nenhuma skill corresponde ao filtro atual.
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/80">
              {filteredSkills.map((skill) => {
                const isSelected = skill.id === activeSkill.id;
                const doneInSkill = skill.improvements.filter((i) =>
                  completedIds.has(i.id)
                ).length;

                return (
                  <li key={skill.id}>
                    <button
                      type="button"
                      onClick={() => setActiveSkillId(skill.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-blue-600/10 text-white'
                          : 'text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-400">
                          {skill.name}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {skill.category} · {doneInSkill}/{skill.improvements.length}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-100">
                        {skill.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {skill.summary}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Coluna Direita: Especificação da Skill Ativa */}
        <section className="rounded-xl border border-slate-800 bg-[#131b2e]">
          {/* Cabeçalho da Skill */}
          <div className="flex flex-col gap-4 border-b border-slate-800 p-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{activeSkill.category}</span>
                <span aria-hidden="true">·</span>
                <code className="font-mono text-slate-300">{activeSkill.modulePath}</code>
                <span aria-hidden="true">·</span>
                <span>{activeSkill.originalLinesRef}</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
                {activeSkill.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {activeSkill.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopySkillDoc(activeSkill)}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0f1626] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              {copiedId === activeSkill.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  SKILL.md Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Copiar SKILL.md
                </>
              )}
            </button>
          </div>

          {/* Responsabilidades */}
          <div className="border-b border-slate-800 p-6">
            <h4 className="text-xs font-semibold tracking-wide text-slate-400">
              Responsabilidades Isoladas
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              {activeSkill.responsibilities.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contratos Técnicos (Entradas / Saídas / Dependências) */}
          <div className="grid grid-cols-1 divide-y divide-slate-800 border-b border-slate-800 md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="p-5">
              <h4 className="text-xs font-semibold text-slate-400">Entradas</h4>
              <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-slate-200">
                {activeSkill.inputs.map((inp) => (
                  <li key={inp} className="truncate" title={inp}>
                    {inp}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5">
              <h4 className="text-xs font-semibold text-slate-400">Saídas e API</h4>
              <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-blue-300">
                {activeSkill.outputs.map((out) => (
                  <li key={out} className="truncate" title={out}>
                    {out}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5">
              <h4 className="text-xs font-semibold text-slate-400">Dependências</h4>
              <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-slate-300">
                {activeSkill.dependencies.length > 0 ? (
                  activeSkill.dependencies.map((dep) => (
                    <li key={dep}>
                      <button
                        type="button"
                        onClick={() => setActiveSkillId(dep)}
                        className="text-amber-300 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-200"
                      >
                        {dep}
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-500">Nenhuma (módulo base)</li>
                )}
              </ul>
            </div>
          </div>

          {/* Backlog de Melhorias Futuras */}
          <div className="border-b border-slate-800 p-6">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-xs font-semibold text-slate-400">
                Roadmap de Melhorias Posteriores
              </h4>
              <span className="text-xs text-slate-500">
                Marque os itens conforme forem implementados
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-800/80 border-t border-slate-800">
              {activeSkill.improvements.map((imp) => {
                const checked = completedIds.has(imp.id);
                const priorityColor =
                  imp.priority === 'Alta'
                    ? 'text-red-400'
                    : imp.priority === 'Média'
                      ? 'text-amber-400'
                      : 'text-slate-400';

                return (
                  <label
                    key={imp.id}
                    className="flex cursor-pointer items-start gap-3.5 py-3.5 transition-colors hover:bg-slate-800/25"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleImprovement(imp.id)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-blue-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            checked ? 'text-slate-500 line-through' : 'text-slate-100'
                          }`}
                        >
                          {imp.title}
                        </span>
                        <span className={`text-xs font-semibold ${priorityColor}`}>
                          Prioridade {imp.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {imp.description}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Impacto: {imp.impact}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Prévia do SKILL.md */}
          <div className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
                <FileCode2 className="h-4 w-4" aria-hidden="true" />
                Arquivo de Especificação ({activeSkill.docPath})
              </span>
            </div>
            <pre className="max-h-72 overflow-x-auto overflow-y-auto rounded-lg border border-slate-800 bg-[#0b0f19] p-4 font-mono text-xs leading-relaxed text-slate-300">
              {activeSkill.skillMarkdown}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
