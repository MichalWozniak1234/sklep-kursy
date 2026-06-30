import Constants from 'expo-constants';

type MobileEnv = {
  apiUrl: string;
  webUrl: string;
  authRedirectUri: string;
};

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

function readRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getExpoHostName() {
  const hostUri = Constants.expoConfig?.hostUri;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(':')[0] || null;
}

function normalizeLocalhostForExpoGo(value: string) {
  const expoHostName = getExpoHostName();

  if (!expoHostName) {
    return value;
  }

  try {
    const url = new URL(value);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      url.hostname = expoHostName;
      return trimTrailingSlash(url.toString());
    }
  } catch {
    return value;
  }

  return value;
}

export const env: MobileEnv = {
  apiUrl: normalizeLocalhostForExpoGo(trimTrailingSlash(readRequiredEnv('EXPO_PUBLIC_API_URL'))),
  webUrl: normalizeLocalhostForExpoGo(trimTrailingSlash(readRequiredEnv('EXPO_PUBLIC_WEB_URL'))),
  authRedirectUri: readRequiredEnv('EXPO_PUBLIC_AUTH_REDIRECT_URI'),
};
