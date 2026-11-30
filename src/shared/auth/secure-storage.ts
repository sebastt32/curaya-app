import * as SecureStore from 'expo-secure-store';

import type { TokenStorage } from './session';

/** Tokens live in the OS keychain/keystore, never in plain AsyncStorage. */
export const secureStorage: TokenStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};
