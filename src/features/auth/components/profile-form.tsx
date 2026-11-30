import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { User } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { UpdateMeRequest } from '../api';
import {
  hasErrors,
  normalizeColombianPhone,
  validateProfileUpdate,
  type FormErrors,
  type ProfileForm as ProfileValues,
} from '../validation';

interface ProfileFormProps {
  user: User;
  onSubmit: (request: UpdateMeRequest) => void;
  submitting: boolean;
  serverError: string | null;
}

export function ProfileForm({ user, onSubmit, submitting, serverError }: ProfileFormProps) {
  const [values, setValues] = useState<ProfileValues>({
    firstName: user.firstName,
    lastName: user.lastName,
    phoneWhatsapp: user.phoneWhatsapp ?? '',
    whatsappOptIn: user.whatsappOptIn,
  });
  const [errors, setErrors] = useState<FormErrors<ProfileValues>>({});
  const set = <K extends keyof ProfileValues>(key: K, value: ProfileValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  function submit() {
    const next = validateProfileUpdate(values);
    setErrors(next);
    if (hasErrors(next)) return;
    const phone = values.phoneWhatsapp.trim() ? normalizeColombianPhone(values.phoneWhatsapp) : null;
    onSubmit({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      ...(phone ? { phoneWhatsapp: phone } : {}),
      whatsappOptIn: values.whatsappOptIn,
    });
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Nombre"
        value={values.firstName}
        onChangeText={(v) => set('firstName', v)}
        error={errors.firstName}
      />
      <TextField
        label="Apellido"
        value={values.lastName}
        onChangeText={(v) => set('lastName', v)}
        error={errors.lastName}
      />
      <TextField
        label="Celular WhatsApp"
        value={values.phoneWhatsapp}
        onChangeText={(v) => set('phoneWhatsapp', v)}
        keyboardType="phone-pad"
        placeholder="+57 300 123 4567"
        error={errors.phoneWhatsapp}
      />
      <Checkbox
        label="Quiero recibir recordatorios por WhatsApp"
        checked={values.whatsappOptIn}
        onChange={(v) => set('whatsappOptIn', v)}
      />
      <InlineError message={serverError} />
      <Button label="Guardar cambios" onPress={submit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.three } });
