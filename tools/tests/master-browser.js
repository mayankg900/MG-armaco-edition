(async()=>{
 const src=new AudioBuffer({length:48000*3+101,numberOfChannels:2,sampleRate:48000});
 for(let c=0;c<2;c++){const x=src.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=i%1000===0?1.0:0.21*Math.sin(i*(c+1)*0.12);}
 S.workingBuf=src;S.trackTitle='QA';S.projectSampleRate=48000;
 const logs=[];let output;
 const render=renderProcessedBufferOffline; let reference;
 const originalRandom=Math.random; const seed=()=>{let n=13; Math.random=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;};
 const handoff=triggerBlobDownload;
 try{
 triggerBlobDownload=async (blob)=>{output=blob;};
 renderProcessedBufferOffline=(src,dsp,rate,verify)=>render(src,dsp,rate,(raw,loaded)=>{
   const copy=new AudioBuffer({numberOfChannels:2,sampleRate:raw.sampleRate,length:raw.length});
   for(let c=0;c<2;c++)copy.copyToChannel(raw.getChannelData(c),c);
   reference=(!loaded||measureTruePeakDbTP(copy)>-1)?applyTruePeakLimiterJS(copy,-1):copy;
   for(let c=0;c<2;c++){const ch=reference.getChannelData(c);for(let i=0;i<ch.length;i++)
     ch[i]=Number.isFinite(ch[i])?clamp(ch[i],-LIMITER_CEILING_LIN,LIMITER_CEILING_LIN):0;}
   return verify(raw,loaded);
 });
 for(const active of [false,true]){
 document.getElementById('exportIncludeDsp').checked=active;
 let t=performance.now();
 seed();const pending=executeMasterExport('wav16');const duplicate=await executeMasterExport('wav16');
 if(!await pending || duplicate!==false)throw Error('Master job or duplicate guard failed');
 const expected=await encodeWAV(reference,16).arrayBuffer();
 const actual=await output.arrayBuffer(),a=new Uint8Array(actual),b=new Uint8Array(expected);
 let diff=0;for(let i=0;i<b.length;i++)if(a[i]!==b[i])diff++;
 if(diff || a.length!==b.length)throw Error("PCM changed: "+diff);
 logs.push({active,bytes:a.length,diff,elapsedMs:Math.round(performance.now()-t),peakDb:measureTruePeakDbTP(reference)});
 }
 const pending=executeMasterExport('mp3');document.getElementById('cancelMasterExport').click();
 logs.push({cancelResult:await pending,jobCleared:exportJob===null,projectIntact:S.workingBuf===src});
 return logs;
 }finally{renderProcessedBufferOffline=render;Math.random=originalRandom;triggerBlobDownload=handoff;}
})()
