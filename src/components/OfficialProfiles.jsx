import { useLanguage } from "../i18n/context.js";
import { officialProfiles } from "../data/siteInfo.js";

export default function OfficialProfiles() {
  const { t } = useLanguage();
  return (
    <section id="official-profiles">
      <h2>{t("Official Floraseek profiles")}</h2>
      <ul className="guide-links">
        {Object.entries(officialProfiles).map(([platform, href]) => (
          <li key={platform}><a href={href} target="_blank" rel="noopener noreferrer">{t("Floraseek on {platform}", { platform })}</a></li>
        ))}
      </ul>
    </section>
  );
}
