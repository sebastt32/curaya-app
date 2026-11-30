import {
  normalizeColombianPhone,
  validateLogin,
  validatePassword,
  validateProfileUpdate,
  validateRegister,
  type RegisterForm,
} from './validation';

const valid: RegisterForm = {
  email: 'ana@example.com',
  password: 'secreto123',
  firstName: 'Ana',
  lastName: 'Pérez',
  role: 'client',
  phoneWhatsapp: '',
  whatsappOptIn: false,
  dataConsent: true,
};

describe('validatePassword', () => {
  it.each([
    ['short1', 'La contraseña debe tener entre 8 y 72 caracteres.'],
    ['a'.repeat(72) + '1', 'La contraseña debe tener entre 8 y 72 caracteres.'],
    ['sololetras', 'La contraseña debe incluir al menos una letra y un número.'],
    ['12345678', 'La contraseña debe incluir al menos una letra y un número.'],
  ])('rejects %s', (password, message) => {
    expect(validatePassword(password)).toBe(message);
  });

  it('accepts 8-72 chars with a letter and a digit', () => {
    expect(validatePassword('secreto123')).toBeNull();
  });
});

describe('normalizeColombianPhone', () => {
  it.each([
    ['3001234567', '+573001234567'],
    ['300 123 4567', '+573001234567'],
    ['+57 300 123 4567', '+573001234567'],
    ['573001234567', '+573001234567'],
  ])('normalizes %s to E.164', (input, expected) => {
    expect(normalizeColombianPhone(input)).toBe(expected);
  });

  it.each(['12345', '+1 202 555 0100', 'abc'])('rejects %s', (input) => {
    expect(normalizeColombianPhone(input)).toBeNull();
  });
});

describe('validateRegister', () => {
  it('accepts a valid form', () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it('requires the data consent (Ley 1581)', () => {
    expect(validateRegister({ ...valid, dataConsent: false })).toEqual({
      dataConsent: 'Debes aceptar el tratamiento de tus datos personales para continuar.',
    });
  });

  it('requires email, names and a valid password', () => {
    const errors = validateRegister({
      ...valid,
      email: 'no-es-correo',
      firstName: ' ',
      lastName: '',
      password: 'abc',
    });
    expect(Object.keys(errors).sort()).toEqual(['email', 'firstName', 'lastName', 'password']);
  });

  it('validates the optional WhatsApp phone only when present', () => {
    expect(validateRegister({ ...valid, phoneWhatsapp: '123' })).toEqual({
      phoneWhatsapp: 'Ingresa un celular colombiano válido, por ejemplo +57 300 123 4567.',
    });
  });

  it('requires a phone when the WhatsApp opt-in is checked', () => {
    expect(validateRegister({ ...valid, whatsappOptIn: true })).toEqual({
      phoneWhatsapp: 'Ingresa tu celular para recibir recordatorios por WhatsApp.',
    });
  });
});

describe('validateLogin', () => {
  it('requires email and password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Ingresa tu correo.',
      password: 'Ingresa tu contraseña.',
    });
  });
});

describe('validateProfileUpdate', () => {
  it('requires names and a valid optional phone', () => {
    expect(
      validateProfileUpdate({ firstName: '', lastName: 'P', phoneWhatsapp: '9', whatsappOptIn: false }),
    ).toEqual({
      firstName: 'Ingresa tu nombre.',
      phoneWhatsapp: 'Ingresa un celular colombiano válido, por ejemplo +57 300 123 4567.',
    });
  });
});
