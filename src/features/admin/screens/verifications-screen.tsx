import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import type { CredentialStatus } from '@/shared/api/types';
import { OptionChips } from '@/shared/ui/option-chips';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui/state-views';

import { AdminCredentialCard } from '../components/admin-credential-card';
import { useAdminCredentials } from '../hooks/use-admin';

const STATUS_OPTIONS: { value: CredentialStatus; label: string }[] = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'approved', label: 'Aprobados' },
  { value: 'rejected', label: 'Rechazados' },
];

export function VerificationsScreen() {
  const [status, setStatus] = useState<CredentialStatus>('pending');
  const query = useAdminCredentials(status);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.root} edges={['top']}>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()}
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText type="subtitle" accessibilityRole="header">
                Verificaciones
              </ThemedText>
              <ThemedText themeColor="textSecondary">
                Revisa los documentos que suben los profesionales.
              </ThemedText>
              <OptionChips
                options={STATUS_OPTIONS}
                value={status}
                onChange={(next) => next && setStatus(next)}
              />
            </View>
          }
          renderItem={({ item }) => (
            <AdminCredentialCard
              credential={item}
              onPress={() =>
                router.push({ pathname: '/admin/credential/[id]', params: { id: item.id } })
              }
            />
          )}
          ListEmptyComponent={
            query.isPending ? (
              <LoadingState />
            ) : query.isError ? (
              <ErrorState error={query.error} onRetry={() => void query.refetch()} />
            ) : (
              <EmptyState title="No hay documentos en esta lista" />
            )
          }
          ListFooterComponent={query.isFetchingNextPage ? <LoadingState /> : undefined}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: Spacing.two, padding: Spacing.four, paddingBottom: BottomTabInset + Spacing.four },
  header: { gap: Spacing.three, marginBottom: Spacing.two },
});
