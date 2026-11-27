import { useEffect, useRef, useState } from "react";
import {
  BookOpen, ChevronDown, Flower2, House, PanelLeftClose, PawPrint, SlidersHorizontal,
  Sprout, Sun, ThermometerSun, X,
} from "lucide-react";
import { facets, sections } from "../data/discovery.js";
import { useLanguage } from "../i18n/context.js";

const icons = [BookOpen, Sun, ThermometerSun, House, Flower2, Sprout, PawPrint];

// Set the initial state from the shared URL, then let keyboard and pointer
// users control the disclosure independently as they change selections.
function Disclosure({ initiallyOpen, children, className }) {
  const [initial] = useState(Boolean(initiallyOpen));
  return <details className={className} open={initial}>{children}</details>;
}

function Facet({ facet, selection, counts, toggle, changeBound }) {
  const { t } = useLanguage();
  const { key, label, options, unit } = facet;
  const { min, max, values = [] } = selection || {};
  const invalid = min > max;
  return (
    <Disclosure className="discovery-facet" initiallyOpen={selection || key === "sunlight"}>
      <summary>
        <span>{t(label)}</span>
        {selection && <span className="facet-active">{values.length + Number(min !== undefined || max !== undefined)}</span>}
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
      <fieldset>
        <legend className="sr-only">{t(label)}</legend>
        {unit && <>
          <p className="facet-hint">{t(key === "temperature" ? "Enter the daytime temperature or range your space provides." : "Filter by the upper end of the documented mature size.")}</p>
          <div className="facet-bounds">
            {["Min", "Max"].map(side => (
              <label key={side}>
                <span>{t(side)} ({unit})</span>
                <input type="number" step="any" min={key === "temperature" ? undefined : 0}
                  aria-label={t("{label} {bound} ({unit})", { label: t(label), bound: t(side), unit })}
                  aria-invalid={invalid || undefined}
                  value={(side === "Min" ? min : max) ?? ""}
                  placeholder="—" onChange={e => changeBound(key + side, e.target.value)} />
              </label>
            ))}
          </div>
          {invalid && <p className="facet-error" role="status">{t("Minimum must be at most the maximum.")}</p>}
        </>}
        {options.map(option => {
          const checked = values.includes(option.value);
          const count = counts[option.value] || 0;
          return (
            <label className="facet-choice" key={option.value}>
              <input type="checkbox" checked={checked} onChange={() => toggle(key, option.value)} />
              <span>{t(option.label)}</span><small>{count}</small>
            </label>
          );
        })}
      </fieldset>
    </Disclosure>
  );
}

function FilterPanel({ mobile = false, close, selections, counts, toggle, changeBound }) {
  const { t } = useLanguage();
  return (
    <>
      <div className="discovery-panel-heading">
        <SlidersHorizontal size={19} aria-hidden="true" />
        <h2>{t("Filters")}</h2>
        <button className="finder-icon" type="button" onClick={close}
          aria-label={t(mobile ? "Close filters" : "Hide filters")}>
          {mobile ? <X size={19} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
      <div className="discovery-sections">
        {sections.map(({ label, keys }, index) => {
          const Icon = icons[index];
          const active = keys.filter(key => selections[key]).length;
          return (
            <Disclosure key={label} className="discovery-group" initiallyOpen={index === 1 || active > 0}>
              <summary><Icon size={17} aria-hidden="true" /><span>{t(label)}</span>
                {active > 0 && <small>{active}</small>}
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <div className="discovery-group-body">
                {keys.map(key => <Facet key={key} facet={facets[key]} selection={selections[key]}
                  counts={counts[key]} toggle={toggle} changeBound={changeBound} />)}
              </div>
            </Disclosure>
          );
        })}
      </div>
    </>
  );
}

export function FilterDrawer({ close, count, clearAll, ...props }) {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 52rem)");
    const onResize = () => { if (desktop.matches) close(); };
    desktop.addEventListener("change", onResize);
    return () => {
      desktop.removeEventListener("change", onResize);
      document.body.style.overflow = overflow;
      dialog.close();
    };
  }, [close]);

  return <dialog ref={dialogRef} className="discovery-drawer" aria-label={t("Plant filters")}
    onCancel={close} onClick={e => { if (e.target === dialogRef.current) close(); }}>
    <div className="discovery-drawer-inner">
      <FilterPanel {...props} mobile close={close} />
      <div className="discovery-drawer-footer">
        {clearAll && <button type="button" className="drawer-clear" onClick={clearAll}>{t("Clear all")}</button>}
        <button className="button primary" type="button" onClick={close}>
          {count === 1 ? t("Show 1 result") : t("Show {count} results", { count })}
        </button>
      </div>
    </div>
  </dialog>;
}

export default FilterPanel;
