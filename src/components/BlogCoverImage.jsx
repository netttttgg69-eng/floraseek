import { useLanguage } from "../i18n/context.js";
import { Leaf } from "lucide-react";
import { useState } from "react";

export default function BlogCoverImage({
  alt,
  category,
  className = "",
  fallbackSrc,
  label,
  loading = "lazy",
  src,
  title,
}) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState([]);
  const coverClassName = ["blog-cover", className].filter(Boolean).join(" ");
  const image = [src, fallbackSrc].find(url => url && !failed.includes(url));

  if (image) {
    return (
      <img
        className={`${coverClassName} blog-cover-image`}
        src={image}
        alt={t(alt || "")}
        loading={loading}
        onError={() => setFailed(previous => [...previous, image])}
      />
    );
  }

  return (
    <div
      className={`${coverClassName} blog-cover-placeholder`}
      role="img"
      aria-label={alt ? t(alt) : t("{title} cover image placeholder", { title: t(title) })}
    >
      <span className="blog-cover-icon" aria-hidden="true">
        <Leaf size={28} />
      </span>
      {category && <span className="blog-cover-category">{t(category)}</span>}
      <strong>{t(label || title)}</strong>
    </div>
  );
}
