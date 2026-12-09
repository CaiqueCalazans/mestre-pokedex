import { useState } from 'react';
import { GlossaryAndHistory } from './components/GlossaryAndHistory';
import { PokedexQuiz } from './components/PokedexQuiz';
import { SkillsExplorer } from './components/SkillsExplorer';

type AppTab = 'quiz' | 'glossary' | 'skills';

function PokeballBrandLogo() {
  return (
    <svg className="h-7 w-7 shrink-0" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#0f172a" strokeWidth="7" />
      <path d="M 5 50 A 45 45 0 0 1 95 50 Z" fill="#ef4444" />
      <line x1="5" y1="50" x2="95" y2="50" stroke="#0f172a" strokeWidth="8" />
      <circle cx="50" cy="50" r="15" fill="#ffffff" stroke="#0f172a" strokeWidth="7" />
      <circle cx="50" cy="50" r="6" fill="#94a3b8" />
    </svg>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('quiz');
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [dataVersion, setDataVersion] = useState<number>(0);

  function handleNewMatch() {
    setActiveTab('quiz');
    setResetSignal((n) => n + 1);
  }

  function handleDataCleared() {
    setDataVersion((v) => v + 1);
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100">
      {/* Top Bar Contract: 1 linha, 3 zonas separadas por gap-8 */}
      <header className="border-b border-slate-800 bg-[#0f1626]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          {/* Zona 1: Logo Pokébola + Wordmark em uma linha */}
          <a
            href="#quiz"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('quiz');
            }}
            className="font-display inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-white"
          >
            <PokeballBrandLogo />
            <span>Mestre Pokédex</span>
          </a>

          {/* Zona 2: Links de navegação limpos */}
          <nav
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
            aria-label="Navegação principal"
          >
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                activeTab === 'quiz'
                  ? 'border-red-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Jogar Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('glossary')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                activeTab === 'glossary'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Glossário e Histórico
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                activeTab === 'skills'
                  ? 'border-blue-500 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Skills e Melhorias
            </button>
          </nav>

          {/* Zona 3: 1 ação primária */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewMatch}
              className="shrink-0 whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              Nova Partida
            </button>
          </div>
        </div>
      </header>

      <main>
        {activeTab === 'quiz' ? (
          <PokedexQuiz resetSignal={resetSignal} dataVersion={dataVersion} />
        ) : activeTab === 'glossary' ? (
          <GlossaryAndHistory dataVersion={dataVersion} onDataCleared={handleDataCleared} />
        ) : (
          <SkillsExplorer />
        )}
      </main>
    </div>
  );
}
