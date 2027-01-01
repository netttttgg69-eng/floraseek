import { plantChoice } from "../i18n/plantChoice.js";
import { Card } from "./ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { Link } from "react-router-dom";
import { formatList, labelFor } from "../data/plants.js";
import Badge from "./Badge.jsx";
import ComparePlantButton from "./ComparePlantButton.jsx";
import PlantImage from "./PlantImage.jsx";
import SavePlantButton from "./SavePlantButton.jsx";

const compactCategoryLabels = {
  Flowers: "Flower",
  Houseplants: "Houseplant",
  Succulents: "Succulent",
  "Trees & Shrubs": "Tree/Shrub",
  "Edible Plants": "Edible",
  "Special Plants": "Special",
  Techniques: "Technique",
};

export default function PlantCard({ plant, variant = "default", heading: Heading = "h3", eyebrow, description, actions }) {
  const { t } = useLanguage();
  const compact = variant === "finder";
  return (
    <Card className={compact ? "plant-card-compact" : ""}>
      <PlantImage plant={plant} />
      <SavePlantButton plant={plant} className="plant-card-save" />
      <div className="plant-card-body">
        <div>
          <p className="eyebrow">{t(eyebrow || labelFor("type", plant.type))}</p>
          <Heading><Link className="plant-title-link" to={`/plants/${plant.slug}`}>{plantChoice(t, plant)}</Link></Heading>
        </div>
        {compact ? (
          <div className="plant-card-tags" role="group" aria-label={t("{name} key details", { name: plantChoice(t, plant) })}>
            <Badge category="difficulty" value={plant.difficulty} />
            {plant.climates?.[0] && <Badge category="climate" value={plant.climates[0]} />}
            <span className="badge">{t(compactCategoryLabels[plant.category] || plant.category)}</span>
          </div>
        ) : (
          <>
            <Badge category="category" value={plant.category} />
            <p>{t(description || plant.shortDescription || plant.summary)}</p>
            <dl className="plant-facts">
              <div><dt>{t("Difficulty")}</dt><dd>{t(labelFor("difficulty", plant.difficulty))}</dd></div>
              <div><dt>{t("Climate")}</dt><dd>{formatList(plant.climates, "climate", t)}</dd></div>
            </dl>
          </>
        )}
        <div className="plant-card-actions"><ComparePlantButton plant={plant} />{actions}</div>
      </div>
    </Card>
  );
}
