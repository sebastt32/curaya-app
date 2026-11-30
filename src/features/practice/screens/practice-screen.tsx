import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { Badge } from '@/shared/ui/badge';
import { NavRow } from '@/shared/ui/nav-row';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui/state-views';

import { useProfessionalProfile } from '../hooks/use-practice';

export function PracticeScreen() {
  const profile = useProfessionalProfile();

  return (
    <ScreenContainer title="Mi consulta" subtitle="Tu perfil profesional, servicios y documentos.">
      {profile.isPending ? (
        <LoadingState />
      ) : profile.isError ? (
        <ErrorState error={profile.error} onRetry={() => void profile.refetch()} />
      ) : profile.data === null ? (
        <EmptyState
          title="Crea tu perfil profesional"
          description="Cuéntanos tu especialidad, ciudad y registro profesional para empezar a publicar servicios."
          actionLabel="Crear perfil"
          onAction={() => router.push('/manage/profile')}
        />
      ) : (
        <>
          <ThemedView type="backgroundElement" style={styles.card}>
            <View style={styles.row}>
              <ThemedText type="smallBold" style={styles.flex}>
                {profile.data.specialty.name}
              </ThemedText>
              <Badge
                label={profile.data.isVerified ? 'Verificado' : 'Sin verificar'}
                tone={profile.data.isVerified ? 'success' : 'neutral'}
              />
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              {profile.data.city} · Registro {profile.data.licenseNumber}
            </ThemedText>
            {!profile.data.isVerified ? (
              <ThemedText type="small" themeColor="textSecondary">
                Sube tus títulos y certificados: cuando aprobemos al menos uno, tu perfil mostrará
                la insignia «Verificado».
              </ThemedText>
            ) : null}
          </ThemedView>
          <NavRow
            title="Perfil profesional"
            description="Especialidad, ciudad, registro y presentación"
            onPress={() => router.push('/manage/profile')}
          />
          <NavRow
            title="Estudios y certificados"
            description="Sube documentos para verificar tu perfil"
            onPress={() => router.push('/manage/credentials')}
          />
          <NavRow
            title="Servicios"
            description="Publica lo que ofreces, precios y modalidad"
            onPress={() => router.push('/manage/services')}
          />
          <NavRow
            title="Disponibilidad"
            description="Tus horarios de atención semanales"
            onPress={() => router.push('/manage/availability')}
          />
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
