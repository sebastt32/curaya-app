import { router, useLocalSearchParams } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage, getFieldErrors } from '@/shared/api/error-messages';
import { ErrorState, LoadingState } from '@/shared/ui/state-views';

import { ServiceForm } from '../components/service-form';
import { useCategories, useMyServices, useSaveService } from '../hooks/use-practice';

export function ServiceFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const categories = useCategories();
  const services = useMyServices();
  const save = useSaveService(id);
  const service = id ? services.data?.find((s) => s.id === id) : undefined;
  const loading = categories.isPending || (id !== undefined && services.isPending);
  const failed = categories.error ?? (id ? services.error : null);

  return (
    <ScreenContainer title={id ? 'Editar servicio' : 'Nuevo servicio'}>
      {loading ? (
        <LoadingState />
      ) : failed ? (
        <ErrorState
          error={failed}
          onRetry={() => {
            void categories.refetch();
            void services.refetch();
          }}
        />
      ) : (
        <ServiceForm
          categories={categories.data ?? []}
          service={service}
          onSubmit={(request) => save.mutate(request, { onSuccess: () => router.back() })}
          submitting={save.isPending}
          serverError={save.error ? getErrorMessage(save.error) : null}
          serverFieldErrors={getFieldErrors(save.error)}
        />
      )}
    </ScreenContainer>
  );
}
