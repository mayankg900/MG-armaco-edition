import { effective } from "../presets/model.js";
import { sourceRate } from "./rate.js";
async function rate(tab, value) {
  try {
    return (
      await chrome.scripting.executeScript({
        target: { tabId: tab },
        func: sourceRate,
        args: [value],
      })
    )[0]?.result;
  } catch {
    return false;
  }
}
const hostUrl = chrome.runtime.getURL("offscreen/index.html");
const exists = async () =>
  (
    await chrome.runtime.getContexts({
      contextTypes: ["OFFSCREEN_DOCUMENT"],
      documentUrls: [hostUrl],
    })
  ).length > 0;
async function host(cmd, args = {}) {
  const result = await chrome.runtime.sendMessage({
    ...args,
    target: "host",
    cmd,
  });
  if (result?.error) throw Error(result.error);
  return result.data;
}
async function badge(s) {
  await chrome.action.setBadgeBackgroundColor({
    color: s.recording ? "#b82648" : "#146e64",
  });
  await chrome.action.setBadgeText({
    text: s.active ? (s.recording ? "REC" : s.bypass ? "DRY" : "FX") : "",
  });
}
async function handle(m) {
  const open = await exists();
  const s = open ? await host("status") : { active: false };
  if (m.cmd === "status") return s;
  if (m.cmd === "refresh") {
    await badge(s);
    return s;
  }
  if (m.cmd === "meters") return s.active ? host("meters") : null;
  if (m.cmd === "start") {
    if (s.active) throw Error("Stop the current session first.");
    if ((await chrome.storage.local.get("disabled")).disabled)
      throw Error("Enable FX in the studio first.");
    const [tab] = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    if (!/^https?:\/\//.test(tab?.url || "") || tab.id !== m.tab)
      throw Error("Open the toolbar on an HTTP or HTTPS media tab.");
    const id = await chrome.tabCapture.getMediaStreamId({
      targetTabId: tab.id,
    });
    if (!open)
      await chrome.offscreen.createDocument({
        url: hostUrl,
        reasons: ["USER_MEDIA", "BLOBS"],
        justification:
          "Play locally processed tab audio and export only explicit recordings.",
      });
    try {
      const started = await host("start", {
        tab: tab.id,
        id,
        site: new URL(tab.url).hostname,
        params: m.params,
      });
      await chrome.storage.session.set({ sourceTab: tab.id });
      if (
        effective(started.params).speed !== 1 &&
        !(await rate(tab.id, effective(started.params).speed))
      )
        started.note = "Speed unavailable for this player.";
      await badge(started);
      return started;
    } catch (e) {
      if (!open) await chrome.offscreen.closeDocument();
      throw e;
    }
  }
  if (m.cmd === "capture-ended") {
    if (!s.active) {
      const { sourceTab } = await chrome.storage.session.get("sourceTab");
      if (sourceTab === m.tab) {
        await rate(sourceTab, 1);
        await chrome.storage.session.remove("sourceTab");
      }
      await badge(s);
      return s;
    }
    if (m.tab !== s.tab) return s;
    const tabs = await chrome.tabCapture.getCapturedTabs();
    if (
      tabs.some(
        (t) => t.tabId === s.tab && ["active", "pending"].includes(t.status),
      )
    )
      return s;
    m = { ...m, cmd: "ended" };
  }
  if (m.cmd === "ended" && m.tab !== s.tab) return s;
  if (["ended", "stop"].includes(m.cmd)) {
    if (s.active) await rate(s.tab, 1);
    if (open) {
      const stopped = await host("stop");
      if (!stopped.exportUrl) await chrome.offscreen.closeDocument();
    }
    await chrome.storage.session.remove("sourceTab");
    await badge({});
    return { active: false };
  }
  if (!open && m.cmd === "bypass") return s;
  if (!open) throw Error("Start FX first.");
  const result = await host(m.cmd, m);
  if (result.active && ["apply", "bypass"].includes(m.cmd)) {
    const next = result.bypass ? 1 : effective(result.params).speed;
    if (
      (next !== (s.bypass ? 1 : effective(s.params).speed) ||
        m.cmd === "bypass") &&
      !(await rate(s.tab, next))
    )
      result.note = "Speed unavailable for this player.";
  }
  if (m.cmd === "discard" && !result.active)
    await chrome.offscreen.closeDocument();
  await badge(result);
  return result;
}
let queue = Promise.resolve();
function run(m) {
  const p = queue.then(() => handle(m));
  queue = p.catch(() => {});
  return p;
}
chrome.runtime.onMessage.addListener((m, s, reply) => {
  if (m.target !== "worker" || s.id !== chrome.runtime.id) return;
  run(m).then(
    (data) => reply({ data }),
    (e) => reply({ error: e.message }),
  );
  return true;
});
chrome.tabs.onRemoved.addListener((tab) => run({ cmd: "ended", tab }));
chrome.tabs.onUpdated.addListener((tab, change) => {
  if (change.status === "loading") run({ cmd: "ended", tab });
});
chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "toggle-bypass") run({ cmd: "bypass" });
});
// Chrome can terminate capture independently of the document's track events.
chrome.tabCapture.onStatusChanged.addListener(({ tabId, status }) => {
  if (status === "stopped" || status === "error")
    run({ cmd: "capture-ended", tab: tabId });
});
