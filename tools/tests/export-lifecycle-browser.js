// Disposable Preview page: exercises actual worker cancellation and selection export.
// The Downloads boundary is a test sink; the rest of executeMasterExport is unchanged.
(async()=>{
 const source=new AudioBuffer({numberOfChannels:1,sampleRate:44100,length:44100*10});
 const samples=source.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=0.25*Math.sin(i/19);
 S.workingBuf=source;S.projectSampleRate=44100;S.selStart=1;S.selEnd=4;
 $('exportSelectionOnly').checked=true;$('exportIncludeDsp').checked=false;
 const old=triggerBlobDownload, results=[];let blob;
 try{
  triggerBlobDownload=async b=>{blob=b;};
  const {s0,s1}=getSelectionSamples(source);
  if(!await executeMasterExport('wav24'))throw Error('No WAV export');
  const d=new DataView(await blob.arrayBuffer());
  const index=new TextDecoder('latin1').decode(new Uint8Array(d.buffer,0,256)).indexOf('data');
  if(d.getUint32(index+4,true)!==(s1-s0)*6)throw Error('Selection frame count changed');
  results.push({selectionFrames:s1-s0,rate:d.getUint32(24,true),channels:d.getUint16(22,true)});
  $('exportSelectionOnly').checked=false;
  for(const stage of ['DSP_RENDER','VERIFYING','ENCODING']){
   let timer;
   try{
    const job=executeMasterExport('mp3'); let hit=false;
    timer=setInterval(()=>{if(exportJob?.stage===stage && !hit){hit=true;$('cancelMasterExport').click();}},1);
    const success=await job;
    if(!hit||success||exportJob!==null||S.workingBuf!==source)throw Error('Cancel failed at '+stage);
    results.push({cancelled:stage});
   }finally{clearInterval(timer);}
  }
  return results;
 }finally{triggerBlobDownload=old;}
})()
