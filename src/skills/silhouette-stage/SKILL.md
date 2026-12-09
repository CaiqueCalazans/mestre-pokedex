---
name: silhouette-stage
category: Interface
module: src/skills/silhouette-stage/index.ts
---

# Skill: Palco de Silhueta & Revelação

## Responsabilidade
Garantir o pré-carregamento estrito da imagem antes de exibi-la no palco (impedindo flash do Pokémon colorido), aplicar o filtro de silhueta preta de alto contraste, formatar o número na Pokédex e conduzir a revelação animada ao fim da rodada.

## Contratos
- **Entradas**: `artworkUrl: string`, `loadToken: number`, `revealed: boolean`
- **Saídas**: `preloadImageStrictly()`, `formatDexNumber()`, estado visual pronto/revelado.
- **Dependências**: `pokedex-catalog`.

## Melhorias Futuras Planejadas
1. **Prefetch da Próxima Rodada**: Pré-carregar silenciosamente a próxima silhueta para transição instantânea.
2. **Efeito de Rotação/Zoom no Difícil**: Aumentar o desafio com silhuetas rotacionadas ou espelhadas antes da revelação.
3. **Alternância de Sprite Shiny**: Chance rara de encontro Shiny ou seletor visual na revelação.
