import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

import { TYPE_COLORS } from '@/constants/pokemon';
import { capitalize, formatPokedexNumber, hexToRgba } from '@/lib/format';
import { getOfficialArtworkUrl } from '@/services/pokeapi';
import type { Pokemon } from '@/types/pokemon';

import { TypeBadge } from './TypeBadge';

type PokemonCardProps = {
  pokemon: Pokemon;
};

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const primaryType = pokemon.types[0]?.type.name ?? 'normal';
  const accent = TYPE_COLORS[primaryType] ?? '#777777';
  const artwork = getOfficialArtworkUrl(
    pokemon.id,
    pokemon.sprites.other?.['official-artwork']?.front_default
  );

  return (
    <Link href={`/pokemon/${pokemon.id}`} asChild>
      <Pressable style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
        <View style={[styles.card, { backgroundColor: hexToRgba(accent, 0.22) }]}>
          <Text style={styles.number}>{formatPokedexNumber(pokemon.id)}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {capitalize(pokemon.name)}
          </Text>
          <Image
            source={{ uri: artwork }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel={pokemon.name}
          />
          <TypeBadge type={primaryType} />
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    marginBottom: 12,
    paddingHorizontal: 6,
  },
  pressed: {
    opacity: 0.8,
  },
  card: {
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 12,
  },
  number: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  image: {
    height: 112,
    marginBottom: 12,
    width: '100%',
  },
});
