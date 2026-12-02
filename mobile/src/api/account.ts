import { apiFetch } from "@/api/client";
import { getAccessToken, refresh } from "@/auth/session";

import type { Movie } from "./catalog";

export type Profile = {
  userId: string;
  userName: string;
  fullName: string | null;
  avatarUrl: string | null;
  biography: string | null;
  totalWatchedCount: number;
  ratingsCount: number;
  followerCount: number;
  recentlyWatched: { movie: Movie; userRating: number | null }[];
  reviews: { movieId: string; content: string; containsSpoiler: boolean }[];
  watchlist: Movie[];
  favoriteMovies: { slot: number; movie: Movie | null }[];
};

async function authorized(
  path: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: string,
) {
  const token = await getAccessToken();
  if (!token) return null;
  const send = (value: string) =>
    apiFetch(path, {
      method,
      body,
      headers: { Authorization: "Bearer " + value },
    });
  let response = await send(token);
  if (response.status === 401) {
    const renewed = await refresh();
    if (!renewed) return null;
    response = await send(renewed);
  }
  if (response.status === 409 && path.endsWith("/watched"))
    throw new Error("Bu filme puan verdiğin için önce puanını kaldırmalısın.");
  if (!response.ok) throw new Error("Hesap işlemi tamamlanamadı.");
  return response;
}

export async function loadProfile(): Promise<Profile | null> {
  const response = await authorized("profile", "GET");
  return response ? response.json() : null;
}

export async function setWatchlist(
  movieId: string,
  desired: boolean,
  userId: string,
) {
  // Web can change the same list while the mobile detail screen is open.
  const profile = await loadProfile();
  if (!profile || profile.userId !== userId) throw new Error("Oturum değişti.");
  if (profile.watchlist.some((movie) => movie.id === movieId) === desired)
    return desired;
  const response = await authorized(
    "movies/" + encodeURIComponent(movieId) + "/watchlist",
    "POST",
  );
  if (!response) throw new Error("Oturum sona erdi.");
  const included = await response.json();
  if (typeof included !== "boolean") throw new Error("Liste durumu alınamadı.");
  return included;
}

export const profileQuery = {
  queryKey: ["my-profile"] as const,
  queryFn: loadProfile,
  staleTime: 30_000,
  retry: false,
};

async function archiveRequest(
  path: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: string,
) {
  const result = await authorized(path, method, body);
  if (!result) throw new Error("Oturum sona erdi.");
  return result;
}
export async function watchedPage(page: number): Promise<{
  items: { movie: Movie }[];
  totalPages: number;
  totalCount: number;
}> {
  return (
    await archiveRequest(
      "profile/watched-films?page=" + page + "&pageSize=30",
      "GET",
    )
  ).json();
}
export async function watchedStatus(id: string): Promise<boolean> {
  const data = await (
    await archiveRequest("movies/" + encodeURIComponent(id), "GET")
  ).json();
  if (typeof data.isWatchedByCurrentUser !== "boolean")
    throw new Error("İzlenme durumu alınamadı.");
  return data.isWatchedByCurrentUser;
}
export type ArchiveChange =
  | { kind: "watched"; desired: boolean }
  | {
      kind: "favorite";
      slot: number;
      previous: string | null;
      remove: boolean;
    };
export async function changeArchive(
  id: string,
  userId: string,
  change: ArchiveChange,
) {
  const profile = await loadProfile();
  if (profile?.userId !== userId || !profile)
    throw new Error("Oturum değişti.");
  if (change.kind === "watched") {
    if ((await watchedStatus(id)) !== change.desired)
      await archiveRequest(
        "movies/" + encodeURIComponent(id) + "/watched",
        "POST",
      );
    return;
  }
  const entry = profile.favoriteMovies.find((e) => e.slot === change.slot);
  if (!entry || (entry.movie?.id ?? null) !== change.previous)
    throw new Error("Favori sırası değişti. Seçimini yeniden yap.");
  if (!change.remove && profile.favoriteMovies.some((e) => e.movie?.id === id))
    return;
  const path = "profile/favorites/" + change.slot;
  if (change.remove) await archiveRequest(path, "DELETE");
  else await archiveRequest(path, "PUT", JSON.stringify(id));
}

export async function saveMovieReview(
  id: string,
  userId: string,
  content: string,
  containsSpoiler: boolean,
) {
  const profile = await loadProfile();
  if (profile?.userId !== userId)
    throw new Error("Oturum değişti. Profilini kontrol et.");
  await archiveRequest(
    "movies/" + encodeURIComponent(id) + "/reviews",
    "POST",
    JSON.stringify({ content, containsSpoiler }),
  );
}
