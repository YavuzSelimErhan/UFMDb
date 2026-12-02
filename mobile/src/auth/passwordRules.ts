export const PASSWORD_MIN_LENGTH = 8;

export const passwordRules = [
  {
    test: (p: string) => p.length >= PASSWORD_MIN_LENGTH,
    messageKey: "auth.passwordRuleLength",
  },
  {
    test: (p: string) => /[A-Z]/.test(p),
    messageKey: "auth.passwordRuleUppercase",
  },
  {
    test: (p: string) => /[0-9]/.test(p),
    messageKey: "auth.passwordRuleDigit",
  },
];

export const isPasswordValid = (p: string) =>
  passwordRules.every((r) => r.test(p));

export const failingPasswordMessages = (p: string, t: (k: string) => string) =>
  passwordRules.filter((r) => !r.test(p)).map((r) => t(r.messageKey));
