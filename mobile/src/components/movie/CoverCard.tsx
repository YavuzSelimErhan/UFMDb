import {
  ImageBackground,
  Pressable,
  Text,
  View,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { Collection, imageUrl } from "@/api/catalog";
import { colors, styles } from "../ui";
export function CoverCard({
  title,
  caption,
  uri,
  featured,
  onPress,
}: {
  title: string;
  caption: string;
  uri?: string;
  featured?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={caption + ", " + title}
      onPress={onPress}
      style={card.cover}
    >
      <ImageBackground
        source={uri ? { uri: imageUrl(uri) } : undefined}
        resizeMode="cover"
        style={{ minHeight: featured ? 200 : 125, justifyContent: "flex-end" }}
      >
        <View style={card.overlay}>
          <Text style={card.caption}>{caption}</Text>
          <Text style={[card.heading, featured && styles.title]}>{title}</Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

export function CollectionCard({ list }: { list: Collection }) {
  return (
    <CoverCard
      title={list.titleTr || list.title}
      caption={list.movieCount + " film"}
      uri={list.coverImageUrl || list.coverPosters?.[0]}
      onPress={() =>
        router.push({ pathname: "/collections/[id]", params: { id: list.id } })
      }
    />
  );
}
const card = StyleSheet.create({
  cover: { borderRadius: 12, overflow: "hidden", backgroundColor: "#262d3b" },
  overlay: { backgroundColor: "rgba(10,14,21,0.82)", padding: 12, gap: 4 },
  caption: { color: "#c0dbff", fontSize: 13, fontWeight: "600" },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    flexShrink: 1,
  },
});
