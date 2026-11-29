// Parameter metadata is the common contract for storage, UI and graph.
export const bands=[32,64,125,250,500,1000,2000,4000,8000,16000];
export const spec={
 speed:[.5,2,1,.01,'×'],pitch:[-7,7,0,.1,'st'],input:[-24,6,0,.1,'dB'],output:[-24,3,0,.1,'dB'],
 bass:[-9,9,0,.1,'dB'],treble:[-9,9,0,.1,'dB'],highpass:[20,600,20,1,'Hz'],lowpass:[1200,20000,20000,10,'Hz'],
 presence:[-8,8,0,.1,'dB'],frequency:[200,8000,2200,10,'Hz'],warmth:[0,1,0,.01,''],
 width:[0,1.6,1,.01,'×'],pan:[-1,1,0,.01,''],movement:[0,1,0,.01,''],
 reverb:[0,.65,0,.01,''],room:[0,2,0,1,''],decay:[.2,3,1.3,.1,'s'],predelay:[0,100,12,1,'ms'],
 echo:[0,.55,0,.01,''],delay:[30,750,240,1,'ms'],threshold:[-48,0,-18,1,'dB'],
 ratio:[1,12,1,.1,':1'],attack:[1,100,12,1,'ms'],release:[30,900,180,1,'ms'],makeup:[0,6,0,.1,'dB'],
 ...Object.fromEntries(bands.map(f=>['eq'+f,[-9,9,0,.1,'dB']]))
};
export function valid(p={}){
 return Object.fromEntries(Object.entries(spec).map(([k,[min,max,d,step]])=>{
 const n=p?.[k];return [k,Number.isFinite(n)?Number(Math.min(max,Math.max(min,Math.round(n/step)*step)).toFixed(3)):d]}))
}
export const factory=Object.fromEntries(Object.entries({
 'Original Studio':{},'Slowed + Reverb':{speed:.84,pitch:-2,reverb:.2,room:1,output:-2},
 'Lo-Fi Chill':{highpass:110,lowpass:4800,warmth:.32,reverb:.09,width:.8},'Sub-Bass Boost':{bass:4,eq32:2,output:-4},
 'Nightcore':{speed:1.18,pitch:3,treble:1},'8D Spatial':{movement:.78,reverb:.08},
 'ARMaco 3D Cinema':{width:1.35,bass:2,treble:1.5,reverb:.13,room:1,output:-3},
 'Vocal Clarity':{presence:3,frequency:2800,highpass:70},'Vocal Warmth':{eq250:2,warmth:.22,treble:-1},
 'Podcast Polish':{highpass:80,ratio:3,threshold:-21,presence:1.5},'EDM Bass':{bass:3,eq125:1.5,ratio:2,output:-3},
 'Acoustic Air':{treble:2,width:1.12,reverb:.08,room:2},'Radio Ready':{ratio:4,threshold:-20,makeup:2,highpass:60},
 'Deep Focus':{lowpass:8400,width:.8,bass:1},'Ambient Space':{room:1,decay:2.8,reverb:.36,echo:.18}
}).map(([k,v])=>[k,valid(v)]));
