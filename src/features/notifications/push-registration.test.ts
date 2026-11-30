import { registerForPush, routeForNotification, type PushDeps } from './push-registration';

function deps(overrides: Partial<PushDeps> = {}): PushDeps {
  return {
    isDevice: true,
    isAndroid: false,
    getPermission: jest.fn(async () => ({ status: 'undetermined' as const, canAskAgain: true })),
    askUser: jest.fn(async () => true),
    requestPermission: jest.fn(async () => 'granted' as const),
    ensureAndroidChannel: jest.fn(async () => undefined),
    projectId: 'project-1',
    getToken: jest.fn(async () => 'ExponentPushToken[abc]'),
    saveToken: jest.fn(async () => undefined),
    ...overrides,
  };
}

describe('registerForPush', () => {
  it('skips on simulators without asking for permission', async () => {
    const d = deps({ isDevice: false });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'not-device' });
    expect(d.requestPermission).not.toHaveBeenCalled();
  });

  it('explains first and respects a "not now"', async () => {
    const d = deps({ askUser: jest.fn(async () => false) });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'declined' });
    expect(d.requestPermission).not.toHaveBeenCalled();
  });

  it('skips gracefully when the system permission is denied', async () => {
    const d = deps({ requestPermission: jest.fn(async () => 'denied' as const) });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'denied' });
    expect(d.saveToken).not.toHaveBeenCalled();
  });

  it('does not nag when the permission was already denied', async () => {
    const d = deps({
      getPermission: jest.fn(async () => ({ status: 'denied' as const, canAskAgain: false })),
    });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'denied' });
    expect(d.askUser).not.toHaveBeenCalled();
  });

  it('registers the Expo token with PUT /me/push-token', async () => {
    const d = deps({ isAndroid: true });
    await expect(registerForPush(d)).resolves.toEqual({
      status: 'registered',
      token: 'ExponentPushToken[abc]',
    });
    expect(d.ensureAndroidChannel).toHaveBeenCalled();
    expect(d.saveToken).toHaveBeenCalledWith('ExponentPushToken[abc]');
  });

  it('skips the prompt when permission was already granted', async () => {
    const d = deps({
      getPermission: jest.fn(async () => ({ status: 'granted' as const, canAskAgain: true })),
    });
    await expect(registerForPush(d)).resolves.toMatchObject({ status: 'registered' });
    expect(d.askUser).not.toHaveBeenCalled();
  });

  it('skips without an EAS project id', async () => {
    const d = deps({ projectId: undefined });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'no-project-id' });
    expect(d.getToken).not.toHaveBeenCalled();
  });

  it('reports token errors instead of throwing', async () => {
    const d = deps({ getToken: jest.fn().mockRejectedValue(new Error('offline')) });
    await expect(registerForPush(d)).resolves.toEqual({ status: 'skipped', reason: 'error' });
  });
});

describe('routeForNotification', () => {
  it('opens the booking for booking notifications', () => {
    expect(routeForNotification({ type: 'booking_created', bookingId: 'b1' })).toEqual({
      pathname: '/booking/[id]',
      params: { id: 'b1' },
    });
  });

  it('opens the credentials screen for credential notifications', () => {
    expect(routeForNotification({ type: 'credential_reviewed', credentialId: 'c1' })).toBe(
      '/manage/credentials',
    );
  });

  it('accepts an explicit in-app url', () => {
    expect(routeForNotification({ url: '/booking/b2' })).toBe('/booking/b2');
  });

  it('ignores unknown or external payloads', () => {
    expect(routeForNotification({ url: 'https://evil.example' })).toBeNull();
    expect(routeForNotification({})).toBeNull();
    expect(routeForNotification(undefined)).toBeNull();
  });
});
