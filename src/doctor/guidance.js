import { fields, requireValid } from "../garden/validation.js";

// The version identifies both the questions and the interpretation of saved answers.
export const version = 1;
export const symptoms = {
  wilt: "Drooping or wilting",
  yellow: "Yellow leaves",
  drop: "Leaves falling",
  leggy: "Long gaps between leaves",
  pale: "Bleached patches",
  tips: "Brown leaf tips",
  other: "Something else",
};
export const context = {
  setting: { label: "Where is it growing?", options: { indoor: "Indoors in a pot", other: "Outdoors or another setting" } },
  moisture: { label: "How has the potting mix felt?", options: {
    dry: "Dry below the surface", wet: "Stays wet", mixed: "Conflicting readings", usual: "Neither wet nor dry",
  } },
  light: { label: "What light reaches the leaves?", options: {
    dim: "Mostly dim light", indirect: "Bright indirect light", direct: "Strong direct sun",
  } },
  pace: { label: "How is it changing?", options: {
    steady: "Stable or changing slowly", rapid: "Getting worse quickly or spreading",
  } },
};
export const crustLabel = "I see a crust around the pot rim or drainage holes.";
export const unknown = "Not sure";
export const emptyAnswers = () => ({
  symptoms: [], setting: "unknown", moisture: "unknown", light: "unknown", pace: "unknown", crust: false,
});

export function checkAnswers(answers) {
  fields(answers, Object.keys(emptyAnswers()));
  const signs = answers.symptoms;
  requireValid(Array.isArray(signs) && signs.length <= Object.keys(symptoms).length
    && new Set(signs).size === signs.length && signs.every(id => typeof id === "string" && Object.hasOwn(symptoms, id))
    && typeof answers.crust === "boolean");
  for (const [id, { options }] of Object.entries(context)) {
    const value = answers[id];
    requireValid(typeof value === "string" && (value === "unknown" || Object.hasOwn(options, value)));
  }
  return answers;
}

export const sources = {
  water: { label: "Maryland Extension · Watering indoor plants", url: "https://www.extension.umd.edu/resource/watering-indoor-plants" },
  excess: { label: "Maryland Extension · Excess moisture", url: "https://extension.umd.edu/resource/overwatered-indoor-plants" },
  light: { label: "Minnesota Extension · Indoor light", url: "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants" },
};

// Observation prompts only. Do not infer anything from the species, a
// photograph, a private note or an elapsed care interval.
const patterns = [
  {
    id: "dry", signs: ["wilt"], field: "moisture", value: "dry", source: "water",
    title: "Possible moisture shortage",
    explanation: "Wilting can occur when the mix dries out. A wet root zone can also cause wilting.",
    next: "Note whether the whole pot seems dry or only the top layer.",
  },
  {
    id: "wet", signs: ["wilt", "yellow", "drop"], field: "moisture", value: "wet", source: "excess",
    title: "Possible excess moisture",
    explanation: "A mix that stays wet can accompany wilting, yellowing or leaf loss. These signs have other causes too.",
    next: "Note how long the mix stays wet and whether water collects in the outer pot.",
  },
  {
    id: "dim", signs: ["leggy", "yellow", "drop"], field: "light", value: "dim", source: "light",
    title: "Possibly too little light",
    explanation: "Low light can coincide with stretched stems, fading leaves or leaf loss. Light needs vary by plant.",
    next: "Compare the spacing of new leaves with older growth and note the hours of daylight.",
  },
  {
    id: "sun", signs: ["pale"], field: "light", value: "direct", source: "light",
    title: "Possible light stress",
    explanation: "Strong light can bleach parts of a leaf. A pale patch alone cannot confirm the cause.",
    next: "Compare the sides facing the window and facing away. Note any recent change in exposure.",
  },
  {
    id: "salts", signs: ["tips"], field: "crust", value: true, source: "water",
    title: "Possible mineral buildup",
    explanation: "Brown tips and a crust around a pot can occur together when dissolved salts accumulate.",
    next: "Note where deposits appear and whether new leaves also develop brown tips.",
  },
];

export const messages = {
  review: "Guidance is under review. You can still record and inspect observations.",
  rapid: "Rapid or spreading changes need an individual assessment. This check cannot identify the cause.",
  outside: "This guide only covers indoor potted plants. It cannot assess this setting.",
  conflict: "The moisture readings disagree. Check whether they came from the same depth and time before drawing conclusions.",
  insufficient: "There is too little information to suggest a cause. Note the setting, visible changes and growing conditions.",
  unmatched: "These observations do not point to a supported pattern. Other causes are possible.",
  possible: "One pattern fits some of the observations. It cannot confirm the cause.",
  ambiguous: "Several patterns fit. These clues cannot tell which one matters most.",
};
export const escalation = "If the changes persist, spread or concern you, ask a local horticulturist or plant clinic for an assessment.";
export const urgent = "Contact a local plant clinic or horticulturist promptly. Note when the changes began and which plants are affected.";
export const followUp = "Record which leaves changed first and compare new and older growth over time.";

// Guidance is a development preview pending independent editorial sign-off.
// The private observation flow remains available without the interpretation.
export function previewHost(host) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(host);
}

export function assess(answers, preview) {
  const { setting, moisture, symptoms: signs, pace } = checkAnswers(answers);
  const outcome = (code, matches = []) => ({
    code, summary: messages[code], matches,
    escalation: code === "rapid" ? urgent : escalation,
  });
  if (!preview) return outcome("review");
  if (pace === "rapid") return outcome("rapid");
  if (setting === "other") return outcome("outside");
  if (moisture === "mixed") return outcome("conflict");
  if (setting !== "indoor" || !signs.length ||
      (moisture === "unknown" && answers.light === "unknown" && !answers.crust)) return outcome("insufficient");
  if (signs.includes("other")) return outcome("unmatched");
  const matches = [];
  for (const rule of patterns) {
    const observations = rule.signs.filter(id => signs.includes(id));
    if (!observations.length || answers[rule.field] !== rule.value) continue;
    const clue = rule.field === "crust" ? crustLabel : context[rule.field].options[rule.value];
    matches.push({ ...rule, evidence: [...observations.map(id => symptoms[id]), clue] });
  }
  if (!matches.length) return outcome("unmatched");
  return outcome(matches.length === 1 ? "possible" : "ambiguous", matches);
}
