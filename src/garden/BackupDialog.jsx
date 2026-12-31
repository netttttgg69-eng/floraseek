import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { decodeBackup, downloadBackup } from "./journalBackup.js";

export default function BackupDialog({ records, snapshot, repairs, onRestore, onDismiss }) {
  const { t } = useLanguage();
  const file = useRef(null);
  const [pending, setPending] = useState(null);
  const [repairable, setRepairable] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title = t("Garden backup");
  const existing = new Set(records.map(record => record.id));
  const missing = pending?.specimens.filter(row => !existing.has(row.id)).length;

  async function download() {
    setBusy(true);
    setError("");
    try {
      await downloadBackup(snapshot);
    } catch (reason) {
      setError(reason.name === "MissingPhotoError" ? "A journal photo is missing. Repair it from a backup or replace it before downloading."
        : "Could not create a backup. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function preview(event) {
    const selected = event.target.files[0];
    if (!selected) return;
    event.target.value = "";
    setPending(null);
    setError("");
    setBusy(true);
    try {
      const data = await decodeBackup(await selected.text());
      setRepairable(await repairs(data));
      setPending(data);
    } catch {
      setError("This file is not a valid My Garden backup. Nothing was imported.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    setBusy(true);
    setError("");
    try {
      await onRestore(pending);
    } catch (reason) {
      setError(reason.name === "PhotoLimitError" ? "This backup exceeds the journal photo limit. Restore it in a fresh browser profile."
        : "Restore failed. Your garden is unchanged. Check browser storage and try again.");
      setBusy(false);
    }
  }

  return (
    <Modal className="garden-dialog" label={title} onDismiss={() => { if (!busy) onDismiss(); }}>
      <h2>{title}</h2>
      <div className="garden-backup" aria-busy={busy}>
        <p>{t("FloraDoctor observations and their photos are excluded from garden backups.")}</p>
        <p>{t("Download a copy of your growing and archived plants. The file includes journals, photos, care records, private notes and locations. Keep it somewhere safe.")}</p>
        <Button disabled={busy} onClick={download}><Download size={17} aria-hidden="true" />{t("Download backup")}</Button>
        <h3>{t("Restore from a file")}</h3>
        <p>{t("Restore adds missing plants with their care and journals. Existing entries stay unchanged. Matching backups can repair missing photos.")}</p>
        <input ref={file} hidden type="file" accept=".json,application/json" onChange={preview} />
        <Button disabled={busy} onClick={() => file.current.click()}><Upload size={17} aria-hidden="true" />{t("Choose backup")}</Button>
        {pending && <p role="status">{t("Plants to add: {add}. Already here: {skip}.", { add: missing, skip: pending.specimens.length - missing })}</p>}
        {pending?.journal && <p>{t("Journal entries in file: {entries}. Photos: {photos}. Missing photos to repair: {repairs}.", {
          entries: pending.journal.length, photos: pending.journalPhotos.length, repairs: repairable,
        })}</p>}
        {busy && <p aria-live="polite">{t("Checking garden records and photos…")}</p>}
        {error && <p role="alert">{t(error)}</p>}
        {pending && (missing > 0 || repairable > 0) && <Button variant="primary" disabled={busy} onClick={restore}>{t(repairable ? "Restore and repair" : "Restore missing plants")}</Button>}
      </div>
    </Modal>
  );
}
