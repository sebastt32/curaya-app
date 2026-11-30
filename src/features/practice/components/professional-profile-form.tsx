import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ProfessionalProfile, Specialty } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { OptionChips } from '@/shared/ui/option-chips';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { ProfessionalProfileRequest } from '../api';
import {
  BIO_MAX,
  validateProfessionalProfile,
  type ProfessionalProfileForm as Values,
} from '../credential-rules';

interface Props {
  specialties: Specialty[];
  profile: ProfessionalProfile | null;
  onSubmit: (request: ProfessionalProfileRequest) => void;
  submitting: boolean;
  serverError: string | null;
  serverFieldErrors?: Record<string, string>;
}

export function ProfessionalProfileForm({
  specialties,
  profile,
  onSubmit,
  submitting,
  serverError,
  serverFieldErrors = {},
}: Props) {
  const [values, setValues] = useState<Values>({
    specialtyId: profile?.specialty.id ?? null,
    licenseNumber: profile?.licenseNumber ?? '',
    city: profile?.city ?? '',
    bio: profile?.bio ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const errorFor = (key: keyof Values) => errors[key] ?? serverFieldErrors[key];

  function submit() {
    const next = validateProfessionalProfile(values);
    setErrors(next);
    if (Object.keys(next).length || values.specialtyId == null) return;
    const bio = values.bio.trim();
    onSubmit({
      specialtyId: values.specialtyId,
      licenseNumber: values.licenseNumber.trim(),
      city: values.city.trim(),
      ...(bio ? { bio } : {}),
    });
  }

  return (
    <View style={styles.form}>
      <OptionChips
        label="Especialidad"
        options={specialties.map((s) => ({ value: s.id, label: s.name }))}
        value={values.specialtyId}
        onChange={(id) => set('specialtyId', id)}
        error={errorFor('specialtyId')}
      />
      <TextField
        label="Número de registro profesional"
        value={values.licenseNumber}
        onChangeText={(v) => set('licenseNumber', v)}
        autoCapitalize="characters"
        hint="RETHUS o número de tarjeta profesional."
        error={errorFor('licenseNumber')}
      />
      <TextField
        label="Ciudad"
        value={values.city}
        onChangeText={(v) => set('city', v)}
        placeholder="Bogotá"
        error={errorFor('city')}
      />
      <TextField
        label="Presentación (opcional)"
        value={values.bio}
        onChangeText={(v) => set('bio', v)}
        multiline
        maxLength={BIO_MAX}
        hint={`${values.bio.length}/${BIO_MAX} caracteres`}
        error={errorFor('bio')}
      />
      <InlineError message={serverError} />
      <Button
        label={profile ? 'Guardar perfil' : 'Crear perfil profesional'}
        onPress={submit}
        loading={submitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.three } });
