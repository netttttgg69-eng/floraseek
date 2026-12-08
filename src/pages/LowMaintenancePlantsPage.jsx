import { Link } from "react-router-dom";
import PlantCard from "../components/PlantCard.jsx";
import { getPlantBySlug } from "../data/plants.js";
import { lowMaintenancePicks } from "../data/recommendations.js";
import { useLanguage } from "../i18n/context.js";
import AnswerGuide from "../components/AnswerGuide.jsx";

export default function LowMaintenancePlantsPage() {
  const { t } = useLanguage();
  return (
    <div className="page-section container">
      <header className="page-heading">
        <h1>{t("Low-maintenance plants for less frequent watering")}</h1>
        <p>{t("If watering is the job you tend to miss, start with the light. A ZZ plant and a jade plant both like their soil to dry out, but a window that suits the ZZ may be too dim for the jade.")}</p>
      </header>
      <AnswerGuide path="/low-maintenance-plants" />
      <section>
        <div className="section-header"><h2>{t("Which plant suits your spot?")}</h2></div>
        <div className="card-grid">
          {lowMaintenancePicks.map(({ slug, spot, reason }) => (
            <PlantCard key={slug} plant={getPlantBySlug(slug)} eyebrow={spot} description={reason} />
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-header">
          <h2>{t("How often will you need to check?")}</h2>
          <p>{t("A small pot on a bright sill can dry faster than a large pot across the room. Feel the mix below the surface before watering. Outdoors, check new plants more often while their roots grow into the surrounding soil.")}</p>
        </div>
        <ul className="guide-links">
          <li><Link to="/finder?placement=indoors&water=allow-to-dry-between-waterings">{t("Find indoor plants that like to dry out")}</Link></li>
          <li><Link to="/finder?placement=outdoors&water=little-once-established">{t("Find outdoor plants that need little water once established")}</Link></li>
          <li><Link to="/compare">{t("Compare your plants")}</Link></li>
        </ul>
      </section>
    </div>
  );
}
