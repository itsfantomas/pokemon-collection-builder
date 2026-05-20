import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { firstValueFrom } from 'rxjs';
import { PokemonSummary } from './interfaces/pokemon.interface';
import {
  PokemonCatalog,
  PokemonCatalogDocument,
} from './schemas/pokemon-catalog.schema';

export interface SyncStatus {
  syncing: boolean;
  progress: number;
  total: number;
  message: string;
}

@Injectable()
export class PokemonService implements OnModuleInit {
  private readonly logger = new Logger(PokemonService.name);

  /** In-memory cache — used ONLY when MongoDB catalog is empty */
  private cache = new Map<number, PokemonSummary>();
  private allPokemonNames: { name: string; id: number }[] = [];

  /** True when the MongoDB catalog has data and all reads go through DB */
  private useDatabase = false;

  /** Live sync status */
  private syncStatus: SyncStatus = {
    syncing: false,
    progress: 0,
    total: 0,
    message: 'idle',
  };

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @InjectModel(PokemonCatalog.name)
    private readonly catalogModel: Model<PokemonCatalogDocument>,
  ) {}

  // ──────────────────────────────────────────────────
  //  Lifecycle
  // ──────────────────────────────────────────────────

  async onModuleInit(): Promise<void> {
    const dbCount = await this.catalogModel.countDocuments().exec();

    if (dbCount > 0) {
      this.useDatabase = true;
      this.logger.log(
        `[Database] Found ${dbCount} Pokémon in MongoDB — serving from database. No PokeAPI calls needed.`,
      );
    } else {
      this.logger.log(
        '[Database] MongoDB catalog is empty — starting in PokeAPI live mode. Use POST /api/pokemon/sync to populate.',
      );
      await this.initializeLiveMode();
    }
  }

  // ──────────────────────────────────────────────────
  //  Public API — transparent dual-mode reads
  // ──────────────────────────────────────────────────

  async getById(id: number): Promise<PokemonSummary | null> {
    if (this.useDatabase) {
      return this.getFromDatabase(id);
    }
    // Fallback: in-memory cache → PokeAPI
    const cached = this.cache.get(id);
    if (cached) return cached;
    return this.fetchAndCacheSingle(id);
  }

  async getCatalog(
    offset: number,
    limit: number,
    search?: string,
  ): Promise<{ data: PokemonSummary[]; total: number }> {
    if (this.useDatabase) {
      return this.getCatalogFromDatabase(offset, limit, search);
    }
    return this.getCatalogFromMemory(offset, limit, search);
  }

  getSyncStatus(): SyncStatus {
    return { ...this.syncStatus };
  }

  // ──────────────────────────────────────────────────
  //  Sync endpoint logic
  // ──────────────────────────────────────────────────

  async startSync(): Promise<{ message: string }> {
    if (this.syncStatus.syncing) {
      return {
        message: `Sync already in progress: ${this.syncStatus.progress}/${this.syncStatus.total}`,
      };
    }

    // Fire-and-forget — don't await
    this.runSync();

    return { message: 'Sync started. Pokémon are being exported to local MongoDB...' };
  }

  private async runSync(): Promise<void> {
    this.syncStatus = { syncing: true, progress: 0, total: 0, message: 'Fetching Pokémon index...' };

    try {
      this.logger.log('[Database] Exporting love and Pokémon to local MongoDB....');

      // 1. Fetch the full Pokémon name list
      const response = await firstValueFrom(
        this.httpService.get('https://pokeapi.co/api/v2/pokemon?limit=2000'),
      );
      const results: { name: string; url: string }[] = response.data.results;
      const pokemonList = results.map((item) => {
        const urlParts = item.url.replace(/\/$/, '').split('/');
        const id = parseInt(urlParts[urlParts.length - 1], 10);
        return { name: item.name, id };
      });

      this.syncStatus.total = pokemonList.length;
      this.syncStatus.message = `Downloading 0/${pokemonList.length} Pokémon...`;

      this.logger.log(
        `[Database] Found ${pokemonList.length} Pokémon to sync. Starting batch download...`,
      );

      // 2. Download in batches of 50 with 500ms delay
      const batchSize = 50;
      for (let i = 0; i < pokemonList.length; i += batchSize) {
        const batch = pokemonList.slice(i, i + batchSize);

        const batchResults = await Promise.allSettled(
          batch.map((item) => this.fetchSingleFromApi(item.id)),
        );

        // Collect successful results for bulk upsert
        const toUpsert: PokemonSummary[] = [];
        for (const result of batchResults) {
          if (result.status === 'fulfilled' && result.value) {
            toUpsert.push(result.value);
          }
        }

        // Bulk upsert into MongoDB
        if (toUpsert.length > 0) {
          const bulkOps = toUpsert.map((p) => ({
            updateOne: {
              filter: { pokemonId: p.id },
              update: {
                $set: {
                  pokemonId: p.id,
                  name: p.name,
                  species: p.species,
                  weight: p.weight,
                  height: p.height,
                  spriteUrl: p.spriteUrl,
                  types: p.types,
                },
              },
              upsert: true,
            },
          }));
          await this.catalogModel.bulkWrite(bulkOps);
        }

        this.syncStatus.progress = Math.min(i + batchSize, pokemonList.length);
        this.syncStatus.message = `Downloading ${this.syncStatus.progress}/${pokemonList.length} Pokémon...`;

        this.logger.log(
          `[Database] Progress: ${this.syncStatus.progress}/${pokemonList.length} Pokémon synced`,
        );

        // Delay 500ms between batches to be gentle on PokeAPI
        if (i + batchSize < pokemonList.length) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }

      // 3. Switch to database mode
      this.useDatabase = true;
      this.cache.clear(); // Free memory
      this.allPokemonNames = [];

      this.syncStatus = {
        syncing: false,
        progress: this.syncStatus.total,
        total: this.syncStatus.total,
        message: 'Sync complete!',
      };

      const finalCount = await this.catalogModel.countDocuments().exec();
      this.logger.log(
        `[Database] ✅ Sync complete! ${finalCount} Pokémon exported to local MongoDB. Now serving from database.`,
      );
    } catch (error) {
      this.logger.error(
        '[Database] Sync failed',
        error instanceof Error ? error.message : String(error),
      );
      this.syncStatus = {
        syncing: false,
        progress: this.syncStatus.progress,
        total: this.syncStatus.total,
        message: `Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  // ──────────────────────────────────────────────────
  //  Database reads (used after sync)
  // ──────────────────────────────────────────────────

  private async getFromDatabase(id: number): Promise<PokemonSummary | null> {
    const doc = await this.catalogModel.findOne({ pokemonId: id }).exec();
    if (!doc) return null;
    return this.docToSummary(doc);
  }

  private async getCatalogFromDatabase(
    offset: number,
    limit: number,
    search?: string,
  ): Promise<{ data: PokemonSummary[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const [docs, total] = await Promise.all([
      this.catalogModel
        .find(filter)
        .sort({ pokemonId: 1 })
        .skip(offset)
        .limit(limit)
        .exec(),
      this.catalogModel.countDocuments(filter).exec(),
    ]);

    return {
      data: docs.map((doc) => this.docToSummary(doc)),
      total,
    };
  }

  private docToSummary(doc: PokemonCatalogDocument): PokemonSummary {
    return {
      id: doc.pokemonId,
      name: doc.name,
      species: doc.species,
      weight: doc.weight,
      height: doc.height,
      spriteUrl: doc.spriteUrl,
      types: doc.types,
    };
  }

  // ──────────────────────────────────────────────────
  //  PokeAPI live mode (in-memory cache fallback)
  // ──────────────────────────────────────────────────

  private async initializeLiveMode(): Promise<void> {
    try {
      this.logger.log('Fetching Pokémon list from PokeAPI...');
      const response = await firstValueFrom(
        this.httpService.get('https://pokeapi.co/api/v2/pokemon?limit=2000'),
      );

      const results: { name: string; url: string }[] = response.data.results;
      this.allPokemonNames = results.map((item) => {
        const urlParts = item.url.replace(/\/$/, '').split('/');
        const id = parseInt(urlParts[urlParts.length - 1], 10);
        return { name: item.name, id };
      });

      this.logger.log(
        `Loaded ${this.allPokemonNames.length} Pokémon names. ` +
          'Use POST /api/pokemon/sync to download all data to MongoDB.',
      );
    } catch (error) {
      this.logger.error(
        'Failed to fetch Pokémon list from PokeAPI',
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  private getCatalogFromMemory(
    offset: number,
    limit: number,
    search?: string,
  ): { data: PokemonSummary[]; total: number } | Promise<{ data: PokemonSummary[]; total: number }> {
    let filteredList = this.allPokemonNames;

    if (search) {
      const lowerSearch = search.toLowerCase();
      filteredList = filteredList.filter((p) =>
        p.name.toLowerCase().includes(lowerSearch),
      );
    }

    const total = filteredList.length;
    const slice = filteredList.slice(offset, offset + limit);

    // Fetch each Pokémon individually (cache-first)
    return Promise.all(slice.map((item) => this.getById(item.id))).then(
      (results) => ({
        data: results.filter((item): item is PokemonSummary => item !== null),
        total,
      }),
    );
  }

  private async fetchSingleFromApi(id: number): Promise<PokemonSummary | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`https://pokeapi.co/api/v2/pokemon/${id}`),
      );
      const data = response.data;
      return {
        id: data.id,
        name: data.name,
        species: data.species.name,
        weight: data.weight,
        height: data.height,
        spriteUrl: data.sprites.front_default || '',
        types: data.types.map((t: { type: { name: string } }) => t.type.name),
      };
    } catch (error) {
      this.logger.warn(
        `Failed to fetch Pokémon #${id}: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  private async fetchAndCacheSingle(id: number): Promise<PokemonSummary | null> {
    const result = await this.fetchSingleFromApi(id);
    if (result) {
      this.cache.set(id, result);
    }
    return result;
  }
}
