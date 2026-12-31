import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.mjs";
import App from "./App.jsx";
import { loadToolPage, loadPlantProfile } from "./toolRoutes.js";
import { LanguageContext } from "./i18n/context.js";
import { languages, localizedPath } from "./i18n/languages.js";
import { loadLanguage } from "./i18n/resources.js";
import { canonicalPaths, origin, pageMetadata } from "./utils/meta.js";

import { plants } from "./data/plants.js";
export const legacyPaths = [...new Set(plants.flatMap(plant => plant.legacyPaths))].filter(path => !canonicalPaths.includes(path));

export { languages, localizedPath, canonicalPaths, origin };

export async function renderPage(path, locale) {
  const [t, ToolPage, plantProfile] = await Promise.all([loadLanguage(locale, path), loadToolPage(path), loadPlantProfile(path)]);
  const location = localizedPath(locale, path);
  const meta = pageMetadata(path, locale, t, plantProfile?.taxon);
  if (legacyPaths.includes(path)) return { meta, redirect: new URL(meta.canonical).pathname };
  const body = renderToString(
    <LanguageContext.Provider value={{ locale, t }}>
      <StaticRouter location={location} basename={localizedPath(locale, "/")}>
        <App ToolPage={ToolPage} plantProfile={plantProfile} />
      </StaticRouter>
    </LanguageContext.Provider>
  );
  return { body, meta };
}
