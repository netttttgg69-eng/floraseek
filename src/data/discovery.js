// The catalogue owns names, categories, climates and difficulty. Source-backed traits
// extend those same profiles by ID, keeping cultivar and guide scope attached.
import { filterOptions, getPlantSearchText, normalizeSearchQuery, plants } from "./plants.js";
import { botanyById } from "./discoveryBotany.js";
import { careById } from "./discoveryCare.js";
import { petsById } from "./discoveryPets.js";

import { indoorTraits } from "./discoveryIndoor.js";
import { cultivationById } from "./discoveryCultivation.js";
import { expansionTraits } from "./expansion/index.js";

export const UNKNOWN = "unknown";
export const sections = [
  { label: "Catalogue", keys: ["category", "plantType", "difficulty", "climate", "nativeRegion"] },
  { label: "Growing conditions", keys: ["sunlight", "water", "humidity", "wateringFrequency", "soil", "ph"] },
  { label: "Climate tolerance", keys: ["temperature", "frost", "drought", "wind"] },
  { label: "Space & placement", keys: ["placement", "location", "container", "height", "width"] },
  { label: "Flowers & foliage", keys: ["flowerColour", "season", "fragrance", "leafColour", "leafShape", "foliage"] },
  { label: "Growth & care", keys: ["habit", "speed", "lifespan", "pruning", "fertiliser", "pests", "maintenance", "propagationDifficulty"] },
  { label: "Safety & wildlife", keys: ["catSafety", "dogSafety", "humanToxicity", "wildlife", "edibility"] },
];

const names = {
  plantType: "Plant type", nativeRegion: "Native region", edibility: "Edible parts",
  maintenance: "Maintenance requirements", propagationDifficulty: "Propagation difficulty",
  category: "Category", difficulty: "Difficulty", climate: "Climate",
  sunlight: "Sunlight", water: "Water requirements", wateringFrequency: "Seasonal watering frequency", placement: "Indoor or outdoor",
  humidity: "Humidity", temperature: "Daytime growing temperature", soil: "Soil type", ph: "Soil pH",
  frost: "Frost tolerance", drought: "Drought tolerance", wind: "Wind tolerance",
  height: "Mature height", width: "Mature width", speed: "Growth speed",
  flowerColour: "Flower colour", leafColour: "Leaf colour", leafShape: "Leaf shape",
  season: "Flowering season", habit: "Growth habit", foliage: "Evergreen or deciduous",
  catSafety: "Cat safety", dogSafety: "Dog safety", humanToxicity: "Human toxicity",
  pruning: "Pruning requirements", fertiliser: "Fertiliser requirements", pests: "Pest susceptibility",
  lifespan: "Lifespan", location: "Room or location", container: "Container suitability",
  wildlife: "Wildlife attraction", fragrance: "Fragrance",
};
const units = { height: "cm", width: "cm", temperature: "°C" };

export const profiles = plants.map(plant => {
  const records = [botanyById[plant.id], careById[plant.id], petsById[plant.id], cultivationById[plant.id], indoorTraits[plant.id], expansionTraits[plant.id]].filter(Boolean);
  const traits = { category: [plant.category], difficulty: [plant.difficulty], climate: plant.climates };
  const evidence = {};
  for (const record of records) {
    for (const [key, values] of Object.entries(record.traits)) {
      traits[key] = units[key] ? values : [...new Set([...(traits[key] || []), ...values])];
      const source = record.sourceByTrait?.[key] || record.source;
      const citations = evidence[key] ??= [];
      const existing = citations.find(item => item.source === source && item.taxon === record.taxon);
      if (existing) existing.values = [...new Set([...existing.values, ...values])];
      else citations.push({ taxon: record.taxon, source, values });
    }
  }
  return { plant, traits, evidence, taxon: records[0]?.taxon };
});

const profileById = new Map(profiles.map(profile => [profile.plant.id, profile]));
export function getProfileById(id) {
  return profileById.get(id);
}

function optionKey(label) {
  return normalizeSearchQuery(label).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const facets = Object.fromEntries(Object.entries(names).map(([key, label]) => {
  const unit = units[key];
  const known = profiles.flatMap(({ traits }) => traits[key] || []);
  const options = filterOptions[key]?.filter(option => option.value !== "all") ||
    (unit ? [] : [...new Set(known)].sort().map(value => ({ value: optionKey(value), label: value })));
  if (key === "placement") options.push(
    { value: "balcony", label: "Balcony (outdoor containers)" },
    { value: "garden", label: "Garden (documented garden sites)" },
  );
  if (profiles.some(({ plant, traits }) => plant.type !== "technique" && !traits[key])) options.push({ value: UNKNOWN, label: "Unknown" });
  return [key, { key, label, unit, options, labels: Object.fromEntries(options.map(o => [o.value, o.label])) }];
}));

function valuesFor(profile, key) {
  const values = profile.traits[key];
  if (!values) return profile.plant.type === "technique" ? [] : [UNKNOWN];
  return filterOptions[key] ? values : values.map(optionKey);
}

// Pre-index the categorical values once. Numeric intervals retain their original units.
for (const profile of profiles) {
  profile.index = Object.fromEntries(Object.keys(names).filter(key => !units[key]).map(key => [key, valuesFor(profile, key)]));
  // Space shortcuts combine existing evidence without changing the botanical record.
  const { placement, container, location } = profile.index;
  if (placement.includes("outdoors") && container.includes("suitable-for-containers")) placement.push("balcony");
  if (location.some(site => site.split("-").includes("garden"))) placement.push("garden");
}

function bound(params, name, unit) {
  const raw = params.get(name)?.trim();
  if (!raw || !/^-?\d+(?:\.\d+)?$/.test(raw)) return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && (unit === "°C" || value >= 0) ? value : undefined;
}

export function readSelections(params) {
  const selected = {};
  for (const { key, unit, labels } of Object.values(facets)) {
    const values = [...new Set(params.getAll(key))].filter(v => Object.hasOwn(labels, v));
    const min = unit ? bound(params, key + "Min", unit) : undefined;
    const max = unit ? bound(params, key + "Max", unit) : undefined;
    if (values.length || min !== undefined || max !== undefined) selected[key] = { values, min, max };
  }
  return selected;
}

export function clearSelections(params) {
  const next = new URLSearchParams(params);
  next.delete("q");
  for (const { key, unit } of Object.values(facets)) {
    next.delete(key);
    if (unit) {
      next.delete(key + "Min");
      next.delete(key + "Max");
    }
  }
  return next;
}

export function toggleSelection(params, key, value) {
  const next = new URLSearchParams(params);
  const values = new Set(next.getAll(key));
  if (!values.delete(value)) values.add(value);
  next.delete(key);
  values.forEach(v => next.append(key, v));
  return next;
}

function matches(profile, key, selection) {
  const { values, min, max } = selection;
  if (!units[key]) return values.some(value => profile.index[key].includes(value));
  const interval = profile.traits[key];
  if (!interval) return profile.plant.type !== "technique" && values.includes(UNKNOWN);
  if (min === undefined && max === undefined) return false;
  if (min > max) return false;
  if (key === "temperature") {
    return [min, max].filter(n => n !== undefined).every(n => n >= interval[0] && n <= interval[1]);
  }
  // A plant whose documented maximum exceeds the available space cannot fit reliably.
  return (min === undefined || interval[1] >= min) && (max === undefined || interval[1] <= max);
}

export function buildSearchIndex(t = value => value) {
  return profiles.map(({ plant, evidence, traits }) => {
    const taxa = [...new Set(Object.values(evidence).flat().map(record => record.taxon).filter(Boolean))];
    const values = Object.entries(traits).filter(([key]) => !units[key]).flatMap(([, vals]) => vals);
    return {
      names: [plant.name, t(plant.name), plant.scientificName || "", ...(plant.alternativeNames || []).flatMap(name => [name, t(name)]), ...taxa].filter(Boolean).map(normalizeSearchQuery),
      text: [getPlantSearchText(plant, t), normalizeSearchQuery([...taxa, ...values, ...values.map(v => t(v))].join(" "))].join(" "),
    };
  });
}

// In a safety query, both the animal and the classification must match a
// documented fact. A substring match on “toxic” would also find “non-toxic”.
function parseSearch(query) {
  let phrase = normalizeSearchQuery(query);
  const safety = [];
  // Chinese has no word boundaries; keep animal safety as a structured match.
  // In particular, “无毒” must never match “有毒” or an unknown classification.
  for (const [pattern, value] of [
    [/(?:对)?(猫咪|猫|狗狗|狗|宠物)\s*(?:有毒|不安全|不友好)/g, "toxic"],
    [/(?:对)?(猫咪|猫|狗狗|狗|宠物)\s*(?:无毒|安全|友好)/g, "non-toxic"],
  ]) {
    phrase = phrase.replace(pattern, (_, animal) => {
      if (animal.startsWith("猫") || animal === "宠物") safety.push(["catSafety", value]);
      if (animal.startsWith("狗") || animal === "宠物") safety.push(["dogSafety", value]);
      return " ";
    });
  }
  const rules = [
    [/\b(?:not safe|unsafe) (?:for|around) (cats?|dogs?|pets?)\b/g, "toxic"],
    [/\b(?:not toxic|non[- ]?toxic|safe) (?:to|for|around) (cats?|dogs?|pets?)\b/g, "non-toxic"],
    [/\b(cat|dog|pet)[ -](?:safe|friendly)\b/g, "non-toxic"],
    [/\btoxic (?:to|for) (cats?|dogs?|pets?)\b/g, "toxic"],
    [/\bnon toxique pour les (chats|chiens)\b/g, "non-toxic"],
    [/\btoxique pour les (chats|chiens)\b/g, "toxic"],
  ];
  for (const [pattern, value] of rules) {
    phrase = phrase.replace(pattern, (_, animal) => {
      if (/^(cat|chat|pet)/.test(animal)) safety.push(["catSafety", value]);
      if (/^(dog|chien|pet)/.test(animal)) safety.push(["dogSafety", value]);
      return " ";
    });
  }
  return { phrase: phrase.trim(), safety };
}

export function discover(selected, query, searchIndex) {
  const { phrase, safety } = parseSearch(query);
  const terms = phrase.split(/\s+/).filter(Boolean);
  const exactName = phrase && searchIndex.some(doc => doc.names.includes(phrase));
  const results = [];
  const counts = Object.fromEntries(Object.keys(facets).map(key => [key, {}]));
  const entries = Object.entries(selected);
  profiles.forEach((profile, i) => {
    if (!safety.every(([key, value]) => profile.index[key].includes(value))) return;
    const doc = searchIndex[i];
    if (exactName ? !doc.names.includes(phrase) : !terms.every(term => doc.text.includes(term))) return;
    const missed = entries.filter(([key, selection]) => !matches(profile, key, selection));
    if (!missed.length) results.push(profile);
    if (missed.length > 1) return;
    // Each facet's counts honour the other facets, so alternatives stay discoverable.
    for (const key of missed.length ? [missed[0][0]] : Object.keys(facets)) {
      const values = profile.index[key] || (profile.traits[key] || profile.plant.type === "technique" ? [] : [UNKNOWN]);
      for (const value of values) counts[key][value] = (counts[key][value] || 0) + 1;
    }
  });
  const searchSelections = Object.fromEntries(safety.map(([key, value]) => [key, { values: [value] }]));
  return { results, counts, searchSelections };
}

export function formatInterval(interval, unit, locale) {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const [low, high] = interval.map(n => format.format(n));
  return (low === high ? low : low + "–" + high) + " " + unit;
}
