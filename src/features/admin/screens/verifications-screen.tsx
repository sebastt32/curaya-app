import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';

export function VerificationsScreen() {
  return (
    <ScreenContainer title="Verificaciones" subtitle="Documentos pendientes de revisión.">
      <ComingSoonCard title="Cola de verificación" description="Aprueba o rechaza documentos." />
    </ScreenContainer>
  );
}
