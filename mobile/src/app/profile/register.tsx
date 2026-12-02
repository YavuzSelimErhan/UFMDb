import { useState } from "react";
import { Text } from "react-native";
import { Link, router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { signUp } from "@/auth/session";
import { errorMessages } from "@/api/apiError";
import { failingPasswordMessages, isPasswordValid } from "@/auth/passwordRules";
import { AuthScreen, Notice } from "@/components/auth/AuthScreen";
import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { colors } from "@/theme";

export default function Register() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const register = useMutation({
    mutationFn: () => signUp(userName, email, password),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      router.replace("/profile");
    },
    onError: (err) => setErrors(errorMessages(err, t("auth.registerError"))),
  });

  const submit = () => {
    setErrors([]);
    if (userName.trim().length < 3)
      return setErrors([t("auth.usernamePlaceholder")]);
    if (!isPasswordValid(password)) {
      setTouched(true);
      return setErrors(failingPasswordMessages(password, t));
    }
    if (password !== confirm) return setErrors([t("auth.passwordMismatch")]);
    register.mutate();
  };

  return (
    <AuthScreen
      eyebrow={t("auth.registerEyebrow")}
      title={t("auth.registerTitle")}
    >
      <Notice kind="error" messages={errors} />
      <TextField
        label={t("auth.username")}
        value={userName}
        onChangeText={setUserName}
        placeholder={t("auth.usernamePlaceholder")}
        autoComplete="username-new"
        textContentType="username"
        maxLength={50}
      />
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
        onChangeText={(v) => {
          setPassword(v);
          setTouched(true);
        }}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <PasswordChecklist password={password} touched={touched} />
      <TextField
        label={t("auth.confirmPassword")}
        password
        value={confirm}
        onChangeText={setConfirm}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Button
        label={t("auth.submit")}
        loading={register.isPending}
        onPress={submit}
      />
      <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>
        {t("auth.haveAccount")}{" "}
        <Link
          href="/profile/login"
          style={{ color: colors.accentText, fontWeight: "600" }}
        >
          {t("nav.login")}
        </Link>
      </Text>
    </AuthScreen>
  );
}
