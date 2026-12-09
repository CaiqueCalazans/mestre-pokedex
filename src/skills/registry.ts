import answerValidationDoc from './answer-validation/SKILL.md?raw';
import audioCryEngineDoc from './audio-cry-engine/SKILL.md?raw';
import difficultyAndRulesDoc from './difficulty-and-rules/SKILL.md?raw';
import pokedexCatalogDoc from './pokedex-catalog/SKILL.md?raw';
import roundTimerDoc from './round-timer/SKILL.md?raw';
import silhouetteStageDoc from './silhouette-stage/SKILL.md?raw';
import trainerProgressionDoc from './trainer-progression/SKILL.md?raw';
import type { SkillDefinition } from './types';

export const SKILLS_REGISTRY: SkillDefinition[] = [
  {
    id: 'pokedex-catalog',
    name: 'pokedex-catalog',
    title: 'Catálogo Pokédex, Tipos & Multi-Geração',
    category: 'Dados',
    modulePath: 'src/skills/pokedex-catalog/index.ts',
    docPath: 'src/skills/pokedex-catalog/SKILL.md',
    originalLinesRef: 'Linhas 910–1005 e 1260–1424 do HTML original',
    summary:
      'Gerencia as 1.025 espécies da PokeAPI, paleta de 18 tipos elementais em PT-BR, detalhes individuais (cor, peso, altura, habitat, dieta) e gerações.',
    responsibilities: [
      'Carregar lista completa de 1.025 espécies via PokeAPI com fallback automático embutido.',
      'Buscar e armazenar em cache os detalhes da espécie (tipos, cor, peso, altura, habitat e dieta) para dicas, coloração e glossário.',
      'Mapear os 18 tipos elementais com nomes em português e cores dedicadas para destacar imagem e opções após acerto.',
      'Filtrar o pool ativo de sorteio conforme gerações marcadas pelo jogador.',
    ],
    inputs: ['selectedGens: Set<number>', 'pokemonId: number', 'rawName: string'],
    outputs: ['CatalogLoadResult', 'fetchPokemonDetails()', 'getPrimaryTypeStyle()', 'getTypeLabel()'],
    dependencies: [],
    skillMarkdown: pokedexCatalogDoc,
    improvements: [
      {
        id: 'cat-1',
        title: 'Cache local com IndexedDB e TTL',
        description: 'Armazenar a resposta de 1.025 espécies localmente por 7 dias para inicialização instantânea.',
        priority: 'Alta',
        impact: 'Elimina latência de rede após a primeira visita.',
      },
      {
        id: 'cat-2',
        title: 'Filtro por Tipo Elemental',
        description: 'Permitir treinar por tipos específicos (Fogo, Água, Dragão, Fantasma) além das gerações.',
        priority: 'Média',
        impact: 'Aumenta o valor educativo e de rejogabilidade.',
      },
      {
        id: 'cat-3',
        title: 'Suporte a Formas Regionais e Mega',
        description: 'Incluir variantes de Alola, Galar, Hisui, Paldea e Mega Evoluções no catálogo.',
        priority: 'Baixa',
        impact: 'Expande o desafio para treinadores veteranos.',
      },
    ],
  },
  {
    id: 'difficulty-and-rules',
    name: 'difficulty-and-rules',
    title: 'Modalidades, Dificuldade & Sorteio',
    category: 'Mecânica',
    modulePath: 'src/skills/difficulty-and-rules/index.ts',
    docPath: 'src/skills/difficulty-and-rules/SKILL.md',
    originalLinesRef: 'Linhas 923–960, 1426–1451 e 1515–1523 do HTML original',
    summary:
      'Define as 3 modalidades (Clássico, Contra o Relógio e Morte Súbita), os 3 níveis de dificuldade e o sorteio sem repetição imediata.',
    responsibilities: [
      'Configurar as modalidades Clássico (sem relógio), Contra o Relógio (timer por dificuldade) e Morte Súbita (timer + 1 vida única).',
      'Centralizar as regras de Fácil (5 vidas, 25s, 4 opções), Médio (4 vidas, 20s, input + opções) e Difícil (3 vidas, 15s, apenas input e geração oculta).',
      'Sortear resposta correta e distratores distintos dentro do pool filtrado evitando repetições recentes.',
    ],
    inputs: ['GameMode', 'DifficultyKey', 'pool: PokemonSpecies[]', 'excludeIds: Set<number>'],
    outputs: ['GAME_MODES[mode]', 'DIFFICULTIES[key]', 'getEffectiveInitialLives()', 'RoundCandidates'],
    dependencies: ['pokedex-catalog'],
    skillMarkdown: difficultyAndRulesDoc,
    improvements: [
      {
        id: 'diff-1',
        title: 'Histórico completo de sessão sem repetição',
        description: 'Persistir IDs já sorteados na partida até completar todo o pool ativo.',
        priority: 'Alta',
        impact: 'Impede sorteios repetidos em seleções menores de gerações.',
      },
      {
        id: 'diff-2',
        title: 'Sistema de Dicas com custo de pontos',
        description: 'Permitir revelar a primeira letra ou tipo elemental no modo Difícil em troca de metade dos pontos.',
        priority: 'Média',
        impact: 'Reduz frustração sem quebrar o desafio.',
      },
      {
        id: 'diff-3',
        title: 'Modo Sobrevivência Progressivo',
        description: 'Reduzir gradualmente o tempo limite a cada 10 acertos consecutivos.',
        priority: 'Baixa',
        impact: 'Cria um modo arcade competitivo de longa duração.',
      },
    ],
  },
  {
    id: 'silhouette-stage',
    name: 'silhouette-stage',
    title: 'Palco de Silhueta & Revelação',
    category: 'Interface',
    modulePath: 'src/skills/silhouette-stage/index.ts',
    docPath: 'src/skills/silhouette-stage/SKILL.md',
    originalLinesRef: 'Linhas 422–590, 1492–1513 e 1608–1615 do HTML original',
    summary:
      'Pré-carrega a artwork antes de exibi-la (evitando vazamento colorido), aplica filtro preto de silhueta e conduz a revelação ao fim da rodada.',
    responsibilities: [
      'Executar pré-carregamento estrito com token de cancelamento contra troca rápida de geração ou dificuldade.',
      'Aplicar silhueta de alto contraste (brightness 0 + contrast 1000%) até a resposta ou timeout.',
      'Exibir fallback SVG limpo caso a imagem da PokeAPI esteja inacessível.',
      'Formatar número oficial da Pokédex (#0001) durante a revelação.',
    ],
    inputs: ['artworkUrl: string', 'loadToken: number', 'revealed: boolean'],
    outputs: ['preloadImageStrictly()', 'formatDexNumber()'],
    dependencies: ['pokedex-catalog'],
    skillMarkdown: silhouetteStageDoc,
    improvements: [
      {
        id: 'sil-1',
        title: 'Prefetch da próxima silhueta em segundo plano',
        description: 'Baixar a imagem da próxima rodada durante a tela de feedback para troca instantânea.',
        priority: 'Alta',
        impact: 'Zera o tempo de espera percebido entre rodadas.',
      },
      {
        id: 'sil-2',
        title: 'Transformações visuais no modo Difícil',
        description: 'Rotação ou espelhamento leve opcional da silhueta no modo Difícil.',
        priority: 'Média',
        impact: 'Aumenta a profundidade visual do desafio.',
      },
      {
        id: 'sil-3',
        title: 'Encontro Shiny raro na revelação',
        description: 'Alternar ocasionalmente para sprite Shiny oficial ao acertar o Pokémon.',
        priority: 'Baixa',
        impact: 'Surpresa gratificante alinhada ao universo Pokémon.',
      },
    ],
  },
  {
    id: 'answer-validation',
    name: 'answer-validation',
    title: 'Validação & Normalização de Respostas',
    category: 'Mecânica',
    modulePath: 'src/skills/answer-validation/index.ts',
    docPath: 'src/skills/answer-validation/SKILL.md',
    originalLinesRef: 'Linhas 1310–1326 e 1617–1648 do HTML original',
    summary:
      'Processa escolhas por botão e valida textos digitados com normalização tolerante de acentos, pontuação e símbolos de gênero.',
    responsibilities: [
      'Normalizar texto removendo diacríticos, espaços, hífens e convertendo ♀/♂ para f/m.',
      'Comparar entrada do usuário tanto com o nome formatado quanto com o slug oficial da PokeAPI.',
      'Validar cliques diretos em alternativas múltiplas.',
    ],
    inputs: ['typed: string', 'optionId: number', 'targetPokemon: PokemonSpecies'],
    outputs: ['normalizeGuessText()', 'isTypedNameMatch()', 'isOptionMatch()'],
    dependencies: ['pokedex-catalog'],
    skillMarkdown: answerValidationDoc,
    improvements: [
      {
        id: 'val-1',
        title: 'Tolerância a pequenos erros (Levenshtein ≤ 1)',
        description: 'Aceitar ou sinalizar digitação quase exata em nomes longos como Fletchinder ou Crabominable.',
        priority: 'Alta',
        impact: 'Melhora muito a experiência no celular e no modo Difícil.',
      },
      {
        id: 'val-2',
        title: 'Atalhos de teclado (1–4 e Enter)',
        description: 'Permitir responder opções com teclas numéricas e avançar com Enter.',
        priority: 'Alta',
        impact: 'Torna o fluxo de jogo no desktop extremamente ágil.',
      },
      {
        id: 'val-3',
        title: 'Autocomplete opcional no modo Médio',
        description: 'Exibir sugestões discretas após 3 letras digitadas para auxiliar nomes menos conhecidos.',
        priority: 'Baixa',
        impact: 'Suaviza a curva de aprendizado entre Fácil e Difícil.',
      },
    ],
  },
  {
    id: 'round-timer',
    name: 'round-timer',
    title: 'Cronômetro de Precisão da Rodada',
    category: 'Mecânica',
    modulePath: 'src/skills/round-timer/index.ts',
    docPath: 'src/skills/round-timer/SKILL.md',
    originalLinesRef: 'Linhas 1453–1489 e 1707–1731 do HTML original',
    summary:
      'Controla a contagem regressiva de alta precisão via performance.now(), severidade visual progressiva e disparo de timeout.',
    responsibilities: [
      'Calcular tempo restante sem deriva usando performance.now().',
      'Atualizar barra contínua e severidade visual (normal > 50%, warning ≤ 50%, danger ≤ 25%).',
      'Encerrar a rodada automaticamente e descontar vida quando o relógio zerar.',
    ],
    inputs: ['remaining: number', 'total: number'],
    outputs: ['getTimerSeverity()', 'getTimerPercentage()'],
    dependencies: ['difficulty-and-rules'],
    skillMarkdown: roundTimerDoc,
    improvements: [
      {
        id: 'tim-1',
        title: 'Pausa automática ao trocar de aba',
        description: 'Escutar visibilitychange para pausar a contagem quando o navegador estiver em segundo plano.',
        priority: 'Alta',
        impact: 'Evita perda injusta de vidas por troca de janela.',
      },
      {
        id: 'tim-4',
        title: 'Exibição do tempo de reação médio',
        description: 'Mostrar o tempo médio de resposta das rodadas vencidas no resumo da partida.',
        priority: 'Média',
        impact: 'Ajuda o jogador a otimizar a pontuação de 1 a 50 pts.',
      },
    ],
  },
  {
    id: 'audio-cry-engine',
    name: 'audio-cry-engine',
    title: 'Motor de Áudio, Efeitos & Grito (Cry)',
    category: 'Mídia',
    modulePath: 'src/skills/audio-cry-engine/index.ts',
    docPath: 'src/skills/audio-cry-engine/SKILL.md',
    originalLinesRef: 'Linhas 1086–1163 do HTML original',
    summary:
      'Executa som de acerto (plim) ou erro (buzina) antes do grito oficial (.ogg) do Pokémon, com sintetizador retro via Web Audio API como fallback.',
    responsibilities: [
      'Tocar som cristalino de acerto (plim) antes do grito ao acertar e buzina de erro antes do grito ao errar ou esgotar o tempo.',
      'Reproduzir áudio oficial .ogg correspondente ao ID da espécie com cancelamento seguro entre rodadas.',
      'Gerar síntese retro exclusiva via oscilador + LFO baseada no ID quando offline ou bloqueado.',
      'Respeitar estado global de som ativo/silenciado.',
    ],
    inputs: ['pokemonId: number', 'soundEnabled: boolean'],
    outputs: ['playSuccessThenCry()', 'playErrorThenCry()', 'playPokemonCry()', 'stopActiveCry()'],
    dependencies: [],
    skillMarkdown: audioCryEngineDoc,
    improvements: [
      {
        id: 'aud-2',
        title: 'Modo Desafio Auditivo (Ouvir antes)',
        description: 'Permitir reproduzir o grito como pista antes de revelar o Pokémon.',
        priority: 'Média',
        impact: 'Cria uma nova dimensão de jogo baseada em memória sonora.',
      },
      {
        id: 'aud-3',
        title: 'Controle de volume granular',
        description: 'Substituir o botão binário por slider simples com preferência salva.',
        priority: 'Baixa',
        impact: 'Dá controle fino ao jogador.',
      },
      {
        id: 'aud-4',
        title: 'Fanfarra de evolução de patente',
        description: 'Adicionar acorde comemorativo quando o treinador alcançar uma nova patente.',
        priority: 'Baixa',
        impact: 'Destaca marcos de progressão de longo prazo.',
      },
    ],
  },
  {
    id: 'trainer-progression',
    name: 'trainer-progression',
    title: 'Progressão, Dicas, Histórico & Glossário',
    category: 'Progressão',
    modulePath: 'src/skills/trainer-progression/index.ts',
    docPath: 'src/skills/trainer-progression/SKILL.md',
    originalLinesRef: 'Linhas 963–970, 1007–1022 e 1166–1258 do HTML original',
    summary:
      'Calcula pontuação por velocidade (1 a 50 pts no relógio), dicas a cada 10 acertos seguidos, histórico de partidas, Glossário enriquecido e reset de dados.',
    responsibilities: [
      'Pontuar de 50 pts (acerto imediato) a 1 pt (próximo de 0s) nos modos Contra o Relógio e Morte Súbita.',
      'Conceder +1 dica selecionável (tipo, cor, peso/altura ou hábito/dieta) a cada 10 acertos consecutivos.',
      'Renderizar vidas em Pokébolas SVG e conceder vida bônus a cada 50 acertos (exceto na Morte Súbita).',
      'Registrar cada espécie descoberta no Glossário Pokédex com tipos, cor, medidas e dieta, além do histórico de partidas.',
      'Permitir limpar todos os dados salvos (histórico, glossário, dicas, XP e recordes) com confirmação segura.',
    ],
    inputs: ['diffCfg: DifficultyConfig', 'mode: GameMode', 'streak: number', 'timeRemaining?: number'],
    outputs: ['getRankInfo()', 'calculateRoundRewards()', 'loadGlossary()', 'recordGlossaryDiscovery()', 'clearAllTrainerData()'],
    dependencies: ['difficulty-and-rules', 'pokedex-catalog'],
    skillMarkdown: trainerProgressionDoc,
    improvements: [
      {
        id: 'pro-2',
        title: 'Insígnias por Geração completada',
        description: 'Desbloquear medalhas regionais ao atingir metas em Kanto, Johto, Hoenn e demais regiões.',
        priority: 'Média',
        impact: 'Estimula explorar gerações menos jogadas.',
      },
      {
        id: 'pro-3',
        title: 'Estatísticas de precisão e tempo médio',
        description: 'Registrar taxa de acerto e tempo médio por nível de dificuldade e modalidade.',
        priority: 'Baixa',
        impact: 'Oferece métricas reais de evolução do jogador.',
      },
      {
        id: 'pro-4',
        title: 'Exportação e backup do Glossário em JSON',
        description: 'Permitir salvar e restaurar a coleção Pokédex entre diferentes dispositivos.',
        priority: 'Baixa',
        impact: 'Garante portabilidade da base de conhecimento adquirida.',
      },
    ],
  },
];

export function buildCombinedSkillsMarkdown(
  completedIds: Set<string>
): string {
  const header = [
    '# Mestre Pokédex — Arquitetura Modular por Skills',
    '',
    'Documento gerado a partir da refatoração do arquivo monolítico `mestre_pok_dex_quem_esse_pok_mon_7e80de58.html` em 7 skills independentes.',
    '',
    '## Visão Geral das Skills',
    '',
    ...SKILLS_REGISTRY.map(
      (s, i) => `${i + 1}. **${s.name}** (${s.category}) — \`${s.modulePath}\``
    ),
    '',
    '---',
    '',
  ].join('\n');

  const body = SKILLS_REGISTRY.map((skill) => {
    const checklist = skill.improvements
      .map(
        (item) =>
          `- [${completedIds.has(item.id) ? 'x' : ' '}] **${item.title}** (Prioridade: ${item.priority}) — ${item.description}`
      )
      .join('\n');

    return [
      skill.skillMarkdown.trim(),
      '',
      '### Checklist de Melhoria Posterior',
      checklist,
      '',
      '---',
      '',
    ].join('\n');
  }).join('\n');

  return header + body;
}
