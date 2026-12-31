import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/context.js";
import { displayDate } from "../garden/careLabels.js";
import { assess, context, crustLabel, followUp, previewHost, sources, symptoms, unknown } from "./guidance.js";
import { entryLabel } from "./labels.js";
import { Photo } from "./Observation.jsx";
import { resolveJournal } from "./history.js";

function LinkedEntry({ payload }) {
  const { t, locale } = useLanguage();
  const [entry, setEntry] = useState(undefined);
  useEffect(() => {
    let active = true;
    resolveJournal(payload).then(value => { if (active) setEntry(value); })
      .catch(() => { if (active) setEntry(null); });
    return () => { active = false; };
  }, [payload]);
  if (entry === undefined) return null;
  return <p>{entry ? t("Linked journal entry") + " · " + entryLabel(locale, entry)
    : t("The linked journal entry changed or is unavailable.")}</p>;
}

export function ObservationSummary({ data, plant, saved = false }) {
  const { t, locale } = useLanguage();
  const { answers, note, photo, day } = data;
  return <section className="doctor-summary">
    <h3>{plant}</h3>
    <time dateTime={day}>{displayDate(locale, day)}</time>
    <p>{answers.symptoms.map(id => t(symptoms[id])).join(" · ") || t(unknown)}</p>
    <dl>
      {Object.entries(context).map(([id, { label, options }]) => <div key={id}>
        <dt>{t(label)}</dt><dd>{t(options[answers[id]] ?? unknown)}</dd>
      </div>)}
    </dl>
    {answers.crust && <p>{t(crustLabel)}</p>}
    {note && <p className="doctor-note">{note}</p>}
    {data.journal && <p>{t("Linked journal entry")} · {entryLabel(locale, data.journal)}</p>}
    {data.journalId && <LinkedEntry payload={data} />}
    {photo && <Photo blob={photo} />}
    {saved && <p>{t("Saved on this device")}</p>}
  </section>;
}

export default function Findings({ answers }) {
  const { t } = useLanguage();
  const preview = previewHost(window.location.hostname);
  const { code, matches, summary, escalation } = assess(answers, preview);
  return <section className="doctor-findings" data-outcome={code}>
    {preview && <span className="doctor-preview">{t("Local preview · Observation only")}</span>}
    <h3>{t(matches.length ? "Possible explanations" : "No conclusion")}</h3>
    <p>{t(summary)}</p>
    {matches.map(rule => {
      const source = sources[rule.source];
      return <article key={rule.id} className="doctor-pattern">
        <h4>{t(rule.title)}</h4>
        <p className="doctor-evidence">{rule.evidence.map(value => t(value)).join(" · ")}</p>
        <p>{t(rule.explanation)}</p>
        <strong>{t("What to observe next")}</strong>
        <p>{t(rule.next)}</p>
        <a className="text-link" href={source.url} rel="noreferrer noopener" referrerPolicy="no-referrer" target="_blank">
          {t(source.label)} <span aria-hidden="true">↗</span>
        </a>
      </article>;
    })}
    {preview && !matches.length && code !== "rapid" && <p>{t(followUp)}</p>}
    <p className="doctor-escalation">{t(escalation)}</p>
  </section>;
}
