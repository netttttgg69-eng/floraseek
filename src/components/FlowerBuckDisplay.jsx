import { useEffect, useRef, useState } from "react";
import { ChevronDown, Flower2 } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { Modal, PreferenceNotice, LoadingStatus } from "./ui.jsx";
import useFlowerBucks from "../hooks/useFlowerBucks.js";
import { formatFlowerBucks } from "../utils/flowerBucks.js";

export default function FlowerBuckDisplay() {
  const { t, locale } = useLanguage();
  const rewards = useFlowerBucks();
  const balance = rewards.wallet ? formatFlowerBucks(rewards.wallet.state.balance, locale) : "–";
  const [isOpen, setIsOpen] = useState(false);
  const [Panel, setPanel] = useState(null);
  const [failed, setFailed] = useState(false);
  const trigger = useRef(null);

  useEffect(() => {
    if (!isOpen || Panel) return;
    let active = true;
    setFailed(false);
    import("../rewards/RewardPanel.jsx").then(module => {
      if (active) setPanel(() => module.default);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [isOpen, Panel]);

  return (
    <div className="flowerbuck-widget">
      <button
        ref={trigger}
        className="flowerbuck-balance-button"
        type="button"
        aria-label={t("{balance} FlowerBucks. Open theme garden.", { balance })}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Flower2 size={17} aria-hidden="true" />
        <span>{balance}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {isOpen && (
        <Modal className="flowerbuck-panel" label={t("FlowerBuck theme garden")} trigger={trigger} onDismiss={() => setIsOpen(false)}>
          {failed || rewards.wallet === null ?
            <p role="alert">{t("FlowerBucks are unavailable. Check browser storage or reload. Your garden and plant tools still work.")}</p>
            : Panel && rewards.wallet ? <Panel {...rewards} /> : <LoadingStatus>{t("Opening FlowerBucks…")}</LoadingStatus>}
          <PreferenceNotice insideModal />
          <p className="flowerbuck-panel-note">
            {t("FlowerBucks are local cosmetic rewards only and have no real-world monetary value.")}
          </p>
        </Modal>
      )}
    </div>
  );
}
