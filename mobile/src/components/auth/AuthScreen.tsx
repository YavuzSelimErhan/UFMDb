import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, mono, radius } from "@/theme";

export function AuthScreen({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 24,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
          gap: 14,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <Ionicons name="film-outline" size={22} color={colors.accent} />
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}>
            UFMDb
          </Text>
        </View>
        <Text
          style={{
            color: colors.accent,
            fontFamily: mono,
            fontSize: 12,
            fontWeight: "700",
            letterSpacing: 1,
          }}
        >
          {eyebrow}
        </Text>
        <Text
          style={{
            color: colors.text,
            fontSize: 26,
            fontWeight: "700",
            marginBottom: 4,
          }}
        >
          {title}
        </Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Notice({
  kind,
  messages,
}: {
  kind: "error" | "success";
  messages: string[];
}) {
  if (!messages.length) return null;
  const error = kind === "error";
  return (
    <View accessibilityRole="alert" style={{ gap: 6 }}>
      {messages.map((m) => (
        <Text
          key={m}
          style={{
            backgroundColor: error ? colors.dangerSoft : colors.successSoft,
            color: error ? colors.dangerText : colors.successText,
            padding: 10,
            borderRadius: radius.sm,
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {m}
        </Text>
      ))}
    </View>
  );
}
