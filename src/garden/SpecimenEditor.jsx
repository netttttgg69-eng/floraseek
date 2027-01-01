import { plantChoice } from "../i18n/plantChoice.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { createPlantSearch } from "../data/plants.js";
import PlantImage from "../components/PlantImage.jsx";
import { Button, Modal } from "../components/ui.jsx";
import { byId, gardenPlants } from "./catalogue.js";
import { limits, validDate } from "./records.js";

function PlantPicker({ choose }) {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const search = useMemo(() => {
    const names = new Intl.Collator(locale);
    const sorted = [...gardenPlants].sort((a, b) => names.compare(t(a.name), t(b.name)));
    return createPlantSearch(t, sorted);
  }, [locale, t]);
  const matches = search(query);
  return (
    <>
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label={t("Search the catalogue")} placeholder={t("Search the catalogue")}
          value={query} onChange={event => { setQuery(event.target.value); setLimit(10); }} />
      </label>
      {!matches.length && <p role="status">{t("No matching plants. Try a different name.")}</p>}
      <div className="garden-options">
        {matches.slice(0, limit).map(plant => (
          <button type="button" key={plant.id} onClick={() => choose(plant.id)}>
            <span aria-hidden="true"><PlantImage plant={plant} sizes="48px" /></span>
            <span>{t(plant.name)}{plant.scientificName && <i lang="la">{plant.scientificName}</i>}</span>
            <ChevronRight aria-hidden="true" size={17} />
          </button>
        ))}
        {limit < matches.length && <Button onClick={() => setLimit(limit + 20)}>{t("Show more plants")}</Button>}
      </div>
    </>
  );
}

export default function SpecimenEditor({ initial, latest, onSave, onDismiss, refresh }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(initial);
  const [choosing, setChoosing] = useState(!initial.payload.catalogueId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const section = useRef(null);
  const editing = draft.revision > 0;
  const title = t(editing ? "Edit plant" : "Add a plant");
  const plant = byId.get(draft.payload.catalogueId);
  const stale = editing && latest?.revision !== draft.revision;
  const change = (key, value) => setDraft(previous => ({
    ...previous, payload: { ...previous.payload, [key]: value },
  }));

  useEffect(() => {
    // The native dialog focuses the close control when it opens. Move to
    // the first field when the picker and the details form swap places.
    section.current?.querySelector("input")?.focus();
  }, [choosing]);

  async function submit(event) {
    event.preventDefault();
    if (busy || stale) return;
    if (!validDate(draft.payload.acquiredOn)) return setError("Enter a valid date.");
    setBusy(true);
    setError("");
    try {
      await onSave(draft);
    } catch (reason) {
      if (reason.name === "VersionError") await refresh();
      else setError("Could not save this plant. Check browser storage and try again.");
      setBusy(false);
    }
  }

  function field(key) {
    return {
      name: key, value: draft.payload[key], maxLength: limits[key],
      onChange: event => change(key, event.target.value),
    };
  }

  return (
    <Modal label={title} className="garden-dialog" onDismiss={() => { if (!busy) onDismiss(); }}>
      <h2>{title}</h2>
      <div ref={section}>
        {choosing ? <>
          {draft.payload.catalogueId && <Button className="garden-return" onClick={() => setChoosing(false)}>
            {t("Back to details")}
          </Button>}
          <PlantPicker choose={id => { change("catalogueId", id); setChoosing(false); }} />
        </> :
          <form autoComplete="off" onSubmit={submit} className="garden-form">
            <div className="garden-choice">
              {plant && <PlantImage plant={plant} sizes="60px" />}
              <strong>{plant ? plantChoice(t, plant) : draft.payload.catalogueId}</strong>
              <Button onClick={() => setChoosing(true)} disabled={busy}>{t("Change plant")}</Button>
            </div>
            <label>{t("Nickname")}<input {...field("nickname")} /></label>
            <label>{t("Location")}<input {...field("location")} /></label>
            <label>{t("Date acquired")}<input type="date" {...field("acquiredOn")} max="9999-12-31" /></label>
            <label>{t("Notes")}<textarea spellCheck={false} rows={4} {...field("notes")} /></label>
            {stale && <div role="alert">
              <p>{t("This plant changed in another tab. Your draft is still here. Load the saved version to discard your draft.")}</p>
              {latest && <Button onClick={() => { setDraft(latest); setError(""); }}>{t("Load saved version")}</Button>}
            </div>}
            {error && <p role="alert">{t(error)}</p>}
            <div className="garden-actions">
              <Button onClick={onDismiss} disabled={busy}>{t("Cancel")}</Button>
              <Button variant="primary" type="submit" disabled={busy || stale} aria-busy={busy}>
                {t(editing ? "Save changes" : "Add to My Garden")}
              </Button>
            </div>
          </form>}
      </div>
    </Modal>
  );
}
