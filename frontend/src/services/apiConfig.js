import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_API_PORT = 5000;
const ANDROID_EMULATOR_FALLBACK = `http://10.0.2.2:${DEFAULT_API_PORT}/api/v1`;
const LOCALHOST_FALLBACK = `http://localhost:${DEFAULT_API_PORT}/api/v1`;
const WEB_FALLBACK = LOCALHOST_FALLBACK;
const PLATFORM_FALLBACK = Platform.OS === 'web'
  ? WEB_FALLBACK
  : Platform.OS === 'ios'
    ? LOCALHOST_FALLBACK
    : ANDROID_EMULATOR_FALLBACK;

function trimTrailingSlashes(value) {
  return value.replace(/\/+$/, '');
}

function resolveDevelopmentHost() {
  if (Platform.OS === 'web') {
    return null;
  }

  const hostUri = Constants.expoConfig?.hostUri;

  if (typeof hostUri !== 'string' || hostUri.length === 0) {
    return null;
  }

  const normalized = hostUri
    .replace(/^[a-z]+:\/\//i, '')
    .split('/')[0];
  const host = normalized.replace(/:\d+$/, '');

  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
    return null;
  }

  return `http://${host}:${DEFAULT_API_PORT}/api/v1`;
}

const configuredUrl = typeof process.env.EXPO_PUBLIC_API_URL === 'string'
  ? process.env.EXPO_PUBLIC_API_URL.trim()
  : '';

export const API_BASE_URL = trimTrailingSlashes(
  configuredUrl || resolveDevelopmentHost() || PLATFORM_FALLBACK,
);

export const API_HOST = API_BASE_URL.replace(/^https?:\/\//, '').split('/')[0];
