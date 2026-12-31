import { useEffect, useRef, useState } from "react";
import { Copy, Leaf, Pencil, Trash2 } from "lucide-react";
import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { cutouts, loadCutout } from "./cutouts.js";
import { listDesigns, readDesign, writeDesign } from "./designStore.js";
import { limits, openScene, supported, validName } from "./scene.js";

const headings = {
  list: "Saved designs", save: "Save design", duplicate: "Duplicate design", rename: "Rename design",
  remove: "Delete design?", open: "Replace the current canvas?", recovery: "Some parts are unavailable",
};

const errors = {
  NameTakenError: "A design already has that name. Choose a different one.",
  VersionError: "This design changed in another tab. Refresh the list to see the latest version.",
  RoomLimitError: "A saved photo can use up to 32 MiB and the library can hold 96 MiB of photos. Save without the photo or try a smaller image.",
  MissingRoomError: "The stored photo is missing. Duplicate the layout without it.",
  LayerLimitError: "Save up to 128 plants per design. You can still download this arrangement as a PNG.",
  DesignLimitError: "This browser holds up to 100 designs. Your current canvas is still available for PNG export.",
  QuotaExceededError: "Storage is full. Try saving without the photo or download a PNG. Your saved designs are unchanged.",
};

function DesignRow({ row, choose, busy, dates }) {
  const { t } = useLanguage();
  const { name, layers, background } = row.payload;
  const valid = supported(row.payload);
  const cover = valid && cutouts.find(asset => asset.id === layers.at(-1)?.plantId);
  const date = Math.abs(row.updatedAt) <= 8.64e15 ? dates.format(row.updatedAt) : "";
  return <li className="fv-design" aria-label={name}>
    <div className="fv-design-summary">
      <span className="fv-design-art" aria-hidden="true">
        {cover ? <img src={cover.previewUrl} loading="lazy" alt="" /> : <Leaf size={22} />}
      </span>
      <div>
        <h3>{name}</h3>
        {valid && <p>{t("Plants · {count}", { count: layers.length })} · {t(background === "local"
          ? "Photo saved" : background === "sample-room" ? "Sample room" : "Layout only")}</p>}
        <p>{date}</p>
      </div>
    </div>
    {valid ? <div className="fv-design-actions">
      <Button className="fv-open" variant="primary" disabled={busy} onClick={() => choose("open", row)}>{t("Open")}</Button>
      <Button className="fv-duplicate" disabled={busy} onClick={() => choose("duplicate", row)}><Copy size={15} />{t("Duplicate")}</Button>
      <Button className="fv-rename" disabled={busy} onClick={() => choose("rename", row)}><Pencil size={15} />{t("Rename")}</Button>
      <Button className="fv-remove" aria-label={t("Delete {name}", { name })} disabled={busy} onClick={() => choose("remove", row)}>
        <Trash2 size={16} aria-hidden="true" /><span>{t("Delete")}</span>
      </Button>
    </div> : <p>{t("This design cannot be read by this version. Keep it here and try a compatible version of FloraView.")}</p>}
  </li>;
}

export default function DesignDialog({ initial, photo, items, dismiss, saved, restore }) {
  const { t, locale } = useLanguage();
  const dates = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const [mode, setMode] = useState(initial);
  const [rows, setRows] = useState(null);
  const [source, setSource] = useState(null);
  const [name, setName] = useState("");
  const [keep, setKeep] = useState(false);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);
  const heading = useRef(null);
  const alert = useRef(null);
  const input = useRef(null);
  const alive = useRef(true);
  const title = t(headings[mode]);
  const hasRoom = mode === "save" ? photo.source instanceof Blob :
    mode === "duplicate" && source.payload.background === "local";

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  useEffect(() => {
    (input.current ?? heading.current)?.focus();
    if (mode !== "list") return;
    let active = true;
    listDesigns().then(list => { if (active) setRows(list); }).catch(() => {
      if (active) setError("Cannot open saved designs. Check browser storage and try again. You can still edit and download a PNG.");
    });
    return () => { active = false; };
  }, [mode, reload]);

  useEffect(() => { if (error) alert.current?.focus(); }, [error]);

  function list(message = "") {
    setRows(null);
    setError("");
    setNotice(message);
    setSource(null);
    setDraft(null);
    setMode("list");
    setReload(value => value + 1);
  }

  async function run(task) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
    } catch (reason) {
      setError(errors[reason.name] ?? "Could not complete this action. Check browser storage or try without a photo. The current canvas is unchanged.");
    } finally {
      setBusy(false);
    }
  }

  function open(row) {
    run(async () => {
      const { scene, room } = await readDesign(row);
      const result = await openScene(scene, room, cutouts, loadCutout);
      if (!alive.current) return;
      if (result.missing || result.lostRoom) {
        setSource(row);
        setDraft(result);
        setMode("recovery");
      } else restore(result, row.payload.name);
    });
  }

  function choose(action, row) {
    if (action === "open" && !photo) return open(row);
    setError("");
    setNotice("");
    setSource(row);
    setKeep(false);
    setName(action === "rename" ? row.payload.name : "");
    setMode(action);
  }

  function submit(event) {
    event.preventDefault();
    if (mode !== "remove" && !validName(name.trim())) return;
    run(async () => {
      const result = await writeDesign({ type: mode, name: name.trim(), source, photo, items, keep });
      if (!alive.current) return;
      if (mode === "save") saved(result.name);
      else list(mode === "remove" ? "Design deleted." : mode === "rename" ? "Design renamed." : "Design duplicated.");
    });
  }

  return <Modal className="fv-design-dialog" label={title} onDismiss={() => { if (!busy) dismiss(); }}>
    <h2 tabIndex={-1} ref={heading}>{title}</h2>
    <div className="fv-design-body" aria-busy={busy}>
      {error && <div className="fv-alert" role="alert" tabIndex={-1} ref={alert}>
        <p>{t(error)}</p>
        {mode !== "save" && <Button disabled={busy} onClick={() => list()}>{t("Refresh list")}</Button>}
      </div>}
      {busy && <LoadingStatus>{t("Working on this device…")}</LoadingStatus>}
      {notice && <p role="status">{t(notice)}</p>}
      {mode === "list" ? <>
        <p>{t("Designs are private to this browser profile. Opening a design leaves its saved version unchanged.")}</p>
        {!rows && !error && <LoadingStatus>{t("Loading designs…")}</LoadingStatus>}
        {rows?.length === 0 && <p className="fv-design-empty">{t("No saved designs yet. Start with a photo or the sample room, then choose Save design.")}</p>}
        {rows?.length > 0 && <ul>{rows.map(row => <DesignRow key={row.id} {...{ row, busy, choose, dates }} />)}</ul>}
      </> : mode === "open" || mode === "recovery" ? <>
        <strong>{source.payload.name}</strong>
        {mode === "recovery" && <>
          {draft.lostRoom && <p>{t("The background could not be opened. A plain canvas will keep the original proportions.")}</p>}
          {draft.missing > 0 && <p>{t("Unavailable plant cutouts · {count}. You can open the remaining layers.", { count: draft.missing })}</p>}
          <p>{t("Retry or open a working copy. The saved design will stay intact.")}</p>
        </>}
        {photo && <p>{t("Opening will replace your current canvas. Cancel and save first to keep any unsaved changes.")}</p>}
        <div className="fv-design-actions">
          <Button disabled={busy} onClick={() => list()}>{t("Cancel")}</Button>
          {draft && <Button className="fv-retry" disabled={busy} onClick={() => open(source)}>{t("Retry")}</Button>}
          <Button disabled={busy} variant="primary" onClick={() => draft ? restore(draft, source.payload.name) : open(source)}>
            {t(draft ? "Open working copy" : "Open design")}
          </Button>
        </div>
      </> : <form onSubmit={submit}>
        {mode === "remove" ? <>
          <strong>{source.payload.name}</strong>
          <p>{t("This permanently removes this design and its saved photo from this browser. Other designs and the current canvas will stay intact.")}</p>
        </> : <>
          {mode === "duplicate" && <p>{t("Copy of {name}", { name: source.payload.name })}</p>}
          <label>{t("Design name")}
            <input name="designName" autoComplete="off" ref={input} maxLength={limits.name} required value={name}
              disabled={busy} onChange={event => setName(event.target.value)} />
          </label>
          {mode === "save" && <p>{t("Each save creates a new design in this browser. Anyone using this profile can open it.")}</p>}
          {hasRoom && <>
            <label className="fv-keep">
              <input type="checkbox" checked={keep} disabled={busy} onChange={event => setKeep(event.target.checked)} />
              {t("Keep a copy of the room photo on this device")}
            </label>
            <p>{t("Leave this unchecked to save only the layout. You can add a photo when you reopen it.")}</p>
          </>}
        </>}
        <div className="fv-design-actions">
          <Button disabled={busy} onClick={() => mode === "save" ? dismiss() : list()}>{t("Cancel")}</Button>
          <Button type="submit" disabled={busy || (mode !== "remove" && !validName(name.trim()))} variant="primary">
            {t(mode === "remove" ? "Delete design" : mode === "duplicate" ? "Duplicate" : mode === "rename" ? "Rename" : "Save design")}
          </Button>
        </div>
      </form>}
    </div>
  </Modal>;
}
