import { PAGE_SIZE, POKEAPI_BASE_URL } from '@/constants/pokemon';
import type { NamedAPIResource, Pokemon, PokemonListResponse } from '@/types/pokemon';

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Pokémon no encontrado');
    }

    throw new Error('No se pudo conectar con PokéAPI. Revisa tu conexión e inténtalo de nuevo.');
  }

  return response.json() as Promise<T>;
}

export function getOfficialArtworkUrl(id: number, fallback?: string | null): string {
  return (
    fallback ??
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
  );
}

export function extractIdFromUrl(url: string): number {
  const parts = url.split('/').filter(Boolean);
  return Number(parts[parts.length - 1]);
}

export async function fetchPokemonPage(
  offset: number,
  limit = PAGE_SIZE,
  signal?: AbortSignal
): Promise<{ pokemon: Pokemon[]; hasMore: boolean }> {
  const data = await request<PokemonListResponse>(
    `${POKEAPI_BASE_URL}/pokemon?offset=${offset}&limit=${limit}`,
    signal
  );

  const pokemon = await Promise.all(
    data.results.map((item) => fetchPokemonByNameOrId(item.name, signal))
  );

  return {
    pokemon,
    hasMore: Boolean(data.next),
  };
}

export async function fetchPokemonByNameOrId(
  nameOrId: string | number,
  signal?: AbortSignal
): Promise<Pokemon> {
  return request<Pokemon>(
    `${POKEAPI_BASE_URL}/pokemon/${String(nameOrId).toLowerCase().trim()}`,
    signal
  );
}

export async function fetchPokemonIndex(signal?: AbortSignal): Promise<NamedAPIResource[]> {
  const data = await request<PokemonListResponse>(
    `${POKEAPI_BASE_URL}/pokemon?limit=2000&offset=0`,
    signal
  );

  return data.results;
}

export function filterPokemonIndex(index: NamedAPIResource[], query: string): NamedAPIResource[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return [];
  }

  const numericId = Number(normalized.replace('#', ''));

  if (!Number.isNaN(numericId) && normalized.replace('#', '') !== '') {
    return index.filter((item) => extractIdFromUrl(item.url) === numericId);
  }

  return index.filter((item) => item.name.includes(normalized)).slice(0, 40);
}
