import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { passwordRules } from "@/auth/passwordRules";
import { colors } from "@/theme";

export function PasswordChecklist({
  password,
  touched,
}: {
  password: string;
  touched: boolean;
}) {
  const { t } = useTranslation();
  return (
    <View style={{ gap: 4 }}>
      {passwordRules.map((rule) => {
        const ok = rule.test(password);
        const color = !touched
          ? colors.muted
          : ok
            ? colors.accentText
            : colors.textSecondary;
        return (
          <View
            key={rule.messageKey}
            style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            {touched ? (
              <Ionicons
                name={ok ? "checkmark" : "close"}
                size={14}
                color={color}
              />
            ) : (
              <View
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 3,
                  backgroundColor: color,
                  marginHorizontal: 4.5,
                }}
              />
            )}
            <Text style={{ color, fontSize: 13 }}>{t(rule.messageKey)}</Text>
          </View>
        );
      })}
    </View>
  );
}
