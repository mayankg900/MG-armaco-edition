(async()=>{
  const w=new Worker('export-worker.js'), sr=48000,frames=2*sr+101;
  try{
    const blob=await new Promise((res,rej)=>{
      w.onerror=e=>rej(Error(e.message)); w.onmessage=({data:m})=>{
        if(m.error)return rej(Error(m.error));
        if(m.blob)return res(m.blob);
        const channels=[0,1].map(c=>Float32Array.from({length:Math.min(36864,frames-m.offset)},(_,i)=>0.2*Math.sin((m.offset+i)*(c+1)/14)));
        w.postMessage({id:4,channels},channels.map(c=>c.buffer));
      };w.postMessage({id:4,n:2,sr,frames,fmt:'opus',kbps:192});
    });
    const buffer=await new OfflineAudioContext(2,1,sr).decodeAudioData(await blob.arrayBuffer());
    return {format:blob.type,frames:buffer.length,expected:frames,channels:buffer.numberOfChannels};
  }finally{w.terminate();}
})()
