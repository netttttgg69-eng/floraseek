// Scientific names scope each finding to the taxon covered by its Floraseek guide.
// Each linked ASPCA Poison Control entry explicitly lists both animals. Some
// entries use an older botanical name (e.g. Sansevieria for Dracaena trifasciata)
// or cover the whole genus. A missing record represents unknown status.
// A whole-plant toxicity classification includes harmful parts even when other
// parts are edible (e.g. cherry, tomato). Non-toxic describes ingestion toxicity.
const aspcaDirectory = "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/";

function aspca(taxon, page, catSafety, dogSafety) {
  return {
    taxon,
    source: aspcaDirectory + page,
    traits: { catSafety: [catSafety], dogSafety: [dogSafety] },
  };
}

// These species accounts explicitly list both animals and identify a toxic
// principle. Keep a positive hazard distinct from a missing animal record.
function extensionHazard(taxon, page) {
  return {
    taxon,
    source: "https://plants.ces.ncsu.edu/plants/" + page + "/",
    traits: { catSafety: ["Toxic"], dogSafety: ["Toxic"] },
  };
}

export const petsById = {
  "clivia-miniata": extensionHazard("Clivia miniata", "clivia-miniata"),
  "zz-plant": extensionHazard("Zamioculcas zamiifolia", "zamioculcas-zamiifolia"),
  "fiddle-leaf-fig": extensionHazard("Ficus lyrata", "ficus-lyrata"),
  "anthurium": extensionHazard("Anthurium andraeanum", "anthurium-andraeanum"),
  "hydrangea": extensionHazard("Hydrangea macrophylla", "hydrangea-macrophylla"),
  "string-of-pearls": extensionHazard("Curio rowleyanus", "curio-rowleyanus"),
  "aloe-vera": aspca("Aloe vera", "aloe", "Toxic", "Toxic"),
  "areca-palm": aspca("Chrysalidocarpus lutescens", "areca-palm", "Non-toxic", "Non-toxic"),
  "azalea": aspca("Rhododendron indicum", "azalea", "Toxic", "Toxic"),
  "basil": aspca("Ocimum basilicum", "basil", "Non-toxic", "Non-toxic"),
  "bird-of-paradise": aspca("Strelitzia reginae", "bird-paradise-flower", "Toxic", "Toxic"),
  "boston-fern": aspca("Nephrolepis exaltata", "feather-palm", "Non-toxic", "Non-toxic"),
  "bottlebrush": aspca("Melaleuca citrina", "bottlebrush", "Non-toxic", "Non-toxic"),
  "boxwood": aspca("Buxus sempervirens", "boxwood", "Toxic", "Toxic"),
  "burros-tail": aspca("Sedum morganianum", "burros-tail", "Non-toxic", "Non-toxic"),
  "calathea": aspca("Goeppertia orbifolia", "calathea", "Non-toxic", "Non-toxic"),
  "camellia": aspca("Camellia japonica", "camellia", "Non-toxic", "Non-toxic"),
  "cast-iron-plant": aspca("Aspidistra elatior", "cast-iron-plant", "Non-toxic", "Non-toxic"),
  "cherry-blossom-tree": aspca("Prunus serrulata", "cherry", "Toxic", "Toxic"),
  "chrysanthemum": aspca("Chrysanthemum × morifolium", "chrysanthemum", "Toxic", "Toxic"),
  "coriander": aspca("Coriandrum sativum", "cilantro", "Non-toxic", "Non-toxic"),
  "crepe-myrtle": aspca("Lagerstroemia indica", "crepe-myrtle", "Non-toxic", "Non-toxic"),
  "cucumber-plant": aspca("Cucumis sativus", "cucumber", "Non-toxic", "Non-toxic"),
  "daffodil": aspca("Narcissus spp.", "daffodil", "Toxic", "Toxic"),
  "dahlia": aspca("Dahlia spp.", "dahlia", "Toxic", "Toxic"),
  "dieffenbachia": aspca("Dieffenbachia seguine", "dieffenbachia", "Toxic", "Toxic"),
  "dracaena": aspca("Dracaena fragrans", "corn-plant", "Toxic", "Toxic"),
  "echeveria": aspca("Echeveria elegans", "chickens-and-hens", "Non-toxic", "Non-toxic"),
  "english-ivy": aspca("Hedera helix", "english-ivy", "Toxic", "Toxic"),
  "flapjack-plant": aspca("Kalanchoe luciae", "kalanchoe", "Toxic", "Toxic"),
  "foxglove": aspca("Digitalis purpurea", "foxglove", "Toxic", "Toxic"),
  "gardenia": aspca("Gardenia jasminoides", "gardenia", "Toxic", "Toxic"),
  "geranium": aspca("Pelargonium spp.", "geranium", "Toxic", "Toxic"),
  "heartleaf-philodendron": aspca("Philodendron hederaceum", "heartleaf-philodendron", "Toxic", "Toxic"),
  "holly": aspca("Ilex aquifolium", "english-holly", "Toxic", "Toxic"),
  "iris": aspca("Iris × germanica", "iris", "Toxic", "Toxic"),
  "jade-plant": aspca("Crassula ovata", "jade-plant", "Toxic", "Toxic"),
  "kalanchoe": aspca("Kalanchoe blossfeldiana", "kalanchoe", "Toxic", "Toxic"),
  "lavender": aspca("Lavandula angustifolia", "lavender", "Toxic", "Toxic"),
  "magnolia": aspca("Magnolia stellata", "magnolia-bush", "Non-toxic", "Non-toxic"),
  "mint": aspca("Mentha spicata", "mint", "Toxic", "Toxic"),
  "monstera-deliciosa": aspca("Monstera deliciosa", "swiss-cheese-plant", "Toxic", "Toxic"),
  "oleander": aspca("Nerium oleander", "oleander", "Toxic", "Toxic"),
  "orchid": aspca("Phalaenopsis spp.", "phalaenopsis-orchid", "Non-toxic", "Non-toxic"),
  "panda-plant": aspca("Kalanchoe tomentosa", "kalanchoe", "Toxic", "Toxic"),
  "parlor-palm": aspca("Chamaedorea elegans", "parlor-palm", "Non-toxic", "Non-toxic"),
  "parsley": aspca("Petroselinum crispum", "parsley", "Toxic", "Toxic"),
  "peace-lily": aspca("Spathiphyllum spp.", "peace-lily", "Toxic", "Toxic"),
  "peperomia": aspca("Peperomia obtusifolia", "baby-rubber-plant", "Non-toxic", "Non-toxic"),
  "petunia": aspca("Petunia × hybrida", "petunia", "Non-toxic", "Non-toxic"),
  "ponytail-palm": aspca("Beaucarnea recurvata", "pony-tail", "Non-toxic", "Non-toxic"),
  "pothos": aspca("Epipremnum aureum", "golden-pothos", "Toxic", "Toxic"),
  "prickly-pear-cactus": aspca("Opuntia humifusa", "tree-cactus", "Non-toxic", "Non-toxic"),
  "rhododendron": aspca("Rhododendron catawbiense", "rhododendron", "Toxic", "Toxic"),
  "rose": aspca("Rosa spp.", "rose", "Non-toxic", "Non-toxic"),
  "rosemary": aspca("Salvia rosmarinus", "rosemary", "Non-toxic", "Non-toxic"),
  "sage": aspca("Salvia officinalis", "sage", "Non-toxic", "Non-toxic"),
  "schefflera": aspca("Heptapleurum arboricola", "schefflera", "Toxic", "Toxic"),
  "snake-plant": aspca("Dracaena trifasciata", "snake-plant", "Toxic", "Toxic"),
  "snapdragon": aspca("Antirrhinum majus", "common-snapdragon", "Non-toxic", "Non-toxic"),
  "spider-plant": aspca("Chlorophytum comosum", "spider-plant", "Non-toxic", "Non-toxic"),
  "staghorn-fern": aspca("Platycerium bifurcatum", "common-staghorn-fern", "Non-toxic", "Non-toxic"),
  "strawberry-plant": aspca("Fragaria × ananassa", "strawberry", "Non-toxic", "Non-toxic"),
  "thyme": aspca("Thymus vulgaris", "thyme", "Non-toxic", "Non-toxic"),
  "tomato-plant": aspca("Solanum lycopersicum", "tomato-plant", "Toxic", "Toxic"),
  "tulip": aspca("Tulipa spp.", "tulip", "Toxic", "Toxic"),
  "venus-flytrap": aspca("Dionaea muscipula", "venus-fly-trap", "Non-toxic", "Non-toxic"),
  "yucca-cane": aspca("Yucca gigantea", "yucca", "Toxic", "Toxic"),
  "zinnia": aspca("Zinnia elegans", "zinnia", "Non-toxic", "Non-toxic"),
};

