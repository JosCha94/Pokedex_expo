import { StyleSheet, TextInput, View } from 'react-native';

import { colors } from '@/constants/theme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Buscar por nombre o número"
        placeholderTextColor={colors.mutedStrong}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  input: {
    color: colors.text,
    fontSize: 16,
    paddingVertical: 12,
  },
});
