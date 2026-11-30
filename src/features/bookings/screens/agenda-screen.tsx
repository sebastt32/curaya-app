import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';

export function AgendaScreen() {
  return (
    <ScreenContainer title="Agenda" subtitle="Las citas que te reservan.">
      <ComingSoonCard title="Agenda" description="Confirma, cancela y completa tus citas." />
    </ScreenContainer>
  );
}
