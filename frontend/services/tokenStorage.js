import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'sms.auth.token';
const USER_KEY = 'sms.auth.user';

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
    SecureStore.getItemAsync(TOKEN_KEY),
    SecureStore.getItemAsync(USER_KEY),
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
    SecureStore.setItemAsync(TOKEN_KEY, token),
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
  ]);
}

export async function clearStoredSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}
