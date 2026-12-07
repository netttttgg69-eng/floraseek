export const languages = [
  { code: "en", name: "English", prefix: "" },
  { code: "fr", name: "Français", prefix: "/fr" },
  { code: "zh-Hans", name: "简体中文", prefix: "/zh-hans" },
];

export function splitLanguage(pathname) {
  const language = languages.find(({ prefix }) => prefix && (pathname === prefix || pathname.startsWith(prefix + "/")));
  return { locale: language?.code || "en", path: pathname.slice(language?.prefix.length || 0) || "/" };
}

export function localizedPath(locale, path) {
  return (languages.find(({ code }) => code === locale)?.prefix || "") + path;
}

// Static hosts may expose a prerendered document by its filename.
export function cleanDocumentPath(pathname) {
  if (!pathname.endsWith("/index.html")) return pathname;
  const { locale, path } = splitLanguage(pathname);
  return localizedPath(locale, path.slice(0, -"/index.html".length) || "/");
}

export function browserLanguage(tags = []) {
  for (const tag of tags) {
    try {
      const locale = new Intl.Locale(tag).maximize();
      const candidate = locale.language === "zh" ? "zh-" + locale.script : locale.language;
      if (languages.some(({ code }) => code === candidate)) return candidate;
    } catch { /* Skip malformed language tags. */ }
  }
  return "en";
}

export const preferenceKey = "floraseek.language";
export function initialLanguage(pathname) {
  // A shared or indexed URL must keep its language regardless of browser settings.
  return splitLanguage(pathname).locale;
}

// Restore an explicit choice only on a fresh visit to the bare homepage.
// Shared deep links and every prefixed URL always retain their own language.
export function preferredEntryPath(pathname, savedLanguage) {
  if (pathname !== "/" || !languages.some(({ code }) => code === savedLanguage)) return pathname;
  return localizedPath(savedLanguage, "/");
}
