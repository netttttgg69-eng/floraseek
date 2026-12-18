import { Link } from "react-router-dom";
import PlantCard from "../components/PlantCard.jsx";
import { getPlantBySlug } from "../data/plants.js";
import { beginnerGuide, choosingGuide, indoorPicks } from "../data/recommendations.js";
import { useLanguage } from "../i18n/context.js";
import AnswerGuide from "../components/AnswerGuide.jsx";

export default function IndoorPlantsPage() {
  const { t } = useLanguage();
  return (
    <div className="page-section container">
      <header className="page-heading">
        <h1>{t("6 indoor plants to match your light and space")}</h1>
        <p>{t("Look at the spot where your plant will live. Does it get gentle daylight or bright, filtered sun? Is there space for a pot on the floor, or just a shelf with room for a vine?")}</p>
      </header>
      <AnswerGuide path="/best-indoor-plants" />
      <section>
        <div className="section-header"><h2>{t("Houseplants for different spots")}</h2></div>
        <div className="card-grid">
          {indoorPicks.map(({ slug, spot, reason }) => (
            <PlantCard key={slug} plant={getPlantBySlug(slug)} eyebrow={spot} description={reason} />
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-header"><h2 id="compare-indoor-spots">{t("Compare light, space and watering")}</h2></div>
        <div className="comparison-scroller" role="region" tabIndex={0} aria-labelledby="compare-indoor-spots">
          <table className="comparison-table" aria-labelledby="compare-indoor-spots">
            <thead>
              <tr>
                <th scope="col">{t("Plant")}</th>
                <th scope="col">{t("Where it fits")}</th>
                <th scope="col">{t("When to water")}</th>
              </tr>
            </thead>
            <tbody>
              {indoorPicks.map(({ slug, spot, watering }) => (
                <tr key={slug}>
                  <th scope="row"><Link to={`/plants/${slug}`}>{t(getPlantBySlug(slug).name)}</Link></th>
                  <td>{t(spot)}</td>
                  <td>{t(watering)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section">
        <div className="section-header">
          <h2>{t("Narrow your shortlist")}</h2>
          <p>{t("Use Compare on the plants above to review their growing conditions side by side. For a sense of shape and scale, try a pothos in a photo of your room.")}</p>
        </div>
        <div className="hero-actions">
          <Link className="button primary" to="/finder?placement=indoors">{t("Filter indoor plants")}</Link>
          <Link className="button secondary" to="/compare">{t("Compare your plants")}</Link>
          <Link className="button secondary" to="/floraview?plant=pothos">{t("Preview pothos in FloraView")}</Link>
        </div>
        <ul className="guide-links">
          <li><Link to="/find-my-plant">{t("Take the plant recommendation quiz")}</Link></li>
          <li><Link to={beginnerGuide}>{t("Plants for beginners")}</Link></li>
          <li><Link to={choosingGuide}>{t("How to choose a plant")}</Link></li>
          <li><Link to="/low-maintenance-plants">{t("Low-maintenance plants")}</Link></li>
        </ul>
      </section>
    </div>
  );
}
