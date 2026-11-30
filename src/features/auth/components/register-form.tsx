import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { OptionChips } from '@/shared/ui/option-chips';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { RegisterRequest } from '../api';
import {
  hasErrors,
  normalizeColombianPhone,
  validateRegister,
  type FormErrors,
  type RegisterForm as RegisterValues,
} from '../validation';

export const DATA_POLICY_TEXT =
  'En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013, CuraYa tratará tus datos ' +
  'personales (incluidos datos de salud que compartas en tus citas) solo para crear tu cuenta, ' +
  'gestionar reservas y enviarte recordatorios. Puedes conocer, actualizar, rectificar y ' +
  'solicitar la supresión de tus datos en cualquier momento escribiendo a privacidad@curaya.co.';

const ROLE_OPTIONS = [
  { value: 'client' as const, label: 'Busco servicios de salud' },
  { value: 'professional' as const, label: 'Soy profesional de la salud' },
];

interface RegisterFormProps {
  onSubmit: (request: RegisterRequest) => void;
  submitting: boolean;
  serverError: string | null;
  serverFieldErrors?: Record<string, string>;
}

const INITIAL: RegisterValues = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  role: 'client',
  phoneWhatsapp: '',
  whatsappOptIn: false,
  dataConsent: false,
};

export function RegisterForm({
  onSubmit,
  submitting,
  serverError,
  serverFieldErrors = {},
}: RegisterFormProps) {
  const [values, setValues] = useState<RegisterValues>(INITIAL);
  const [errors, setErrors] = useState<FormErrors<RegisterValues>>({});

  const set = <K extends keyof RegisterValues>(key: K, value: RegisterValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const errorFor = (key: keyof RegisterValues) => errors[key] ?? serverFieldErrors[key];

  function submit() {
    const next = validateRegister(values);
    setErrors(next);
    if (hasErrors(next)) return;
    const phone = values.phoneWhatsapp.trim()
      ? normalizeColombianPhone(values.phoneWhatsapp)
      : null;
    onSubmit({
      email: values.email.trim().toLowerCase(),
      password: values.password,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      role: values.role,
      ...(phone ? { phoneWhatsapp: phone } : {}),
      whatsappOptIn: values.whatsappOptIn,
      dataConsent: true,
    });
  }

  return (
    <View style={styles.form}>
      <OptionChips
        label="¿Cómo usarás CuraYa?"
        options={ROLE_OPTIONS}
        value={values.role}
        onChange={(role) => role && set('role', role)}
      />
      <TextField
        label="Nombre"
        value={values.firstName}
        onChangeText={(v) => set('firstName', v)}
        autoComplete="given-name"
        error={errorFor('firstName')}
      />
      <TextField
        label="Apellido"
        value={values.lastName}
        onChangeText={(v) => set('lastName', v)}
        autoComplete="family-name"
        error={errorFor('lastName')}
      />
      <TextField
        label="Correo electrónico"
        value={values.email}
        onChangeText={(v) => set('email', v)}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={errorFor('email')}
      />
      <TextField
        label="Contraseña"
        value={values.password}
        onChangeText={(v) => set('password', v)}
        secureTextEntry
        autoComplete="new-password"
        hint="Mínimo 8 caracteres, con al menos una letra y un número."
        error={errorFor('password')}
      />
      <TextField
        label="Celular WhatsApp (opcional)"
        value={values.phoneWhatsapp}
        onChangeText={(v) => set('phoneWhatsapp', v)}
        keyboardType="phone-pad"
        placeholder="+57 300 123 4567"
        error={errorFor('phoneWhatsapp')}
      />
      <Checkbox
        label="Quiero recibir recordatorios por WhatsApp"
        checked={values.whatsappOptIn}
        onChange={(v) => set('whatsappOptIn', v)}
      />
      <Checkbox
        label="Acepto el tratamiento de mis datos personales"
        checked={values.dataConsent}
        onChange={(v) => set('dataConsent', v)}
        error={errorFor('dataConsent')}
        description={
          <ThemedText type="small" themeColor="textSecondary">
            {DATA_POLICY_TEXT}
          </ThemedText>
        }
      />
      <InlineError message={serverError} />
      <Button label="Crear cuenta" onPress={submit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.three },
});
