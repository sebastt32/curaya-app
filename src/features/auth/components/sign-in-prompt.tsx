import { router } from 'expo-router';

import { EmptyState } from '@/shared/ui/state-views';

/** Shown on screens that need a session when the visitor is anonymous. */
export function SignInPrompt({ description }: { description: string }) {
  return (
    <EmptyState
      title="Inicia sesión para continuar"
      description={description}
      actionLabel="Iniciar sesión o crear cuenta"
      onAction={() => router.push('/welcome')}
    />
  );
}
