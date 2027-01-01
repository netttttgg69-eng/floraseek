import { useLanguage } from "../i18n/context.js";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import FactSource from "./FactSource.jsx";

function referenceTitle(t, title) {
  const localized = t(title);
  // Older guides supply only the Latin name after the publisher. Keep any
  // translated subject or qualifier that a newer guide supplies.
  if (!title.startsWith("NC State Extension · ")) return localized;
  return localized.replace(/^[^·]+(?= · )/, () => t("NC State Extension"));
}

function GuideSection({ title, steps }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <section className="guide-section">
      <h2>
        <button type="button" id={id} aria-expanded={open} aria-controls={id + "-steps"}
          onClick={() => setOpen(!open)}>
          <span>{t(title)}</span>
          <small>{steps.length} {steps.length === 1 ? t("step") : t("steps")}</small>
          <ChevronDown size={19} aria-hidden="true" />
        </button>
      </h2>
      <div className="guide-panel" id={id + "-steps"} aria-hidden={!open} data-open={open}>
        <div>
          <ol className="guide-steps">
            {steps.map(({ title, instruction, note }) => (
              <li key={title}>
                <h3>{t(title)}</h3>
                <p>{t(instruction)}</p>
                {note && <p className="guide-note"><strong>{t("Note")}</strong> {t(note)}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function PlantGuides({ guide, evidence }) {
  const { t } = useLanguage();
  if (!guide) return null;
  const cited = new Set(guide.references.map(ref => ref.url));
  const factSources = new Map();
  for (const record of Object.values(evidence).flat()) {
    if (!cited.has(record.source)) factSources.set(record.source, record);
  }
  return (
    <div className="container plant-guides" id="growing-guide">
      <GuideSection title="How to Plant" steps={guide.planting} />
      <GuideSection title="How to Care for Your Plant" steps={guide.care} />
      <div className="guide-references" id="profile-sources">
        <span>{t("Sources")}</span>
        <ul>
          {guide.references.map(({ title, url }) => (
            <li key={url}><a href={url}>{referenceTitle(t, title)}</a></li>
          ))}
          {[...factSources.values()].map(record => (
            <li key={record.source}><FactSource record={record} /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
