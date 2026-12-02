import { useQuery } from "@tanstack/react-query";
import { homeQuery } from "../../catalog";
import { MovieGrid } from "../../components/movie/MovieCard";
import { RequestState } from "../../components/ui";

export default function Popular() {
  const feed = useQuery(homeQuery);
  if (!feed.data)
    return (
      <RequestState retry={feed.isError ? () => feed.refetch() : undefined} />
    );
  return <MovieGrid movies={feed.data.popular} title="Popüler filmler" />;
}
