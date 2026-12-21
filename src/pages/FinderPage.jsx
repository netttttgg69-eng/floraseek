import { useMemo, useState } from "react";
import { BookOpen, MapPin, Search, X } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import ClimateFinder from "../components/ClimateFinder.jsx";
import EmptyState from "../components/EmptyState.jsx";
import RandomPlantButton from "../components/RandomPlantButton.jsx";
import { reviewedPhotos } from "../data/reviewedPhotos.js";
import { choosingGuide } from "../data/recommendations.js";
import { buildSearchIndex, clearSelections, discover, facets, readSelections, toggleSelection } from "../data/discovery.js";
import FilterPanel from "../finder/FilterPanel.jsx";
import DiscoveryResult from "../finder/DiscoveryResult.jsx";
import { useLanguage } from "../i18n/context.js";

function ResultList({ results, selections }) {
  const { t } = useLanguage();
  const [limit, setLimit] = useState(12);
  return <>
    <div className="discovery-grid">
      {results.slice(0, limit).map(profile => <DiscoveryResult key={profile.plant.id} profile={profile} selections={selections} />)}
    </div>
    {limit < results.length && <div className="discovery-more">
      <span>{t("Showing {shown} of {total}", { shown: limit, total: results.length })}</span>
      <button type="button" className="button secondary" onClick={() => setLimit(n => n + 12)}>{t("Show more profiles")}</button>
    </div>}
  </>;
}

export default function FinderPage() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const query = params.get("q") || "";
  const selections = useMemo(() => readSelections(params), [params]);
  const searchIndex = useMemo(() => buildSearchIndex(t), [t]);
  const { results, counts, searchSelections } = useMemo(() => discover(selections, query, searchIndex), [selections, query, searchIndex]);

  function setParam(key, value, replace = false) {
    const next = new URLSearchParams(params);
    if (value === "") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace, preventScrollReset: true });
  }
  function toggle(key, value) {
    setParams(toggleSelection(params, key, value), { preventScrollReset: true });
  }
  function clearAll() {
    setParams(clearSelections(params), { preventScrollReset: true });
  }
  const chips = Object.entries(selections).flatMap(([key, { values, min, max }]) => {
    const { label, labels, unit } = facets[key];
    const items = values.map(value => ({
      id: key + "/" + value, label: t(label), value: t(labels[value]), remove: () => toggle(key, value),
    }));
    if (min !== undefined || max !== undefined) {
      const interval = min === undefined ? "≤ " + max : max === undefined ? "≥ " + min : min + "–" + max;
      items.push({ id: key + "/range", label: t(label), value: interval + " " + unit, remove: () => {
        const next = new URLSearchParams(params);
        next.delete(key + "Min");
        next.delete(key + "Max");
        setParams(next, { preventScrollReset: true });
      } });
    }
    return items;
  });
  if (query.trim()) chips.unshift({ id: "q", label: t("Search"), value: query, remove: () => setParam("q", "") });
  const panelProps = { selections, counts, toggle, changeBound: (key, value) => setParam(key, value, true) };
  const resultLabel = results.length === 1 ? t("1 matching profile") : t("{count} matching profiles", { count: results.length });

  return <div className="discovery">
    <header className="discovery-hero">
      <div className="container discovery-hero-inner">
        <div className="discovery-intro">
          <h1>{t("Plant Finder for home and garden")}</h1>
          <p>{t("For a houseplant, start with the light where the pot will sit. For a garden or balcony, check your climate and sun exposure first. Then filter by watering needs and size.")}</p>
          <div className="discovery-links">
            <Link to="/find-my-plant"><BookOpen size={16} />{t("Take the Plant Quiz")}</Link>
            <Link to="/finder?placement=indoors">{t("Open the indoor plant finder")}</Link>
            <RandomPlantButton className="discovery-random" />
          </div>
        </div>
        <Link className="discovery-specimen" to="/plants/calathea" aria-label={t("Open {name}", { name: t("Calathea") })}>
          <img src="/images/new-plants/calathea.webp" alt={t(reviewedPhotos.calathea.alt)} width="1080" height="1440" />
          <span>{t("Calathea")}</span>
        </Link>
      </div>
    </header>
    <div className="container discovery-layout">
      <FilterPanel {...panelProps} />
      <section id="finder-results" className="discovery-results" aria-label={t("Plant Finder")}>
        <label className="discovery-search">
          <span className="sr-only">{t("Search plants")}</span><Search size={19} aria-hidden="true" />
          <input type="search" value={query} placeholder={t("Search by plant name or trait")}
            onChange={e => setParam("q", e.target.value, true)} />
        </label>
        {chips.length > 0 && <div className="discovery-chips" role="group" aria-label={t("Active filters")}>
          {chips.map(chip => <button key={chip.id} onClick={chip.remove} type="button"
            aria-label={t("Remove {label} filter, {value}", chip)}><span>{chip.label} · <strong>{chip.value}</strong></span><X size={14} /></button>)}
          <button className="discovery-clear" onClick={clearAll} type="button">{t("Clear all")}</button>
        </div>}
        <div className="discovery-results-bar">
          <h2 role="status" aria-live="polite" aria-atomic="true">{resultLabel}</h2>
          <details className="discovery-climate" open={hash === "#climate-finder" || undefined}>
            <summary><MapPin size={15} />{t("Find your climate by city")}</summary>
            <ClimateFinder onApplyClimate={climate => setParam("climate", climate)} />
          </details>
        </div>
        {results.length ? <ResultList key={params.toString()} results={results} selections={{ ...selections, ...searchSelections }} /> :
          <EmptyState message="Remove a filter or broaden your search to find more profiles." onReset={clearAll} />}
      </section>
    </div>
    <div className="container">
      <h2>{t("Help choosing between plants")}</h2>
      <ul className="guide-links">
        {chips.length === 0 && <>
          <li><Link to="/finder?placement=indoors&difficulty=easy&sunlight=low-indoor-light#finder-results">{t("Find easy houseplants for low light")}</Link></li>
          <li><Link to="/finder?placement=indoors&water=allow-to-dry-between-waterings#finder-results">{t("Find houseplants that can dry out between waterings")}</Link></li>
        </>}
        <li><Link to={choosingGuide}>{t("How to choose a plant")}</Link></li>
        <li><Link to="/best-indoor-plants">{t("Best indoor plants for your space")}</Link></li>
        <li><Link to="/low-maintenance-plants">{t("Low-maintenance plants")}</Link></li>
        <li><Link to="/compare">{t("Plant comparison tool")}</Link></li>
      </ul>
    </div>
  </div>;
}
