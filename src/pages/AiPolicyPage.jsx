import { useLanguage } from "../i18n/context.js";
import { Bot, CheckCircle2, Database, Shield } from "lucide-react";
import { analyticsNotice } from "../data/siteInfo.js";

const policySections = [
  {
    icon: Bot,
    title: "How AI assisted",
    body: "AI assisted with planning, coding, design refinement, and organising existing content into a clearer React website structure.",
  },
  {
    icon: CheckCircle2,
    title: "Human review and decision-making",
    body: "Human choices guide what appears on Floraseek, including the final design direction, requested features, and any future content updates.",
  },
  {
    icon: Database,
    title: "Plant information accuracy",
    body: "Floraseek keeps plant information simple and should be treated as an educational discovery guide, not a replacement for expert horticultural advice.",
  },
  {
    icon: Shield,
    title: "Privacy and user data",
    doctor: "FloraDoctor uses the answers you select on this device. Notes and photos are optional. Saved observations stay in this browser profile, separate from garden backups. You can delete them in FloraDoctor.",
    rewards: "FlowerBucks stores your balance, themes and claims in this browser. Optional achievements use garden records. Reward backups include the IDs of qualifying records and exclude your notes and photos.",
    extra: "My Garden stores your plants, locations, notes, care records, journal entries and photos in this browser. Anyone using this browser profile can see them. Garden pages are excluded from analytics. Downloaded backups are plain text.",
    body: "Saved plants and cached climate lookups are stored in the browser. Floraseek does not currently implement sign-in, user accounts, or server-side profiles.",
  },
];

export default function AiPolicyPage() {
  const { t } = useLanguage();

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-heading">
          <p className="eyebrow">{t("Responsible use")}</p>
          <h1>{t("Our AI Policy")}</h1>
          <p>
            {t("This page explains how AI assistance fits into Floraseek and where human judgement, privacy, and plant-information limits matter.")}
          </p>
        </div>

        <div className="policy-list">
          <article className="detail-card">
            <h2>{t("Privacy-conscious analytics")}</h2>
            <p>{t(analyticsNotice)}</p>
            <p>{t("Referral counts are incomplete when browsers or apps hide the source. Google AI Overviews cannot be distinguished reliably from other Google visits by the referring URL alone.")}</p>
          </article>
          {policySections.map(({ body, extra, rewards, doctor, icon: Icon, title }) => (
            <article className="detail-card" key={title}>
              <Icon size={24} aria-hidden="true" />
              <h2>{t(title)}</h2>
              <p>{t(body)}</p>
              {extra && <p>{t(extra)}</p>}
              {rewards && <p>{t(rewards)}</p>}
              {doctor && <p>{t(doctor)}</p>}
            </article>
          ))}
          <article className="detail-card">
            <h2>{t("Limitations of AI-generated assistance")}</h2>
            <p>
              {t("AI-generated assistance can miss context or make mistakes. Floraseek does not claim every plant fact has been professionally reviewed.")}
            </p>
          </article>
          <article className="detail-card">
            <h2>{t("No automated safety decisions")}</h2>
            <p>
              {t("Floraseek does not currently use an AI chatbot and does not make automated personalised safety decisions.")}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
