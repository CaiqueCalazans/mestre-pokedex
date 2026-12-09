---
name: round-timer
category: Mecânica
module: src/skills/round-timer/index.ts
---

# Skill: Cronômetro de Precisão da Rodada

## Responsabilidade
Controlar o tempo restante da rodada usando `performance.now()`, calcular percentual de barra contínua e classificar severidade visual (`normal`, `warning` <= 50%, `danger` <= 25%) até disparar timeout.

## Contratos
- **Entradas**: `remaining: number`, `total: number`
- **Saídas**: `getTimerSeverity()`, `getTimerPercentage()`, callback de expiração.
- **Dependências**: `difficulty-and-rules` (tempo limite por dificuldade).

## Melhorias Futuras Planejadas
1. **Bônus de Velocidade**: Conceder pontos extras para respostas em menos de 4 segundos.
2. **Pausa Automática ao Trocar de Aba**: Pausar o timer via `visibilitychange` para evitar derrotas injustas.
3. **Modo Zen (Sem Cronômetro)**: Opção de treino livre focada em aprendizado e memorização.
