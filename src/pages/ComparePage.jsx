import { plantChoice } from "../i18n/plantChoice.js";
import { useLanguage } from "../i18n/context.js";
import { ArrowRight, GitCompareArrows, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import Badge from "../components/Badge.jsx";
import PlantImage from "../components/PlantImage.jsx";
import useComparison from "../hooks/useComparison.js";
import { formatList, labelFor, plants } from "../data/plants.js";
import { getComparisonRows } from "../utils/comparison.js";
import { getProfileById } from "../data/discovery.js";

export default function ComparePage() {
  const { t, locale } = useLanguage();
  const {
    clearComparison,
    comparisonPlantIds,
    removeFromComparison,
  } = useComparison();

  const selectedPlants = useMemo(() => (
    comparisonPlantIds
      .map((plantId) => plants.find((plant) => plant.id === plantId))
      .filter(Boolean)
  ), [comparisonPlantIds]);

  const comparisonRows = useMemo(() => (
    getComparisonRows(selectedPlants, { formatList: (values, category) => formatList(values, category, t),
      labelFor, t, locale, profileFor: getProfileById })
  ), [selectedPlants, t, locale]);

  const header = useRef(null);
  const emptyHeading = useRef(null);
  const pendingColumn = useRef(null);

  // Restore focus only for a removal here. An edit in another tab must not move it.
  useEffect(() => {
    const index = pendingColumn.current;
    if (index === null) return;
    pendingColumn.current = null;
    const buttons = header.current?.querySelectorAll(".comparison-remove");
    (buttons?.[index] ?? buttons?.[index - 1] ?? emptyHeading.current)?.focus();
  }, [selectedPlants]);

  function removeColumn(id, index) {
    pendingColumn.current = index;
    if (removeFromComparison(id).includes(id)) pendingColumn.current = null;
  }

  function clearColumns() {
    pendingColumn.current = 0;
    if (clearComparison().length) pendingColumn.current = null;
  }

  return (
    <section className="page-section compare-page">
      <div className="container">
        <div className="page-heading">
          <p className="eyebrow">
            <GitCompareArrows size={16} aria-hidden="true" />
            {t("Plant comparison tool")}
          </p>
          <h1>{t("Compare plants side by side")}</h1>
          <p>
            {t("Compare light, watering needs and mature size. Highlighted rows show what differs. If a detail is unknown, check the plant profile before choosing.")}
          </p>
          <div className="page-heading-actions">
            <Link className="button secondary" to="/finder">
              {t("Back to Plant Finder")}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {selectedPlants.length > 0 && (
              <button className="button secondary" type="button" onClick={clearColumns}>
                {t("Clear all")}
                <Trash2 size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {selectedPlants.length === 0 ? (
          <div className="empty-state">
            <GitCompareArrows size={42} aria-hidden="true" />
            <h2 ref={emptyHeading} tabIndex={-1}>{t("No plants selected yet")}</h2>
            <p>
              {t("Select Compare on two plant cards or profiles, then return here to see the differences.")}
            </p>
            <Link className="button primary" to="/finder">
              {t("Open Plant Finder")}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <section className="page-heading">
              <h2>{t("Cast iron plant or parlor palm?")}</h2>
              <p>{t("For a shady corner with daylight, try a cast iron plant. A parlor palm tolerates low light but prefers bright indirect light. Let its soil dry slightly between waterings.")}</p>
              <ul className="guide-links">
                <li><Link to="/plants/cast-iron-plant">{t("Cast Iron Plant")}</Link></li>
                <li><Link to="/plants/parlor-palm">{t("Parlor Palm")}</Link></li>
                <li><Link to="/low-light-houseplants#answer--low-light-houseplants-comparison">{t("See how they compare with a ZZ plant")}</Link></li>
              </ul>
            </section>
          </div>
        ) : (
          <>
            <div className="comparison-summary" aria-live="polite">
              <strong>{t("{selectedPlantsCount} selected", { selectedPlantsCount: selectedPlants.length })}</strong>
              <Link className="text-link" to="/finder">
                {t("Add another plant")}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>

            <div className="comparison-scroller" role="region" tabIndex={0} aria-label={t("Selected plant comparison")}>
              <table className="comparison-table">
                <caption className="sr-only">{t("Selected plants and their characteristics")}</caption>
                <thead ref={header} onFocus={event =>
                  event.target.scrollIntoView({ block: "nearest", inline: "nearest" })}>
                  <tr>
                    <th scope="col">{t("Characteristic")}</th>
                    {selectedPlants.map((plant, index) => (
                      <th scope="col" key={plant.id}>
                        <div className="comparison-plant-header">
                          <PlantImage plant={plant} />
                          <button className="icon-button comparison-remove" type="button"
                            aria-label={t("Remove {name} from comparison", { name: plantChoice(t, plant) })}
                            onClick={() => removeColumn(plant.id, index)}>
                            <X size={17} aria-hidden="true" />
                          </button>
                          <Badge category="category" value={plant.category} />
                          <Link to={`/plants/${plant.slug}`}>{plantChoice(t, plant)}</Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.key} className={row.isDifferent ? "different" : ""}>
                      <th scope="row">{t(row.label)}</th>
                      {row.values.map((value, index) => <td key={selectedPlants[index].id}>{t(value)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
