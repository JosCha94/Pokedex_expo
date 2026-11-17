import { StyleSheet, Text, View } from 'react-native';

import { STAT_LABELS, STAT_MAX } from '@/constants/pokemon';
import { colors } from '@/constants/theme';

type StatBarProps = {
  name: string;
  value: number;
  color: string;
};

export function StatBar({ name, value, color }: StatBarProps) {
  const percent = Math.min((value / STAT_MAX) * 100, 100);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Text style={styles.label}>{STAT_LABELS[name] ?? name}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  track: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: 999,
    height: 10,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 999,
    height: '100%',
  },
});
