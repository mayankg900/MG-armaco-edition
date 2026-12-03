import { desk, exportUrl, discard } from "../audio/recorder.js";
import { valid } from "../presets/model.js";
import { build } from "../audio/graph.js";
let session;
const idle = { active: false };
function state() {
  return session
    ? {
        active: true,
        tab: session.tab,
        site: session.site,
        context: session.ctx.state,
        bypass: session.bypass,
        ...details(),
      }
    : { ...idle, exportUrl: exportUrl() };
}
function details() {
  return { params: session.params, ...session.desk?.status() };
}
async function stop() {
  const s = session;
  session = null;
  if (s) {
    try {
      await s.desk?.close();
    } finally {
      s.stream.getTracks().forEach((t) => t.stop());
      await s.ctx.close();
    }
  }
}
async function dispatch(m) {
  if (m.cmd === "discard") {
    discard();
    return state();
  }
  if (m.cmd === "status") return state();
  if (m.cmd === "stop") {
    await stop();
    return state();
  }
  if (m.cmd === "start") {
    if (session) throw Error("Stop the current session first.");
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: { chromeMediaSource: "tab", chromeMediaSourceId: m.id },
      },
      video: false,
    });
    let ctx;
    try {
      ctx = new AudioContext({ latencyHint: "interactive" });
      session = { stream, ctx, tab: m.tab, site: m.site, bypass: false };
      stream.getAudioTracks()[0].onended = () =>
        chrome.runtime.sendMessage({
          target: "worker",
          cmd: "ended",
          tab: m.tab,
        });
      session.source = ctx.createMediaStreamSource(stream);
      session.graph = await build(ctx, session.source);
      session.params = valid(m.params);
      session.graph.apply(session.params);
      session.desk = desk(session);
      void ctx.resume().catch(() => {});
      return state();
    } catch (e) {
      await stop();
      stream.getTracks().forEach((t) => t.stop());
      throw e;
    }
  }
  if (!session) throw Error("Start FX from the toolbar first.");
  if (m.cmd === "apply") session.params = valid(m.params);
  if (m.cmd === "bypass") session.bypass = !session.bypass;
  if (m.cmd === "apply" || m.cmd === "bypass")
    session.graph.apply(session.params, session.bypass);
  if (m.cmd === "meters") return session.graph.meters();
  await session.desk.command(m);
  if (m.cmd === "resume") void session.ctx.resume().catch(() => {});
  return state();
}
chrome.runtime.onMessage.addListener((m, s, reply) => {
  if (m.target !== "host" || s.id !== chrome.runtime.id) return;
  dispatch(m).then(
    (data) => reply({ data }),
    (e) => reply({ error: e.message }),
  );
  return true;
});
