import { useEffect, useRef, useState } from "react";
import { Stethoscope } from "lucide-react";
import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";

export default function DoctorAccess({ plants, specimen, title }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [Dialog, setDialog] = useState(null);
  const [error, setError] = useState(false);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open || Dialog) return;
    let active = true;
    import("./DoctorDialog.jsx").then(module => {
      if (active) setDialog(() => module.default);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [open, Dialog]);

  const dismiss = () => setOpen(false);
  return <>
    <Button className="garden-doctor" aria-haspopup="dialog"
      aria-label={title ? t("FloraDoctor for {plant}", { plant: title }) : t("FloraDoctor")}
      onClick={event => { trigger.current = event.currentTarget; setError(false); setOpen(true); }}>
      <Stethoscope size={17} aria-hidden="true" />FloraDoctor
    </Button>
    {open && (Dialog ? <Dialog {...{ plants, specimen, dismiss, trigger }} /> :
      <Modal label={t("FloraDoctor")} trigger={trigger} onDismiss={dismiss}>
        {error ? <p role="alert">{t("FloraDoctor could not open. Close this panel and try again.")}</p>
          : <LoadingStatus>{t("Opening FloraDoctor…")}</LoadingStatus>}
      </Modal>)}
  </>;
}
