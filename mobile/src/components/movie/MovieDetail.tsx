import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import {
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArchiveActions } from "../actions/ArchiveActions";
import { MovieReviews } from "./MovieReviews";
import {
  movieDetail,
  imageUrl,
  type MovieDetail as Film,
  type PersonCredit,
} from "./../../api/catalog";
import { colors, Poster, RequestState, styles } from "../ui";

const tabs = ["Film", "Kadro", "Yorumlar"] as const;
function CreditList({
  label,
  credits,
}: {
  label: string;
  credits: (PersonCredit & { role: string })[];
}) {
  const [limit, setLimit] = useState(8);
  return (
    <View style={layout.section}>
      <Text style={layout.heading}>
        {label} · {credits.length}
      </Text>
      {credits.slice(0, limit).map((c, i) => (
        <View key={c.personId + c.role + i} style={layout.row}>
          {c.photoUrl ? (
            <Image source={{ uri: imageUrl(c.photoUrl) }} style={layout.face} />
          ) : (
            <View
              style={[
                layout.face,
                { alignItems: "center", justifyContent: "center" },
              ]}
            >
              <Text style={styles.secondary}>{c.fullName.slice(0, 1)}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={layout.name}>{c.fullName}</Text>
            {!!c.role && <Text style={styles.secondary}>{c.role}</Text>}
          </View>
        </View>
      ))}
      {limit < credits.length && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setLimit(limit + 16)}
          style={layout.more}
        >
          <Text style={layout.accent}>Daha fazla göster</Text>
        </Pressable>
      )}
    </View>
  );
}
function FilmScreen({ film }: { film: Film }) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Film");
  const [broken, setBroken] = useState(false);
  const [openedAt] = useState(Date.now);
  const cover = !!film.backdropUrl && !broken;
  const directors = film.directors ?? [];
  const cast = film.cast ?? [];
  const crew = (film.crew ?? []).filter(
    (c) =>
      !(
        c.job.toLowerCase() === "director" &&
        directors.some((d) => d.personId === c.personId)
      ),
  );
  const facts = [
    film.releaseYear,
    film.runtimeMinutes > 0 && film.runtimeMinutes + " dk",
    film.country,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: insets.bottom + 18 }}
    >
      {cover && (
        <Image
          accessibilityIgnoresInvertColors
          source={{ uri: imageUrl(film.backdropUrl) }}
          resizeMode="cover"
          style={{ width: "100%", aspectRatio: 2.7 }}
          onError={() => setBroken(true)}
        />
      )}
      <View style={{ paddingHorizontal: 16, gap: 16 }}>
        <View
          style={[
            layout.row,
            { alignItems: "flex-end", marginTop: cover ? -22 : 16 },
          ]}
        >
          <View
            style={{
              width: "25%",
              maxWidth: 108,
              borderWidth: 2,
              borderColor: colors.background,
              borderRadius: 10,
            }}
          >
            <Poster uri={film.posterUrl} />
          </View>
          <View style={{ flex: 1, gap: 4, paddingTop: cover ? 27 : 0 }}>
            <Text style={styles.title}>{film.title}</Text>
            {!!film.originalTitle && film.originalTitle !== film.title && (
              <Text style={styles.secondary}>{film.originalTitle}</Text>
            )}
            <Text style={styles.secondary}>{facts}</Text>
            <Text style={layout.accent}>{film.genres.join(" · ")}</Text>
          </View>
        </View>
        {film.ratingCount > 0 && (
          <Text style={styles.secondary}>
            ★ {film.averageRating.toFixed(1).replace(".", ",")} ·{" "}
            {film.ratingCount} oy
          </Text>
        )}
        <ArchiveActions movie={film} />
        <View style={layout.tabs}>
          {tabs.map((t) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: t === tab }}
              onPress={() => setTab(t)}
              style={[layout.tab, tab === t && layout.selected]}
            >
              <Text
                style={{
                  color: t === tab ? colors.text : colors.muted,
                  fontWeight: "600",
                }}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
        {tab === "Film" && (
          <>
            <Text style={layout.heading}>Özet</Text>
            <Text style={layout.overview}>
              {film.overview || "Bu film için özet bulunmuyor."}
            </Text>
            {!!directors.length && (
              <Text style={styles.secondary}>
                Yönetmen · {directors.map((d) => d.fullName).join(", ")}
              </Text>
            )}
          </>
        )}
        {tab === "Kadro" && (
          <>
            {!!cast.length && (
              <CreditList
                label="Oyuncular"
                credits={cast.map((c) => ({ ...c, role: c.characterName }))}
              />
            )}
            {(directors.length > 0 || crew.length > 0) && (
              <CreditList
                label="Film ekibi"
                credits={[
                  ...directors.map((d) => ({ ...d, role: "Yönetmen" })),
                  ...crew.map((c) => ({ ...c, role: c.job })),
                ]}
              />
            )}
            {!cast.length && !directors.length && !crew.length && (
              <Text style={styles.secondary}>Kadro bilgisi bulunmuyor.</Text>
            )}
          </>
        )}
        {tab === "Yorumlar" && (
          <MovieReviews
            id={film.id}
            upcoming={Date.parse(film.releaseDate) > openedAt}
          />
        )}
      </View>
    </ScrollView>
  );
}
export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movie = useQuery({
    queryKey: ["movie", id],
    queryFn: ({ signal }) => movieDetail(id, signal),
  });
  if (!movie.data)
    return (
      <RequestState retry={movie.isError ? () => movie.refetch() : undefined} />
    );
  return <FilmScreen key={id} film={movie.data} />;
}
const layout = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  heading: { color: colors.text, fontSize: 20, fontWeight: "700" },
  name: { color: colors.text, fontWeight: "600", fontSize: 16 },
  overview: { color: colors.text, fontSize: 16, lineHeight: 24 },
  accent: { color: colors.accent },
  section: { gap: 12 },
  face: { width: 44, height: 52, borderRadius: 8, backgroundColor: "#243243" },
  more: { alignItems: "center", padding: 12 },
  tabs: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#2d3745" },
  tab: { flex: 1, alignItems: "center", paddingVertical: 12 },
  selected: { borderBottomWidth: 2, borderColor: colors.accent },
});
