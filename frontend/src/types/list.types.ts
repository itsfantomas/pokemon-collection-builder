import { PokemonEntry } from './pokemon.types';

export interface PokemonListSummary {
  _id: string;
  name: string;
  totalWeight: number;
  uniqueSpeciesCount: number;
  pokemonCount: number;
  pokemonPreview: string[];
  createdAt: string;
}

export interface PokemonListFull extends PokemonListSummary {
  pokemon: PokemonEntry[];
}
