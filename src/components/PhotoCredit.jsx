import { useLanguage } from "../i18n/context.js";

export default function PhotoCredit({ credit, showTitle = false }) {
  const { t } = useLanguage();
  const label = credit.cropped ? "Photo (cropped, WebP)" : credit.title ? "Photo (resized, WebP)" : "Photo (resized)";
  return <small className="photo-credit">
    {showTitle && credit.title
      ? <><a href={credit.source}>{credit.title}</a>{credit.galleryId && ` (NC State #${credit.galleryId})`} · {credit.attribution || credit.author}</>
      : <>{t(label)} · <a href={credit.source} title={credit.title}>{credit.attribution || credit.author}</a></>}
    {" · "}<a href={credit.licenseUrl} rel="license">{credit.license}</a>
  </small>;
}
