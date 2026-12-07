import { useLanguage } from "../i18n/context.js";
import imageSources from "../data/plantImageSources.json";
const fallbackPlantImage = "/images/plants/placeholder.png";
// Match the existing one/two/three-column layouts; the browser chooses the
// resolution for the viewport and pixel density without cropping the source.
const cardSizes = "(max-width: 38rem) 91vw, (max-width: 52rem) 46vw, (max-width: 110rem) 30vw, 528px";
const featureSizes = "(max-width: 38rem) 91vw, (max-width: 100rem) 45vw, 640px";

export default function PlantImage({ plant, size = "card", src, sizes }) {
  const { t } = useLanguage();
  const hero = size === "hero";
  const source = !src && imageSources[plant.id];
  const hasLargerSource = source && plant.thumbnail && source.thumbnailWidth < source.width;
  const image = src || (source && (hasLargerSource ? source.src : plant.thumbnail)) || plant.image || fallbackPlantImage;
  const candidates = hasLargerSource
    ? `${plant.thumbnail} ${source.thumbnailWidth}w, ${source.src} ${source.width}w`
    : undefined;
  return (
    <img
      className={`plant-image plant-image-${size}`}
      src={image}
      srcSet={candidates}
      sizes={candidates ? sizes || (hero ? featureSizes : cardSizes) : undefined}
      alt={image === fallbackPlantImage ? "" : t(plant.imageAlt || plant.name)}
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      onError={(event) => {
        if (!event.currentTarget.src.endsWith(fallbackPlantImage)) {
          event.currentTarget.removeAttribute("srcset");
          event.currentTarget.removeAttribute("sizes");
          event.currentTarget.alt = "";
          event.currentTarget.src = fallbackPlantImage;
        }
      }}
    />
  );
}
