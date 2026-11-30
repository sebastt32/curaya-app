import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import { useTheme } from '@/hooks/use-theme';
import type { ServiceListItem } from '@/shared/api/types';
import { formatCop } from '@/shared/format/money';
import { Badge } from '@/shared/ui/badge';

import { formatRating } from '../search';

export function ServiceCard({ item, onPress }: { item: ServiceListItem; onPress: () => void }) {
  const theme = useTheme();
  const pro = item.professional;
  const name = `${pro.firstName} ${pro.lastName}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${formatCop(item.priceCop)}, ${name}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
      ]}>
      <View style={styles.row}>
        <ThemedText type="smallBold" style={styles.flex} numberOfLines={2}>
          {item.title}
        </ThemedText>
        <ThemedText type="smallBold" themeColor="primary">
          {formatCop(item.priceCop)}
        </ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {item.category.name} · {MODALITY_LABELS[item.modality]} · {item.durationMin} min
      </ThemedText>
      <View style={styles.row}>
        <ThemedText type="small" style={styles.flex}>
          {name} · {pro.specialty.name} · {pro.city}
        </ThemedText>
        {pro.isVerified ? <Badge label="Verificado" tone="success" /> : null}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {formatRating(pro.rating)}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: MinTouchTarget, borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
