import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { collectionDetail } from "../../../catalog";
import { MovieGrid } from "../../../components/movie/MovieCard";
import { RequestState } from "../../../components/ui";

export default function CollectionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = useQuery({
    queryKey: ["collection", id],
    queryFn: ({ signal }) => collectionDetail(id, signal),
  });
  if (!list.data)
    return (
      <RequestState retry={list.isError ? () => list.refetch() : undefined} />
    );
  return (
    <MovieGrid
      title={list.data.titleTr || list.data.title}
      movies={list.data.items.map((item) => item.movie)}
    />
  );
}
