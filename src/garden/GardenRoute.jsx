import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/context.js";
import { LoadingStatus } from "../components/ui.jsx";

// Only the public shell is prerendered. Neither the personal workspace nor its
// storage code runs during prerendering or on unrelated routes.
export default function GardenRoute() {
  const { t } = useLanguage();
  const [Workspace, setWorkspace] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    import("./Workspace.jsx").then(module => {
      if (current) setWorkspace(() => module.default);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, []);

  if (Workspace) return <Workspace />;
  return (
    <section className="page-section container">
      <h1>{t("My Garden")}</h1>
      {failed ? <p role="alert">{t("Could not open your garden. Reload the page to try again.")}</p>
        : <LoadingStatus>{t("Opening your garden…")}</LoadingStatus>}
    </section>
  );
}
