import client from './client';
import { PokemonSummary } from '../types/pokemon.types';

interface CatalogResponse {
  data: PokemonSummary[];
  total: number;
}

export interface SyncStatus {
  syncing: boolean;
  progress: number;
  total: number;
  message: string;
}

export async function getCatalog(
  offset: number,
  limit: number,
  search?: string
): Promise<CatalogResponse> {
  const params: Record<string, string | number> = { offset, limit };
  if (search && search.trim()) {
    params.search = search.trim();
  }
  const response = await client.get<CatalogResponse>('/pokemon', { params });
  return response.data;
}

export async function syncDatabase(): Promise<{ message: string }> {
  const response = await client.post<{ message: string }>('/pokemon/sync');
  return response.data;
}

export async function getSyncStatus(): Promise<SyncStatus> {
  const response = await client.get<SyncStatus>('/pokemon/sync/status');
  return response.data;
}
