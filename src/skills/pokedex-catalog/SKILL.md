---
name: pokedex-catalog
category: Dados
module: src/skills/pokedex-catalog/index.ts
---

# Skill: Catálogo Pokédex, Tipos & Multi-Geração

## Responsabilidade
Gerenciar o catálogo completo das 1.025 espécies oficiais da PokeAPI (incluindo base offline embutida), buscar detalhes individuais (tipos elementais com paleta cromática em PT-BR, cor, peso, altura, habitat e dieta), formatar nomes especiais e filtrar por gerações ativas.

## Contratos
- **Entradas**: `selectedGens: Set<number>`, `pokemonId: number`
- **Saídas**: `CatalogLoadResult`, `fetchPokemonDetails()`, `POKEMON_TYPE_STYLES`, `getPrimaryTypeStyle()`, `getTypeLabel()`, `filterPokemonPool()`
- **Dependências**: Nenhuma (skill folha de dados).

## Melhorias Futuras Planejadas
1. **Cache em IndexedDB / localStorage com TTL**: Evitar requisição repetida à PokeAPI a cada reload.
2. **Filtro por Tipo Elemental**: Permitir treinar apenas Pokémon de Fogo, Água, Dragão, etc.
3. **Suporte a Formas Alternativas**: Incluir formas de Alola, Galar, Hisui, Paldea e Mega Evoluções.
