import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { AuthProvider, useAuth } from '@/features/auth/auth-provider';
import {
  useNotificationObserver,
  usePushRegistration,
} from '@/features/notifications/use-push-notifications';
import { createQueryClient } from '@/shared/query/query-client';

function RootStack() {
  const { status, user } = useAuth();
  usePushRegistration();
  useNotificationObserver();
  const signedIn = status === 'authenticated';

  return (
    <Stack screenOptions={{ headerTitle: '', headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="profile-edit" />
        <Stack.Screen name="booking/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && user?.role === 'client'}>
        <Stack.Screen name="book/[serviceId]" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && user?.role === 'professional'}>
        <Stack.Screen name="manage/profile" />
        <Stack.Screen name="manage/credentials" />
        <Stack.Screen name="manage/credential-new" />
        <Stack.Screen name="manage/services" />
        <Stack.Screen name="manage/service-form" />
        <Stack.Screen name="manage/availability" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && user?.role === 'admin'}>
        <Stack.Screen name="admin/credential/[id]" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [queryClient] = useState(createQueryClient);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootStack />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
