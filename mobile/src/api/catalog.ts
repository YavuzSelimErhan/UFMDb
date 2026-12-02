import { useInfiniteQuery } from "@tanstack/react-query";
import { apiOrigin } from "./api/apiOrigin";

export type Movie = {
  id: string;
  title: string;
  posterUrl: string;
  releaseYear: number;
};

export type PersonCredit = {
  personId: string;
  fullName: string;
  photoUrl: string;
};
export type MovieDetail = Movie & {
  originalTitle: string;
  backdropUrl: string;
  directors: PersonCredit[];
  cast: (PersonCredit & { characterName: string; order: number })[];
  crew?: (PersonCredit & { job: string })[] | null;
  releaseDate: string;
  country: string;
  averageRating: number;
  ratingCount: number;

  overview: string;
  runtimeMinutes: number;
  genres: string[];
};

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(apiOrigin + "/api/" + path, {
    signal,
    headers: { "Accept-Language": "tr" },
  });
  if (!response.ok) throw new Error("Filmler yüklenemedi.");
  return response.json();
}

type HomeFeed = {
  featured: (Movie & { backdropUrl: string })[];
  popular: Movie[];
};
export type Collection = {
  id: string;
  title: string;
  titleTr: string;
  coverImageUrl: string;
  coverPosters: string[];
  movieCount: number;
};

export const homeQuery = {
  queryKey: ["home-feed"],
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    get<HomeFeed>("movies/home-feed", signal),
};

export function useCollections() {
  return useInfiniteQuery({
    queryKey: ["official-collections", "pages"],
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) =>
      get<{
        items: Collection[];
        page: number;
        pageSize: number;
        totalCount: number;
      }>(
        `lists?scope=Official&sort=Default&page=${pageParam}&pageSize=12`,
        signal,
      ),
    getNextPageParam: (page) =>
      page.items.length && page.page * page.pageSize < page.totalCount
        ? page.page + 1
        : undefined,
  });
}

export function collectionDetail(id: string, signal: AbortSignal) {
  return get<{ title: string; titleTr: string; items: { movie: Movie }[] }>(
    "lists/" + encodeURIComponent(id),
    signal,
  );
}

export function imageUrl(path: string) {
  return path?.startsWith("/") ? apiOrigin + path : path;
}

export function movieDetail(id: string, signal: AbortSignal) {
  return get<MovieDetail>("movies/" + encodeURIComponent(id), signal);
}

export type Period = { kind: "decade" | "year"; value: number };
export type SearchFilters = { genre?: string; period?: Period };

export function getGenres(signal: AbortSignal) {
  return get<{ id: string; name: string; nameTr: string }[]>("genres", signal);
}

export function searchMovies(
  title: string,
  filters: SearchFilters,
  page: number,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (title) params.set("title", title);
  if (filters.genre) params.set("genre", filters.genre);
  const period = filters.period;
  if (period?.kind === "year") params.set("year", String(period.value));
  if (period?.kind === "decade") {
    params.set("yearFrom", String(period.value));
    params.set("yearTo", String(period.value + 9));
  }
  return get<{ items: Movie[]; totalPages: number }>(
    "movies?" + params.toString(),
    signal,
  );
}

export type Review = {
  id: string;
  userName: string;
  content: string;
  containsSpoiler: boolean;
  createdAtUtc: string;
};
export function movieReviews(id: string, page: number, signal: AbortSignal) {
  return get<{ items: Review[]; totalPages: number; totalCount: number }>(
    "movies/" +
      encodeURIComponent(id) +
      "/reviews?page=" +
      page +
      "&pageSize=5&sortBy=newest",
    signal,
  );
}
