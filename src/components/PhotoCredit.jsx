import { useLanguage } from "../i18n/context.js";

export default function PhotoCredit({ credit, showTitle = false }) {
  const { t } = useLanguage();
  return <small className="photo-credit">
    {showTitle && credit.title
      ? <><a href={credit.source}>{credit.title}</a> · {credit.author}</>
      : <>{t(credit.title ? "Photo (resized, WebP)" : "Photo (resized)")} · <a href={credit.source} title={credit.title}>{credit.author}</a></>}
    {" · "}<a href={credit.licenseUrl} rel="license">{credit.license}</a>
  </small>;
}
