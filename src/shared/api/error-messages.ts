import { ApiError, NetworkError } from './http-client';
import type { ApiErrorCode } from './types';

/** Single place mapping every contract error code to user-facing Spanish copy. */
export const ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  VALIDATION_ERROR: 'Revisa los datos ingresados e intenta de nuevo.',
  UNAUTHORIZED: 'Tu sesión expiró. Inicia sesión de nuevo.',
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos.',
  FORBIDDEN: 'No tienes permiso para realizar esta acción.',
  NOT_FOUND: 'No encontramos lo que buscas. Es posible que ya no esté disponible.',
  EMAIL_TAKEN: 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo.',
  SLOT_TAKEN:
    'Otra persona acaba de reservar este horario. Actualizamos los horarios disponibles: elige otro.',
  ALREADY_REVIEWED: 'Ya calificaste esta cita.',
  PROFILE_EXISTS: 'Ya creaste tu perfil profesional.',
  PROFILE_REQUIRED: 'Primero completa tu perfil profesional.',
  SLOT_UNAVAILABLE: 'Este horario ya no está disponible. Elige otro.',
  BOOKING_TRANSITION_INVALID: 'No es posible cambiar la cita a ese estado en este momento.',
  REVIEW_NOT_ALLOWED: 'Solo puedes calificar citas completadas.',
  CREDENTIAL_NOT_EDITABLE: 'Solo puedes eliminar documentos pendientes o rechazados.',
  FILE_INVALID: 'El archivo debe ser PDF, JPG o PNG y pesar máximo 5 MB.',
  RATE_LIMITED: 'Demasiados intentos. Espera un minuto e intenta de nuevo.',
  INTERNAL_ERROR: 'Tuvimos un problema en el servidor. Intenta de nuevo más tarde.',
};

export const GENERIC_ERROR_MESSAGE = 'Ocurrió un error inesperado. Intenta de nuevo.';
export const NETWORK_ERROR_MESSAGE =
  'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';

export function getErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) return NETWORK_ERROR_MESSAGE;
  if (error instanceof ApiError && error.code !== 'UNKNOWN') return ERROR_MESSAGES[error.code];
  return GENERIC_ERROR_MESSAGE;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  return error instanceof ApiError ? error.fieldErrors : {};
}

export function hasErrorCode(error: unknown, code: ApiErrorCode): boolean {
  return error instanceof ApiError && error.code === code;
}
