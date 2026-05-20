import { PokemonEntry } from '../types/pokemon.types';

export const MIN_UNIQUE_SPECIES = 3;
export const MAX_TOTAL_WEIGHT = 1300;

export interface ValidationResult {
  uniqueSpeciesCount: number;
  totalWeight: number;
  errors: string[];
  isValid: boolean;
}

export function validateList(entries: PokemonEntry[]): ValidationResult {
  const speciesSet = new Set(entries.map((e) => e.species));
  const uniqueSpeciesCount = speciesSet.size;
  const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
  const errors: string[] = [];

  if (uniqueSpeciesCount < MIN_UNIQUE_SPECIES) {
    errors.push(
      `Select at least ${MIN_UNIQUE_SPECIES} different species (currently ${uniqueSpeciesCount}).`
    );
  }
  if (totalWeight > MAX_TOTAL_WEIGHT) {
    errors.push(
      `Total weight ${totalWeight} hg exceeds the ${MAX_TOTAL_WEIGHT} hg limit.`
    );
  }

  return {
    uniqueSpeciesCount,
    totalWeight,
    errors,
    isValid: errors.length === 0 && entries.length > 0,
  };
}
