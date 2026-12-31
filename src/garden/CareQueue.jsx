import { useEffect, useRef, useState } from "react";
import { Bell, CalendarCheck, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { dueOn } from "./care.js";
import { checkTitle, dueLabel, plantTitle } from "./careLabels.js";

function Alerts({ due, today }) {
  const { t } = useLanguage();
  const [enabled, setEnabled] = useState(false);
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const lastDay = useRef("");
  const current = useRef(null);

  async function toggle() {
    if (enabled) return setEnabled(false);
    setAsking(true);
    try {
      const permission = Notification.permission === "default"
        ? await Notification.requestPermission() : Notification.permission;
      setEnabled(permission === "granted");
      setFailed(permission !== "granted");
    } catch {
      setFailed(true);
    } finally {
      setAsking(false);
    }
  }

  useEffect(() => {
    if (!enabled || !due || lastDay.current === today) return;
    try {
      current.current?.close();
      current.current = new Notification(t("Plant checks are due in My Garden."), { tag: "floraseek-care" });
      lastDay.current = today;
    } catch {
      setEnabled(false);
      setFailed(true);
    }
  }, [enabled, due, today, t]);

  useEffect(() => () => current.current?.close(), [enabled, due]);

  return (
    <div className="care-alerts">
      <Button onClick={toggle} disabled={asking || !window.Notification} aria-pressed={enabled}>
        <Bell size={16} aria-hidden="true" />{t(enabled ? "Turn off alerts" : "Enable alerts")}
      </Button>
      <p role="status">{t(failed || !window.Notification
        ? "Browser alerts are unavailable. You can still use this list."
        : "One optional alert per day while this garden stays open. No plant names are shared.")}</p>
    </div>
  );
}

export default function CareQueue({ care, today, open, disabled }) {
  const language = useLanguage();
  const { t } = language;
  const { byPlant, byDue } = care;
  const due = byDue.filter(row => dueOn(row) <= today).length;
  return (
    <details className="care-queue">
      <summary>
        <CalendarCheck size={22} aria-hidden="true" />
        <strong>{t("Care checks")}</strong>
        <span>{due ? t("Due now · {count}", { count: due })
          : byDue.length ? dueLabel(language, dueOn(byDue[0]), today) : t("No active checks")}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className="care-list">
        {!byDue.length && <p>{t("Choose Care on a plant to set up your first check or resume a paused one.")}</p>}
        {byDue.map(row => {
          const { plant } = byPlant.get(row.payload.specimenId);
          const date = dueOn(row);
          return (
            <button type="button" className="care-row" key={row.id} disabled={disabled}
              aria-haspopup="dialog" onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                open(plant.id, event.currentTarget);
              }}>
              <span><strong>{plantTitle(t, plant)}</strong>{plant.payload.location && " · " + plant.payload.location}</span>
              <span>{checkTitle(t, row.payload)}</span>
              <time className={date <= today ? "care-due" : ""} dateTime={date}>{dueLabel(language, date, today)}</time>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          );
        })}
        <Alerts due={due > 0 && !disabled} today={today} />
      </div>
    </details>
  );
}
