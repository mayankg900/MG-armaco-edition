// Runs only in the activeTab isolated world, for an explicit capture session.
export function sourceRate(rate) {
  const key = "__tigerBeatsRate";
  const saved = (globalThis[key] ??= new Map());
  for (const [el, old] of saved) {
    if (!el.isConnected || rate === 1) {
      if (el.playbackRate === old.applied) {
        el.playbackRate = old.rate;
        el.preservesPitch = old.pitch;
      }
      saved.delete(el);
    }
  }
  if (rate === 1) return true;
  const players = [...document.querySelectorAll("audio,video")].filter(
    (el) => !el.paused,
  );
  for (const el of players) {
    if (!saved.has(el))
      saved.set(el, { rate: el.playbackRate, pitch: el.preservesPitch });
    el.preservesPitch = true;
    el.playbackRate = rate;
    saved.get(el).applied = rate;
  }
  return players.length > 0;
}
