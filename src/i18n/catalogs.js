// Loading the translation manifest is only necessary for translated routes.
const modules = import.meta.glob("./catalogs/*/*.json", { import: "default" });

export function loadSections(locale, sections) {
  return Promise.all(sections.map(section => modules[`./catalogs/${locale}/${section}.json`]?.()));
}
