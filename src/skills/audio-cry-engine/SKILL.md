---
name: audio-cry-engine
category: Mídia
module: src/skills/audio-cry-engine/index.ts
---

# Skill: Motor de Áudio, Efeitos & Grito (Cry)

## Responsabilidade
Tocar efeitos sonoros imediatos de feedback via Web Audio API ("plim" de acerto e "buzina" de erro) antes de reproduzir o grito oficial (`.ogg`) da PokeAPI ou sua síntese retro determinística, gerenciando cancelamento de faixas pendentes e silenciamento global.

## Contratos
- **Entradas**: `pokemonId: number`, `soundEnabled: boolean`
- **Saídas**: `playSuccessThenCry()`, `playErrorThenCry()`, `playSuccessChime()`, `playErrorBuzzer()`, `playPokemonCry()`, `stopActiveCry()`
- **Dependências**: Nenhuma.

## Melhorias Futuras Planejadas
1. **Modo Desafio Auditivo**: Jogar ouvindo apenas o Cry do Pokémon antes de revelar a silhueta.
2. **Controle de Volume Granular**: Slider independente entre efeitos de UI e gritos dos Pokémon.
3. **Efeito de Evolução de Patente**: Fanfarra sutil ao subir de patente de treinador.
