import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { FilterPanel, periodLabel } from "../../components/search/FilterPanel";
import { searchMovies, SearchFilters } from "../../catalog";
import { colors, Poster, RequestState, styles } from "../../components/ui";

export default function Search() {
  const [input, setInput] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [panel, setPanel] = useState(false);
  const active = !!(filters.genre || filters.period);
  const term = input.trim();
  const [title, setTitle] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setTitle(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const results = useInfiniteQuery({
    queryKey: ["movie-search", title, filters],
    initialPageParam: 1,
    enabled: (!!title || active) && term === title,
    queryFn: ({ pageParam, signal }) =>
      searchMovies(title, filters, pageParam, signal),
    getNextPageParam: (last, _pages, page) =>
      page < last.totalPages ? page + 1 : undefined,
  });
  return (
    <View style={{ flex: 1, paddingHorizontal: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TextInput
          accessibilityLabel="Film adı"
          placeholder="Film adı ara"
          value={input}
          onChangeText={setInput}
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => {
            setTitle(term);
            Keyboard.dismiss();
          }}
          placeholderTextColor={colors.muted}
          style={{
            flex: 1,
            marginVertical: 12,
            padding: 12,
            color: colors.text,
            fontSize: 17,
            borderRadius: 10,
            backgroundColor: "#232b37",
          }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            Keyboard.dismiss();
            setPanel(true);
          }}
          style={{ paddingVertical: 12 }}
        >
          <Text style={{ color: colors.accent, fontWeight: "600" }}>
            Filtreler
          </Text>
        </Pressable>
      </View>
      {active && (
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            flexWrap: "wrap",
            paddingBottom: 10,
          }}
        >
          {(["genre", "period"] as const).map((key) => {
            const label =
              key === "genre" ? filters.genre : periodLabel(filters.period);
            return label ? (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={label + " filtresini kaldır"}
                onPress={() => setFilters({ ...filters, [key]: undefined })}
                style={{
                  backgroundColor: "#263548",
                  padding: 8,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: colors.text }}>{label} ×</Text>
              </Pressable>
            ) : null;
          })}
        </View>
      )}
      {panel && (
        <FilterPanel
          initial={filters}
          close={() => setPanel(false)}
          apply={(value) => {
            setFilters(value);
            setPanel(false);
          }}
        />
      )}
      {(!!term || active) &&
        (title !== term || !results.data ? (
          <RequestState
            retry={
              title === term && results.isError
                ? () => results.refetch()
                : undefined
            }
          />
        ) : (
          <FlatList
            key={JSON.stringify([title, filters])}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ gap: 12, paddingBottom: 16 }}
            data={results.data.pages.flatMap((page) => page.items)}
            keyExtractor={(movie) => movie.id}
            ListEmptyComponent={
              <Text style={styles.secondary}>
                {title
                  ? "“" + title + "” için film bulunamadı."
                  : "Bu filtrelerle eşleşen film bulunamadı."}
              </Text>
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  Keyboard.dismiss();
                  router.push({
                    pathname: "/search/movies/[id]",
                    params: { id: item.id },
                  });
                }}
                style={{ flexDirection: "row", gap: 14, alignItems: "center" }}
              >
                <View style={{ width: 60 }}>
                  <Poster uri={item.posterUrl} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 17,
                      fontWeight: "600",
                    }}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.secondary}>{item.releaseYear}</Text>
                </View>
              </Pressable>
            )}
            ListFooterComponent={
              results.isFetchingNextPage ? (
                <ActivityIndicator color={colors.accent} />
              ) : results.hasNextPage ? (
                <Pressable
                  accessibilityRole="button"
                  style={{ padding: 12, alignItems: "center" }}
                  onPress={() => results.fetchNextPage()}
                >
                  <Text style={{ color: colors.accent }}>
                    {results.isFetchNextPageError
                      ? "Tekrar dene"
                      : "Daha fazla göster"}
                  </Text>
                </Pressable>
              ) : undefined
            }
          />
        ))}
    </View>
  );
}
