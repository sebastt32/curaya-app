import { ComingSoonCard } from '@/components/coming-soon-card';
import { ScreenContainer } from '@/components/screen-container';

export function ProfileScreen() {
  return (
    <ScreenContainer title="Perfil" subtitle="Tu cuenta y tus datos.">
      <ComingSoonCard
        title="Cuenta"
        description="Inicia sesión o regístrate como paciente o como profesional."
      />
      <ComingSoonCard
        title="Estudios y certificados"
        description="Los profesionales podrán subir sus títulos para obtener la insignia de verificado."
      />
    </ScreenContainer>
  );
}
