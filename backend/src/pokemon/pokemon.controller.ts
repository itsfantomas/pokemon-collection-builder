import { Controller, Get, Post, Query } from '@nestjs/common';
import { PokemonService, SyncStatus } from './pokemon.service';
import { PokemonQueryDto } from './dto/pokemon-query.dto';
import { PokemonSummary } from './interfaces/pokemon.interface';

@Controller('pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get()
  async getCatalog(
    @Query() query: PokemonQueryDto,
  ): Promise<{ data: PokemonSummary[]; total: number }> {
    const { offset = 0, limit = 20, search } = query;
    return this.pokemonService.getCatalog(offset, limit, search);
  }

  @Post('sync')
  async startSync(): Promise<{ message: string }> {
    return this.pokemonService.startSync();
  }

  @Get('sync/status')
  getSyncStatus(): SyncStatus {
    return this.pokemonService.getSyncStatus();
  }
}
