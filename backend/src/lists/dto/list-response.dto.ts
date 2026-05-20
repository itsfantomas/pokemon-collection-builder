import { PokemonEntryDto } from './create-list.dto';

export interface PokemonListSummary {
  _id: string;
  name: string;
  totalWeight: number;
  uniqueSpeciesCount: number;
  pokemonCount: number;
  pokemonPreview: string[];
  createdAt: Date;
}

export interface PokemonListFull extends PokemonListSummary {
  pokemon: PokemonEntryDto[];
}
