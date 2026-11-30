import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/screen-container';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { CREDENTIAL_TYPE_LABELS } from '@/features/practice/credential-rules';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import { formatCop } from '@/shared/format/money';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { NavRow } from '@/shared/ui/nav-row';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui/state-views';

import { ReviewList } from '../components/review-list';
import { useProfessionalReviews, usePublicProfessional } from '../hooks/use-marketplace';
import { formatRating } from '../search';

function Section({ title }: { title: string }) {
  return (
    <ThemedText type="smallBold" accessibilityRole="header" style={styles.section}>
      {title}
    </ThemedText>
  );
}

export function ProfessionalPublicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const professional = usePublicProfessional(id);
  const reviews = useProfessionalReviews(id);

  if (professional.isPending) {
    return (
      <ScreenContainer title="Profesional">
        <LoadingState />
      </ScreenContainer>
    );
  }
  if (professional.isError) {
    return (
      <ScreenContainer title="Profesional">
        <ErrorState error={professional.error} onRetry={() => void professional.refetch()} />
      </ScreenContainer>
    );
  }

  const pro = professional.data;
  const reviewItems = reviews.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <ScreenContainer title={`${pro.firstName} ${pro.lastName}`}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.row}>
          <ThemedText type="smallBold" style={styles.flex}>
            {pro.specialty.name} · {pro.city}
          </ThemedText>
          {pro.isVerified ? <Badge label="Verificado" tone="success" /> : null}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Registro profesional {pro.licenseNumber}
        </ThemedText>
        <ThemedText type="small">{formatRating(pro.rating)}</ThemedText>
      </ThemedView>
      {pro.bio ? <ThemedText>{pro.bio}</ThemedText> : null}

      <Section title="Estudios verificados" />
      {pro.credentials.length === 0 ? (
        <EmptyState title="Aún no tiene documentos verificados" />
      ) : (
        pro.credentials.map((credential) => (
          <ThemedView key={credential.id} type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold">{credential.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {CREDENTIAL_TYPE_LABELS[credential.type]} · {credential.institution} ·{' '}
              {credential.issuedYear}
            </ThemedText>
          </ThemedView>
        ))
      )}

      <Section title="Servicios" />
      {pro.services.length === 0 ? (
        <EmptyState title="No tiene servicios publicados" />
      ) : (
        pro.services.map((service) => (
          <NavRow
            key={service.id}
            title={service.title}
            description={`${formatCop(service.priceCop)} · ${MODALITY_LABELS[service.modality]} · ${service.durationMin} min`}
            onPress={() => router.push({ pathname: '/service/[id]', params: { id: service.id } })}
          />
        ))
      )}

      <Section title="Reseñas" />
      {reviews.isPending ? (
        <LoadingState />
      ) : reviews.isError ? (
        <ErrorState error={reviews.error} onRetry={() => void reviews.refetch()} />
      ) : reviewItems.length === 0 ? (
        <EmptyState title="Todavía no hay reseñas" />
      ) : (
        <>
          <ReviewList reviews={reviewItems} />
          {reviews.hasNextPage ? (
            <Button
              label="Ver más reseñas"
              variant="secondary"
              loading={reviews.isFetchingNextPage}
              onPress={() => void reviews.fetchNextPage()}
            />
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  section: { marginTop: Spacing.two },
});
