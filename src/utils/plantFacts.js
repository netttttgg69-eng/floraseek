// The same curated values drive profile facts, comparisons and Finder filters.
export const plantFactFields = [
  ["sunlight", "Sunlight"], ["water", "Water requirements"], ["wateringFrequency", "Seasonal watering frequency"],
  ["soil", "Soil type"], ["ph", "Soil pH"], ["temperature", "Daytime growing temperature", "°C"],
  ["humidity", "Humidity"], ["frost", "Frost tolerance"], ["drought", "Drought tolerance"], ["wind", "Wind tolerance"],
  ["height", "Mature height", "cm"], ["width", "Mature width", "cm"], ["speed", "Growth speed"],
  ["habit", "Growth habit"], ["foliage", "Evergreen or deciduous"], ["lifespan", "Lifespan"],
  ["maintenance", "Maintenance requirements"], ["fertiliser", "Fertiliser requirements"], ["pruning", "Pruning requirements"],
  ["propagationDifficulty", "Propagation difficulty"], ["pests", "Pest susceptibility"],
  ["catSafety", "Cat safety"], ["dogSafety", "Dog safety"], ["humanToxicity", "Human toxicity"],
  ["edibility", "Edible parts"], ["nativeRegion", "Native region"], ["placement", "Indoor or outdoor"],
  ["location", "Room or location"], ["container", "Container suitability"],
  ["season", "Flowering season"], ["flowerColour", "Flower colour"], ["fragrance", "Fragrance"],
  ["leafColour", "Leaf colour"], ["leafShape", "Leaf shape"], ["wildlife", "Wildlife attraction"],
];

export function plantFactText(values, unit, t = value => value, locale = "en") {
  if (!values?.length) return t("Unknown");
  if (unit) {
    const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return [...new Set(values.map(value => format.format(value)))].join("–") + " " + unit;
  }
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(values.map(value => t(value)));
}
