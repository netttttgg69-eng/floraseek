import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { Button, LoadingStatus } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { entryLabel, plantLabel } from "./labels.js";
import { prepareJournalPhoto } from "../garden/journalPhotos.js";
import { symptoms, context, crustLabel, unknown } from "./guidance.js";
import { journalOptions, maxNote } from "./history.js";

export function Photo({ blob }) {
  const { t } = useLanguage();
  const [source, setSource] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setSource({ url, blob });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  if (source?.blob !== blob) return null;
  return source.failed ? <p>{t("Photo unavailable.")}</p> :
    <img className="doctor-photo" src={source.url} alt={t("Plant observation photo")}
      onError={() => setSource({ blob, failed: true })} />;
}

function JournalLink({ specimen, journal, change }) {
  const { t, locale } = useLanguage();
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    setError(false);
    try { setEntries(await journalOptions(specimen.id)); }
    catch { setError(true); }
    finally { setBusy(false); }
  }
  if (journal) return <div className="doctor-link">
    <p>{t("Linked journal entry")} · {entryLabel(locale, journal)}</p>
    <Button className="doctor-unlink" onClick={() => { setEntries(null); change(null); }}>{t("Unlink entry")}</Button>
  </div>;
  if (!entries) return <>
    <Button className="doctor-link-journal" disabled={busy} onClick={load}>{t("Link a journal entry")}</Button>
    {error && <p role="alert">{t("Journal unavailable. Continue without a link or try again.")}</p>}
  </>;
  if (!entries.length) return <p>{t("No journal entries for this plant.")}</p>;
  return <label>{t("Growth Journal entry")}
    <select name="journal" value="" onChange={event => change(entries.find(row => row.id === event.target.value))}>
      <option value="">{t("No linked entry")}</option>
      {entries.map((row, index) => <option key={row.id} value={row.id}>{index + 1} · {entryLabel(locale, row)}</option>)}
    </select>
  </label>;
}

export function ObservationForm({ plants, draft, edit, review, history }) {
  const { t } = useLanguage();
  const { answers, specimen, journal, photo, note } = draft;
  const [reading, setReading] = useState(false);
  const [error, setError] = useState(false);
  const file = useRef(null);
  const update = change => edit({ answers: { ...answers, ...change } });
  function toggle(id, checked) {
    update({ symptoms: checked ? [...answers.symptoms, id] : answers.symptoms.filter(item => item !== id) });
  }
  async function attach(event) {
    const image = event.target.files[0];
    event.target.value = "";
    if (!image) return;
    setError(false);
    setReading(true);
    try {
      const result = await prepareJournalPhoto(image);
      edit({ photo: result.payload.blob, keep: false });
    } catch { setError(true); }
    finally { setReading(false); }
  }
  return <form className="garden-form doctor-form" autoComplete="off" onSubmit={event => { event.preventDefault(); review(); }}>
    <p>{t("Check an indoor potted plant. This tool compares observations and cannot diagnose disease.")}</p>
    <Button className="doctor-history" disabled={reading} onClick={history}>{t("Saved observations")}</Button>
    {plants ? plants.length > 0 && <label>{t("Plant in My Garden (optional)")}
      <select name="specimen" value={specimen?.id ?? ""} onChange={event => edit({
        specimen: plants.find(row => row.id === event.target.value) ?? null, journal: null,
      })}>
        <option value="">{t("No linked plant")}</option>
        {plants.map((plant, index) => <option key={plant.id} value={plant.id}>{index + 1} · {plantLabel(t, plant)}</option>)}
      </select>
    </label> : <strong>{plantLabel(t, specimen)}</strong>}
    {specimen && <JournalLink key={specimen.id} {...{ specimen, journal }} change={value => edit({ journal: value })} />}
    <fieldset>
      <legend>{t("What do you notice?")}</legend>
      <div className="doctor-signs">
        {Object.entries(symptoms).map(([id, label]) => <label key={id} className="doctor-check">
          <input type="checkbox" name="symptoms" value={id} checked={answers.symptoms.includes(id)}
            onChange={event => toggle(id, event.target.checked)} />{t(label)}
        </label>)}
      </div>
    </fieldset>
    <div className="doctor-context">
      {Object.entries(context).map(([key, { label, options }]) => <label key={key}>{t(label)}
        <select name={key} value={answers[key]} onChange={event => update({ [key]: event.target.value })}>
          <option value="unknown">{t(unknown)}</option>
          {Object.entries(options).map(([id, value]) => <option key={id} value={id}>{t(value)}</option>)}
        </select>
      </label>)}
    </div>
    <label className="doctor-check"><input name="crust" type="checkbox" checked={answers.crust}
      onChange={event => update({ crust: event.target.checked })} />{t(crustLabel)}</label>
    <label>{t("Private notes (optional)")}
      <textarea name="note" rows={2} value={note} maxLength={maxNote} spellCheck={false} onChange={event => edit({ note: event.target.value })} />
    </label>
    <p>{t("Only the answers above are compared. Notes, photos and journal entries are for your reference. Nothing is uploaded.")}</p>
    {photo && <Photo blob={photo} />}
    {reading && <LoadingStatus>{t("Preparing photo…")}</LoadingStatus>}
    {error && <p role="alert">{t("Could not add this photo. Try a smaller JPG, PNG or WebP up to 12 MiB, or continue with text.")}</p>}
    <input type="file" hidden ref={file} accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={attach} />
    <div className="garden-actions">
      {photo && <Button disabled={reading} onClick={() => edit({ photo: null, keep: false })}>{t("Remove photo")}</Button>}
      <Button disabled={reading} onClick={() => file.current.click()}><Camera size={16} aria-hidden="true" />
        {t(photo ? "Replace photo" : "Add photo")}
      </Button>
      <Button disabled={reading} type="submit" variant="primary">{t("Review observations")}</Button>
    </div>
  </form>;
}
