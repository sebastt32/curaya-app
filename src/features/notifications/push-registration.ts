import type { Href } from 'expo-router';

type PermissionStatus = 'granted' | 'denied' | 'undetermined';

/** Platform capabilities injected so the flow is testable without native modules. */
export interface PushDeps {
  isDevice: boolean;
  isAndroid: boolean;
  getPermission: () => Promise<{ status: PermissionStatus; canAskAgain: boolean }>;
  /** In-app explanation shown before the system prompt; resolves true to continue. */
  askUser: () => Promise<boolean>;
  requestPermission: () => Promise<PermissionStatus>;
  ensureAndroidChannel: () => Promise<void>;
  projectId: string | undefined;
  getToken: (projectId: string) => Promise<string>;
  saveToken: (token: string) => Promise<void>;
}

export type PushResult =
  | { status: 'registered'; token: string }
  | {
      status: 'skipped';
      reason: 'not-device' | 'declined' | 'denied' | 'no-project-id' | 'error';
    };

/** Asks for push permission politely and sends the Expo token to the backend. */
export async function registerForPush(deps: PushDeps): Promise<PushResult> {
  if (!deps.isDevice) return { status: 'skipped', reason: 'not-device' };
  try {
    // Android 13+ only shows the permission prompt once a channel exists.
    if (deps.isAndroid) await deps.ensureAndroidChannel();

    const current = await deps.getPermission();
    let status = current.status;
    if (status !== 'granted') {
      if (!current.canAskAgain) return { status: 'skipped', reason: 'denied' };
      if (!(await deps.askUser())) return { status: 'skipped', reason: 'declined' };
      status = await deps.requestPermission();
    }
    if (status !== 'granted') return { status: 'skipped', reason: 'denied' };

    if (!deps.projectId) return { status: 'skipped', reason: 'no-project-id' };
    const token = await deps.getToken(deps.projectId);
    await deps.saveToken(token);
    return { status: 'registered', token };
  } catch {
    return { status: 'skipped', reason: 'error' };
  }
}

/**
 * Maps a notification `data` payload to an in-app route. The contract does not fix the
 * payload shape, so this accepts `bookingId`, `credentialId` or an in-app `url`.
 */
export function routeForNotification(data: Record<string, unknown> | undefined): Href | null {
  if (!data) return null;
  if (typeof data.bookingId === 'string' && data.bookingId) {
    return { pathname: '/booking/[id]', params: { id: data.bookingId } };
  }
  if (typeof data.credentialId === 'string' && data.credentialId) {
    return '/manage/credentials';
  }
  if (typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//')) {
    return data.url as Href;
  }
  return null;
}
