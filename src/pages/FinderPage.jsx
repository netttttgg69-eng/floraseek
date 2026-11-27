import { useCallback, useMemo, useState } from "react";
import { BookOpen, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import ClimateFinder from "../components/ClimateFinder.jsx";
import EmptyState from "../components/EmptyState.jsx";
import RandomPlantButton from "../components/RandomPlantButton.jsx";
import { buildSearchIndex, clearSelections, discover, facets, readSelections, toggleSelection } from "../data/discovery.js";
import FilterPanel, { FilterDrawer } from "../finder/FilterPanel.jsx";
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
  const [sidebar, setSidebar] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const closeDrawer = useCallback(() => setDrawer(false), []);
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
          <h1>{t("Plant Finder")}</h1>
          <p>{t("Find plants that fit your light, space and care routine.")}</p>
          <div className="discovery-links">
            <Link to="/find-my-plant"><BookOpen size={16} />{t("Take the Plant Quiz")}</Link>
            <RandomPlantButton className="discovery-random" />
          </div>
        </div>
        <Link className="discovery-specimen" to="/plants/calathea" aria-label={t("Open {name}", { name: t("Calathea") })}>
          <img src="/images/new-plants/calathea.webp" alt="" width="1200" height="900" />
          <span>{t("Calathea")}</span>
        </Link>
      </div>
    </header>
    <div className={`container discovery-layout ${sidebar ? "" : "is-wide"}`}>
      {sidebar && <aside aria-label={t("Plant filters")} className="discovery-sidebar" id="discovery-sidebar">
        <FilterPanel {...panelProps} close={() => setSidebar(false)} />
      </aside>}
      <section className="discovery-results" aria-label={t("Plant Finder")}>
        <div className="discovery-search-row">
          {!sidebar && <button className="button secondary discovery-open-desktop" type="button" aria-expanded={false}
            onClick={() => setSidebar(true)}><SlidersHorizontal size={17} />{t("Filters")}</button>}
          <button className="button secondary discovery-open-mobile" type="button" aria-haspopup="dialog"
            onClick={() => setDrawer(true)}><SlidersHorizontal size={17} />{t("Filters")}{chips.length > 0 && <small>{chips.length}</small>}</button>
          <label className="discovery-search">
            <span className="sr-only">{t("Search plants")}</span><Search size={19} aria-hidden="true" />
            <input type="search" value={query} placeholder={t("Search by plant name or trait")}
              onChange={e => setParam("q", e.target.value, true)} />
          </label>
        </div>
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
    {drawer && <FilterDrawer {...panelProps} close={closeDrawer} count={results.length} clearAll={chips.length ? clearAll : undefined} />}
  </div>;
}
