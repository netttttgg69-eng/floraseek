import { useEffect, useRef, useState } from "react";
import { Download, Plus, Sprout } from "lucide-react";
import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { plantTitle } from "./careLabels.js";
import { newEntry } from "./journal.js";
import { downloadBackup } from "./journalBackup.js";
import { Comparison, EntryEditor, Observation } from "./JournalEntry.jsx";

function Timeline({ data, plant, show, disabled, download }) {
  const { t, locale } = useLanguage();
  const [oldest, setOldest] = useState(false);
  const [limit, setLimit] = useState(12);
  const { entries, usage } = data;
  const archived = plant.payload.archived;
  const visible = oldest ? entries.slice(0, limit) : entries.slice(-limit).reverse();
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const used = usage.bytes > 0 && usage.bytes < 10486 ? "<" + format.format(0.01) : format.format(usage.bytes / 1048576);
  return (
    <div className="journal-timeline">
      {archived && <p>{t("Restore this plant to add or change entries.")}</p>}
      <div className="garden-actions">
        {!archived && <Button variant="primary" disabled={disabled} onClick={() => show("edit")}>
          <Plus size={17} aria-hidden="true" />{t("New entry")}
        </Button>}
        {entries.length > 1 && <Button disabled={disabled} onClick={() => show("compare")}>{t("Compare entries")}</Button>}
        {entries.length > 0 && <Button disabled={disabled} onClick={download}>
          <Download size={16} aria-hidden="true" />{t("Export journal")}
        </Button>}
      </div>
      {entries.length === 0 ? <div className="journal-empty">
        <Sprout size={36} aria-hidden="true" />
        <h3>{t("Your first observation")}</h3>
        <p>{t("Start with a leaf count, a photo or a few words. Add another entry later to compare growth.")}</p>
      </div> : <>
        <div className="journal-order">
          <strong>{t("Entries · {count}", { count: entries.length })}</strong>
          {entries.length > 1 && <select aria-label={t("Timeline order")} value={oldest ? "old" : "new"}
            onChange={event => setOldest(event.target.value === "old")}>
            <option value="new">{t("Newest first")}</option>
            <option value="old">{t("Oldest first")}</option>
          </select>}
        </div>
        <ol>
          {visible.map(row => <li key={row.id}>
            <Observation entry={row} data={data} disabled={disabled}
              edit={archived ? null : () => show("edit", row)} remove={() => show("delete", row)}
              zoom={() => show("photo", row)} />
          </li>)}
        </ol>
        {limit < entries.length && <Button onClick={() => setLimit(n => n + 12)}>{t("Show more entries")}</Button>}
      </>}
      <div className="journal-storage">
        <p>{t("Garden photos · {count} of 128 · {used} of 32 MiB", { count: usage.count, used })}</p>
        <p>{t("Stored only in this browser. Export includes this plant, its care records, notes and photos. Keep the file private.")}</p>
      </div>
    </div>
  );
}

export default function JournalDialog({ plant, garden, today, onDismiss }) {
  const { t } = useLanguage();
  const { journal, unavailable } = garden;
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState({ name: "list" });
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const heading = useRef(null);
  const alert = useRef(null);
  const { name, entry } = view;
  const previous = entry && data?.entries.find(row => row.id === entry.id);
  const stale = Boolean(entry?.revision && previous?.revision !== entry.revision);
  const title = {
    list: "Growth Journal", compare: "Compare entries", delete: "Delete entry?",
    photo: "Observation", edit: entry?.revision ? "Edit entry" : "New entry",
  }[name];

  useEffect(() => {
    let active = true;
    journal(plant.id).then(snapshot => {
      if (active) { setData(snapshot); setFailed(false); }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [plant, journal, attempt]);
  useEffect(() => { heading.current?.focus(); }, [name]);
  useEffect(() => { if (error) alert.current?.focus(); }, [error]);

  function show(next, row) {
    if (busy || preparing) return;
    setView({ name: next, entry: row ?? (next === "edit" ? newEntry(plant.id, today) : null) });
    setMessage("");
    setError("");
  }

  async function save(record, photo, remove = false) {
    if (busy || preparing || stale || unavailable || failed || plant.payload.archived) return;
    setBusy(true);
    setError("");
    try {
      await garden.saveEntry({ plant, entry: record, photo, remove });
      setView({ name: "list" });
      setMessage(remove ? "Entry deleted." : "Entry saved.");
    } catch (reason) {
      if (reason.name === "VersionError") {
        await garden.refresh();
        setError("The saved journal changed. Review the latest entries and try again.");
      } else if (reason.name === "PhotoLimitError" || reason.name === "QuotaExceededError") {
        setError("Storage is full. Remove the photo and save the text, or back up your garden and free space.");
      } else {
        setError("Could not save this entry. Check the date, measurements and browser storage.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError("");
    try {
      await downloadBackup(garden.snapshot, plant.id);
    } catch {
      setError("Export failed. Check browser storage and repair any missing photos from a garden backup.");
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || preparing || unavailable || failed;
  const back = () => show("list");
  return (
    <Modal className="garden-dialog journal-dialog" label={t(title)}
      onDismiss={() => { if (!busy && !preparing) onDismiss(); }}>
      <p className="eyebrow">{plantTitle(t, plant)}{plant.payload.location && " · " + plant.payload.location}</p>
      <h2 tabIndex={-1} ref={heading}>{t(title)}</h2>
      <div aria-busy={busy}>
        {unavailable && <p role="alert">{t("Garden storage is unavailable. Check your browser settings or close older Floraseek tabs.")}</p>}
        {failed && <div role="alert">
          <p>{t("Could not read this journal. Your records are unchanged.")}</p>
          <Button onClick={() => setAttempt(n => n + 1)}>{t("Try again")}</Button>
        </div>}
        {error && <p role="alert" tabIndex={-1} ref={alert}>{t(error)}</p>}
        {message && <p role="status">{t(message)}</p>}
        {busy && <LoadingStatus>{t("Updating journal…")}</LoadingStatus>}
        {!data && !failed && <LoadingStatus>{t("Opening journal…")}</LoadingStatus>}
        {data && <>
          {name === "list" && <Timeline data={data} plant={plant} show={show} disabled={disabled} download={download} />}
          {name === "edit" && <EntryEditor initial={entry} data={data} stale={stale || plant.payload.archived}
            disabled={disabled} cancel={back} submit={save} preparing={preparing} setPreparing={setPreparing} />}
          {name !== "list" && name !== "edit" && <Button className="garden-return" onClick={back} disabled={busy}>
            {t("Back to journal")}
          </Button>}
          {name === "compare" && (data.entries.length >= 2 ? <Comparison data={data} /> : <p>{t("Add two entries to compare growth.")}</p>)}
          {(name === "delete" || name === "photo") && (stale ? <p role="alert">
            {t("The saved journal changed. Review the latest entries and try again.")}
          </p> : <Observation entry={entry} data={data} />)}
          {name === "delete" && !stale && <div className="journal-delete">
            <p>{t("This removes the entry and its photo unless another entry uses it. Export first if you need a copy.")}</p>
            <div className="garden-actions">
              <Button disabled={busy} onClick={back}>{t("Cancel")}</Button>
              <Button disabled={disabled || plant.payload.archived} onClick={() => save(entry, null, true)}>{t("Delete entry")}</Button>
            </div>
          </div>}
        </>}
      </div>
    </Modal>
  );
}
