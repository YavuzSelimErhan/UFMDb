import { useRef, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  profileQuery,
  watchedStatus,
  changeArchive,
  ArchiveChange,
} from "../../api/account";
import { WatchlistButton } from "./WatchlistButton";
import type { Movie } from "./catalog";
import { colors } from "../ui";
function Action({
  label,
  press,
  disabled,
  selected = false,
  compact = false,
}: {
  label: string;
  press: () => void;
  disabled?: boolean;
  selected?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={press}
      style={{
        flex: compact ? 1 : undefined,
        minHeight: 46,
        justifyContent: "center",
        padding: compact ? 5 : 12,
        alignItems: "center",
        borderRadius: 10,
        backgroundColor: selected ? "#314f65" : "#243244",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Text style={{ color: colors.text }}>{label}</Text>
    </Pressable>
  );
}
export function ArchiveActions({ movie }: { movie: Movie }) {
  const profile = useQuery(profileQuery);
  const client = useQueryClient();
  const user = profile.data;
  const key = ["watched-status", user?.userId, movie.id];
  const status = useQuery({
    queryKey: key,
    queryFn: () => watchedStatus(movie.id),
    enabled: !!user,
  });
  const [picking, setPicking] = useState(false);
  const lock = useRef(false);
  const change = useMutation({
    mutationFn: (action: ArchiveChange) =>
      changeArchive(movie.id, user!.userId, action),
    retry: false,
    onSuccess: () => setPicking(false),
    onSettled: async () => {
      try {
        await Promise.all([
          client.invalidateQueries({ queryKey: key }),
          client.invalidateQueries({
            queryKey: ["watched-films", user?.userId],
          }),
          client.invalidateQueries({ queryKey: profileQuery.queryKey }),
        ]);
      } finally {
        lock.current = false;
      }
    },
  });
  if (!user) return <WatchlistButton movie={movie} />;
  const favorite = user.favoriteMovies.find((f) => f.movie?.id === movie.id);
  function save(action: ArchiveChange) {
    if (!lock.current) {
      lock.current = true;
      change.mutate(action);
    }
  }
  function confirm(message: string, action: ArchiveChange) {
    Alert.alert("Değişikliği onayla", message, [
      { text: "Vazgeç", style: "cancel" },
      { text: "Onayla", onPress: () => save(action) },
    ]);
  }
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "stretch", gap: 6 }}>
        <WatchlistButton movie={movie} />
        <Action
          compact
          selected={!!status.data}
          disabled={change.isPending || status.isPending}
          label={
            status.isError
              ? "İzlenme durumunu yenile"
              : status.data
                ? "✓ İzledim"
                : "İzledim"
          }
          press={() => {
            if (status.isError) {
              void status.refetch();
              return;
            }
            if (status.data) {
              confirm("Bu filmin puansız izleme kayıtları kaldırılacak.", {
                kind: "watched",
                desired: false,
              });
              return;
            }
            save({ kind: "watched", desired: true });
          }}
        />
        <Action
          compact
          selected={!!favorite}
          disabled={change.isPending}
          label={favorite ? "★ Favorim" : picking ? "Seçimi kapat" : "☆ Favori"}
          press={() => {
            if (favorite)
              save({
                kind: "favorite",
                slot: favorite.slot,
                previous: movie.id,
                remove: true,
              });
            else setPicking(!picking);
          }}
        />
      </View>
      {picking &&
        !favorite &&
        user.favoriteMovies.map((f) => (
          <Action
            key={f.slot}
            disabled={change.isPending}
            label={f.slot + ". " + (f.movie?.title || "Boş sıra")}
            press={() => {
              const action: ArchiveChange = {
                kind: "favorite",
                slot: f.slot,
                previous: f.movie?.id ?? null,
                remove: false,
              };
              if (f.movie)
                confirm(
                  f.movie.title + " yerine " + movie.title + " eklensin mi?",
                  action,
                );
              else save(action);
            }}
          />
        ))}
      {change.isError && (
        <Text accessibilityRole="alert" style={{ color: colors.muted }}>
          {change.error.message}
        </Text>
      )}
    </View>
  );
}
