---
name: trainer-progression
category: Progressão
module: src/skills/trainer-progression/index.ts
---

# Skill: Progressão, Dicas, Histórico & Glossário

## Responsabilidade
Calcular recompensas de pontuação (1 a 50 pts proporcionais à velocidade nos modos Contra o Relógio e Morte Súbita; pontos base + combo no Clássico) e XP, conceder +1 dica a cada 10 acertos consecutivos e +1 vida extra a cada 50 acertos (exceto na Morte Súbita), persistir histórico e Glossário Pokédex em `localStorage`, evoluir por 6 patentes e permitir limpeza total dos dados.

## Contratos
- **Entradas**: `DifficultyConfig`, `GameMode`, `streak`, `discoveredCount`, `timeRemaining`, `trainerXP`, `PokemonSpecies`, `PokemonDetails`
- **Saídas**: `getRankInfo()`, `calculateRoundRewards()`, `loadGlossary()`, `recordGlossaryDiscovery()`, `loadMatchHistory()`, `appendMatchHistory()`, `clearAllTrainerData()`
- **Dependências**: `difficulty-and-rules`, `pokedex-catalog`.

## Melhorias Futuras Planejadas
1. **Insígnias por Geração**: Desbloquear medalhas regionais ao atingir metas em Kanto, Johto, Hoenn e demais regiões.
2. **Relatório de Precisão por Modalidade**: Estatísticas de taxa de acerto e tempo médio entre Clássico, Contra o Relógio e Morte Súbita.
3. **Exportação/Backup do Glossário em JSON**: Permitir transferir o progresso entre navegadores.
