import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';
import { ApiStatusBadge } from '@/features/system/api-status-badge';
import { useApiStatus } from '@/features/system/use-api-status';

export function ExploreScreen() {
  const apiStatus = useApiStatus();

  return (
    <ScreenContainer
      title="Explorar"
      subtitle="Encuentra profesionales de la salud verificados cerca de ti.">
      <ApiStatusBadge status={apiStatus} />
      <ComingSoonCard
        title="Búsqueda de servicios"
        description="Filtra por especialidad, ciudad, precio y profesionales verificados."
      />
    </ScreenContainer>
  );
}
