import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PokemonCatalogDocument = HydratedDocument<PokemonCatalog>;

@Schema({ collection: 'pokemon_catalog' })
export class PokemonCatalog {
  /** PokeAPI Pokémon ID */
  @Prop({ required: true, unique: true, index: true })
  pokemonId!: number;

  /** Display name (e.g. "bulbasaur") */
  @Prop({ required: true, index: true })
  name!: string;

  /** Species name (e.g. "bulbasaur") */
  @Prop({ required: true })
  species!: string;

  /** Weight in hectograms */
  @Prop({ required: true })
  weight!: number;

  /** Height in decimeters */
  @Prop({ required: true })
  height!: number;

  /** Sprite URL */
  @Prop({ default: '' })
  spriteUrl!: string;

  /** Types array (e.g. ["grass", "poison"]) */
  @Prop({ type: [String], default: [] })
  types!: string[];
}

export const PokemonCatalogSchema =
  SchemaFactory.createForClass(PokemonCatalog);
