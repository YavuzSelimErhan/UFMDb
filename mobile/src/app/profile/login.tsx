import { useState } from "react";
import { Text } from "react-native";
import { Link, router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { signIn } from "@/auth/session";
import { ApiError } from "@/api/apiError";
import { AuthScreen, Notice } from "@/components/auth/AuthScreen";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { colors } from "@/theme";

export default function Login() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: () => signIn(email, password),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      router.replace("/profile");
    },
    onError: (err) =>
      setError(
        err instanceof ApiError && (err.status === 401 || err.status === 400)
          ? t("auth.invalidCredentials")
          : t("common.genericError"),
      ),
  });

  const submit = () => {
    setError(null);
    login.mutate();
  };

  return (
    <AuthScreen eyebrow={t("auth.loginEyebrow")} title={t("auth.loginTitle")}>
      <Notice kind="error" messages={error ? [error] : []} />
      <TextField
        label={t("auth.email")}
        value={email}
        onChangeText={setEmail}
        placeholder={t("auth.emailPlaceholder")}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <TextField
        label={t("auth.password")}
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Link
        href="/profile/forgot-password"
        style={{
          color: colors.accentText,
          fontWeight: "600",
          alignSelf: "flex-end",
        }}
      >
        {t("auth.forgotPassword")}
      </Link>
      <Button
        label={t("auth.submit")}
        loading={login.isPending}
        onPress={submit}
      />
      <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>
        {t("auth.noAccount")}{" "}
        <Link
          href="/profile/register"
          style={{ color: colors.accentText, fontWeight: "600" }}
        >
          {t("nav.register")}
        </Link>
      </Text>
    </AuthScreen>
  );
}
