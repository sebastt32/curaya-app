import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import { formatCop } from '@/shared/format/money';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { NavRow } from '@/shared/ui/nav-row';
import { ErrorState, LoadingState } from '@/shared/ui/state-views';

import { useServiceDetail } from '../hooks/use-marketplace';
import { formatRating } from '../search';

export function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const service = useServiceDetail(id);

  if (service.isPending) {
    return (
      <ScreenContainer title="Servicio">
        <LoadingState />
      </ScreenContainer>
    );
  }
  if (service.isError) {
    return (
      <ScreenContainer title="Servicio">
        <ErrorState error={service.error} onRetry={() => void service.refetch()} />
      </ScreenContainer>
    );
  }

  const item = service.data;
  const pro = item.professional;

  function book() {
    if (!user) {
      router.push('/welcome');
      return;
    }
    router.push({ pathname: '/book/[serviceId]', params: { serviceId: item.id } });
  }

  return (
    <ScreenContainer title={item.title}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="subtitle" themeColor="primary">
          {formatCop(item.priceCop)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {item.category.name} · {MODALITY_LABELS[item.modality]} · {item.durationMin} minutos
        </ThemedText>
      </ThemedView>
      <ThemedText>{item.description}</ThemedText>
      <NavRow
        title={`${pro.firstName} ${pro.lastName}`}
        description={`${pro.specialty.name} · ${pro.city} · ${formatRating(pro.rating)}`}
        onPress={() => router.push({ pathname: '/professional/[id]', params: { id: pro.id } })}
      />
      {pro.isVerified ? (
        <View style={styles.row}>
          <Badge label="Verificado" tone="success" />
          <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
            CuraYa revisó al menos un título o certificado de este profesional.
          </ThemedText>
        </View>
      ) : null}
      {!user || user.role === 'client' ? (
        <Button label={user ? 'Reservar cita' : 'Inicia sesión para reservar'} onPress={book} />
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Las reservas están disponibles para cuentas de pacientes.
        </ThemedText>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
