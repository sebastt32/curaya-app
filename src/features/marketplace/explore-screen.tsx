import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, MinTouchTarget, Spacing } from '@/constants/theme';
import { useCategories, useSpecialties } from '@/features/practice/hooks/use-practice';
import { ApiStatusBadge } from '@/features/system/api-status-badge';
import { useApiStatus } from '@/features/system/use-api-status';
import { useTheme } from '@/hooks/use-theme';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { Button } from '@/shared/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui/state-views';

import { SearchFiltersPanel } from './components/search-filters-panel';
import { ServiceCard } from './components/service-card';
import { useServiceSearch } from './hooks/use-marketplace';
import { EMPTY_FILTERS, countActiveFilters, type SearchFilters } from './search';

export function ExploreScreen() {
  const theme = useTheme();
  const apiStatus = useApiStatus();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const debouncedText = useDebouncedValue(text, 400);
  // Text fields inside the filters are debounced too, so typing a city does not spam the API.
  const debouncedFilters = useDebouncedValue(filters, 400);
  const search = useServiceSearch(debouncedText, debouncedFilters);
  const categories = useCategories();
  const specialties = useSpecialties();
  const items = search.data?.pages.flatMap((page) => page.items) ?? [];
  const total = search.data?.pages[0]?.total;
  const active = countActiveFilters(filters);

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.root} edges={['top']}>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (search.hasNextPage && !search.isFetchingNextPage) void search.fetchNextPage();
          }}
          refreshing={search.isRefetching && !search.isFetchingNextPage}
          onRefresh={() => void search.refetch()}
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText type="subtitle" accessibilityRole="header">
                Explorar
              </ThemedText>
              <ThemedText themeColor="textSecondary">
                Encuentra profesionales de la salud verificados cerca de ti.
              </ThemedText>
              {apiStatus === 'offline' ? <ApiStatusBadge status={apiStatus} /> : null}
              <TextInput
                accessibilityLabel="Buscar servicios"
                accessibilityRole="search"
                placeholder="Busca por servicio, especialidad o profesional"
                placeholderTextColor={theme.textSecondary}
                value={text}
                onChangeText={setText}
                returnKeyType="search"
                clearButtonMode="while-editing"
                style={[
                  styles.search,
                  { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}
              />
              <Button
                label={`${showFilters ? 'Ocultar filtros' : 'Filtros'}${active ? ` (${active})` : ''}`}
                variant="secondary"
                accessibilityState={{ expanded: showFilters }}
                onPress={() => setShowFilters((v) => !v)}
              />
              {showFilters ? (
                <SearchFiltersPanel
                  filters={filters}
                  onChange={setFilters}
                  categories={categories.data ?? []}
                  specialties={specialties.data ?? []}
                />
              ) : null}
              {total !== undefined ? (
                <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
                  {total === 1 ? '1 servicio encontrado' : `${total} servicios encontrados`}
                </ThemedText>
              ) : null}
            </View>
          }
          renderItem={({ item }) => (
            <ServiceCard
              item={item}
              onPress={() => router.push({ pathname: '/service/[id]', params: { id: item.id } })}
            />
          )}
          ListEmptyComponent={
            search.isPending ? (
              <LoadingState label="Buscando servicios…" />
            ) : search.isError ? (
              <ErrorState error={search.error} onRetry={() => void search.refetch()} />
            ) : (
              <EmptyState
                title="No encontramos servicios"
                description="Prueba con otras palabras o quita algunos filtros."
                actionLabel={active ? 'Quitar filtros' : undefined}
                onAction={active ? () => setFilters(EMPTY_FILTERS) : undefined}
              />
            )
          }
          ListFooterComponent={search.isFetchingNextPage ? <LoadingState /> : undefined}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    gap: Spacing.two,
    padding: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  header: { gap: Spacing.three, marginBottom: Spacing.two },
  search: {
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
