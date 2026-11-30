import { StyleSheet, View } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { MODALITY_LABELS } from '@/features/practice/service-rules';
import type { Category, Modality, Specialty } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { OptionChips } from '@/shared/ui/option-chips';
import { TextField } from '@/shared/ui/text-field';

import { EMPTY_FILTERS, SORT_LABELS, type SearchFilters, type SortOption } from '../search';

interface Props {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  categories: Category[];
  specialties: Specialty[];
}

const MODALITY_OPTIONS = (Object.keys(MODALITY_LABELS) as Modality[]).map((value) => ({
  value,
  label: MODALITY_LABELS[value],
}));
const SORT_OPTIONS = (Object.keys(SORT_LABELS) as SortOption[]).map((value) => ({
  value,
  label: SORT_LABELS[value],
}));

export function SearchFiltersPanel({ filters, onChange, categories, specialties }: Props) {
  const set = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <ThemedView type="backgroundElement" style={styles.panel}>
      <OptionChips
        label="Ordenar por"
        options={SORT_OPTIONS}
        value={filters.sort}
        onChange={(sort) => sort && set('sort', sort)}
        horizontal
      />
      <OptionChips
        label="Categoría"
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
        value={filters.categoryId}
        onChange={(id) => set('categoryId', id)}
        allowClear
        horizontal
      />
      <OptionChips
        label="Especialidad"
        options={specialties.map((s) => ({ value: s.id, label: s.name }))}
        value={filters.specialtyId}
        onChange={(id) => set('specialtyId', id)}
        allowClear
        horizontal
      />
      <OptionChips
        label="Modalidad"
        options={MODALITY_OPTIONS}
        value={filters.modality}
        onChange={(m) => set('modality', m)}
        allowClear
      />
      <TextField
        label="Ciudad"
        value={filters.city}
        onChangeText={(city) => set('city', city)}
        placeholder="Ej. Bogotá"
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField
            label="Precio mínimo"
            value={filters.minPrice}
            onChangeText={(v) => set('minPrice', v)}
            keyboardType="number-pad"
            placeholder="$0"
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Precio máximo"
            value={filters.maxPrice}
            onChangeText={(v) => set('maxPrice', v)}
            keyboardType="number-pad"
            placeholder="$500.000"
          />
        </View>
      </View>
      <Checkbox
        label="Solo profesionales verificados"
        checked={filters.verifiedOnly}
        onChange={(v) => set('verifiedOnly', v)}
      />
      <Button label="Limpiar filtros" variant="ghost" onPress={() => onChange(EMPTY_FILTERS)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 16, padding: Spacing.three, gap: Spacing.three },
  row: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
});
