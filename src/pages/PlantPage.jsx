import { useLanguage } from "../i18n/context.js";
import { ArrowDown, ArrowLeft, Compass, Leaf, ThermometerSun } from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../components/Badge.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import { plantBreadcrumbs } from "../utils/breadcrumbs.js";
import ComparePlantButton from "../components/ComparePlantButton.jsx";
import PlantCard from "../components/PlantCard.jsx";
import PlantGuides from "../components/PlantGuides.jsx";
import PlantImage from "../components/PlantImage.jsx";
import PhotoCredit from "../components/PhotoCredit.jsx";
import { plantPhotoCredit } from "../utils/plantImages.js";
import PlantGrowingFacts from "../components/PlantGrowingFacts.jsx";
import AddToGarden from "../garden/AddToGarden.jsx";
import SavePlantButton from "../components/SavePlantButton.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { formatList, getRelatedPlants, labelFor } from "../data/plants.js";
import VisualisePlantButton from "../components/VisualisePlantButton.jsx";
import { cutouts } from "../floraview/cutouts.js";
import { getPublishedBlogPosts } from "../data/blogPosts.js";
import { indoorPicks, lowMaintenancePicks } from "../data/recommendations.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { answerGuides, standaloneAnswerPaths } from "../data/answerGuides.js";

export default function PlantPage({ profile }) {
  const { t } = useLanguage();
  if (!profile) return <NotFoundPage />;

  const { plant, guide, taxon, traits, evidence } = profile;
  const scientificName = plant.scientificName || taxon;
  const relatedPlants = getRelatedPlants(plant);
  const photoCredit = plantPhotoCredit(plant);
  const shopUrl = (plant.shopUrl || "").trim();
  const description = plant.shortDescription || plant.summary;
  const isTechniqueProfile = plant.category === "Techniques" || plant.type === "technique";
  const relatedArticles = getPublishedBlogPosts().filter(post => post.relatedPlantSlugs?.includes(plant.slug));

  return (
    <>
      <section className="plant-hero">
        <div className="container profile-navigation">
          <Breadcrumbs items={plantBreadcrumbs(plant)} />
          <Link className="back-link" to="/finder">
            <ArrowLeft size={17} aria-hidden="true" />
            {t("Back to Plant Finder")}
          </Link>
        </div>
        <div className="container plant-hero-grid">
          <div className="plant-identity">
            <p className="eyebrow">
              <Leaf size={16} aria-hidden="true" />
              {t("{type} profile", { type: t(labelFor("type", plant.type)) })}
            </p>
            <h1>{t(plant.name)}</h1>
            {scientificName && <i lang="la">{scientificName}</i>}
            {plant.alternativeNames?.length > 0 && <p className="plant-aliases">{t("Also known as")}: {plant.alternativeNames.map(name => t(name)).join(" · ")}</p>}
          </div>
          <div className="plant-hero-image-frame">
            <div className="profile-photo">
              <PlantImage plant={plant} size="hero" sizes="(max-width: 48rem) 91vw, (max-width: 100rem) 43vw, 660px" />
            </div>
            {photoCredit && <PhotoCredit credit={photoCredit} />}
          </div>
          <div className="plant-hero-copy">
            <p>{t(description)}</p>
            <div className="profile-badges">
              <Badge category="category" value={plant.category} />
              <Badge category="difficulty" value={plant.difficulty} />
              <span>{formatList(plant.climates, "climate", t)}</span>
              <span>{t(labelFor("type", plant.type))}</span>
            </div>
            <div className="profile-actions">
              {!isTechniqueProfile && <AddToGarden plant={plant} />}
              <SavePlantButton plant={plant} className="profile-save-button" />
              <ComparePlantButton plant={plant} className="profile-compare-button" />
              {cutouts.some(asset => asset.id === plant.id) && <VisualisePlantButton plant={plant} />}
            </div>
            <div className="profile-jumps">
              {!isTechniqueProfile && <a className="text-link" href="#plant-facts">{t("Plant facts")} <ArrowDown size={15} aria-hidden="true" /></a>}
              <a className="text-link" href="#growing-guide">{t("Growing guide")} <ArrowDown size={15} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container plant-detail-grid">
          <article className="detail-card">
            <h2>{t("Growing conditions")}</h2>
            <dl className="plant-facts">
              <div>
                <dt>
                  <Compass size={17} aria-hidden="true" />
                  {t("Difficulty")}
                </dt>
                <dd>{t(labelFor("difficulty", plant.difficulty))}</dd>
              </div>
              <div>
                <dt>
                  <ThermometerSun size={17} aria-hidden="true" />
                  {t("Climate")}
                </dt>
                <dd>{formatList(plant.climates, "climate", t)}</dd>
              </div>
              <div>
                <dt>
                  <Leaf size={17} aria-hidden="true" />
                  {t("Type")}
                </dt>
                <dd>{t(labelFor("type", plant.type))}</dd>
              </div>
            </dl>
          </article>

          <article className="detail-card shop-card">
            <h2>{isTechniqueProfile ? t("Technique guide") : t("Is this plant right for me?")}</h2>
            <ul className="guide-links">
              {isTechniqueProfile ? (
                <li><a href="#growing-guide">{t("Learn how to do this")}</a></li>
              ) : (
                <li><Link to={"/finder?" + new URLSearchParams({ category: plant.category, difficulty: plant.difficulty })}>{t("Find plants with similar care needs")}</Link></li>
              )}
              {indoorPicks.some(pick => pick.slug === plant.slug) && (
                <li><Link to="/best-indoor-plants">{t("Best indoor plants for your space")}</Link></li>
              )}
              {lowMaintenancePicks.some(pick => pick.slug === plant.slug) && (
                <li><Link to="/low-maintenance-plants">{t("Low-maintenance plants")}</Link></li>
              )}
              {standaloneAnswerPaths.filter(path => answerGuides[path].table.rows.some(row => row.slug === plant.slug)).map(path => (
                <li key={path}><Link to={path}>{t(path === "/pet-safe-houseplants" ? "Pet-safe houseplants" : "Low-light houseplants")}</Link></li>
              ))}
              {relatedArticles.map(post => (
                <li key={post.slug}><Link to={"/blog/" + post.slug}>{t(post.title)}</Link></li>
              ))}
            </ul>
            {shopUrl && !isTechniqueProfile && <>
              <a className="text-link" href={shopUrl} target="_blank" rel="sponsored noopener noreferrer">{t("Shop seeds here")}</a>
              <p className="shop-note">{t("Sponsored shopping link; may be an affiliate link.")}</p>
            </>}
          </article>
        </div>
      </section>

      {!isTechniqueProfile && <PlantGrowingFacts traits={traits} />}
      <PlantGuides key={plant.id} guide={guide} evidence={evidence} />

      <section className="section muted">
        <div className="container">
          <SectionHeader eyebrow={t("Related")} title={t("Explore similar profiles")}>{t("Related plants share a type, climate, or difficulty with {name}.", { name: t(plant.name) })}</SectionHeader>
          <div className="card-grid three">
            {relatedPlants.map((relatedPlant) => (
              <PlantCard key={relatedPlant.id} plant={relatedPlant} variant="related" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
