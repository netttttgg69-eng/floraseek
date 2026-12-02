import { profiles } from "../data/discovery.js";
import { ALL_VALUE, filterOptions, labelFor } from "../data/plants.js";

export const quizQuestions = [
  {
    id: "spot",
    title: "Where will the plant grow?",
    fallbackValue: ALL_VALUE,
    options: [
      { label: "Indoors, in lower light", value: "dim" },
      { label: "Indoors, in bright indirect light", value: "bright" },
      { label: "Outside, in full sun", value: "sun" },
      { label: "Outside, in partial shade", value: "shade" },
      { label: "Not sure", value: ALL_VALUE },
    ],
  },
  {
    id: "climate",
    title: "Which climate best matches your location?",
    fallbackValue: "not-sure",
    options: [
      { label: "Temperate", value: "temperate" },
      { label: "Tropical", value: "tropical" },
      { label: "Subtropical", value: "subtropical" },
      { label: "Desert", value: "desert" },
      { label: "Continental", value: "continental" },
      { label: "Not sure", value: "not-sure" },
    ],
  },
  {
    id: "category",
    title: "What broad category interests you most?",
    fallbackValue: ALL_VALUE,
    options: filterOptions.category
      .filter((option) => option.value !== ALL_VALUE)
      .concat({ label: "No preference", value: ALL_VALUE }),
  },
  {
    id: "difficulty",
    title: "How difficult should your plant be to grow and keep alive?",
    fallbackValue: ALL_VALUE,
    options: [
      { label: "Easy", value: "easy" },
      { label: "Moderate", value: "moderate" },
      { label: "Hard", value: "hard" },
    ],
  },
];

export function getResolvedQuizAnswers(answers) {
  return quizQuestions.reduce((resolvedAnswers, question) => ({
    ...resolvedAnswers,
    [question.id]: answers[question.id] || question.fallbackValue,
  }), {});
}

const spots = {
  dim: ["Indoors", "Low indoor light", "Tolerates lower indoor light"],
  bright: ["Indoors", "Bright indirect light", "Suits a bright room with filtered light"],
  sun: ["Outdoors", "Full sun", "Suits a sunny outdoor spot"],
  shade: ["Outdoors", "Partial shade", "Suits a partly shaded outdoor spot"],
};

function assess({ plant, traits }, answers) {
  const reasons = [];
  const spot = spots[answers.spot];
  const outdoors = spot?.[0] === "Outdoors";
  if (spot && !(traits.placement?.includes(spot[0]) && traits.sunlight?.includes(spot[1]))) return null;
  if (plant.type === "technique" && answers.category !== "Techniques") return null;
  if (answers.category === "Techniques" && plant.type !== "technique") return null;
  const climateMatches = plant.climates.includes(answers.climate);
  if (outdoors && answers.climate !== "not-sure" && !climateMatches) return null;

  let score = 0;
  if (spot) reasons.push(spot[2]);
  if (answers.category === plant.category) {
    score += 6;
    reasons.push(`Matches your interest in ${plant.category.toLowerCase()}`);
  }
  if (answers.difficulty === plant.difficulty) {
    score += 5;
    reasons.push(`Fits your ${labelFor("difficulty", plant.difficulty).toLowerCase()} challenge preference`);
  }
  if (spot?.[0] !== "Indoors" && climateMatches) {
    score += 4;
    reasons.push(`Matches your ${labelFor("climate", answers.climate).toLowerCase()} climate`);
  }
  let caution;
  if (answers.difficulty !== ALL_VALUE && plant.difficulty !== answers.difficulty) {
    caution = "Its care level differs from your preference.";
  } else if (traits.catSafety?.includes("Toxic") || traits.dogSafety?.includes("Toxic")) {
    caution = "Check the pet toxicity details before choosing a spot.";
  } else if (traits.humidity?.includes("High humidity preferred")) {
    caution = "Dry indoor air can be a challenge.";
  } else if (traits.water?.includes("Allow to dry between waterings")) {
    caution = "Let the mix dry between waterings.";
  } else if (traits.water?.includes("Keep evenly moist")) {
    caution = "Check moisture regularly so the root zone stays evenly moist.";
  } else if (traits.maintenance?.includes("High maintenance")) {
    caution = "Allow time for regular upkeep.";
  }
  if (!caution && traits.wateringFrequency?.includes("Less often in winter")) caution = "Water less often in winter.";
  if (!caution && traits.water?.includes("Reduce during slow growth")) caution = "Reduce watering when growth slows.";
  if (!caution && traits.water?.includes("Allow the surface to dry")) caution = "Wait until the soil surface dries before watering.";
  if (!reasons.length) reasons.push("Explore its growing guide to check the fit.");
  return { plant, score, reasons, caution };
}

export function getQuizRecommendations(answers, limit = 3) {
  const resolved = getResolvedQuizAnswers(answers);
  return profiles.map(profile => assess(profile, resolved)).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.plant.name.localeCompare(b.plant.name, "en"))
    .slice(0, limit);
}
