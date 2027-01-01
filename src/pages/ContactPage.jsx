import { useLanguage } from "../i18n/context.js";
import { Link } from "react-router-dom";
import OfficialProfiles from "../components/OfficialProfiles.jsx";
import { contactEmail } from "../data/siteInfo.js";
import { Mail } from "lucide-react";

export default function ContactPage() {
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-heading">
          <h1>{t("Contact Floraseek")}</h1>
          <p>{t("Email Lincoln Zhang, the creator of Floraseek, with questions or suggestions about the website.")}</p>
          <p className="contact-email">
            <Mail size={19} aria-hidden="true" />
            <a className="text-link" href={"mailto:" + contactEmail}>
              {contactEmail}
            </a>
          </p>
          <Link className="text-link" to="/about">{t("About Floraseek")}</Link>
        </div>
        <div className="policy-list">
          <section className="detail-card">
            <h2>{t("Correct a plant profile")}</h2>
            <p>{t("Include the page link, the scientific name and the detail to check. A link to a botanical garden or university reference helps us verify the correction.")}</p>
            <Link className="text-link" to="/plants">{t("Browse plant profiles")}</Link>
          </section>
          <section className="detail-card">
            <h2>{t("Report a website problem")}</h2>
            <p>{t("Tell us which tool you used, what you expected and what happened. Include your browser and device. Leave out private photos and personal details.")}</p>
            <Link className="text-link" to="/#how-it-works">{t("How Floraseek works")}</Link>
          </section>
          <OfficialProfiles />
        </div>
      </div>
    </section>
  );
}
