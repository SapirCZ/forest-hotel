const key='ruti-forest-hotel-v1', fresh=()=>({level:0,unlocked:0,counts:{},stars:0});
let state=fresh(), muted=false, busy=false, timer, mic, ctx, last='', listening=false, pending=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const level=()=>plan[state.level], count=()=>state.counts[state.level]||0;
function read(s){
 if(!s||!Number.isInteger(s.level)||!Number.isInteger(s.unlocked)||s.level<0||s.level>s.unlocked||s.unlocked>=plan.length||!Number.isInteger(s.stars)||s.stars<0||!s.counts||Array.isArray(s.counts)||typeof s.counts!=='object')throw Error();
 for(const [k,v] of Object.entries(s.counts))if(!/^\d+$/.test(k)||!plan[k]||!Number.isInteger(v)||v<0||v>plan[k][1])throw Error();
 s.stars=Math.min(s.stars,plan.length);return s;
}
try{muted=localStorage.getItem(key+'-mute')==='1';state=read(JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state));localStorage.setItem(key+'-mute',+muted)}catch{$('status').textContent='השמירה אינה זמינה בדפדפן הזה'}}
function animate(el,frames,duration){if(!reduced)el.animate(frames,{duration,easing:'ease-in-out'})}
function button(parent,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;$(parent).append(b);return b}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function detach(){
 const m=mic;mic=null;if(m)try{m.abort()}catch{}
 $('mic').classList.remove('live');$('mic').textContent='🎙 אני אומרת';
}
function stop(){listening=false;pending=0;detach()}
function instruction(){
 const left=level()[1]-count();
 return 'אמרי '+level()[0]+(count()?' עוד ':' ')+(left===1?'פעם אחת':left===2?'פעמיים':left+' פעמים')
}
function say(w){
 stop();
 if(!busy&&count()<level()[1])$('status').textContent=instruction();
 if(!window.speechSynthesis){$('status').textContent='אין הקראה בדפדפן הזה';return}
 speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.78;speechSynthesis.speak(u)
}
function chime(done){
 if(muted||!window.AudioContext)return;
 try{ctx??=new AudioContext();ctx.resume();(done?[523,659,784,1047]:[659,880]).forEach((f,i)=>{
 let t=ctx.currentTime+i*.095,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.08,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.start(t);o.stop(t+.37)
 })}catch{}
}
for(let i=0;i<18;i++){let s=document.createElement('span');s.className='spark';s.textContent='✦';s.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*80+'%;animation-delay:-'+Math.random()*5+'s';$('light').append(s)}
function scene(){
 let [w,n,g,p,,obj]=level(),bg=/מטבח|מסעדת/.test(p)?'kitchen':/בריכ|מגלשת/.test(p)?'pool':/במת|אולם|מסיבת/.test(p)?'ballroom':/שביל|גן|גינת|נחל|עץ|תצפית|מנגינות|מרוץ|הגג/.test(p)?'garden':'hotel';
 if(last!==bg){
 let old=$('land').cloneNode();old.removeAttribute('id');old.className='old';$('land').after(old);animate(old,[{opacity:1},{opacity:0}],550);setTimeout(()=>old.remove(),550);
 $('land').style.backgroundImage='url(art/'+bg+'.webp)';last=bg
 }
 let img=$('guest').firstElementChild;
 if(img.alt!==guests[g][0]){img.src='art/'+g+'.webp';img.alt=guests[g][0];animate($('guest'),[{opacity:0,transform:'translateX(50%)'},{opacity:1,transform:'none'}],500)}
 $('scene').dataset.action=w;
 stage.reset();
 $('where').textContent='שלב '+(state.level+1)+'  ·  '+p+'  ▾';
}
function progress(){
 $('steps').innerHTML=Array.from({length:level()[1]},(_,i)=>'<span class="'+(i<count()?'lit':'')+'">★</span>').join('');
 $('steps').setAttribute('aria-label',count()+' מתוך '+level()[1]);
 $('album').textContent='⭐ '+state.stars;
}
function render(auto=false){
 clearTimeout(timer);busy=false;detach();$('reward').textContent='';scene();progress();
 const [w,n,g,p,task]=level(),meaning=words[w][0],i=count();
 $('mission').textContent=task;$('choices').replaceChildren();
 $('sound').textContent=muted?'🔇':'🔊';
 $('mic').hidden=false;$('target').textContent=w;$('meaning').textContent=meaning;
 $('listen').onclick=$('target').onclick=()=>{if(!busy)say(w)};
 $('letters').replaceChildren();
 for(const l of w.toUpperCase()){
  const b=button('letters',l,()=>{if(!busy)say(l)});
  b.innerHTML=l+'<small dir="rtl">'+alphabet[l]+'</small>'
 }
 $('choices').hidden=i!==n;
 $('mic').disabled=false;
 if(i===n){
 $('target').textContent=w;$('mission').textContent=state.level===49?'רותי, כל המלון חוגג איתך! 🏆':'כל הכבוד, רותי!';
 $('status').textContent=meaning+' · '+state.stars+' כוכבים';$('mic').hidden=true;stop();
 if(state.level<49)button('choices','ממשיכות יחד',()=>go(state.level+1));
 else button('choices','האלבום שלי ⭐',album);
 button('choices','שוב',replay);return
 }
 $('status').textContent=instruction();
 save();
 if(pending>0){pending--;accept();return}
 if(listening)record();
 else if(auto&&!muted)say(w)
}
function accept(){
 let [w,n]=level();if(busy||count()>=n)return;
 busy=true;detach();state.counts[state.level]=count()+1;
 const done=count()===n;
 if(done){state.stars=Math.max(state.stars,state.level+1);state.unlocked=Math.max(state.unlocked,Math.min(plan.length-1,state.level+1))}
 save();progress();chime(done);
 $('mic').disabled=true;$('mic').textContent='✨ כל הכבוד!';
 $('status').textContent=w+' = '+words[w][0];$('reward').textContent=done?'⭐ כל הכבוד, רותי!':['Great!','Amazing!','Yes!'][count()%3];
 const duration=stage.play();
 animate($('guest'),[{transform:'none'},{transform:'translateY(-12%)'},{transform:'none'}],550);
 if(done&&!reduced)setTimeout(()=>{for(let i=0;i<24;i++){
 let a=document.createElement('span');a.textContent=['🌸','⭐','✨'][i%3];a.style.cssText='position:absolute;left:48%;top:52%;pointer-events:none';$('scene').append(a);
 animate(a,[{transform:'scale(.3)'},{transform:'translate('+(Math.random()*96-48)+'cqw,-'+Math.random()*50+'cqh)'},{transform:'translate('+(Math.random()*100-50)+'cqw,50cqh) rotate(300deg)',opacity:0}],1300);setTimeout(()=>a.remove(),1310)
 }},duration-180)
 timer=setTimeout(()=>{if(done)stop();if(done&&state.level<49&&state.level+1===state.unlocked)state.level++;render(done&&count()===0)},duration+(done?1050:240))
}
function go(i){if(i<0||i>state.unlocked)return;stop();$('panel').close();state.level=i;save();render(true)}
function replay(){state.counts[state.level]=0;go(state.level)}
function panel(title){stop();if(count()<level()[1])$('status').textContent=instruction();$('title').textContent=title;$('content').replaceChildren();$('panel').showModal();$('panel').scrollTop=0}
function note(t){let p=document.createElement('p');p.textContent=t;$('content').append(p)}
function album(){
 if(busy)return;panel('הכוכבים של רותי');
 note(state.stars+' מתוך 50 כוכבים · לחצי על חבר כדי לבקר שוב');
 plan.forEach(([w,n,g,p],i)=>{
 let b=button('content','',()=>go(i));b.className='tile'+(i===state.level?' current':'');b.disabled=i>state.unlocked;b.title=p;
 b.innerHTML='<img alt="" src="art/'+g+'.webp">'+(i+1)+(b.disabled?' 🔒':i<state.stars?' ⭐':' 💛')
 });
 $('content').querySelector('.current').scrollIntoView({block:'nearest'})
}
$('album').onclick=$('where').onclick=album;
$('listen').onclick=()=>say(level()[0]);
$('sound').onclick=()=>{muted=!muted;save();$('sound').textContent=muted?'🔇':'🔊';if(muted)window.speechSynthesis?.cancel();else if(!busy&&!mic)say(level()[0])};
let agreed=false;
function record(){
 if(busy||document.hidden||$('panel').open){stop();return}
 window.speechSynthesis?.cancel();
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){stop();$('status').textContent='נדרש זיהוי דיבור. נסו לפתוח ב־Safari או ב־Chrome';return}
 try{
  const m=mic=new R();m.lang='en-US';m.maxAlternatives=3;m.interimResults=false;m.continuous=false;
  listening=true;$('mic').textContent='◼ עצירה';$('status').textContent='פותחת מיקרופון…';
  m.onstart=()=>{if(mic!==m)return;$('mic').classList.add('live');$('status').textContent='מקשיבה לך · '+instruction()};
  m.onresult=e=>{
   if(mic!==m)return;
   const target=level()[0], result=e.results[e.resultIndex||0];
   const hits=Array.from(result).map(a=>a.transcript.toLowerCase().split(/[^a-z]+/).filter(s=>s===target).length).find(Boolean);
   if(!hits){stop();$('status').textContent='ננסה שוב? לחצי על המיקרופון ואמרי '+target;return}
   pending=Math.min(hits,level()[1]-count())-1;accept()
  };
  m.onerror=e=>{
   if(mic!==m)return;stop();
   $('status').textContent=({'not-allowed':'נדרשת הרשאת מיקרופון וזיהוי דיבור בהגדרות הדפדפן','service-not-allowed':'זיהוי דיבור חסום בדפדפן הזה','network':'בדקו את החיבור לרשת ונסו שוב','audio-capture':'לא נמצא מיקרופון זמין'})[e.error]||'לא שמעתי. לחצי לדבר שוב'
  };
  m.onend=()=>{if(mic===m){stop();$('status').textContent=instruction()}};
  m.start()
 }catch{stop();$('status').textContent='לחצי שוב להפעלת המיקרופון'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();window.speechSynthesis?.cancel();if(!busy&&count()<level()[1])$('status').textContent=instruction()}});
$('mic').onclick=()=>{
 if(busy)return;
 if(mic){stop();$('status').textContent=instruction();return}
 if(agreed)return record();
 panel('מיקרופון לתרגול אנגלית');
 note('אישור הורה נדרש לפני שמתחילים. הדפדפן עשוי לשלוח שמע לשרת לזיהוי דיבור. ההאזנה מתחדשת אחרי כל פעולה עד סוף השלב. אפשר לעצור בכל רגע.');
 button('content','אישור והפעלת מיקרופון',()=>{agreed=true;$('panel').close();record()});
 button('content','ביטול',()=>$('panel').close())
};
$('settings').onclick=()=>{
 if(busy)return;panel('משחק והורים');note('לחצי על המילה כדי לשמוע אותה או על אות כדי לשמוע את שמה. לחצי על המיקרופון וחזרי על המילה באנגלית. לחצי על הרמקול כדי לשמוע ועל הכוכבים כדי לחזור לשלבים שכבר פתחת.');
 button('content','לתרגל שוב',replay);
 note('ההתקדמות נשמרת בדפדפן הזה. כדי לעבור למכשיר אחר, שמרו גיבוי וטענו אותו שם.');
 button('content','שמירת גיבוי',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='ruti-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
 button('content','טעינת גיבוי',()=>$('file').click());
 button('content','איפוס המשחק',()=>{if(confirm('למחוק את ההתקדמות ולהתחיל מחדש?')){state=fresh();go(0)}})
};
$('file').onchange=async e=>{try{let s=read(JSON.parse(await e.target.files[0].text()));if(confirm('להחליף את ההתקדמות בגיבוי?')){state=s;go(s.level)}}catch{note('קובץ הגיבוי אינו תקין')}finally{$('file').value=''}};
render();
new ResizeObserver(()=>{if(!busy)stage.reset()}).observe($('stage'));
