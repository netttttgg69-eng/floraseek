import { Scan } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/context.js";

export default function VisualisePlantButton({ plant }) {
  const { t } = useLanguage();
  return <Link className="button secondary" to={"/floraview?plant=" + encodeURIComponent(plant.id)}>
    <Scan size={17} aria-hidden="true" /> {t("Visualise in My Space")}
  </Link>;
}
