import { useLanguage } from "../i18n/context.js";
import { plantFactFields, plantFactText } from "../utils/plantFacts.js";

const coreFacts = new Set(["sunlight", "water", "height", "width", "temperature", "speed", "catSafety", "dogSafety", "humanToxicity"]);

export default function PlantGrowingFacts({ traits }) {
  const { t, locale } = useLanguage();
  return <section className="container detail-card plant-growing-facts" id="plant-facts">
    <h2>{t("Plant facts")}</h2>
    <p>{t("Facts describe the named taxon. Size and appearance can vary by cultivar and growing conditions.")}</p>
    <p>{t("Temperature ranges describe active growth, not frost survival. Read the care guide for seasonal and container advice.")}</p>
    <dl className="plant-facts expanded-plant-facts">
      {plantFactFields.filter(([key]) => traits[key]?.length || coreFacts.has(key))
        .map(([key, label, unit]) => <div key={key}>
          <dt>{t(label)}</dt><dd>{plantFactText(traits[key], unit, t, locale)}</dd>
        </div>)}
    </dl>
    <p>{t("Safety classifications can apply to particular plant parts.")} {t("Unknown safety means evidence is insufficient; it does not mean a plant is safe to eat or chew.")}</p>
    <div className="profile-jumps">
      <a className="text-link" href="#growing-guide">{t("Growing guide")}</a>
      <a className="text-link" href="#profile-sources">{t("Sources")}</a>
    </div>
  </section>;
}
