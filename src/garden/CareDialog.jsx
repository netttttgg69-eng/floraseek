import { useEffect, useRef, useState } from "react";
import { Check, Clock, Droplets, Flower2, Leaf, Plus } from "lucide-react";
import { Button, LoadingStatus, Modal } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { localDay } from "./calendar.js";
import { careChange, dueOn, scheduleDraft } from "./care.js";
import { checkTitle, displayDate, dueLabel, frequency, labels, plantTitle } from "./careLabels.js";
import { ConditionsForm, ScheduleForm } from "./CareForms.jsx";

const icons = { water: Droplets, feed: Flower2, other: Leaf };
const messages = {
  complete: "Check completed.", skip: "Check skipped.", snooze: "Check snoozed.",
  settings: "Changes saved.", edit: "Check saved.", unsnooze: "Snooze cleared.",
};

function History({ owner, history }) {
  const { t, locale } = useLanguage();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [limit, setLimit] = useState(20);
  useEffect(() => {
    let active = true;
    history(owner.plant.id).then(rows => {
      if (active) setItems(rows);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [history, owner]);
  if (failed) return <p role="alert">{t("Could not load care history. Reopen it to try again.")}</p>;
  if (!items) return <LoadingStatus>{t("Loading care history…")}</LoadingStatus>;
  if (!items.length) return <p>{t("Completed and skipped checks will appear here.")}</p>;
  return <>
    <ol className="care-history">
      {items.slice(0, limit).map(({ id, payload }) => (
        <li key={id}>
          <strong>{checkTitle(t, payload)}</strong>
          <p><time dateTime={payload.on}>{t(payload.action === "complete" ? "Completed on {date}" : "Skipped on {date}",
            { date: displayDate(locale, payload.on) })}</time>
            {" · "}{t("Due {date}", { date: displayDate(locale, payload.due) })}</p>
        </li>
      ))}
    </ol>
    {items.length > limit && <Button onClick={() => setLimit(limit + 20)}>{t("Show more checks")}</Button>}
  </>;
}

function CheckRow({ record, today, paused, busy, onAction, onEdit }) {
  const language = useLanguage();
  const { t } = language;
  const { payload } = record;
  const { type, enabled, snoozedUntil } = payload;
  const Icon = icons[type];
  const date = dueOn(record);
  const title = checkTitle(t, payload);
  const [pending, setPending] = useState("");
  const prompt = useRef(null);
  useEffect(() => { if (pending) prompt.current?.focus(); }, [pending]);

  function choose(action) {
    if (date > today) setPending(action);
    else onAction(action);
  }
  return (
    <section className="care-check" aria-label={title}>
      <div className="care-line">
        <strong><Icon size={18} aria-hidden="true" />{title}</strong>
        <Button onClick={onEdit} disabled={busy}>{t("Edit")}</Button>
      </div>
      <p>{payload.label && t(labels[type]) + " · "}{frequency(t, payload)} ·{" "}
        {!enabled ? t("Off") : <>
          {snoozedUntil && t("Snoozed") + " · "}
          <time dateTime={date} className={!paused && date <= today ? "care-due" : ""}>
            {paused ? displayDate(language.locale, date) : dueLabel(language, date, today)}
          </time>
        </>}
      </p>
      {enabled && !paused && (pending ? <>
        <p ref={prompt} tabIndex={-1}>{t(pending === "complete" ? "Complete this check early?" : "Skip this upcoming check?")}</p>
        <div className="garden-actions">
          <Button disabled={busy} onClick={() => setPending("")}>{t("Cancel")}</Button>
          <Button disabled={busy} variant="primary" onClick={() => onAction(pending)}>{t("Confirm")}</Button>
        </div>
      </> : <div className="garden-actions">
        <Button disabled={busy} onClick={() => choose("complete")}><Check size={16} aria-hidden="true" />{t("Complete")}</Button>
        <Button disabled={busy} onClick={() => onAction("snooze")}><Clock size={16} aria-hidden="true" />{t("Snooze 1 day")}</Button>
        <Button disabled={busy} onClick={() => choose("skip")}>{t("Skip")}</Button>
        {snoozedUntil && <Button disabled={busy} onClick={() => onAction("unsnooze")}>{t("Undo snooze")}</Button>}
      </div>)}
    </section>
  );
}

export default function CareDialog({ owner, today, garden, onDismiss }) {
  const { t } = useLanguage();
  const [view, setView] = useState({ name: "list" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const heading = useRef(null);
  const feedback = useRef(null);
  const { plant, settings, checks } = owner;
  const { paused, season, growth } = settings.payload;
  const { name, record } = view;
  const stale = view.owner && (view.owner.plant.revision !== plant.revision
    || view.owner.settings.revision !== settings.revision
    || (record?.revision && record.revision !== checks.find(row => row.id === record.id)?.revision));
  const title = {
    list: "Care checks", history: "Care history", settings: "Growing conditions",
    edit: record?.revision ? "Edit check" : "Add check",
  }[name];

  useEffect(() => { heading.current?.focus(); }, [name]);
  useEffect(() => { feedback.current?.focus(); }, [message, error]);

  function show(next, initial) {
    setView({ name: next, record: initial, owner });
    setError("");
    setMessage("");
  }

  async function run(action, target, values) {
    if (busy || garden.unavailable || (name !== "list" && stale)) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const batch = careChange(owner, { action, record: target, values }, localDay());
      await garden.saveCare(batch);
      if (name !== "list") show("list");
      setMessage(messages[action]);
    } catch (reason) {
      if (reason.name === "VersionError") {
        await garden.refresh();
        setError("Care changed in another tab. Review the latest checks before trying again.");
      } else {
        setError("Could not save care. Check the date, interval and browser storage.");
      }
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || garden.unavailable || plant.payload.archived;
  const form = { owner: view.owner, record, busy: disabled, stale: Boolean(stale),
    cancel: () => show("list"), submit: values => run(name, record, values) };
  return (
    <Modal className="garden-dialog care-dialog" label={t(title)} onDismiss={() => { if (!busy) onDismiss(); }}>
      <p className="eyebrow">{plantTitle(t, plant)}{plant.payload.location && " · " + plant.payload.location}</p>
      <h2 ref={heading} tabIndex={-1}>{t(title)}</h2>
      <div aria-busy={busy}>
        {garden.unavailable && <p role="alert">{t("Garden storage is unavailable. Check your browser settings or close older Floraseek tabs.")}</p>}
        {plant.payload.archived && <p role="alert">{t("This plant is archived. Restore it to manage care.")}</p>}
        {message && <p role="status" ref={feedback} tabIndex={-1}>{t(message)}</p>}
        {error && <p role="alert" ref={feedback} tabIndex={-1}>{t(error)}</p>}
        {name === "edit" && <ScheduleForm {...form} />}
        {name === "settings" && <ConditionsForm {...form} />}
        {name === "history" && <>
          <Button className="garden-return" onClick={() => show("list")}>{t("Back to checks")}</Button>
          <History owner={owner} history={garden.history} />
        </>}
        {name === "list" && <>
          <p>{t(paused ? "Care is paused. Dates and history are kept."
            : "Check the plant before acting. Completing a check records it and moves to the next date.")}</p>
          <div className="garden-actions care-tools">
            <Button variant="primary" disabled={disabled} onClick={() => show("edit", scheduleDraft(plant.id, today))}>
              <Plus size={16} aria-hidden="true" />{t("Add check")}
            </Button>
            <Button disabled={busy} onClick={() => show("history")}>{t("Care history")}</Button>
          </div>
          {checks.map(row => <CheckRow key={row.id + ":" + row.revision + ":" + paused} record={row} busy={disabled} today={today} paused={paused}
            onEdit={() => show("edit", row)} onAction={action => run(action, row)} />)}
          <div className="garden-actions care-tools">
            <Button disabled={disabled} onClick={() => show("settings")}>{t("Growing conditions")}</Button>
            <Button disabled={disabled} onClick={() => run("settings", null, { paused: !paused })}>
              {t(paused ? "Resume care" : "Pause care")}
            </Button>
          </div>
          {(season || growth) && <p>{[season, growth].filter(Boolean).map(key => t(labels[key])).join(" · ")}</p>}
        </>}
      </div>
    </Modal>
  );
}
