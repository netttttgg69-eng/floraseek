import { getPlantBySlug } from "../data/plants.js";
import { answerGuides } from "../data/answerGuides.js";

const cache = new Map();
const identity = makeTranslator([]);
const profileLists = new Set(["/", "/finder", "/saved-plants", "/compare", "/flowers", "/plants", "/find-my-plant"]);

export async function loadLanguage(locale, pathname) {
  if (locale === "en") return identity;
  const path = pathname.replace(/\/+$/, "") || "/";
  const sections = ["interface", "names", "site-info"];
  if (path === "/floraview") sections.push("designs");
  if (path === "/my-garden") sections.push("garden", "doctor");
  if (answerGuides[path]) sections.push("answers");
  const plant = getPlantBySlug(path.replace(/^\/plants\//, ""));
  if (plant || profileLists.has(path)) sections.push("profiles");
  if (plant || path === "/finder" || path === "/compare") sections.push("finder");
  if (plant) sections.push("guide-" + plant.id);
  if (/^\/blog(?:\/|$)/.test(path)) sections.push("journal");
  const key = [locale, ...sections].join("/");
  if (!cache.has(key)) {
    const pending = import("./catalogs.js").then(({ loadSections }) => loadSections(locale, sections));
    cache.set(key, pending.then(parts => makeTranslator(parts.reverse(), locale)).catch(error => {
      cache.delete(key);
      throw error;
    }));
  }
  return cache.get(key);
}

// Keep references to shared dictionaries. Later sections override earlier ones,
// so look up the guide first without copying every message for every plant.
function makeTranslator(sections, locale) {
  return function translate(value, variables) {
    if (typeof value !== "string") return value;
    const key = value.trim();
    let template = key;
    for (const messages of sections) {
      if (Object.hasOwn(messages, key)) {
        template = messages[key];
        break;
      }
    }
    const result = variables ? template.replace(/\{(\w+)\}/g, (token, name) => variables[name] ?? token) : template;
    // English inline article fragments carry word-boundary spaces. Chinese
    // fragments supply their own punctuation and should join without those gaps.
    if (locale === "zh-Hans") return result;
    return value.replace(/\S[\s\S]*\S|\S/, () => result);
  };
}
