import { useLanguage } from "../i18n/context.js";
import imageSources from "../data/plantImageSources.json";
import { reviewedPhotos } from "../data/reviewedPhotos.js";
import { Leaf } from "lucide-react";
import { useState } from "react";
import { cataloguePhoto, hasPlantPhoto } from "../utils/plantImages.js";
const fallbackPlantImage = "/images/plants/placeholder.png";
// Match the existing one/two/three-column layouts; the browser chooses the
// resolution for the viewport and pixel density. CSS handles the visible crop.
const cardSizes = "(max-width: 38rem) 91vw, (max-width: 52rem) 46vw, (max-width: 110rem) 30vw, 528px";
const featureSizes = "(max-width: 38rem) 91vw, (max-width: 100rem) 45vw, 640px";

export default function PlantImage({ plant, size = "card", src, sizes }) {
  const { t } = useLanguage();
  const [failedImage, setFailedImage] = useState(null);
  const hero = size === "hero";
  const photo = !src && cataloguePhoto(plant);
  const framing = !src && (photo || reviewedPhotos[plant.id]);
  const source = !src && (photo || imageSources[plant.id]);
  const thumbnail = photo?.thumbnail || plant.thumbnail;
  const hasLargerSource = source && thumbnail && source.thumbnailWidth < source.width;
  const image = src || photo?.src || (source && (hasLargerSource ? source.src : thumbnail)) || plant.image || fallbackPlantImage;
  // Lazy images have a concrete layout width. Keep the existing breakpoints
  // for older browsers and eager hero photos.
  const fallbackSizes = sizes || (hero ? featureSizes : cardSizes);
  const candidates = hasLargerSource
    ? `${thumbnail} ${source.thumbnailWidth}w, ${source.src} ${source.width}w`
    : undefined;
  if ((!src && !hasPlantPhoto(plant)) || failedImage === image) {
    return <div className={`plant-image plant-image-${size} plant-image-placeholder`} role="img"
      aria-label={t("Photo coming soon for {name}", { name: t(plant.name) })}>
      <Leaf size={38} strokeWidth={1.2} aria-hidden="true" />
      <span>{t("Photo coming soon")}</span>
    </div>;
  }
  return (
    <img
      className={`plant-image plant-image-${size}`}
      style={framing ? {
        objectPosition: framing.position,
        aspectRatio: hero ? framing.heroAspectRatio : undefined,
      } : undefined}
      src={image}
      srcSet={candidates}
      sizes={candidates ? (hero ? fallbackSizes : "auto, " + fallbackSizes) : undefined}
      alt={image === fallbackPlantImage ? "" : t(framing?.alt || plant.imageAlt || plant.name)}
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      onError={(event) => {
        if (photo || plant.imagePending) { setFailedImage(image); return; }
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
