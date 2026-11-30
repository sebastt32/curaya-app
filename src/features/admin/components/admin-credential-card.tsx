import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { CREDENTIAL_STATUS, CREDENTIAL_TYPE_LABELS } from '@/features/practice/credential-rules';
import { useTheme } from '@/hooks/use-theme';
import type { AdminCredential } from '@/shared/api/types';
import { Badge } from '@/shared/ui/badge';

export function AdminCredentialCard({
  credential,
  onPress,
}: {
  credential: AdminCredential;
  onPress: () => void;
}) {
  const theme = useTheme();
  const status = CREDENTIAL_STATUS[credential.status];
  const name = `${credential.professional.firstName} ${credential.professional.lastName}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Revisar ${credential.title} de ${name}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
      ]}>
      <View style={styles.row}>
        <ThemedText type="smallBold" style={styles.flex}>
          {credential.title}
        </ThemedText>
        <Badge label={status.label} tone={status.tone} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {CREDENTIAL_TYPE_LABELS[credential.type]} · {credential.institution} · {credential.issuedYear}
      </ThemedText>
      <ThemedText type="small">
        {name} · {credential.professional.specialty.name}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: MinTouchTarget, borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
