import { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { StatBar } from '@/components/StatBar';
import { TypeBadge } from '@/components/TypeBadge';
import { TYPE_COLORS } from '@/constants/pokemon';
import { colors } from '@/constants/theme';
import { capitalize, formatHeight, formatPokedexNumber, formatWeight, hexToRgba } from '@/lib/format';
import { fetchPokemonByNameOrId, getOfficialArtworkUrl } from '@/services/pokeapi';
import type { Pokemon } from '@/types/pokemon';

export default function PokemonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPokemon = useCallback(async () => {
    if (!id) {
      setError('No se recibió un Pokémon válido.');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchPokemonByNameOrId(id);
      setPokemon(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Error inesperado');
      setPokemon(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadPokemon();
  }, [loadPokemon]);

  const primaryType = pokemon?.types[0]?.type.name ?? 'normal';
  const accent = TYPE_COLORS[primaryType] ?? '#777777';

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: pokemon ? capitalize(pokemon.name) : 'Detalle',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}
      />

      {isLoading ? (
        <LoadingState message="Cargando detalle..." />
      ) : error || !pokemon ? (
        <ErrorState message={error ?? 'No se pudo cargar el Pokémon'} onRetry={loadPokemon} />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.hero, { backgroundColor: hexToRgba(accent, 0.25) }]}>
            <Text style={styles.number}>{formatPokedexNumber(pokemon.id)}</Text>
            <Text style={styles.name}>{capitalize(pokemon.name)}</Text>
            <Image
              source={{
                uri: getOfficialArtworkUrl(
                  pokemon.id,
                  pokemon.sprites.other?.['official-artwork']?.front_default
                ),
              }}
              style={styles.image}
              resizeMode="contain"
              accessibilityLabel={pokemon.name}
            />
            <View style={styles.types}>
              {pokemon.types.map((slot) => (
                <TypeBadge key={slot.type.name} type={slot.type.name} />
              ))}
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.chips}>
              <InfoChip label="Altura" value={formatHeight(pokemon.height)} />
              <InfoChip label="Peso" value={formatWeight(pokemon.weight)} />
            </View>

            <Text style={styles.sectionTitle}>Habilidades</Text>
            <View style={styles.abilities}>
              {pokemon.abilities.map((slot) => (
                <View key={slot.ability.name} style={styles.ability}>
                  <Text style={styles.abilityText}>
                    {capitalize(slot.ability.name)}
                    {slot.is_hidden ? ' (oculta)' : ''}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Estadísticas base</Text>
            {pokemon.stats.map((stat) => (
              <StatBar
                key={stat.stat.name}
                name={stat.stat.name}
                value={stat.base_stat}
                color={accent}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  number: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  name: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 12,
  },
  image: {
    height: 224,
    width: 224,
  },
  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
    marginTop: 12,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  chips: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: 16,
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chipLabel: {
    color: colors.mutedStrong,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  chipValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  abilities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  ability: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  abilityText: {
    color: colors.text,
    fontSize: 14,
  },
});
