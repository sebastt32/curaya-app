import type { AvailabilityBlock, Modality } from '@/shared/api/types';
import { parseCop } from '@/shared/format/money';

import type { ServiceRequest } from './api';

export const MODALITY_LABELS: Record<Modality, string> = {
  in_person: 'Presencial',
  home_visit: 'A domicilio',
  telehealth: 'Teleconsulta',
};

export type ServiceForm = {
  categoryId: number | null;
  title: string;
  description: string;
  price: string;
  durationMin: string;
  modality: Modality | null;
};

export const PRICE_MAX = 10_000_000;

export function validateService(form: ServiceForm): {
  errors: Partial<Record<keyof ServiceForm, string>>;
  request: ServiceRequest | null;
} {
  const errors: Partial<Record<keyof ServiceForm, string>> = {};
  const title = form.title.trim();
  const description = form.description.trim();
  const price = parseCop(form.price);
  const duration = /^\d+$/.test(form.durationMin) ? Number(form.durationMin) : NaN;

  if (form.categoryId == null) errors.categoryId = 'Elige una categoría.';
  if (title.length < 5 || title.length > 120) {
    errors.title = 'El título debe tener entre 5 y 120 caracteres.';
  }
  if (description.length < 20 || description.length > 2000) {
    errors.description = 'La descripción debe tener entre 20 y 2000 caracteres.';
  }
  if (price === null || price > PRICE_MAX) {
    errors.price = 'El precio debe estar entre $0 y $10.000.000.';
  }
  if (!(duration >= 10 && duration <= 480 && duration % 5 === 0)) {
    errors.durationMin = 'La duración debe ser de 10 a 480 minutos, en múltiplos de 5.';
  }
  if (!form.modality) errors.modality = 'Elige la modalidad.';

  if (Object.keys(errors).length || form.categoryId == null || !form.modality || price === null) {
    return { errors, request: null };
  }
  return {
    errors,
    request: {
      categoryId: form.categoryId,
      title,
      description,
      priceCop: price,
      durationMin: duration,
      modality: form.modality,
    },
  };
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function minutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Returns an error message per block index; blocks of the same weekday must not overlap. */
export function validateAvailability(blocks: AvailabilityBlock[]): Record<number, string> {
  const errors: Record<number, string> = {};
  blocks.forEach((block, index) => {
    if (!TIME_RE.test(block.startTime) || !TIME_RE.test(block.endTime)) {
      errors[index] = 'Usa el formato HH:mm, por ejemplo 08:00.';
    } else if (minutes(block.startTime) >= minutes(block.endTime)) {
      errors[index] = 'La hora de inicio debe ser anterior a la de fin.';
    }
  });
  blocks.forEach((block, index) => {
    if (errors[index]) return;
    const overlaps = blocks.some(
      (other, otherIndex) =>
        otherIndex < index &&
        !errors[otherIndex] &&
        other.weekday === block.weekday &&
        minutes(block.startTime) < minutes(other.endTime) &&
        minutes(other.startTime) < minutes(block.endTime),
    );
    if (overlaps) errors[index] = 'Este horario se cruza con otro del mismo día.';
  });
  return errors;
}

export const WEEKDAY_LABELS: Record<AvailabilityBlock['weekday'], string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};
