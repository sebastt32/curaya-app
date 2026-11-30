import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Credential } from '@/shared/api/types';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';

import { CREDENTIAL_STATUS, CREDENTIAL_TYPE_LABELS, canDeleteCredential } from '../credential-rules';

interface CredentialListProps {
  credentials: Credential[];
  onDelete: (id: string) => void;
  deletingId: string | null;
}

export function CredentialList({ credentials, onDelete, deletingId }: CredentialListProps) {
  return (
    <View style={styles.list}>
      {credentials.map((credential) => {
        const status = CREDENTIAL_STATUS[credential.status];
        return (
          <ThemedView key={credential.id} type="backgroundElement" style={styles.card}>
            <View style={styles.header}>
              <ThemedText type="smallBold" style={styles.title}>
                {credential.title}
              </ThemedText>
              <Badge label={status.label} tone={status.tone} />
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              {CREDENTIAL_TYPE_LABELS[credential.type]} · {credential.institution} ·{' '}
              {credential.issuedYear}
            </ThemedText>
            {credential.status === 'rejected' && credential.rejectionReason ? (
              <ThemedText type="small" themeColor="danger">
                Motivo: {credential.rejectionReason}
              </ThemedText>
            ) : null}
            {canDeleteCredential(credential.status) ? (
              <Button
                label="Eliminar"
                accessibilityLabel={`Eliminar ${credential.title}`}
                variant="danger"
                compact
                loading={deletingId === credential.id}
                onPress={() => onDelete(credential.id)}
              />
            ) : null}
          </ThemedView>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flex: 1 },
});
