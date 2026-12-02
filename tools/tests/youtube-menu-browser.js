// Run on the Studio page in Chromium. The fixture mimics two bridge calls;
// Android launcher, WebView playback and external app intents require device QA.
(async () => {
  const source = await (await fetch('index.html')).text();
  for (const native of [false, true]) {
    const frame = document.createElement('iframe');
    try {
      const ready = new Promise(resolve => { frame.onload = resolve; });
      frame.srcdoc = native ? source.replace('<head>', '<head><script>window.calls=0;window.AndroidBridge={startNativeConversion(){throw Error("Unexpected download")},openYouTubeBrowser(){window.calls++}}</script>') : source;
      document.body.append(frame);
      await ready;
      const win = frame.contentWindow, doc = frame.contentDocument;
      const get = id => doc.getElementById(id);
      const visible = id => get(id).getClientRects().length > 0;
      const tab = doc.querySelector('[data-v7-tab=youtube]');
      tab.click();
      if (!visible('ytDestinations') || visible('ytWebHub') || visible('ytAndroidHub')) throw Error('Initial choices');
      get('ytChooseTools').click();
      if (visible('ytDestinations') || !visible(native ? 'ytAndroidHub' : 'ytWebHub')) throw Error('Downloader');
      if (!native && !get('ytWebOwnDownloads').open) throw Error('Official download guidance');
      tab.click();
      if (!visible('ytDestinations')) throw Error('Reopening YouTube');
      if (native) {
        get('ytChooseBrowse').click();
        if (win.calls !== 1) throw Error('Browser handoff');
        win.openYouTubeHubWithUrl('https://www.youtube.com/watch?v=abcdefghijk', 'yt-mp3');
        if (!visible('ytAndroidHub') || !get('v9YtUrl').value.endsWith('abcdefghijk') ||
            get('v7YtInput').value !== get('v9YtUrl').value) throw Error('Shared video');
      } else if (get('ytChooseBrowse').href !== 'https://m.youtube.com/') throw Error('Official destination');
    } finally { frame.remove(); }
  }
  return 'Web and simulated Android navigation passed';
})()
