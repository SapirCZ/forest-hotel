// Local capture and constrained English recognition. No audio is persisted.
const input=(()=>{
 const meter=$('meter'),label=$('heard'),bars=[];
 for(let i=0;i<18;i++){let b=document.createElement('i');meter.append(b);bars.push(b)}
 let lastWord=0,audio,stream,node,source,decoder,model,loading,frameAt=0,soundAt=0,startedAt=0,peak=0,session=0,watch,initializing=false;
 function show(level){
  const n=Math.round(level*bars.length);
  bars.forEach((b,i)=>b.classList.toggle('on',i<n));
  meter.setAttribute('aria-valuenow',Math.round(level*100))
 }
 function release(){
  ++session;clearInterval(watch);initializing=false;
  if(node){node.port.onmessage=null;node.disconnect();node=null}
  source?.disconnect();source=null;
  stream?.getTracks().forEach(t=>t.stop());stream=null;
  if(audio){audio.close().catch(()=>{});audio=null}
  $('levels').hidden=true;peak=0;show(0)
 }
 function problem(message){
  stop();$('status').textContent=message
 }
 function loadModel(){
  if(model?.ready)return Promise.resolve(model);
  if(loading)return loading;
  loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const fail=()=>{loading=null;reject(Error('model'))};
   function load(){
    try{
     const instance=new Vosk.Model(new URL('english-015.tar.gz',location.href).href,-1);
     const timeout=setTimeout(()=>{instance.terminate();fail()},120000);
     instance.on('load',m=>{clearTimeout(timeout);if(m.result===false)return fail();model=instance;resolve(instance)});
     instance.on('error',()=>{clearTimeout(timeout);if(instance===model){model=null;loading=null;if(stream)problem('זיהוי הדיבור נעצר. לחצי להתחלה מחדש')}else fail()})
    }catch{fail()}
   }
   if(window.Vosk)load();
   else{script.src='vosk.js';script.onload=load;script.onerror=fail;document.head.append(script)}
  });
  return loading
 }
 function sample({data}){
  if(!stream)return;
  let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];
  let rms=Math.sqrt(sum/data.length);
  frameAt=performance.now();
  peak=Math.max(peak*.81,Math.min(1,Math.max(0,(20*Math.log10(rms+1e-8)+68)/51)));
  show(peak);
  if(rms>.0025){
   soundAt=frameAt;
   if(!decoder&&frameAt-lastWord>1800&&!promptActive)label.textContent='יש קול';
   else if(decoder&&!decoder.heard)label.textContent='שומעת קול…'
  }
  if(decoder&&mic===decoder){
   try{decoder.rec.acceptWaveformFloat(data,audio.sampleRate)}
   catch{problem('זיהוי המילים נעצר. נסו להפעיל מחדש')}
  }
 }
 async function begin(){
  const id=++session;initializing=true;
  $('levels').hidden=false;label.textContent='בדיקת שמע';
  $('status').textContent='מחכה לאישור המיקרופון';
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('unsupported');
   audio=new AudioContext();audio.resume().catch(()=>{});
   const s=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
   if(id!==session){s.getTracks().forEach(t=>t.stop());return}
   stream=s;
   stream.getAudioTracks()[0].onended=()=>{if(id===session)problem('המיקרופון התנתק. בדקו את ההרשאה ונסו שוב')};
   await audio.audioWorklet.addModule('capture.js?v=6');
   if(id!==session)return;
   source=audio.createMediaStreamSource(s);node=new AudioWorkletNode(audio,'input-frames',{channelCount:1,channelCountMode:'explicit'});
   node.port.onmessage=sample;source.connect(node);node.connect(audio.destination);
   frameAt=soundAt=startedAt=performance.now();
   watch=setInterval(()=>{
    const now=performance.now();
    if(audio?.state==='suspended'||audio?.state==='interrupted')audio.resume().catch(()=>{});
    if(now-frameAt>4000){problem('לא מגיע שמע. בדקו את המיקרופון ונסו להפעיל שוב');return}
    if(now-soundAt>2900&&(!decoder||now-startedAt>2900))label.textContent='לא שומעת קול';
    else if(decoder&&now-startedAt>4500&&!decoder.heard&&now-soundAt<1500)label.textContent='יש קול, נסי שוב'
   },600);
   $('status').textContent='מכינה את המילים למשחק…';
   const slow=setTimeout(()=>{if(id===session&&initializing)$('status').textContent='טוענת את הזיהוי בפעם הראשונה… כ־40 מ״ב'},4500);
   try{await loadModel()}finally{clearTimeout(slow)}
   if(id!==session)return;
   initializing=false;
   if(!$('panel').open)say(level()[0])
  }catch(e){
   if(id!==session)return;
   problem(({NotAllowedError:'הגישה למיקרופון חסומה. אפשרו אותה בהגדרות האתר',NotFoundError:'לא נמצא מיקרופון מחובר',NotReadableError:'המיקרופון תפוס או לא זמין'})[e.name]||
    (e.message==='model'?'טעינת המילים נכשלה. בדקו את החיבור ונסו שוב':'אין גישה לשמע. נסו לפתוח ב־Safari או ב־Chrome'))
  }
 }
 function listen(){
  if(initializing||!model||!audio||!stream)return;
  let rec=new model.KaldiRecognizer(audio.sampleRate,JSON.stringify([...new Set(plan.map(p=>p[0])),'[unk]']));
  const m=decoder=mic={rec,heard:false,abort(){if(decoder===m)decoder=null;rec.remove()}};
  let credited=0,stable=0,previous='';
  startedAt=soundAt=performance.now();label.textContent='מקשיבה…';
  $('mic').classList.add('live');$('status').textContent='מקשיבה לך · '+instruction();
  function process(text,final){
   if(mic!==m)return;
   const words=text.trim().split(/\s+/).filter(Boolean);
   const hits=words.filter(x=>x===level()[0]).length;
   if(words.length){
    lastWord=performance.now();m.heard=true;
    const word=words.at(-1);
    label.textContent=word==='[unk]'?'שמעתי, נסי שוב':'שמעתי '+word;
    if(!hits&&final)$('status').textContent='ננסה שוב · '+instruction()
   }
   stable=text===previous?stable+1:1;previous=text;
   if((stable>=2||final)&&hits>credited){
    const extra=hits-credited;credited=hits;credit(extra)
   }
   if(final){credited=0;previous='';stable=0}
  }
  rec.on('partialresult',m=>process(m.result.partial||'',false));
  rec.on('result',m=>process(m.result.text||'',true))
 }
 return {begin,release,listen,get loading(){return initializing}}
})();
