import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Chaque namespace est un fichier séparé sous locales/{lang}/{namespace}.json
// (ex: locales/fr/hrEmployees.json, locales/en/hrEmployees.json). Ils sont
// découverts automatiquement ici via import.meta.glob : ajouter un nouveau
// namespace ne demande donc jamais de modifier ce fichier, seulement de
// déposer les deux fichiers JSON (fr + en) correspondants.
const frModules = import.meta.glob("./locales/fr/*.json", { eager: true }) as Record<
  string,
  { default: Record<string, unknown> }
>;
const enModules = import.meta.glob("./locales/en/*.json", { eager: true }) as Record<
  string,
  { default: Record<string, unknown> }
>;

function namespaceFromPath(path: string): string {
  const match = path.match(/\/([^/]+)\.json$/);
  return match ? match[1] : path;
}

function buildResourceBundle(modules: Record<string, { default: Record<string, unknown> }>) {
  const bundle: Record<string, Record<string, unknown>> = {};
  for (const path in modules) {
    bundle[namespaceFromPath(path)] = modules[path].default;
  }
  return bundle;
}

export const NAMESPACES = Object.keys(buildResourceBundle(frModules));

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: buildResourceBundle(frModules),
      en: buildResourceBundle(enModules),
    },
    ns: NAMESPACES,
    defaultNS: "common",
    fallbackLng: "fr",
    supportedLngs: ["fr", "en"],
    // The keys are French sentences: a ":" or a "." in one is punctuation, and
    // splitting on it made labels such as "Employé:" come out empty.
    nsSeparator: false,
    keySeparator: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // Only what the user picked in the interface. "navigator" used to come
      // next, which started the app in English on any English-locale browser
      // even though the product and the client are French-speaking: with
      // nothing stored, fallbackLng ("fr") applies.
      order: ["localStorage"],
      caches: ["localStorage"],
      lookupLocalStorage: "securehr_language",
    },
  });

export default i18n;
