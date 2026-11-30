import type { CredentialStatus, CredentialType } from '@/shared/api/types';
import type { BadgeTone } from '@/shared/ui/badge';

export const MAX_CREDENTIAL_FILE_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};
const ALLOWED_MIME = new Set(Object.values(ALLOWED_TYPES));

export type PickedFile = { name: string; mimeType?: string | null; size?: number | null };
export type FileCheck = { ok: true; mimeType: string } | { ok: false; error: string };

/** Client-side pre-check; the server re-validates by magic bytes. */
export function checkCredentialFile(file: PickedFile): FileCheck {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mimeType = file.mimeType || ALLOWED_TYPES[extension];
  if (!mimeType || !ALLOWED_MIME.has(mimeType)) {
    return { ok: false, error: 'Solo se permiten archivos PDF, JPG o PNG.' };
  }
  if (file.size != null && file.size > MAX_CREDENTIAL_FILE_BYTES) {
    return { ok: false, error: 'El archivo pesa más de 5 MB. Elige uno más liviano.' };
  }
  return { ok: true, mimeType };
}

export type CredentialForm = {
  type: CredentialType | null;
  title: string;
  institution: string;
  issuedYear: string;
};

export function validateCredentialForm(
  form: CredentialForm,
  currentYear = new Date().getFullYear(),
): Partial<Record<keyof CredentialForm, string>> {
  const errors: Partial<Record<keyof CredentialForm, string>> = {};
  if (!form.type) errors.type = 'Elige el tipo de documento.';
  if (!form.title.trim()) errors.title = 'Ingresa el título del documento.';
  if (!form.institution.trim()) errors.institution = 'Ingresa la institución que lo emitió.';
  const year = Number(form.issuedYear);
  if (!/^\d{4}$/.test(form.issuedYear) || year < 1950 || year > currentYear) {
    errors.issuedYear = `Ingresa un año entre 1950 y ${currentYear}.`;
  }
  return errors;
}

export type ProfessionalProfileForm = {
  specialtyId: number | null;
  licenseNumber: string;
  city: string;
  bio: string;
};

export const BIO_MAX = 1000;

export function validateProfessionalProfile(
  form: ProfessionalProfileForm,
): Partial<Record<keyof ProfessionalProfileForm, string>> {
  const errors: Partial<Record<keyof ProfessionalProfileForm, string>> = {};
  if (form.specialtyId == null) errors.specialtyId = 'Elige tu especialidad.';
  if (!form.licenseNumber.trim()) {
    errors.licenseNumber =
      'Ingresa tu número de registro profesional (RETHUS o tarjeta profesional).';
  }
  if (!form.city.trim()) errors.city = 'Ingresa la ciudad donde atiendes.';
  if (form.bio.length > BIO_MAX) {
    errors.bio = `La presentación puede tener máximo ${BIO_MAX} caracteres.`;
  }
  return errors;
}

export const CREDENTIAL_STATUS: Record<CredentialStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pendiente', tone: 'warning' },
  approved: { label: 'Aprobado', tone: 'success' },
  rejected: { label: 'Rechazado', tone: 'danger' },
};

export const CREDENTIAL_TYPE_LABELS: Record<CredentialType, string> = {
  degree: 'Título profesional',
  specialization: 'Especialización',
  certificate: 'Certificado o curso',
  license: 'Tarjeta o registro profesional',
};

export function canDeleteCredential(status: CredentialStatus): boolean {
  return status === 'pending' || status === 'rejected';
}
