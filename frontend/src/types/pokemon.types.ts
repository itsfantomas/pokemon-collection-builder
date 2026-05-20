export interface PokemonSummary {
  id: number;
  name: string;
  species: string;
  weight: number;
  height: number;
  spriteUrl: string;
  types: string[];
}

export interface PokemonEntry {
  pokemonId: number;
  name: string;
  species: string;
  weight: number;
  spriteUrl: string;
}
