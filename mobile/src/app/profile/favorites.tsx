import { router, Redirect } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { profileQuery } from "../../api/account";
import { MovieGrid } from "../../components/movie/MovieCard";
import { RequestState } from "../../components/ui";
export default function Favorites() {
  const profile = useQuery({ ...profileQuery, refetchOnMount: "always" });
  if (profile.isError || profile.isPending)
    return (
      <RequestState
        retry={profile.isError ? () => profile.refetch() : undefined}
      />
    );
  if (!profile.data) return <Redirect href="/profile" />;
  const movies = profile.data.favoriteMovies.flatMap((f) =>
    f.movie ? [f.movie] : [],
  );
  return (
    <MovieGrid
      title={movies.length + " / 4 favori"}
      movies={movies}
      refreshing={profile.isRefetching}
      onRefresh={() => profile.refetch()}
      onOpen={(id) =>
        router.push({ pathname: "/profile/movies/[id]", params: { id } })
      }
    />
  );
}
