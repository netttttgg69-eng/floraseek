import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { exportGarden, parseGarden } from "./records.js";

export default function BackupDialog({ records, snapshot, onRestore, onDismiss }) {
  const { t } = useLanguage();
  const file = useRef(null);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title = t("Garden backup");
  const existing = new Set(records.map(record => record.id));
  const missing = pending?.specimens.filter(row => !existing.has(row.id)).length;

  async function download() {
    setBusy(true);
    setError("");
    try {
      const text = exportGarden(await snapshot());
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      link.download = "floraseek-garden.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError("Could not create a backup. Try again.");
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
      setPending(parseGarden(await selected.text()));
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
    } catch {
      setError("Restore failed. Your garden is unchanged. Check browser storage and try again.");
      setBusy(false);
    }
  }

  return (
    <Modal className="garden-dialog" label={title} onDismiss={() => { if (!busy) onDismiss(); }}>
      <h2>{title}</h2>
      <div className="garden-backup" aria-busy={busy}>
        <p>{t("Download a copy of your growing and archived plants. The file includes care history, schedules, private notes and locations. Keep it somewhere safe.")}</p>
        <Button disabled={busy} onClick={download}><Download size={17} aria-hidden="true" />{t("Download backup")}</Button>
        <h3>{t("Restore from a file")}</h3>
        <p>{t("Only missing plants and their care records will be added. Existing plants and their schedules stay unchanged.")}</p>
        <input ref={file} hidden type="file" accept=".json,application/json" onChange={preview} />
        <Button disabled={busy} onClick={() => file.current.click()}><Upload size={17} aria-hidden="true" />{t("Choose backup")}</Button>
        {pending && <p role="status">{t("Plants to add: {add}. Already here: {skip}.", { add: missing, skip: pending.specimens.length - missing })}</p>}
        {error && <p role="alert">{t(error)}</p>}
        {pending && missing > 0 && <Button variant="primary" disabled={busy} onClick={restore}>{t("Restore missing plants")}</Button>}
      </div>
    </Modal>
  );
}
