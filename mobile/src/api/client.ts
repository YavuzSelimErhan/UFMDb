import i18n from "@/i18n";

export const apiOrigin = (
  process.env.EXPO_PUBLIC_API_ORIGIN ||
  "https://my-backend-api.azurewebsites.net"
).replace(/\/+$/, "");

export function imageUrl(path: string) {
  return path?.startsWith("/") ? apiOrigin + path : path;
}

export function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(apiOrigin + "/api/" + path, {
    ...init,
    headers: {
      "Accept-Language": i18n.language || "tr",
      "X-Client-Platform": "mobile",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
}
