import { router } from 'expo-router';
import { Alert } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { getErrorMessage } from '@/shared/api/error-messages';
import type { Service } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { EmptyState, ErrorState, InlineError, LoadingState } from '@/shared/ui/state-views';

import { MyServiceCard } from '../components/my-service-card';
import {
  useCategories,
  useDeleteService,
  useMyServices,
  useUpdateService,
} from '../hooks/use-practice';

export function ServicesScreen() {
  const services = useMyServices();
  const categories = useCategories();
  const update = useUpdateService();
  const remove = useDeleteService();
  const categoryName = (id: number) => categories.data?.find((c) => c.id === id)?.name;

  function toggle(service: Service) {
    if (!service.isActive) {
      update.mutate({ id: service.id, body: { isActive: true } });
      return;
    }
    // DELETE is a soft delete (isActive=false) in the contract.
    Alert.alert('Pausar servicio', 'El servicio dejará de aparecer en el marketplace.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Pausar', style: 'destructive', onPress: () => remove.mutate(service.id) },
    ]);
  }

  const busyId = update.isPending
    ? update.variables?.id
    : remove.isPending
      ? remove.variables
      : undefined;
  const mutationError = update.error ?? remove.error;

  return (
    <ScreenContainer title="Servicios" subtitle="Lo que ofreces en el marketplace.">
      <Button label="Nuevo servicio" onPress={() => router.push('/manage/service-form')} />
      <InlineError message={mutationError ? getErrorMessage(mutationError) : null} />
      {services.isPending ? (
        <LoadingState />
      ) : services.isError ? (
        <ErrorState error={services.error} onRetry={() => void services.refetch()} />
      ) : services.data.length === 0 ? (
        <EmptyState
          title="Aún no publicas servicios"
          description="Crea tu primer servicio con precio, duración y modalidad."
        />
      ) : (
        services.data.map((service) => (
          <MyServiceCard
            key={service.id}
            service={service}
            categoryName={categoryName(service.categoryId)}
            busy={busyId === service.id}
            onEdit={() =>
              router.push({ pathname: '/manage/service-form', params: { id: service.id } })
            }
            onToggleActive={() => toggle(service)}
          />
        ))
      )}
    </ScreenContainer>
  );
}
