import { router } from "expo-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { profileQuery, login, logout } from "../../api/account";
import { imageUrl } from "../../catalog";
import { colors, Poster, RequestState, styles } from "../../components/ui";

function openMovie(id: string) {
  router.push({ pathname: "/profile/movies/[id]", params: { id } });
}

const profileKey = profileQuery.queryKey;

export default function ProfileScreen() {
  const cache = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const profile = useQuery(profileQuery);
  const signIn = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: async () => {
      setPassword("");
      Keyboard.dismiss();
      await cache.invalidateQueries({ queryKey: profileKey });
    },
  });
  const signOut = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      cache.setQueryData(profileKey, null);
      setEmail("");
      setPassword("");
      signIn.reset();
    },
  });
  const user = profile.data;
  if (profile.isPending || profile.isError)
    return (
      <View style={layout.screen}>
        <RequestState
          retry={profile.isError ? () => profile.refetch() : undefined}
        />
      </View>
    );
  const busy = signIn.isPending || profile.isFetching;
  function submit() {
    if (!busy && email.trim() && password) {
      signOut.reset();
      signIn.mutate();
    }
  }
  return (
    <ScrollView
      style={layout.screen}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={layout.content}
    >
      {user ? (
        <>
          <View style={layout.identity}>
            {user.avatarUrl ? (
              <Image
                style={layout.avatar}
                source={{ uri: imageUrl(user.avatarUrl) }}
              />
            ) : (
              <View style={[layout.avatar, layout.initial]}>
                <Text style={styles.title}>
                  {user.userName.slice(0, 1).toLocaleUpperCase("tr")}
                </Text>
              </View>
            )}
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.title}>{user.fullName || user.userName}</Text>
              <Text style={styles.secondary}>@{user.userName}</Text>
            </View>
          </View>
          {!!user.biography && (
            <Text style={[layout.body, { fontStyle: "italic" }]}>
              {user.biography}
            </Text>
          )}
          <View style={layout.stats}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/profile/watched")}
              style={layout.stat}
            >
              <Text style={styles.title}>{user.totalWatchedCount}</Text>
              <Text style={styles.secondary}>İzlenen</Text>
            </Pressable>
            {(
              [
                ["Puanlanan", user.ratingsCount],
                ["Takipçi", user.followerCount],
              ] as const
            ).map(([label, count]) => (
              <View key={label} style={layout.stat}>
                <Text style={styles.title}>{count}</Text>
                <Text style={styles.secondary}>{label}</Text>
              </View>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/profile/watchlist")}
            style={[layout.secondary, layout.row]}
          >
            <Text style={layout.body}>İzleme listem</Text>
            <Text style={layout.link}>{user.watchlist.length} film ›</Text>
          </Pressable>
          <View style={layout.row}>
            <Text style={layout.heading}>Dört favorim</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/profile/favorites")}
              hitSlop={6}
            >
              <Text style={layout.link}>Tümünü gör ›</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: "row", gap: 7 }}>
            {[1, 2, 3, 4].map((slot) => {
              const movie = user.favoriteMovies.find(
                (f) => f.slot === slot,
              )?.movie;
              return (
                <Pressable
                  key={slot}
                  accessibilityRole="button"
                  accessibilityLabel={
                    movie?.title || slot + ". sıraya favori seç"
                  }
                  style={{ flex: 1, minWidth: 0, gap: 5 }}
                  onPress={() =>
                    movie
                      ? openMovie(movie.id)
                      : router.push({
                          pathname: "/profile/pick-favorite",
                          params: { slot: String(slot) },
                        })
                  }
                >
                  {movie ? (
                    <Poster uri={movie.posterUrl} />
                  ) : (
                    <View style={layout.emptySlot}>
                      <Text style={layout.link}>＋</Text>
                    </View>
                  )}
                  <Text numberOfLines={2} style={layout.caption}>
                    {movie?.title || "Favori seç"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={layout.row}>
            <Text style={layout.heading}>Son izlediklerim</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/profile/watched")}
              hitSlop={6}
            >
              <Text style={layout.link}>Tümünü gör ›</Text>
            </Pressable>
          </View>
          {user.recentlyWatched.length === 0 && (
            <Text style={styles.secondary}>Henüz izleme kaydı yok.</Text>
          )}
          {user.recentlyWatched
            .slice(0, 3)
            .map(({ movie, userRating }, index) => (
              <Pressable
                key={movie.id + "-" + index}
                accessibilityRole="button"
                onPress={() => openMovie(movie.id)}
                style={layout.recent}
              >
                <View style={{ width: 44 }}>
                  <Poster uri={movie.posterUrl} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={layout.body}>{movie.title}</Text>
                  <Text style={styles.secondary}>{movie.releaseYear}</Text>
                </View>
                {userRating != null && (
                  <Text
                    accessibilityLabel={userRating + " / 5"}
                    style={layout.link}
                  >
                    ★ {String(userRating).replace(".", ",")} / 5
                  </Text>
                )}
              </Pressable>
            ))}
          <Pressable
            accessibilityRole="button"
            disabled={signOut.isPending}
            onPress={() => signOut.mutate()}
            style={layout.secondary}
          >
            <Text style={layout.body}>
              {signOut.isPending ? "Çıkış yapılıyor…" : "Çıkış yap"}
            </Text>
          </Pressable>
          {signOut.isError && (
            <Text accessibilityRole="alert" style={layout.error}>
              Çıkış tamamlanamadı. Bağlantını kontrol edip tekrar dene.
            </Text>
          )}
        </>
      ) : (
        <>
          <Text style={styles.title}>Hesabına giriş yap</Text>
          <Text style={styles.secondary}>
            Webde kullandığın UFMDb hesabıyla devam edebilirsin.
          </Text>
          <Text style={layout.body}>E-posta adresi</Text>
          <TextInput
            accessibilityLabel="E-posta adresi"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            editable={!busy}
            value={email}
            onChangeText={setEmail}
            style={layout.input}
          />
          <Text style={layout.body}>Şifre</Text>
          <TextInput
            accessibilityLabel="Şifre"
            secureTextEntry
            autoComplete="current-password"
            autoCapitalize="none"
            editable={!busy}
            value={password}
            onChangeText={setPassword}
            returnKeyType="go"
            onSubmitEditing={submit}
            style={layout.input}
          />
          {signIn.isError && (
            <Text accessibilityRole="alert" style={layout.error}>
              {signIn.error.message.startsWith("E-posta")
                ? signIn.error.message
                : "Giriş tamamlanamadı. Bağlantını kontrol edip tekrar dene."}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={busy || !email.trim() || !password}
            onPress={submit}
            style={[
              layout.primary,
              (!email.trim() || !password || busy) && { opacity: 0.55 },
            ]}
          >
            <Text style={layout.primaryText}>
              {busy ? "Giriş yapılıyor…" : "Giriş yap"}
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}
const layout = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 12 },
  identity: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 62, height: 62, borderRadius: 31 },
  initial: {
    backgroundColor: "#294459",
    alignItems: "center",
    justifyContent: "center",
  },
  body: { fontSize: 16, color: colors.text },
  stats: {
    flexDirection: "row",
    paddingVertical: 16,
    backgroundColor: "#1b232e",
    borderRadius: 12,
  },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  heading: {
    fontWeight: "700",
    fontSize: 20,
    color: colors.text,
    flexShrink: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  link: { color: colors.accent, fontWeight: "600" },
  caption: { color: colors.text, fontSize: 12 },
  recent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#334050",
    paddingBottom: 8,
  },
  emptySlot: {
    aspectRatio: 2 / 3,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#506176",
    borderRadius: 8,
  },
  input: {
    fontSize: 17,
    padding: 12,
    color: colors.text,
    backgroundColor: "#232b37",
    borderRadius: 8,
  },
  primary: {
    alignItems: "center",
    padding: 14,
    backgroundColor: colors.accent,
    borderRadius: 10,
  },
  primaryText: { color: colors.background, fontSize: 16, fontWeight: "700" },
  secondary: {
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderColor: "#405065",
    borderRadius: 10,
  },
  error: { color: "#ffb4ae" },
});
