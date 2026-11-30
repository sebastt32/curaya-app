import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

import type { ApiStatus } from './use-api-status';

const LABELS: Record<ApiStatus, string> = {
  checking: 'Verificando conexión…',
  online: 'Servidor conectado',
  offline: 'Sin conexión con el servidor',
};

const DOT_COLORS: Record<ApiStatus, string> = {
  checking: '#A0A4AB',
  online: '#1F9D55',
  offline: '#D64545',
};

export function ApiStatusBadge({ status }: { status: ApiStatus }) {
  return (
    <View style={styles.row} accessibilityRole="text">
      <View style={[styles.dot, { backgroundColor: DOT_COLORS[status] }]} />
      <ThemedText type="small" themeColor="textSecondary">
        {LABELS[status]}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
