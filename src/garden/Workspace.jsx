import { plantChoice } from "../i18n/plantChoice.js";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Archive, ArchiveRestore, BookOpen, CalendarDays, Download, Leaf, MapPin, Pencil, Plus, Sprout } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { Button, Card, CardGrid, LoadingStatus } from "../components/ui.jsx";
import PlantImage from "../components/PlantImage.jsx";
import { newSpecimen } from "./records.js";
import { byId } from "./catalogue.js";
import useGarden from "./useGarden.js";
import SpecimenEditor from "./SpecimenEditor.jsx";
import BackupDialog from "./BackupDialog.jsx";
import JournalDialog from "./JournalDialog.jsx";
import CareDialog from "./CareDialog.jsx";
import DoctorAccess from "../doctor/DoctorAccess.jsx";
import CareQueue from "./CareQueue.jsx";
import useToday from "./useToday.js";
import "./garden.css";
import "./journal.css";

// Safari does not focus a button on pointer activation. Give the native
// dialog a reliable return target for clicks as well as keyboard activation.
function DialogButton({ onClick, ...props }) {
  return <Button {...props} aria-haspopup="dialog" onClick={event => {
    event.currentTarget.focus({ preventScroll: true });
    onClick(event);
  }} />;
}

function SpecimenCard({ record, onEdit, onMove, onCare, onJournal, busy }) {
  const { t, locale } = useLanguage();
  const { catalogueId, nickname, location, acquiredOn, notes, archived } = record.payload;
  const plant = byId.get(catalogueId);
  const name = plant ? plantChoice(t, plant) : catalogueId;
  const title = nickname.trim() || name;
  const details = plant ? <Link className="text-link" to={"/plants/" + plant.slug}>{name}</Link> :
    <span>{t("Unavailable in this catalogue")} · {catalogueId}</span>;
  const MoveIcon = archived ? ArchiveRestore : Archive;
  return (
    <Card className="garden-card">
      {plant ? <PlantImage plant={plant} /> :
        <div className="plant-image plant-image-placeholder"><Leaf size={40} aria-hidden="true" /></div>}
      <div className="plant-card-body">
        <div>
          <h2>{nickname.trim() ? title : plant ? details : name}</h2>
          {(nickname.trim() || !plant) && <p>{details}</p>}
        </div>
        {location && <p><MapPin aria-hidden="true" size={16} />{location}</p>}
        {acquiredOn && <p>
          <CalendarDays aria-hidden="true" size={16} />
          <time dateTime={acquiredOn}>{t("Acquired {date}", {
            date: new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(acquiredOn)),
          })}</time>
        </p>}
        {notes && <details><summary>{t("Notes")}</summary><p>{notes}</p></details>}
        <div className="plant-card-actions">
          <DialogButton onClick={onEdit} disabled={busy} aria-label={t("Edit {plant}", { plant: title })}>
            <Pencil size={16} aria-hidden="true" />{t("Edit")}
          </DialogButton>
          {!archived && <DialogButton className="garden-care" disabled={busy} onClick={onCare} aria-label={t("Care for {plant}", { plant: title })}>
            <CalendarDays size={16} aria-hidden="true" />{t("Care")}
          </DialogButton>}
          <DialogButton className="garden-journal" disabled={busy} onClick={onJournal} aria-label={t("Journal for {plant}", { plant: title })}>
            <BookOpen size={16} aria-hidden="true" />{t("Journal")}
          </DialogButton>
          <DoctorAccess specimen={record} title={title} />
          <Button onClick={onMove} disabled={busy} aria-label={t(archived ? "Restore {plant}" : "Archive {plant}", { plant: title })}>
            <MoveIcon size={16} aria-hidden="true" />{t(archived ? "Restore" : "Archive")}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyGarden({ onAdd }) {
  const { t } = useLanguage();
  return (
    <div className="garden-empty">
      <div>
        <h2>{t("Start with one plant")}</h2>
        <p>{t("Choose a plant you grow, give it a nickname and record where it lives. You can add the same species more than once.")}</p>
        <div className="garden-actions">
          <DialogButton variant="primary" onClick={onAdd}><Plus size={18} aria-hidden="true" />{t("Add a plant")}</DialogButton>
          <Link className="text-link" to="/saved-plants">{t("View saved plants")} →</Link>
        </div>
      </div>
      <div className="garden-still" aria-hidden="true">
        {["boston-fern", "parlor-palm", "aloe-vera"].map(id => (
          <img key={id} src={"/images/plant-cutouts/" + id + ".webp"} alt="" decoding="async" />
        ))}
      </div>
    </div>
  );
}

export default function Workspace() {
  const { t } = useLanguage();
  const garden = useGarden();
  const { records, save, restore, snapshot, unavailable, retry, refresh, care } = garden;
  const [journalId, setJournalId] = useState(null);
  const [careId, setCareId] = useState(null);
  const today = useToday();
  const [archived, setArchived] = useState(false);
  const [editor, setEditor] = useState(null);
  const [backup, setBackup] = useState(false);
  const [moving, setMoving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState("");
  const { state } = useLocation();
  const navigate = useNavigate();
  const tabs = useRef(null);
  const careTrigger = useRef(null);
  useEffect(() => {
    // Pausing a plant can remove the very queue button that opened its dialog.
    if (!careId && careTrigger.current && !careTrigger.current.isConnected) {
      document.querySelector(".care-queue summary")?.focus();
    }
    if (!careId) careTrigger.current = null;
  }, [careId]);

  function openCare(id, target) {
    careTrigger.current = target;
    setCareId(id);
  }

  const returnToList = useRef(false);
  useEffect(() => {
    if (!editor && !backup && returnToList.current) {
      tabs.current?.querySelector('[aria-pressed="true"]')?.focus();
      returnToList.current = false;
    }
  }, [editor, backup]);

  useEffect(() => {
    if (records && byId.has(state?.addPlantId)) {
      setEditor(newSpecimen(state.addPlantId));
      // Consume the intent once. Reload and back navigation must not reopen it.
      navigate("/my-garden", { replace: true, state: null });
    }
  }, [records, state, navigate]);

  function announce(text, values) {
    setMessage(text ? { text, values } : null);
    setError("");
  }

  function selectTab(next) {
    setArchived(next);
    announce("");
  }

  async function store(record) {
    await save(record);
    returnToList.current = !record.revision;
    setEditor(null);
    setArchived(record.payload.archived);
    announce(record.revision ? "Changes saved." : "Plant added to My Garden.");
  }

  async function move(record) {
    if (moving) return;
    setMoving(true);
    try {
      await save({ ...record, payload: { ...record.payload, archived: !record.payload.archived } });
      announce(record.payload.archived ? "Plant restored." : "Plant archived. You can restore it from Archived.");
      tabs.current?.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    } catch (reason) {
      await refresh();
      setMessage(null);
      setError(reason.name === "VersionError" ? "This plant changed in another tab. Review it and try again."
        : "Could not save this plant. Check browser storage and try again.");
    } finally {
      setMoving(false);
    }
  }

  async function importBackup(entries) {
    const { count, repaired } = await restore(entries);
    returnToList.current = true;
    setBackup(false);
    announce(repaired ? "Plants restored: {count}. Photos repaired: {repaired}." : "Plants restored: {count}.", { count, repaired });
  }

  const active = records?.filter(record => !record.payload.archived) ?? [];
  const visible = archived ? records?.filter(record => record.payload.archived) : active;
  const hasRecords = Boolean(records?.length);
  const add = () => setEditor(newSpecimen(""));
  return (
    <section className="garden page-section container">
      <header>
        <div>
          <p className="eyebrow"><Sprout size={18} aria-hidden="true" />{t("On this device")}</p>
          <h1>{t("My Garden")}</h1>
          <p>{t("Plants and notes stay in this browser. Download a backup before clearing its data.")}</p>
        </div>
        <div className="garden-actions">
          {records && <DialogButton disabled={unavailable} onClick={() => setBackup(true)}><Download size={17} aria-hidden="true" />{t("Garden backup")}</DialogButton>}
          {hasRecords && <DialogButton variant="primary" disabled={unavailable} onClick={add}>
            <Plus size={18} aria-hidden="true" />{t("Add a plant")}
          </DialogButton>}
          <DoctorAccess plants={records ?? []} />
        </div>
      </header>
      {unavailable ? <div className="empty-state" role="alert">
        <p>{t("Garden storage is unavailable. Check your browser settings or close older Floraseek tabs.")}</p>
        <Button onClick={retry}>{t("Try again")}</Button>
      </div> : !records && <LoadingStatus>{t("Opening your garden…")}</LoadingStatus>}
      {records && !hasRecords && !unavailable && <EmptyGarden onAdd={add} />}
      {hasRecords && <>
        <CareQueue care={care} today={today} open={openCare} disabled={unavailable} />
        <div ref={tabs} className="garden-tabs" role="group" aria-label={t("Show plants")}>
          <button type="button" aria-pressed={!archived} onClick={() => selectTab(false)}>
            {t("Growing")} <span>{active.length}</span>
          </button>
          <button type="button" aria-pressed={archived} onClick={() => selectTab(true)}>
            {t("Archived")} <span>{records.length - active.length}</span>
          </button>
        </div>
        <p className="garden-result" role="status">{message && t(message.text, message.values)}</p>
        {error && <p role="alert">{t(error)}</p>}
        {visible.length ? <CardGrid>
          {visible.map(record => <SpecimenCard key={record.id} record={record} busy={moving || unavailable}
            onJournal={() => setJournalId(record.id)} onEdit={() => setEditor(record)} onCare={event => openCare(record.id, event.currentTarget)} onMove={() => move(record)} />)}
        </CardGrid> : <p>{t(archived ? "No archived plants yet." : "All your plants are archived. Restore a plant or add a new one.")}</p>}
      </>}
      {editor && <SpecimenEditor initial={editor} latest={records.find(row => row.id === editor.id)}
        onSave={store} refresh={refresh} onDismiss={() => setEditor(null)} />}
      {careId && care.byPlant.has(careId) && <CareDialog owner={care.byPlant.get(careId)}
        today={today} garden={garden} onDismiss={() => setCareId(null)} />}
      {journalId && care.byPlant.has(journalId) && <JournalDialog plant={care.byPlant.get(journalId).plant}
        garden={garden} today={today} onDismiss={() => setJournalId(null)} />}
      {backup && <BackupDialog records={records} repairs={garden.repairs} snapshot={snapshot} onRestore={importBackup} onDismiss={() => setBackup(false)} />}
    </section>
  );
}
