(() => {
  const panelVersion = "restart-1";
  if (globalThis.flowgptDiagnosticsPanelLoaded === panelVersion) return;
  globalThis.flowgptDiagnosticsPanelLoaded = panelVersion;
  for (const previous of document.querySelectorAll("flowgpt-diagnostics-progress")) {
    previous.style.setProperty("display", "none", "important");
    previous.setAttribute("aria-hidden", "true");
  }

  const host = document.createElement("flowgpt-diagnostics-progress");
  host.hidden = true;
  const shadow = host.attachShadow({ mode: "open" });
  const styles = new CSSStyleSheet();
  styles.replaceSync([
    ":host { all: initial; display: block; position: fixed; right: 14px; bottom: 14px; width: min(305px, calc(100vw - 28px));",
    "  --ink: #282147; --muted: #585171; --paper: #f7f6fc; --line: #d6d0eb;",
    "  --accent: #4f40b7; --accent-soft: #ede9fa; --focus: #6b53c9; --warning: #9b411c;",
    "  z-index: 2147483647; color: var(--ink); pointer-events: none; color-scheme: light; }",
    ":host([hidden]), [hidden] { display: none !important; }",
    ".card { box-sizing: border-box; padding: 11px 12px; border: 1px solid var(--line); border-radius: 10px;",
    "  background: var(--paper); box-shadow: 0 4px 16px #29214930; font: 13px/1.4 system-ui, sans-serif; pointer-events: auto; }",
    ".top, .phase { display: flex; align-items: center; gap: 7px; }",
    ".top { justify-content: space-between; color: var(--muted); margin-bottom: 4px; }",
    ".top-actions { display: flex; align-items: center; gap: 6px; flex: none; }",
    ".phase { color: var(--accent); font-weight: 700; }",
    ".phase[data-phase=detected] { color: var(--warning); }",
    ".phase::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: 0 0 7px; }",
    ".time { margin-left: auto; color: var(--muted); font-weight: 500; font-variant-numeric: tabular-nums; }",
    "p { margin: 4px 0 0; }",
    "button { min-height: 25px; padding: 2px 6px; background: var(--accent-soft); color: var(--accent);",
    "  border: 1px solid var(--line); border-radius: 5px; font: inherit; cursor: pointer; }",
    ".restart { display: flex; align-items: center; justify-content: center; width: 25px; padding: 2px; }",
    ".restart svg { width: 16px; height: 16px; }",
    "button:hover { background: #e2daf7; } button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }",
    "button:disabled { opacity: .6; cursor: default; }",
  ].join("\n"));
  shadow.adoptedStyleSheets = [styles];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const card = element("aside", "card");
  card.setAttribute("aria-label", "Connection Diagnostics progress");
  const top = element("div", "top");
  const actions = element("div", "top-actions");
  const restart = element("button", "restart");
  restart.type = "button";
  restart.hidden = true;
  restart.title = "Record again";
  restart.setAttribute("aria-label", "Record again");
  const restartIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  restartIcon.setAttribute("viewBox", "0 0 24 24");
  restartIcon.setAttribute("fill", "none");
  restartIcon.setAttribute("stroke", "currentColor");
  restartIcon.setAttribute("stroke-width", "2");
  restartIcon.setAttribute("stroke-linecap", "round");
  restartIcon.setAttribute("stroke-linejoin", "round");
  const restartArrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
  restartArrow.setAttribute("d", "M3 11a9 9 0 1 1 2.3 6M3 4v7h7");
  restartIcon.append(restartArrow);
  restart.append(restartIcon);
  const hide = element("button", "", "Hide");
  hide.type = "button";
  hide.setAttribute("aria-label", "Hide diagnostics progress");
  actions.append(restart, hide);
  top.append(element("span", "", "Connection Diagnostics"), actions);
  const phase = element("div", "phase");
  const label = element("span");
  label.setAttribute("role", "status");
  const time = element("span", "time");
  time.setAttribute("aria-hidden", "true");
  phase.append(label, time);
  const detail = element("p");
  card.append(top, phase, detail);
  shadow.append(card);

  let panel;
  let suspended = false;
  let resumeTimer;
  let ticker;
  let restarting = false;
  let feedback = "";

  function render() {
    host.hidden = !panel || suspended;
    if (!panel) return;
    if (!host.isConnected) document.documentElement.append(host);
    const remaining = Math.max(0, Math.ceil((panel.current.endsAt - Date.now()) / 1000));
    const status = remaining === 0 ? panel.finished : panel.current;
    if (!status.active && ticker) {
      clearInterval(ticker);
      ticker = undefined;
    }
    phase.dataset.phase = status.phase;
    if (label.textContent !== status.label) label.textContent = status.label;
    restart.hidden = status.active;
    restart.disabled = restarting;
    time.hidden = !status.active;
    time.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0") + " left";
    detail.textContent = feedback || status.detail + (status.count ? " Open the extension for the report." : "");
  }

  restart.addEventListener("click", async () => {
    if (restarting) return;
    restarting = true;
    restart.disabled = true;
    feedback = "";
    try {
      const response = await chrome.runtime.sendMessage({ action: "restart-progress" });
      if (!response?.ok) throw new Error("Could not restart recording.");
    } catch {
      feedback = "Could not restart recording. Open the extension to try again.";
    } finally {
      restarting = false;
      render();
    }
  });

  hide.addEventListener("click", () => {
    void chrome.runtime.sendMessage({ action: "hide-progress" }).catch(() => {});
  });

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== chrome.runtime.id) return false;
    if (message?.type === "capture-progress") {
      panel = message.panel;
      feedback = "";
      clearInterval(ticker);
      ticker = panel?.current.active ? setInterval(render, 1000) : undefined;
      render();
      respond({ panelVersion });
      return false;
    }
    if (message?.type === "suspend-progress") {
      clearTimeout(resumeTimer);
      suspended = message.hidden;
      render();
      if (suspended && panel) {
        resumeTimer = setTimeout(() => {
          suspended = false;
          render();
        }, 5000);
        const fallback = setTimeout(() => respond(true), 150);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          clearTimeout(fallback);
          respond(true);
        }));
        return true;
      }
      respond(true);
    }
    return false;
  });
})();
