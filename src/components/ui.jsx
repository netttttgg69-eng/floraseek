import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { PREFERENCE_ERROR } from "../storage/preferences.js";
import "../styles/foundation.css";

export function Button({ variant = "secondary", className = "", type = "button", ...props }) {
  return <button type={type} className={`button ${variant} ${className}`.trim()} {...props} />;
}

export function Card({ className = "", ...props }) {
  return <article className={`plant-card ${className}`.trim()} {...props} />;
}

export function CardGrid({ className = "", ...props }) {
  return <div className={`card-grid ${className}`.trim()} {...props} />;
}

export function LoadingStatus({ children, className = "" }) {
  return <p role="status" aria-atomic="true" className={`loading-status ${className}`.trim()}>{children}</p>;
}

export function PreferenceNotice({ insideModal = false }) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = () => setVisible(Boolean(document.querySelector("dialog[open]")) === insideModal);
    window.addEventListener(PREFERENCE_ERROR, show);
    return () => window.removeEventListener(PREFERENCE_ERROR, show);
  }, [insideModal]);
  if (!visible) return null;
  return (
    <div className="preference-notice" role="alert">
      {t("Your change could not be saved. Check browser storage and try again.")}
      <button type="button" className="icon-button" aria-label={t("Close")} onClick={() => setVisible(false)}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

// Mount only while open. Native modal semantics make the background inert
// and keep keyboard navigation within the dialog.
export function Modal({ label, onDismiss, trigger, className = "", children }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = trigger?.current ?? document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      previous?.focus({ preventScroll: true });
    };
  }, [trigger]);

  function dismissBackdrop(event) {
    if (event.target !== ref.current) return;
    const box = ref.current.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) onDismiss();
  }

  return (
    <dialog ref={ref} className={`fs-modal ${className}`.trim()} aria-label={label}
      onCancel={event => { event.preventDefault(); onDismiss(); }} onClick={dismissBackdrop}>
      <button type="button" className="icon-button fs-dismiss" aria-label={t("Close")} onClick={onDismiss}>
        <X size={18} aria-hidden="true" />
      </button>
      {children}
    </dialog>
  );
}
