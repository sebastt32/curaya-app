import { router } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage } from '@/shared/api/error-messages';
import { ErrorState, LoadingState } from '@/shared/ui/state-views';

import { AvailabilityEditor } from '../components/availability-editor';
import { useAvailability, useSaveAvailability } from '../hooks/use-practice';

export function AvailabilityScreen() {
  const availability = useAvailability();
  const save = useSaveAvailability();

  return (
    <ScreenContainer
      title="Disponibilidad"
      subtitle="Horarios semanales en hora de Colombia. Los pacientes reservan dentro de estos bloques.">
      {availability.isPending ? (
        <LoadingState />
      ) : availability.isError ? (
        <ErrorState error={availability.error} onRetry={() => void availability.refetch()} />
      ) : (
        <AvailabilityEditor
          initial={availability.data}
          onSave={(blocks) => save.mutate(blocks, { onSuccess: () => router.back() })}
          saving={save.isPending}
          serverError={save.error ? getErrorMessage(save.error) : null}
        />
      )}
    </ScreenContainer>
  );
}
