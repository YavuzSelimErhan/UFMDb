import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { FlatList, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { popularMovies } from "../catalog";
import { colors, Poster, RequestState, styles } from "../ui";

export default function Catalog() {
  const insets = useSafeAreaInsets();
  const movies = useQuery({
    queryKey: ["popular"],
    queryFn: ({ signal }) => popularMovies(signal),
  });
  if (movies.isPending) return <RequestState />;
  if (movies.isError) return <RequestState retry={() => movies.refetch()} />;

  return (
    <FlatList
      data={movies.data}
      numColumns={2}
      keyExtractor={(movie) => movie.id}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 16 },
      ]}
      columnWrapperStyle={{ justifyContent: "space-between" }}
      ListHeaderComponent={<Text style={styles.title}>Popüler filmler</Text>}
      ListEmptyComponent={<Text style={styles.secondary}>Henüz film yok.</Text>}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.title}
          onPress={() =>
            router.push({ pathname: "/movies/[id]", params: { id: item.id } })
          }
          style={{ width: "48%", gap: 5 }}
        >
          <Poster uri={item.posterUrl} />
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600" }}>
            {item.title}
          </Text>
          <Text style={styles.secondary}>{item.releaseYear}</Text>
        </Pressable>
      )}
    />
  );
}
