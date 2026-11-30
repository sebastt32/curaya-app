import * as WebBrowser from 'expo-web-browser';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { CREDENTIAL_STATUS, CREDENTIAL_TYPE_LABELS } from '@/features/practice/credential-rules';
import { getErrorMessage } from '@/shared/api/error-messages';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { EmptyState, InlineError } from '@/shared/ui/state-views';

import { ReviewDecision } from '../components/review-decision';
import {
  useCachedAdminCredential,
  useDecideCredential,
  useOpenCredentialFile,
} from '../hooks/use-admin';

export function CredentialReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const credential = useCachedAdminCredential(id);
  const decide = useDecideCredential(id);
  const openFile = useOpenCredentialFile();

  if (!credential) {
    return (
      <ScreenContainer title="Revisar documento">
        <EmptyState
          title="Documento no disponible"
          description="Vuelve a la lista de verificaciones y ábrelo de nuevo."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const status = CREDENTIAL_STATUS[credential.status];
  const pro = credential.professional;

  return (
    <ScreenContainer title="Revisar documento">
      <ThemedView type="backgroundElement" style={styles.card}>
        <Badge label={status.label} tone={status.tone} />
        <ThemedText type="smallBold">{credential.title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {CREDENTIAL_TYPE_LABELS[credential.type]} · {credential.institution} · {credential.issuedYear}
        </ThemedText>
        <ThemedText type="small">
          {pro.firstName} {pro.lastName} · {pro.specialty.name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Registro profesional: {pro.licenseNumber}
        </ThemedText>
        {credential.rejectionReason ? (
          <ThemedText type="small" themeColor="danger">
            Motivo: {credential.rejectionReason}
          </ThemedText>
        ) : null}
      </ThemedView>
      <Button
        label="Ver archivo"
        variant="secondary"
        loading={openFile.isPending}
        onPress={() =>
          openFile.mutate(id, {
            onSuccess: ({ url }) => void WebBrowser.openBrowserAsync(url),
          })
        }
      />
      <InlineError message={openFile.error ? getErrorMessage(openFile.error) : null} />
      <ReviewDecision
        onDecide={(decision) => decide.mutate(decision, { onSuccess: () => router.back() })}
        submitting={decide.isPending}
        serverError={decide.error ? getErrorMessage(decide.error) : null}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
});
