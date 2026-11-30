import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage } from '@/shared/api/error-messages';
import { Button } from '@/shared/ui/button';

import { authApi } from '../api';
import { useAuth } from '../auth-provider';
import { LoginForm } from '../components/login-form';

export function LoginScreen() {
  const { signIn } = useAuth();
  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (auth) => {
      await signIn(auth);
      router.dismissTo('/');
    },
  });

  return (
    <ScreenContainer title="Iniciar sesión">
      <LoginForm
        onSubmit={(values) => login.mutate(values)}
        submitting={login.isPending}
        serverError={login.error ? getErrorMessage(login.error) : null}
      />
      <Button
        label="¿No tienes cuenta? Regístrate"
        variant="ghost"
        onPress={() => router.replace('/register')}
      />
    </ScreenContainer>
  );
}
