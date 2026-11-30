import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { SignInPrompt } from '@/features/auth/components/sign-in-prompt';
import type { Role } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { LoadingState } from '@/shared/ui/state-views';

const ROLE_LABELS: Record<Role, string> = {
  client: 'Paciente',
  professional: 'Profesional de la salud',
  admin: 'Administrador',
};

export function ProfileScreen() {
  const { status, user, signOut } = useAuth();

  if (status === 'loading') {
    return (
      <ScreenContainer title="Perfil">
        <LoadingState />
      </ScreenContainer>
    );
  }

  if (!user) {
    return (
      <ScreenContainer title="Perfil">
        <SignInPrompt description="Crea una cuenta para reservar citas y gestionar tus datos." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title="Perfil">
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">
          {user.firstName} {user.lastName}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {user.email}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {ROLE_LABELS[user.role]}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          WhatsApp: {user.phoneWhatsapp ?? 'sin registrar'}
          {user.whatsappOptIn ? ' · recordatorios activos' : ''}
        </ThemedText>
      </ThemedView>
      <View style={styles.actions}>
        <Button label="Editar mis datos" variant="secondary" onPress={() => router.push('/profile-edit')} />
        <Button label="Cerrar sesión" variant="danger" onPress={() => void signOut()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  actions: { gap: Spacing.two },
});
