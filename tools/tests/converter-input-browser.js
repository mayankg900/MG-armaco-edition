(async () => {
  const source = await (await fetch('index.html')).text();
  const frame=document.createElement('iframe');
  const ready=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc=source.replace('<head>',`<head><script>window.calls=0;window.confirm=()=>true;window.AndroidBridge={startNativeConversion(){window.calls++;return true},getNativeConversionState(){return '{}'},getNativeConversionHistory(){return '[]'}}</script>`);
  document.body.append(frame); await ready;
  try {
    const d=frame.contentDocument, w=frame.contentWindow;
    const get=id=>d.getElementById(id);
    get('v9Mode').value='yt-mp3';
    for (const url of ['https://www.youtube.com/watch?v=abcdefghijk&list=PL123','https://m.youtube.com/shorts/abcdefghijk?%6cist=PL123']) {
      get('v9YtUrl').value=url; get('btnV9Start').click();
      if(w.calls!==0 || !get('v9JobError').textContent.includes('without a playlist') || get('v9JobPanel').classList.contains('hidden')) throw Error('Playlist not rejected');
    }
    get('v9YtUrl').value='https://www.youtube.com/watch?v=abcdefghijk';get('btnV9Start').click();
    if(w.calls!==1) throw Error('Single video did not reach native bridge');
    return 'PASS: playlist links rejected and single video reaches simulated native bridge';
  } finally { frame.remove(); }
})()
