import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/features/auth/auth-provider';
import { SignInPrompt } from '@/features/auth/components/sign-in-prompt';

export function BookingsScreen() {
  const { user } = useAuth();
  return (
    <ScreenContainer title="Reservas" subtitle="Tus citas con profesionales.">
      {user ? (
        <ComingSoonCard
          title="Agenda y reservas"
          description="Reserva un horario disponible y recibe recordatorios por WhatsApp."
        />
      ) : (
        <SignInPrompt description="Inicia sesión para ver y gestionar tus citas." />
      )}
    </ScreenContainer>
  );
}
