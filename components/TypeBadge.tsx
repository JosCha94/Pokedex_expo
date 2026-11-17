import { StyleSheet, Text, View } from 'react-native';

import { TYPE_COLORS, TYPE_LABELS } from '@/constants/pokemon';

type TypeBadgeProps = {
  type: string;
};

export function TypeBadge({ type }: TypeBadgeProps) {
  const backgroundColor = TYPE_COLORS[type] ?? '#777777';
  const label = TYPE_LABELS[type] ?? type.charAt(0).toUpperCase() + type.slice(1);

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
