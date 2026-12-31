// Use a monotonic timer. Never catch up a background, suspended or idle tab.
export function startActivity(read, post) {
  let last = performance.now();
  let interaction = last;
  const active = () => document.visibilityState === "visible" && document.hasFocus();
  const mark = () => {
    const now = performance.now();
    if (now - interaction > (read()?.state.settings.inactivityTimeoutMs ?? 0)) last = now;
    interaction = now;
  };
  const reset = () => { last = interaction = performance.now(); };
  function tick() {
    const now = performance.now();
    const elapsed = Math.floor(now - last);
    last = now;
    const wallet = read();
    if (!wallet || wallet.pending !== null || !active() || elapsed <= 0 || elapsed > 10000
      || now - interaction > wallet.state.settings.inactivityTimeoutMs || wallet.ledger?.enabled === false) return;
    post({
      type: "activity", ms: Math.min(5000, elapsed), original: wallet.raw,
      sequence: wallet.ledger ? wallet.ledger.sequence + 1 : 0,
    });
  }

  const events = ["click", "keydown", "mousemove", "pointerdown", "scroll", "touchstart"];
  for (const event of events) window.addEventListener(event, mark, { passive: true });
  for (const event of ["focus", "blur", "pageshow"]) window.addEventListener(event, reset);
  document.addEventListener("visibilitychange", reset);
  const id = window.setInterval(tick, 5000);
  return () => {
    window.clearInterval(id);
    for (const event of events) window.removeEventListener(event, mark);
    for (const event of ["focus", "blur", "pageshow"]) window.removeEventListener(event, reset);
    document.removeEventListener("visibilitychange", reset);
  };
}
