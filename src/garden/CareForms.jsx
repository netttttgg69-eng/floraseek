import { useEffect, useState } from "react";
import { Button } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { growthStages, seasons, types, units } from "./care.js";
import { labels } from "./careLabels.js";
import { careEvidence } from "./evidence.js";

function CareReference({ catalogueId, settings, type }) {
  const { t, locale } = useLanguage();
  const [reference, setReference] = useState(null);
  useEffect(() => {
    let active = true;
    const translations = locale === "en" ? [{}] :
      import("../i18n/catalogs.js").then(({ loadSections }) => loadSections(locale, ["finder"]));
    Promise.all([import("../data/discovery.js"), translations]).then(([{ profiles }, [terms]]) => {
      if (active) setReference({ profile: profiles.find(row => row.plant.id === catalogueId), terms, locale });
    }).catch(() => { /* The form is usable without catalogue evidence. */ });
    return () => { active = false; };
  }, [catalogueId, locale]);
  if (reference?.profile?.plant.id !== catalogueId || reference.locale !== locale) return null;
  const entries = careEvidence(reference.profile.evidence, type, settings);
  if (!entries.length) return null;
  return (
    <aside className="care-evidence">
      <strong>{t("From the catalogue")}</strong>
      {entries.map(({ source, taxon, values }, i) => (
        <p key={i}>{values.map(value => reference.terms[value] ?? value).join(" · ")}{" "}
          <a className="text-link" href={source} target="_blank" rel="noreferrer">{taxon}&nbsp;↗</a>
        </p>
      ))}
    </aside>
  );
}

function Choice({ name, title, options, value, onChange }) {
  const { t } = useLanguage();
  return (
    <label>{t(title)}
      <select name={name} value={value} onChange={event => onChange(event.target.value)}>
        {options.map(option => <option key={option} value={option}>{t(labels[option])}</option>)}
      </select>
    </label>
  );
}

function Buttons({ cancel, busy, stale, title }) {
  const { t } = useLanguage();
  return <>
    {stale && <p role="alert">{t("This check or plant changed in another tab. Your draft is here. Cancel to review the latest version.")}</p>}
    <div className="garden-actions">
      <Button onClick={cancel} disabled={busy}>{t("Cancel")}</Button>
      <Button type="submit" variant="primary" disabled={busy || stale}>{t(title)}</Button>
    </div>
  </>;
}

export function ConditionsForm({ owner, submit, ...buttons }) {
  const [season, setSeason] = useState(owner.settings.payload.season);
  const [growth, setGrowth] = useState(owner.settings.payload.growth);
  const { t } = useLanguage();
  return (
    <form className="garden-form" onSubmit={event => { event.preventDefault(); submit({ season, growth }); }}>
      <p>{t("Optional details help select catalogue tips. Update them when conditions change. Your intervals stay the same.")}</p>
      <Choice name="season" title="Local season" options={seasons} value={season} onChange={setSeason} />
      <Choice name="growth" title="Growth stage" options={growthStages} value={growth} onChange={setGrowth} />
      <Buttons {...buttons} title="Save changes" />
    </form>
  );
}

export function ScheduleForm({ owner, record, submit, ...buttons }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(record.payload);
  const update = patch => setDraft(previous => ({ ...previous, ...patch }));
  const custom = draft.type === "other";
  const invalid = custom && !draft.label.trim();
  const suggestions = { water: [3, "days"], feed: [1, "months"], other: [1, "weeks"] };
  const [every, unit] = suggestions[draft.type];
  return (
    <form className="garden-form" autoComplete="off"
      onSubmit={event => { event.preventDefault(); if (!invalid) submit(draft); }}>
      <Choice name="type" title="Check type" options={types} value={draft.type} onChange={type => update({ type })} />
      <CareReference catalogueId={owner.plant.payload.catalogueId} settings={owner.settings.payload} type={draft.type} />
      <label>{t(custom ? "Check name" : "Check name (optional)")}
        <input name="label" required={custom} pattern={custom ? ".*\\S.*" : undefined} maxLength={80}
          value={draft.label} onChange={event => update({ label: event.target.value })} />
      </label>
      <label>{t("Next check")}
        <input type="date" name="scheduledOn" value={draft.scheduledOn} max="9999-12-31"
          onChange={event => update({ scheduledOn: event.target.value })} required />
      </label>
      {record.payload.snoozedUntil && <p>{t("Changing the date or unit clears the snooze.")}</p>}
      <div className="care-period">
        <label>{t("Repeat every")}
          <input type="number" name="every" required min="1" max="365" step="1" value={draft.every}
            onChange={event => update({ every: event.target.value })} />
        </label>
        <Choice name="unit" title="Unit" options={units} value={draft.unit} onChange={value => update({ unit: value })} />
      </div>
      <p>{t("Choose how often to check the plant. Decide what it needs each time.")}</p>
      {!record.revision && !draft.every && <Button className="care-example" onClick={() => update({ every, unit })}>
        {t(draft.type === "water" ? "Try a check every 3 days" : custom ? "Try a weekly check" : "Try a monthly check")}
      </Button>}
      {record.revision > 0 && <label className="care-switch">
        <input name="enabled" type="checkbox" checked={draft.enabled} onChange={event => update({ enabled: event.target.checked })} />
        {t("Include in care checks")}
      </label>}
      <Buttons {...buttons} title={record.revision ? "Save changes" : "Add check"} />
    </form>
  );
}
