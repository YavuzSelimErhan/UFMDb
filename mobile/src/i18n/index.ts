import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
import tr from "./locales/tr/translation.json";

const resources = { tr: { translation: tr } };
const device = getLocales()[0]?.languageCode ?? "tr";

i18n.use(initReactI18next).init({
  resources,
  lng: device in resources ? device : "tr",
  fallbackLng: "tr",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default i18n;
