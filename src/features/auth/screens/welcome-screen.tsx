import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { Button } from '@/shared/ui/button';

export function WelcomeScreen() {
  return (
    <ScreenContainer
      title="Bienvenido a CuraYa"
      subtitle="Encuentra y reserva profesionales de la salud verificados, o publica tus servicios.">
      <View style={styles.actions}>
        <Button label="Iniciar sesión" onPress={() => router.push('/login')} />
        <Button label="Crear cuenta" variant="secondary" onPress={() => router.push('/register')} />
        <Button label="Seguir explorando" variant="ghost" onPress={() => router.dismissTo('/')} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Puedes explorar servicios sin cuenta. Para reservar necesitas iniciar sesión.
      </ThemedText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ actions: { gap: Spacing.two } });
