import { useEffect, useRef, useState } from "react";
import { Camera, Leaf, Pencil } from "lucide-react";
import { Button, LoadingStatus } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { checkTitle, displayDate } from "./careLabels.js";
import { maxNote, measurementChange, measures } from "./journal.js";
import { prepareJournalPhoto } from "./journalPhotos.js";

const labels = { heightCm: "Height (cm)", spreadCm: "Spread (cm)", leafCount: "Leaf count" };

function Photo({ photo, date, lazy = false }) {
  const { t } = useLanguage();
  const [source, setSource] = useState(null);
  const blob = photo?.payload.blob;
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setSource({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  if (!blob || (source?.failed && source.blob === blob)) return <p>{t("Photo unavailable. Repair it from a garden backup or edit this entry.")}</p>;
  if (blob !== source?.blob) return null;
  return <img src={source.url} alt={t("Plant observation on {date}", { date })} loading={lazy ? "lazy" : "eager"}
    onError={() => setSource({ blob, failed: true })} />;
}

function eventLabel({ t, locale }, event) {
  return t(event.action === "complete" ? "{check} completed · {date}" : "{check} skipped · {date}", {
    check: checkTitle(t, event), date: displayDate(locale, event.on),
  });
}

function Measurements({ entry, after }) {
  const { t, locale } = useLanguage();
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, signDisplay: after ? "exceptZero" : "auto" });
  const values = measures.map(key => [key, after ? measurementChange(entry, after, key) : entry.payload[key]])
    .filter(([, value]) => value !== null);
  if (!values.length) return after && <p>{t("Record the same measurement in both entries to see the change.")}</p>;
  return (
    <dl className="journal-measures">
      {values.map(([key, value]) => <div key={key}><dt>{t(labels[key])}</dt><dd>{format.format(value)}</dd></div>)}
    </dl>
  );
}

export function Observation({ entry, data, edit, remove, zoom, disabled }) {
  const language = useLanguage();
  const { t, locale } = language;
  const { on, note, photoId, careEventId } = entry.payload;
  const event = data.events.get(careEventId);
  const date = displayDate(locale, on);
  const photo = data.photos.get(photoId);
  return (
    <article className="journal-observation">
      {photoId && (zoom && photo ?
        <button className="journal-zoom" type="button" onClick={zoom} aria-label={t("View photo from {date}", { date })}>
          <Photo photo={photo} date={date} lazy />
        </button> : <Photo photo={photo} date={date} />)}
      <div>
        <time dateTime={on}>{date}</time>
        {note && <p className="journal-note">{note}</p>}
        <Measurements entry={entry} />
        {event && <p className="journal-event"><Leaf size={15} aria-hidden="true" />{eventLabel(language, event)}</p>}
        {edit && <div className="garden-actions">
          <Button disabled={disabled} onClick={edit}><Pencil size={15} aria-hidden="true" />{t("Edit")}</Button>
          <Button disabled={disabled} onClick={remove}>{t("Delete")}</Button>
        </div>}
      </div>
    </article>
  );
}

export function Comparison({ data }) {
  const { t, locale } = useLanguage();
  const { entries } = data;
  const [start, setStart] = useState(entries[0].id);
  const [end, setEnd] = useState(entries.at(-1).id);
  // If another tab moved or removed an endpoint, keep the pair ordered.
  const from = entries.findIndex(row => row.id === start);
  const to = entries.findIndex(row => row.id === end);
  const firstIndex = from >= 0 && from < to ? from : 0;
  const lastIndex = to > firstIndex ? to : entries.length - 1;
  const earlier = entries[firstIndex];
  const later = entries[lastIndex];
  function side(first) {
    const entry = first ? earlier : later;
    return (
      <div>
        <label>{t(first ? "Earlier entry" : "Later entry")}
          <select value={entry.id} onChange={event => (first ? setStart : setEnd)(event.target.value)}>
            {entries.map((row, i) => <option key={row.id} value={row.id}
              disabled={first ? i >= lastIndex : i <= firstIndex}>
              {displayDate(locale, row.payload.on)} · {i + 1}
            </option>)}
          </select>
        </label>
        <Observation entry={entry} data={data} />
      </div>
    );
  }
  return <>
    <div className="journal-comparison">{side(true)}{side(false)}</div>
    <div className="journal-change">
      <strong>{t("Change between entries")}</strong>
      <Measurements entry={earlier} after={later} />
    </div>
  </>;
}

export function EntryEditor({ initial, data, stale, disabled, cancel, submit, preparing, setPreparing }) {
  const language = useLanguage();
  const { t, locale } = language;
  const [draft, setDraft] = useState(initial.payload);
  const [photo, setPhoto] = useState(null);
  const [issue, setIssue] = useState("");
  const picker = useRef(null);
  const update = patch => setDraft(previous => ({ ...previous, ...patch }));
  const empty = !draft.note.trim() && !draft.photoId && measures.every(key => draft[key] === null || draft[key] === "");
  const selected = photo ?? data.photos.get(draft.photoId);

  async function attach(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setIssue("");
    setPreparing(true);
    try {
      const ready = await prepareJournalPhoto(file);
      setPhoto(ready);
      update({ photoId: ready.id });
    } catch (reason) {
      if (reason.name === "PhotoSizeError") setIssue("Choose a smaller photo up to 12 MiB and 80 megapixels, or save without it.");
      else if (reason.name === "PhotoContextError") setIssue("Photo storage needs a secure browser connection. You can still save text.");
      else setIssue("Could not read this photo. Choose a JPG, PNG or WebP, or save without it.");
    } finally {
      setPreparing(false);
    }
  }

  function save(event) {
    event.preventDefault();
    if (empty || stale || disabled) return;
    const payload = { ...draft, note: draft.note.trim() };
    for (const key of measures) payload[key] = draft[key] === "" || draft[key] === null ? null : Number(draft[key]);
    submit({ ...initial, payload }, photo);
  }

  return (
    <form className="garden-form journal-form" onSubmit={save} autoComplete="off" aria-busy={disabled}>
      <label>{t("Observation date")}
        <input required name="on" type="date" disabled={disabled && !preparing} max="9999-12-31" value={draft.on}
          onChange={event => update({ on: event.target.value })} />
      </label>
      <label>{t("What changed?")}
        <textarea name="note" disabled={disabled && !preparing} maxLength={maxNote} rows={3} value={draft.note} spellCheck={false}
          onChange={event => update({ note: event.target.value })} />
      </label>
      <div className="journal-inputs">
        {measures.map(key => <label key={key}>{t(labels[key])}
          <input name={key} type="number" disabled={disabled && !preparing} min="0" step={key === "leafCount" ? "1" : "0.01"} max="99999"
            value={draft[key] ?? ""} onChange={event => update({ [key]: event.target.value })} />
        </label>)}
      </div>
      {data.events.size > 0 && <label>{t("Related care check (optional)")}
        <select name="careEventId" disabled={disabled && !preparing} value={draft.careEventId} onChange={event => update({ careEventId: event.target.value })}>
          <option value="">{t("No linked check")}</option>
          {Array.from(data.events, ([id, care]) => <option key={id} value={id}>{eventLabel(language, care)}</option>)}
        </select>
      </label>}
      <div className="journal-attachment">
        {draft.photoId && <Photo photo={selected} date={displayDate(locale, draft.on || initial.payload.on)} />}
        <div>
          <input ref={picker} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={attach} />
          <div className="garden-actions">
            <Button disabled={disabled} onClick={() => picker.current.click()}>
              <Camera size={16} aria-hidden="true" />{t(draft.photoId ? "Replace photo" : "Add photo")}
            </Button>
            {draft.photoId && <Button disabled={disabled} onClick={() => {
              setPhoto(null); update({ photoId: "" }); setIssue("");
            }}>{t("Remove photo")}</Button>}
          </div>
          <p>{t("JPG, PNG or WebP up to 12 MiB. Only a compressed copy is saved in this browser.")}</p>
          {preparing && <LoadingStatus>{t("Preparing photo…")}</LoadingStatus>}
          {issue && <p role="alert">{t(issue)}</p>}
        </div>
      </div>
      {empty && <p>{t("Add a note, measurement or photo to save an entry.")}</p>}
      {stale && <p role="alert">{t("This entry changed in another tab. Your draft is still here. Cancel to see the saved version.")}</p>}
      <div className="garden-actions">
        <Button disabled={preparing} onClick={cancel}>{t("Cancel")}</Button>
        <Button type="submit" variant="primary" disabled={disabled || stale || empty}>
          {t(initial.revision ? "Save changes" : "Save entry")}
        </Button>
      </div>
    </form>
  );
}
