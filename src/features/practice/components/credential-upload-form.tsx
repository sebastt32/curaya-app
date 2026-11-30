import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { CredentialType } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { OptionChips } from '@/shared/ui/option-chips';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { CredentialUpload } from '../api';
import {
  CREDENTIAL_TYPE_LABELS,
  checkCredentialFile,
  validateCredentialForm,
  type CredentialForm,
  type PickedFile,
} from '../credential-rules';

export type PickedDocument = PickedFile & { uri: string };

interface Props {
  /** Opens the system picker; resolves null when cancelled. */
  pickFile: () => Promise<PickedDocument | null>;
  onSubmit: (upload: CredentialUpload) => void;
  submitting: boolean;
  serverError: string | null;
}

const TYPE_OPTIONS = (Object.keys(CREDENTIAL_TYPE_LABELS) as CredentialType[]).map((value) => ({
  value,
  label: CREDENTIAL_TYPE_LABELS[value],
}));

function formatSize(bytes: number | null | undefined): string {
  if (bytes == null) return '';
  return ` · ${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CredentialUploadForm({ pickFile, onSubmit, submitting, serverError }: Props) {
  const [values, setValues] = useState<CredentialForm>({
    type: null,
    title: '',
    institution: '',
    issuedYear: '',
  });
  const [file, setFile] = useState<(PickedDocument & { mimeType: string }) | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof CredentialForm | 'file', string>>>({});
  const set = <K extends keyof CredentialForm>(key: K, value: CredentialForm[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function choose() {
    const picked = await pickFile();
    if (!picked) return;
    const check = checkCredentialFile(picked);
    if (!check.ok) {
      setFile(null);
      setErrors((current) => ({ ...current, file: check.error }));
      return;
    }
    setFile({ ...picked, mimeType: check.mimeType });
    setErrors(({ file: _ignored, ...rest }) => rest);
  }

  function submit() {
    const next: Partial<Record<keyof CredentialForm | 'file', string>> =
      validateCredentialForm(values);
    if (!file) next.file = 'Adjunta el archivo del documento.';
    setErrors(next);
    if (Object.keys(next).length || !file || !values.type) return;
    onSubmit({
      file: { uri: file.uri, name: file.name, mimeType: file.mimeType },
      type: values.type,
      title: values.title.trim(),
      institution: values.institution.trim(),
      issuedYear: Number(values.issuedYear),
    });
  }

  return (
    <View style={styles.form}>
      <OptionChips
        label="Tipo de documento"
        options={TYPE_OPTIONS}
        value={values.type}
        onChange={(type) => set('type', type)}
        error={errors.type}
      />
      <TextField
        label="Título"
        value={values.title}
        onChangeText={(v) => set('title', v)}
        placeholder="Ej. Fisioterapeuta"
        error={errors.title}
      />
      <TextField
        label="Institución"
        value={values.institution}
        onChangeText={(v) => set('institution', v)}
        placeholder="Ej. Universidad del Valle"
        error={errors.institution}
      />
      <TextField
        label="Año de expedición"
        value={values.issuedYear}
        onChangeText={(v) => set('issuedYear', v.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        error={errors.issuedYear}
      />
      <View style={styles.file}>
        <Button
          label={file ? 'Cambiar archivo' : 'Elegir archivo (PDF, JPG o PNG, máx. 5 MB)'}
          variant="secondary"
          onPress={() => void choose()}
        />
        {file ? (
          <ThemedText type="small" themeColor="textSecondary">
            {file.name}
            {formatSize(file.size)}
          </ThemedText>
        ) : null}
        {errors.file ? (
          <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
            {errors.file}
          </ThemedText>
        ) : null}
      </View>
      <InlineError message={serverError} />
      <Button label="Enviar a verificación" onPress={submit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.three },
  file: { gap: Spacing.one },
});
