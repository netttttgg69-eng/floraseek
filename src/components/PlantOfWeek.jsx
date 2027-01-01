import { plantChoice } from "../i18n/plantChoice.js";
import { useLanguage } from "../i18n/context.js";
import { ArrowRight, CalendarDays, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { formatList, labelFor } from "../data/plants.js";
import { getPlantOfWeek } from "../utils/plantOfWeek.js";
import Badge from "./Badge.jsx";
import PlantImage from "./PlantImage.jsx";

export default function PlantOfWeek() {
  const { t } = useLanguage();
  const { plant, week, year } = getPlantOfWeek();
  const description = plant.shortDescription || plant.summary;

  return (
    <article className="plant-week-card">
      <PlantImage plant={plant} sizes="(max-width: 38rem) 91vw, (max-width: 100rem) 45vw, 640px" />
      <div className="plant-week-copy">
        <p className="eyebrow">
          <CalendarDays size={16} aria-hidden="true" />
          {t("Week {week}, {year}", { week, year })}
        </p>
        <h3>{plantChoice(t, plant)}</h3>
        <p>{t(description)}</p>
        <div className="profile-badges plant-week-badges">
          <Badge category="category" value={plant.category} />
          <Badge category="difficulty" value={plant.difficulty} />
          <span>{formatList(plant.climates, "climate", t)}</span>
          <span>
            <Leaf size={14} aria-hidden="true" />
            {t(labelFor("type", plant.type))}
          </span>
        </div>
        <Link className="button primary" to={`/plants/${plant.slug}`}>
          {t("Open plant page")}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
