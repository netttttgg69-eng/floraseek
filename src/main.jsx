import { applyPageMetadata, origin, pageMetadata } from "./utils/meta.js";
import { restorePreferences } from "./utils/restorePreferences.js";
import React, { startTransition, useSyncExternalStore } from "react";
import ReactDOM from "react-dom/client";
import { Router } from "react-router-dom";
import { createBrowserHistory } from "@remix-run/router";
import { loadToolPage, loadPlantProfile } from "./toolRoutes.js";
import App from "./App.jsx";
import { LanguageContext } from "./i18n/context.js";
import { cleanDocumentPath, languages, localizedPath, preferenceKey, preferredEntryPath, splitLanguage } from "./i18n/languages.js";
import { loadLanguage } from "./i18n/resources.js";
import "./styles/index.css";
import "./styles/finder.css";
import "./styles/floraview.css";

restorePreferences(origin);
const history = createBrowserHistory({ v5Compat: true });
const initial = history.location;
let entryPath = cleanDocumentPath(initial.pathname);
try { entryPath = preferredEntryPath(entryPath, localStorage.getItem(preferenceKey)); } catch { /* Storage is optional. */ }
if (entryPath !== initial.pathname) {
  history.replace({ pathname: entryPath, search: initial.search, hash: initial.hash }, initial.state);
}

function switchLanguage(next) {
  if (!languages.some(({ code }) => code === next)) return;
  const { pathname, search, hash, state } = history.location;
  const { locale, path } = splitLanguage(pathname);
  try { localStorage.setItem(preferenceKey, next); } catch { /* Still switch for this visit. */ }
  if (next !== locale) history.push(localizedPath(next, path) + search + hash, state);
}

let snapshot;
const subscribers = new Set();
let revision = 0;
async function update() {
  const request = ++revision;
  const { action, location } = history;
  // Finder inputs read their current value from the query string. Update that
  // value before the next keystroke without rebuilding unchanged page metadata.
  if (snapshot?.location.pathname === location.pathname) {
    snapshot = { ...snapshot, action, location };
    subscribers.forEach(fn => fn());
    return;
  }
  const { locale, path } = splitLanguage(location.pathname);
  const [t, ToolPage, plantProfile] = await Promise.all([loadLanguage(locale, path), loadToolPage(path), loadPlantProfile(path)]);
  if (request !== revision) return;
  document.documentElement.lang = locale;
  applyPageMetadata(pageMetadata(path, locale, t, plantProfile?.taxon));
  snapshot = { action, location, ToolPage, plantProfile, language: { locale, t, switchLanguage } };
  startTransition(() => subscribers.forEach(fn => fn()));
}
function subscribe(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}
export default function Website() {
  const { action, location, language, ToolPage, plantProfile } = useSyncExternalStore(subscribe, () => snapshot);
  return (
    <LanguageContext.Provider value={language}>
      <Router basename={localizedPath(language.locale, "/")} location={location} navigator={history} navigationType={action}>
        <App ToolPage={ToolPage} plantProfile={plantProfile} />
      </Router>
    </LanguageContext.Provider>
  );
}
history.listen(update);
update().then(() => ReactDOM.createRoot(document.getElementById("root")).render(<Website />));
