import { tabsForRole } from './tabs-for-role';

describe('tabsForRole', () => {
  it('shows client tabs to anonymous visitors', () => {
    expect(tabsForRole(null)).toEqual(['index', 'bookings', 'profile']);
  });

  it('shows client tabs', () => {
    expect(tabsForRole('client')).toEqual(['index', 'bookings', 'profile']);
  });

  it('shows professional tabs', () => {
    expect(tabsForRole('professional')).toEqual(['index', 'agenda', 'practice', 'profile']);
  });

  it('shows admin tabs', () => {
    expect(tabsForRole('admin')).toEqual(['index', 'verifications', 'profile']);
  });
});
