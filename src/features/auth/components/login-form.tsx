import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { Button } from '@/shared/ui/button';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import { hasErrors, validateLogin, type FormErrors, type LoginForm as LoginValues } from '../validation';

interface LoginFormProps {
  onSubmit: (values: LoginValues) => void;
  submitting: boolean;
  serverError: string | null;
}

export function LoginForm({ onSubmit, submitting, serverError }: LoginFormProps) {
  const [values, setValues] = useState<LoginValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors<LoginValues>>({});

  function submit() {
    const next = validateLogin(values);
    setErrors(next);
    if (hasErrors(next)) return;
    onSubmit({ email: values.email.trim().toLowerCase(), password: values.password });
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Correo electrónico"
        value={values.email}
        onChangeText={(email) => setValues((v) => ({ ...v, email }))}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={errors.email}
      />
      <TextField
        label="Contraseña"
        value={values.password}
        onChangeText={(password) => setValues((v) => ({ ...v, password }))}
        secureTextEntry
        autoComplete="current-password"
        error={errors.password}
      />
      <InlineError message={serverError} />
      <Button label="Iniciar sesión" onPress={submit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.three } });
