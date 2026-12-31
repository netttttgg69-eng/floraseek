import { useEffect, useRef, useState } from "react";
import { Check, Download, Sparkles, Upload } from "lucide-react";
import { Button, LoadingStatus } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { FLOWERBUCK_THEMES, formatFlowerBucks } from "../utils/flowerBucks.js";
import { exportRewards, fromLegacy, milestones, parseRewards, replay } from "./ledger.js";
import { pendingPreview, preview } from "./wallet.js";
import Themes from "./Themes.jsx";
import "./rewards.css";

const sections = { themes: "Themes", achievements: "Achievements", activity: "Activity" };

function EarningRules({ state }) {
  const { t, locale } = useLanguage();
  const { activeRewardAmount, activeRewardIntervalMs } = state.settings;
  return <p className="reward-help">
    {t("Your first visit earns 10 once. Active browsing earns {amount} every {seconds} seconds. Idle and hidden tabs earn nothing.", {
      amount: formatFlowerBucks(activeRewardAmount, locale),
      seconds: new Intl.NumberFormat(locale).format(activeRewardIntervalMs / 1000),
    })}
  </p>;
}

function Achievements({ ledger, send, begin, busy }) {
  const { t, locale } = useLanguage();
  const [sources, setSources] = useState(null);
  const [failed, setFailed] = useState(false);
  const enabled = ledger?.enabled;
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let request = 0;
    let channel;
    function load() {
      const ticket = ++request;
      import("./eligibility.js").then(module => module.readSources()).then(result => {
        if (active && ticket === request) { setSources(result); setFailed(false); }
      }).catch(() => { if (active && ticket === request) setFailed(true); });
    }
    try {
      channel = new BroadcastChannel("floraseek-garden-changed");
      channel.onmessage = load;
    } catch { /* Also recheck on focus and at claim time. */ }
    load();
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.removeEventListener("focus", load);
      channel?.close();
    };
  }, [enabled]);

  return <div className="reward-achievements">
    <p>{t("Claim each milestone once. Existing garden records count. Watering, feeding and repeating care never earn extra points.")}</p>
    {!ledger && <Button className="reward-enable" variant="primary" onClick={begin}>{t("Review and enable")}</Button>}
    {enabled && failed && <p role="alert">{t("Could not check My Garden. Reopen this panel to retry. Your balance is safe.")}</p>}
    {enabled && !failed && !sources && <LoadingStatus>{t("Checking milestones…")}</LoadingStatus>}
    {milestones.map(rule => {
      const claimed = ledger?.events.some(event => event.key === "achievement:" + rule.id);
      const available = enabled && !failed && sources?.[rule.id] && !claimed;
      const points = formatFlowerBucks(rule.amount, locale);
      return <section key={rule.id} className="reward-rule">
        <div><strong>{t(rule.title)}</strong><p>{t(rule.description)}</p></div>
        {available ? <Button variant="primary" disabled={busy} onClick={() => send({ type: "claim", id: rule.id })}
          aria-label={t("Claim {amount} for {title}", { amount: points, title: t(rule.title) })}>
          {t("Claim +{amount}", { amount: points })}
        </Button> : <span className="reward-amount">
          {claimed && <><Check size={15} aria-hidden="true" />{t("Claimed")} </>}+{points}
        </span>}
      </section>;
    })}
    {ledger && <Button className="reward-pause" disabled={busy} onClick={() => send({ type: "enabled", value: !enabled })}>
      {t(enabled ? "Pause all earnings" : "Resume earnings")}
    </Button>}
  </div>;
}

function Activity({ wallet, begin, download, busy }) {
  const { t, locale } = useLanguage();
  const { state, ledger } = wallet;
  const input = useRef(null);
  const records = [];
  if (ledger) {
    records.push([t("Opening balance"), ledger.initial.balance], [t("Active browsing"), state.activityEarned]);
    for (const event of ledger.events) {
      const rule = milestones.find(item => event.key === "achievement:" + item.id);
      const theme = FLOWERBUCK_THEMES.find(item => item.id === event.source);
      records.push(rule ? [t(rule.title), rule.amount] : [t("Unlocked {theme}", { theme: t(theme.name) }), -theme.cost]);
    }
  }
  return <div className="reward-activity">
    <EarningRules state={state} />
    {state.dailyRewards.claimedRewardIds.includes("day-1") && <p>{t("Welcome reward already included.")}</p>}
    {ledger && <dl>
      {records.map(([label, value], index) => <div key={index}>
        <dt>{label}</dt><dd>{index > 0 && value > 0 ? "+" : ""}{new Intl.NumberFormat(locale).format(value)}</dd>
      </div>)}
    </dl>}
    <strong>{t("Reward backup")}</strong>
    <p>{t("This file keeps your balance, themes and claims separate from garden backups. Keep it private.")}</p>
    <div className="reward-actions">
      <Button disabled={busy} onClick={download}><Download size={16} aria-hidden="true" />{t("Export rewards")}</Button>
      {!ledger && <>
        <input ref={input} type="file" hidden accept=".json,application/json" onChange={event => {
          const file = event.target.files[0];
          event.target.value = "";
          if (file) begin(file);
        }} />
        <Button disabled={busy} onClick={() => input.current.click()}><Upload size={16} aria-hidden="true" />{t("Choose backup")}</Button>
      </>}
    </div>
    <p>{t("Restore in a browser profile where FlowerBucks 2.0 has not been enabled. Balances cannot be combined.")}</p>
  </div>;
}

function Review({ proposal, wallet, cancel, send, busy }) {
  const { t, locale } = useLanguage();
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const candidate = parseRewards(proposal.candidate);
  const state = replay(candidate);
  const themes = FLOWERBUCK_THEMES.filter(theme => state.unlockedThemes.includes(theme.id));
  const selected = themes.find(theme => theme.id === state.selectedTheme);
  const stale = wallet.raw !== proposal.original;
  return <div className="reward-review">
    <strong ref={heading} tabIndex={-1}>{t(proposal.imported ? "Review reward backup" : "Enable FlowerBucks 2.0?")}</strong>
    <p>{t("Balance · {amount} FlowerBucks", { amount: formatFlowerBucks(state.balance, locale) })}</p>
    <p>{t("Selected · {theme}", { theme: t(selected.name) })}</p>
    <p>{t("Unlocked · {themes}", { themes: themes.map(theme => t(theme.name)).join(" · ") })}</p>
    <p>{t("This keeps the previous data in this browser. The new balance replaces the displayed balance. Nothing is spent or awarded during import.")}</p>
    <p>{t("Milestones use local garden records. You choose what to claim and can pause earnings at any time.")}</p>
    {stale && <p role="alert">{t("Rewards changed in another tab. Cancel and review the latest balance.")}</p>}
    <div className="reward-actions">
      <Button disabled={busy} onClick={cancel}>{t("Cancel")}</Button>
      <Button disabled={busy || stale} variant="primary" onClick={() => send({ type: "activate", proposal })}>
        {t(proposal.imported ? "Restore rewards" : "Enable achievements")}
      </Button>
    </div>
  </div>;
}

export default function RewardPanel({ wallet, session, reviewing }) {
  const { t, locale } = useLanguage();
  const [tab, setTab] = useState("themes");
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const notice = useRef(null);
  const confirmation = useRef(null);
  const { ledger, state, pending } = wallet;

  useEffect(() => {
    reviewing.current = Boolean(proposal || pending !== null);
    return () => { reviewing.current = false; };
  }, [proposal, pending, reviewing]);
  useEffect(() => { if (ledger) setProposal(null); }, [ledger]);
  useEffect(() => { if (error) notice.current?.focus(); }, [error]);

  useEffect(() => {
    if (status && !busy) confirmation.current?.focus();
  }, [status, busy]);

  async function begin(file) {
    setBusy(true);
    setStatus("");
    setError("");
    try {
      // Reject large unrelated files before allocating a text copy.
      if (file && file.size > 16 * 1024 * 1024) throw new RangeError();
      if (pending !== null) setProposal(pendingPreview(wallet));
      else setProposal(preview(wallet, file ? await file.text() : undefined));
    } catch {
      setError("This reward file is invalid or unsupported. No balance was changed.");
    } finally {
      setBusy(false);
    }
  }

  async function send(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const result = await session.current.send(action);
      if (action.type === "activate") {
        setProposal(null);
        setTab("achievements");
        setStatus("FlowerBucks 2.0 is ready.");
      }
      if (action.type === "discard") { setProposal(null); setStatus("Import discarded. Your previous rewards are unchanged."); }
      if (action.type === "claim" && result.ledger) setStatus("Achievement claimed.");
    } catch (reason) {
      if (reason.name === "InsufficientFunds") setError("You need more FlowerBucks for this theme.");
      else if (reason.name === "StaleReward" || reason.name === "NotEligible") setError("Rewards changed. Review your balance and try again.");
      else setError("Could not save rewards. Check browser storage and try again.");
      if (action.type === "activate") setProposal(null);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    try {
      const data = exportRewards(ledger ?? fromLegacy(state));
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      link.download = "floraseek-flowerbucks.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError("Could not export rewards. Try again.");
    }
  }

  return <div className="reward-content" aria-busy={busy}>
    <div className="flowerbuck-panel-heading">
      <Sparkles size={19} aria-hidden="true" />
      <div><strong>{t("Theme Garden")}</strong>
        <span>{t("Balance · {amount} FlowerBucks", { amount: formatFlowerBucks(state.balance, locale) })}</span>
      </div>
    </div>
    {ledger && !ledger.enabled && <p className="reward-paused">{t("Earnings paused. Your balance and themes are still available.")}</p>}
    {error && <p tabIndex={-1} ref={notice} role="alert">{t(error)}</p>}
    <p ref={confirmation} tabIndex={-1} role="status">{status && t(status)}</p>
    {proposal && !ledger ? <Review {...{ proposal, wallet, busy, send }} cancel={() => { setProposal(null); setError(""); }} />
      : pending !== null ? <div className="reward-review">
        <strong>{t("An import was interrupted.")}</strong>
        <p>{t("Your previous rewards are safe. Retry the import or discard the unfinished copy.")}</p>
        <div className="reward-actions">
          <Button disabled={busy} onClick={() => send({ type: "discard", pending })}>{t("Discard import")}</Button>
          <Button disabled={busy} variant="primary" onClick={() => begin()}>{t("Review again")}</Button>
        </div>
      </div> : <>
        <div role="group" className="reward-nav" aria-label={t("FlowerBucks sections")}>
          {Object.entries(sections).map(([key, label]) => <button type="button" key={key} data-section={key}
            disabled={busy} aria-pressed={tab === key} onClick={() => { setTab(key); setError(""); setStatus(""); }}>
            {t(label)}
          </button>)}
        </div>
        {tab === "themes" && <>
          <Themes {...{ state, busy, send }} />
          <EarningRules state={state} />
        </>}
        {tab === "achievements" && <Achievements {...{ ledger, busy, send }} begin={() => begin()} />}
        {tab === "activity" && <Activity {...{ wallet, begin, download, busy }} />}
      </>}
  </div>;
}
