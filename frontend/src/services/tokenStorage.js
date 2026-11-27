import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'sms.auth.token';
const USER_KEY = 'sms.auth.user';
const THEME_KEY = 'sms.theme.mode';
const isWeb = Platform.OS === 'web';

// expo-secure-store has no web implementation (its web module is an empty
// object), so the browser build falls back to localStorage. Native builds
// continue to use the encrypted SecureStore.
function getWebStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function readItem(key) {
  if (isWeb) {
    try {
      return getWebStorage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  return SecureStore.getItemAsync(key);
}

async function writeItem(key, value) {
  if (isWeb) {
    try {
      getWebStorage()?.setItem(key, value);
    } catch {
      // Storage can be unavailable (for example, private browsing). Keep the
      // in-memory session working instead of failing the login request.
    }
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function removeItem(key) {
  if (isWeb) {
    try {
      getWebStorage()?.removeItem(key);
    } catch {
      // Ignore storage cleanup failures on web.
    }
    return;
  }

  await SecureStore.deleteItemAsync(key);
}

function parseUser(value) {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function getStoredSession() {
  const [token, serializedUser] = await Promise.all([
    readItem(TOKEN_KEY),
    readItem(USER_KEY),
  ]);

  if (!token || !serializedUser) {
    return null;
  }

  return {
    token,
    user: parseUser(serializedUser),
  };
}

export async function storeSession({ token, user }) {
  await Promise.all([
    writeItem(TOKEN_KEY, token),
    writeItem(USER_KEY, JSON.stringify(user)),
  ]);
}

export async function clearStoredSession() {
  await Promise.all([
    removeItem(TOKEN_KEY),
    removeItem(USER_KEY),
  ]);
}

export async function getStoredTheme() {
  return readItem(THEME_KEY);
}

export async function storeTheme(mode) {
  return writeItem(THEME_KEY, mode);
}
