import {valid} from "../presets/model.js";
let session;
const idle={active:false};
function state(){return session?{active:true,tab:session.tab,site:session.site,context:session.ctx.state,bypass:session.bypass,...details()}:idle}
function details(){return {}}
async function stop(){
 const s=session;session=null;
 if(s){s.stream.getTracks().forEach(t=>t.stop());await s.ctx.close()}
}
async function dispatch(m){
 if(m.cmd==='status')return state();
 if(m.cmd==='stop'){await stop();return state()}
 if(m.cmd==='start'){
  if(session)throw Error('Stop the current session first.');
  const stream=await navigator.mediaDevices.getUserMedia({audio:{mandatory:{chromeMediaSource:'tab',chromeMediaSourceId:m.id}},video:false});
  let ctx;
  try{
   ctx=new AudioContext({latencyHint:'interactive'});
   session={stream,ctx,tab:m.tab,site:m.site,bypass:false};
   stream.getAudioTracks()[0].onended=()=>chrome.runtime.sendMessage({target:'worker',cmd:'ended',tab:m.tab});
   session.source=ctx.createMediaStreamSource(stream);
   session.bass=ctx.createBiquadFilter();session.bass.type="lowshelf";session.bass.frequency.value=100;session.source.connect(session.bass).connect(ctx.destination);
   await ctx.resume();return state();
  }catch(e){await stop();stream.getTracks().forEach(t=>t.stop());throw e}
 }
 if(!session)throw Error('Start FX from the toolbar first.');
 if(m.cmd==='apply')session.bass.gain.setTargetAtTime(valid(m.params).bass,session.ctx.currentTime,.02);
 if(m.cmd==='resume')await session.ctx.resume();
 return state()
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m.target!=='host'||s.id!==chrome.runtime.id)return;
 dispatch(m).then(data=>reply({data}),e=>reply({error:e.message}));return true
});
