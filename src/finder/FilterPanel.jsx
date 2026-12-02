import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChartNoAxesColumnIncreasing, ChevronDown, CloudSun, Droplet, Droplets, House, Maximize2, PawPrint, SlidersHorizontal, Sparkles, Sprout, Sun } from "lucide-react";
import { facets, sections } from "../data/discovery.js";
import { useLanguage } from "../i18n/context.js";

const primary = [
  { label: "Light", subtitle: "How much light can you provide?", icon: Sun, keys: ["sunlight"] },
  { label: "Space", subtitle: "Where will it live?", icon: House, keys: ["placement", "location", "container"] },
  { label: "Care level", subtitle: "How much care do you want to give?", icon: Sprout, keys: ["difficulty", "pruning", "fertiliser"] },
];
const secondary = [
  { label: "Pet safety", icon: PawPrint, keys: ["catSafety", "dogSafety"] },
  { label: "Humidity", icon: Droplet, keys: ["humidity"] },
  { label: "Plant style", icon: Sparkles, keys: ["category", "plantType", "habit"] },
  { label: "Mature size", icon: Maximize2, keys: ["height", "width"] },
  { label: "Growth speed", icon: ChartNoAxesColumnIncreasing, keys: ["speed"] },
  { label: "Climate", icon: CloudSun, keys: ["climate"] },
  { label: "Water requirements", icon: Droplets, keys: ["water"] },
];
const promoted = new Set([...primary, ...secondary].flatMap(group => group.keys));
const advanced = sections.map(({ label, keys }) => ({ label, keys: keys.filter(key => !promoted.has(key)) }))
  .filter(group => group.keys.length);

function selectionCount(keys, selections) {
  return keys.reduce((total, key) => {
    const { values = [], min, max } = selections[key] || {};
    return total + values.length + Number(min !== undefined || max !== undefined);
  }, 0);
}

function FacetOptions({ facetKey, selections, counts, toggle, changeBound, showLabel }) {
  const { t } = useLanguage();
  const { label, options, unit } = facets[facetKey];
  const { min, max, values = [] } = selections[facetKey] || {};
  const invalid = min > max;
  return <fieldset className="discovery-options">
    <legend className={showLabel ? undefined : "sr-only"}>{t(label)}</legend>
    {unit && <>
      <p className="facet-hint">{t(facetKey === "temperature" ? "Enter the daytime temperature or range your space provides." : "Filter by the upper end of the documented mature size.")}</p>
      <div className="facet-bounds">
        {["Min", "Max"].map(side => <label key={side}>
          <span>{t(side)} ({unit})</span>
          <input type="number" step="any" min={facetKey === "temperature" ? undefined : 0}
            aria-label={t("{label} {bound} ({unit})", { label: t(label), bound: t(side), unit })}
            aria-invalid={invalid || undefined} value={(side === "Min" ? min : max) ?? ""} placeholder="—"
            onChange={e => changeBound(facetKey + side, e.target.value)} />
        </label>)}
      </div>
      {invalid && <p className="facet-error" role="status">{t("Minimum must be at most the maximum.")}</p>}
    </>}
    {options.map(option => <label className="facet-choice" key={option.value}>
      <input type="checkbox" checked={values.includes(option.value)} onChange={() => toggle(facetKey, option.value)} />
      <span>{t(option.label)}</span><small>{counts[facetKey][option.value] || 0}</small>
    </label>)}
  </fieldset>;
}

function FilterDropdown({ group, isOpen, onToggle, onClose, ...props }) {
  const { t } = useLanguage();
  const id = useId();
  const wrapper = useRef(null);
  const trigger = useRef(null);
  const { label, subtitle, icon: Icon, keys } = group;
  const active = selectionCount(keys, props.selections);

  useEffect(() => {
    if (!isOpen) return;
    const element = wrapper.current;
    function dismiss(event) {
      if (!element.contains(event.target)) onClose();
    }
    // A wrapped row can move its trigger when the viewport or language changes.
    function align() {
      const row = element.parentElement.getBoundingClientRect();
      element.style.setProperty("--trigger-left", (element.getBoundingClientRect().left - row.left) + "px");
    }
    const observer = new ResizeObserver(align);
    observer.observe(element.parentElement);
    observer.observe(element);
    align();
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [isOpen, onClose]);

  return <div className="discovery-picker" ref={wrapper} onKeyDown={event => {
    if (isOpen && event.key === "Escape") {
      event.stopPropagation();
      trigger.current.focus();
      onClose();
    }
  }}>
    <button type="button" ref={trigger} className={subtitle ? "primary-filter" : "secondary-filter"}
      aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={onToggle}>
      {Icon && <Icon className={subtitle ? "primary-filter-icon" : "secondary-filter-icon"} aria-hidden="true" strokeWidth={1.4} />}
      <span className="filter-caption"><span className="filter-name">{t(label)}{active > 0 && <small>{active}</small>}</span>
        {subtitle && <span className="filter-subtitle">{t(subtitle)}</span>}
      </span>
      <ChevronDown className="filter-chevron" size={16} aria-hidden="true" />
    </button>
    {isOpen && <div className="discovery-dropdown" id={id}>
      {keys.map(key => <FacetOptions key={key} facetKey={key} showLabel={keys.length > 1} {...props} />)}
    </div>}
  </div>;
}

export default function FilterPanel(props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(null);
  const closeDropdown = useCallback(() => setOpen(null), []);
  const [more, setMore] = useState(false);
  const advancedId = useId();
  const advancedCount = selectionCount(advanced.flatMap(group => group.keys), props.selections);
  function dropdown(group) {
    return <FilterDropdown key={group.label} group={group} isOpen={open === group.label}
      onToggle={() => setOpen(open === group.label ? null : group.label)}
      onClose={closeDropdown} {...props} />;
  }
  return <section className="discovery-filters" aria-label={t("Plant filters")}>
    <div className="primary-filters">{primary.map(dropdown)}</div>
    <div className="secondary-filters">
      {secondary.map(dropdown)}
      <button type="button" className="secondary-filter more-filters" aria-expanded={more} aria-controls={advancedId}
        onClick={() => { setOpen(null); setMore(!more); }}>
        <SlidersHorizontal size={15} aria-hidden="true" /><span className="filter-name">{t("More filters")}{advancedCount > 0 && <small>{advancedCount}</small>}</span>
        <ChevronDown className="filter-chevron" size={16} aria-hidden="true" />
      </button>
    </div>
    <div id={advancedId} hidden={!more} className="discovery-advanced">
      {advanced.map(({ label, keys }) => <details key={label} className="discovery-group">
        <summary>{t(label)}<ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="discovery-group-body">{keys.map(key => <details key={key} className="discovery-facet">
          <summary>{t(facets[key].label)}<ChevronDown size={15} aria-hidden="true" /></summary>
          <FacetOptions facetKey={key} {...props} />
        </details>)}</div>
      </details>)}
    </div>
  </section>;
}
