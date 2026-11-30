/**
 * Shared shapes of the CuraYa API contract v1 (docs/api-contract.md).
 * Keep this file a literal mirror of the contract.
 */

export type Role = 'client' | 'professional' | 'admin';

export type User = {
  id: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
  phoneWhatsapp: string | null;
  whatsappOptIn: boolean;
  /** Set when role=professional and the profile exists. */
  professionalId: string | null;
};

export type AuthResponse = { accessToken: string; refreshToken: string; user: User };

export type Specialty = { id: number; name: string };
export type Category = { id: number; name: string; slug: string };
/** `average` is rounded to 1 decimal. */
export type Rating = { average: number | null; count: number };

export type CredentialType = 'degree' | 'specialization' | 'certificate' | 'license';
export type CredentialStatus = 'pending' | 'approved' | 'rejected';

export type Credential = {
  id: string;
  type: CredentialType;
  title: string;
  institution: string;
  issuedYear: number;
  status: CredentialStatus;
  rejectionReason: string | null;
  createdAt: string;
};

export type PublicCredential = Pick<
  Credential,
  'id' | 'type' | 'title' | 'institution' | 'issuedYear'
>;

export type Modality = 'in_person' | 'home_visit' | 'telehealth';

export type Service = {
  id: string;
  categoryId: number;
  title: string;
  description: string;
  priceCop: number;
  durationMin: number;
  modality: Modality;
  isActive: boolean;
};

export type ProfessionalSummary = {
  id: string;
  firstName: string;
  lastName: string;
  city: string;
  specialty: Specialty;
  isVerified: boolean;
  photoUrl: string | null;
  rating: Rating;
};

export type ServiceListItem = Omit<Service, 'categoryId'> & {
  category: Category;
  professional: ProfessionalSummary;
};

export type BookingStatus = 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export type Booking = {
  id: string;
  startAt: string;
  endAt: string;
  status: BookingStatus;
  address: string | null;
  notes: string | null;
  service: { id: string; title: string; modality: Modality; priceCop: number };
  professional: { id: string; firstName: string; lastName: string };
  client: { id: string; firstName: string; lastName: string; phoneWhatsapp: string | null };
  hasReview: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  clientFirstName: string;
  createdAt: string;
};

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number };

export type ProfessionalProfile = {
  id: string;
  specialty: Specialty;
  licenseNumber: string;
  city: string;
  bio: string | null;
  photoUrl: string | null;
  isVerified: boolean;
};

/** Weekday 1 = Monday … 7 = Sunday; times are `HH:mm` in Bogota local time. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type AvailabilityBlock = { weekday: Weekday; startTime: string; endTime: string };

export type AdminCredential = Credential & {
  professional: {
    id: string;
    firstName: string;
    lastName: string;
    licenseNumber: string;
    specialty: Specialty;
  };
};

export type SignedFileUrl = { url: string; expiresAt: string };

export type ServiceDetail = ServiceListItem & { description: string };

export type PublicProfessional = ProfessionalSummary & {
  bio: string | null;
  licenseNumber: string;
  credentials: PublicCredential[];
  services: Service[];
};

export type Slot = { startAt: string; endAt: string };

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'EMAIL_TAKEN'
  | 'SLOT_TAKEN'
  | 'ALREADY_REVIEWED'
  | 'PROFILE_EXISTS'
  | 'PROFILE_REQUIRED'
  | 'SLOT_UNAVAILABLE'
  | 'BOOKING_TRANSITION_INVALID'
  | 'REVIEW_NOT_ALLOWED'
  | 'CREDENTIAL_NOT_EDITABLE'
  | 'FILE_INVALID'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export type ApiErrorBody = {
  statusCode: number;
  code: ApiErrorCode;
  message: string;
  details?: { fields?: Record<string, string> } & Record<string, unknown>;
};
