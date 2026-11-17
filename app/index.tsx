import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { PokemonCard } from '@/components/PokemonCard';
import { SearchBar } from '@/components/SearchBar';
import { colors } from '@/constants/theme';
import { usePokemonList } from '@/hooks/usePokemonList';
import type { Pokemon } from '@/types/pokemon';

export default function PokedexScreen() {
  const {
    pokemon,
    query,
    setQuery,
    isInitialLoading,
    isRefreshing,
    isFetchingMore,
    isSearching,
    error,
    loadMore,
    refresh,
    retry,
  } = usePokemonList();

  const isSearchMode = query.trim().length > 0;

  const renderItem = ({ item }: { item: Pokemon }) => <PokemonCard pokemon={item} />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <Text style={styles.title}>Pokédex</Text>
        <Text style={styles.subtitle}>Explora Pokémon con datos de PokéAPI</Text>
        <SearchBar value={query} onChangeText={setQuery} />

        {isInitialLoading && !isSearchMode ? (
          <LoadingState />
        ) : error && pokemon.length === 0 ? (
          <ErrorState message={error} onRetry={retry} />
        ) : isSearching ? (
          <LoadingState message="Buscando Pokémon..." />
        ) : (
          <FlatList
            data={pokemon}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            numColumns={2}
            columnWrapperStyle={styles.column}
            onEndReached={loadMore}
            onEndReachedThreshold={0.4}
            refreshing={isRefreshing}
            onRefresh={isSearchMode ? undefined : refresh}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={styles.empty}>
                {isSearchMode
                  ? 'No se encontraron Pokémon con esa búsqueda.'
                  : 'No hay Pokémon para mostrar.'}
              </Text>
            }
            ListFooterComponent={
              isFetchingMore ? (
                <View style={styles.footer}>
                  <ActivityIndicator color={colors.accent} />
                </View>
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.mutedStrong,
    fontSize: 14,
    marginBottom: 16,
    marginTop: 4,
  },
  listContent: {
    paddingBottom: 32,
  },
  column: {
    justifyContent: 'space-between',
  },
  empty: {
    color: colors.muted,
    marginTop: 40,
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 16,
  },
});
