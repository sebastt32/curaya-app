import { ApiError, NetworkError } from './http-client';
import { ERROR_MESSAGES, getErrorMessage, getFieldErrors } from './error-messages';
import type { ApiErrorCode } from './types';

const ALL_CODES: ApiErrorCode[] = [
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'INVALID_CREDENTIALS',
  'FORBIDDEN',
  'NOT_FOUND',
  'EMAIL_TAKEN',
  'SLOT_TAKEN',
  'ALREADY_REVIEWED',
  'PROFILE_EXISTS',
  'PROFILE_REQUIRED',
  'SLOT_UNAVAILABLE',
  'BOOKING_TRANSITION_INVALID',
  'REVIEW_NOT_ALLOWED',
  'CREDENTIAL_NOT_EDITABLE',
  'FILE_INVALID',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
];

function apiError(code: string, status = 400, extra: object = {}) {
  return new ApiError(status, { statusCode: status, code, message: 'server', ...extra });
}

describe('getErrorMessage', () => {
  it.each(ALL_CODES)('has a Spanish message for %s', (code) => {
    expect(ERROR_MESSAGES[code]).toEqual(expect.any(String));
    expect(getErrorMessage(apiError(code))).toBe(ERROR_MESSAGES[code]);
  });

  it('explains SLOT_TAKEN clearly', () => {
    expect(getErrorMessage(apiError('SLOT_TAKEN', 409))).toMatch(/otra persona/i);
  });

  it('maps network failures to a connectivity message', () => {
    expect(getErrorMessage(new NetworkError(new Error('x')))).toMatch(/conexión/i);
  });

  it('uses a generic message for unknown errors', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('Ocurrió un error inesperado. Intenta de nuevo.');
    expect(getErrorMessage(new ApiError(502, null))).toBe(
      'Ocurrió un error inesperado. Intenta de nuevo.',
    );
  });
});

describe('getFieldErrors', () => {
  it('returns validation details per field', () => {
    const error = apiError('VALIDATION_ERROR', 400, {
      details: { fields: { email: 'Correo inválido' } },
    });
    expect(getFieldErrors(error)).toEqual({ email: 'Correo inválido' });
  });

  it('returns an empty object for other errors', () => {
    expect(getFieldErrors(new Error('x'))).toEqual({});
  });
});
