import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Alert, Platform } from 'react-native';

import { authApi } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';

import { registerForPush, routeForNotification, type PushDeps } from './push-registration';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function askUser(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      '¿Activar notificaciones?',
      'Te avisaremos cuando confirmen o cambien tus citas y cuando revisemos tus documentos.',
      [
        { text: 'Ahora no', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Activar', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

const nativeDeps: PushDeps = {
  isDevice: Device.isDevice,
  isAndroid: Platform.OS === 'android',
  getPermission: async () => {
    const { status, canAskAgain } = await Notifications.getPermissionsAsync();
    return { status, canAskAgain };
  },
  askUser,
  requestPermission: async () => (await Notifications.requestPermissionsAsync()).status,
  ensureAndroidChannel: async () => {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Citas y verificaciones',
      importance: AndroidImportance.HIGH,
    });
  },
  projectId: Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId,
  getToken: async (projectId) =>
    (await Notifications.getExpoPushTokenAsync({ projectId })).data,
  saveToken: (token) => authApi.savePushToken(token),
};

/** Registers for push once per signed-in user and app session. */
export function usePushRegistration() {
  const { status, user } = useAuth();
  const registeredFor = useRef<string | null>(null);

  useEffect(() => {
    if (status !== 'authenticated' || !user || registeredFor.current === user.id) return;
    registeredFor.current = user.id;
    void registerForPush(nativeDeps);
  }, [status, user]);
}

/** Opens the related screen when the user taps a notification. */
export function useNotificationObserver() {
  useEffect(() => {
    function open(response: Notifications.NotificationResponse | null) {
      const route = routeForNotification(response?.notification.request.content.data);
      if (!route) return;
      router.push(route);
      Notifications.clearLastNotificationResponse();
    }

    open(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, []);
}
