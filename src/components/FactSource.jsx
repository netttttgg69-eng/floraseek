import { useLanguage } from "../i18n/context.js";

export default function FactSource({ record }) {
  const { t } = useLanguage();
  const host = new URL(record.source).hostname;
  return <a href={record.source} target="_blank" rel="noreferrer">
    {host.endsWith("aspca.org") ? "ASPCA" : host === "plants.ces.ncsu.edu" ? t("NC State Extension") : host.replace(/^www\./, "")}
    {record.taxon && <> · <i lang="la">{record.taxon}</i></>}
  </a>;
}
