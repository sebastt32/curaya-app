import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage, getFieldErrors } from '@/shared/api/error-messages';
import { ErrorState, LoadingState } from '@/shared/ui/state-views';

import { ProfessionalProfileForm } from '../components/professional-profile-form';
import {
  useProfessionalProfile,
  useSaveProfessionalProfile,
  useSpecialties,
} from '../hooks/use-practice';

export function ProfessionalProfileScreen() {
  const profile = useProfessionalProfile();
  const specialties = useSpecialties();
  const save = useSaveProfessionalProfile(Boolean(profile.data));

  const failed = profile.isError ? profile.error : specialties.isError ? specialties.error : null;

  return (
    <ScreenContainer title="Perfil profesional">
      {profile.isPending || specialties.isPending ? (
        <LoadingState />
      ) : failed ? (
        <ErrorState
          error={failed}
          onRetry={() => {
            void profile.refetch();
            void specialties.refetch();
          }}
        />
      ) : (
        <ProfessionalProfileForm
          specialties={specialties.data ?? []}
          profile={profile.data ?? null}
          onSubmit={(request) => save.mutate(request, { onSuccess: () => router.back() })}
          submitting={save.isPending}
          serverError={save.error ? getErrorMessage(save.error) : null}
          serverFieldErrors={getFieldErrors(save.error)}
        />
      )}
    </ScreenContainer>
  );
}
