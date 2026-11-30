import {
  CREDENTIAL_STATUS,
  MAX_CREDENTIAL_FILE_BYTES,
  canDeleteCredential,
  checkCredentialFile,
  validateCredentialForm,
  validateProfessionalProfile,
  type CredentialForm,
} from './credential-rules';

describe('checkCredentialFile', () => {
  it.each([
    ['application/pdf', 'titulo.pdf'],
    ['image/jpeg', 'foto.jpg'],
    ['image/png', 'scan.png'],
  ])('accepts %s', (mimeType, name) => {
    expect(checkCredentialFile({ name, mimeType, size: 1024 })).toEqual({
      ok: true,
      mimeType,
    });
  });

  it('accepts exactly 5 MB', () => {
    expect(
      checkCredentialFile({ name: 'a.pdf', mimeType: 'application/pdf', size: MAX_CREDENTIAL_FILE_BYTES }),
    ).toMatchObject({ ok: true });
  });

  it('rejects files over 5 MB', () => {
    expect(
      checkCredentialFile({ name: 'a.pdf', mimeType: 'application/pdf', size: MAX_CREDENTIAL_FILE_BYTES + 1 }),
    ).toEqual({ ok: false, error: 'El archivo pesa más de 5 MB. Elige uno más liviano.' });
  });

  it('rejects other types', () => {
    expect(checkCredentialFile({ name: 'a.docx', mimeType: 'application/msword', size: 10 })).toEqual({
      ok: false,
      error: 'Solo se permiten archivos PDF, JPG o PNG.',
    });
  });

  it('infers the type from the extension when the picker gives no mime type', () => {
    expect(checkCredentialFile({ name: 'Diploma.JPEG', size: 10 })).toEqual({
      ok: true,
      mimeType: 'image/jpeg',
    });
    expect(checkCredentialFile({ name: 'notes.txt', size: 10 })).toMatchObject({ ok: false });
  });
});

describe('validateCredentialForm', () => {
  const valid: CredentialForm = {
    type: 'degree',
    title: 'Médico cirujano',
    institution: 'Universidad Nacional',
    issuedYear: '2015',
  };

  it('accepts valid metadata', () => {
    expect(validateCredentialForm(valid, 2026)).toEqual({});
  });

  it('requires every field and a sensible year', () => {
    expect(
      validateCredentialForm({ type: null, title: ' ', institution: '', issuedYear: '2030' }, 2026),
    ).toEqual({
      type: 'Elige el tipo de documento.',
      title: 'Ingresa el título del documento.',
      institution: 'Ingresa la institución que lo emitió.',
      issuedYear: 'Ingresa un año entre 1950 y 2026.',
    });
  });
});

describe('validateProfessionalProfile', () => {
  it('requires specialty, license and city and limits the bio', () => {
    expect(
      validateProfessionalProfile({ specialtyId: null, licenseNumber: '', city: ' ', bio: 'x'.repeat(1001) }),
    ).toEqual({
      specialtyId: 'Elige tu especialidad.',
      licenseNumber: 'Ingresa tu número de registro profesional (RETHUS o tarjeta profesional).',
      city: 'Ingresa la ciudad donde atiendes.',
      bio: 'La presentación puede tener máximo 1000 caracteres.',
    });
  });

  it('accepts a valid profile with an empty bio', () => {
    expect(
      validateProfessionalProfile({ specialtyId: 1, licenseNumber: 'RM-123', city: 'Bogotá', bio: '' }),
    ).toEqual({});
  });
});

describe('credential status', () => {
  it('labels each status in Spanish', () => {
    expect(CREDENTIAL_STATUS.pending).toEqual({ label: 'Pendiente', tone: 'warning' });
    expect(CREDENTIAL_STATUS.approved).toEqual({ label: 'Aprobado', tone: 'success' });
    expect(CREDENTIAL_STATUS.rejected).toEqual({ label: 'Rechazado', tone: 'danger' });
  });

  it('allows deleting only pending or rejected credentials', () => {
    expect(canDeleteCredential('pending')).toBe(true);
    expect(canDeleteCredential('rejected')).toBe(true);
    expect(canDeleteCredential('approved')).toBe(false);
  });
});
