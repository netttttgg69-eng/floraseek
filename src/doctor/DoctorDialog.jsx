import { useEffect, useRef, useState } from "react";
import { Stethoscope } from "lucide-react";
import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { displayDate } from "../garden/careLabels.js";
import { localDay } from "../garden/calendar.js";
import { emptyAnswers, symptoms, unknown } from "./guidance.js";
import { deleteObservation, readObservations, saveObservation, standalone } from "./history.js";
import { plantLabel } from "./labels.js";
import { ObservationForm } from "./Observation.jsx";
import Findings, { ObservationSummary } from "./Findings.jsx";
import "./doctor.css";

function fresh(specimen) {
  return { specimen, journal: null, answers: emptyAnswers(), photo: null, keep: false, note: "", day: localDay() };
}

const titles = {
  edit: "Plant check", review: "Your observations", history: "Saved observations",
  detail: "Saved observation", remove: "Delete observation?",
};

export default function DoctorDialog({ plants, specimen, dismiss, trigger }) {
  const { t, locale } = useLanguage();
  const [view, setView] = useState("edit");
  const [previous, setPrevious] = useState("edit");
  const [draft, setDraft] = useState(() => fresh(specimen));
  const [saved, setSaved] = useState(null);
  const [history, setHistory] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const title = useRef(null);
  const alert = useRef(null);
  const success = useRef(null);
  const edit = changes => setDraft(current => ({ ...current, ...changes }));
  const label = payload => {
    if (payload.specimenId === standalone) return t("No linked plant");
    const owner = (plants ?? [specimen]).find(row => row.id === payload.specimenId);
    return owner ? plantLabel(t, owner) : t("Plant unavailable");
  };

  useEffect(() => {
    if (error) alert.current?.focus();
    else if (status) success.current?.focus();
    else {
      title.current?.focus({ preventScroll: true });
      const dialog = title.current?.closest("dialog");
      if (dialog) dialog.scrollTop = 0;
    }
  }, [view, error, status]);

  function show(next) {
    setStatus("");
    setError("");
    setView(next);
  }

  function editAnswers() {
    if (draft.specimen) {
      const current = (plants ?? [specimen]).find(row => row.id === draft.specimen.id);
      if (current) edit({ specimen: current });
    }
    show("edit");
  }

  async function loadHistory() {
    setHistory(null);
    show("history");
    try {
      const result = await readObservations();
      if (specimen) result.items = result.items.filter(row => row.payload.specimenId === specimen.id);
      setHistory(result);
    } catch {
      setError("History is unavailable. Check browser storage. You can still review observations without saving.");
    }
  }

  async function write(remove = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (remove) {
        await deleteObservation(selected);
        if (selected.id === saved) {
          setDraft(fresh(specimen));
          setSaved(null);
          setPrevious("edit");
        }
        setHistory(current => ({ ...current, items: current.items.filter(row => row.id !== selected.id) }));
        setSelected(null);
        show("history");
        setStatus("Observation deleted.");
      } else {
        const [row] = await saveObservation(draft);
        setSaved(row.id);
        if (!draft.keep) edit({ photo: null });
        setStatus("Observation saved in this browser.");
      }
    } catch (reason) {
      if (remove) setError("Could not delete this observation. Refresh history and try again.");
      else if (reason.name === "VersionError") setError("The plant or journal changed. Review the link or remove it before saving again.");
      else setError("Nothing was saved. Check browser storage or try without the photo. Your draft is still here.");
    } finally {
      setBusy(false);
    }
  }

  const historyButton = <Button className="doctor-history" disabled={busy}
    onClick={() => { setPrevious(view); loadHistory(); }}>{t("Saved observations")}</Button>;

  return <Modal className="garden-dialog doctor-dialog" label={t("FloraDoctor")} trigger={trigger} onDismiss={() => { if (!busy) dismiss(); }}>
    <div className="doctor-brand"><Stethoscope size={18} aria-hidden="true" />FloraDoctor</div>
    <h2 ref={title} tabIndex={-1}>{t(titles[view])}</h2>
    <div className="doctor-content" aria-busy={busy}>
      {error && <p ref={alert} role="alert" tabIndex={-1}>{t(error)}</p>}
      {status && <p ref={success} role="status" tabIndex={-1}>{t(status)}</p>}
      {view === "edit" && <ObservationForm {...{ plants, draft, edit }}
        review={() => { edit({ day: localDay() }); show("review"); }}
        history={() => { setPrevious("edit"); loadHistory(); }} />}
      {view === "review" && <>
        <Findings answers={draft.answers} />
        <ObservationSummary data={draft} plant={plantLabel(t, draft.specimen)} />
        {!saved && <>
          <p>{t("Saving is optional. Anyone using this browser profile can see saved observations. Garden backups exclude them.")}</p>
          {draft.photo && <label className="doctor-check">
            <input type="checkbox" name="keep" checked={draft.keep} disabled={busy} onChange={event => edit({ keep: event.target.checked })} />
            {t("Include a local copy of this photo")}
          </label>}
        </>}
        <div className="garden-actions">
          {!saved ? <>
            <Button className="doctor-edit" disabled={busy} onClick={editAnswers}>{t("Edit answers")}</Button>
            <Button className="doctor-save" variant="primary" disabled={busy} onClick={() => write()}>{t("Save observation")}</Button>
          </> : <Button className="doctor-new" onClick={() => { setSaved(null); setDraft(fresh(specimen)); show("edit"); }}>{t("New check")}</Button>}
          {historyButton}
        </div>
      </>}
      {view === "history" && <>
        <div className="garden-actions">
          <Button className="doctor-back" onClick={() => show(previous)}>{t("Back to check")}</Button>
          <Button className="doctor-refresh" onClick={loadHistory}>{t("Refresh history")}</Button>
        </div>
        {specimen && <strong>{plantLabel(t, specimen)}</strong>}
        {!history && !error && <LoadingStatus>{t("Loading observations…")}</LoadingStatus>}
        {history?.unsupported && <p>{t("Some saved observations need a compatible version of FloraDoctor. They are unchanged.")}</p>}
        {history?.items.length === 0 && <p className="doctor-empty">{t("No saved observations to show.")}</p>}
        {history?.items.map(row => <Button className="doctor-row" key={row.id} onClick={() => { setSelected(row); show("detail"); }}>
          <strong>{label(row.payload)}</strong>
          <time dateTime={row.payload.day}>{displayDate(locale, row.payload.day)}</time>
          <span>{row.payload.answers.symptoms.map(id => t(symptoms[id])).join(" · ") || t(unknown)}</span>
        </Button>)}
      </>}
      {view === "detail" && <>
        <ObservationSummary data={selected.payload} plant={label(selected.payload)} saved />
        <Findings answers={selected.payload.answers} />
        <div className="garden-actions">
          <Button className="doctor-back" onClick={loadHistory}>{t("Saved observations")}</Button>
          <Button className="doctor-remove" onClick={() => show("remove")}>{t("Delete observation")}</Button>
        </div>
      </>}
      {view === "remove" && <>
        <p>{t("This permanently removes the observation and its photo from this browser. Your plant and journal stay unchanged.")}</p>
        <div className="garden-actions">
          <Button disabled={busy} onClick={() => show("detail")}>{t("Cancel")}</Button>
          <Button variant="primary" disabled={busy} onClick={() => write(true)}>{t("Delete observation")}</Button>
          {error && <Button onClick={loadHistory}>{t("Refresh history")}</Button>}
        </div>
      </>}
    </div>
  </Modal>;
}
