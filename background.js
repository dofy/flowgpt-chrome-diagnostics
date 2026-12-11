import { failurePriority } from "./classification.js";
import { WINDOW_MS, RECORDING_ORIGINS, captureProgress, failureFrom, isRecording, rayId, requestUrl, sessionKey } from "./diagnostics.js";
import { captureRequestBody, captureRequestHeaders } from "./replay.js";

const networkFilter = { urls: RECORDING_ORIGINS };
const alarmPrefix = "recording-deadline:";
const badgeAccent = "#4f40b7";
const panelVersion = "progress-9:" + chrome.runtime.getManifest().version;
const updates = new Map();
const pendingRequests = new Map();
const recordingTabs = new Map();
const recordingTabsReady = chrome.storage.session.get(null).then((items) => {
  for (const [key, session] of Object.entries(items)) {
    if (/^diagnostics:\d+$/.test(key) && isRecording(session)) {
      recordingTabs.set(session.tabId, { startedAt: session.startedAt, endsAt: session.endsAt });
    }
  }
}).catch(() => {});

function clearPendingForTab(tabId) {
  for (const [requestId, request] of pendingRequests) {
    if (request.tabId === tabId) pendingRequests.delete(requestId);
  }
}

function update(tabId, task) {
  // Keep writes to the same tab ordered without blocking other tabs.
  const result = (updates.get(tabId) ?? Promise.resolve()).then(task);
  const settled = result.catch(() => {});
  updates.set(tabId, settled);
  void settled.then(() => {
    if (updates.get(tabId) === settled) updates.delete(tabId);
  });
  return result;
}

async function readSession(tabId) {
  const key = sessionKey(tabId);
  return (await chrome.storage.session.get(key))[key];
}

function save(session) {
  return chrome.storage.session.set({ [sessionKey(session.tabId)]: session });
}

async function clearSession(tabId) {
  recordingTabs.delete(tabId);
  clearPendingForTab(tabId);
  await chrome.storage.session.remove(sessionKey(tabId));
  await chrome.alarms.clear(alarmPrefix + tabId);
}

async function startRecording(tabId, requireActive = true) {
  const tab = await chrome.tabs.get(tabId);
  if ((requireActive && !tab.active) || !requestUrl(tab.url)) throw new Error("Open FlowGPT or Emochi in this tab first.");
  if (!await chrome.permissions.contains({ origins: RECORDING_ORIGINS })) {
    throw new Error("Open the extension and grant website access before recording again.");
  }
  const previous = await readSession(tabId);
  const startedAt = Date.now();
  const next = {
    id: crypto.randomUUID(), tabId, startedAt, endsAt: startedAt + WINDOW_MS,
    failures: [], stopped: false, limitReached: false, dockSide: previous?.dockSide === "left" ? "left" : "right",
  };
  await save(next);
  clearPendingForTab(tabId);
  recordingTabs.set(tabId, { startedAt: next.startedAt, endsAt: next.endsAt });
  await chrome.alarms.create(alarmPrefix + tabId, { when: next.endsAt });
  await publishProgress(tabId, next);
}

function withFailure(session, failure) {
  const failures = [failure, ...session.failures.filter((item) => item.id !== failure.id)];
  failures.sort((a, b) => b.priority - a.priority || b.at - a.at);
  return { ...session, failures };
}

async function identifyBlockPage(tabId, pageUrl, session) {
  const url = requestUrl(pageUrl);
  const candidates = session.failures.filter((item) => item.type === "main_frame"
    && item.status === 403 && !item.challenge && !item.blockPage && item.ray && requestUrl(item.url)?.href === url?.href);
  if (!candidates.length) return session;
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => {
      const footer = document.querySelector(".cf-error-footer, #cf-error-footer");
      const heading = document.querySelector("#cf-error-details h1, .cf-error-overview h1, h1");
      if (!footer || !/^(?:sorry,\s*)?you have been blocked[.!]?$/i.test(heading?.textContent.trim())) return null;
      const ray = footer.textContent.match(/Cloudflare Ray ID\s*:\s*([a-f0-9]{16}(?:-[a-z]{3})?)/i)?.[1];
      return { url: location.href, ray };
    },
  }).catch(() => []);
  const page = results[0]?.result;
  if (!page || requestUrl(page.url)?.href !== url.href) return session;
  const ray = rayId(page.ray).slice(0, 16);
  const failure = candidates.find((item) => item.ray.slice(0, 16) === ray);
  if (!failure) return session;
  const confirmed = { ...failure, blockPage: true };
  const next = withFailure(session, { ...confirmed, priority: failurePriority(confirmed) });
  await save(next);
  return next;
}

async function publishProgress(tabId, session) {
  const current = captureProgress(session);
  const badge = {
    recording: ["REC", badgeAccent],
    detected: ["ERR", "#9b411c"],
    ready: ["RPT", badgeAccent],
  }[current.phase];
  const panel = session
    ? { current, finished: captureProgress(session, session.endsAt), dockSide: session.dockSide }
    : null;
  const message = { type: "capture-progress", panel };
  const deliver = async () => {
    let response;
    try {
      response = await chrome.tabs.sendMessage(tabId, message, { frameId: 0 });
    } catch {}
    if (response?.panelVersion === panelVersion) return;
    const tab = await chrome.tabs.get(tabId).catch(() => null);
    if (!requestUrl(tab?.url)) return;
    await chrome.scripting.executeScript({ target: { tabId }, files: ["progress-panel.js"] });
    await chrome.tabs.sendMessage(tabId, message, { frameId: 0 });
  };
  await Promise.allSettled([
    chrome.action.setBadgeText({ tabId, text: badge?.[0] ?? "" }),
    chrome.action.setBadgeBackgroundColor({ tabId, color: badge?.[1] ?? badgeAccent }),
    chrome.action.setTitle({ tabId, title: "FlowGPT Diagnostics · " + current.label }),
    deliver(),
  ]);
}

function duringRecording(details, task) {
  const { tabId } = details;
  if (tabId < 0) return;
  const receivedAt = Date.now();
  void recordingTabsReady.then(() => {
    const active = recordingTabs.get(tabId);
    if (!active || receivedAt < active.startedAt) return;
    if (receivedAt >= active.endsAt) {
      recordingTabs.delete(tabId);
      clearPendingForTab(tabId);
      return;
    }
    return update(tabId, async () => {
      const current = recordingTabs.get(tabId);
      if (!current || receivedAt < current.startedAt || receivedAt >= current.endsAt) return;
      await task();
    });
  }).catch((error) => console.warn("FlowGPT diagnostics could not process a network event", error.name));
}

function record(details, terminal = false) {
  duringRecording(details, async () => {
    try {
      const failure = failureFrom(details);
      if (!failure) return;
      const session = await readSession(details.tabId);
      if (!isRecording(session, details.timeStamp) || details.timeStamp < session.startedAt) return;
      const request = pendingRequests.get(details.requestId);
      const complete = {
        ...failure,
        requestHeaders: request?.headers ?? [],
        headerCapture: request?.headerCapture ?? "unavailable",
        requestBody: request?.body ?? { status: ["GET", "HEAD"].includes(failure.method) ? "none" : "unavailable" },
      };
      const previous = session.failures.find((item) => item.id === failure.id);
      const observed = previous?.status && !failure.status && previous.url === failure.url
        ? { ...previous, error: failure.error } : { ...complete, receivedAt: Date.now() };
      const next = withFailure(session, { ...observed, priority: failurePriority(observed) });
      try {
        await save(next);
      } catch (error) {
        if (!/quota/i.test(error.message)) throw error;
        // Preserve the last stored snapshot and report that recording ended at the storage limit.
        const limited = { ...session, stopped: true, limitReached: true };
        await save(limited);
        recordingTabs.delete(details.tabId);
        clearPendingForTab(details.tabId);
        await chrome.alarms.clear(alarmPrefix + details.tabId);
        await publishProgress(details.tabId, limited);
        return;
      }
      if (next.failures.length !== session.failures.length) await publishProgress(details.tabId, next);
    } finally {
      if (terminal) pendingRequests.delete(details.requestId);
    }
  });
}

chrome.webRequest.onBeforeRequest.addListener((details) => {
  duringRecording(details, async () => {
    const previous = pendingRequests.get(details.requestId) ?? {};
    pendingRequests.set(details.requestId, {
      ...previous, tabId: details.tabId, body: captureRequestBody(details.requestBody, details.method),
    });
  });
}, networkFilter, ["requestBody"]);

chrome.webRequest.onSendHeaders.addListener((details) => {
  duringRecording(details, async () => {
    const previous = pendingRequests.get(details.requestId) ?? {};
    const captured = captureRequestHeaders(details.requestHeaders);
    pendingRequests.set(details.requestId, {
      ...previous, tabId: details.tabId, headers: captured.headers, headerCapture: captured.status,
    });
  });
}, networkFilter, ["requestHeaders", "extraHeaders"]);

chrome.webRequest.onHeadersReceived.addListener((details) => record(details), networkFilter, ["responseHeaders"]);
chrome.webRequest.onErrorOccurred.addListener((details) => record(details, true), networkFilter);
chrome.webRequest.onCompleted.addListener((details) => {
  duringRecording(details, async () => { pendingRequests.delete(details.requestId); });
}, networkFilter);

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (change.url && !requestUrl(change.url)) {
    void update(tabId, async () => {
      const session = await readSession(tabId);
      if (!isRecording(session)) return;
      await save({ ...session, stopped: true, stoppedAt: Date.now() });
      recordingTabs.delete(tabId);
      clearPendingForTab(tabId);
      await chrome.alarms.clear(alarmPrefix + tabId);
    }).catch(() => {});
    return;
  }
  if (change.status !== "complete" || !requestUrl(tab.url)) return;
  void update(tabId, async () => {
    const session = await readSession(tabId);
    if (!session) return;
    const current = await identifyBlockPage(tabId, tab.url, session);
    await publishProgress(tabId, current);
  }).catch(() => {});
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void update(tabId, () => clearSession(tabId)).catch(() => {});
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (!alarm.name.startsWith(alarmPrefix)) return;
  const tabId = Number(alarm.name.slice(alarmPrefix.length));
  if (!Number.isInteger(tabId) || tabId < 0) return;
  void update(tabId, async () => {
    const session = await readSession(tabId);
    if (session && !isRecording(session)) {
      recordingTabs.delete(tabId);
      clearPendingForTab(tabId);
      await publishProgress(tabId, session);
    }
  }).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.action === "restart-progress" && sender.tab && sender.frameId === 0) {
    if (!requestUrl(sender.url)) {
      respond({ error: "Return to FlowGPT or Emochi in this tab before recording again." });
      return false;
    }
    const tabId = sender.tab.id;
    update(tabId, async () => {
      const session = await readSession(tabId);
      if (!session || isRecording(session)) throw new Error("This recording has not finished.");
      await startRecording(tabId, false);
    }).then(() => respond({ ok: true }), (error) => respond({ error: error.message }));
    return true;
  }
  if (message?.action === "dock-progress" && sender.tab && sender.frameId === 0 && requestUrl(sender.url)
    && (message.side === "left" || message.side === "right")) {
    const tabId = sender.tab.id;
    update(tabId, async () => {
      const session = await readSession(tabId);
      if (!session) return;
      const next = { ...session, dockSide: message.side };
      await save(next);
      await publishProgress(tabId, next);
    }).then(() => respond({ ok: true }), () => respond({ ok: false }));
    return true;
  }
  if (sender.url !== chrome.runtime.getURL("popup.html")) return false;
  if (!["start", "stop", "clear"].includes(message?.action)) return false;
  const { tabId } = message;
  if (!Number.isInteger(tabId) || tabId < 0) return false;
  update(tabId, async () => {
    if (message.action === "clear") {
      await clearSession(tabId);
      await publishProgress(tabId, null);
      return;
    }
    if (message.action === "stop") {
      const session = await readSession(tabId);
      if (session && !session.stopped) {
        const stopped = { ...session, stopped: true, stoppedAt: Date.now() };
        await save(stopped);
        recordingTabs.delete(tabId);
        clearPendingForTab(tabId);
        await chrome.alarms.clear(alarmPrefix + tabId);
        await publishProgress(tabId, stopped);
      }
      return;
    }
    await startRecording(tabId);
  }).then(() => respond({ ok: true }), (error) => respond({ error: error.message }));
  return true;
});
