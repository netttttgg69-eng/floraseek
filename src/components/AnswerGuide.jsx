import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/context.js";
import { getPlantBySlug } from "../data/plants.js";
import { answerGuides } from "../data/answerGuides.js";
import Breadcrumbs from "./Breadcrumbs.jsx";

function Sources({ sources }) {
  const { t } = useLanguage();
  if (!sources?.length) return null;
  return <ul className="guide-links">
    {sources.map(({ href, label }) => <li key={href}><a href={href}>{t(label)}</a></li>)}
  </ul>;
}

// The same visible answer is rendered on the server and in the browser.
// Existing guides embed this section; dedicated guides opt into a page heading.
export default function AnswerGuide({ path, standalone = false }) {
  const { t } = useLanguage();
  const guide = answerGuides[path];
  if (!guide) return null;
  const questionId = `answer-${path.replace(/[^a-z0-9]+/g, "-")}`;
  const SectionHeading = standalone ? "h2" : "h3";
  return <section className={standalone ? "answer-guide page-section container" : "answer-guide section"} aria-labelledby={questionId}>
    {standalone && <Breadcrumbs items={[{ path: "/", label: "Home" }, { path, label: guide.title }]} />}
    <header className={standalone ? "page-heading" : "section-header"}>
      {standalone && <h1>{t(guide.title)}</h1>}
      <h2 id={questionId}>{t(guide.question)}</h2>
      <p>{t(guide.answer)}</p>
    </header>
    <Sources sources={guide.sources} />
    {guide.table && <div className="section">
      <SectionHeading id={`${questionId}-comparison`}>{t(guide.table.title)}</SectionHeading>
      <div className="comparison-scroller" role="region" tabIndex={0} aria-labelledby={`${questionId}-comparison`}>
        <table className="comparison-table">
          <caption className="sr-only">{t(guide.table.title)}</caption>
          <thead><tr><th scope="col">{t("Plant")}</th>{guide.table.columns.map(column => <th key={column} scope="col">{t(column)}</th>)}<th scope="col">{t("Sources for this recommendation")}</th></tr></thead>
          <tbody>{guide.table.rows.map(row => <tr key={row.slug}>
            <th scope="row"><Link to={`/plants/${row.slug}`}>{t(getPlantBySlug(row.slug).name)}</Link><br /><small><i>{row.taxon}</i></small></th>
            {row.cells.map(cell => <td key={cell}>{t(cell)}</td>)}
            <td><Sources sources={row.sources} /></td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>}
    {guide.sections?.map(section => <section className="section" key={section.heading}>
      <SectionHeading>{t(section.heading)}</SectionHeading>
      <p>{t(section.text)}</p>
      <Sources sources={section.sources} />
    </section>)}
    {guide.links?.length > 0 && <ul className="guide-links">
      {guide.links.map(({ to, label }) => <li key={to}><Link to={to}>{t(label)}</Link></li>)}
    </ul>}
  </section>;
}
