import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Slot } from '@/shared/api/types';
import { formatTime } from '@/shared/format/date';

interface Props {
  slots: Slot[];
  selected: string | null;
  onSelect: (startAt: string) => void;
}

export function SlotGrid({ slots, selected, onSelect }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Horarios disponibles">
      {slots.map((slot) => {
        const active = slot.startAt === selected;
        const label = formatTime(slot.startAt);
        return (
          <Pressable
            key={slot.startAt}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected: active, checked: active }}
            onPress={() => onSelect(slot.startAt)}
            style={[
              styles.slot,
              {
                backgroundColor: active ? theme.primary : theme.backgroundElement,
                borderColor: active ? theme.primary : theme.border,
              },
            ]}>
            <ThemedText type="smallBold" style={{ color: active ? theme.onPrimary : theme.text }}>
              {label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  slot: {
    minHeight: MinTouchTarget,
    minWidth: 100,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
