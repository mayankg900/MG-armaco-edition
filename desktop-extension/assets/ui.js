import { factory, spec, valid, sections } from "../presets/model.js";
const $ = (id) => document.getElementById(id),
  studio = document.body.classList.contains("studio");
const prefs = await chrome.storage.local.get(null),
  local = (v) => chrome.storage.local.set(v);
let p = valid(prefs.params),
  chosen = prefs.chosen || "Original Studio",
  s = {},
  tab,
  site,
  bank = prefs.bank || [],
  profiles = prefs.profiles || {},
  a = null,
  timer,
  busy = false;
const note = (t) => {
  $("msg").textContent = t || "";
};
async function rpc(cmd, extra = {}) {
  const r = await chrome.runtime.sendMessage({
    target: "worker",
    cmd,
    ...extra,
  });
  if (r?.error) throw Error(r.error);
  return r.data;
}
function on(id, fn, event = "click") {
  if ($(id))
    $(id).addEventListener(event, async () => {
      try {
        await fn();
      } catch (e) {
        note(e.message);
      }
    });
}
const names = Object.keys(factory);
const groups = studio
  ? sections
  : { "Live controls": ["speed", "pitch", "reverb", "bass", "width"] };
function label(k) {
  return k.startsWith("eq")
    ? k.slice(2) + " Hz"
    : {
        frequency: "Peak frequency",
        presence: "Peak gain",
        movement: "Orbit depth",
        room: "Space",
        reverb: "Reverb send",
        echo: "Echo send",
        predelay: "Pre-delay",
      }[k] || k[0].toUpperCase() + k.slice(1);
}
for (const [name, keys] of Object.entries(groups)) {
  const sec = document.createElement("section"),
    h = document.createElement("h2");
  h.textContent = name;
  sec.append(h);
  $("rack").append(sec);
  if (studio) {
    const flag = "off" + Object.keys(sections).indexOf(name),
      toggle = document.createElement("button");
    toggle.id = flag;
    toggle.textContent = "Bypass section";
    sec.append(toggle);
    toggle.onclick = async () => {
      p[flag] = 1 - p[flag];
      try {
        await apply();
      } catch (e) {
        note(e.message);
      }
    };
  }
  for (const k of keys) {
    const row = document.createElement("label");
    row.className = "knob";
    row.append(label(k));
    const range = document.createElement("input"),
      out = document.createElement("output");
    range.id = "v-" + k;
    out.id = "o-" + k;
    Object.assign(range, {
      type: "range",
      min: spec[k][0],
      max: spec[k][1],
      step: spec[k][3],
    });
    row.append(range, out);
    sec.append(row);
    range.oninput = () => {
      p[k] = Number(range.value);
      values();
      clearTimeout(timer);
      timer = setTimeout(() => apply().catch((e) => note(e.message)), 45);
    };
  }
}
function values() {
  if (studio)
    Object.values(sections).forEach((keys, i) => {
      const b = $("off" + i);
      b.setAttribute("aria-pressed", String(!!p["off" + i]));
      b.textContent = p["off" + i] ? "Restore section" : "Bypass section";
      for (const k of keys) $("v-" + k).disabled = !!p["off" + i];
    });
  for (const [k, meta] of Object.entries(spec))
    if ($("v-" + k)) {
      $("v-" + k).value = p[k];
      $("o-" + k).textContent =
        k === "room" ? ["Room", "Hall", "Plate"][p[k]] : p[k] + meta[4];
    }
  for (const b of $("quick").children)
    b.classList.toggle("selected", b.dataset.name === chosen);
}
async function apply() {
  values();
  await local({ params: p, chosen });
  if (s.active) {
    const r = await rpc("apply", { params: p });
    if (r.note) note(r.note);
  }
  values();
}
async function choose(name, params) {
  chosen = name;
  p = valid(params);
  values();
  await apply();
  if (studio) library();
}
for (const [i, name] of names.slice(0, 6).entries()) {
  let b = document.createElement("button");
  b.dataset.name = name;
  b.textContent = [
    "Original",
    "Slowed",
    "Lo-Fi",
    "Bass",
    "Nightcore",
    "8D Spatial",
  ][i];
  $("quick").append(b);
  b.onclick = () => choose(name, factory[name]).catch((e) => note(e.message));
}
function library() {
  if (!studio) return;
  $("library").replaceChildren(
    ...[...names, ...bank.map((b) => b.name)].map((n) => new Option(n, n)),
  );
  $("library").value = chosen;
  const custom = bank.some((b) => b.name === chosen);
  $("rename").disabled = $("del").disabled = !custom;
}
function display() {
  $("power").textContent = s.active ? "Stop FX" : "Start FX";
  $("power").disabled = !s.active && (studio || prefs.disabled || !site);
  $("bypass").disabled = !s.active;
  $("bypass").textContent = s.bypass ? "Restore FX" : "Bypass";
  $("resume").hidden = !s.active || s.context === "running";
  $("status").textContent = s.active
    ? (s.bypass ? "Bypassed" : "Live FX") +
      " · " +
      s.site +
      " · tab " +
      s.tab +
      " · " +
      s.context
    : studio
      ? "Idle · start from the toolbar on a media tab"
      : site
        ? "Ready · " + site
        : "Unavailable · open a media website";
  if (studio) {
    $("record").disabled = !s.active || !!s.recording || !!s.exportUrl;
    $("finish").disabled = $("pause").disabled = !s.recording;
    $("pause").textContent = s.recording === "paused" ? "Resume take" : "Pause";
    $("clock").textContent = s.recording
      ? s.recording + " · " + Math.floor(s.elapsed / 1000) + " s"
      : s.exportUrl
        ? "Take ready to save"
        : "Recorder idle";
    $("discard").disabled = $("save").disabled = !s.exportUrl;
    $("mic").disabled = !s.active;
    $("mic").textContent = s.mic ? "Disconnect mic" : "Mix microphone";
    $("micgain").disabled = $("monitor").disabled = !s.mic;
    $("micpeak").textContent = s.mic
      ? "Mic peak " +
        Math.max(-90, 20 * Math.log10(s.micPeak || 0)).toFixed(1) +
        " dBFS"
      : "";
    $("monitor").checked = !!s.monitor;
    $("profile").disabled = !s.active;
  }
  values();
}
on("power", async () => {
  if (busy) return;
  busy = true;
  try {
    if (s.active) s = await rpc("stop");
    else {
      if (profiles[site] && prefs.auto) {
        chosen = profiles[site].name;
        p = valid(profiles[site].params);
      }
      s = await rpc("start", { tab, params: p });
      await local({ params: p, chosen });
      note(s.note);
    }
    display();
  } finally {
    busy = false;
  }
});
on("resume", async () => {
  s = await rpc("resume");
  display();
});
on("bypass", async () => {
  s = await rpc("bypass");
  display();
});
on("expand", () => chrome.runtime.openOptionsPage());
on(
  "library",
  () => {
    const n = $("library").value;
    return choose(n, factory[n] || bank.find((b) => b.name === n)?.params);
  },
  "change",
);
function newName() {
  let n = $("name").value.trim();
  if (
    !n ||
    [...names, ...bank.map((b) => b.name)].includes(n) ||
    n in Object.prototype
  )
    throw Error("Enter a unique preset name.");
  return n;
}
on("store", async () => {
  chosen = newName();
  bank.push({ version: 1, name: chosen, params: valid(p) });
  await local({ bank, chosen });
  library();
  values();
});
on("rename", async () => {
  const n = newName();
  bank.find((b) => b.name === chosen).name = n;
  chosen = n;
  await local({ bank, chosen });
  library();
});
on("del", async () => {
  bank = bank.filter((b) => b.name !== chosen);
  await local({ bank });
  await choose(names[0], factory[names[0]]);
});
on("ab", async () => {
  const last = a;
  a = { ...p };
  if (last) {
    p = last;
    await apply();
  }
  $("ab").textContent = "Swap A/B";
});
on("reset", () =>
  choose(
    chosen in factory ? chosen : names[0],
    factory[chosen] || factory[names[0]],
  ),
);
on("profile", async () => {
  profiles[s.site] = { version: 1, name: chosen, params: valid(p) };
  await local({ profiles });
  note("Saved for " + s.site);
});
on(
  "auto",
  async () => {
    prefs.auto = $("auto").checked;
    await local({ auto: prefs.auto });
  },
  "change",
);
on(
  "disabled",
  async () => {
    prefs.disabled = $("disabled").checked;
    await local({ disabled: prefs.disabled });
    if (prefs.disabled && s.active) s = await rpc("stop");
    display();
  },
  "change",
);
on("clear", async () => {
  if (!confirm("Remove all local presets, site profiles and preferences?"))
    return;
  if (s.active) await rpc("stop");
  await chrome.storage.local.clear();
  location.reload();
});
const themes = ["Obsidian 3D", "Creamy Pink", "Royal Gold", "Cyber Violet"];
document.documentElement.dataset.theme = prefs.theme || themes[0];
if (studio) {
  $("theme").append(...themes.map((t) => new Option(t, t)));
  $("theme").value = prefs.theme || themes[0];
  $("auto").checked = !!prefs.auto;
  $("disabled").checked = !!prefs.disabled;
}
on(
  "theme",
  () => {
    const theme = $("theme").value;
    document.documentElement.dataset.theme = theme;
    return local({ theme });
  },
  "change",
);
on("record", async () => {
  s = await rpc("record");
  display();
});
on("pause", async () => {
  s = await rpc("pause");
  display();
});
on("finish", async () => {
  s = await rpc("finish");
  display();
});
on("discard", async () => {
  s = await rpc("discard");
  display();
});
on("save", async () => {
  const h = await window.showSaveFilePicker({
    suggestedName: "TigerBeats-take.webm",
    types: [{ description: "WebM audio", accept: { "audio/webm": [".webm"] } }],
  });
  const blob = await (await fetch(s.exportUrl)).blob();
  const file = await h.createWritable();
  await file.write(blob);
  await file.close();
  note("Take saved locally.");
});
on("mic", async () => {
  if (!s.mic) {
    const grant = await navigator.mediaDevices.getUserMedia({ audio: true });
    grant.getTracks().forEach((t) => t.stop());
  }
  s = await rpc("mic", { enabled: !s.mic, level: Number($("micgain").value) });
  display();
});
for (const k of ["monitor", "micgain"])
  on(
    k,
    async () => {
      s = await rpc("micLevel", {
        monitor: $("monitor").checked,
        level: Number($("micgain").value),
      });
      display();
    },
    "change",
  );
function meter(m) {
  const c = $("scope"),
    g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = getComputedStyle(c).getPropertyValue("--accent");
  m.spectrum.forEach((v, i) => g.fillRect(i * 5, 66 - v / 4, 3, v / 4));
  g.strokeStyle = g.fillStyle;
  g.beginPath();
  m.wave.forEach((v, i) =>
    i ? g.lineTo(i * 2.5, 83 - v * 15) : g.moveTo(0, 83 - v * 15),
  );
  g.stroke();
  const db = (v) => Math.max(-90, 20 * Math.log10(v)).toFixed(1);
  $("levels").textContent =
    "In " +
    db(m.input) +
    " · Peak " +
    db(m.peak) +
    " · RMS " +
    db(m.rms) +
    " dBFS · L/R " +
    db(m.left) +
    " / " +
    db(m.right) +
    " · Correlation " +
    m.correlation.toFixed(2) +
    " · GR " +
    m.reduction.toFixed(1) +
    " dB" +
    (m.peak >= 0.959 ? " · Ceiling reached" : "");
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.params?.newValue) p = valid(changes.params.newValue);
  if (changes.chosen?.newValue) chosen = changes.chosen.newValue;
  if (changes.bank) bank = changes.bank.newValue || [];
  if (changes.theme)
    document.documentElement.dataset.theme =
      changes.theme.newValue || themes[0];
  if (changes.disabled) prefs.disabled = !!changes.disabled.newValue;
  if (changes.auto) prefs.auto = !!changes.auto.newValue;
  if (changes.profiles) profiles = changes.profiles.newValue || {};
  if (changes.bank || changes.chosen) library();
  values();
});
async function poll() {
  try {
    if (!document.hidden) {
      s = await rpc("status");
      display();
      if (studio && s.active) {
        const m = await rpc("meters");
        if (m) meter(m);
      } else if (studio) {
        $("levels").textContent = "No signal";
        $("scope").getContext("2d").clearRect(0, 0, 640, 100);
      }
    }
  } catch (e) {
    note(e.message);
  } finally {
    setTimeout(poll, studio && s.active && !document.hidden ? 180 : 1500);
  }
}
try {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  tab = t?.id;
  if (/^https?:\/\//.test(t?.url || "")) site = new URL(t.url).hostname;
  if (site && profiles[site]) {
    const b = document.createElement("button");
    b.textContent = "Use " + profiles[site].name + " for " + site;
    b.onclick = () => choose(profiles[site].name, profiles[site].params);
    $("msg").append(b);
  }
  $("guide").open = !prefs.seen;
  on("guide", () => local({ seen: true }), "toggle");
  s = await rpc("status");
  if (s.params) p = valid(s.params);
  library();
  display();
  poll();
} catch (e) {
  note(e.message);
}
