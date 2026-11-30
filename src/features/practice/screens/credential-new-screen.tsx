import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage } from '@/shared/api/error-messages';

import { CredentialUploadForm, type PickedDocument } from '../components/credential-upload-form';
import { useUploadCredential } from '../hooks/use-practice';

async function pickFile(): Promise<PickedDocument | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/jpeg', 'image/png'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, name: asset.name, mimeType: asset.mimeType, size: asset.size };
}

export function CredentialNewScreen() {
  const upload = useUploadCredential();

  return (
    <ScreenContainer title="Subir documento">
      <CredentialUploadForm
        pickFile={pickFile}
        onSubmit={(request) => upload.mutate(request, { onSuccess: () => router.back() })}
        submitting={upload.isPending}
        serverError={upload.error ? getErrorMessage(upload.error) : null}
      />
    </ScreenContainer>
  );
}
