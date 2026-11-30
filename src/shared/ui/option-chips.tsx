import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Option<T extends string | number> = { value: T; label: string };

interface OptionChipsProps<T extends string | number> {
  label?: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /** Allow tapping the selected chip to clear the selection. */
  allowClear?: boolean;
  error?: string | null;
  horizontal?: boolean;
}

/** Single-choice selector rendered as radio chips. */
export function OptionChips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  allowClear = false,
  error,
  horizontal = false,
}: OptionChipsProps<T>) {
  const theme = useTheme();
  const chips = options.map((option) => {
    const selected = option.value === value;
    return (
      <Pressable
        key={String(option.value)}
        accessibilityRole="radio"
        accessibilityLabel={option.label}
        accessibilityState={{ selected, checked: selected }}
        onPress={() => onChange(selected && allowClear ? null : option.value)}
        style={[
          styles.chip,
          {
            backgroundColor: selected ? theme.primary : theme.backgroundElement,
            borderColor: selected ? theme.primary : theme.border,
          },
        ]}>
        <ThemedText type="small" style={{ color: selected ? theme.onPrimary : theme.text }}>
          {option.label}
        </ThemedText>
      </Pressable>
    );
  });

  return (
    <View style={styles.wrapper} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {label ? <ThemedText type="smallBold">{label}</ThemedText> : null}
      {horizontal ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {chips}
        </ScrollView>
      ) : (
        <View style={[styles.row, styles.wrap]}>{chips}</View>
      )}
      {error ? (
        <ThemedText type="small" style={{ color: theme.danger }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.one },
  row: { flexDirection: 'row', gap: Spacing.two },
  wrap: { flexWrap: 'wrap' },
  chip: {
    minHeight: MinTouchTarget,
    paddingHorizontal: Spacing.three,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
