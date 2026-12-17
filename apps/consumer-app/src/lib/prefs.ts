import * as SecureStore from "expo-secure-store";

/**
 * Small device-local flags (seen onboarding, dismissed the location ask,
 * recent searches). Storage can fail — a locked keychain, a full disk — so
 * every read falls back to "unset" and every write is best effort.
 */
const PREFIX = "woja.";

export async function getPref(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(PREFIX + key);
  } catch {
    return null;
  }
}

export async function setPref(key: string, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(PREFIX + key, value);
  } catch {
    // best effort
  }
}

export async function getJSONPref<T>(key: string, fallback: T): Promise<T> {
  const raw = await getPref(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setJSONPref(key: string, value: unknown): Promise<void> {
  return setPref(key, JSON.stringify(value));
}
