// 3D scenes behind each reel. window.Worlds = {make, slot, names}
(()=>{
const T=window.THREE;
// hex colours are sRGB; lighting wants linear. Scene backgrounds are cleared raw, so they keep the hex value.
if(T){const o=T.Color.prototype.setStyle;T.Color.prototype.setStyle=function(c){o.call(this,c);return this.convertSRGBToLinear()}}
const raw=c=>new T.Color().setHex(parseInt(c.length<6?c.slice(1).replace(/./g,'$&$&'):c.slice(1),16));
// one set of symbol outlines, used on the slot reels and as 3D objects
const poly=p=>{const s=new T.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
const SYM={
  heart(){const s=new T.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-.5,-.45,-1,-.1,-1,.38);s.bezierCurveTo(-1,.95,-.28,1.05,0,.48);s.bezierCurveTo(.28,1.05,1,.95,1,.38);s.bezierCurveTo(1,-.1,.5,-.45,0,-.9);return[s]},
  star(){return[poly([...Array(10)].map((_,i)=>{const a=i*Math.PI/5+Math.PI/2,r=i%2?.48:1;return[Math.cos(a)*r,Math.sin(a)*r]}))]},
  bolt(){return[poly([[.2,1],[-.62,-.12],[-.08,-.12],[-.25,-1],[.62,.24],[.08,.24]])]},
  tag(){const s=poly([[-.95,.1],[-.1,.95],[.85,.95],[.85,0],[0,-.9]]);const h=new T.Path();h.absarc(.5,.6,.15,0,7,false);s.holes.push(h);return[s]},
  bubble(){const s=new T.Shape();s.moveTo(-.7,.8);s.lineTo(.7,.8);s.quadraticCurveTo(1,.8,1,.5);s.lineTo(1,-.1);s.quadraticCurveTo(1,-.4,.7,-.4);s.lineTo(-.1,-.4);s.lineTo(-.6,-.95);s.lineTo(-.52,-.4);s.lineTo(-.7,-.4);s.quadraticCurveTo(-1,-.4,-1,-.1);s.lineTo(-1,.5);s.quadraticCurveTo(-1,.8,-.7,.8);return[s]},
  sword(){return[poly([[0,1.05],[.2,.8],[.2,-.25],[.58,-.25],[.58,-.48],[.14,-.48],[.14,-1],[-.14,-1],[-.14,-.48],[-.58,-.48],[-.58,-.25],[-.2,-.25],[-.2,.8]])]},
  bulb(){const s=new T.Shape();s.moveTo(-.3,-.45);s.bezierCurveTo(-.35,-.1,-.75,0,-.75,.42);s.bezierCurveTo(-.75,1.25,.75,1.25,.75,.42);s.bezierCurveTo(.75,0,.35,-.1,.3,-.45);s.closePath();return[s,poly([[-.3,-.56],[.3,-.56],[.3,-.72],[-.3,-.72]]),poly([[-.22,-.82],[.22,-.82],[.12,-1],[-.12,-1]])]},
  bell(){const s=new T.Shape();s.moveTo(-.9,-.55);s.quadraticCurveTo(-.6,-.35,-.6,.1);s.bezierCurveTo(-.6,1.15,.6,1.15,.6,.1);s.quadraticCurveTo(.6,-.35,.9,-.55);s.closePath();const c=new T.Shape();c.absarc(0,-.76,.2,0,7,false);return[s,c]}};
const OF={tea:'bubble',wholesome:'heart',ad:'tag',quest:'sword',reveal:'star',edu:'bulb',twist:'bolt',action:'bell'};
const ORDER=Object.keys(OF),INK={tea:'#ff3f9a',wholesome:'#ff2d3f',ad:'#ff6a00',quest:'#2438ff',reveal:'#ffb400',edu:'#00a36c',twist:'#8a2be2',action:'#e0101f'};
const std=(c,r=.3,m=0,e)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...(e?{emissive:e,emissiveIntensity:1}:{})});
const glow=c=>new T.MeshBasicMaterial({color:c});
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const extr=(name,m,size=1,d=.35)=>{const g=new T.ExtrudeGeometry(SYM[name](),{depth:d,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:4,curveSegments:14});g.translate(0,0,-d/2);const o=new T.Mesh(g,m);o.scale.setScalar(size);return o};
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;t.encoding=T.sRGBEncoding;return t};
const word=(s,fg,bg,w=1024,h=256,font='Anton')=>tex(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let f=h*.8;x.font=`${f}px ${font},Impact,sans-serif`;const m=x.measureText(s).width;if(m>w*.9)f*=w*.9/m;x.font=`${f}px ${font},Impact,sans-serif`;x.fillText(s,w/2,h*.54)});
const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Claude's little mascot for this app: an envelope with legs
const hero=(body,flap)=>{const g=new T.Group();add(g,box(1.3,.9,.4),std(body,.35));const f=new T.Mesh(new T.ExtrudeGeometry(poly([[-.65,.45],[.65,.45],[0,-.12]]),{depth:.06,bevelEnabled:false}),std(flap,.35));f.position.z=.2;g.add(f);const b=f.clone();b.rotation.y=Math.PI;b.position.z=-.2;g.add(b);
  g.legs=[-.3,.3].map(x=>{const p=new T.Group();p.position.set(x,-.42,0);add(p,box(.16,.5,.16),std('#1b1014'),0,-.25,0);add(p,box(.24,.14,.42),std('#fff'),0,-.52,-.08);g.add(p);return p});return g};
const run=(h,t)=>h.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*13+i*Math.PI)*.95);

const W={
// ---- brainrot: original arcade games
runner(s,cam,r,q,o){const [sky,floor,a,b]=q;s.background=raw(sky);s.fog=new T.Fog(sky,16,62);
  const ft=tex(256,256,(x)=>{x.fillStyle=floor;x.fillRect(0,0,256,256);x.fillStyle=a;x.fillRect(0,0,9,256);x.fillRect(247,0,9,256);x.fillStyle='#fff';[85,170].forEach(v=>x.fillRect(v-3,0,6,130))});ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(1,16);
  const fl=add(s,new T.PlaneGeometry(7,100),new T.MeshStandardMaterial({map:ft,roughness:.35}),0,0,-38);fl.rotation.x=-Math.PI/2;
  const L=90,mv=[],put=(m,z)=>{m.z0=z;mv.push(m);s.add(m)};
  for(let i=0;i<26;i++){const h=3+r()*9,g=new T.Group();add(g,box(2.6,h,3),std([a,b,'#fff6ea',floor][i%4],.4),0,h/2,0);if(i%3==0){const w=add(g,new T.PlaneGeometry(3.6,1.3),new T.MeshBasicMaterial({map:word(o.big,'#fff','#140a0d',512,180)}),i%2?-1.35:1.35,2.2,0);w.rotation.y=i%2?-Math.PI/2:Math.PI/2}g.position.x=i%2?5.6:-5.6;put(g,-i*L/26)}
  const cg=new T.CylinderGeometry(.42,.42,.12,22),cm=std('#ffc400',.18,.85,'#5a3000');
  for(let i=0;i<30;i++){const c=new T.Mesh(cg,cm);c.rotation.x=Math.PI/2;c.position.set((Math.floor(i/5)*2%3-1)*2.2,.95,0);c.coin=1;put(c,-i*3)}
  for(let i=0;i<7;i++){const g=new T.Group();add(g,box(1.9,1,.4),std(i%2?b:'#fff',.4),0,.6,0);add(g,box(1.9,.28,.42),std('#e0101f',.4),0,.6,0);g.position.x=((i*2+1)%3-1)*2.2;put(g,-8-i*13)}
  const h=hero('#fff6ea',a);s.add(h);cam.position.set(0,4.1,7.6);cam.lookAt(0,2.1,-6);
  return t=>{const d=t*15;ft.offset.y=d/(100/16)%1;mv.forEach(m=>{m.position.z=((m.z0+d)%L+L)%L-L+8;if(m.coin)m.rotation.z=t*5});const ln=Math.sin(t*1.15);h.position.x+=(Math.round(ln*1.4)*2.2-h.position.x)*.14;const j=Math.max(0,Math.sin(t*2.3));h.position.y=1.05+j*1.5;h.rotation.set(j>.1?-t*6%6.28*0:0,Math.PI,Math.sin(t*4)*.08);run(h,t)}},
parkour(s,cam,r,q,o){const [sky,lava,a,b]=q;s.background=raw(sky);s.fog=new T.Fog(sky,18,60);
  const lt=tex(128,128,x=>{x.fillStyle=lava;x.fillRect(0,0,128,128);for(let i=0;i<40;i++){x.fillStyle=i%2?'#ffd21f':'#c21500';x.fillRect((r()*16|0)*8,(r()*16|0)*8,16,8)}});lt.magFilter=T.NearestFilter;lt.wrapS=lt.wrapT=T.RepeatWrapping;lt.repeat.set(14,14);
  const l=add(s,new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({map:lt}),0,-5,-30);l.rotation.x=-Math.PI/2;
  const grain=c=>{const t=tex(16,16,x=>{x.fillStyle=c;x.fillRect(0,0,16,16);for(let i=0;i<90;i++){x.fillStyle=i%2?'rgba(255,255,255,.16)':'rgba(0,0,0,.2)';x.fillRect(r()*16|0,r()*16|0,1,1)}});t.magFilter=T.NearestFilter;return new T.MeshStandardMaterial({map:t,roughness:.9})};
  const ms=[grain(a),grain(b),grain('#f4e7d3'),grain('#8b5a3c')],N=26,P=[];for(let i=0;i<N;i++){const p=[Math.sin(i*1.7+r())*2.4,Math.sin(i*.9)*1.1];P.push(p);const n=1+(r()*2|0);for(let k=0;k<n;k++)add(s,box(1.5,1.5,1.5),ms[(i+k)%4],p[0]+k*1.5*(i%2?1:-1),p[1]-.75,-i*4);if(i%4==2)add(s,box(1.1,5,1.1),ms[3],p[0],p[1]-4,-i*4)}
  const sg=add(s,new T.PlaneGeometry(9,2.6),new T.MeshBasicMaterial({map:word(o.big,'#140a0d','#fff',1024,300)}),0,6.4,-26);const h=hero('#fff6ea',a);s.add(h);
  return t=>{lt.offset.set(Math.sin(t*.3)*.2,t*.04);const u=t*1.5%(N-2),i=u|0,f=u-i,e=f<.22?0:(f-.22)/.78,A=P[i],B=P[i+1];h.position.set(A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e+Math.sin(e*Math.PI)*1.9+.9,-(i+e)*4);h.rotation.set(e*Math.PI*2*(i%3==0?-1:0),Math.PI+Math.atan2(-(B[0]-A[0]),4),0);run(h,t);const k=-u*4;cam.position.set(Math.sin(t*.4)*1.5,4.6,k+8.5);cam.lookAt(0,1.2,k-4);sg.position.z=k-22}},
slicer(s,cam,r,q,o){const [sky,tbl,a,b]=q;s.background=raw(sky);const c=[a,'#fff6ea',b,'#ffc400',tbl];
  add(s,box(40,1,14),std(sky,.5),0,-2.1,0);add(s,box(14,.5,5),std('#f0d2a0',.6),0,-1.4,0);
  const ls=[],g=new T.CylinderGeometry(1.35,1.35,.5,44),ig=new T.CylinderGeometry(.9,.9,.52,32),ig2=new T.CylinderGeometry(.42,.42,.54,28);for(let i=0;i<16;i++){const p=new T.Group();add(p,g,std(c[i%5],.28));add(p,ig,std(c[(i+1)%5],.28));add(p,ig2,std(c[(i+2)%5],.28));p.rotation.z=Math.PI/2;s.add(p);ls.push(p)}
  const kn=new T.Group();add(kn,box(.07,2.4,5),std('#e9eef2',.08,1),0,1.2,0);add(kn,box(.34,.8,2),std('#e0101f',.3),0,2,3.2);s.add(kn);
  cam.position.set(6.4,3.9,6.2);cam.lookAt(1,.1,0);
  return t=>{const u=t*1.7,k=Math.floor(u),f=u-k,adv=f<.45?f/.45:1;ls.forEach((p,i)=>{let n=((i-k)%16+16)%16;if(n>=13){const age=(15-n)+f;p.position.set(1.6+age*1.35,.2-Math.min(1,age*1.6)*.95,0);p.rotation.set(0,0,Math.PI/2-Math.min(1,age*1.6)*Math.PI/2)}else{p.position.set(1.02-(n+1-adv)*.5,.2,0);p.rotation.set(0,0,Math.PI/2)}});kn.position.set(1.3,f<.5?2.2:f<.64?2.2-(f-.5)/.14*3.3:-1.1+(f-.64)/.36*3.3,0)}},
plinko(s,cam,r,q,o){const [sky,wall,a,b]=q;s.background=raw(sky);add(s,box(9,16,.5),std(wall,.45),0,0,-.8);[-4.4,4.4].forEach(x=>add(s,box(.4,16,1.8),std(a,.3),x,0,0));
  const bg=add(s,new T.PlaneGeometry(8,3.4),new T.MeshBasicMaterial({map:word(o.big,sky,wall,1024,440)}),0,.4,-.53),P=[],pg=new T.CylinderGeometry(.17,.17,1.1,14),pm=std('#fff6ea',.15,.2);
  for(let y=0;y<9;y++)for(let x=0;x<6+(y%2);x++){const X=(x-(5+y%2)/2)*1.32,Y=5.4-y*1.3;P.push([X,Y]);const m=add(s,pg,pm,X,Y,0);m.rotation.x=Math.PI/2}
  for(let i=0;i<6;i++)add(s,box(.16,1.8,1.4),std('#ffc400',.25,.4),(i-2.5)*1.46,-6.8,0);
  const sg=new T.SphereGeometry(.4,24,18),B=[...Array(26)].map((_,i)=>{const m=add(s,sg,std([b,'#ffc400',a,'#fff'][i%4],.12),0,0,0);return{m,x:(r()-.5)*4,y:8+i*.75,vx:0,vy:0}});
  cam.position.set(1.3,.6,16.5);cam.lookAt(0,-.2,0);let lt=0;
  return t=>{let d=Math.min(.05,Math.max(0,t-lt));lt=t;for(let n=0;n<2;n++){const h=d/2;B.forEach(v=>{v.vy-=11*h;v.x+=v.vx*h;v.y+=v.vy*h;if(v.y<7)P.forEach(p=>{const dx=v.x-p[0],dy=v.y-p[1],l=dx*dx+dy*dy;if(l<.325&&l>0){const k=Math.sqrt(l),nx=dx/k,ny=dy/k,dt=v.vx*nx+v.vy*ny;v.x=p[0]+nx*.571;v.y=p[1]+ny*.571;if(dt<0){v.vx-=1.55*dt*nx-(v.y%1-.5)*.7;v.vy-=1.55*dt*ny}}});if(Math.abs(v.x)>3.8){v.x=3.8*Math.sign(v.x);v.vx*=-.6}if(v.y<-8.5){v.y=8.5;v.x=(v.x*7.3%1)*3;v.vy=0;v.vx=0}})}B.forEach(v=>{v.m.position.set(v.x,v.y,0)})}},
// ---- gossip
tea(s,cam,r,q,o){const [sky,cup,a,b]=q;s.background=raw(sky);add(s,box(60,1,60),std(sky,.12,.1),0,-3,0);
  const g=new T.Group(),pr=[[0,0],[.75,0],[.8,.14],[1.2,.5],[1.55,1.2],[1.7,2],[1.62,2],[1.46,1.25],[1.1,.6],[0,.3]].map(p=>new T.Vector2(...p));const cm=std(cup,.1);cm.side=T.DoubleSide;add(g,new T.LatheGeometry(pr,64),cm);const gold=std('#e8b23a',.15,.95);const rim=add(g,new T.TorusGeometry(1.66,.05,12,64),gold,0,2,0);rim.rotation.x=Math.PI/2;add(g,new T.TorusGeometry(.55,.13,14,40),cm,1.85,1.15,0);
  const tm=std('#a3430f',.05,.1);const te=add(g,new T.CylinderGeometry(1.56,1.5,.05,48),tm,0,1.78,0);const ht=extr(OF[o.fmt],std(a,.15),.5,.2);ht.position.set(0,.95,1.5);ht.rotation.x=-.2;g.add(ht);s.add(g);
  const sa=add(s,new T.CylinderGeometry(2.5,1.6,.28,64),cm,0,-2.2,0),dr=[],sg=new T.SphereGeometry(1,20,14);for(let i=0;i<46;i++)dr.push(add(s,sg,tm));
  const fl=[...Array(9)].map((_,i)=>{const m=extr(i%2?'heart':'bubble',std(i%3?a:b,.12),.32+r()*.35,.25);m.p=[(r()-.5)*9,r()*10,-2-r()*4,r()*6];s.add(m);return m});
  cam.position.set(0,2,10.5);cam.lookAt(0,.2,0);
  return t=>{const w=.52+Math.sin(t*1.3)*.16;g.position.set(.6,-.4+Math.sin(t*.9)*.18,0);g.rotation.set(.12,Math.sin(t*.5)*.4,w);const e=new T.Vector3(-1.66,2,0).applyEuler(g.rotation).add(g.position);dr.forEach((d,i)=>{const u=(t*1.25+i/46)%1,z=u*1.25;d.position.set(e.x-.1-z*.95,e.y+.1-z*z*3.9,e.z+Math.sin(i*7)*.07);d.scale.setScalar(.2*(1-u*.35)+(i%6==0?.07:0))});sa.position.x=-1;fl.forEach((m,i)=>{m.position.set(m.p[0]+Math.sin(t+i)*.4,(m.p[1]+t*.8)%11-4,m.p[2]);m.rotation.set(0,Math.sin(t+m.p[3])*.9,.2)})}},
paparazzi(s,cam,r,q,o){const [sky,wall,a,b]=q;s.background=raw('#12060c');const wt=tex(1024,1024,(x)=>{x.fillStyle=a;x.fillRect(0,0,1024,1024);x.textAlign='center';for(let i=0;i<8;i++)for(let k=0;k<3;k++){x.fillStyle=(i+k)%2?b:'#fff';let f=74;x.font=`${f}px Anton,Impact`;const m=x.measureText(o.big).width;if(m>300)x.font=`${f*300/m}px Anton,Impact`;x.fillText(o.big,170+k*342,96+i*128)}});
  add(s,new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({map:wt,roughness:.6}),0,3,-4);const c=add(s,new T.PlaneGeometry(7,20),std('#c4001f',.9),0,-3,3);c.rotation.x=-Math.PI/2;
  const p=extr(OF[o.fmt],std(sky,.12,.35),1.9,.5);p.position.set(0,.7,-.5);s.add(p);const gold=std('#e8b23a',.15,.95);[-3,3].forEach(x=>{add(s,new T.CylinderGeometry(.09,.09,2.5,16),gold,x,-1.8,0);add(s,new T.SphereGeometry(.2,18,14),gold,x,-.5,0);add(s,new T.CylinderGeometry(.09,.09,2.5,16),gold,x,-1.8,3.4);const rp=add(s,new T.TorusGeometry(1.75,.13,12,30,Math.PI),std('#7a0018',.8),x,-.7,1.7);rp.rotation.set(0,Math.PI/2,Math.PI);rp.scale.y=.45});
  const ft=tex(128,128,x=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.18,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(0,62,128,4);x.fillRect(62,0,4,128)});
  const cams=[...Array(9)].map((_,i)=>{const g=new T.Group();add(g,box(1,.7,.5),std('#1b1216',.5));add(g,new T.CylinderGeometry(.28,.28,.5,24),std('#33262c',.2,.6),0,0,-.4).rotation.x=Math.PI/2;g.position.set((i%5-2)*1.6+(i>4?.8:0),i>4?-1.5:-2.5,i>4?4.2:5.2);g.rotation.y=-g.position.x*.12;s.add(g);const f=new T.Sprite(new T.SpriteMaterial({map:ft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));f.position.set(g.position.x,g.position.y+.6,g.position.z);f.ph=r()*9;s.add(f);return f}),L=new T.PointLight('#fff',0,30);L.position.set(0,2,5);s.add(L);
  cam.position.set(0,.5,11);return t=>{let k=0;cams.forEach((f,i)=>{const u=(t*1.25+f.ph)%2.3,v=u<.16?1-u/.16:0;f.scale.setScalar(.01+v*5);k=Math.max(k,v)});L.intensity=k*.55;p.rotation.y=Math.sin(t*1.1)*.75;p.rotation.z=Math.sin(t*.7)*.1;p.position.y=.9+Math.sin(t*1.6)*.15;cam.position.x=Math.sin(t*.45)*1.6;cam.lookAt(0,.2,-1)}},
phones(s,cam,r,q,o){const [sky,cup,a,b]=q;s.background=raw(sky);const n=15,ar=[],scr=[word(o.big,'#fff',a,512,512),word('?!',a,'#fff',512,512),word('seen',cup,b,512,512)];
  const rr=new T.Shape();rr.moveTo(-.6,-1.35);rr.lineTo(.6,-1.35);rr.quadraticCurveTo(.8,-1.35,.8,-1.15);rr.lineTo(.8,1.15);rr.quadraticCurveTo(.8,1.35,.6,1.35);rr.lineTo(-.6,1.35);rr.quadraticCurveTo(-.8,1.35,-.8,1.15);rr.lineTo(-.8,-1.15);rr.quadraticCurveTo(-.8,-1.35,-.6,-1.35);const pg=new T.ExtrudeGeometry(rr,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3});
  for(let i=0;i<n;i++){const g=new T.Group();add(g,pg,std(i%2?'#fff':b,.1,.2),0,0,-.1);const c=add(g,new T.PlaneGeometry(1.42,2.5),new T.MeshBasicMaterial({map:scr[i%3]}),0,0,.09);g.a=i/n*Math.PI*2*2.5;g.y=(i-n/2)*1.05;s.add(g);ar.push(g)}
  const c=extr(OF[o.fmt],std(a,.08,.2),1.35,.5);s.add(c);cam.position.set(0,0,11.5);cam.lookAt(0,0,0);
  return t=>{ar.forEach(g=>{const an=g.a+t*.7,y=((g.y+t*.9+8)%16+16)%16-8;g.position.set(Math.cos(an)*3.5,y,Math.sin(an)*3.2);g.rotation.set(Math.sin(t+g.a)*.15,-an+Math.PI/2,Math.sin(t*1.4+g.a)*.2)});c.rotation.y=t*1.4;c.position.y=Math.sin(t*1.3)*.4}},
// ---- cinema
monolith(s,cam,r,q,o){const [sky,fl,a,b]=q;s.background=raw(sky);s.fog=new T.FogExp2(sky,.045);const ft=word(o.big,a,fl,1024,256,'Cinzel');
  add(s,new T.PlaneGeometry(60,60),std(fl,.22,.75),0,-2.6,0).rotation.x=-Math.PI/2;const h=extr(OF[o.fmt],std('#0d0709',.2,.8),2.1,.7);s.add(h);
  const ht=tex(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.22,a);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});const hl=new T.Sprite(new T.SpriteMaterial({map:ht,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));hl.position.set(0,.8,-3.4);hl.scale.setScalar(13);s.add(hl);
  const bm=new T.MeshBasicMaterial({color:a,transparent:true,opacity:.075,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),be=[...Array(9)].map((_,i)=>{const m=add(s,new T.PlaneGeometry(.5+r()*1.1,24),bm,0,.8,-2.6);m.rotation.z=i*.7+r();return m});
  const L=new T.PointLight(a,3,24);L.position.set(0,1.5,-3);s.add(L);const L2=new T.PointLight(b,1.4,20);L2.position.set(-5,3,5);s.add(L2);
  const pa=new Float32Array(900);for(let i=0;i<900;i++)pa[i]=(r()-.5)*(i%3==2?16:12);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pa,3));const pt=new T.Points(pg,new T.PointsMaterial({color:a,size:.055,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));s.add(pt);
  return t=>{const z=11.5-Math.min(4.2,t*.42);cam.position.set(Math.sin(t*.2)*1.1,.1+t*.02,z);cam.lookAt(0,.6,0);h.position.y=.8+Math.sin(t*.6)*.16;h.rotation.y=-.5+t*.16;be.forEach((m,i)=>m.rotation.z+=(i%2?.0012:-.0009));pt.position.y=(t*.2)%2-1;pt.rotation.y=t*.03}},
orbit(s,cam,r,q,o){const [sky,fl,a,b]=q;s.background=raw('#050305');const pt=tex(1024,512,x=>{x.fillStyle=fl;x.fillRect(0,0,1024,512);for(let i=0;i<260;i++){x.fillStyle=i%3?b:a;x.globalAlpha=.05+r()*.14;const y=r()*512;x.fillRect(0,y,1024,2+r()*16)}});
  const p=add(s,new T.SphereGeometry(5,72,48),new T.MeshStandardMaterial({map:pt,roughness:.8}),0,-4.1,-2);const L=new T.DirectionalLight(a,3.4);L.position.set(5,3,-6);s.add(L);
  const ht=tex(256,256,x=>{const g=x.createRadialGradient(128,128,96,128,128,128);g.addColorStop(0,a);g.addColorStop(.3,a);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.8;x.fillStyle=g;x.fillRect(0,0,256,256)});const hl=new T.Sprite(new T.SpriteMaterial({map:ht,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));hl.position.set(0,-4.1,-2.6);hl.scale.setScalar(13.2);s.add(hl);
  const g=new T.Group(),im=new T.InstancedMesh(box(.34,.22,.03),std('#fff6ea',.3,.2),420),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(1,1,1);for(let i=0;i<420;i++){const an=r()*6.28,R=6.3+r()*2.6;Q.setFromEuler(new T.Euler(r()*6,r()*6,r()*6));M.compose(new T.Vector3(Math.cos(an)*R,(r()-.5)*.35,Math.sin(an)*R),Q,V);im.setMatrixAt(i,M)}g.add(im);g.position.set(0,-4.1,-2);g.rotation.set(.32,0,.28);s.add(g);
  const st=new Float32Array(1500);for(let i=0;i<1500;i++)st[i]=i%3==2?-20-r()*20:(r()-.5)*50;const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(st,3));s.add(new T.Points(sg,new T.PointsMaterial({color:'#fff',size:.09})));
  const h=extr(OF[o.fmt],std(a,.16,.8),.95,.35);s.add(h);return t=>{p.rotation.y=t*.06;im.rotation.y=t*.11;h.position.set(1.1,2.5+Math.sin(t*.7)*.15,1);h.rotation.set(.2,t*.5,.15);cam.position.set(Math.sin(t*.13)*2,1.4,12-Math.min(3,t*.3));cam.lookAt(0,-.2,0)}},
filmstrip(s,cam,r,q,o){const [sky,fl,a,b]=q;s.background=raw(sky);s.fog=new T.Fog(sky,7,19);const fr=[word(o.big,'#fff',a,512,384,'Cinzel'),word(o.big,sky,'#fff6ea',512,384,'Cinzel'),tex(512,384,x=>{x.fillStyle=b;x.fillRect(0,0,512,384);x.strokeStyle='#fff6ea';x.lineWidth=8;x.beginPath();x.arc(256,192,130,0,7);x.moveTo(0,192);x.lineTo(512,192);x.moveTo(256,0);x.lineTo(256,384);x.stroke();x.fillStyle='#fff6ea';x.font='170px Anton';x.textAlign='center';x.fillText('3',256,256)})],n=44,F=[];
  for(let i=0;i<n;i++){const g=new T.Group();add(g,box(2.5,1.56,.05),std('#0c0709',.3,.3));add(g,new T.PlaneGeometry(1.8,1.32),new T.MeshBasicMaterial({map:fr[i%3],side:T.DoubleSide}),0,0,.04);for(let k=-2;k<=2;k++)[-1.08,1.08].forEach(x=>add(g,new T.PlaneGeometry(.16,.17),glow('#fff6ea'),x,k*.31,.035));s.add(g);F.push(g)}
  return t=>{F.forEach((g,i)=>{const u=i+t*1.25%n-n/2,an=u*.43;g.position.set(Math.cos(an)*3.7,u*.43,Math.sin(an)*3.7);g.lookAt(Math.cos(an)*9,u*.43,Math.sin(an)*9);g.rotateZ(.05)});cam.position.set(Math.sin(t*.16)*2,1.5,11.2);cam.lookAt(0,0,0)}},
// ---- news
papers(s,cam,r,q,o){const [sky,fl,a,b]=q;const bt=tex(512,512,x=>{x.fillStyle=sky;x.fillRect(0,0,512,512);x.translate(256,256);x.strokeStyle=fl;x.lineWidth=26;for(let k=0;k<7;k++){x.beginPath();for(let i=0;i<90;i++){const an=i*.11+k*.9,R=i*4.4;x.lineTo(Math.cos(an)*R,Math.sin(an)*R)}x.stroke()}});s.background=raw(sky);const bd=add(s,new T.PlaneGeometry(40,40),new T.MeshBasicMaterial({map:bt}),0,0,-16);
  const pt=v=>tex(720,960,x=>{x.fillStyle='#f5ecd9';x.fillRect(0,0,720,960);x.fillStyle='#140a0d';x.textAlign='center';x.font='64px Anton';x.fillText('THE DAILY INBOX',360,86);x.fillRect(30,108,660,6);let f=230;x.font=f+'px Anton';const m=x.measureText(o.big).width;f*=Math.min(1.3,640/m);x.font=f+'px Anton';x.fillStyle=v?a:'#140a0d';x.fillText(o.big,360,130+f*.95);const y=160+f;x.fillStyle=v?'#140a0d':a;x.fillRect(30,y,330,960-y-40);x.fillStyle='#f5ecd9';x.save();x.translate(195,(y+920)/2);x.scale(110,-110);SYM[OF[o.fmt]]().forEach(h=>{x.beginPath();h.getPoints(14).forEach((p,j)=>j?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.fill()});x.restore();x.fillStyle='#8c8071';for(let i=0;y+8+i*26<910;i++)x.fillRect(390,y+i*26,i%5==4?180:300,10)});
  const mt=[0,1].map(v=>new T.MeshStandardMaterial({map:pt(v),roughness:.85,side:T.DoubleSide})),P=[...Array(13)].map((_,i)=>{const m=add(s,box(3.3,4.4,.07),mt[i%2]);m.p=[(r()-.5)*9,(r()-.5)*12,i/13,r()*6];return m}),h=add(s,box(5.4,7.2,.1),mt[0],0,0,0);
  cam.position.set(0,0,11);return t=>{bd.rotation.z=-t*.5;P.forEach(m=>{const u=(m.p[2]+t*.13)%1;m.position.set(m.p[0]*(.4+u),m.p[1]*(.4+u),-15+u*22);m.rotation.set(m.p[3]+t,t*1.3+m.p[3],t*.8)});const u=Math.min(1,t/1.1),e=1-Math.pow(1-u,3);h.scale.setScalar(.05+e*.95);h.rotation.set(Math.sin(t*.8)*.12,Math.sin(t*.6)*.22,(1-e)*-14+Math.sin(t*.5)*.06);cam.lookAt(0,0,0)}},
globe(s,cam,r,q,o){const [sky,fl,a,b]=q;s.background=raw(sky);s.fog=new T.Fog(sky,13,30);const g=new T.Group(),im=new T.InstancedMesh(new T.SphereGeometry(.05,6,5),glow('#fff'),1500),M=new T.Matrix4();for(let i=0;i<1500;i++){const y=1-2*(i+.5)/1500,R=Math.sqrt(1-y*y),an=i*2.39996;const x=Math.cos(an)*R,z=Math.sin(an)*R,k=Math.sin(x*3.1+1)*Math.cos(y*4.2)+Math.sin(z*3.7)>.15?1.35:.35;M.makeScale(k,k,k);M.setPosition(x*2.6,y*2.6,z*2.6);im.setMatrixAt(i,M)}g.add(im);add(g,new T.SphereGeometry(2.5,40,30),std(fl,.15,.4));s.add(g);g.position.y=.6;
  const rg=[3.2,3.75].map((R,i)=>{const m=add(s,new T.TorusGeometry(R,.06+i*.05,10,90),std(i?a:'#fff',.15,.5),0,.6,0);return m});
  const bt=word(o.big,'#fff',a,2048,200);const bd=add(s,new T.CylinderGeometry(4.4,4.4,1,72,1,true),new T.MeshBasicMaterial({map:(bt.wrapS=T.RepeatWrapping,bt.repeat.set(3,1),bt),side:T.FrontSide}),0,.1,0);
  const sl=[...Array(16)].map((_,i)=>{const m=add(s,box(.5+r(),14,.4),std(i%3?b:a,.25,.3),(i-7.5)*1.5,0,-7-r()*4);return m});add(s,box(40,.4,30),std(fl,.08,.5),0,-3.8,0);
  return t=>{g.rotation.y=t*.5;bd.rotation.set(.1,-t*.55,.06);rg[0].rotation.set(1.2,t*.4,0);rg[1].rotation.set(1.75,-t*.3,.3);sl.forEach((m,i)=>m.position.y=Math.sin(t*.8+i)*1.4);const z=Math.max(11.5,17-t*9);cam.position.set(Math.sin(t*.3)*1.6,1.1,z);cam.lookAt(0,.1,0)}},
monitors(s,cam,r,q,o){const [sky,fl,a,b]=q;s.background=raw('#0a0708');const st=tex(128,96,x=>{for(let i=0;i<1500;i++){x.fillStyle=`hsl(0 0% ${r()*100}%)`;x.fillRect(r()*128,r()*96,3,2)}});st.wrapS=st.wrapT=T.RepeatWrapping;st.magFilter=T.NearestFilter;
  const bars=tex(140,100,x=>['#fff','#ffe600','#00d0d8','#00c030','#e020c0','#e0101f','#2438ff'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*20,0,20,100)})),tx=[word(o.big,'#fff',a,512,384),word('LIVE','#fff','#e0101f',512,384),word(o.big,sky,'#fff',512,384),bars,st].map(m=>new T.MeshBasicMaterial({map:m})),S=[],cs=std('#2b2125',.5),cs2=std('#6b5a55',.6);
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const g=new T.Group(),big=!x&&!y;if(Math.abs(x)<=0&&Math.abs(y)<=0||!(Math.abs(x)<=.5&&Math.abs(y)<=.5)){add(g,box(2.1,1.65,1.4),(x+y)%2?cs:cs2,0,0,-.7);const c=add(g,new T.PlaneGeometry(1.78,1.32),tx[(x*3+y*5+50)%5],0,0,.02);S.push([c,r()*5]);g.position.set(x*2.2,y*1.78,Math.abs(x)*.55+(r()-.5)*.5);g.rotation.set((r()-.5)*.06,-x*.17,(r()-.5)*.05);s.add(g)}}
  const L=new T.PointLight(a,1.6,30);L.position.set(0,2,7);s.add(L);return t=>{st.offset.set(Math.floor(t*24)*.37%1,Math.floor(t*24)*.61%1);S.forEach((c,i)=>{if(i%3==0)c[0].material=tx[(Math.floor(t*1.1+c[1])+i)%5]});cam.position.set(Math.sin(t*.4)*1.8,Math.sin(t*.3)*.8,Math.max(8.6,14-t*8));cam.lookAt(0,0,0)}}
};
const names={brainrot:['runner','slicer','parkour','plinko'],gossip:['tea','paparazzi','phones'],cinema:['monolith','orbit','filmstrip'],news:['globe','papers','monitors']};
// [ground, second, accent, accent 2]
const PAL={brainrot:[['#19c3ff','#3b2230','#ff3b1f','#e8ff3a'],['#ff8ad8','#4a0f2c','#2438ff','#ffd21f'],['#ffb800','#5c1400','#ff2f7d','#00b3a4'],['#b6ff3c','#21301a','#ff5a1f','#2438ff']],
 gossip:[['#ff5fa8','#fff3f7','#d1003f','#ffd9e8'],['#e3002b','#ffe9ec','#ff8ad8','#ffd0c2'],['#ffb3cf','#b1003a','#e0004d','#fff'],['#ff7a59','#fff3ea','#c4004c','#ffd9e8']],
 cinema:[['#1c0a06','#120604','#ff8a3c','#3ca0ff'],['#04141a','#031015','#57d6ff','#ff6a3c'],['#1a0409','#100205','#ff3048','#ffc76b'],['#0d1208','#080c05','#ffd76b','#7dffb0']],
 news:[['#0b1f8a','#050f4a','#e0101f','#2f6bff'],['#7a0010','#3d0008','#ff2a2a','#ffb400'],['#013b46','#01222a','#ff4a1c','#12c7c7']]};
function light(s,env){s.environment=env;s.add(new T.HemisphereLight('#fff','#6b4040',.55));const d=new T.DirectionalLight('#fff',1.1);d.position.set(4,8,7);s.add(d)}
function make(mode,o,seed,env){const r=rnd(seed*7919+13),list=names[mode],name=list[((o.world??seed)%list.length+list.length)%list.length],q=PAL[mode][seed%PAL[mode].length],s=new T.Scene(),cam=new T.PerspectiveCamera(50,9/16,.1,140);cam.position.z=10;light(s,env);const up=W[name](s,cam,r,q,o);return{s,cam,up,q,name,
  kill(){s.traverse(x=>{x.geometry?.dispose();[].concat(x.material||[]).forEach(m=>{m.map?.dispose();m.dispose()})})}}}
// soft studio reflections for every glossy thing
function envMap(R){const s=new T.Scene();s.background=raw('#3a2a2c');const p=(w,h,x,y,z,c,i=1)=>{const m=add(s,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}),x,y,z);m.lookAt(0,0,0)};p(8,4,0,9,2,'#ffffff',5);p(3,9,-9,2,3,'#ffe2d0',3);p(3,9,9,1,2,'#dfe6ff',2.6);p(12,2,0,-8,4,'#ff9a7a',.8);const g=new T.PMREMGenerator(R),t=g.fromScene(s,.03).texture;g.dispose();return t}
// ---- the machine
function slot(env){const s=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,100);s.background=raw('#ff3b1f');light(s,env);
  const red=std('#e5122b',.16,.15),cream=std('#fff1dc',.25),gold=std('#ffc12e',.16,.85),dark=std('#1b0b10',.35),pink=std('#ff8ad8',.2);
  // radiating backdrop, printed-poster style
  const bt=tex(1024,1024,x=>{x.fillStyle='#ff3b1f';x.fillRect(0,0,1024,1024);x.translate(512,560);for(let i=0;i<28;i+=2){x.fillStyle='#ff5c2e';x.beginPath();x.moveTo(0,0);x.arc(0,0,900,i*Math.PI/14,(i+1)*Math.PI/14);x.fill()}});const bd=add(s,new T.PlaneGeometry(46,46),new T.MeshBasicMaterial({map:bt}),0,0,-9);
  const m=new T.Group();s.add(m);
  const rr=(w,h,d,c,mat,x,y,z)=>{const p=new T.Shape(),a=w/2-c,b=h/2-c,R=c*.9;p.moveTo(-a,-h/2);p.lineTo(a,-h/2);p.quadraticCurveTo(w/2,-h/2,w/2,-b);p.lineTo(w/2,b);p.quadraticCurveTo(w/2,h/2,a,h/2);p.lineTo(-a,h/2);p.quadraticCurveTo(-w/2,h/2,-w/2,b);p.lineTo(-w/2,-b);p.quadraticCurveTo(-w/2,-h/2,-a,-h/2);const g=new T.ExtrudeGeometry(p,{depth:d,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:5,curveSegments:10});g.translate(0,0,-d);const o=new T.Mesh(g,mat);o.position.set(x,y,z);m.add(o);return o};
  rr(6.9,6.3,2.2,.7,red,0,-.15,-.75);
  // frame round the reels
  rr(6.5,.5,.5,.2,gold,0,1.62,.35);rr(6.5,.5,.5,.2,gold,0,-1.62,.35);[-3.08,-1.03,1.03,3.08].forEach((x,i)=>rr(i%3?.24:.42,3.1,.5,.1,gold,x,0,.32));
  add(m,box(6.3,3.2,.2),dark,0,0,-.7);
  // marquee
  rr(6.5,1.5,.9,.5,pink,0,2.75,.2);const mt=word('INBOXROT','#e5122b','#fff1dc',1536,320);add(m,new T.PlaneGeometry(5.7,1.19),new T.MeshBasicMaterial({map:mt}),0,2.75,.34);
  const bulbs=[...Array(30)].map((_,i)=>{const u=i/30*2*(6.1+1.36),x=u<6.1?-3.05+u:u<7.46?3.05:u<13.56?3.05-(u-7.46):-3.05,y=u<6.1?.68:u<7.46?.68-(u-6.1):u<13.56?-.68:-.68+(u-13.56);return add(m,new T.SphereGeometry(.085,12,10),glow('#fff'),x,2.75+y,.36)});
  // lower belly
  rr(6.2,1.05,.4,.3,cream,0,-2.6,-.3);const lt=word('IF YOU MUST SCROLL','#e5122b','#fff1dc',1536,240);add(m,new T.PlaneGeometry(5.3,.82),new T.MeshBasicMaterial({map:lt}),0,-2.6,-.16);
  const N=8,strip=off=>{const t=tex(2048,384,(x)=>{x.fillStyle='#fff8ec';x.fillRect(0,0,2048,384);ORDER.forEach((k,i)=>{x.save();x.translate((i+.5)*256,192);x.rotate(Math.PI/2);x.scale(98,-98);x.fillStyle=INK[k];SYM[OF[k]]().forEach(sh=>{x.beginPath();sh.getPoints(16).forEach((p,j)=>j?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));sh.holes.forEach(h=>h.getPoints(16).forEach((p,j)=>j?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)));x.fill('evenodd')});x.restore();x.fillStyle='#ead9c2';x.fillRect(i*256-2,0,4,384)})});return t},map=strip();
  const reels=[-2.05,0,2.05].map((x,i)=>{const g=new T.Group();g.position.set(x,0,-1.62);const c=add(g,new T.CylinderGeometry(2,2,1.82,64,1,true),new T.MeshStandardMaterial({map,roughness:.45}));c.rotation.z=Math.PI/2;g.a=(i*3+.5)/N*Math.PI*2;g.rotation.x=g.a;m.add(g);return g});
  const sh=tex(8,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(27,11,16,.9)');g.addColorStop(.3,'rgba(27,11,16,0)');g.addColorStop(.7,'rgba(27,11,16,0)');g.addColorStop(1,'rgba(27,11,16,.9)');x.fillStyle=g;x.fillRect(0,0,8,256)});add(m,new T.PlaneGeometry(6.2,2.8),new T.MeshBasicMaterial({map:sh,transparent:true}),0,0,.42);
  // lever
  add(m,new T.CylinderGeometry(.5,.5,.5,32),gold,3.72,-.2,-1.2).rotation.z=Math.PI/2;const lv=new T.Group();lv.position.set(4.05,-.2,-1.2);add(lv,new T.CylinderGeometry(.12,.15,2.7,20),std('#dfe3e6',.12,1),0,1.35,0);add(lv,new T.SphereGeometry(.47,36,26),std('#2438ff',.08,.1),0,2.85,0);m.add(lv);
  const fall=[...Array(18)].map((_,i)=>{const g=extr(OF[ORDER[i%8]],std(INK[ORDER[i%8]],.18,.1),.42+i%3*.16,.25);g.p=[(i*2.63%1-.5)*13,i*.83,-4.5-i%4,i];s.add(g);return g});
  const st={pull:0,spin:0,land:null,stopAt:[],done:null,onland:null};
  return{s,cam,lever:lv,state:st,bg:bd,
    start(){st.spin=1;st.land=null;st.pull=1},
    stop(f,cb){const now=st.t;st.land=f.map((k,i)=>{const R=reels[i],target=(ORDER.indexOf(k)+.5)/N*Math.PI*2,D=1.1+i*.55,v=13;let end=R.a+v*D*.42;end+=((target-end)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);return{from:R.a,to:end,t0:now,D,hit:0}});st.onland=cb},
    reset(){st.spin=0;st.land=null},
    up(t,dt,asp){st.t=t;const fit=Math.max(14.8/asp,23),vis=fit*.611;cam.position.set(.45+Math.sin(t*.35)*1.6,.35-vis*.195+(st.spin?Math.sin(t*34)*.02:0),fit);cam.lookAt(.45,.35-vis*.195,0);bd.rotation.z=t*.05;
      reels.forEach((R,i)=>{const L=st.land&&st.land[i];if(L){const u=Math.min(1,(t-L.t0)/L.D),e=1-Math.pow(1-u,3),o=u>.8?Math.sin((u-.8)/.2*Math.PI)*.09:0;R.a=L.from+(L.to-L.from)*e+o;if(u>=1&&!L.hit){L.hit=1;st.onland?.(i)}}else if(st.spin)R.a+=dt*(13+i*2);R.rotation.x=R.a});
      if(!st.drag)st.pull+=(0-st.pull)*Math.min(1,dt*5);lv.rotation.x=.12+st.pull*1.75;bulbs.forEach((b,i)=>b.material.color.set((i+Math.floor(t*(st.spin?16:4)))%3?'#ffc12e':'#e5122b'));
      fall.forEach(g=>{g.position.set(g.p[0],7.5-(g.p[1]*1.1+t*(st.spin?5:.7))%15,g.p[2]);g.rotation.set(t*.6+g.p[3],t*.8+g.p[3],0)})}}}
window.Worlds=T?{make,slot,envMap,names,PAL,SYM,OF,INK,ORDER}:null;
})();
