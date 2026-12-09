---
name: difficulty-and-rules
category: Mecânica
module: src/skills/difficulty-and-rules/index.ts
---

# Skill: Regras de Dificuldade, Modalidades & Sorteio

## Responsabilidade
Definir os parâmetros de jogabilidade para os modos Fácil, Médio e Difícil, gerenciar as 3 modalidades de jogo (Clássico sem cronômetro, Contra o Relógio com contagem regressiva e Morte Súbita com contagem regressiva e 1 vida) e sortear candidatos sem repetição imediata.

## Contratos
- **Entradas**: `GameMode`, `DifficultyKey`, `pool: PokemonSpecies[]`, `excludeIds: Set<number>`
- **Saídas**: `GAME_MODES[mode]`, `DIFFICULTIES[key]`, `getEffectiveInitialLives()`, `RoundCandidates { answer, options }`
- **Dependências**: `pokedex-catalog`.

## Melhorias Futuras Planejadas
1. **Histórico de Sessão sem Repetição**: Garantir que nenhuma espécie apareça duas vezes até esgotar o pool selecionado.
2. **Sistema de Dicas com Custo de Pontos**: Permitir revelar o tipo elemental ou a primeira letra no modo Difícil.
3. **Modo Sobrevivência Progressivo**: Dificuldade progressiva em que o tempo diminui a cada 10 acertos.
