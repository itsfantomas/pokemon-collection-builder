import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MongooseModule } from '@nestjs/mongoose';
import { PokemonService } from './pokemon.service';
import { PokemonController } from './pokemon.controller';
import {
  PokemonCatalog,
  PokemonCatalogSchema,
} from './schemas/pokemon-catalog.schema';

@Module({
  imports: [
    HttpModule,
    MongooseModule.forFeature([
      { name: PokemonCatalog.name, schema: PokemonCatalogSchema },
    ]),
  ],
  controllers: [PokemonController],
  providers: [PokemonService],
  exports: [PokemonService],
})
export class PokemonModule {}
