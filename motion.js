// All positions are measured in scene pixels. The puppet uses a 189 x 340 artboard.
const stage=(()=>{
 const canvas=$('stage'),c=canvas.getContext('2d'),assets={},pi=Math.PI;
 const sin=Math.sin,cos=Math.cos,cap=x=>Math.max(0,Math.min(1,x)),ease=x=>cap(x)**2*(3-2*cap(x));
 let start=0,ms=0,frame=0,ready=false;
 for(const name of 'rabbit log stones bell tree book bag door flag ring fruit flower'.split(' ')){
  let a=assets[name]=new Image();a.onload=()=>{if(ready&&!frame)draw(1)};a.src='art/'+name+'.webp'
 }
 function oval(x,y,a,b,fill,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,2*pi);c.fillStyle=fill;c.fill()}
 function line(x,y,u,v,width,color){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function icon(s,x,y,size,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#fff';c.direction='ltr';c.textAlign='center';c.textBaseline='middle';c.font=size+'px "Apple Color Emoji","Segoe UI Emoji",sans-serif';c.fillText(s,0,0);c.restore()}
 function art(name,x,y,h,width){
  let a=assets[name];if(!a?.naturalWidth)return;
  let w=width||h*a.width/a.height;c.drawImage(a,x-w/2,y-h,w,h)
 }
 // Separate the painted details of the supplied rabbit at their natural seams.
 // All paths below are in the original illustration's 189 x 340 coordinates.
 const parts={
  head:'M0 0H189V152L121 162Q112 170 90 168Q76 162 65 169H0Z',
  sleeve:'M62 198C54 174 69 158 87 170Q98 179 99 190Q84 188 78 202Q70 203 62 198Z',
  paw:'M84 196Q91 191 98 194L121 214Q137 224 128 233Q118 241 111 231L108 221Q85 213 83 201Z',
  skirt:'M0 181H59L67 204L92 204L125 215L140 206L189 214V298L117 302L80 301L0 296Z',
  shoe:'M65 300L90 301L88 314Q103 323 102 338L57 340L57 315Z'
 };
 for(const k in parts)parts[k]=new Path2D(parts[k]);
 function piece(name){
  c.save();c.clip(parts[name]);c.drawImage(assets.rabbit,0,0);c.restore()
 }
 function around(x,y,angle,paint){
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);paint();c.restore()
 }
 function limb(x,y,dx,dy){
  // The puff sleeve turns at the shoulder and the forearm bends at the cuff.
  let angle=Math.atan2(dy,dx),span=Math.hypot(dx,dy),bend=Math.acos(cap(span/78));
  let a=angle+bend*.62,b=angle-bend*.24;
  c.save();c.translate(x,y);c.rotate(a-1.04);c.translate(-80,-183);piece('sleeve');c.restore();
  c.save();c.translate(x+cos(a)*16,y+sin(a)*16);c.rotate(b-.77);
  c.scale(Math.max(.66,Math.min(1.38,(span-12)/46)),1);c.translate(-90,-199);piece('paw');c.restore()
 }
 function shoe(x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-78,-319);
  c.drawImage(assets.rabbit,68,301,17,14,67,275,22,39);piece('shoe');c.restore()
 }
 function dress(){
  const a=assets.rabbit;
  piece('skirt');
  // Continue the original folds behind the moving paws.
  c.save();c.clip(new Path2D('M84 205L118 205L144 207L139 240Q124 248 105 235Z'));
  c.drawImage(a,60,215,40,31,81,205,67,42);c.restore();
  c.drawImage(a,100,178,25,34,75,175,56,39);
  c.drawImage(a,98,166,25,14,85,160,42,20);
  c.drawImage(a,68,203,10,8,68,202,64,8)
 }
 function puppet(p){
  const {x,y,S,tilt,arms,legs,head,face,sit,spin}=p,a=assets.rabbit;
  if(!a.naturalWidth)return;
  c.save();c.translate(x,y);c.scale(S*face*spin,S);c.translate(0,-145+sit);c.rotate(tilt);c.translate(-94,-195);
  if(p.rest){c.drawImage(a,0,0);c.restore();return}
  for(const i of [1,0]){
   let [dx,dy]=legs[i];
   const ankle=(i?107:77)+dx;
   const footY=319+dy-sit;
   const angle=Math.atan2(-dx,Math.max(24,footY-266));
   c.save();c.translate(ankle,footY);c.rotate(angle);
   c.drawImage(a,68,301,17,14,-10,-Math.hypot(dx,footY-266),21,Math.hypot(dx,footY-266)-6);
   c.restore();shoe(ankle,footY,angle*.55)
  }
  limb(132,184,...arms[1]);
  dress();
  around(100,163,head,()=>piece('head'));
  limb(78,183,...arms[0]);
  c.restore()
 }
 function water(x,y,s,t,u,moving){
  if(!assets.rabbit.naturalWidth)return;
  const scale=s/340,phase=4*pi*t,drive=sin(pi*t),kick=sin(phase*2)*drive;
  c.save();c.translate(x,y);c.scale(scale,scale);
  oval(-57,5,139,17,'#0068754d');
  // Behind the shoulders the skirt trails along the surface; the feet kick independently.
  function swimmer(){
   c.save();c.translate(0,-15+5*cos(phase));
   for(let i of [-1,1]){
    let angle=i*kick*.42;
    shoe(-132-31*cos(angle),9+i*6-58*sin(angle),1.47+angle)
   }
   function arm(a){
    let reach=cos(a),lift=sin(a);
    limb(-20,10,88*reach,14-39*lift);
   }
   arm(phase+pi);
   c.save();c.translate(-19,9);c.rotate(1.47+kick*.055);c.scale(.6,1.02);c.translate(-96,-186);dress();c.restore();
   c.save();c.rotate(.17+sin(phase)*.055);c.translate(-99,-152);piece('head');c.restore();
   arm(phase);c.restore()
  }
  swimmer();
  // Refraction, a bright meniscus, and a wake following the stroke.
  c.save();c.beginPath();c.moveTo(-206,65);c.lineTo(-206,1);
  for(let i=-206;i<=96;i+=4)c.lineTo(i,4*sin(i*.08+phase));
  c.lineTo(96,65);c.closePath();c.clip();
  const wash=c.createLinearGradient(0,-5,0,60);
  wash.addColorStop(0,'#3ad3d758');wash.addColorStop(.6,'#20bec7ad');wash.addColorStop(1,'#73eff115');
  oval(-53,4,149,55,wash);
  c.restore();
  for(let i=0;i<6;i++){
   let v=(u*3+i/6)%1;
   c.strokeStyle='rgba(238,255,255,'+(.9*(1-v))+')';c.lineWidth=2.8;
   c.beginPath();c.ellipse(-44-69*v,3,119+39*v,7+25*v,0,.03*pi,.91*pi);c.stroke()
  }
  if(moving)for(let i=0;i<29;i++){
   let v=(t*4+i/29)%1,tail=i%3!==0;
   let xx=tail?-147-72*v:48+45*v,yy=-(15+(i%7)*5)*4*v*(1-v)*drive;
   oval(xx,yy,2+i%3,3+i%4,i%2?'#e5ffff':'#79edea',v-.5)
  }
  c.restore()
 }
 function draw(t){
  const W=canvas.clientWidth,H=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
  if(!W||!H)return;
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  const [w,n,,,,obj]=level(),u=ease(t),j=Math.max(0,count()-1),f=count()?j+u:0,ratio=f/n;
  const beat=sin(pi*t),cycle=sin(4*pi*t),pulse=Math.abs(cycle),floor=H*.87,s=Math.min(H*.41,W*.425),S=s/340;
  let p={x:W*.245,y:floor,S,tilt:0,head:0,sit:0,spin:1,face:1,arms:[[39,54],[2,60]],legs:[[0,0],[0,0]]};
  let front=()=>{},X=W*.49,Y=floor;
  function reach(a=1){p.arms=[[38+53*a,54-55*a],[6+55*a,55-53*a]]}
  function stride(speed=1){
   let l=sin(2*pi*t*speed)*beat;
   p.legs=[[l*43,-Math.max(0,l)*25],[-l*43,Math.min(0,l)*25]];
   p.arms=[[15-57*l,50],[15+57*l,50]];p.y-=Math.abs(l)*s*.045
  }
  if(w==='swim'){
   const y=.614*H;
   for(let i=1;i<=n;i++)art('ring',W*(.297+i*.435/n),y-s*.165,s*.13);
   water(W*(.297+.435*ratio),y,s*1.19,t,u,t<1);return
  }
  switch(w){
   case 'jump':{
    const v=cap((t-.14)/.68),air=4*v*(1-v),dir=j%2?-1:1;
    const stones=obj==='stones',step=stones?(.13+.575*(j+v)/n):(.185+.485*(dir===1?v:1-v));
    p.x=W*step;p.face=stones?1:dir;
    let lift=Math.min(H*.29,s*.82)*(stones?.58:1);
    p.y-=air*lift;
    p.sit=24*(sin(pi*cap(t/.14))+sin(pi*cap((t-.82)/.18)));
    p.tilt=-.15*air*dir;p.legs=[[-30*air,-29*air],[31*air,-18*air]];
    p.arms=[[38-98*air,55-91*air],[4+57*air,56-100*air]];
    if(stones){
     for(let i=1;i<=n;i++){let x=W*(.13+.575*i/n);oval(x,floor+2,W*.052,s*.036,'#795d55');oval(x,floor-1,W*.052,s*.03,'#dfc5a4');if(i<=f)oval(x,floor-3,W*.03,s*.01,'#fffbd0')}
    }else art('log',W*.428,floor,s*.34,W*.21);
    if(t>.82&&t<1)for(let i=-2;i<=2;i++)oval(p.x+i*s*.12*(t-.82)*5,floor-s*.065*sin((t-.82)*pi/.18),3,2,'#fff3bf');
    break
   }
   case 'walk':case 'run':case 'stop':
    p.x=W*(.16+ratio*.275);stride(w==='run'?4:2);p.tilt=(w==='stop'?-.18:w==='run'?.19:.05)*beat;
    art(w==='stop'?'bell':obj,W*.568,floor,s*(w==='walk'?.71:.44));break;
   case 'open':case 'close':{
    p.x=W*.32;reach(beat);let q=w==='open'?ratio:1-ratio;
    oval(X,floor-.39*s,s*.295,s*.42,'#6f4635');oval(X,floor-.39*s,s*.25,s*.39,'#ffd778');
    art('door',X+s*.29*q,floor,s*.84,s*.63*(1-.90*q));break
   }
   case 'sit':case 'sleep':case 'wake':{
    let q=w==='wake'?1-ratio:ratio;
    if(w==='sit'){art('book',X,floor,s*.35);p.sit=64*q;p.legs=[[48*q,0],[55*q,0]]}
    else{oval(W*.31,floor,s*.55,s*.105,'#da92ae');p.x=W*(.235+.12*q);p.y-=s*.14*q;p.tilt=-1.34*q;p.head=-.15*q;if(q>.45)icon('💤',W*.2,floor-s*.65,s*.16)}
    break
   }
   case 'climb':case 'fly':case 'slide':{
    let descend=w==='slide';p.x=W*(.18+ratio*(w==='climb'?.15:.47));p.y-=H*.27*(descend?1-ratio:ratio);
    if(w==='climb'){art('tree',W*.41,floor,s*1.45);stride(2);p.arms=[[39,-50+24*cycle],[35,-50-24*cycle]]}
    if(descend){line(.18*W,floor-H*.27,.65*W,floor,14,'#df6770');line(.18*W,floor-H*.27,.65*W,floor,7,'#ffc65d');p.sit=45;p.legs=[[45,0],[56,0]];p.tilt=-beat*.25}
    if(w==='fly'){p.arms=[[-75,55*cycle],[75,55*cycle]];p.y-=beat*s*.12}
    break
   }
   case 'turn':case 'dance':case 'wave':case 'clap':case 'sing':{
    if(w==='turn'){p.spin=cos(2*pi*u);p.x+=s*.34*beat}
    if(w==='dance'){p.tilt=cycle*.32;p.y-=s*.105*pulse;p.arms=[[-60,50*cycle],[60,-50*cycle]];p.legs=[[cycle*26,0],[-cycle*26,0]]}
    if(w==='wave')p.arms[0]=[35-70*beat+cycle*30,55-125*beat];
    if(w==='clap'){let q=pulse;p.arms=[[8+42*q,16], [20-41*q,16]];p.head=.11*q}
    if(w==='sing'){p.head=-beat*.19;p.arms[0]=[52,-30];front=()=>icon('🎤',p.x+s*.1,p.y-s*.51,s*.17,-.4)}
    if(w==='sing'||w==='dance'||w==='clap')for(let i=0;i<3;i++)icon(i%2?'🎶':'🎵',W*.48+i*s*.12,floor-s*(.57+.15*i+.08*cycle),s*.13);
    break
   }
   case 'throw':case 'catch':{
    p.x=W*.24;let q=w==='throw'?u:1-u;
    reach(1-Math.abs(.5-u));p.arms[0]=[78,-32*beat];
    front=()=>icon('🏐',W*(.35+.41*q),floor-s*(.49+.58*4*q*(1-q)),s*.19,6*q);break
   }
   case 'push':case 'pull':case 'carry':case 'give':case 'take':{
    let q=['pull','take'].includes(w)?1-ratio:ratio;
    p.x=W*(.155+.31*q);stride(1);reach();p.tilt=beat*(w==='pull'?-.16:.14);
    front=()=>{
     let x=p.x+s*.33;
     if(w==='give')icon('🥗',x+.08*W*q,floor-s*.41,s*.23);
     else if(w==='push'||w==='pull'){icon('🛒',x,floor-s*.27,s*.54);art('bag',x,floor-s*.26,s*.25)}
     else art('bag',x,floor-s*.17,s*.34)
    };break
   }
   case 'hide':case 'find':case 'pick':case 'plant':case 'build':{
    if(w==='hide'){p.x+=W*.23*ratio; p.sit=60*ratio;front=()=>art('tree',W*.48,floor,s*1.23);break}
    p.x=W*(.16+.34*ratio);p.sit=68*beat;p.tilt=beat*.47;reach(beat);
    front=()=>{
     if(w==='build'){
      for(let i=0;i<n;i++)if(f>i)icon('🧱',W*.57,floor-s*(.065+i*.128+(1-cap(f-i))*.34),s*.172)
     }else for(let i=1;i<=n;i++){
      let a=cap(f-i+1),x=W*(.25+.34*i/n);
      if(w==='pick')art('flower',x-W*.06*a,floor-s*.26*a,s*.24*(1-.6*a));
      else if(w==='plant')art('flower',x,floor,s*.29*a);
      else{icon('🌿',x,floor-s*.08,s*.18);if(a)art('flower',x,floor-s*.06,s*.28*a)}
     }
    };break
   }
   case 'look':case 'listen':
    p.head=beat*(w==='look'?.23:-.24);p.tilt=.12*beat;
    if(w==='look'){art('flower',X,floor,s*.44);front=()=>icon('🔍',p.x+s*.22,floor-s*(.58-.16*beat),s*.24)}
    else{p.arms[0]=[0,-57*beat];icon('🎶',X,floor-s*(.6+.09*cycle),s*.22)}
    break;
   case 'eat':case 'drink':case 'pour':case 'cut':case 'mix':case 'wash':{
    p.x=W*.28;X=p.x+s*.36;Y=floor-s*.31;reach();p.head=beat*.15;
    line(X,Y,X,floor-6,s*.12,'#a05b38');line(X-s*.23,Y,X+s*.23,Y,s*.063,'#743a23');line(X-s*.23,Y-4,X+s*.23,Y-4,s*.05,'#ecac62');
    if(w==='drink'||w==='eat'){p.arms[0]=[80-29*beat,27-65*beat];p.head=-beat*.14}
    if(w==='cut')p.arms[0]=[98,21-42*pulse];
    if(w==='mix'||w==='wash')p.arms[0]=[105+24*cycle,-6+12*cos(4*pi*t)];
    front=()=>{
     if(w==='eat'||w==='drink')icon(w==='eat'?'🍎':'🥛',X-s*.225*beat,Y-s*(.12+.16*beat),s*.18,-beat*.66);
     if(w==='pour'){
      icon('🥛',X,Y-s*.12,s*.19);icon('🫗',X-s*.11,Y-s*.4,s*.22,.4*beat);
      if(beat>.3)line(X,Y-s*.34,X,Y-s*.16,s*.018,'#f6a83f')
     }
     if(w==='mix'||w==='wash'){
      icon('🥗',X,Y-s*.135,s*.29,cycle*.12);
      if(w==='mix')icon('🥄',X+s*.08*cycle,Y-s*.26,s*.21,-.85+cycle*.38);
      else for(let i=0;i<4;i++)icon('💧',X+s*(i-2)*.055,Y-s*(.22+.19*((t*3+i*.25)%1)),s*.065)
     }
     if(w==='cut'){
      for(let i=0;i<n;i++)icon(i<f?'🍉':'🍎',X+(i-(n-1)/2)*s*.072,Y-s*.094,s*.11);
      icon('🔪',X+s*.072*(j-(n-1)/2),Y-s*(.15+.13*pulse),s*.22)
     }
    };break
   }
   default:art(obj,X,floor,s*.4)
  }
  if(w!=='climb'&&w!=='slide')oval(p.x,floor,s*.18,s*.027,'#63351845');
  p.rest=(t===1||t===0)&&!['climb','fly','slide','sleep','sit','hide','push','pull','carry','give','take','drink','mix','wash','cut','pour','sing'].includes(w);
  puppet(p);front()
 }
 function tick(now){
  const t=cap((now-start)/ms);draw(t);frame=t<1?requestAnimationFrame(tick):0
 }
 return {
  reset(){ready=true;cancelAnimationFrame(frame);frame=0;canvas.setAttribute('aria-label','הארנבונת · '+words[level()[0]][0]);draw(1)},
  play(){ms=reduced?240:({jump:1380,swim:1950,run:1200,slide:1400}[level()[0]]||1280);start=performance.now();cancelAnimationFrame(frame);if(reduced)draw(1);else frame=requestAnimationFrame(tick);return ms}
 }
})();
