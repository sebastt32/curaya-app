import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { getErrorMessage } from '@/shared/api/error-messages';

import { Button } from './button';

export function LoadingState({ label = 'Cargando…' }: { label?: string }) {
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <ThemedView type="backgroundElement" style={styles.card} accessibilityRole="alert">
      <ThemedText type="smallBold">No pudimos cargar la información</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {getErrorMessage(error)}
      </ThemedText>
      {onRetry ? <Button label="Reintentar" variant="secondary" onPress={onRetry} /> : null}
    </ThemedView>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {description ? (
        <ThemedText type="small" themeColor="textSecondary">
          {description}
        </ThemedText>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </ThemedView>
  );
}

/** Inline error banner for failed mutations. */
export function InlineError({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return (
    <ThemedView type="dangerSoft" style={styles.banner} accessibilityRole="alert">
      <ThemedText type="small" themeColor="danger">
        {message}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: Spacing.two, padding: Spacing.four },
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  banner: { borderRadius: 12, padding: Spacing.three },
});
