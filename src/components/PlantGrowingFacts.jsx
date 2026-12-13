import { useLanguage } from "../i18n/context.js";
import { plantFactFields, plantFactText } from "../utils/plantFacts.js";

export default function PlantGrowingFacts({ plant }) {
  const { t, locale } = useLanguage();
  if (!plant.cultivation) return null;
  const { traits } = plant.cultivation;
  return <section className="container detail-card plant-growing-facts">
    <h2>{t("Plant facts")}</h2>
    <p>{t("Facts describe the named taxon. Size and appearance can vary by cultivar and growing conditions.")}</p>
    <p>{t("Temperature ranges describe active growth, not frost survival. Read the care guide for seasonal and container advice.")}</p>
    <dl className="plant-facts expanded-plant-facts">
      {plantFactFields.filter(([key]) => traits[key] || ["height", "width", "temperature", "speed", "catSafety", "dogSafety", "humanToxicity"].includes(key))
        .map(([key, label, unit]) => <div key={key}>
          <dt>{t(label)}</dt><dd>{plantFactText(traits[key], unit, t, locale)}</dd>
        </div>)}
    </dl>
    <p>{t("Unknown safety means evidence is insufficient; it does not mean a plant is safe to eat or chew.")}</p>
    <a className="text-link" href="#growing-guide">{t("Growing guide")} · {t("Sources")}</a>
  </section>;
}
