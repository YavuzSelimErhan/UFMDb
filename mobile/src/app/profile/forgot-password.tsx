import { useState } from "react";
import { Text } from "react-native";
import { Link } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { requestPasswordReset } from "@/auth/session";
import { AuthScreen, Notice } from "@/components/auth/AuthScreen";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { colors } from "@/theme";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const request = useMutation({
    mutationFn: () => requestPasswordReset(email),
  });

  return (
    <AuthScreen
      eyebrow={t("auth.forgotPasswordEyebrow")}
      title={t("auth.forgotPasswordTitle")}
    >
      {request.isSuccess ? (
        <Notice kind="success" messages={[t("auth.forgotPasswordSent")]} />
      ) : (
        <>
          <Notice
            kind="error"
            messages={request.isError ? [t("auth.forgotPasswordError")] : []}
          />
          <Text style={{ color: colors.textSecondary, lineHeight: 21 }}>
            {t("auth.forgotPasswordDesc")}
          </Text>
          <TextField
            label={t("auth.email")}
            value={email}
            onChangeText={setEmail}
            placeholder={t("auth.emailPlaceholder")}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={() => request.mutate()}
          />
          <Button
            label={t("auth.forgotPasswordSubmit")}
            loading={request.isPending}
            onPress={() => request.mutate()}
          />
        </>
      )}
      <Link
        href="/profile/login"
        style={{
          color: colors.accentText,
          fontWeight: "600",
          textAlign: "center",
          marginTop: 8,
        }}
      >
        ‹ {t("auth.backToLogin")}
      </Link>
    </AuthScreen>
  );
}
