import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/context.js";
import { toolInfo } from "../data/siteInfo.js";

export default function ToolOverview({ path }) {
  const { t } = useLanguage();
  const info = toolInfo[path];
  if (!info) return null;
  return <section className="section container">
    <div className="page-heading">
      <h2>{t(info.title)}</h2>
      <p>{t(info.description)}</p>
      <p>{t("Interactive controls require JavaScript. Plant profiles and recommendation guides remain readable without it.")}</p>
    </div>
    <ul className="guide-links">
      {info.links.map(([to, label]) => <li key={to}><Link to={to}>{t(label)}</Link></li>)}
    </ul>
  </section>;
}
