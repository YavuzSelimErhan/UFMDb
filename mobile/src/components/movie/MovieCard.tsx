import { router } from "expo-router";
import { FlatList, Pressable, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Movie } from "@/api/catalog";
import { Poster, colors, styles } from "../ui";

export function openMovie(id: string) {
  router.push({ pathname: "/movies/[id]", params: { id } });
}

export function MovieCard({
  movie,
  compact = false,
  onOpen = openMovie,
}: {
  movie: Movie;
  compact?: boolean;
  onOpen?: (id: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={movie.title}
      onPress={() => onOpen(movie.id)}
      style={{ width: compact ? 116 : "48%", gap: 5 }}
    >
      <Poster uri={movie.posterUrl} />
      <Text
        numberOfLines={2}
        style={{ fontSize: 16, fontWeight: "600", color: colors.text }}
      >
        {movie.title}
      </Text>
      <Text style={styles.secondary}>{movie.releaseYear}</Text>
    </Pressable>
  );
}

export function MovieGrid({
  movies,
  title,
  onOpen,
  footer,
  refreshing,
  onRefresh,
}: {
  movies: Movie[];
  title: string;
  onOpen?: (id: string) => void;
  footer?: React.ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <FlatList
      ListFooterComponent={footer}
      refreshing={refreshing}
      onRefresh={onRefresh}
      data={movies}
      keyExtractor={(movie) => movie.id}
      numColumns={2}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 16 },
      ]}
      columnWrapperStyle={{ justifyContent: "space-between" }}
      ListHeaderComponent={<Text style={styles.title}>{title}</Text>}
      ListEmptyComponent={<Text style={styles.secondary}>Henüz film yok.</Text>}
      renderItem={({ item }) => <MovieCard movie={item} onOpen={onOpen} />}
    />
  );
}
