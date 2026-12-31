// The same curated values drive profile facts, comparisons and Finder filters.
export const plantFactFields = [
  ["sunlight", "Sunlight"], ["water", "Water requirements"],
  ["height", "Mature height", "cm"], ["width", "Mature width", "cm"],
  ["temperature", "Daytime growing temperature", "°C"], ["speed", "Growth speed"],
  ["wateringFrequency", "Seasonal watering frequency"], ["humidity", "Humidity"],
  ["soil", "Soil type"], ["ph", "Soil pH"],
  ["frost", "Frost tolerance"], ["drought", "Drought tolerance"], ["wind", "Wind tolerance"],
  ["plantType", "Plant type"], ["nativeRegion", "Native region"],
  ["habit", "Growth habit"], ["foliage", "Evergreen or deciduous"], ["lifespan", "Lifespan"],
  ["maintenance", "Maintenance requirements"], ["fertiliser", "Fertiliser requirements"], ["pruning", "Pruning requirements"],
  ["propagationDifficulty", "Propagation difficulty"], ["pests", "Pest susceptibility"],
  ["placement", "Indoor or outdoor"], ["location", "Room or location"], ["container", "Container suitability"],
  ["season", "Flowering season"], ["flowerColour", "Flower colour"], ["fragrance", "Fragrance"],
  ["leafColour", "Leaf colour"], ["leafShape", "Leaf shape"], ["wildlife", "Wildlife attraction"],
  ["edibility", "Edible parts"], ["catSafety", "Cat safety"], ["dogSafety", "Dog safety"], ["humanToxicity", "Human toxicity"],
];

export function plantFactText(values, unit, t = value => value, locale = "en") {
  if (!values?.length) return t("Unknown");
  if (unit) {
    const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return [...new Set(values.map(value => format.format(value)))].join("–") + " " + unit;
  }
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(values.map(value => t(value)));
}
