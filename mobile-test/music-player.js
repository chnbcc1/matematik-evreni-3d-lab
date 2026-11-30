/* Web Audio gain works on iOS, unlike HTMLMediaElement.volume on some iPhones. */
window.createForestMusic=function(){
 const read=(k,f)=>{try{return localStorage.getItem(k)??f;}catch{return f;}};
 const save=(k,v)=>{try{localStorage.setItem(k,String(v));}catch{}};
 const clamp=n=>Number.isFinite(n)?Math.max(0,Math.min(100,n)):14;
 let volume=clamp(Number(read('orman-music-volume',14))),enabled=read('orman-music-enabled','true')!=='false',ctx,gain,source,loading,started=false;
 function apply(){if(gain&&ctx)gain.gain.setTargetAtTime(enabled&&!document.hidden?volume/100:0,ctx.currentTime,.035);}
 function setVolume(v){volume=clamp(v);save('orman-music-volume',volume);apply();}
 function setEnabled(v){enabled=Boolean(v);save('orman-music-enabled',enabled);apply();}
 async function unlock(){if(!enabled)return false;try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();gain=ctx.createGain();gain.gain.value=enabled&&!document.hidden?volume/100:0;gain.connect(ctx.destination);}
 // resume is called directly from the user's click before any await.
 const resume=ctx.resume();if(!loading){loading=(async()=>{const raw=atob(window.OrmanMusicData);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return await ctx.decodeAudioData(bytes.buffer);})();}
 await resume;const buffer=await loading;if(!started){source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start();started=true;}apply();return true;
 }catch(e){console.warn('Müzik açılamadı',e);if(!started)loading=null;return false;}}
 document.addEventListener('visibilitychange',()=>{apply();if(document.hidden&&ctx?.state==='running')ctx.suspend().catch(()=>{});else if(enabled&&ctx&&started)ctx.resume().catch(()=>{});});
 return {get volume(){return volume},get enabled(){return enabled},setVolume,setEnabled,unlock};
};
