import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export class PokemonEntry {
  pokemonId!: number;
  name!: string;
  species!: string;
  weight!: number;
  spriteUrl?: string;
}

export type PokemonListDocument = HydratedDocument<PokemonList>;

@Schema({ timestamps: true })
export class PokemonList {
  @Prop({ default: 'Untitled List', trim: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, type: [Object] })
  pokemon!: PokemonEntry[];

  @Prop({ required: true })
  totalWeight!: number;

  @Prop({ required: true })
  uniqueSpeciesCount!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const PokemonListSchema = SchemaFactory.createForClass(PokemonList);
