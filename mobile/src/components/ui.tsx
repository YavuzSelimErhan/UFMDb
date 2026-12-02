import { Image } from "expo-image";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useState } from "react";
import { imageUrl } from "../api/catalog";
import { colors, font, radius, spacing } from "../theme";

export { colors };

export function Poster({ uri }: { uri: string }) {
  const [failedUri, setFailedUri] = useState("");
  if (uri && uri !== failedUri) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={{ uri: imageUrl(uri) }}
        style={styles.poster}
        contentFit="cover"
        transition={150}
        onError={() => setFailedUri(uri)}
      />
    );
  }
  return (
    <View style={[styles.poster, styles.center]}>
      <Text style={styles.secondary}>Afiş yok</Text>
    </View>
  );
}

export function RequestState({ retry }: { retry?: () => void }) {
  return (
    <View style={styles.center}>
      {retry ? (
        <>
          <Text style={styles.secondary}>Veriler yüklenemedi.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={retry}
            style={{ padding: spacing.md }}
          >
            <Text style={{ color: colors.accent }}>Tekrar dene</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator
          accessibilityLabel="Yükleniyor"
          color={colors.accent}
        />
      )}
    </View>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.heading}>{title}</Text>
      {action && onAction && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={{ paddingVertical: 10 }}
        >
          <Text style={{ color: colors.accent }}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Chip({
  label,
  selected = false,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={{ color: colors.text }}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: spacing.lg, gap: spacing.md },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  title: { fontSize: font.title, fontWeight: "700", color: colors.text },
  heading: {
    fontSize: font.heading,
    fontWeight: "700",
    color: colors.text,
    flexShrink: 1,
  },
  secondary: { color: colors.muted, fontSize: font.small },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
});
