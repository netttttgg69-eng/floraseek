import { useState } from "react";
import { Link } from "react-router-dom";
import { normalizeSearchQuery, plants } from "../data/plants.js";
import { useLanguage } from "../i18n/context.js";
import { plantPhotoCredit } from "../utils/plantImages.js";
import PhotoCredit from "./PhotoCredit.jsx";

const credited = plants.map(plant => ({ plant, credit: plantPhotoCredit(plant) }))
  .filter(({ credit }) => credit);

export default function PhotoCredits() {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState("");
  const term = normalizeSearchQuery(query);
  const results = credited.filter(({ plant, credit }) =>
    normalizeSearchQuery([
      t(plant.name), plant.name, plant.scientificName, credit.taxon, credit.title, credit.author, credit.attribution, credit.license,
      credit.galleryId && `NC State #${credit.galleryId}`,
    ].join(" ")).includes(term)
  ).sort((a, b) => t(a.plant.name).localeCompare(t(b.plant.name), locale));

  return <section data-nosnippet="" id="image-credits" className="photo-credits">
    <h2>{t("Image credits")}</h2>
    <p>{t("These photographs were resized for the web. WebP versions and thumbnails use the licence shown for each original. Photos may be cropped to fit the screen.")}</p>
    <label>{t("Find a plant or photographer")}
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    {results.length ? <ul>
      {results.map(({ plant, credit }) => <li key={plant.id}>
        <Link to={"/plants/" + plant.slug}>{t(plant.name)}</Link>
        <PhotoCredit credit={credit} showTitle />
      </li>)}
    </ul> : <p role="status">{t("No matching image credits.")}</p>}
  </section>;
}
