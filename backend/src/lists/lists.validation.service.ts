import { Injectable, Logger } from '@nestjs/common';
import { PokemonService } from '../pokemon/pokemon.service';
import { PokemonEntryDto } from './dto/create-list.dto';

export interface VerifiedEntry {
  pokemonId: number;
  name: string;
  species: string;
  weight: number;
  spriteUrl: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  verifiedEntries: VerifiedEntry[];
  totalWeight: number;
  uniqueSpeciesCount: number;
}

@Injectable()
export class ListsValidationService {
  private readonly logger = new Logger(ListsValidationService.name);

  static readonly MIN_UNIQUE_SPECIES = 3;
  static readonly MAX_TOTAL_WEIGHT = 1300;

  constructor(private readonly pokemonService: PokemonService) {}

  async validate(entries: PokemonEntryDto[]): Promise<ValidationResult> {
    const errors: string[] = [];
    const verifiedEntries: VerifiedEntry[] = [];

    for (const entry of entries) {
      const pokemon = await this.pokemonService.getById(entry.pokemonId);

      if (!pokemon) {
        errors.push(`Pokémon with ID ${entry.pokemonId} not found`);
        continue;
      }

      // Anti-tamper: overwrite client data with API data
      verifiedEntries.push({
        pokemonId: pokemon.id,
        name: pokemon.name,
        species: pokemon.species,
        weight: pokemon.weight,
        spriteUrl: pokemon.spriteUrl,
      });
    }

    const uniqueSpecies = new Set(verifiedEntries.map((e) => e.species));
    const uniqueSpeciesCount = uniqueSpecies.size;
    const totalWeight = verifiedEntries.reduce((sum, e) => sum + e.weight, 0);

    if (uniqueSpeciesCount < ListsValidationService.MIN_UNIQUE_SPECIES) {
      errors.push(
        `List must contain at least ${ListsValidationService.MIN_UNIQUE_SPECIES} unique species (found ${uniqueSpeciesCount})`,
      );
    }

    if (totalWeight > ListsValidationService.MAX_TOTAL_WEIGHT) {
      errors.push(
        `Total weight must not exceed ${ListsValidationService.MAX_TOTAL_WEIGHT} (total: ${totalWeight})`,
      );
    }

    return {
      valid: errors.length === 0,
      errors,
      verifiedEntries,
      totalWeight,
      uniqueSpeciesCount,
    };
  }
}
