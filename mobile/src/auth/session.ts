import * as SecureStore from "expo-secure-store";
import { useSyncExternalStore } from "react";
import { apiFetch } from "@/api/client";
import { apiErrorFrom } from "@/api/apiError";

const KEY = "ufmdb_refresh";

export type User = {
  userId: string;
  userName: string;
  email: string;
  role: string;
};
type State = {
  status: "loading" | "signedOut" | "signedIn";
  user: User | null;
};
type AuthResponse = User & { accessToken: string; refreshToken: string };

let state: State = { status: "loading", user: null };
let accessToken: string | null = null;
let pending: Promise<string | null> | undefined;
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useSession = () => useSyncExternalStore(subscribe, () => state);

async function accept(data: AuthResponse) {
  if (!data.accessToken || !data.refreshToken)
    throw new Error("Invalid auth response");
  accessToken = data.accessToken;
  await SecureStore.setItemAsync(KEY, data.refreshToken);
  const { userId, userName, email, role } = data;
  setState({ status: "signedIn", user: { userId, userName, email, role } });
  return data.accessToken;
}

async function clear() {
  accessToken = null;
  await SecureStore.deleteItemAsync(KEY);
  setState({ status: "signedOut", user: null });
}

// Refresh token rotasyonlu: aynı anda yalnızca tek istek atılmalı.
export function refresh(): Promise<string | null> {
  pending ??= (async () => {
    const stored = await SecureStore.getItemAsync(KEY);
    if (!stored) {
      setState({ status: "signedOut", user: null });
      return null;
    }
    const res = await apiFetch("auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken: stored }),
    });
    if (res.status === 401) {
      await clear();
      return null;
    }
    if (!res.ok) throw await apiErrorFrom(res); // ağ/sunucu hatası: oturumu silme
    return accept(await res.json());
  })().finally(() => {
    pending = undefined;
  });
  return pending;
}

export async function getAccessToken() {
  return accessToken ?? (await refresh());
}

export async function bootstrap() {
  try {
    await refresh();
  } catch {
    setState({ status: "signedOut", user: null });
  }
}

export async function signIn(email: string, password: string) {
  const res = await apiFetch("auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });
  if (!res.ok) throw await apiErrorFrom(res);
  await accept(await res.json());
}

export async function signUp(
  userName: string,
  email: string,
  password: string,
) {
  const res = await apiFetch("auth/register", {
    method: "POST",
    body: JSON.stringify({
      userName: userName.trim(),
      email: email.trim(),
      password,
    }),
  });
  if (!res.ok) throw await apiErrorFrom(res);
  await accept(await res.json());
}

export async function requestPasswordReset(email: string) {
  const res = await apiFetch("auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email: email.trim() }),
  });
  if (!res.ok) throw await apiErrorFrom(res);
}

export async function signOut() {
  const stored = await SecureStore.getItemAsync(KEY);
  if (stored) {
    await apiFetch("auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: stored }),
    }).catch(() => {});
  }
  await clear();
}
