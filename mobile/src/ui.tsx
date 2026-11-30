import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export const colors = {
  background: "#10141b",
  text: "#f5f6fa",
  muted: "#acb5c2",
  accent: "#8dc2ff",
};

export function Poster({ uri }: { uri: string }) {
  const [failedUri, setFailedUri] = useState("");
  if (uri && uri !== failedUri) {
    return (
      <Image
        source={{ uri }}
        style={styles.poster}
        resizeMode="cover"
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
            style={{ padding: 12 }}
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

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 12 },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: 8,
    backgroundColor: "#232b37",
  },
  title: { fontSize: 25, fontWeight: "700", color: colors.text },
  secondary: { color: colors.muted, fontSize: 15 },
});
