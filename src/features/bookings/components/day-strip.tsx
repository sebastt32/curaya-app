import { FlatList, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDayChip } from '@/shared/format/date';

interface Props {
  days: string[];
  selected: string;
  onSelect: (day: string) => void;
}

/** Horizontal picker of calendar days (YYYY-MM-DD keys). */
export function DayStrip({ days, selected, onSelect }: Props) {
  const theme = useTheme();
  return (
    <FlatList
      horizontal
      data={days}
      keyExtractor={(day) => day}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      accessibilityRole="radiogroup"
      accessibilityLabel="Fecha"
      renderItem={({ item }) => {
        const chip = formatDayChip(item);
        const active = item === selected;
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={chip.label}
            accessibilityState={{ selected: active, checked: active }}
            onPress={() => onSelect(item)}
            style={[
              styles.chip,
              { backgroundColor: active ? theme.primary : theme.backgroundElement },
            ]}>
            <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.textSecondary }}>
              {chip.weekday}
            </ThemedText>
            <ThemedText type="smallBold" style={{ color: active ? theme.onPrimary : theme.text }}>
              {chip.day}
            </ThemedText>
            <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.textSecondary }}>
              {chip.month}
            </ThemedText>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  chip: {
    minWidth: 56,
    minHeight: MinTouchTarget,
    borderRadius: 14,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
});
