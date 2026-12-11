(() => {
  const panelVersion = "progress-9:" + chrome.runtime.getManifest().version;
  if (globalThis.flowgptDiagnosticsPanelLoaded === panelVersion) return;
  globalThis.flowgptDiagnosticsPanelLoaded = panelVersion;
  for (const previous of document.querySelectorAll("flowgpt-diagnostics-progress")) {
    previous.style.setProperty("display", "none", "important");
    previous.setAttribute("aria-hidden", "true");
  }

  const host = document.createElement("flowgpt-diagnostics-progress");
  host.hidden = true;
  host.dataset.side = "right";
  const shadow = host.attachShadow({ mode: "open" });
  const styles = new CSSStyleSheet();
  styles.replaceSync([
    ":host { all: initial; display: block; position: fixed; right: 14px; bottom: 14px; width: min(305px, calc(100vw - 28px)); height: 0;",
    "  --ink: #282147; --muted: #585171; --paper: #f7f6fc; --line: #d6d0eb;",
    "  --accent: #4f40b7; --accent-soft: #ede9fa; --focus: #6b53c9; --warning: #9b411c;",
    "  z-index: 2147483647; color: var(--ink); pointer-events: none; color-scheme: light; will-change: transform; }",
    ":host([data-side=left]) { left: 14px; right: auto; }",
    ":host([hidden]), [hidden] { display: none !important; }",
    ".orb { position: absolute; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; width: 54px; height: 54px;",
    "  padding: 0; border: 2px solid #fff; border-radius: 50%; background: var(--accent); color: #fff;",
    "  box-shadow: 0 4px 16px #29214955; pointer-events: auto; touch-action: none;",
    "  opacity: 1; visibility: visible; transform: scale(1); transform-origin: bottom right; will-change: opacity, transform;",
    "  transition: opacity 160ms cubic-bezier(.2,.8,.2,1), transform 160ms cubic-bezier(.2,.8,.2,1), visibility 0s; }",
    ":host([data-side=left]) .orb { left: 0; right: auto; transform-origin: bottom left; }",
    ":host([data-expanded=true]) .orb { opacity: 0; visibility: hidden; transform: scale(.9); pointer-events: none;",
    "  transition: opacity 160ms cubic-bezier(.2,.8,.2,1), transform 160ms cubic-bezier(.2,.8,.2,1), visibility 0s 160ms; }",
    ".orb[data-phase=detected] { background: #ae4d26; }",
    ".orb[data-phase=empty] { background: #625b78; }",
    ".orb svg { width: 30px; height: 30px; flex: none; }",
    ".orb-state { position: absolute; right: -8px; bottom: -4px; padding: 2px 4px; min-width: 25px; border-radius: 8px;",
    "  background: #fff; color: var(--accent); box-shadow: 0 1px 5px #29214944; font: 700 9px/1.1 system-ui, sans-serif; text-align: center; }",
    ".orb[data-phase=detected] .orb-state { color: var(--warning); }",
    ".orb[data-phase=empty] .orb-state { color: #625b78; }",
    ".card { position: absolute; right: 0; bottom: 0; box-sizing: border-box; width: 100%; padding: 11px 12px;",
    "  border: 1px solid var(--line); border-radius: 10px; background: var(--paper); box-shadow: 0 4px 16px #29214930;",
    "  font: 13px/1.4 system-ui, sans-serif; opacity: 0; visibility: hidden; pointer-events: none; will-change: opacity, transform;",
    "  user-select: none; touch-action: none;",
    "  transform: translateY(5px) scale(.985); transform-origin: bottom right;",
    "  transition: opacity 180ms cubic-bezier(.2,.8,.2,1), transform 180ms cubic-bezier(.2,.8,.2,1), visibility 0s 180ms; }",
    ":host([data-side=left]) .card { left: 0; right: auto; transform-origin: bottom left; }",
    ":host([data-expanded=true]) .card { opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0) scale(1);",
    "  transition: opacity 180ms cubic-bezier(.2,.8,.2,1), transform 180ms cubic-bezier(.2,.8,.2,1), visibility 0s; }",
    "@media (prefers-reduced-motion: reduce) { .orb, .card, :host([data-expanded=true]) .orb,",
    "  :host([data-expanded=true]) .card { transition: none; } }",
    ".orb, .orb *, .card, .card * { cursor: grab; }",
    ":host([data-dragging=true]) .orb, :host([data-dragging=true]) .orb *,",
    ":host([data-dragging=true]) .card, :host([data-dragging=true]) .card * { cursor: grabbing; }",
    ".card .restart, .card .restart *, .card .collapse, .card .collapse * { cursor: pointer; }",
    ".top, .phase { display: flex; align-items: center; gap: 7px; }",
    ".top { justify-content: space-between; color: var(--muted); margin-bottom: 4px; }",
    ".title { display: flex; align-items: baseline; gap: 4px; min-width: 0; flex: 1; line-height: 1.2; user-select: none; }",
    ".title-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 700; }",
    ".version { flex: none; color: var(--muted); font-size: 10px; }",
    ".top-actions { display: flex; align-items: center; gap: 6px; flex: none; }",
    ".phase { color: var(--accent); font-weight: 700; }",
    ".phase[data-phase=detected] { color: var(--warning); }",
    ".phase::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: 0 0 7px; }",
    ".time { margin-left: auto; color: var(--muted); font-weight: 500; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }",
    "p { margin: 4px 0 0; }",
    ".card button { min-height: 25px; padding: 2px 6px; background: var(--accent-soft); color: var(--accent);",
    "  border: 1px solid var(--line); border-radius: 5px; font: inherit; }",
    ".restart { display: flex; align-items: center; justify-content: center; width: 25px; padding: 2px; }",
    ".restart svg { width: 16px; height: 16px; }",
    ".collapse { display: flex; align-items: center; justify-content: center; width: 25px; padding: 2px; }",
    ".collapse svg { width: 16px; height: 16px; }",
    "button:hover { filter: brightness(1.08); } button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }",
    "button:disabled { opacity: .6; }",
  ].join("\n"));
  shadow.adoptedStyleSheets = [styles];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const orb = element("button", "orb");
  orb.type = "button";
  const logo = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  logo.setAttribute("viewBox", "0 0 32 32");
  logo.setAttribute("aria-hidden", "true");
  const logoPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  logoPath.setAttribute("d", "M8 8h16M8 16h12M8 16v9");
  logoPath.setAttribute("fill", "none");
  logoPath.setAttribute("stroke", "currentColor");
  logoPath.setAttribute("stroke-width", "4");
  logoPath.setAttribute("stroke-linecap", "round");
  logo.append(logoPath);
  const orbState = element("span", "orb-state");
  orbState.setAttribute("aria-hidden", "true");
  orb.append(logo, orbState);
  const card = element("aside", "card");
  card.inert = true;
  card.setAttribute("aria-hidden", "true");
  card.setAttribute("aria-label", "Connection Diagnostics progress");
  const top = element("div", "top");
  const title = element("div", "title");
  title.append(element("span", "title-name", "Connection Diagnostics"), element("span", "version", "v" + chrome.runtime.getManifest().version));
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
  const collapse = element("button", "collapse");
  collapse.type = "button";
  collapse.title = "Collapse";
  collapse.setAttribute("aria-label", "Collapse diagnostics progress");
  const collapseIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  collapseIcon.setAttribute("viewBox", "0 0 24 24");
  collapseIcon.setAttribute("fill", "none");
  collapseIcon.setAttribute("stroke", "currentColor");
  collapseIcon.setAttribute("stroke-width", "2");
  collapseIcon.setAttribute("stroke-linecap", "round");
  collapseIcon.setAttribute("stroke-linejoin", "round");
  collapseIcon.setAttribute("aria-hidden", "true");
  const collapseChevron = document.createElementNS("http://www.w3.org/2000/svg", "path");
  collapseChevron.setAttribute("d", "m5 9 7 7 7-7");
  collapseIcon.append(collapseChevron);
  collapse.append(collapseIcon);
  actions.append(restart, collapse);
  top.append(title, actions);
  const phase = element("div", "phase");
  const label = element("span");
  label.setAttribute("role", "status");
  const time = element("span", "time");
  time.setAttribute("aria-hidden", "true");
  phase.append(label, time);
  const detail = element("p");
  card.append(top, phase, detail);
  shadow.append(orb, card);

  let panel;
  let suspended = false;
  let expanded = false;
  let resumeTimer;
  let collapseTimer;
  let pointerInside = false;
  let pointerPosition;
  let hoverFrame;
  let ticker;
  let restarting = false;
  let feedback = "";
  let drag;
  let dragFrame;
  let dockAnimation;
  let suppressClickUntil = 0;
  const dragShield = document.createElement("flowgpt-diagnostics-drag-shield");
  dragShield.setAttribute("aria-hidden", "true");
  dragShield.style.cssText = "all: initial !important; display: block !important; position: fixed !important; inset: 0 !important; z-index: 2147483646 !important; background: transparent !important; cursor: grabbing !important; pointer-events: auto !important;";

  function animateDock(fromRect, surface, velocity = { x: 0, y: 0 }) {
    const toRect = surface.getBoundingClientRect();
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    if (Math.hypot(dx, dy) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Sample a damped spring once, then let Chrome animate the transforms on its compositor.
    const frames = [{ transform: `translate(${dx}px, ${dy}px)` }];
    let x = dx;
    let y = dy;
    let vx = velocity.x;
    let vy = velocity.y;
    const directionX = Math.sign(dx);
    const directionY = Math.sign(dy);
    let impactsX = 0;
    let impactsY = 0;
    const step = 1 / 60;
    for (let i = 1; i <= 42; i++) {
      vx += (-440 * x - 26 * vx) * step;
      vy += (-440 * y - 26 * vy) * step;
      x += vx * step;
      y += vy * step;
      if (directionX && x * directionX < 0) {
        x = 0;
        vx = directionX * (impactsX ? Math.abs(vx) * .25 : Math.max(Math.abs(vx) * .55, 750));
        impactsX++;
      }
      if (directionY && y * directionY < 0) {
        y = 0;
        vy = directionY * (impactsY ? Math.abs(vy) * .25 : Math.max(Math.abs(vy) * .55, 750));
        impactsY++;
      }
      const settled = i >= 12 && Math.hypot(x, y) < .5 && Math.hypot(vx, vy) < 6;
      frames.push({ transform: settled ? "translate(0, 0)" : `translate(${x}px, ${y}px)` });
      if (settled) break;
    }
    frames[frames.length - 1] = { transform: "translate(0, 0)" };
    dockAnimation = host.animate(frames, { duration: (frames.length - 1) * 1000 / 60, easing: "linear" });
    dockAnimation.addEventListener("finish", () => {
      dockAnimation = undefined;
      refreshPointerInside();
    }, { once: true });
  }

  function scheduleCollapse() {
    if (!expanded || suspended || drag || pointerInside || collapseTimer) return;
    collapseTimer = setTimeout(() => {
      collapseTimer = undefined;
      if (pointerInside || !expanded || suspended) return;
      expanded = false;
      render();
    }, 15000);
  }

  function cancelCollapse() {
    clearTimeout(collapseTimer);
    collapseTimer = undefined;
  }

  function refreshPointerInside() {
    const rect = card.getBoundingClientRect();
    pointerInside = Boolean(pointerPosition && expanded && !suspended
      && pointerPosition.x >= rect.left && pointerPosition.x <= rect.right
      && pointerPosition.y >= rect.top && pointerPosition.y <= rect.bottom);
    if (pointerInside) cancelCollapse();
    else scheduleCollapse();
  }

  function setDock(side) {
    host.dataset.side = side === "left" ? "left" : "right";
  }

  function render() {
    host.hidden = !panel || suspended;
    if (!panel) return;
    if (!host.isConnected) document.documentElement.append(host);
    host.dataset.expanded = String(expanded);
    orb.inert = expanded;
    card.inert = !expanded;
    orb.setAttribute("aria-hidden", String(expanded));
    card.setAttribute("aria-hidden", String(!expanded));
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
    orb.dataset.phase = status.phase;
    orbState.textContent = { recording: "REC", detected: "ERR", ready: "RPT", empty: "OK" }[status.phase] ?? "REC";
    orb.setAttribute("aria-label", "Connection Diagnostics: " + status.label + ". Click to expand.");
    orb.title = status.label + " · Click to expand or drag to a bottom corner";
  }

  orb.addEventListener("click", (event) => {
    if (Date.now() < suppressClickUntil) return;
    pointerPosition = event.detail ? { x: event.clientX, y: event.clientY } : undefined;
    expanded = true;
    render();
    refreshPointerInside();
  });
  collapse.addEventListener("click", () => {
    cancelCollapse();
    pointerInside = false;
    expanded = false;
    render();
  });
  card.addEventListener("pointerenter", () => {
    if (!drag) {
      pointerInside = true;
      cancelCollapse();
    }
  });
  card.addEventListener("pointerleave", () => {
    if (!drag) {
      pointerInside = false;
      scheduleCollapse();
    }
  });
  card.addEventListener("transitionend", (event) => {
    if (event.propertyName === "transform" && expanded) refreshPointerInside();
  });
  document.addEventListener("pointermove", (event) => {
    pointerPosition = { x: event.clientX, y: event.clientY };
    if (expanded && !drag && !hoverFrame) hoverFrame = requestAnimationFrame(() => {
      hoverFrame = undefined;
      refreshPointerInside();
    });
  }, true);
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget && expanded && !drag) {
      pointerPosition = undefined;
      pointerInside = false;
      scheduleCollapse();
    }
  });

  function startDrag(event, surface) {
    if (!event.isPrimary || event.button !== 0 || (surface === card
      && (restart.contains(event.target) || collapse.contains(event.target)))) return;
    const grip = event.currentTarget;
    let baseX = 0;
    let baseY = 0;
    if (dockAnimation) {
      const visualRect = surface.getBoundingClientRect();
      dockAnimation.cancel();
      dockAnimation = undefined;
      const dockedRect = surface.getBoundingClientRect();
      baseX = visualRect.left - dockedRect.left;
      baseY = visualRect.top - dockedRect.top;
      host.style.transform = `translate(${baseX}px, ${baseY}px)`;
    }
    drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, surface,
      rect: surface.getBoundingClientRect(), baseX, baseY, moved: false,
      samples: [{ x: event.clientX, y: event.clientY, at: performance.now() }] };
    grip.setPointerCapture(event.pointerId);
    event.preventDefault();
    host.dataset.dragging = "true";
    document.documentElement.append(dragShield);
    pointerInside = false;
    cancelCollapse();
  }

  function moveDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    const margin = 8;
    const x = Math.max(margin - drag.rect.left, Math.min(dx, innerWidth - margin - drag.rect.right));
    const y = Math.max(margin - drag.rect.top, Math.min(dy, innerHeight - margin - drag.rect.bottom));
    const now = performance.now();
    drag.samples.push({ x: event.clientX, y: event.clientY, at: now });
    drag.samples = drag.samples.filter((sample) => now - sample.at <= 100);
    drag.pendingX = drag.baseX + x;
    drag.pendingY = drag.baseY + y;
    if (!dragFrame) dragFrame = requestAnimationFrame(() => {
      dragFrame = undefined;
      if (drag) host.style.transform = `translate(${drag.pendingX}px, ${drag.pendingY}px)`;
    });
  }

  function cancelDrag() {
    if (dragFrame) cancelAnimationFrame(dragFrame);
    dragFrame = undefined;
    drag = undefined;
    delete host.dataset.dragging;
    dragShield.remove();
    host.style.transform = "";
  }

  function endDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (dragFrame) {
      cancelAnimationFrame(dragFrame);
      dragFrame = undefined;
    }
    if (drag.moved) host.style.transform = `translate(${drag.pendingX}px, ${drag.pendingY}px)`;
    const moved = drag.moved;
    const surfaceRect = drag.surface.getBoundingClientRect();
    const side = surfaceRect.left + surfaceRect.width / 2 < innerWidth / 2 ? "left" : "right";
    const surface = drag.surface;
    const samples = drag.samples.filter((sample) => performance.now() - sample.at <= 100);
    const first = samples[0];
    const last = samples[samples.length - 1];
    const elapsed = first && last ? Math.max(16, last.at - first.at) : 0;
    const speed = (distance) => Math.max(-1400, Math.min(1400, distance / elapsed * 1000));
    const velocity = moved && elapsed && performance.now() - last.at < 50
      ? { x: speed(last.x - first.x), y: speed(last.y - first.y) }
      : { x: 0, y: 0 };
    drag = undefined;
    delete host.dataset.dragging;
    dragShield.remove();
    host.style.transform = "";
    if (moved && event.type === "pointerup") {
      suppressClickUntil = Date.now() + 100;
      setDock(side);
      void chrome.runtime.sendMessage({ action: "dock-progress", side }).catch(() => {});
    }
    pointerPosition = { x: event.clientX, y: event.clientY };
    animateDock(surfaceRect, surface, velocity);
    refreshPointerInside();
  }

  window.addEventListener("blur", () => {
    if (drag) {
      cancelDrag();
      refreshPointerInside();
    }
  });

  for (const [grip, surface] of [[orb, orb], [card, card]]) {
    grip.addEventListener("pointerdown", (event) => startDrag(event, surface));
    grip.addEventListener("pointermove", moveDrag);
    grip.addEventListener("pointerup", endDrag);
    grip.addEventListener("pointercancel", endDrag);
  }

  restart.addEventListener("click", async () => {
    if (restarting || Date.now() < suppressClickUntil) return;
    restarting = true;
    restart.disabled = true;
    feedback = "";
    try {
      const response = await chrome.runtime.sendMessage({ action: "restart-progress" });
      if (!response?.ok) throw new Error(response?.error || "Could not restart recording. Open the extension to try again.");
    } catch (error) {
      feedback = error.message || "Could not restart recording. Open the extension to try again.";
    } finally {
      restarting = false;
      render();
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== chrome.runtime.id) return false;
    if (message?.type === "capture-progress") {
      panel = message.panel;
      if (!panel && drag) cancelDrag();
      if (!drag) setDock(panel?.dockSide);
      if (!panel) {
        expanded = false;
        pointerInside = false;
        cancelCollapse();
      }
      feedback = "";
      clearInterval(ticker);
      ticker = panel?.current.active ? setInterval(render, 1000) : undefined;
      render();
      if (expanded) refreshPointerInside();
      respond({ panelVersion });
      return false;
    }
    if (message?.type === "suspend-progress") {
      clearTimeout(resumeTimer);
      if (message.hidden && drag) cancelDrag();
      suspended = message.hidden;
      render();
      if (suspended && panel) {
        cancelCollapse();
        resumeTimer = setTimeout(() => {
          suspended = false;
          render();
          refreshPointerInside();
        }, 5000);
        const fallback = setTimeout(() => respond(true), 150);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          clearTimeout(fallback);
          respond(true);
        }));
        return true;
      }
      refreshPointerInside();
      respond(true);
    }
    return false;
  });
})();
