import type { Role } from '@/shared/api/types';

export type TabName = 'index' | 'bookings' | 'agenda' | 'practice' | 'verifications' | 'profile';

/** Visible bottom tabs per role. Anonymous visitors see the client layout. */
export function tabsForRole(role: Role | null): TabName[] {
  switch (role) {
    case 'professional':
      return ['index', 'agenda', 'practice', 'profile'];
    case 'admin':
      return ['index', 'verifications', 'profile'];
    default:
      return ['index', 'bookings', 'profile'];
  }
}
