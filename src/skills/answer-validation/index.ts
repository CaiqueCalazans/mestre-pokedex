import type { PokemonSpecies } from '../types';

export function normalizeGuessText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/♀/g, 'f')
    .replace(/♂/g, 'm')
    .replace(/[^a-z0-9]/g, '');
}

export function isTypedNameMatch(typed: string, pokemon: PokemonSpecies): boolean {
  const cleanTyped = normalizeGuessText(typed);
  if (!cleanTyped) return false;
  const cleanDisplay = normalizeGuessText(pokemon.name);
  const cleanRaw = normalizeGuessText(pokemon.rawName || pokemon.name);
  return cleanTyped === cleanDisplay || cleanTyped === cleanRaw;
}

export function isOptionMatch(optionId: number, targetPokemon: PokemonSpecies): boolean {
  return optionId === targetPokemon.id;
}
