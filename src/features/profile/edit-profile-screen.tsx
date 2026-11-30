import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { authApi } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';
import { ProfileForm } from '@/features/auth/components/profile-form';
import { getErrorMessage } from '@/shared/api/error-messages';
import { LoadingState } from '@/shared/ui/state-views';

export function EditProfileScreen() {
  const { user, setUser } = useAuth();
  const update = useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: async (updated) => {
      await setUser(updated);
      router.back();
    },
  });

  return (
    <ScreenContainer title="Mis datos">
      {user ? (
        <ProfileForm
          user={user}
          onSubmit={(request) => update.mutate(request)}
          submitting={update.isPending}
          serverError={update.error ? getErrorMessage(update.error) : null}
        />
      ) : (
        <LoadingState />
      )}
    </ScreenContainer>
  );
}
