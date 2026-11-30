import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage, getFieldErrors } from '@/shared/api/error-messages';
import { Button } from '@/shared/ui/button';

import { authApi } from '../api';
import { useAuth } from '../auth-provider';
import { RegisterForm } from '../components/register-form';

export function RegisterScreen() {
  const { signIn } = useAuth();
  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: async (auth) => {
      await signIn(auth);
      router.dismissTo(auth.user.role === 'professional' ? '/practice' : '/');
    },
  });

  return (
    <ScreenContainer title="Crear cuenta">
      <RegisterForm
        onSubmit={(request) => register.mutate(request)}
        submitting={register.isPending}
        serverError={register.error ? getErrorMessage(register.error) : null}
        serverFieldErrors={getFieldErrors(register.error)}
      />
      <Button
        label="¿Ya tienes cuenta? Inicia sesión"
        variant="ghost"
        onPress={() => router.replace('/login')}
      />
    </ScreenContainer>
  );
}
