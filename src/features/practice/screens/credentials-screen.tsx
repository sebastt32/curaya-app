import { router } from 'expo-router';
import { Alert } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage } from '@/shared/api/error-messages';
import { Button } from '@/shared/ui/button';
import { EmptyState, ErrorState, InlineError, LoadingState } from '@/shared/ui/state-views';

import { CredentialList } from '../components/credential-list';
import { useCredentials, useDeleteCredential } from '../hooks/use-practice';

export function CredentialsScreen() {
  const credentials = useCredentials();
  const remove = useDeleteCredential();

  function confirmDelete(id: string) {
    Alert.alert('Eliminar documento', '¿Seguro que quieres eliminar este documento?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => remove.mutate(id) },
    ]);
  }

  return (
    <ScreenContainer
      title="Estudios y certificados"
      subtitle="Un administrador revisa cada documento. Los aprobados se muestran en tu perfil público.">
      <Button label="Subir documento" onPress={() => router.push('/manage/credential-new')} />
      <InlineError message={remove.error ? getErrorMessage(remove.error) : null} />
      {credentials.isPending ? (
        <LoadingState />
      ) : credentials.isError ? (
        <ErrorState error={credentials.error} onRetry={() => void credentials.refetch()} />
      ) : credentials.data.length === 0 ? (
        <EmptyState
          title="Aún no has subido documentos"
          description="Sube tu título, especializaciones, certificados o tarjeta profesional."
        />
      ) : (
        <CredentialList
          credentials={credentials.data}
          onDelete={confirmDelete}
          deletingId={remove.isPending ? (remove.variables ?? null) : null}
        />
      )}
    </ScreenContainer>
  );
}
