import { useRef } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useIsMutating,
} from "@tanstack/react-query";
import { Profile, profileQuery, setWatchlist } from "@/api/account";
import { Movie } from "@/api/catalog";
import { colors, RequestState } from "../ui";

export function WatchlistButton({ movie }: { movie: Movie }) {
  const client = useQueryClient();
  const profile = useQuery(profileQuery);
  const lock = useRef(false);
  const mutationKey = ["watchlist", movie.id];
  const running = useIsMutating({ mutationKey }) > 0;
  const change = useMutation({
    mutationKey,
    retry: false,
    mutationFn: ({ desired, userId }: { desired: boolean; userId: string }) =>
      setWatchlist(movie.id, desired, userId),
    onSuccess: (included, { userId }) => {
      client.setQueryData<Profile | null>(profileQuery.queryKey, (old) => {
        if (!old || old.userId !== userId) return old;
        const rest = old.watchlist.filter((entry) => entry.id !== movie.id);
        return { ...old, watchlist: included ? [movie, ...rest] : rest };
      });
    },
    onSettled: async () => {
      try {
        await client.invalidateQueries({ queryKey: profileQuery.queryKey });
      } finally {
        lock.current = false;
      }
    },
  });
  if (profile.isPending) return <ActivityIndicator color={colors.accent} />;
  if (profile.isError) return <RequestState retry={() => profile.refetch()} />;
  const user = profile.data;
  const included = user?.watchlist.some((entry) => entry.id === movie.id);
  const label = !user
    ? "Listeye eklemek için giriş yap"
    : included
      ? "✓ Listemde"
      : "+ Listeye ekle";
  return (
    <View style={{ gap: 6, flex: user ? 1 : undefined }}>
      <Pressable
        accessibilityRole="button"
        disabled={running || profile.isFetching}
        onPress={() => {
          if (!user) {
            router.navigate("/profile");
            return;
          }
          if (lock.current || running) return;
          lock.current = true;
          change.mutate({ desired: !included, userId: user.userId });
        }}
        style={{
          borderWidth: 1,
          borderColor: colors.accent,
          borderRadius: 10,
          minHeight: 46,
          justifyContent: "center",
          padding: 6,
          flexGrow: 1,
          alignItems: "center",
        }}
      >
        <Text style={{ color: colors.accent, fontWeight: "600" }}>
          {running ? "Liste güncelleniyor…" : label}
        </Text>
      </Pressable>
      {change.isError && user && (
        <Text accessibilityRole="alert" style={{ color: colors.muted }}>
          İşlem doğrulanamadı. Listenin son durumunu kontrol et.
        </Text>
      )}
    </View>
  );
}
