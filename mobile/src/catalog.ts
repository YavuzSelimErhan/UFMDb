const apiOrigin = (
  process.env.EXPO_PUBLIC_API_ORIGIN ||
  "https://my-backend-api.azurewebsites.net"
).replace(/\/+$/, "");

export type Movie = {
  id: string;
  title: string;
  posterUrl: string;
  releaseYear: number;
};

type MovieDetail = Movie & {
  overview: string;
  runtimeMinutes: number;
  genres: string[];
};

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(apiOrigin + "/api/movies/" + path, {
    signal,
    headers: { "Accept-Language": "tr" },
  });
  if (!response.ok) throw new Error("Filmler yüklenemedi.");
  return response.json();
}

export async function popularMovies(signal: AbortSignal) {
  const feed = await get<{ popular: Movie[] }>("home-feed", signal);
  return feed.popular;
}

export function movieDetail(id: string, signal: AbortSignal) {
  return get<MovieDetail>(encodeURIComponent(id), signal);
}
