import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import ComparePlantButton from "../components/ComparePlantButton.jsx";
import PlantImage from "../components/PlantImage.jsx";
import SavePlantButton from "../components/SavePlantButton.jsx";
import { facets, formatInterval, sections, UNKNOWN } from "../data/discovery.js";
import { useLanguage } from "../i18n/context.js";

function traitText(profile, key, t, locale, selection) {
  const facet = facets[key];
  const value = profile.traits[key];
  if (!value) return t("Unknown");
  if (facet.unit) return formatInterval(value, facet.unit, locale);
  const options = selection ? profile.index[key].filter(v => selection.values.includes(v)) : profile.index[key];
  return options.map(v => t(facet.labels[v])).join(", ");
}

function Source({ record }) {
  const host = new URL(record.source).hostname;
  return <a href={record.source} target="_blank" rel="noreferrer">
    {host.endsWith("aspca.org") ? "ASPCA" : host === "plants.ces.ncsu.edu" ? "NC State Extension" : host.replace(/^www\./, "")}
    {record.taxon && <> · <i>{record.taxon}</i></>}
  </a>;
}

function Facts({ profile, selections }) {
  const { t, locale } = useLanguage();
  return <div className="discovery-facts">
    <p>{t("Facts describe the named taxon. Size and appearance can vary by cultivar and growing conditions.")}{" "}{t("Safety classifications can apply to particular plant parts.")}</p>
    {sections.map(({ label, keys }) => (
      <details key={label} open={keys.some(key => selections[key]) || undefined}>
        <summary>{t(label)}<ChevronDown size={15} /></summary>
        <dl>{keys.map(key => (
          <div key={key}>
            <dt>{t(facets[key].label)}</dt>
            {profile.evidence[key]?.map(record => <dd key={record.source + record.taxon}>
              {facets[key].unit ? formatInterval(record.values, facets[key].unit, locale) : record.values.map(v => t(v)).join(", ")}
              <small><Source record={record} /></small>
            </dd>) || <dd>{traitText(profile, key, t, locale)}</dd>}
          </div>
        ))}</dl>
      </details>
    ))}
  </div>;
}

export default function DiscoveryResult({ profile, selections }) {
  const { t, locale } = useLanguage();
  const [showFacts, setShowFacts] = useState(false);
  const { plant } = profile;
  const activeKeys = Object.keys(selections).filter(key => !["category", "difficulty", "climate"].includes(key));
  activeKeys.push(...Object.keys(selections).filter(key => !activeKeys.includes(key)));
  const summaryKeys = [...new Set([...activeKeys, "sunlight", "water", "difficulty", "climate"])]
    .filter(key => key !== "category" && (profile.traits[key] || selections[key]?.values.includes(UNKNOWN))).slice(0, 2);
  return <article className="discovery-result">
    <div className="discovery-photo">
      <Link to={`/plants/${plant.slug}`} aria-label={t("Open {name}", { name: t(plant.name) })}>
        <PlantImage plant={plant} src={plant.thumbnail} />
      </Link>
      <SavePlantButton plant={plant} className="discovery-save" />
    </div>
    <div className="discovery-result-title">
      <span>{t(plant.category)}</span>
      <h3><Link to={`/plants/${plant.slug}`}>{t(plant.name)}</Link></h3>
      {profile.taxon && <i className="discovery-taxon">{profile.taxon}</i>}
    </div>
    <dl className="discovery-summary">
      {summaryKeys.map(key => <div key={key}><dt>{t(facets[key].label)}</dt>
        <dd>{traitText(profile, key, t, locale, selections[key])}
        </dd>
      </div>)}
    </dl>
    <div className="discovery-result-actions">
      {plant.type === "technique" ? <Link to={`/plants/${plant.slug}`}><BookOpen size={15} />{t("Growing guide")}</Link> :
      <button type="button" aria-expanded={showFacts} aria-controls={`facts-${plant.id}`}
        onClick={() => setShowFacts(v => !v)}><BookOpen size={15} />
        {t("Plant facts")}<ChevronDown size={14} /></button>}
      <ComparePlantButton plant={plant} />
    </div>
    <div id={`facts-${plant.id}`} hidden={!showFacts}>{showFacts && <Facts profile={profile} selections={selections} />}</div>
  </article>;
}
