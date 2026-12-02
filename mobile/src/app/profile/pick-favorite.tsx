import { useEffect, useState, useRef } from "react";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { changeArchive, profileQuery } from "../../api/account";
import { searchMovies } from "../../catalog";
import { colors, Poster, RequestState, styles } from "../../components/ui";
export default function PickFavorite() {
  const { slot: raw } = useLocalSearchParams<{ slot: string }>();
  const slot = Number(raw);
  const profile = useQuery(profileQuery);
  const cache = useQueryClient();
  const [input, setInput] = useState("");
  const [title, setTitle] = useState("");
  const lock = useRef(false);
  const term = input.trim();
  useEffect(() => {
    const timer = setTimeout(() => setTitle(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const films = useInfiniteQuery({
    queryKey: ["movie-search", title, {}],
    enabled: !!title && term === title,
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) =>
      searchMovies(title, {}, pageParam, signal),
    getNextPageParam: (p, _pages, page) =>
      page < p.totalPages ? page + 1 : undefined,
  });
  const save = useMutation({
    mutationFn: (id: string) =>
      changeArchive(id, profile.data!.userId, {
        kind: "favorite",
        slot,
        previous: null,
        remove: false,
      }),
    retry: false,
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: profileQuery.queryKey });
      router.back();
    },
    onError: () => cache.invalidateQueries({ queryKey: profileQuery.queryKey }),
    onSettled: () => {
      lock.current = false;
    },
  });
  if (profile.isPending || profile.isError)
    return (
      <RequestState
        retry={profile.isError ? () => profile.refetch() : undefined}
      />
    );
  if (!profile.data || ![1, 2, 3, 4].includes(slot))
    return <Redirect href="/profile" />;
  const favorites = profile.data.favoriteMovies;
  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={styles.secondary}>{slot}. favori için film seç</Text>
      <TextInput
        accessibilityLabel="Film adı ara"
        value={input}
        onChangeText={setInput}
        placeholder="Film adı ara"
        placeholderTextColor={colors.muted}
        style={{
          padding: 12,
          borderRadius: 8,
          backgroundColor: "#232b37",
          color: colors.text,
        }}
        autoCorrect={false}
      />
      {save.isError && (
        <Text accessibilityRole="alert" style={styles.secondary}>
          {save.error.message}
        </Text>
      )}
      {!!term &&
        (term !== title || !films.data ? (
          <RequestState
            retry={films.isError ? () => films.refetch() : undefined}
          />
        ) : (
          <FlatList
            key={title}
            keyboardShouldPersistTaps="handled"
            data={films.data.pages.flatMap((p) => p.items)}
            keyExtractor={(m) => m.id}
            ListEmptyComponent={
              <Text style={styles.secondary}>Film bulunamadı.</Text>
            }
            ListFooterComponent={
              films.hasNextPage ? (
                <Pressable
                  disabled={films.isFetching}
                  onPress={() => films.fetchNextPage()}
                  style={{ padding: 12 }}
                >
                  <Text style={{ color: colors.accent }}>
                    {films.isFetchNextPageError
                      ? "Tekrar dene"
                      : "Daha fazla göster"}
                  </Text>
                </Pressable>
              ) : undefined
            }
            renderItem={({ item }) => {
              const existing = favorites.some((f) => f.movie?.id === item.id);
              return (
                <Pressable
                  accessibilityRole="button"
                  disabled={existing || save.isPending}
                  onPress={() => {
                    if (lock.current) return;
                    lock.current = true;
                    save.mutate(item.id);
                  }}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                    paddingVertical: 6,
                  }}
                >
                  <View style={{ width: 44 }}>
                    <Poster uri={item.posterUrl} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontSize: 16 }}>
                      {item.title}
                    </Text>
                    <Text style={styles.secondary}>
                      {item.releaseYear}
                      {existing ? " · Favorilerinde" : ""}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
          />
        ))}
    </View>
  );
}
