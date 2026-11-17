import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { PAGE_SIZE } from '@/constants/pokemon';
import {
  fetchPokemonByNameOrId,
  fetchPokemonIndex,
  fetchPokemonPage,
  filterPokemonIndex,
} from '@/services/pokeapi';
import type { NamedAPIResource, Pokemon } from '@/types/pokemon';

export function usePokemonList() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [searchResults, setSearchResults] = useState<Pokemon[]>([]);
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchNonce, setSearchNonce] = useState(0);

  const indexRef = useRef<NamedAPIResource[] | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestLock = useRef(false);
  const hasMoreRef = useRef(true);
  const offsetRef = useRef(0);

  const loadPage = useCallback(async (nextOffset: number, replace = false) => {
    if (requestLock.current) {
      return;
    }

    if (!replace && !hasMoreRef.current) {
      return;
    }

    requestLock.current = true;

    if (replace && nextOffset === 0 && offsetRef.current === 0) {
      setIsInitialLoading(true);
    } else if (!replace) {
      setIsFetchingMore(true);
    }

    try {
      setError(null);
      const page = await fetchPokemonPage(nextOffset, PAGE_SIZE);
      setPokemon((current) => (replace ? page.pokemon : [...current, ...page.pokemon]));
      offsetRef.current = nextOffset + page.pokemon.length;
      hasMoreRef.current = page.hasMore;
      setOffset(offsetRef.current);
      setHasMore(page.hasMore);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Error inesperado');
    } finally {
      requestLock.current = false;
      setIsInitialLoading(false);
      setIsRefreshing(false);
      setIsFetchingMore(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(0, true);
  }, [loadPage]);

  useEffect(() => {
    const trimmed = query.trim();

    abortRef.current?.abort();

    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => {
      void (async () => {
        try {
          setIsSearching(true);
          setError(null);

          if (!indexRef.current) {
            indexRef.current = await fetchPokemonIndex(controller.signal);
          }

          const matches = filterPokemonIndex(indexRef.current, trimmed);

          if (matches.length === 0) {
            setSearchResults([]);
            return;
          }

          const details = await Promise.all(
            matches.map((item) => fetchPokemonByNameOrId(item.name, controller.signal))
          );
          setSearchResults(details);
        } catch (caught) {
          if (controller.signal.aborted) {
            return;
          }

          setError(caught instanceof Error ? caught.message : 'Error inesperado');
          setSearchResults([]);
        } finally {
          if (!controller.signal.aborted) {
            setIsSearching(false);
          }
        }
      })();
    }, 400);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, searchNonce]);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    hasMoreRef.current = true;
    setHasMore(true);
    void loadPage(0, true);
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (query.trim() || isInitialLoading || isFetchingMore || !hasMore || requestLock.current) {
      return;
    }

    void loadPage(offset);
  }, [hasMore, isFetchingMore, isInitialLoading, loadPage, offset, query]);

  const retry = useCallback(() => {
    if (query.trim()) {
      setSearchNonce((value) => value + 1);
      return;
    }

    void loadPage(offsetRef.current === 0 ? 0 : offsetRef.current, offsetRef.current === 0);
  }, [loadPage, query]);

  const displayedPokemon = useMemo(
    () => (query.trim() ? searchResults : pokemon),
    [pokemon, query, searchResults]
  );

  return {
    pokemon: displayedPokemon,
    query,
    setQuery,
    isInitialLoading,
    isRefreshing,
    isFetchingMore,
    isSearching,
    error,
    hasMore,
    loadMore,
    refresh,
    retry,
  };
}
