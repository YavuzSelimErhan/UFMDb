import { Redirect, router } from "expo-router";
import { Pressable, Text } from "react-native";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { profileQuery, watchedPage } from "../../api/account";
import { MovieGrid } from "../../components/movie/MovieCard";
import { colors, RequestState } from "../../components/ui";
export default function Watched() {
  const profile = useQuery(profileQuery);
  const films = useInfiniteQuery({
    queryKey: ["watched-films", profile.data?.userId],
    enabled: !!profile.data,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => watchedPage(pageParam),
    getNextPageParam: (last, _pages, page) =>
      page < last.totalPages ? page + 1 : undefined,
    refetchOnMount: "always",
  });
  if (profile.isPending || profile.isError)
    return (
      <RequestState
        retry={profile.isError ? () => profile.refetch() : undefined}
      />
    );
  if (!profile.data) return <Redirect href="/profile" />;
  if (!films.data)
    return (
      <RequestState retry={films.isError ? () => films.refetch() : undefined} />
    );
  return (
    <MovieGrid
      movies={films.data.pages.flatMap((p) => p.items.map((i) => i.movie))}
      title={films.data.pages[0].totalCount + " film"}
      refreshing={films.isRefetching && !films.isFetchingNextPage}
      onRefresh={() => films.refetch()}
      onOpen={(id) =>
        router.push({ pathname: "/profile/movies/[id]", params: { id } })
      }
      footer={
        films.hasNextPage ? (
          <Pressable
            accessibilityRole="button"
            disabled={films.isFetching}
            onPress={() => films.fetchNextPage()}
            style={{ padding: 14, alignItems: "center" }}
          >
            <Text style={{ color: colors.accent }}>
              {films.isFetchNextPageError
                ? "Tekrar dene"
                : films.isFetchingNextPage
                  ? "Yükleniyor…"
                  : "Daha fazla göster"}
            </Text>
          </Pressable>
        ) : undefined
      }
    />
  );
}
