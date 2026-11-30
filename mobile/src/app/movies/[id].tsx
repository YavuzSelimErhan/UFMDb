import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { movieDetail } from "../../catalog";
import { colors, Poster, RequestState, styles } from "../../ui";

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const movie = useQuery({
    queryKey: ["movie", id],
    queryFn: ({ signal }) => movieDetail(id, signal),
  });
  if (movie.isPending) return <RequestState />;
  if (movie.isError) return <RequestState retry={() => movie.refetch()} />;
  const { title, overview, posterUrl, releaseYear, runtimeMinutes, genres } =
    movie.data;
  const facts = [
    releaseYear,
    runtimeMinutes > 0 && runtimeMinutes + " dk",
    ...genres,
  ].filter(Boolean);
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 16 },
      ]}
    >
      <View style={{ width: "60%", maxWidth: 280, alignSelf: "center" }}>
        <Poster uri={posterUrl} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.secondary}>{facts.join(" · ")}</Text>
      <Text style={{ color: colors.text, fontSize: 17, lineHeight: 26 }}>
        {overview || "Bu film için özet bulunmuyor."}
      </Text>
    </ScrollView>
  );
}
