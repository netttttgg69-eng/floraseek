import { useLanguage } from "../i18n/context.js";
import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import OfficialProfiles from "../components/OfficialProfiles.jsx";
import { siteDescription } from "../data/siteInfo.js";
import PhotoCredits from "../components/PhotoCredits.jsx";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-heading about-intro">
          <p className="eyebrow">
            <Sprout size={16} aria-hidden="true" />
            <Link to="/">{t("Floraseek homepage")}</Link>
          </p>
          <h1 className="about-heading">
            <img src="/favicon-512x512.png" width="56" height="56" alt="" />
            {t("About Floraseek")}
          </h1>
          <p>{t(siteDescription)}</p>
          <p>{t("Floraseek runs in your browser at floraseek.org. It helps you choose what to grow. The discontinued plant identification app from the United Arab Emirates was a separate project.")}</p>
          <OfficialProfiles />
          <h2>{t("About the Creator")}</h2>
          <p>
            {t("Floraseek was created by Lincoln Zhang as a personal project to make choosing plants simpler and more accessible.")}
          </p>
          <p>
            {t("Lincoln designed the website to help people discover plants based on their climate, difficulty, and preferences. While building Floraseek, he developed skills in website design, coding, research, organisation, and using feedback to improve a digital product.")}
          </p>
          <p>
            {t("The project also helped Lincoln learn more about different plants and the conditions they need to grow. Floraseek reflects his interest in creating useful online tools that solve everyday problems in a clear and practical way.")}
          </p>
        </div>
        <div className="policy-list">
          <section className="detail-card">
            <h2>{t("How Floraseek works")}</h2>
            <p>{t("The quiz compares your answers with the growing conditions in each profile and explains up to three suggestions. If you already know your constraints, choose filters in Plant Finder instead.")}</p>
            <p>{t("For a dim shelf, start with the low-light guide. Compare the mature sizes of two candidates, then try a supported plant in a room photo with FloraView. The preview shows the arrangement. It cannot measure light or identify plants in the photo.")}</p>
            <ul className="guide-links">
              <li><Link to="/low-light-houseplants">{t("Low-light houseplants")}</Link></li>
              <li><Link to="/#how-it-works">{t("How to use Floraseek")}</Link></li>
            </ul>
          </section>
          <section className="detail-card">
            <h2>{t("From choosing a plant to planning its place")}</h2>
            <ul className="guide-links">
              <li><Link to="/plants">{t("Browse plant profiles")}</Link></li>
              <li><Link to="/flowers">{t("Browse flower profiles")}</Link></li>
              <li><Link to="/blog">{t("Plant care and selection guides")}</Link></li>
              <li><Link to="/finder">{t("Open Plant Finder")}</Link></li>
              <li><Link to="/find-my-plant">{t("Plant recommendation quiz")}</Link></li>
              <li><Link to="/compare">{t("Compare your plants")}</Link></li>
              <li><Link to="/floraview">FloraView</Link></li>
            </ul>
          </section>
          <section className="detail-card">
            <h2>{t("How to use our plant information")}</h2>
            <p>{t("Our profiles and recommendation guides link to botanical, horticultural and animal-toxicity references where available. Scientific names help distinguish plants with similar common names. Conditions vary with location, season and cultivation; unknown traits are not a safety guarantee.")}</p>
            <p>{t("Floraseek is an educational project. AI has assisted its development, and we do not claim that every plant fact has been professionally reviewed.")}</p>
            <Link className="text-link" to="/ai-policy">{t("AI Policy")}</Link>
          </section>
          <section className="detail-card">
            <h2>{t("Shopping links and corrections")}</h2>
            <p>{t("Shopping links, when available, are marked as sponsored and may be affiliate links. Check the retailer's botanical name, size and care information before purchasing.")}</p>
            <p>{t("Found an error? Send the profile URL, scientific name and a reliable source through our contact page so the information can be checked.")}</p>
            <Link className="text-link" to="/contact">{t("Contact Floraseek")}</Link>
          </section>
        </div>
        <PhotoCredits />
      </div>
    </section>
  );
}
