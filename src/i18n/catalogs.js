// Loading the translation manifest is only necessary for translated routes.
const modules = import.meta.glob("./catalogs/*/*.json", { import: "default" });

export function loadSections(locale, sections) {
  return Promise.all(sections.map(section => {
    const load = modules[`./catalogs/${locale}/${section}.json`];
    if (!load) throw new Error(`Missing translation catalog: ${locale}/${section}`);
    return load();
  }));
}
