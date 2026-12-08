import { getPlantBySlug } from "../data/plants.js";
import { answerGuides } from "../data/answerGuides.js";

const cache = new Map();
const identity = makeTranslator({});
const profileLists = new Set(["/", "/finder", "/saved-plants", "/compare", "/flowers", "/plants", "/find-my-plant"]);

export async function loadLanguage(locale, pathname) {
  if (locale === "en") return identity;
  const path = pathname.replace(/\/+$/, "") || "/";
  const sections = ["interface", "names", "site-info"];
  if (answerGuides[path]) sections.push("answers");
  const plant = getPlantBySlug(path.replace(/^\/plants\//, ""));
  if (plant || profileLists.has(path)) sections.push("profiles");
  if (plant || path === "/finder" || path === "/compare") sections.push("finder");
  if (plant) sections.push("guide-" + plant.id);
  if (/^\/blog(?:\/|$)/.test(path)) sections.push("journal");
  const key = [locale, ...sections].join("/");
  if (!cache.has(key)) {
    const pending = import("./catalogs.js").then(({ loadSections }) => loadSections(locale, sections));
    cache.set(key, pending.then(parts => makeTranslator(Object.assign({}, ...parts), locale)).catch(error => {
      cache.delete(key);
      throw error;
    }));
  }
  return cache.get(key);
}

function makeTranslator(messages, locale) {
  return function translate(value, variables) {
    if (typeof value !== "string") return value;
    const key = value.trim();
    const template = Object.hasOwn(messages, key) ? messages[key] : key;
    const result = variables ? template.replace(/\{(\w+)\}/g, (token, name) => variables[name] ?? token) : template;
    // English inline article fragments carry word-boundary spaces. Chinese
    // fragments supply their own punctuation and should join without those gaps.
    if (locale === "zh-Hans") return result;
    return value.replace(/\S[\s\S]*\S|\S/, () => result);
  };
}
