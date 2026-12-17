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
 function puppet(p){
  const {x,y,S,tilt,arms,legs,head,face,sit,swim,spin}=p,a=assets.rabbit;
  c.save();c.translate(x,y);c.scale(S*face*spin,S);c.translate(0,-145+sit);c.rotate(tilt);c.translate(-94,-195);
  const cream=c.createLinearGradient(0,165,0,265);cream.addColorStop(0,'#fff6dc');cream.addColorStop(1,'#e9b48f');
  function arm(i){
   const [dx,dy]=arms[i],sx=i?132:61,sy=190;
   const ex=sx+dx*.52+(i?9:-8),ey=sy+dy*.47+11;
   for(const [width,color] of [[27,'#b57868'],[23,cream]]){
    line(sx,sy,ex,ey,width,color);line(ex,ey,sx+dx,sy+dy,width,color)
   }
   oval(sx+dx,sy+dy,14,15,'#fff0d6');oval(sx,sy,22,23,'#a678b2');oval(sx-4,sy-6,14,12,'#c59acd');
  }
  for(let i=0;i<2;i++){
   let fx=i?115:72,[dx,dy]=legs[i];line(fx,279,fx+dx,318+dy-sit,23,'#ecc59e');
   oval(fx+dx+6,327+dy-sit,25,11,'#643e70');oval(fx+dx+6,323+dy-sit,24,11,'#a87db1');oval(fx+dx+12,317+dy-sit,6,5,'#ffcf5c')
  }
  arm(1);
  oval(96,201,43,47,'#8d609c');oval(98,198,34,33,'#bd93ce');
  if(a.naturalWidth){
   c.save();c.beginPath();c.moveTo(0,221);c.lineTo(65,212);c.lineTo(145,218);c.lineTo(189,240);c.lineTo(189,300);c.lineTo(0,300);c.clip();
   c.drawImage(a,0,0);c.restore()
  }
  oval(95,224,48,10,'#895383');oval(98,222,47,7,'#edb569');
  icon('🌸',92,218,25);
  c.save();c.translate(100,163);c.rotate(head);c.translate(-100,-163);
  if(a.naturalWidth){c.beginPath();c.moveTo(0,0);c.lineTo(189,0);c.lineTo(189,148);c.lineTo(124,160);c.lineTo(102,171);c.lineTo(65,163);c.lineTo(0,170);c.closePath();c.clip();c.drawImage(a,0,0)}
  c.restore();arm(0);c.restore()
 }
 function water(x,y,s,t,u,moving){
  // The swimmer stays partly below a fixed waterline. Two arms alternate recovery strokes.
  let k=2*pi*2*u, bob=sin(k)*s*.02;
  oval(x-s*.12,y,s*.44,s*.053,'#157f975e');
  c.save();c.beginPath();c.rect(0,0,canvas.width,y+s*.028);c.clip();
  c.translate(x,y+bob);c.scale(s/340,s/340);
  for(let i=0;i<2;i++){
   let a=k+i*pi;
   line(-93,2,-161,6+sin(a)*21,19,'#ffe6cf');oval(-161,6+sin(a)*21,18,10,'#a670b0')
  }
  oval(-68,7,72,34,'#9257a3');oval(-79,-5,49,16,'#c799da');
  function stroke(a){let hx=-22+86*cos(a),hy=4-56*sin(a);line(-24,8,hx,hy,21,'#efc7a7');oval(hx,hy,15,11,'#ffefd8')}
  stroke(k+pi);c.rotate(.09+sin(k)*.04);
  if(assets.rabbit.naturalWidth)c.drawImage(assets.rabbit,0,0,189,161,-100,-163,189,161);
  stroke(k);c.restore();
  for(let i=0;i<4;i++){
   let v=(u*3+i*.25)%1;
   c.strokeStyle='rgba(241,255,255,'+(1-v)+')';c.lineWidth=2;
   c.beginPath();c.ellipse(x-s*(.08+.24*v),y+s*.02,s*(.23+.18*v),s*(.022+.039*v),0,0,pi);c.stroke()
  }
  if(moving)for(let i=0;i<16;i++){
   let v=(u*4+i/16)%1;
   oval(x+s*(i%2?-.41-v*.17:.14+v*.15),y-s*(.05+.025*(i%5))*4*v*(1-v),s*.013,s*.021,'#dcffff',v)
  }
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
   const y=.635*H;
   for(let i=1;i<=n;i++)art('ring',W*(.215+i*.51/n),y-s*.09,s*.115);
   water(W*(.215+.51*ratio),y,s,t,u,t<1);return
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
  puppet(p);front()
 }
 function tick(now){
  const t=cap((now-start)/ms);draw(t);frame=t<1?requestAnimationFrame(tick):0
 }
 return {
  reset(){ready=true;cancelAnimationFrame(frame);frame=0;canvas.setAttribute('aria-label','הארנבונת · '+words[level()[0]][0]);draw(1)},
  play(){ms=reduced?240:({jump:1380,swim:1650,run:1200,slide:1400}[level()[0]]||1280);start=performance.now();cancelAnimationFrame(frame);if(reduced)draw(1);else frame=requestAnimationFrame(tick);return ms}
 }
})();
