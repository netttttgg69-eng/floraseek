import { Check, Lock } from "lucide-react";
import { useLanguage } from "../i18n/context.js";
import { FLOWERBUCK_THEMES, formatFlowerBucks } from "../utils/flowerBucks.js";

export default function Themes({ state, send, busy }) {
  const { t, locale } = useLanguage();
  const { selectedTheme, unlockedThemes, balance } = state;
  return (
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
            disabled={busy || (!isUnlocked && !canUnlock)}
            onClick={() => send({ type: isUnlocked ? "select" : "unlock", id: theme.id })}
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

  );
}
