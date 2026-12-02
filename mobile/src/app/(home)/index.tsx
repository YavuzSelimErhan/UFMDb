import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  colors,
  RequestState,
  SectionHeader,
  styles,
} from "../../components/ui";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCollections, homeQuery } from "../../api/catalog";
import { CollectionCard, CoverCard } from "../../components/movie/CoverCard";
import { MovieCard, openMovie } from "../../components/movie/MovieCard";

export default function Home() {
  const insets = useSafeAreaInsets();
  const feed = useQuery(homeQuery);
  const lists = useCollections();
  const preview = lists.data?.pages[0].items.slice(0, 3);
  const hero = feed.data?.featured[0];
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { gap: 18, paddingBottom: insets.bottom + 16 },
      ]}
    >
      {!feed.data && (
        <RequestState retry={feed.isError ? () => feed.refetch() : undefined} />
      )}
      {hero && (
        <CoverCard
          featured
          title={hero.title}
          caption="Öne çıkan film"
          uri={hero.backdropUrl || hero.posterUrl}
          onPress={() => openMovie(hero.id)}
        />
      )}
      {feed.data && (
        <View style={layout.section}>
          <View style={layout.row}>
            <SectionHeader
              title="Popüler filmler"
              action={feed.data.popular.length > 0 ? "Tümünü gör" : undefined}
              onAction={() => router.push("/popular")}
            />
            {feed.data.popular.length > 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/popular")}
                style={{ paddingVertical: 10 }}
              >
                <Text style={{ color: colors.accent }}>Tümünü gör</Text>
              </Pressable>
            )}
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={feed.data.popular}
            contentContainerStyle={{ gap: 10 }}
            keyExtractor={(movie) => movie.id}
            ListEmptyComponent={
              <Text style={styles.secondary}>Henüz film yok.</Text>
            }
            renderItem={({ item }) => <MovieCard movie={item} compact />}
          />
        </View>
      )}
      <View style={layout.section}>
        <View style={layout.row}>
          <SectionHeader
            title="Koleksiyonlar"
            action={preview?.length ? "Tümünü gör" : undefined}
            onAction={() => router.push("/collections")}
          />
          {!!preview?.length && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tüm koleksiyonları gör"
              style={{ paddingVertical: 10 }}
              onPress={() => router.push("/collections")}
            >
              <Text style={{ color: colors.accent }}>Tümünü gör</Text>
            </Pressable>
          )}
        </View>
        {!lists.data && (
          <RequestState
            retry={lists.isError ? () => lists.refetch() : undefined}
          />
        )}
        {preview?.length === 0 && (
          <Text style={styles.secondary}>Henüz koleksiyon yok.</Text>
        )}
        {preview?.map((list) => (
          <CollectionCard key={list.id} list={list} />
        ))}
      </View>
    </ScrollView>
  );
}

const layout = StyleSheet.create({
  heading: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    flexShrink: 1,
  },
  section: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
});
