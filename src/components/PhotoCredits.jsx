import { plantChoice } from "../i18n/plantChoice.js";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { normalizeSearchQuery, plants } from "../data/plants.js";
import { useLanguage } from "../i18n/context.js";
import { plantPhotoCredit } from "../utils/plantImages.js";
import PhotoCredit from "./PhotoCredit.jsx";

export default function PhotoCredits() {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState("");
  const term = normalizeSearchQuery(query);
  const credits = useMemo(() => {
    const entries = [];
    for (const plant of plants) {
      const credit = plantPhotoCredit(plant);
      if (!credit) continue;
      const name = plantChoice(t, plant);
      const text = normalizeSearchQuery([
        name, plant.name, plant.scientificName, credit.taxon, credit.title, credit.author, credit.attribution, credit.license,
        credit.galleryId && `NC State #${credit.galleryId}`,
      ].join(" "));
      entries.push({ plant, credit, name, text });
    }
    const collator = new Intl.Collator(locale);
    return entries.sort((a, b) => collator.compare(a.name, b.name));
  }, [t, locale]);
  const results = credits.filter(entry => entry.text.includes(term));

  return <section data-nosnippet="" id="image-credits" className="photo-credits">
    <h2>{t("Image credits")}</h2>
    <p>{t("These photographs were resized for the web. WebP versions and thumbnails use the licence shown for each original. Photos may be cropped to fit the screen.")}</p>
    <label>{t("Find a plant or photographer")}
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    {results.length ? <ul>
      {results.map(({ plant, credit, name }) => <li key={plant.id}>
        <Link to={"/plants/" + plant.slug}>{name}</Link>
        <PhotoCredit credit={credit} showTitle />
      </li>)}
    </ul> : <p role="status">{t("No matching image credits.")}</p>}
  </section>;
}
