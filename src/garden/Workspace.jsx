import { useLanguage } from "../i18n/context.js";
import { Button, LoadingStatus } from "../components/ui.jsx";
import useGarden from "./useGarden.js";

export default function Workspace() {
  const { t } = useLanguage();
  const { records, unavailable, retry } = useGarden();
  return (
    <section className="page-section container">
      <h1>{t("My Garden")}</h1>
      {unavailable ? <div role="alert">
        <p>{t("Garden storage is unavailable. Check your browser settings or close older Floraseek tabs.")}</p>
        <Button onClick={retry}>{t("Try again")}</Button>
      </div> : records === null ? <LoadingStatus>{t("Opening your garden…")}</LoadingStatus> :
        <p>{t("Manage your own plants in this browser.")}</p>}
    </section>
  );
}
