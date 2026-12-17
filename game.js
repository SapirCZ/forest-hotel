const key='ruti-forest-hotel-v1', fresh=()=>({level:0,unlocked:0,counts:{},stars:0});
let state=fresh(), muted=false, busy=false, timer, mic, ctx, last='', mode;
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
function stop(){if(mic){const m=mic;mic=null;m.abort()}$('mic').textContent='🎙 אני אומרת'}
function say(w){
 stop();
 if(!window.speechSynthesis){$('status').textContent='אפשר לשחק גם בלי קול';return}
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
 $('prop').src='art/'+(w==='stop'?'bell':obj==='pool'?'ring':obj)+'.webp';
 $('where').textContent='שלב '+(state.level+1)+'  ·  '+p+'  ▾';
}
function progress(){
 $('steps').innerHTML=Array.from({length:level()[1]},(_,i)=>'<span class="'+(i<count()?'lit':'')+'">★</span>').join('');
 $('steps').setAttribute('aria-label',count()+' מתוך '+level()[1]);
 $('hero').style.left=(6+9*count()/level()[1])+'%';
 $('album').textContent='⭐ '+state.stars;
}
function render(auto=false){
 clearTimeout(timer);busy=false;stop();$('reward').textContent='';scene();progress();
 const [w,n,g,p,task]=level(),meaning=words[w][0],i=count();
 $('mission').textContent=task;$('choices').replaceChildren();
 $('sound').textContent=muted?'🔇':'🔊';
 $('mic').disabled=false;$('listen').onclick=()=>say(w);
 if(i===n){
 $('target').textContent=w;$('mission').textContent=state.level===49?'רותי, כל המלון חוגג איתך! 🏆':'כל הכבוד, רותי!';
 $('status').textContent=meaning+' · '+state.stars+' כוכבים';$('mic').disabled=true;
 if(state.level<49)button('choices','ממשיכות יחד',()=>go(state.level+1));
 else button('choices','האלבום שלי ⭐',album);
 button('choices','שוב',replay);return
 }
 mode=['english','meaning','letter','english','meaning','letter','english'][i];
 let choices,correct,question,tip;
 let pool=shuffle([...new Set(plan.slice(0,state.level).map(p=>p[0]).filter(x=>x!==w))]);
 pool.push(...shuffle(Object.keys(words).filter(x=>x!==w&&!pool.includes(x))));
 let others=shuffle(pool.slice(0,Math.max(2,Math.min(6,state.level)))).slice(0,state.level<3?1:2);
 if(mode==='letter'){
 let j=i===2?0:w.length-1;correct=w[j];question=w.slice(0,j)+'＿'+w.slice(j+1);tip='איזו אות חסרה?';
 choices=[correct,...shuffle([...new Set('aeioubcdfghlmnprstwy')].filter(x=>x!==correct)).slice(0,2)]
 }else{
 let en=mode==='english';correct=en?w:meaning;question=en?meaning:w;
 tip=en?'לחצי על הרמקול ובחרי מילה באנגלית':'מה פירוש המילה?';
 choices=[correct,...others.map(x=>en?x:words[x][0])]
 }
 $('target').textContent=question;$('status').textContent=tip;
 shuffle(choices).forEach(x=>{let b=button('choices',x,()=>{
 if(busy)return;stop();
 if(x===correct){b.classList.add('win');accept()}
 else{b.classList.add('miss');b.disabled=true;$('status').textContent='נסי שוב 💛  '+w+' = '+meaning;if(!muted)say(w);animate(b,[0,-6,6,0].map(v=>({transform:'translateX('+v+'px)'})),300)}
 });b.dir='auto'});
 animate($('choices'),[{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],240);
 if(auto&&!muted)say(w);save()
}
function accept(){
 let [w,n]=level();if(busy||count()>=n)return;
 busy=true;stop();state.counts[state.level]=count()+1;
 const done=count()===n;
 if(done){state.stars=Math.max(state.stars,state.level+1);state.unlocked=Math.max(state.unlocked,Math.min(plan.length-1,state.level+1))}
 save();progress();chime(done);
 if(!muted)say(w);
 $('status').textContent=w+' = '+words[w][0];$('reward').textContent=done?'⭐ כל הכבוד, רותי!':['Great!','Amazing!','Yes!'][count()%3];
 let moves=/jump|climb|fly/.test(w)?['translateY(-38%) rotate(8deg)']:/sit|sleep|hide/.test(w)?['translateY(15%) scale(.76)']:/swim|slide/.test(w)?['translateX(12%) rotate(24deg)']:['rotate(-10deg) translateY(-9%)','rotate(10deg)'];
 animate($('hero'),['none',...moves,'none'].map(transform=>({transform})),670);
 animate($('guest'),[{transform:'none'},{transform:'translateY(-12%)'},{transform:'none'}],550);
 if(done&&!reduced)for(let i=0;i<24;i++){
 let a=document.createElement('span');a.textContent=['🌸','⭐','✨'][i%3];a.style.cssText='position:absolute;left:48%;top:52%;pointer-events:none';$('scene').append(a);
 animate(a,[{transform:'scale(.3)'},{transform:'translate('+(Math.random()*96-48)+'cqw,-'+Math.random()*50+'cqh)'},{transform:'translate('+(Math.random()*100-50)+'cqw,50cqh) rotate(300deg)',opacity:0}],1300);setTimeout(()=>a.remove(),1310)
 }
 timer=setTimeout(()=>{if(done&&state.level<49&&state.level+1===state.unlocked)state.level++;render(done&&count()===0)},done?1650:1150)
}
function go(i){if(i<0||i>state.unlocked)return;$('panel').close();state.level=i;save();render(true)}
function replay(){state.counts[state.level]=0;go(state.level)}
function panel(title){stop();$('title').textContent=title;$('content').replaceChildren();$('panel').showModal();$('panel').scrollTop=0}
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
$('sound').onclick=()=>{muted=!muted;save();$('sound').textContent=muted?'🔇':'🔊';if(muted)window.speechSynthesis?.cancel();else say(level()[0])};
$('spell').onclick=()=>{
 if(busy)return;let w=level()[0];panel(w+' · '+words[w][0]);note(sounds[w]);let row=document.createElement('div');row.dir='ltr';$('content').append(row);
 for(let l of w.toUpperCase()){let b=button('content',l,()=>say(l));b.innerHTML=l+'<br>'+alphabet[l];row.append(b)}
 button('content','לשמוע שוב',()=>say(w));button('content','חזרה למשחק',()=>$('panel').close())
};
function record(){
 $('panel').close();window.speechSynthesis?.cancel();
 try{
 const R=window.SpeechRecognition||window.webkitSpeechRecognition,m=mic=new R();m.lang='en-US';m.maxAlternatives=5;
 $('mic').textContent='עצירה ◼';$('status').textContent='אמרי את המילה באנגלית';
 m.onresult=e=>{if(mic!==m)return;stop();if(Array.from(e.results[0]).some(a=>a.transcript.toLowerCase().split(/[^a-z]+/).includes(level()[0])))accept();else $('status').textContent='נסי שוב או בחרי תשובה'};
 m.onerror=()=>{if(mic===m){stop();$('status').textContent='לא שמעתי, אפשר לבחור תשובה'}};
 m.onend=()=>{if(mic===m)stop()};m.start()
 }catch{mic=null;stop();$('status').textContent='אין זיהוי קולי כאן, בחרי תשובה'}
}
let agreed=false;
$('mic').onclick=()=>{
 if(busy)return;if(mic){stop();$('status').textContent='בחרי תשובה';return}
 if(agreed)return record();
 panel('תרגול דיבור עם הורה');note('זיהוי הדיבור של הדפדפן עשוי לשלוח שמע לעיבוד בשרת. אפשר לשחק גם בלי מיקרופון.');
 button('content','אישור הורה והפעלת מיקרופון',()=>{agreed=true;record()});button('content','בלי מיקרופון',()=>$('panel').close())
};
$('settings').onclick=()=>{
 if(busy)return;panel('משחק והורים');note('עזרי לחברים במלון ובחרי תשובה או אמרי את המילה באנגלית. לחצי על הרמקול כדי לשמוע ועל הכוכבים כדי לחזור לשלבים שכבר פתחת.');
 button('content','לתרגל שוב',replay);button('content','אישור הורה לתשובה',()=>{$('panel').close();accept()});
 note('ההתקדמות נשמרת בדפדפן הזה. כדי לעבור למכשיר אחר, שמרו גיבוי וטענו אותו שם.');
 button('content','שמירת גיבוי',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='ruti-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
 button('content','טעינת גיבוי',()=>$('file').click());
 button('content','איפוס המשחק',()=>{if(confirm('למחוק את ההתקדמות ולהתחיל מחדש?')){state=fresh();go(0)}})
};
$('file').onchange=async e=>{try{let s=read(JSON.parse(await e.target.files[0].text()));if(confirm('להחליף את ההתקדמות בגיבוי?')){state=s;go(s.level)}}catch{note('קובץ הגיבוי אינו תקין')}finally{$('file').value=''}};
render();
