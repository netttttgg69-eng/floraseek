import { plantChoice } from "../i18n/plantChoice.js";
import { useLanguage } from "../i18n/context.js";
import { Heart } from "lucide-react";
import { toggleSavedPlantId } from "../utils/savedPlants.js";
import { useSavedPlant } from "../hooks/useSavedPlants.js";

export default function SavePlantButton({ plant, className = "" }) {
  const { t } = useLanguage();
  const saved = useSavedPlant(plant.id);

  return (
    <button
      className={`save-plant-button ${saved ? "saved" : ""} ${className}`.trim()}
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t("Remove {name} from saved plants", { name: plantChoice(t, plant) }) : t("Save {name}", { name: plantChoice(t, plant) })}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSavedPlantId(plant.id);
      }}
    >
      <Heart size={18} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      <span>{saved ? t("Saved") : t("Save")}</span>
    </button>
  );
}
