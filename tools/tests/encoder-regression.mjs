// Run from the repository root with Node and ffmpeg on PATH. Use pre-refactor PCM as oracle.
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir='app/src/main/assets/';
const baseline=execFileSync('git',['show','2463ddd:'+dir+'index.html'],{encoding:'utf8',maxBuffer:4e6});
const build=(s)=>vm.createContext({Blob,Int8Array,Uint8Array,Int16Array,Float32Array,DataView,ArrayBuffer,...s});
const ref=build({S:{trackTitle:'Fixture'},LIMITER_CEILING_LIN:10**(-1/20),clamp:(x,a,b)=>Math.min(b,Math.max(a,x))});
ref.window=ref;
vm.runInContext(fs.readFileSync(dir+'lame.all.js','utf8'),ref);
vm.runInContext(baseline.slice(baseline.indexOf('function str2bytes'),baseline.indexOf('/* Encode FLAC at source')),ref);
vm.runInContext(baseline.slice(baseline.indexOf('async function encodeMP3Buffer'),baseline.indexOf('/* Encode OGG/Opus')),ref);
for(const [n,sr,seconds] of [[1,44100,1],[2,48000,30],[2,44100,300]]){
 const frames=sr*seconds+1;
 const channels=Array.from({length:n},(_,c)=>Float32Array.from({length:frames},(_,i)=>i%1000===0?1:i%15===0?1e-8:0.3*Math.sin(i*(c+1)/13)));
 const audio={length:frames,sampleRate:sr,numberOfChannels:n,getChannelData:c=>channels[c]};
 for(const fmt of seconds===300?['wav16']:['wav16','wav24','flac','mp3']){
  const ctx=build({close(){}});let result;
  ctx.importScripts=f=>vm.runInContext(fs.readFileSync(dir+f,'utf8'),ctx);
  ctx.postMessage=m=>{result=m;};ctx.importScripts('export-worker.js');
  ctx.onmessage({data:{id:1,n,sr,frames,fmt,kbps:320,title:'Fixture'}});
  while(result.offset!==undefined){let offset=result.offset;ctx.onmessage({data:{id:1,channels:channels.map(ch=>ch.subarray(offset,offset+36864))}});}
  assert.ok(!result.error,result.error);
  const actual=Buffer.from(await result.blob.arrayBuffer());
  const reference=fmt==='flac'?ref.FlacJsEncoder.encodeFLAC(audio):fmt==='mp3'?await ref.encodeMP3Buffer(audio,320):ref.encodeWAV(audio,fmt==='wav24'?24:16);
  const original=Buffer.from(await reference.arrayBuffer());
  if(fmt==='flac'){
   const decode=b=>execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','s16le','pipe:1'],{input:b,maxBuffer:32e6});
   const expected=Buffer.alloc(frames*n*2), ceiling=10**(-1/20);
   for(let f=0;f<frames;f++)for(let c=0;c<n;c++){
     const x=Math.min(ceiling,Math.max(-ceiling,channels[c][f]));
     expected.writeInt16LE(Math.round(x*(x<0?32768:32767)),(f*n+c)*2);
   }
   const decoded=decode(actual);
   assert.ok(decoded.equals(expected), 'FLAC PCM mismatch: decoded '+decoded.length+' expected '+expected.length);
  }else if(fmt.startsWith('wav')){
   let start=actual.indexOf('data',36)+8;
   assert.ok(actual.subarray(start,start+frames*n*(fmt==='wav24'?3:2)).equals(original.subarray(start)),'WAV PCM changed');
   assert.equal(actual.readUInt32LE(4)+8,actual.length);
  }else assert.ok(actual.equals(original),"MP3 bytes changed");
  console.log(fmt,n,sr,frames,'passed');
 }
}
