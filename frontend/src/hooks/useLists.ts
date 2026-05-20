import { useState, useEffect, useCallback } from 'react';
import { PokemonListSummary } from '../types/list.types';
import { getAllLists } from '../api/lists.api';

export function useLists() {
  const [lists, setLists] = useState<PokemonListSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLists = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllLists()
      .then((data) => {
        setLists(data);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load lists');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  return { lists, loading, error, refetch: fetchLists };
}
