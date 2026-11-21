import { Scan } from "lucide-react";
import { Link } from "react-router-dom";
import { useCutouts } from "../floraview/cutouts.js";
import { useLanguage } from "../i18n/context.js";

export default function VisualisePlantButton({ plant }) {
  const { assets, missing } = useCutouts(plant.id);
  const { t } = useLanguage();
  if (missing.some(asset => asset.id === plant.id)) return <p>{t("The plant cutout is unavailable.")}</p>;
  if (!assets.some(asset => asset.id === plant.id)) return null;
  return <Link className="button secondary" to={"/floraview?plant=" + encodeURIComponent(plant.id)}>
    <Scan size={17} aria-hidden="true" /> {t("Visualise in My Space")}
  </Link>;
}
