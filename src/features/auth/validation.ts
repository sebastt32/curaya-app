import type { Role } from '@/shared/api/types';

export type FormErrors<T> = Partial<Record<keyof T, string>>;

export type RegisterForm = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Exclude<Role, 'admin'>;
  phoneWhatsapp: string;
  whatsappOptIn: boolean;
  dataConsent: boolean;
};

export type LoginForm = { email: string; password: string };

export type ProfileForm = {
  firstName: string;
  lastName: string;
  phoneWhatsapp: string;
  whatsappOptIn: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_INVALID = 'Ingresa un celular colombiano válido, por ejemplo +57 300 123 4567.';
const PHONE_REQUIRED = 'Ingresa tu celular para recibir recordatorios por WhatsApp.';

export function validatePassword(password: string): string | null {
  if (password.length < 8 || password.length > 72) {
    return 'La contraseña debe tener entre 8 y 72 caracteres.';
  }
  if (!/[A-Za-zÀ-ÿ]/.test(password) || !/\d/.test(password)) {
    return 'La contraseña debe incluir al menos una letra y un número.';
  }
  return null;
}

/** Normalizes a Colombian mobile number to E.164 (+57 + 10 digits starting with 3). */
export function normalizeColombianPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, '');
  const national = digits.length === 12 && digits.startsWith('57') ? digits.slice(2) : digits;
  if (!/^3\d{9}$/.test(national)) return null;
  if (input.trim().startsWith('+') && !input.trim().startsWith('+57')) return null;
  return `+57${national}`;
}

function validatePhone(phone: string, optIn: boolean): string | null {
  if (!phone.trim()) return optIn ? PHONE_REQUIRED : null;
  return normalizeColombianPhone(phone) ? null : PHONE_INVALID;
}

export function validateRegister(form: RegisterForm): FormErrors<RegisterForm> {
  const errors: FormErrors<RegisterForm> = {};
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Ingresa un correo válido.';
  const password = validatePassword(form.password);
  if (password) errors.password = password;
  if (!form.firstName.trim()) errors.firstName = 'Ingresa tu nombre.';
  if (!form.lastName.trim()) errors.lastName = 'Ingresa tu apellido.';
  const phone = validatePhone(form.phoneWhatsapp, form.whatsappOptIn);
  if (phone) errors.phoneWhatsapp = phone;
  if (form.dataConsent !== true) {
    errors.dataConsent = 'Debes aceptar el tratamiento de tus datos personales para continuar.';
  }
  return errors;
}

export function validateLogin(form: LoginForm): FormErrors<LoginForm> {
  const errors: FormErrors<LoginForm> = {};
  if (!form.email.trim()) errors.email = 'Ingresa tu correo.';
  if (!form.password) errors.password = 'Ingresa tu contraseña.';
  return errors;
}

export function validateProfileUpdate(form: ProfileForm): FormErrors<ProfileForm> {
  const errors: FormErrors<ProfileForm> = {};
  if (!form.firstName.trim()) errors.firstName = 'Ingresa tu nombre.';
  if (!form.lastName.trim()) errors.lastName = 'Ingresa tu apellido.';
  const phone = validatePhone(form.phoneWhatsapp, form.whatsappOptIn);
  if (phone) errors.phoneWhatsapp = phone;
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}
