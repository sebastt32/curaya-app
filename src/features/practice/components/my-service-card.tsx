import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Service } from '@/shared/api/types';
import { formatCop } from '@/shared/format/money';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';

import { MODALITY_LABELS } from '../service-rules';

interface Props {
  service: Service;
  categoryName?: string;
  onEdit: () => void;
  onToggleActive: () => void;
  busy: boolean;
}

export function MyServiceCard({ service, categoryName, onEdit, onToggleActive, busy }: Props) {
  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <View style={styles.row}>
        <ThemedText type="smallBold" style={styles.flex}>
          {service.title}
        </ThemedText>
        <Badge
          label={service.isActive ? 'Publicado' : 'Pausado'}
          tone={service.isActive ? 'success' : 'neutral'}
        />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {[categoryName, MODALITY_LABELS[service.modality], `${service.durationMin} min`]
          .filter(Boolean)
          .join(' · ')}
      </ThemedText>
      <ThemedText type="smallBold">{formatCop(service.priceCop)}</ThemedText>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            label="Editar"
            accessibilityLabel={`Editar ${service.title}`}
            variant="secondary"
            onPress={onEdit}
          />
        </View>
        <View style={styles.flex}>
          <Button
            label={service.isActive ? 'Pausar' : 'Publicar'}
            accessibilityLabel={`${service.isActive ? 'Pausar' : 'Publicar'} ${service.title}`}
            variant={service.isActive ? 'danger' : 'primary'}
            loading={busy}
            onPress={onToggleActive}
          />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
