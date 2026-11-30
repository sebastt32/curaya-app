import {
  MODALITY_LABELS,
  validateAvailability,
  validateService,
  type ServiceForm,
} from './service-rules';

const valid: ServiceForm = {
  categoryId: 1,
  title: 'Consulta de fisioterapia',
  description: 'Valoración y plan de ejercicios personalizado.',
  price: '80.000',
  durationMin: '60',
  modality: 'in_person',
};

describe('validateService', () => {
  it('accepts a valid service and returns the contract payload', () => {
    expect(validateService(valid)).toEqual({
      errors: {},
      request: {
        categoryId: 1,
        title: 'Consulta de fisioterapia',
        description: 'Valoración y plan de ejercicios personalizado.',
        priceCop: 80000,
        durationMin: 60,
        modality: 'in_person',
      },
    });
  });

  it('enforces the contract limits', () => {
    const { errors, request } = validateService({
      categoryId: null,
      title: 'Hola',
      description: 'muy corta',
      price: '10.000.001',
      durationMin: '62',
      modality: null,
    });
    expect(request).toBeNull();
    expect(errors).toEqual({
      categoryId: 'Elige una categoría.',
      title: 'El título debe tener entre 5 y 120 caracteres.',
      description: 'La descripción debe tener entre 20 y 2000 caracteres.',
      price: 'El precio debe estar entre $0 y $10.000.000.',
      durationMin: 'La duración debe ser de 10 a 480 minutos, en múltiplos de 5.',
      modality: 'Elige la modalidad.',
    });
  });

  it.each(['5', '485', 'abc', ''])('rejects duration %s', (durationMin) => {
    expect(validateService({ ...valid, durationMin }).errors.durationMin).toBeDefined();
  });

  it('accepts free services and the max price', () => {
    expect(validateService({ ...valid, price: '0' }).errors).toEqual({});
    expect(validateService({ ...valid, price: '10.000.000' }).errors).toEqual({});
  });

  it('labels modalities in Spanish', () => {
    expect(MODALITY_LABELS).toEqual({
      in_person: 'Presencial',
      home_visit: 'A domicilio',
      telehealth: 'Teleconsulta',
    });
  });
});

describe('validateAvailability', () => {
  it('accepts non-overlapping blocks, including back-to-back ones', () => {
    expect(
      validateAvailability([
        { weekday: 1, startTime: '08:00', endTime: '12:00' },
        { weekday: 1, startTime: '12:00', endTime: '17:00' },
        { weekday: 2, startTime: '08:00', endTime: '12:00' },
      ]),
    ).toEqual({});
  });

  it('flags malformed times', () => {
    expect(validateAvailability([{ weekday: 1, startTime: '8:00', endTime: '25:00' }])).toEqual({
      0: 'Usa el formato HH:mm, por ejemplo 08:00.',
    });
  });

  it('requires the start before the end', () => {
    expect(validateAvailability([{ weekday: 3, startTime: '14:00', endTime: '14:00' }])).toEqual({
      0: 'La hora de inicio debe ser anterior a la de fin.',
    });
  });

  it('flags overlapping blocks of the same weekday', () => {
    expect(
      validateAvailability([
        { weekday: 1, startTime: '08:00', endTime: '12:00' },
        { weekday: 2, startTime: '09:00', endTime: '10:00' },
        { weekday: 1, startTime: '11:00', endTime: '13:00' },
      ]),
    ).toEqual({ 2: 'Este horario se cruza con otro del mismo día.' });
  });
});
