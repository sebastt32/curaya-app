import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { AvailabilityBlock, Weekday } from '@/shared/api/types';
import { Button } from '@/shared/ui/button';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import { WEEKDAY_LABELS, validateAvailability } from '../service-rules';

type Row = AvailabilityBlock & { key: number };

interface Props {
  initial: AvailabilityBlock[];
  onSave: (blocks: AvailabilityBlock[]) => void;
  saving: boolean;
  serverError: string | null;
}

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

function sortBlocks<T extends AvailabilityBlock>(blocks: T[]): T[] {
  return [...blocks].sort(
    (a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime),
  );
}

export function AvailabilityEditor({ initial, onSave, saving, serverError }: Props) {
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState<Row[]>(() =>
    sortBlocks(initial).map((block, key) => ({ ...block, key })),
  );
  const [errors, setErrors] = useState<Record<number, string>>({});

  const update = (key: number, patch: Partial<AvailabilityBlock>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const add = (weekday: Weekday) =>
    setRows((current) => [
      ...current,
      { key: nextKey.current++, weekday, startTime: '08:00', endTime: '12:00' },
    ]);
  const remove = (key: number) => setRows((current) => current.filter((row) => row.key !== key));

  function save() {
    const blocks = rows.map(({ weekday, startTime, endTime }) => ({
      weekday,
      startTime: startTime.trim(),
      endTime: endTime.trim(),
    }));
    const byIndex = validateAvailability(blocks);
    const byKey: Record<number, string> = {};
    Object.entries(byIndex).forEach(([index, message]) => {
      byKey[rows[Number(index)].key] = message;
    });
    setErrors(byKey);
    if (Object.keys(byKey).length) return;
    onSave(sortBlocks(blocks));
  }

  return (
    <View style={styles.wrapper}>
      {WEEKDAYS.map((weekday) => {
        const dayRows = rows.filter((row) => row.weekday === weekday);
        const day = WEEKDAY_LABELS[weekday];
        return (
          <ThemedView key={weekday} type="backgroundElement" style={styles.day}>
            <ThemedText type="smallBold" accessibilityRole="header">
              {day}
            </ThemedText>
            {dayRows.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                Sin atención
              </ThemedText>
            ) : null}
            {dayRows.map((row, position) => {
              const name = `${day}, horario ${position + 1}`;
              return (
                <View key={row.key} style={styles.block}>
                  <View style={styles.times}>
                    <View style={styles.time}>
                      <TextField
                        label="Inicio"
                        accessibilityLabel={`${name}, inicio`}
                        value={row.startTime}
                        onChangeText={(startTime) => update(row.key, { startTime })}
                        placeholder="08:00"
                        keyboardType="numbers-and-punctuation"
                        maxLength={5}
                      />
                    </View>
                    <View style={styles.time}>
                      <TextField
                        label="Fin"
                        accessibilityLabel={`${name}, fin`}
                        value={row.endTime}
                        onChangeText={(endTime) => update(row.key, { endTime })}
                        placeholder="12:00"
                        keyboardType="numbers-and-punctuation"
                        maxLength={5}
                      />
                    </View>
                    <Button
                      label="Quitar"
                      accessibilityLabel={`Eliminar ${name}`}
                      variant="ghost"
                      compact
                      onPress={() => remove(row.key)}
                    />
                  </View>
                  {errors[row.key] ? (
                    <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
                      {errors[row.key]}
                    </ThemedText>
                  ) : null}
                </View>
              );
            })}
            <Button
              label="+ Agregar horario"
              accessibilityLabel={`Agregar horario el ${day}`}
              variant="ghost"
              onPress={() => add(weekday)}
            />
          </ThemedView>
        );
      })}
      <InlineError message={serverError} />
      <Button label="Guardar disponibilidad" onPress={save} loading={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.three },
  day: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  block: { gap: Spacing.one },
  times: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two },
  time: { flex: 1 },
});
