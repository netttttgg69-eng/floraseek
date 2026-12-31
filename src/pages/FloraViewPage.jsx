import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Camera, Check, Download, FolderOpen, Image as ImageIcon, Layers, LockKeyhole, Plus, Save, Sprout, Upload } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { cutouts, loadCutout } from "../floraview/cutouts.js";
import { exportPhoto, exportSize, PhotoInputError, photoTypes, preparePhoto, sampleRoom } from "../floraview/photo.js";
import "../floraview/designs.css";
import PlantTools from "../floraview/PlantTools.jsx";

const PlantCanvas = lazy(() => import("../floraview/PlantCanvas.jsx"));

function PhotoPreview({ photo, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    canvas.width = photo.preview.width;
    canvas.height = photo.preview.height;
    canvas.getContext("2d").drawImage(photo.preview, 0, 0);
  }, [photo]);
  return <canvas className="fv-preview" ref={ref} role="img" aria-label={label} />;
}

export default function FloraViewPage() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const requested = params.get("plant");
  const [dialog, setDialog] = useState(null);
  const [DesignDialog, setDesignDialog] = useState(null);
  const [assets, setAssets] = useState([]);
  const [loadingPlants, setLoadingPlants] = useState(0);
  const placements = useRef(Promise.resolve());
  const [choice, setChoice] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [pending, setPending] = useState(null);
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState(null);
  const queuedPlant = useRef(null);
  const upload = useRef(null), camera = useRef(null);
  const revision = useRef(0), nextId = useRef(1), alive = useRef(true);
  const index = items.findIndex(item => item.id === selected);
  const item = items[index];
  const editing = photo && !pending;
  const activePlantId = (editing && item?.plantId) || choice || requested;
  const plant = cutouts.find(asset => asset.id === activePlantId) || cutouts[0];
  const output = photo && exportSize(photo);
  const unavailable = requested && !cutouts.some(asset => asset.id === requested);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  useEffect(() => {
    if (!dialog || DesignDialog) return;
    let active = true;
    import("../floraview/DesignDialog.jsx").then(module => {
      if (active) setDesignDialog(() => module.default);
    }).catch(() => {
      if (!active) return;
      setDialog(null);
      setError("Cannot open saved designs. Check browser storage and try again. You can still edit and download a PNG.");
    });
    return () => { active = false; };
  }, [dialog, DesignDialog]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  function addPlant(specimen) {
    // Reserve click order while individual cutouts decode, including repeated selections.
    setLoadingPlants(count => count + 1);
    const decoded = loadCutout(specimen).catch(() => null);
    placements.current = placements.current.then(async () => {
      const asset = await decoded;
      if (!alive.current) return;
      setLoadingPlants(count => count - 1);
      if (!asset) {
        setError(t("The cutout for {name} is unavailable.", { name: t(specimen.name) }));
        return;
      }
      setAssets(list => list.some(entry => entry.id === asset.id) ? list : [...list, asset]);
      placeDecodedPlant(asset);
    });
  }

  function placeDecodedPlant(asset) {
    const id = nextId.current++;
    const offset = ((id - 1) % 5) * 0.045;
    const original = { x: 0.5 + offset, y: 0.5 - offset, size: 0.47, rotation: 0 };
    setItems(list => [...list, { id, plantId: asset.id, original, ...original }]);
    setChoice(asset.id);
    setSelected(id);
    setNotice({ id, name: asset.name });
  }

  function choosePlant(asset) {
    if (editing) {
      addPlant(asset);
    } else {
      queuedPlant.current = asset;
      setChoice(asset.id);
    }
  }

  function selectInstance(id) {
    const entry = items.find(instance => instance.id === id);
    if (entry) setChoice(entry.plantId);
    setSelected(id);
  }

  function restoreDesign(draft, name) {
    revision.current++;
    queuedPlant.current = null;
    nextId.current = Math.max(0, ...draft.items.map(entry => entry.id)) + 1;
    setPending(null);
    setPhoto(draft.photo);
    setAssets(draft.assets);
    setItems(draft.items);
    const top = draft.items.at(-1);
    setSelected(top?.id ?? null);
    setChoice(top?.plantId ?? null);
    setError("");
    setDialog(null);
    setNotice({ name, message: "Opened {name}." });
  }

  function applyPhoto(next) {
    setPending(null);
    setPhoto(next);
    const firstPlant = queuedPlant.current || (!photo && plant);
    queuedPlant.current = null;
    if (firstPlant) addPlant(firstPlant);
  }

  async function readPhoto(source, sample = false) {
    if (!source || exporting) return;
    const request = ++revision.current;
    setReading(true);
    setError("");
    try {
      const next = await preparePhoto(source);
      if (!alive.current || request !== revision.current) return;
      if (sample) applyPhoto(next);
      else setPending(next);
    } catch (err) {
      if (alive.current && request === revision.current) {
        setError(err instanceof PhotoInputError
          ? err.message : "This photo could not be opened. Try another image.");
      }
    } finally {
      if (alive.current && request === revision.current) setReading(false);
    }
  }

  function fromInput(event) {
    const file = event.target.files[0];
    event.target.value = "";
    readPhoto(file);
  }

  function change(id, values) {
    setItems(list => list.map(entry => entry.id === id ? { ...entry, ...values } : entry));
  }

  function remove() {
    setItems(list => list.filter(entry => entry.id !== selected));
    setSelected(null);
  }

  function reorder(step) {
    setItems(list => {
      const position = list.findIndex(entry => entry.id === selected);
      const destination = position + step;
      if (position < 0 || destination < 0 || destination >= list.length) return list;
      const next = [...list];
      [next[position], next[destination]] = [next[destination], next[position]];
      return next;
    });
  }

  async function download() {
    setExporting(true);
    setError("");
    try {
      const blob = await exportPhoto(photo, items, assets);
      if (!alive.current) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "floraview.png";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      if (alive.current) setError("The PNG could not be created. Try a smaller photo.");
    } finally {
      if (alive.current) setExporting(false);
    }
  }

  const photoButtons = <>
    <button className={"button " + (editing ? "secondary" : "primary")} type="button" onClick={() => upload.current.click()} disabled={reading || exporting}>
      <Upload size={17} aria-hidden="true" /> {t(photo ? "Replace photo" : "Upload photo")}
    </button>
    <button className="button secondary fv-camera" type="button" onClick={() => camera.current.click()} disabled={reading || exporting}>
      <Camera size={17} aria-hidden="true" /> {t("Take photo")}
    </button>
  </>;

  return <section className="container fv-page">
    <header className="fv-heading">
      <div><h1>Flora<em>View</em></h1><p>{t("Arrange plants in a photo of your home or garden.")}</p></div>
      <div className="fv-file-actions">
        <Button className="fv-saved" disabled={!!pending || reading || exporting || loadingPlants > 0}
          aria-haspopup="dialog" onClick={() => setDialog("list")}>
          <FolderOpen size={17} aria-hidden="true" />{t("Saved designs")}
        </Button>
        {editing && <Button className="fv-save" disabled={reading || exporting || loadingPlants > 0}
          aria-haspopup="dialog" onClick={() => setDialog("save")}>
          <Save size={17} aria-hidden="true" />{t("Save design")}
        </Button>}
        <Button variant="primary" className="fv-download" aria-busy={exporting} disabled={!editing || reading || exporting || loadingPlants > 0} onClick={download}>
          <Download size={18} aria-hidden="true" /> {t(exporting ? "Preparing PNG…" : "Download PNG")}
        </Button>
      </div>
    </header>
    <input type="file" ref={upload} accept={photoTypes} hidden onChange={fromInput} />
    <input type="file" ref={camera} accept="image/*" capture="environment" hidden onChange={fromInput} />
    {error && <p className="fv-alert" role="alert">{t(error)}</p>}
    <div className="fv-layout">
      <section className="fv-workspace" aria-labelledby="fv-space-title">
        <div className="fv-panel-heading"><h2 id="fv-space-title"><ImageIcon />{t(pending ? "Photo preview" : "Your space")}</h2>
          {editing && <div className="fv-inline-actions">{photoButtons}</div>}
        </div>
        <div id="fv-photo-canvas" className={"fv-frame" + (dragging ? " is-dragging" : "")}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
          onDrop={e => { e.preventDefault(); setDragging(false); readPhoto(e.dataTransfer.files[0]); }}>
          {pending ? <PhotoPreview photo={pending} label={t("Your chosen photograph")} /> : editing ?
            <Suspense fallback={<LoadingStatus className="fv-loading">{t("Opening canvas…")}</LoadingStatus>}>
              <PlantCanvas photo={photo} assets={assets} items={items} selected={selected} onSelect={selectInstance}
                onChange={change} onRemove={remove} />
            </Suspense> :
            <div className="fv-start">
              <div className="fv-start-copy"><h3>{t("Start with a photo")}</h3>
                <p>{t("Choose a room or garden photo, then place your plant.")}</p>
                <div className="fv-start-actions">{photoButtons}</div>
                <button type="button" className="fv-sample" disabled={reading} onClick={() => readPhoto(sampleRoom, true)}>{t("Try the sample room")}</button>
              </div>
            </div>}
          {(reading || dragging) && <div className="fv-overlay" role="status">{t(dragging ? "Drop your photo here" : "Opening photo…")}</div>}
        </div>
        {pending ? <div className="fv-confirm">
          <p>{pending.width} × {pending.height} px</p>
          <button className="button secondary" type="button" disabled={reading} onClick={() => {
            if (photo) {
              queuedPlant.current = null;
              if (item) setChoice(item.plantId);
            }
            setPending(null);
          }}>{t("Cancel")}</button>
          <button className="button primary" type="button" disabled={reading} onClick={() => applyPhoto(pending)}>{t("Use photo")}</button>
        </div> : editing ? <>
          {photo.source === null && <p className="fv-layout-hint">{t("Layout only. Choose Replace photo to add a background.")}</p>}
          <PlantTools item={item} index={index} total={items.length} change={values => change(selected, values)} reorder={reorder} remove={remove} />
          <p className="fv-hint">{t("Drag a plant to move it. Use the corner handles to resize and the round handle above to rotate.")}</p>
        </> : <div className="fv-file-note"><Upload size={15} />{t("Drop a JPG, PNG or WebP here")}<span>{t("Up to 35 MB")}</span></div>}
        <div className="fv-caption"><span><LockKeyhole size={14} />{t("Your photos stay on this device.")}</span>
          {editing && <span>PNG · {output.width} × {output.height}</span>}
        </div>
      </section>
      <aside className="fv-library" aria-labelledby="fv-library-title">
        <div className="fv-panel-heading"><h2 id="fv-library-title"><Sprout />{t("Plant library")}</h2></div>
        <div className="fv-library-body">
          {cutouts.map(asset => <button className="fv-specimen" type="button" key={asset.id} aria-pressed={plant?.id === asset.id}
            onClick={() => choosePlant(asset)}>
            <span className="fv-specimen-art"><img src={asset.previewUrl} alt="" loading="lazy" decoding="async" />
              {plant?.id === asset.id && <span className="fv-check"><Check size={14} /></span>}
            </span>
            <span className="fv-specimen-label"><strong>{t(asset.name)}</strong><small>{t(asset.category)}</small></span>
          </button>)}
          {loadingPlants > 0 && <LoadingStatus>{t("Loading plants…")}</LoadingStatus>}
          {unavailable && <p role="status">{t("This plant has no FloraView cutout yet.")}</p>}
          <button className="button secondary fv-add" type="button" disabled={!editing || !plant || reading} onClick={() => addPlant(plant)}>
            <Plus size={17} />{t("Add to photo")}
          </button>
        </div>
        <div className="fv-library-links">
          {editing && <a href="#fv-photo-canvas">{t("View canvas")}</a>}
          <a href="/images/plant-cutouts/CREDITS.md">{t("Image credits")}</a>
        </div>
        {editing && <div className="fv-scene">
          <h3><Layers size={16} />{t("In your photo")} <span>{items.length}</span></h3>
          {items.length ? <ul>{[...items].reverse().map(entry => <li key={entry.id}>
            <button type="button" aria-pressed={selected === entry.id} onClick={() => selectInstance(selected === entry.id ? null : entry.id)}>
              <span>{t(assets.find(asset => asset.id === entry.plantId).name)} · {entry.id}</span>{selected === entry.id && <Check size={16} />}
            </button></li>)}</ul> : <p>{t("Add a plant from the library.")}</p>}
        </div>}
      </aside>
    </div>
    {dialog && (DesignDialog
      ? <DesignDialog initial={dialog} photo={photo} items={items} dismiss={() => setDialog(null)}
        restore={restoreDesign} saved={name => { setDialog(null); setNotice({ name, message: "Saved {name}." }); }} />
      : <Modal label={t("Loading designs…")} onDismiss={() => setDialog(null)}>
        <LoadingStatus>{t("Loading designs…")}</LoadingStatus>
      </Modal>)}
    <div role="status" aria-atomic="true" className="fv-notice">
      {notice && <span key={notice.id ?? notice.message}><Check size={16} aria-hidden="true" />{notice.message ? t(notice.message, { name: notice.name }) : t("{name} added to your photo.", { name: t(notice.name) })}</span>}
    </div>
  </section>;
}
