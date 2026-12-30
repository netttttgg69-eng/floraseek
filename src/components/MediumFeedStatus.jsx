import { LoadingStatus } from "./ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { mediumProfile } from "../utils/medium.js";

export default function MediumFeedStatus({ status }) {
  const { t } = useLanguage();
  if (status === "idle" || status === "ready") return null;
  if (status === "loading") return <LoadingStatus className="medium-status">{t("Loading Medium articles…")}</LoadingStatus>;
  return (
    <p className="medium-status" role="status">
      {status === "stale" ? t("Showing saved Medium articles.") : t("Medium articles are temporarily unavailable.")}{" "}
      <a className="text-link" href={mediumProfile} target="_blank" rel="noopener noreferrer">
        {t("Visit our Medium profile")}
      </a>
    </p>
  );
}
