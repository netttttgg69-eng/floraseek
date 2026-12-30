// Only show seasonal qualifiers when explicitly selected on this specimen.
// Keep the original value, source and taxon together. No frequency is inferred.
export function careEvidence(evidence, type, { season, growth }) {
  const keys = { water: ["water", "wateringFrequency"], feed: ["fertiliser"], other: ["maintenance"] };
  const entries = [];
  for (const key of keys[type]) {
    for (const { source, taxon, values } of evidence?.[key] ?? []) {
      const relevant = values.filter(value => {
        if (value === "Less often in winter") return season === "winter";
        if (value === "Less often during dormancy" || value === "Withhold during dormancy") return growth === "dormant";
        if (value === "Feed during active growth" || value === "Keep wet during growth") return growth === "active";
        return true;
      });
      if (!relevant.length) continue;
      const same = entries.find(entry => entry.source === source && entry.taxon === taxon);
      if (same) same.values = [...new Set([...same.values, ...relevant])];
      else entries.push({ source, taxon, values: relevant });
    }
  }
  return entries;
}
