import { useLanguage } from "../i18n/context.js";
import { Check, ChevronDown, Flower2, Lock, Sparkles } from "lucide-react";
import { Modal, PreferenceNotice } from "./ui.jsx";
import { useRef, useState } from "react";
import useFlowerBucks from "../hooks/useFlowerBucks.js";
import { FLOWERBUCK_THEMES, formatFlowerBucks } from "../utils/flowerBucks.js";

export default function FlowerBuckDisplay() {
  const { t, locale } = useLanguage();
  const {
    balance,
    selectedTheme,
    unlockedThemes,
    selectTheme,
    unlockTheme,
  } = useFlowerBucks({ trackActivity: true });
  const [isOpen, setIsOpen] = useState(false);
  const trigger = useRef(null);

  function handleThemeClick(theme) {
    if (unlockedThemes.includes(theme.id)) {
      selectTheme(theme.id);
      return;
    }

    unlockTheme(theme.id);
  }

  return (
    <div className="flowerbuck-widget">
      <button
        ref={trigger}
        className="flowerbuck-balance-button"
        type="button"
        aria-label={t("{balance} FlowerBucks. Open theme garden.", { balance: formatFlowerBucks(balance, locale) })}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Flower2 size={17} aria-hidden="true" />
        <span>{formatFlowerBucks(balance, locale)}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {isOpen && (
        <Modal className="flowerbuck-panel" label={t("FlowerBuck theme garden")} trigger={trigger} onDismiss={() => setIsOpen(false)}>
          <div className="flowerbuck-panel-heading">
            <Sparkles size={16} aria-hidden="true" />
            <div>
              <strong>{t("Theme Garden")}</strong>
              <span>{t("FlowerBuck colour themes")}</span>
            </div>
          </div>

          <div className="flowerbuck-theme-list">
            {FLOWERBUCK_THEMES.map((theme) => {
              const isUnlocked = unlockedThemes.includes(theme.id);
              const isSelected = selectedTheme === theme.id;
              const canUnlock = balance >= theme.cost;

              return (
                <button
                  className={`flowerbuck-theme-card ${isSelected ? "selected" : ""}`.trim()}
                  type="button"
                  key={theme.id}
                  aria-pressed={isSelected}
                  disabled={!isUnlocked && !canUnlock}
                  onClick={() => handleThemeClick(theme)}
                >
                  <span className="theme-card-copy">
                    <strong>{t(theme.name)}</strong>
                    <small>{t(theme.description)}</small>
                  </span>
                  <span className="theme-swatches" aria-hidden="true">
                    {theme.swatches.map((swatch) => (
                      <span key={swatch} style={{ "--theme-swatch": swatch }} />
                    ))}
                  </span>
                  <span className="theme-card-action">
                    {isSelected ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        {t("Selected")}
                      </>
                    ) : isUnlocked ? (
                      t("Use")
                    ) : canUnlock ? (
                      t("Unlock {amount}", { amount: formatFlowerBucks(theme.cost, locale) })
                    ) : (
                      <>
                        <Lock size={13} aria-hidden="true" />
                        {formatFlowerBucks(theme.cost, locale)}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <PreferenceNotice insideModal />
          <p className="flowerbuck-panel-note">
            {t("FlowerBucks are local cosmetic rewards only and have no real-world monetary value.")}
          </p>
        </Modal>
      )}
    </div>
  );
}
