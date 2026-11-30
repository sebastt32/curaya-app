import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { Category, Modality, Service } from '@/shared/api/types';
import { formatCop } from '@/shared/format/money';
import { Button } from '@/shared/ui/button';
import { OptionChips } from '@/shared/ui/option-chips';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { ServiceRequest } from '../api';
import { MODALITY_LABELS, validateService, type ServiceForm as Values } from '../service-rules';

interface Props {
  categories: Category[];
  service?: Service;
  onSubmit: (request: ServiceRequest) => void;
  submitting: boolean;
  serverError: string | null;
  serverFieldErrors?: Record<string, string>;
}

const MODALITY_OPTIONS = (Object.keys(MODALITY_LABELS) as Modality[]).map((value) => ({
  value,
  label: MODALITY_LABELS[value],
}));

export function ServiceForm({
  categories,
  service,
  onSubmit,
  submitting,
  serverError,
  serverFieldErrors = {},
}: Props) {
  const [values, setValues] = useState<Values>({
    categoryId: service?.categoryId ?? null,
    title: service?.title ?? '',
    description: service?.description ?? '',
    price: service ? formatCop(service.priceCop) : '',
    durationMin: service ? String(service.durationMin) : '60',
    modality: service?.modality ?? null,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const fieldError = (key: keyof Values, serverKey: string = key) =>
    errors[key] ?? serverFieldErrors[serverKey];

  function submit() {
    const result = validateService(values);
    setErrors(result.errors);
    if (result.request) onSubmit(result.request);
  }

  return (
    <View style={styles.form}>
      <OptionChips
        label="Categoría"
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
        value={values.categoryId}
        onChange={(id) => set('categoryId', id)}
        error={fieldError('categoryId')}
      />
      <TextField
        label="Título"
        value={values.title}
        onChangeText={(v) => set('title', v)}
        maxLength={120}
        placeholder="Ej. Terapia física a domicilio"
        error={fieldError('title')}
      />
      <TextField
        label="Descripción"
        value={values.description}
        onChangeText={(v) => set('description', v)}
        multiline
        maxLength={2000}
        hint="Mínimo 20 caracteres. Cuenta qué incluye el servicio."
        error={fieldError('description')}
      />
      <TextField
        label="Precio (COP)"
        value={values.price}
        onChangeText={(v) => set('price', v)}
        keyboardType="number-pad"
        placeholder="$80.000"
        error={fieldError('price', 'priceCop')}
      />
      <TextField
        label="Duración (minutos)"
        value={values.durationMin}
        onChangeText={(v) => set('durationMin', v.replace(/\D/g, ''))}
        keyboardType="number-pad"
        hint="Entre 10 y 480, en múltiplos de 5."
        error={fieldError('durationMin')}
      />
      <OptionChips
        label="Modalidad"
        options={MODALITY_OPTIONS}
        value={values.modality}
        onChange={(m) => set('modality', m)}
        error={fieldError('modality')}
      />
      <InlineError message={serverError} />
      <Button
        label={service ? 'Guardar servicio' : 'Publicar servicio'}
        onPress={submit}
        loading={submitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: Spacing.three } });
