import {
  IsOptional,
  IsString,
  MaxLength,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PokemonEntryDto {
  @IsInt()
  @Min(1)
  pokemonId!: number;

  @IsString()
  name!: string;

  @IsString()
  species!: string;

  @IsInt()
  @Min(0)
  weight!: number;

  @IsOptional()
  @IsString()
  spriteUrl?: string;
}

export class CreateListDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PokemonEntryDto)
  pokemon!: PokemonEntryDto[];
}
