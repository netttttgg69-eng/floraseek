import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useLanguage } from "../i18n/context.js";

// Pass only the public catalogue ID, never a specimen or personal details.
export default function AddToGarden({ plant }) {
  const { t } = useLanguage();
  if (plant.type === "technique") return null;
  return (
    <Link className="button secondary garden-link" to="/my-garden" state={{ addPlantId: plant.id }}>
      <Plus size={17} aria-hidden="true" />{t("Add to My Garden")}
    </Link>
  );
}
