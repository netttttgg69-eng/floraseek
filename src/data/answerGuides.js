// Editorial recommendations are deliberately separate from catalogue facts.
// Sources identify the species and the particular care or pet-safety claim.
const extension = (taxon, label) => ({
  href: `https://plants.ces.ncsu.edu/plants/${taxon}/`,
  label: `NC State Extension: ${label}`,
});
const aspca = (slug, label) => ({
  href: `https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/${slug}`,
  label: `ASPCA: ${label}`,
});
const lighting = {
  href: "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants",
  label: "University of Minnesota Extension: indoor light",
};
const petDirectory = {
  href: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants",
  label: "ASPCA: plant toxicity guidance",
};
const spider = extension("chlorophytum-comosum", "spider plant");
const palm = extension("chamaedorea-elegans", "parlor palm");
const castIron = extension("aspidistra-elatior", "cast iron plant");
const zz = extension("zamioculcas-zamiifolia", "ZZ plant");
const snake = extension("dracaena-trifasciata", "snake plant");

export const answerGuides = {
  "/pet-safe-houseplants": {
    title: "Houseplants for homes with cats and dogs",
    description: "Compare spider plant, parlor palm and cast iron plant, with species-specific ASPCA references and practical care notes for homes with cats and dogs.",
    question: "What plants are safe for pets?",
    answer: "Spider plant (Chlorophytum comosum), parlor palm (Chamaedorea elegans) and cast iron plant (Aspidistra elatior) are listed by the ASPCA as non-toxic to cats and dogs. Match the exact botanical name when shopping. Non-toxic does not mean edible: chewing any plant can still cause stomach upset.",
    sources: [petDirectory],
    table: {
      title: "Compare three non-toxic houseplants",
      columns: ["Light and position", "Care trade-off"],
      rows: [
        { slug: "spider-plant", taxon: "Chlorophytum comosum", cells: ["Indirect light; room for arching leaves and plantlets.", "Tolerates occasional drying, but check moisture regularly."], sources: [aspca("spider-plant", "spider plant"), spider] },
        { slug: "parlor-palm", taxon: "Chamaedorea elegans", cells: ["Bright indirect light; tolerates lower light.", "Let the surface dry slightly; avoid a waterlogged pot."], sources: [aspca("parlor-palm", "parlor palm"), palm] },
        { slug: "cast-iron-plant", taxon: "Aspidistra elatior", cells: ["A shaded spot with daylight, away from direct sun.", "Tolerates dry spells; give its broad leaves room."], sources: [aspca("cast-iron-plant", "cast iron plant"), castIron] },
      ],
    },
    sections: [
      { heading: "Check the species, not just the common name", text: "Check the botanical name on the label. In Finder, look up the species and check the sources for cats and dogs separately. These ratings do not cover birds, rabbits or other animals. If your pet may have eaten a toxic plant, contact a veterinarian immediately, even if your pet seems well.", sources: [petDirectory] },
      { heading: "Choose a place your pet cannot reach", text: "A stable pot and a secure shelf help keep curious pets away from foliage, soil and fertiliser. A hanging plant still needs to be out of jumping reach. Use FloraView to plan the arrangement, then check the real room before placing the pot." },
    ],
    links: [
      { to: "/finder?placement=indoors&catSafety=non-toxic&dogSafety=non-toxic", label: "Filter plants non-toxic to cats and dogs" },
      { to: "/low-light-houseplants", label: "Compare plants for lower light" },
      { to: "/compare", label: "Compare your plants" },
      { to: "/floraview?plant=spider-plant", label: "Preview spider plant in FloraView" },
    ],
  },
  "/low-light-houseplants": {
    title: "Houseplants for lower-light rooms",
    description: "Compare cast iron plant, parlor palm and ZZ plant for lower-light rooms. Learn why low light is not darkness and how watering needs change.",
    question: "What plants can survive in low light?",
    answer: "Cast iron plant, parlor palm and ZZ plant tolerate lower light. They still need daylight or a suitable grow light: a windowless room is not a permanent growing spot without added light. In dimmer conditions, expect slower growth and check the soil before watering.",
    sources: [lighting],
    table: {
      title: "Compare lower-light options",
      columns: ["Best reason to choose it", "Important limit"],
      rows: [
        { slug: "cast-iron-plant", taxon: "Aspidistra elatior", cells: ["Broad foliage for a shaded position.", "Keep it out of direct sun and use draining soil."], sources: [castIron] },
        { slug: "parlor-palm", taxon: "Chamaedorea elegans", cells: ["Upright fronds; tolerates dimmer interiors.", "Brighter indirect light suits it better; do not keep roots wet."], sources: [palm] },
        { slug: "zz-plant", taxon: "Zamioculcas zamiifolia", cells: ["Stores water and tolerates missed watering.", "Let the mix dry between waterings. Toxic to cats and dogs."], sources: [zz] },
      ],
    },
    sections: [
      { heading: "Is the spot bright enough?", text: "Watch the actual plant position at different times of day. Long, weak stems, leaf loss or declining growth can mean the spot is too dim. Move the plant closer to suitable light or add a grow light; extra water cannot replace light.", sources: [lighting] },
      {
        heading: "Which low-light plant suits my watering routine?",
        text: "If you often miss a watering, choose a cast iron plant for a shady spot with daylight. A ZZ plant also tolerates dry spells, but it is toxic to cats and dogs. If you check the soil regularly and have brighter indirect light, try a parlor palm. Let its soil dry slightly between waterings.",
        sources: [castIron, zz, palm],
      },
    ],
    links: [
      { to: "/finder?placement=indoors&sunlight=low-indoor-light#finder-results", label: "Find houseplants for low indoor light" },
      { to: "/finder?placement=indoors&sunlight=low-indoor-light&catSafety=non-toxic&dogSafety=non-toxic", label: "Find low-light houseplants non-toxic to cats and dogs" },
      { to: "/compare", label: "Compare houseplants by light, watering and size" },
      { to: "/pet-safe-houseplants", label: "Houseplants for homes with cats and dogs" },
      { to: "/low-maintenance-plants", label: "Low-maintenance plants" },
      { to: "/find-my-plant", label: "Take the plant recommendation quiz" },
    ],
  },
  "/best-indoor-plants": {
    question: "Which plant suits a shelf or a shady corner?",
    answer: "On a shelf with bright indirect light, choose pothos if its vines can hang over the edge. For flowers in the same light, try an African violet in a small pot. In a dimmer corner with daylight, choose a cast iron plant and give its broad leaves room to spread. Check pet safety before buying.",
    sources: [extension("epipremnum-aureum", "pothos"), extension("streptocarpus-ionanthus", "African violet"), castIron],
    links: [
      { to: "/finder?placement=indoors&sunlight=bright-indirect-light", label: "Find indoor plants for bright indirect light" },
      { to: "/pet-safe-houseplants", label: "Houseplants for homes with cats and dogs" },
      { to: "/low-light-houseplants", label: "Compare plants for lower light" },
      { to: "/find-my-plant", label: "Take the plant recommendation quiz" },
    ],
  },
  "/low-maintenance-plants": {
    question: "Which houseplants require the least maintenance?",
    answer: "ZZ plant and snake plant are useful choices when less frequent watering is a priority. Both need a draining pot and time for the mix to dry. They are not pet-safe choices. Low maintenance still means checking light, moisture and pests; no living plant is maintenance-free.",
    sources: [zz, snake],
    table: {
      title: "Compare indoor care priorities",
      columns: ["Care priority", "Before you choose"],
      rows: [
        { slug: "zz-plant", taxon: "Zamioculcas zamiifolia", cells: ["Allow the mix to dry between waterings.", "Toxic to cats and dogs."], sources: [zz] },
        { slug: "snake-plant", taxon: "Dracaena trifasciata", cells: ["Avoid overwatering; use freely draining soil.", "Toxic to cats and dogs."], sources: [snake] },
        { slug: "cast-iron-plant", taxon: "Aspidistra elatior", cells: ["A shaded spot; tolerates some neglect.", "ASPCA lists it as non-toxic to cats and dogs."], sources: [castIron, aspca("cast-iron-plant", "cast iron plant")] },
      ],
    },
    links: [
      { to: "/low-light-houseplants", label: "Compare plants for lower light" },
      { to: "/pet-safe-houseplants", label: "Houseplants for homes with cats and dogs" },
      { to: "/blog/7-easy-houseplants-for-beginners", label: "Plants for beginners" },
    ],
  },
  "/blog/7-easy-houseplants-for-beginners": {
    updatedAt: "2026-12-18",
    question: "What are the easiest plants for beginners?",
    answer: "If you often forget to water, try a snake plant or ZZ plant. Let the potting mix dry between waterings. If you have cats or dogs, consider a spider plant in bright indirect light instead. The ASPCA lists it as non-toxic to both, while snake plants and ZZ plants are toxic to them.",
    sources: [snake, zz, spider, aspca("spider-plant", "spider plant")],
    links: [
      { to: "/finder?placement=indoors&difficulty=easy&sunlight=low-indoor-light", label: "Find easy indoor plants for low light" },
      { to: "/compare", label: "Compare houseplants by light, watering and size" },
      { to: "/pet-safe-houseplants", label: "Houseplants for homes with cats and dogs" },
      { to: "/low-light-houseplants", label: "Compare plants for lower light" },
    ],
  },
  "/floraview": {
    question: "How can I visualise plants in my room?",
    answer: "Use Floraseek’s FloraView with a sample room or a photo from your device. Add a supported plant, move and resize it, then download the arrangement as a PNG. The preview helps you compare shapes and placement; it does not measure room dimensions or assess whether a plant will thrive there.",
    sections: [
      { heading: "Plan the look, then check the growing conditions", text: "You can save a design in this browser. Room photos stay in the session unless you choose to keep a copy. Use the plant profile to check light, mature size and care before buying. Only plants with an available FloraView cutout can be added to the preview." },
    ],
    links: [
      { to: "/best-indoor-plants", label: "Best indoor plants for your space" },
      { to: "/finder?placement=indoors", label: "Filter indoor plants by light and watering" },
      { to: "/compare", label: "Compare your plants" },
    ],
  },
};

export const standaloneAnswerPaths = ["/pet-safe-houseplants", "/low-light-houseplants"];
