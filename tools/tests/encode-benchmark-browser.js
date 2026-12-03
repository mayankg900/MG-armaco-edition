(async()=>{
 const sr=48000,n=30*sr, audio=new AudioBuffer({sampleRate:sr,length:n,numberOfChannels:2});
 for(let c=0;c<2;c++)for(let i=0,x=audio.getChannelData(c);i<n;i++)x[i]=0.5*Math.sin(i*0.01*(c+1));
 const results=[];
 for(const path of ['reference','worker']){
   let last=performance.now(),max=0,ticks=0;
   const timer=setInterval(()=>{const now=performance.now();max=Math.max(max,now-last);last=now;ticks++;},10);
   await sleep(25);const t=performance.now();
   try{
    if(path==='reference') await encodeMP3Buffer(audio,320,()=>{});
    else await new Promise((res,rej)=>{
     const w=new Worker('export-worker.js');w.onerror=e=>{w.terminate();rej(Error(e.message));};
     w.onmessage=({data:m})=>{if(m.error){w.terminate();rej(Error(m.error));return;}if(m.blob){w.terminate();res();return;}
       const ch=[0,1].map(c=>audio.getChannelData(c).slice(m.offset,m.offset+36864));w.postMessage({id:1,channels:ch},ch.map(x=>x.buffer));};
     w.postMessage({id:1,fmt:'mp3',kbps:320,sr,n:2,frames:n});
    });
    const elapsed=performance.now()-t; await sleep(20);
    results.push({path,elapsedMs:Math.round(elapsed),longestTimerGapMs:Math.round(max),ticks});
   }finally{clearInterval(timer);}
 }
 return results;
})()
