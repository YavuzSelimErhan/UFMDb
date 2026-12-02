import { Redirect, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { profileQuery } from "../../api/account";
import { MovieGrid } from "../../components/movie/MovieCard";
import { RequestState } from "../../components/ui";
export default function Watchlist() {
  const profile = useQuery({ ...profileQuery, refetchOnMount: "always" });
  if (profile.isPending || profile.isError)
    return (
      <RequestState
        retry={profile.isError ? () => profile.refetch() : undefined}
      />
    );
  if (!profile.data) return <Redirect href="/profile" />;
  const movies = profile.data.watchlist;
  return (
    <MovieGrid
      movies={movies}
      title={movies.length + " film"}
      refreshing={profile.isRefetching}
      onRefresh={() => profile.refetch()}
      onOpen={(id) =>
        router.push({ pathname: "/profile/movies/[id]", params: { id } })
      }
    />
  );
}
