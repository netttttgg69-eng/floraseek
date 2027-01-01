import { useLanguage } from "../i18n/context.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { beginnerGuide, choosingGuide } from "../data/recommendations.js";
import { plants } from "../data/plants.js";
import BlogCard from "../components/BlogCard.jsx";
import MediumFeedStatus from "../components/MediumFeedStatus.jsx";
import useMediumFeed from "../hooks/useMediumFeed.js";
import ClimateFinder from "../components/ClimateFinder.jsx";
import ExplorePlants from "../components/ExplorePlants.jsx";
import PlantOfWeek from "../components/PlantOfWeek.jsx";

const words = ["Plant", "Houseplant", "Flower", "Succulent", "Tree", "Herb", "Fern", "Cactus", "Shrub"];
const reducedMotion = "(prefers-reduced-motion: reduce)";
const techniqueCount = plants.filter(plant => plant.type === "technique").length;

function DiscoveryGuide() {
  const { t } = useLanguage();
  return (
    <section id="how-it-works" className="section container home-discovery" aria-labelledby="discovery-title">
      <h2 id="discovery-title">{t("How Floraseek works")}</h2>
      <p>{t("The catalogue has {total} entries, including {profiles} plant profiles and {techniques} growing techniques. Browse in English, French or Simplified Chinese.", {
        total: plants.length, profiles: plants.length - techniqueCount, techniques: techniqueCount,
      })}</p>
      <div className="discovery-steps">
        <div>
          <h3><Link to="/finder">{t("Filter the catalogue")}</Link></h3>
          <p>{t("Search by common or scientific name. Combine advanced filters for light, watering, mature size and pet safety.")}</p>
        </div>
        <div>
          <h3><Link to="/compare">{t("Compare your shortlist")}</Link></h3>
          <p>{t("Select Compare on two profiles to see their needs side by side. Open each care guide for planting and watering advice.")}</p>
        </div>
        <div>
          <h3><Link to="/floraview">{t("Try FloraView")}</Link></h3>
          <p>{t("Place cutouts of selected plants in a photo of your room or garden. Move and resize them to try different arrangements.")}</p>
        </div>
      </div>
      <ul className="guide-links">
        <li><Link to="/about">{t("About Floraseek")}</Link></li>
        <li><Link to="/contact">{t("Contact Floraseek")}</Link></li>
      </ul>
    </section>
  );
}

function Headline({ playing }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setStep((value) => value + 1), 2500);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <h1 className="hero-title" aria-label={t("Find your perfect plant")}>
      <span className="hero-intro">{t("Find your perfect")}</span>{" "}
      <span className="hero-words" aria-hidden="true" key={step}>
        {step > 0 && <em className="word-out">{t(words[(step - 1) % words.length])}</em>}
        <em className={step ? "word-in" : ""}>{t(words[step % words.length])}</em>
      </span>
    </h1>
  );
}

function LatestOnMedium() {
  const { t } = useLanguage();
  const { articles, status } = useMediumFeed();
  if (status === "idle" || (status === "ready" && !articles.length)) return null;

  return (
    <section className="section container home-medium" aria-labelledby="medium-title">
      <div className="section-header blog-browser-heading">
        <h2 id="medium-title">{t("Latest on Medium")}</h2>
        <Link className="text-link" to="/blog">
          {t("All articles")} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <MediumFeedStatus status={status} />
      {articles.length > 0 && (
        <div className="blog-grid">
          {articles.slice(0, 3).map(article => <BlogCard key={article.url} post={article} />)}
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia(reducedMotion).matches);
  const [paused, setPaused] = useState(false);
  const playing = !paused && !reduced;

  useEffect(() => {

    const query = window.matchMedia(reducedMotion);
    const syncMotion = () => setReduced(query.matches);
    query.addEventListener("change", syncMotion);
    return () => query.removeEventListener("change", syncMotion);
  }, []);

  return (
    <div className="home-page" data-motion={playing ? "playing" : "paused"}>
      <section className="home-hero container">
        <div className="hero-copy">
          <Headline playing={playing} />
          <p>{t("Floraseek is an independent plant discovery website for home gardeners. Take the quiz or filter plants by light, climate and care needs.")}</p>
          <div className="hero-actions">
            <Link className="button primary" to="/find-my-plant">{t("Take the plant quiz")}</Link>
            <Link className="button secondary" to="/finder">{t("Open Plant Finder")}</Link>
          </div>
        </div>
        <div className="hero-emblem" aria-hidden="true">
          <div className="leaf-solid">
            {/* Each slice uses the original leaf silhouette to give the rotating edge depth. */}
            {Array.from({ length: 11 }, (_, index) => (
              <span key={index} style={{ "--depth": `${index - 5}px` }} />
            ))}
          </div>
        </div>
      </section>
      <ExplorePlants playing={playing} reduced={reduced} onToggle={() => setPaused((value) => !value)} />
      <section className="section container">
        <h2 className="section-title">{t("Plant of the Week")}</h2>
        <PlantOfWeek />
      </section>
      <DiscoveryGuide />
      <section className="section container">
        <h2>{t("What plant should I get?")}</h2>
        <p>{t("Choose a spot first. A trailing pothos can grow down from a shelf, while a rubber plant needs room to grow upwards. Then consider how often you want to check the soil.")}</p>
        <ul className="guide-links">
          <li><Link to="/best-indoor-plants">{t("Best indoor plants for your space")}</Link></li>
          <li><Link to={beginnerGuide}>{t("Seven houseplants for beginners")}</Link></li>
          <li><Link to={choosingGuide}>{t("How to choose a plant")}</Link></li>
          <li><Link to="/low-maintenance-plants">{t("Low-maintenance plants")}</Link></li>
          <li><Link to="/pet-safe-houseplants">{t("Pet-safe houseplants")}</Link></li>
          <li><Link to="/low-light-houseplants">{t("Low-light houseplants")}</Link></li>
        </ul>
      </section>
      <section className="section container climate-section">
        <ClimateFinder />
      </section>
      <LatestOnMedium />
    </div>
  );
}
