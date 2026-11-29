import { useLanguage } from "../i18n/context.js";
const fallbackPlantImage = "/images/plants/placeholder.png";

export default function PlantImage({ plant, size = "card", src }) {
  const { t } = useLanguage();
  const hero = size === "hero";
  const image = src || (!hero && plant.thumbnail) || plant.image || fallbackPlantImage;
  const img = (
    <img
      className={`plant-image plant-image-${size}`}
      src={image}
      alt={image === fallbackPlantImage ? "" : t(plant.imageAlt || plant.name)}
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      onError={(event) => {
        if (!event.currentTarget.src.endsWith(fallbackPlantImage)) {
          event.currentTarget.closest("picture")?.querySelector("source")?.remove();
          event.currentTarget.alt = "";
          event.currentTarget.src = fallbackPlantImage;
        }
      }}
    />
  );
  if (hero && plant.thumbnail && !src) {
    return <picture><source media="(max-width: 38rem)" srcSet={plant.thumbnail} />{img}</picture>;
  }
  return img;
}
