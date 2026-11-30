import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';

export function BookingsScreen() {
  return (
    <ScreenContainer title="Reservas" subtitle="Tus citas con profesionales.">
      <ComingSoonCard
        title="Agenda y reservas"
        description="Reserva un horario disponible y recibe recordatorios por WhatsApp."
      />
    </ScreenContainer>
  );
}
