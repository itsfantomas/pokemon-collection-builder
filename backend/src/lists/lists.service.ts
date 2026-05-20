import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PokemonList,
  PokemonListDocument,
} from './schemas/pokemon-list.schema';
import {
  PokemonListSummary,
  PokemonListFull,
} from './dto/list-response.dto';
import { VerifiedEntry } from './lists.validation.service';

@Injectable()
export class ListsService {
  constructor(
    @InjectModel(PokemonList.name)
    private readonly listModel: Model<PokemonListDocument>,
  ) {}

  async findAll(): Promise<PokemonListSummary[]> {
    const lists = await this.listModel
      .find()
      .sort({ createdAt: -1 })
      .exec();

    return lists.map((list) => this.toSummary(list));
  }

  async findById(id: string): Promise<PokemonListFull | null> {
    const list = await this.listModel.findById(id).exec();
    if (!list) {
      return null;
    }
    return this.toFull(list);
  }

  async create(data: {
    name?: string;
    pokemon: VerifiedEntry[];
    totalWeight: number;
    uniqueSpeciesCount: number;
  }): Promise<PokemonListFull> {
    const doc = new this.listModel({
      name: data.name || 'Untitled List',
      pokemon: data.pokemon,
      totalWeight: data.totalWeight,
      uniqueSpeciesCount: data.uniqueSpeciesCount,
    });

    const saved = await doc.save();
    return this.toFull(saved);
  }

  async remove(id: string): Promise<void> {
    const result = await this.listModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`List with ID "${id}" not found`);
    }
  }

  private toSummary(list: PokemonListDocument): PokemonListSummary {
    const obj = list.toObject();
    return {
      _id: obj._id.toString(),
      name: obj.name,
      totalWeight: obj.totalWeight,
      uniqueSpeciesCount: obj.uniqueSpeciesCount,
      pokemonCount: obj.pokemon.length,
      pokemonPreview: obj.pokemon
        .slice(0, 5)
        .map((p: { spriteUrl?: string }) => p.spriteUrl || ''),
      createdAt: obj.createdAt,
    };
  }

  private toFull(list: PokemonListDocument): PokemonListFull {
    const obj = list.toObject();
    return {
      _id: obj._id.toString(),
      name: obj.name,
      totalWeight: obj.totalWeight,
      uniqueSpeciesCount: obj.uniqueSpeciesCount,
      pokemonCount: obj.pokemon.length,
      pokemonPreview: obj.pokemon
        .slice(0, 5)
        .map((p: { spriteUrl?: string }) => p.spriteUrl || ''),
      createdAt: obj.createdAt,
      pokemon: obj.pokemon,
    };
  }
}
