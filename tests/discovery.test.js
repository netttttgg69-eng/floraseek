import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  buildSearchIndex, clearSelections, discover, facets, profiles, readSelections, sections, toggleSelection,
} from "../src/data/discovery.js";
import { plants, searchPlants } from "../src/data/plants.js";

const index = buildSearchIndex();
function find(query = "", text = "") {
  return discover(readSelections(new URLSearchParams(query)), text, index);
}
const ids = result => result.results.map(p => p.plant.id);

test("Enter selects an exact profile name before a partial name in header search", () => {
  assert.deepEqual(searchPlants("Potato").map(plant => plant.slug), ["solanum-tuberosum", "ipomoea-batatas"]);
  const translate = name => name === "Potato" ? "Pomme de terre" : name;
  assert.equal(searchPlants("pomme de terre", plants, translate)[0].slug, "solanum-tuberosum");
});

// These university extension articles identify the exact species. Other
// portulacas and holiday cacti can have very similar common names.
const speciesSafetyArticles = {
  "portulaca-grandiflora": ["Toxic", "https://blogs.ifas.ufl.edu/charlotteco/2026/06/01/moss-rose-the-other-portulaca/"],
  "schlumbergera-truncata": ["Non-toxic", "https://hgic.clemson.edu/pet-safe-indoor-houseplants-whats-safe-for-cats-and-dogs/"],
};

test("the catalogue exposes each dimension once and keeps a source for every advanced value", () => {
  const keys = sections.flatMap(s => s.keys);
  assert.equal(new Set(keys).size, 39);
  assert.deepEqual(keys.sort(), Object.keys(facets).sort());
  assert.deepEqual(ids(find()), plants.map(p => p.id));
  for (const facet of Object.values(facets)) {
    assert.equal(new Set(facet.options.map(o => o.value)).size, facet.options.length, facet.key);
    assert.ok(profiles.some(p => p.traits[facet.key]), facet.key);
  }
  for (const { traits, evidence, plant } of profiles) {
    for (const [key, values] of Object.entries(traits)) {
      assert.ok(facets[key]);
      if (["category", "difficulty", "climate"].includes(key)) continue;
      assert.ok(evidence[key].every(s => s.taxon && new URL(s.source).protocol === "https:"), plant.id + key);
      if (facets[key].unit) {
        assert.equal(values.length, 2);
        assert.ok(values.every(Number.isFinite) && values[0] <= values[1]);
      }
      if (["catSafety", "dogSafety"].includes(key)) {
        // VPIS is a veterinary poison service; its list explicitly names the
        // new safe taxa. RHS species records explicitly identify pet hazards.
        const trusted = values.includes("Non-toxic")
          ? ["www.aspca.org", "www.vpisglobal.com"]
          : ["www.aspca.org", "plants.ces.ncsu.edu", "www.rhs.org.uk"];
        const article = speciesSafetyArticles[plant.id];
        if (article) {
          assert.deepEqual(values, [article[0]]);
          assert.ok(evidence[key].every(s => s.source === article[1]));
        } else {
          assert.ok(evidence[key].every(s => trusted.includes(new URL(s.source).hostname)), plant.id + " " + key);
        }
      }
    }
  }
});

test("known ingestion hazards reach the safety filters without losing tulip's contact warning", () => {
  const toxic = ids(find("catSafety=toxic&dogSafety=toxic&humanToxicity=toxic-to-humans"));
  const unknown = ids(find("catSafety=unknown"));
  const contact = ids(find("humanToxicity=contact-irritant"));
  for (const id of ["clivia-miniata", "tulip", "foxglove", "oleander", "convallaria-majalis",
    "daffodil", "azalea", "rhododendron", "kalanchoe"]) {
    assert.ok(toxic.includes(id), id);
    assert.ok(!unknown.includes(id), id);
  }
  assert.ok(contact.includes("tulip"));
  assert.ok(!toxic.includes("penstemon-digitalis"), "Foxglove beardtongue is a different taxon");
});

test("legacy links combine with repeated options, and facet counts respect the other selections", () => {
  const a = "difficulty=easy&category=Houseplants";
  const b = "difficulty=easy&category=Succulents";
  const union = find(a + "&category=Succulents");
  assert.deepEqual(new Set(ids(union)), new Set([...ids(find(a)), ...ids(find(b))]));
  assert.equal(union.counts.category.Flowers, ids(find("difficulty=easy&category=Flowers")).length);
  assert.ok(union.results.every(p => p.plant.difficulty === "easy"));
});

test("unknown safety never qualifies as non-toxic and techniques have no botanical traits", () => {
  const yes = ids(find("catSafety=non-toxic&dogSafety=non-toxic"));
  const unknown = ids(find("catSafety=unknown"));
  assert.ok(yes.includes("spider-plant") && !yes.includes("peace-lily") && !yes.includes("cactus"));
  assert.ok(unknown.includes("cactus") && !unknown.includes("spider-plant"));
  assert.equal(find("category=Techniques&catSafety=unknown").results.length, 0);
});

test("balcony and garden share the placement filter and use documented growing settings", () => {
  const balcony = profiles.filter(({ traits }) =>
    traits.placement?.includes("Outdoors") && traits.container?.includes("Suitable for containers"));
  const garden = profiles.filter(({ traits }) => traits.location?.some(site => /\bgarden\b/i.test(site)));
  assert.deepEqual(ids(find("placement=balcony")), balcony.map(p => p.plant.id));
  assert.deepEqual(ids(find("placement=garden")), garden.map(p => p.plant.id));
  assert.deepEqual(new Set(ids(find("placement=balcony&placement=garden"))),
    new Set([...balcony, ...garden].map(p => p.plant.id)));
});

test("space limits use mature maxima and the plant must accommodate the requested temperature range", () => {
  assert.ok(ids(find("heightMax=61")).includes("aloe-vera"));
  assert.ok(!ids(find("heightMax=60")).includes("aloe-vera"));
  assert.ok(ids(find("temperatureMin=18&temperatureMax=24")).includes("spider-plant"));
  assert.ok(!ids(find("temperatureMin=18&temperatureMax=25")).includes("spider-plant"));
  assert.ok(!ids(find("temperatureMin=16")).includes("spider-plant"));
  assert.ok(!ids(find("heightMax=60")).some(id => ids(find("height=unknown")).includes(id)));
  assert.equal(ids(find("heightMin=90&heightMax=30")).length, 0);
  assert.ok(ids(find("height=unknown&heightMax=61")).includes("aloe-vera"));
});

test("URL operations clear only finder state and ignore invalid or repeated values", () => {
  const raw = new URLSearchParams("climate=tropical&climate=tropical&catSafety=safe&heightMax=Infinity&campaign=a");
  assert.deepEqual(Object.keys(readSelections(raw)), ["climate"]);
  const next = toggleSelection(raw, "climate", "temperate");
  assert.deepEqual(readSelections(next).climate.values, ["tropical", "temperate"]);
  assert.deepEqual(readSelections(toggleSelection(next, "climate", "tropical")).climate.values, ["temperate"]);
  next.set("q", "fern");
  next.set("temperatureMin", "18");
  assert.equal(clearSelections(next).toString(), "campaign=a");
});

test("name searches identify the plant even when other species share pest or description terms", () => {
  assert.deepEqual(ids(find("", "spider plant")), ["spider-plant"]);
  assert.deepEqual(ids(find("", "Chlorophytum comosum")), ["spider-plant"]);
  assert.equal(find("category=Succulents", "spider plant").results.length, 0);
});

test("searches that specify animal safety use the verified animal classification", () => {
  assert.deepEqual(ids(find("", "safe for cats")), ids(find("catSafety=non-toxic")));
  assert.deepEqual(ids(find("", "toxique pour les chiens")), ids(find("dogSafety=toxic")));
  assert.deepEqual(ids(find("", "pet-friendly")), ids(find("dogSafety=non-toxic&catSafety=non-toxic")));
  assert.deepEqual(ids(find("", "spider plant safe for cats")), ["spider-plant"]);
  assert.deepEqual(ids(find("", "peace lily safe for cats")), []);
});

test("French labels cover every discovery dimension and option", () => {
  const messages = Object.assign({}, ...["interface", "finder"].map(name => JSON.parse(
    readFileSync(new URL(`../src/i18n/catalogs/fr/${name}.json`, import.meta.url), "utf8")
  )));
  for (const group of sections) assert.ok(messages[group.label], group.label);
  for (const facet of Object.values(facets)) {
    for (const label of [facet.label, ...facet.options.map(o => o.label)]) assert.ok(messages[label], label);
  }
});
