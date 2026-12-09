---
name: answer-validation
category: Mecânica
module: src/skills/answer-validation/index.ts
---

# Skill: Validação & Normalização de Respostas

## Responsabilidade
Validar tanto cliques em múltiplas alternativas quanto respostas digitadas, aplicando normalização tolerante (remoção de acentos, pontuação e conversão de ♀/♂ para f/m) comparada contra `name` e `rawName`.

## Contratos
- **Entradas**: `typed: string` ou `optionId: number`, `targetPokemon: PokemonSpecies`
- **Saídas**: `boolean` via `isTypedNameMatch()` e `isOptionMatch()`
- **Dependências**: `pokedex-catalog` (tipos de espécie).

## Melhorias Futuras Planejadas
1. **Tolerância a Erros de Digitação (Levenshtein)**: Aceitar nomes com 1 letra trocada e avisar que foi quase exato.
2. **Atalhos de Teclado (1–4 e Enter)**: Acelerar jogabilidade no desktop sem depender apenas do mouse.
3. **Autocomplete Opcional no Médio**: Sugestões discretas após digitar 3 caracteres.
