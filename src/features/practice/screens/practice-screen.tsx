import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';

export function PracticeScreen() {
  return (
    <ScreenContainer title="Mi consulta" subtitle="Tu perfil profesional, servicios y documentos.">
      <ComingSoonCard title="Mi consulta" description="Publica tus servicios y certificados." />
    </ScreenContainer>
  );
}
