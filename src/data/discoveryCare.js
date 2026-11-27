import { growingGuides } from "./guides/index.js";

// Hand-indexed cultivation advice for the plant treated in each growing guide.
// Membership is explicit: a missing value is unknown, including for techniques.
// Placement outdoors assumes an appropriate climate (or a frost-free season).
const careGroups = {
  placement: {
    Indoors: `
      snake-plant peace-lily spider-plant zz-plant chinese-evergreen monstera-deliciosa fiddle-leaf-fig orchid
      pothos anthurium jade-plant croton boston-fern areca-palm rubber-plant calathea prayer-plant dracaena
      heartleaf-philodendron bird-of-paradise dieffenbachia cast-iron-plant schefflera parlor-palm pilea
      peperomia ponytail-palm english-ivy yucca-cane string-of-pearls christmas-cactus aloe-vera kalanchoe
      haworthia burros-tail panda-plant gasteria elephant-bush
    `,
    Outdoors: `
      sunflower rose tulip lavender basil water-lily strawberry-plant hibiscus marigold hydrangea dahlia geranium
      sedum agave japanese-maple magnolia camellia olive-tree gardenia mint rosemary tomato-plant blueberry-bush
      chilli-pepper-plant peony zinnia daffodil iris petunia snapdragon cosmos chrysanthemum poppy foxglove
      bird-of-paradise cast-iron-plant yucca-cane hens-and-chicks prickly-pear-cactus jacaranda cherry-blossom-tree
      lilac azalea rhododendron bottlebrush frangipani crepe-myrtle dogwood juniper boxwood holly oleander
      weeping-willow forsythia parsley coriander thyme oregano sage lettuce cucumber-plant raspberry-bush lemon-tree
      elephant-bush kalanchoe boston-fern
    `,
  },
  water: {
    "Allow to dry between waterings": `
      aloe-vera cactus snake-plant zz-plant kalanchoe echeveria haworthia ponytail-palm sedum lithops burros-tail
      panda-plant flapjack-plant hens-and-chicks elephant-bush oregano thyme frangipani resurrection-plant jade-plant
    `,
    "Allow the surface to dry": `
      peace-lily chinese-evergreen monstera-deliciosa fiddle-leaf-fig pothos anthurium areca-palm geranium
      heartleaf-philodendron string-of-pearls dieffenbachia schefflera parlor-palm pilea peperomia yucca-cane
      sensitive-plant basil sage christmas-cactus spider-plant rubber-plant petunia lemon-tree
    `,
    "Keep evenly moist": `
      croton boston-fern hibiscus marigold hydrangea calathea prayer-plant dracaena japanese-maple
      magnolia camellia gardenia mint blueberry-bush chilli-pepper-plant snapdragon foxglove
      cherry-blossom-tree azalea rhododendron dogwood weeping-willow coriander lettuce cucumber-plant
      tomato-plant raspberry-bush pitcher-plant parsley
    `,
    "Little once established": `lavender rosemary olive-tree juniper oleander prickly-pear-cactus sedum thyme bottlebrush`,
    "Keep wet during growth": `venus-flytrap sundew butterwort`,
    "Submerged roots": "water-lily",
    "Water during dry spells": `
      sunflower rose tulip dahlia peony daffodil cosmos chrysanthemum strawberry-plant lilac jacaranda
      crepe-myrtle boxwood holly forsythia
    `,
    "Reduce during slow growth": `
      bird-of-paradise cast-iron-plant gasteria welwitschia spider-plant zz-plant jade-plant frangipani
      croton prayer-plant dracaena christmas-cactus aloe-vera snake-plant
    `,
    "Withhold during dormancy": "aeonium corpse-flower lithops",
    "Let the medium nearly dry": "orchid staghorn-fern",
    "Water the mount or foliage": "air-plant staghorn-fern",
  },
  sunlight: {
    "Bright indirect light": `
      snake-plant peace-lily spider-plant zz-plant chinese-evergreen monstera-deliciosa fiddle-leaf-fig
      orchid pothos anthurium boston-fern rubber-plant calathea prayer-plant dracaena heartleaf-philodendron
      haworthia string-of-pearls dieffenbachia schefflera parlor-palm pilea peperomia english-ivy panda-plant
      gasteria christmas-cactus air-plant staghorn-fern pitcher-plant corpse-flower
    `,
    "Low indoor light": "snake-plant peace-lily cast-iron-plant heartleaf-philodendron parlor-palm rubber-plant",
    "Full sun": `
      sunflower lavender basil tulip agave sedum olive-tree rosemary tomato-plant blueberry-bush chilli-pepper-plant
      zinnia cosmos jacaranda cherry-blossom-tree lilac bottlebrush crepe-myrtle juniper oleander forsythia
      thyme sage prickly-pear-cactus hens-and-chicks
    `,
    "Partial shade": "camellia gardenia azalea mint parsley holly",
    "Dappled shade": "hydrangea japanese-maple rhododendron",
  },
  humidity: {
    "Low humidity tolerated": "jade-plant chinese-evergreen heartleaf-philodendron rubber-plant",
    "Moderate humidity": "chinese-evergreen peace-lily fiddle-leaf-fig rubber-plant",
    "High humidity preferred": `
      boston-fern areca-palm anthurium calathea prayer-plant dieffenbachia pitcher-plant corpse-flower
      heartleaf-philodendron monstera-deliciosa
    `,
  },
  wind: {
    "Sheltered site": "hibiscus japanese-maple magnolia camellia rhododendron boxwood holly sensitive-plant",
    "Wind tolerant": "hens-and-chicks lilac",
  },
  frost: {
    "Frost tender": `
      croton basil hibiscus marigold dahlia geranium tomato-plant chilli-pepper-plant zinnia bird-of-paradise
      string-of-pearls kalanchoe panda-plant flapjack-plant aeonium elephant-bush frangipani cucumber-plant
      orchid
    `,
    "Tolerates light frost": "lettuce",
    "Frost hardy": "hens-and-chicks japanese-maple lilac weeping-willow",
  },
  container: {
    "Suitable for containers": `
      rose tulip lavender cactus aloe-vera snake-plant peace-lily spider-plant zz-plant chinese-evergreen
      monstera-deliciosa fiddle-leaf-fig orchid pitcher-plant welwitschia corpse-flower pothos anthurium
      kalanchoe jade-plant croton boston-fern basil areca-palm water-lily strawberry-plant hibiscus marigold
      geranium rubber-plant calathea prayer-plant dracaena heartleaf-philodendron echeveria haworthia
      string-of-pearls agave japanese-maple camellia olive-tree gardenia mint rosemary blueberry-bush venus-flytrap
      sundew sensitive-plant resurrection-plant butterwort petunia bird-of-paradise dieffenbachia cast-iron-plant
      schefflera parlor-palm pilea peperomia ponytail-palm english-ivy yucca-cane lithops burros-tail panda-plant
      flapjack-plant aeonium hens-and-chicks gasteria elephant-bush christmas-cactus prickly-pear-cactus azalea
      bottlebrush frangipani oleander coriander thyme sage cucumber-plant lemon-tree
    `,
    "Requires a living host": "rafflesia",
  },
  location: {
    "Hanging basket": "spider-plant boston-fern heartleaf-philodendron string-of-pearls burros-tail staghorn-fern pothos",
    Windowsill: "ponytail-palm orchid jade-plant",
    "Window box": "geranium basil",
    Bathroom: "peace-lily",
    Greenhouse: "welwitschia corpse-flower pitcher-plant orchid",
    Pond: "water-lily",
    "Pond edge": "weeping-willow",
    "Rock garden": "hens-and-chicks juniper prickly-pear-cactus sedum",
    "Kitchen garden": `
      basil strawberry-plant mint rosemary tomato-plant blueberry-bush chilli-pepper-plant
      parsley coriander thyme oregano sage lettuce cucumber-plant raspberry-bush lemon-tree
    `,
    "Garden border": `
      sunflower rose tulip lavender marigold hydrangea dahlia peony zinnia daffodil iris petunia snapdragon
      cosmos chrysanthemum poppy foxglove forsythia
    `,
    "Mounted display": "air-plant staghorn-fern",
    "Specialist collection": "rafflesia welwitschia corpse-flower",
  },
  pruning: {
    "Remove spent flowers": `
      tulip lavender peace-lily anthurium kalanchoe marigold dahlia geranium peony zinnia daffodil snapdragon
      cosmos poppy foxglove sundew water-lily
    `,
    "Trim to shape": `
      lavender jade-plant fiddle-leaf-fig croton rubber-plant monstera-deliciosa pothos heartleaf-philodendron
      sedum rosemary hibiscus geranium petunia chrysanthemum schefflera peperomia english-ivy elephant-bush
      bottlebrush juniper holly oleander thyme sage mint basil
    `,
    "Remove damaged growth": `
      rose boston-fern japanese-maple magnolia camellia bird-of-paradise cast-iron-plant parlor-palm yucca-cane
      crepe-myrtle oleander venus-flytrap staghorn-fern
    `,
    "Seasonal pruning": "rose hydrangea blueberry-bush lilac azalea forsythia raspberry-bush",
    "Thin crowded branches": "lilac crepe-myrtle boxwood forsythia olive-tree",
  },
  fertiliser: {
    "Light feeding": "peace-lily zz-plant orchid anthurium calathea parlor-palm burros-tail christmas-cactus air-plant cosmos",
    "Feed during active growth": `
      spider-plant corpse-flower geranium bird-of-paradise dieffenbachia frangipani lemon-tree boston-fern rubber-plant
    `,
    "Aquatic plant feed": "water-lily",
    "Avoid ordinary fertiliser": "venus-flytrap sundew butterwort pitcher-plant",
    "Feed if needed": "rose gardenia tomato-plant azalea",
  },
};

// Some profile names describe many unrelated plants or a group of cultivars.
// Bind their care to the subject actually discussed by the site's growing guide.
const guideScopes = {
  rose: "Rosa (garden roses)",
  "chinese-evergreen": "Aglaonema",
  welwitschia: "Welwitschia mirabilis",
  "corpse-flower": "Amorphophallus titanum",
  geranium: "Pelargonium (tender bedding plants)",
  sundew: "Drosera capensis",
  "sensitive-plant": "Mimosa pudica",
  "resurrection-plant": "Selaginella lepidophylla",
  butterwort: "Pinguicula primuliflora",
  peony: "Paeonia (herbaceous peonies)",
  "water-lily": "Nymphaea (hardy water lilies)",
  chrysanthemum: "Chrysanthemum × morifolium (garden mums)",
  "flapjack-plant": "Kalanchoe luciae",
  aeonium: "Aeonium arboreum",
  gasteria: "Gasteria bicolor var. liliputana",
  "elephant-bush": "Portulacaria afra",
  frangipani: "Plumeria",
  rafflesia: "Rafflesia speciosa",
};

const clemson = "https://hgic.clemson.edu/factsheet/";
// Recommended air temperatures for daytime or active growth, rounded to °C.
// Dormancy, germination, nighttime and minimum survival figures are excluded.
const temperatures = {
  "chinese-evergreen": [[20, 27], clemson + "chinese-evergreen-aglaonema-care-cultivation-growing-guide/"],
  "peace-lily": [[20, 29], clemson + "peace-lily/"],
  "rubber-plant": [[24, 27], clemson + "rubber-plant/"],
  "monstera-deliciosa": [[16, 29], growingGuides["monstera-deliciosa"].references[0].url],
  "jade-plant": [[18, 24], clemson + "jade-plant/"],
  "spider-plant": [[18, 24], clemson + "spider-plant/"],
  "heartleaf-philodendron": [[21, 29], clemson + "philodendron-pothos-monstera/"],
  "christmas-cactus": [[21, 27], clemson + "thanksgiving-christmas-cacti/"],
  dieffenbachia: [[16, 24], clemson + "dieffenbachia/"],
  orchid: [[20, 25], "https://www.rhs.org.uk/plants/12596/phalaenopsis/details"],
  lettuce: [[16, 18], "https://content.ces.ncsu.edu/lettuce"],
  "tomato-plant": [[21, 27], "https://extension.psu.edu/tomatoes-from-seedlings-to-fruit"],
};

// Overrides attach a source to the particular claim. Other care values come
// from the existing profile guide and its listed horticultural references.
const rhs = "https://www.rhs.org.uk/plants/";
const lilacProfile = rhs + "99011/syringa-vulgaris/details";
const houseleekProfile = rhs + "17164/sempervivum-tectorum/details";
const fernCare = "https://hort.extension.wisc.edu/articles/boston-fern-nephrolepis-exaltata-bostoniensis/";
const traitSources = {
  "peace-lily": { location: rhs + "peace-lilies", humidity: rhs + "peace-lilies", fertiliser: clemson + "peace-lily/" },
  "boston-fern": { fertiliser: fernCare, placement: fernCare, location: fernCare },
  "hens-and-chicks": { frost: houseleekProfile, wind: houseleekProfile },
  "japanese-maple": { frost: rhs + "225/acer-palmatum/details" },
  lilac: { frost: lilacProfile, wind: lilacProfile },
  "weeping-willow": { frost: rhs + "66012/salix-babylonica/details" },
  "heartleaf-philodendron": { humidity: clemson + "philodendron-pothos-monstera/" },
  "rubber-plant": { humidity: clemson + "rubber-plant/", fertiliser: clemson + "rubber-plant/" },
  "jade-plant": { humidity: clemson + "jade-plant/", location: clemson + "jade-plant/" },
  "spider-plant": { fertiliser: clemson + "spider-plant/" },
  dieffenbachia: { fertiliser: clemson + "dieffenbachia/" },
  lettuce: { frost: "https://extension.umn.edu/agriculture/specialty-crops/vegetable-farming/climate-resilience-resources-for-vegetable-growers-in-minnesota" },
};

function indexCultivationAdvice() {
  const records = {};
  for (const [trait, groups] of Object.entries(careGroups)) {
    for (const [value, members] of Object.entries(groups)) {
      for (const id of members.trim().split(/\s+/)) {
        if (!records[id]) {
          const references = growingGuides[id].references;
          const source = id === "butterwort" || id === "welwitschia" ? references[1].url : references[0].url;
          const sourceByTrait = { ...traitSources[id] };
          if (temperatures[id]) sourceByTrait.temperature = temperatures[id][1];
          const ncState = references.find(ref => ref.title.startsWith("NC State Extension · "));
          const traits = temperatures[id] ? { temperature: temperatures[id][0] } : {};
          records[id] = {
            taxon: guideScopes[id] || ncState?.title.split(" · ")[1],
            source,
            sourceByTrait,
            traits,
          };
        }
        const { traits } = records[id];
        (traits[trait] ??= []).push(value);
      }
    }
  }
  return records;
}

export const careById = indexCultivationAdvice();
