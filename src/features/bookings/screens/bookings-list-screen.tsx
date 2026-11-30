import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { SignInPrompt } from '@/features/auth/components/sign-in-prompt';
import { getErrorMessage } from '@/shared/api/error-messages';
import { OptionChips } from '@/shared/ui/option-chips';
import { EmptyState, ErrorState, InlineError, LoadingState } from '@/shared/ui/state-views';

import type { BookingScope } from '../api';
import { allowedActions } from '../booking-rules';
import { BookingActions } from '../components/booking-actions';
import { BookingCard } from '../components/booking-card';
import { useBookingAction } from '../hooks/use-booking-action';
import { useMyBookings } from '../hooks/use-bookings';

const SCOPES: { value: BookingScope; label: string }[] = [
  { value: 'upcoming', label: 'Próximas' },
  { value: 'past', label: 'Historial' },
];

interface Props {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
}

function BookingsList({ title, subtitle, emptyTitle, emptyDescription }: Props) {
  const { user } = useAuth();
  const [scope, setScope] = useState<BookingScope>('upcoming');
  const bookings = useMyBookings(scope);
  const action = useBookingAction();
  const role = user?.role ?? 'client';
  const items = bookings.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (bookings.hasNextPage && !bookings.isFetchingNextPage) void bookings.fetchNextPage();
      }}
      refreshing={bookings.isRefetching && !bookings.isFetchingNextPage}
      onRefresh={() => void bookings.refetch()}
      ListHeaderComponent={
        <View style={styles.header}>
          <ThemedText type="subtitle" accessibilityRole="header">
            {title}
          </ThemedText>
          <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>
          <OptionChips options={SCOPES} value={scope} onChange={(s) => s && setScope(s)} />
          <InlineError message={action.error ? getErrorMessage(action.error) : null} />
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <BookingCard
            booking={item}
            viewerRole={role}
            onPress={() => router.push({ pathname: '/booking/[id]', params: { id: item.id } })}
          />
          <BookingActions
            actions={allowedActions(item, role)}
            onAction={(next) => action.run(item, next)}
            pendingAction={action.pending?.booking.id === item.id ? action.pending.action : null}
          />
        </View>
      )}
      ListEmptyComponent={
        bookings.isPending ? (
          <LoadingState />
        ) : bookings.isError ? (
          <ErrorState error={bookings.error} onRetry={() => void bookings.refetch()} />
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        )
      }
      ListFooterComponent={bookings.isFetchingNextPage ? <LoadingState /> : undefined}
    />
  );
}

export function BookingsListScreen(props: Props) {
  const { user, status } = useAuth();
  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.root} edges={['top']}>
        {status === 'loading' ? (
          <LoadingState />
        ) : user ? (
          <BookingsList {...props} />
        ) : (
          <View style={styles.content}>
            <ThemedText type="subtitle" accessibilityRole="header">
              {props.title}
            </ThemedText>
            <SignInPrompt description="Inicia sesión para ver y gestionar tus citas." />
          </View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    gap: Spacing.three,
    padding: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  header: { gap: Spacing.three },
  item: { gap: Spacing.two },
});
