import client from './client';
import { PokemonListSummary, PokemonListFull } from '../types/list.types';
import { PokemonEntry } from '../types/pokemon.types';

export async function getAllLists(): Promise<PokemonListSummary[]> {
  const response = await client.get<PokemonListSummary[]>('/lists');
  return response.data;
}

export async function getListById(id: string): Promise<PokemonListFull> {
  const response = await client.get<PokemonListFull>(`/lists/${id}`);
  return response.data;
}

export async function createList(data: {
  name: string;
  pokemon: PokemonEntry[];
}): Promise<PokemonListFull> {
  const response = await client.post<PokemonListFull>('/lists', data);
  return response.data;
}

export async function deleteList(id: string): Promise<void> {
  await client.delete(`/lists/${id}`);
}
