import { useState } from "react";
import { router } from "expo-router";
import { Pressable, Text, TextInput, View, Switch } from "react-native";
import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Profile, profileQuery, saveMovieReview } from "@/api/account";
import { movieReviews, Review } from "@/api/catalog";
import { colors, RequestState, styles } from "../ui";

function Button({
  label,
  press,
  disabled = false,
}: {
  label: string;
  press: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={{
        padding: 12,
        backgroundColor: "#223243",
        borderRadius: 10,
        alignItems: "center",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text style={{ color: colors.accent, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}
function ReviewRow({ review }: { review: Review }) {
  const [shown, setShown] = useState(false);
  return (
    <View
      style={{
        gap: 8,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: "#293542",
      }}
    >
      <Text style={{ color: colors.text, fontWeight: "700" }}>
        @{review.userName}{" "}
        <Text style={styles.secondary}>
          {" "}
          · {new Date(review.createdAtUtc).toLocaleDateString("tr-TR")}
        </Text>
      </Text>
      {review.containsSpoiler && (
        <Button
          label={shown ? "Spoilerı gizle" : "Spoiler içeriyor · Göster"}
          press={() => setShown(!shown)}
        />
      )}
      {(!review.containsSpoiler || shown) && (
        <Text style={{ color: colors.text, lineHeight: 23 }}>
          {review.content}
        </Text>
      )}
    </View>
  );
}
function Editor({ id, user }: { id: string; user: Profile }) {
  const own = user.reviews.find((r) => r.movieId === id);
  const [editing, setEditing] = useState(false),
    [draft, setDraft] = useState(""),
    [spoiler, setSpoiler] = useState(false);
  const client = useQueryClient();
  const save = useMutation({
    retry: false,
    mutationFn: () => saveMovieReview(id, user.userId, draft.trim(), spoiler),
    onSuccess: async () => {
      await Promise.all(
        [
          profileQuery.queryKey,
          ["movie-reviews", id],
          ["watched-status", user.userId, id],
          ["watched-films", user.userId],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
      setEditing(false);
    },
  });
  if (!editing)
    return (
      <Button
        label={own ? "Yorumumu düzenle" : "Yorum yaz"}
        press={() => {
          setDraft(own?.content ?? "");
          setSpoiler(own?.containsSpoiler ?? false);
          save.reset();
          setEditing(true);
        }}
      />
    );
  return (
    <View style={{ gap: 10 }}>
      <TextInput
        accessibilityLabel="Film yorumun"
        multiline
        maxLength={5000}
        editable={!save.isPending}
        placeholder="Film hakkında ne düşündün?"
        placeholderTextColor={colors.muted}
        value={draft}
        onChangeText={setDraft}
        style={{
          minHeight: 90,
          textAlignVertical: "top",
          color: colors.text,
          backgroundColor: "#202b39",
          padding: 12,
          borderRadius: 10,
        }}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={styles.secondary}>Spoiler içeriyor</Text>
        <Switch
          accessibilityLabel="Spoiler içeriyor"
          disabled={save.isPending}
          value={spoiler}
          onValueChange={setSpoiler}
        />
      </View>
      {save.isError && (
        <Text accessibilityRole="alert" style={styles.secondary}>
          Yorum kaydedilemedi. Bağlantını ve oturumunu kontrol edip tekrar dene.
        </Text>
      )}
      <Button
        label={
          save.isPending
            ? "Kaydediliyor…"
            : own
              ? "Değişikliği kaydet"
              : "Yorumu yayınla"
        }
        disabled={!draft.trim() || save.isPending}
        press={() => save.mutate()}
      />
      <Button
        label="Vazgeç"
        disabled={save.isPending}
        press={() => setEditing(false)}
      />
    </View>
  );
}
export function MovieReviews({
  id,
  upcoming,
}: {
  id: string;
  upcoming: boolean;
}) {
  const profile = useQuery(profileQuery);
  const reviews = useInfiniteQuery({
    queryKey: ["movie-reviews", id],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => movieReviews(id, pageParam, signal),
    getNextPageParam: (p, _pages, page) =>
      page < p.totalPages ? page + 1 : undefined,
  });
  return (
    <View style={{ gap: 10 }}>
      {upcoming ? (
        <Text style={styles.secondary}>Yorumlar vizyon tarihinde açılır.</Text>
      ) : profile.data ? (
        <Editor key={profile.data.userId} id={id} user={profile.data} />
      ) : profile.isPending || profile.isError ? (
        <RequestState
          retry={profile.isError ? () => profile.refetch() : undefined}
        />
      ) : (
        <Button
          label="Yorum yazmak için giriş yap"
          press={() => router.navigate("/profile")}
        />
      )}
      {!reviews.data ? (
        <RequestState
          retry={reviews.isError ? () => reviews.refetch() : undefined}
        />
      ) : (
        <>
          {reviews.data.pages[0].totalCount === 0 && (
            <Text style={styles.secondary}>Henüz yorum yok.</Text>
          )}
          {reviews.data.pages
            .flatMap((p) => p.items)
            .map((review) => (
              <ReviewRow key={review.id} review={review} />
            ))}
          {reviews.hasNextPage && (
            <Button
              disabled={reviews.isFetching}
              label={
                reviews.isFetchNextPageError
                  ? "Tekrar dene"
                  : "Daha fazla yorum"
              }
              press={() => reviews.fetchNextPage()}
            />
          )}
        </>
      )}
    </View>
  );
}
