import { FlatList, Pressable, Text, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCollections } from "../../../catalog";
import { CollectionCard } from "../../../components/movie/CoverCard";
import { styles, colors, RequestState } from "../../../components/ui";

export default function Collections() {
  const lists = useCollections();
  const insets = useSafeAreaInsets();
  if (!lists.data)
    return (
      <RequestState retry={lists.isError ? () => lists.refetch() : undefined} />
    );
  return (
    <FlatList
      data={lists.data.pages.flatMap((page) => page.items)}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: 16 + insets.bottom },
      ]}
      renderItem={({ item }) => <CollectionCard list={item} />}
      ListEmptyComponent={
        <Text style={styles.secondary}>Henüz koleksiyon yok.</Text>
      }
      ListFooterComponent={
        lists.isFetchingNextPage ? (
          <ActivityIndicator color={colors.accent} />
        ) : lists.hasNextPage ? (
          <Pressable
            accessibilityRole="button"
            style={{ padding: 12, alignItems: "center" }}
            onPress={() => lists.fetchNextPage()}
          >
            <Text style={{ color: colors.accent }}>
              {lists.isFetchNextPageError ? "Tekrar dene" : "Daha fazla göster"}
            </Text>
          </Pressable>
        ) : undefined
      }
    />
  );
}
