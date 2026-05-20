import { useState, useEffect, useRef, useCallback } from 'react';
import { PokemonSummary } from '../types/pokemon.types';
import { getCatalog } from '../api/pokemon.api';

const PAGE_SIZE = 20;

export function usePokemonCatalog() {
  const [pokemon, setPokemon] = useState<PokemonSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setSearchWithDebounce = useCallback((value: string) => {
    setSearch(value);
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(0);
    }, 300);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getCatalog(page * PAGE_SIZE, PAGE_SIZE, debouncedSearch)
      .then((result) => {
        if (!cancelled) {
          setPokemon(result.data);
          setTotal(result.total);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load Pokémon catalog');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    pokemon,
    total,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch: setSearchWithDebounce,
    totalPages,
  };
}
