(async()=>{'use strict';
const T=THREE,$=s=>document.querySelector(s),PI=Math.PI;
/* ===== 選べる物 ===== */
const FOOD=[['donutA','ドーナツ'],['donutB','いちごドーナツ'],['cakeA','チョコケーキ'],['cakeB','いちごケーキ'],['waffle','ワッフル'],['croi','クロワッサン'],['apple','りんご',1],['orange','オレンジ',1]];
const DRINK=[['ほうじ茶','#8a4413'],['げん米茶','#b7a336'],['紅茶','#a8340c'],['まっ茶','#6f9a2c'],['牛乳','#fbf6ea']];
const MID=[['fruit','くだもの'],['vase','花'],['kettle','やかんのお茶']];
const S={n:4,f:['donutA','cakeB','croi','cakeA','waffle'],d:[2,2,0,0,1],m:{fruit:1,vase:0,kettle:0},sel:-1,q:0,done:{}};
/* ===== 画面 ===== */
const V=$('#v'),R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.toneMapping=T.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;V.append(R.domElement);
const SC=new T.Scene(),CAM=new T.PerspectiveCamera(30,1,.05,30);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* 部屋の光を写しこむための、小さな部屋 */
{const E=new T.Scene(),box=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);E.add(m)};
E.add(new T.Mesh(new T.BoxGeometry(12,7,12),new T.MeshBasicMaterial({color:new T.Color('#c2bcb4').multiplyScalar(.62),side:T.BackSide})));
box('#fffaf2',9,-5.8,1,-1.5,.1,3,4);box('#f4f8ff',7,-1.5,1.2,-5.8,3.4,2.8,.1);box('#ffd9a8',5,2.5,3.3,1.5,1.6,.1,1.6);box('#6b4a33',.6,0,-3.4,0,11,.1,11);box('#ffeedd',2,5.8,.5,2,.1,2,2);
const P=new T.PMREMGenerator(R);SC.environment=P.fromScene(E,.035).texture;SC.environmentIntensity=.85;P.dispose()}
const SUN=new T.DirectionalLight('#fff0dc',2.5);SUN.position.set(-1.5,1.75,-1.2);SUN.castShadow=true;SUN.shadow.mapSize.set(2048,2048);Object.assign(SUN.shadow.camera,{left:-.8,right:.8,top:.8,bottom:-.8,near:.5,far:4.5});SUN.shadow.radius=5;SUN.shadow.bias=-.0004;SUN.shadow.normalBias=.004;SC.add(SUN,new T.HemisphereLight('#fff8ef','#d9b893',.5));
/* 木目 */
const wood=(w,h,base,n)=>cv(w,h,(c)=>{const ph=h/n;for(let i=0;i<n;i++){const l=base[2]+(rnd()-.5)*7;c.fillStyle=`hsl(${base[0]+(rnd()-.5)*5} ${base[1]}% ${l}%)`;c.fillRect(0,i*ph,w,ph+1);c.save();c.beginPath();c.rect(0,i*ph,w,ph);c.clip();
const a=rnd()*9,k=2+rnd()*3,cy=(i+rnd())*ph;for(let j=0;j<46;j++){const y0=i*ph+j/46*ph*1.3-ph*.15;c.beginPath();for(let x=0;x<=w;x+=16){const y=y0+Math.sin(x/w*k+a)*ph*.12+Math.sin(x/w*k*3.1+a*2)*2.2+(y0-cy)*Math.cos(x/w*PI*1.2+a)*.16;x?c.lineTo(x,y):c.moveTo(x,y)}
c.strokeStyle=`hsl(${base[0]-5} ${base[1]+4}% ${l-10-rnd()*9}% / ${.1+rnd()*.24})`;c.lineWidth=.6+rnd()*2.2;c.stroke()}
for(let j=0;j<130;j++){c.fillStyle=`hsl(${base[0]-8} 40% 24% / ${.05+rnd()*.12})`;c.fillRect(rnd()*w,i*ph+rnd()*ph,8+rnd()*34,.9)}c.restore();c.fillStyle='rgba(50,24,8,.42)';c.fillRect(0,i*ph,w,1.6)}});
/* テーブル */
const TR=.62;{const pts=[[0,-.035],[TR-.03,-.035],[TR-.008,-.028],[TR,-.014],[TR-.003,-.005],[TR-.011,0],[0,0]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(pts,96),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.5+.5,p.getZ(i)/1.5+.5);g.computeVertexNormals();
const t=wood(2048,2048,[30,40,57],10),m=new T.Mesh(g,new T.MeshPhysicalMaterial({map:t,roughness:.46,clearcoat:.25,clearcoatRoughness:.35,side:T.DoubleSide}));m.receiveShadow=true;SC.add(m);
const leg=new T.Mesh(new T.CylinderGeometry(.07,.11,.7,32),new T.MeshStandardMaterial({color:'#8a5a34',roughness:.6}));leg.position.y=-.385;SC.add(leg)}
/* ぼかした部屋 */
{const W=2048,H=768,t=cv(W,H,(c)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#efe0cd');g.addColorStop(1,'#dcc4a8');c.fillStyle=g;c.fillRect(0,0,W,H);c.filter='blur(13px)';
const win=(x,w)=>{c.fillStyle='#fff';c.fillRect(x-16,60,w+32,690);const s=c.createLinearGradient(0,70,0,740);s.addColorStop(0,'#dff0ff');s.addColorStop(.6,'#fff6e4');s.addColorStop(1,'#d9e3b8');c.fillStyle=s;c.fillRect(x,76,w,664);for(let i=0;i<60;i++){c.fillStyle=`hsl(${70+rnd()*50} 38% ${58+rnd()*18}% / .8)`;c.beginPath();c.arc(x+30+rnd()*(w-60),330+rnd()*330,14+rnd()*30,0,7);c.fill()}c.fillStyle='#fffdf8';c.fillRect(x+w/2-7,76,14,664);
for(const q of[x-86,x+w+10]){c.fillStyle='#f3cfa9';c.fillRect(q,30,78,725);c.fillStyle='#e2b387';for(let k=0;k<4;k++)c.fillRect(q+8+k*19,30,7,725)}};
win(250,330);win(1230,330);
const shelf=(x)=>{c.fillStyle='#a06d43';c.fillRect(x,240,270,16);c.fillRect(x,400,270,16);c.fillStyle='#8f5d37';c.fillRect(x-10,540,290,220);for(let i=0;i<9;i++){c.fillStyle=`hsl(${rnd()*360} 34% ${48+rnd()*22}%)`;const h=60+rnd()*60;c.fillRect(x+10+i*28,240-h,22,h);if(i%2){c.beginPath();c.arc(x+24+i*28,366,26+rnd()*8,0,7);c.fill()}}};shelf(760);shelf(1720);
for(const x of[690,1150,1660]){c.fillStyle='#6d9a55';for(let i=0;i<14;i++){c.beginPath();c.ellipse(x+(rnd()-.5)*90,420-rnd()*190,16,46,(rnd()-.5)*2.2,0,7);c.fill()}c.fillStyle='#e9e2d6';c.fillRect(x-34,470,68,90);c.fillStyle='#a57b55';c.fillRect(x-46,560,92,200)}
});t.wrapS=T.RepeatWrapping;
const w=new T.Mesh(new T.CylinderGeometry(2.7,2.7,3.1,64,1,true),new T.MeshBasicMaterial({map:t,side:T.BackSide,toneMapped:false}));w.position.y=.82;SC.add(w);
const ft=cv(1024,1024,(c)=>{c.filter='blur(4px)';for(let i=0;i<16;i++){c.fillStyle=`hsl(30 ${30+rnd()*5}% ${54+rnd()*5}%)`;c.fillRect(0,i*64,1024,65)}c.filter='blur(9px)';c.fillStyle='#e9e2d6';c.beginPath();c.arc(512,512,300,0,7);c.fill();c.strokeStyle='#cfc0ab';c.lineWidth=12;c.beginPath();c.arc(512,512,268,0,7);c.stroke();c.filter='blur(38px)';c.fillStyle='rgba(50,25,10,.5)';c.beginPath();c.arc(530,530,130,0,7);c.fill()});
const f=new T.Mesh(new T.CircleGeometry(2.7,48),new T.MeshBasicMaterial({map:ft,toneMapped:false}));f.rotation.x=-PI/2;f.position.y=-.73;SC.add(f)}
/* ===== モデル ===== */
const M={},LD=new T.GLTFLoader(),b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
await Promise.all(Object.entries(PACK.glb).map(async([k,s])=>{const g=(await LD.parseAsync(b64(s),'')).scene;g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;for(const m of[].concat(o.material)){if(m.map)m.map.anisotropy=8;if(PACK.fix[k])Object.assign(m,PACK.fix[k])}}});const b=new T.Box3().setFromObject(g);g.userData.h=b.max.y;g.userData.b=b;M[k]=g}));
const SZ={waffle:.72,kettle:.8,croi:.9,cakeA:.9},inst=k=>{const g=new T.Group(),c=M[k].clone();c.scale.multiplyScalar(SZ[k]||1);g.add(c);return g};
/* 接している所の、やわらかいかげ */
const BL=new T.MeshBasicMaterial({map:cv(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(45,20,5,.62)');g.addColorStop(.6,'rgba(45,20,5,.4)');g.addColorStop(1,'rgba(45,20,5,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}),PG=new T.PlaneGeometry(1,1).rotateX(-PI/2);
const blob=(w,d,y=.0012)=>{const m=new T.Mesh(PG,BL);m.scale.set(w,1,d);m.position.y=y;m.renderOrder=1;return m};
/* 布のマット */
const MT=[['#e9dcc6','#d9c6a6'],['#c9d6c3','#aebfa6'],['#ecc9b0','#dcae90'],['#c8d5df','#a9bccb'],['#ead9a8','#d6c085']].map(([a,b])=>new T.MeshStandardMaterial({roughness:.95,map:cv(512,340,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=(y/4%2)*4;x<w;x+=8){c.fillStyle=rnd()<.5?b:'#ffffff55';c.globalAlpha=.35+rnd()*.3;c.fillRect(x,y,4,4)}c.globalAlpha=1;c.strokeStyle=b;c.lineWidth=5;c.setLineDash([11,7]);c.strokeRect(17,17,w-34,h-34)})}));
const MG=(()=>{const w=.19,h=.12,r=.02,s=new T.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);const g=new T.ShapeGeometry(s,6),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w/2+.5,p.getY(i)/h/2+.5);return g.rotateX(-PI/2)})();
/* 飲み物の面: カップのふちから中心と半径を測る */
const RIM={};const rim=k=>RIM[k]||(RIM[k]=(()=>{const h=M[k].userData.h,b=new T.Box3(),v=new T.Vector3();M[k].updateMatrixWorld(true);M[k].traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y>h*.965)b.expandByPoint(v)}});const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());const q=M[k].userData.b.getCenter(new T.Vector3());return{x:c.x,z:c.z,r:Math.min(s.x,s.z)/2,h,a:Math.atan2(q.z-c.z,q.x-c.x)}})());
const DM=DRINK.map(d=>new T.MeshPhysicalMaterial({color:d[1],roughness:d[0]==='牛乳'||d[0]==='まっ茶'?.4:.06,clearcoat:.5})),CG=new T.CircleGeometry(1,40).rotateX(-PI/2);
const ST=cv(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const mug=(k,d)=>{const g=inst(k),r=rim(k),s=new T.Mesh(CG,DM[d]);s.scale.setScalar(r.r*.9);s.position.set(r.x,r.h*.84,r.z);g.add(s);if(DRINK[d][0]!=='牛乳')for(let i=0;i<3;i++){const p=new T.Sprite(new T.SpriteMaterial({map:ST,transparent:true,opacity:0,depthWrite:false}));p.userData={st:1,o:i/3+rnd()*.1,x:r.x,z:r.z,y:r.h*.9};g.add(p)}return g};
/* 花 */
const flowers=()=>{const g=new T.Group(),sm=new T.MeshStandardMaterial({color:'#4f7a3a',roughness:.7}),h=M.vase.userData.h;for(let i=0;i<9;i++){const a=i*2.4,q=.014+.04*Math.sqrt(i/9),tx=Math.cos(a)*q*1.5,tz=Math.sin(a)*q*1.5,ty=h+.075+(9-i)*.007,cu=new T.QuadraticBezierCurve3(new T.Vector3(0,h*.5,0),new T.Vector3(tx*.15,h+.02,tz*.15),new T.Vector3(tx,ty,tz)),s=new T.Mesh(new T.TubeGeometry(cu,10,.0013,5),sm);g.add(s);
const f=new T.Group(),pm=new T.MeshStandardMaterial({color:['#f6b1b9','#fff3e6','#f28f6b'][i%3],roughness:.65,side:T.DoubleSide});for(let l=0;l<3;l++)for(let k=0;k<6;k++){const p=new T.Mesh(PET,pm),R1=.0165-l*.0035;p.scale.set(R1*.8,R1,R1);p.rotation.set(0,0,0);p.rotateY(k*PI/3+l*.5);p.rotateX(.25+l*.42);p.castShadow=true;f.add(p)}
const c=new T.Mesh(new T.SphereGeometry(.0034,10,8),new T.MeshStandardMaterial({color:'#e9b63c',roughness:.9}));c.position.y=.004;f.add(c);f.position.set(tx,ty,tz);f.lookAt(tx*3,ty+.12,tz*3);f.rotateX(PI/2);g.add(f);
if(i%2){const lf=new T.Mesh(PET,sm);lf.scale.set(.014,.03,.034);lf.position.copy(cu.getPoint(.7));lf.rotation.set(-.5,a,0);lf.castShadow=true;g.add(lf)}}return g};
const PET=(()=>{const g=new T.PlaneGeometry(1,1,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,w=Math.sin(Math.pow(v,.75)*PI*.93+.1)*.62;p.setXYZ(i,u*w*.8,(v*v*.35)+u*u*.1,v)}g.computeVertexNormals();return g})();
/* ===== 並べる ===== */
const TB=new T.Group();SC.add(TB);const slots=new Map(),AN=[];let dirty=2;
const MUG=['mugA','mugB','mugC','mugD','mugA'];
/* 名前つきの置き場所: 中身が変わった時だけ、上から置き直す */
const put=(key,sig,f,x,z,ry=0,y=0,delay=0)=>{const o=slots.get(key);if(o&&o.sig===sig){o.g.position.x=x;o.g.position.z=z;o.g.rotation.y=ry;o.keep=1;return}if(o)TB.remove(o.g);const g=f();g.position.set(x,y,z);g.rotation.y=ry;TB.add(g);slots.set(key,{g,sig,keep:1});if(delay>=0){AN.push({g,y,t:-delay});g.visible=!delay}};
const seatA=i=>PI/2+i*2*PI/S.n;
const foodY=k=>PLY;let PLY=.012;
function layout(first){slots.forEach(o=>o.keep=0);
for(let i=0;i<S.n;i++){const a=seatA(i),r=.415,ca=Math.cos(a),sa=Math.sin(a),ry=PI/2-a,at=(lx,lz)=>[ca*(r+lz)+sa*lx,sa*(r+lz)-ca*lx],w=first?.06*i:0;
const[mx,mz]=at(0,0);put('mat'+i,'m'+S.n,()=>{const g=new T.Group(),m=new T.Mesh(MG,MT[i]);m.receiveShadow=true;m.position.y=.0016;g.add(m);g.userData.seat=i;return g},mx,mz,ry,0,-1);
const[px,pz]=at(-.06,.008);put('pl'+i,'p'+S.n,()=>{const g=inst('plate');g.add(blob(.2,.2,.0022));return g},px,pz,ry,.002,w);
const k=S.f[i],rot={cakeA:.5,croi:1.1,waffle:.3}[k]||i*1.3;put('fd'+i,k+S.n,()=>{const g=inst(k),b=M[k].userData.b;g.add(blob((b.max.x-b.min.x)*1.25*(SZ[k]||1),(b.max.z-b.min.z)*1.25*(SZ[k]||1),.0008));return g},px,pz,ry+rot,PLY,first?w+.18:0);
const[fx,fz]=at(.052,.012);put('fk'+i,'f'+S.n,()=>inst('fork'),fx,fz,ry+PACK.forkRot,.003,w+.1);
const[cx,cz]=at(.125,-.03);put('mg'+i,S.d[i]+'|'+S.n,()=>{const g=mug(MUG[i],S.d[i]);g.add(blob(.12,.12,.0024));return g},cx,cz,ry+rim(MUG[i]).a-.45,.002,first?w+.26:0)}
const on=MID.filter(m=>S.m[m[0]]).map(m=>m[0]),pos=on.length===1?[[0,0]]:on.length===2?[[-.09,.03],[.095,-.03]]:[[-.1,.04],[.095,.055],[.012,-.115]];
on.forEach((k,i)=>{const[x,z]=pos[i];put('mid-'+k,k,()=>{const g=new T.Group();if(k==='fruit'){g.add(inst('bowl'),blob(.26,.26));const h=M.bowl.userData.h;[['orange',-.036,.018,.02],['apple',.038,.022,.016],['orange',.004,-.042,.018],['apple',-.002,.004,.068]].forEach(([q,a,b,y],j)=>{const o=inst(q);o.scale.setScalar(.92);o.position.set(a,y,b);o.rotation.set((rnd()-.5)*.5,j*1.9,(rnd()-.5)*.5);g.add(o)})}
else if(k==='vase')g.add(inst('vase'),flowers(),blob(.12,.12));else g.add(inst('kettle'),blob(.24,.24));return g},x,z,k==='kettle'?.7:0,0,first?.5:0)});
slots.forEach((o,k)=>{if(!o.keep){TB.remove(o.g);slots.delete(k)}});dirty=3;ui()}
/* 席の印 */
const RG=new T.Mesh(MG,new T.MeshBasicMaterial({color:'#ff7a35',transparent:true,opacity:.95}));RG.scale.set(1.06,1,1.09);RG.position.y=.0009;RG.visible=false;SC.add(RG);
const mark=()=>{RG.visible=S.sel>=0;if(S.sel>=0){const a=seatA(S.sel);RG.position.set(Math.cos(a)*.415,.0009,Math.sin(a)*.415);RG.rotation.y=PI/2-a}dirty=2};
/* ===== カメラ ===== */
const C={a:.86,e:.46,d:1.86,ta:.86,te:.46,td:1.86};let W=0,H=0,DPR=Math.min(devicePixelRatio||1,1.6);
const size=()=>{const r=V.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);R.setPixelRatio(DPR);R.setSize(W,H,false);CAM.aspect=W/H;CAM.fov=CAM.aspect<1.25?Math.min(52,30*1.25/CAM.aspect):30;CAM.updateProjectionMatrix();dirty=2};
const aim=()=>{CAM.position.set(Math.sin(C.a)*Math.cos(C.e)*C.d,Math.sin(C.e)*C.d,Math.cos(C.a)*Math.cos(C.e)*C.d);CAM.lookAt(0,.035,0)};
const RC=new T.Raycaster(),el=R.domElement,PT=new Map();let mv=0,pd=0;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);PT.set(e.pointerId,[e.clientX,e.clientY]);if(PT.size===1)mv=0});
el.addEventListener('pointermove',e=>{const p=PT.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(PT.size===2){const[a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)C.td=Math.max(1.1,Math.min(3,C.td*pd/d));pd=d;mv=99;return}mv+=Math.abs(dx)+Math.abs(dy);if(mv>6){C.ta-=dx*.006;C.te=Math.max(.2,Math.min(1.35,C.te+dy*.005))}});
const up=e=>{if(!PT.delete(e.pointerId))return;pd=0;if(mv<=6&&e.type==='pointerup'){const r=el.getBoundingClientRect();RC.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),CAM);const p=RC.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.03),new T.Vector3());let s=-1;if(p){const q=Math.hypot(p.x,p.z);if(q>.22&&q<.62){let b=9;for(let i=0;i<S.n;i++){const a=seatA(i),d=Math.hypot(p.x-Math.cos(a)*.415,p.z-Math.sin(a)*.415);if(d<b){b=d;s=i}}if(b>.26)s=-1}}S.sel=s===S.sel?-1:s;mark();ui()}};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',e=>{e.preventDefault();C.td=Math.max(1.1,Math.min(3,C.td*(1+Math.sign(e.deltaY)*.08)))},{passive:false});
/* ===== ボタン ===== */
const FN=Object.fromEntries(FOOD.map(f=>[f[0],f[1]])),act=()=>S.sel>=0?[S.sel]:[...Array(5).keys()];
const thumb=(o,w=200,h=130,e=.62)=>{const s=new T.Scene(),b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),r=b.getSize(new T.Vector3()).length()/2,k=new T.PerspectiveCamera(24,w/h,.01,9);s.environment=SC.environment;s.environmentIntensity=1;const l=new T.DirectionalLight('#fff',2);l.position.set(-1,2,1.4);s.add(o,l);const d=r/Math.sin(12*PI/180)*.98;k.position.set(c.x+d*.42*Math.cos(e),c.y+d*Math.sin(e),c.z+d*.9*Math.cos(e));k.lookAt(c);R.setPixelRatio(1);R.setSize(w,h,false);R.setClearColor(0,0);R.render(s,k);const u=el.toDataURL();s.remove(o);return u};
const btn=(p,html,f)=>{const b=document.createElement('button');b.innerHTML=html;b.onclick=f;$(p).append(b);return b};
const BN=[2,3,4,5].map(n=>btn('#gn',n+'人',()=>{S.n=n;S.sel=-1;mark();layout(1)}));
const BF=FOOD.map(f=>btn('#gf',`<img alt="" src="${thumb(inst(f[0]))}">${f[1].replace(/(ドーナツ|ケーキ)$/,'<wbr>$1')}`,()=>{act().forEach(i=>S.f[i]=f[0]);layout()}));
const BD=DRINK.map((d,j)=>btn('#gd',`<img alt="" src="${thumb((g=>{g.children.filter(c=>c.isSprite).forEach(c=>g.remove(c));return g})(mug('mugA',j)),150,130,.95)}">${d[0]}`,()=>{act().forEach(i=>S.d[i]=j);layout()}));
const BC=MID.map(m=>btn('#gc',m[1],()=>{S.m[m[0]]=S.m[m[0]]?0:1;layout()}));
const FR=new Set(FOOD.filter(f=>f[2]).map(f=>f[0])),MS=[['5人で。みんなに温かいお茶。くだものも分け合いたい。',()=>S.n===5&&S.d.slice(0,5).every(d=>d<4)&&S.m.fruit],['3人で。おやつは くだものだけ。花もかざりたい。',()=>S.n===3&&S.f.slice(0,3).every(f=>FR.has(f))&&S.m.vase],['4人で。みんな ちがう おやつにしたい。',()=>S.n===4&&new Set(S.f.slice(0,4)).size===4]];
const count=a=>[...a.reduce((m,x)=>m.set(x,(m.get(x)||0)+1),new Map())];
const memo=()=>count(S.f.slice(0,S.n).map(f=>FN[f])).map(([k,v])=>`${k} ${v}`).join('、')+'／'+count(S.d.slice(0,S.n).map(d=>DRINK[d][0])).map(([k,v])=>`${k} ${v}`).join('、');
function ui(){const a=S.sel>=0?[S.sel]:[...Array(S.n).keys()];BN.forEach((b,i)=>b.classList.toggle('on',S.n===i+2));BF.forEach((b,i)=>b.classList.toggle('on',a.some(k=>S.f[k]===FOOD[i][0])));BD.forEach((b,i)=>b.classList.toggle('on',a.some(k=>S.d[k]===i)));BC.forEach((b,i)=>b.classList.toggle('on',!!S.m[MID[i][0]]));for(const b of[...BN,...BF,...BD,...BC])b.setAttribute('aria-pressed',b.classList.contains('on'));
$('#who').hidden=S.sel<0;$('#hint').hidden=S.sel>=0;$('#wt').textContent='オレンジのわくの席だけ変えます';$('#fs').textContent=$('#ds').textContent=S.sel<0?'全員分':'この席だけ';$('#memo').innerHTML='<b>用意する物</b>　'+memo();
if(MS[S.q][1]())S.done[S.q]=1;const q=S.q,o=S.done[q];$('#mc').textContent=(q+1)+'／3';$('#ml').innerHTML=`<div class="m${o?' ok':''}"><i>${o?'✓':''}</i><span>${MS[q][0]}</span>${o?`<button id="mn">${q<2?'つぎへ':'全部できた！'}</button>`:''}</div>`;const n=$('#mn');if(n)n.onclick=()=>{S.q=(q+1)%3;ui()}}
$('#wa').onclick=()=>{S.sel=-1;mark();ui()};
/* ===== 計画カード ===== */
const PL=[['いつ',['夕食のあと','休みの日の午後','おやつの時間','朝ごはんのあと']],['だれと',['家族','友だち','祖父母','近所の人']],['すごし方',['今日あったことを話す','ゲームやトランプをする','写真を見ながら話す','次の休みの計画を立てる']],['気をつけること',['みんなが話せる話題をえらぶ','「どう思う？」と聞く','相手を見て話を聞く','飲み物が熱いことを伝える']]];
$('#sl').innerHTML=PL.map((p,i)=>`<label for="q${i}">${p[0]}</label><select id="q${i}">${p[1].map(o=>`<option>${o}</option>`).join('')}</select>`).join('');
let shot;const card=()=>{const c=document.createElement('canvas');c.width=1280;c.height=560;const x=c.getContext('2d');x.fillStyle='#fffaf4';x.fillRect(0,0,1280,560);x.drawImage(shot,0,0,760,560);x.fillStyle='#c8552b';x.fillRect(760,0,520,78);x.fillStyle='#fff';const F=(s,b)=>x.font=`${b?'bold ':''}${s}px "BIZ UDPGothic","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif`;F(32,1);x.fillText('ほっとタイムの計画',790,51);
const wrap=(t,X,y,w,lh)=>{let l='';for(const ch of t){if(x.measureText(l+ch).width>w){x.fillText(l,X,y);y+=lh;l=''}l+=ch}x.fillText(l,X,y);return y+lh};let y=118;PL.forEach((p,i)=>{x.fillStyle='#c8552b';F(18,1);x.fillText(p[0],790,y);x.fillStyle='#3b2a20';F(24,1);y=wrap($('#q'+i).value,790,y+31,460,30)+15});x.fillStyle='#c8552b';F(18,1);x.fillText(`用意する物（${S.n}人分）`,790,y);x.fillStyle='#3b2a20';F(20);wrap(memo(),790,y+29,460,27);x.fillStyle='#3b2a20bb';x.fillRect(0,518,760,42);x.fillStyle='#fff';F(13);x.fillText('3Dモデル：NVIDIA SimReady Assets（CC BY 4.0。形式を変えて軽くしました）',10,535);x.fillText('huggingface.co/datasets/nvidia/simready-assets　creativecommons.org/licenses/by/4.0',10,553);$('#pic').src=c.toDataURL('image/jpeg',.92)};
$('#sl').onchange=card;
$('#pl').onclick=()=>{S.sel=-1;mark();ui();AN.forEach(a=>{a.g.visible=true;a.g.position.y=a.y});AN.length=0;const o=CAM.aspect,f=CAM.fov;R.setPixelRatio(1);R.setSize(1140,840,false);CAM.aspect=1140/840;CAM.fov=30;CAM.updateProjectionMatrix();R.shadowMap.needsUpdate=true;R.render(SC,CAM);shot=document.createElement('canvas');shot.width=1140;shot.height=840;shot.getContext('2d').drawImage(el,0,0);size();draw();card();$('#dp').classList.add('on')};
$('#sv').onclick=()=>{const a=document.createElement('a');a.download='ほっとタイムの計画.jpg';a.href=$('#pic').src;a.click()};
$('#cr').onclick=()=>$('#dc').classList.add('on');document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('.dl').classList.remove('on'));
$('#cl').innerHTML=PACK.src.map(s=>`<li><a target="_blank" rel="noopener" href="${s[1]}">${s[0]}</a>（NVIDIA、CC BY 4.0）</li>`).join('');
/* ===== くり返し ===== */
const spr=[];const draw=()=>{aim();R.render(SC,CAM)};let last=0,slow=0,steam=1,tm=0;
const bounce=t=>t<.55?(t/.55)**2:1-Math.sin((t-.55)/.45*PI)*.07;
function step(dt){tm+=dt;const k=1-Math.exp(-dt*10);let m=Math.abs(C.ta-C.a)+Math.abs(C.te-C.e)+Math.abs(C.td-C.d);if(m>.0004){C.a+=(C.ta-C.a)*k;C.e+=(C.te-C.e)*k;C.d+=(C.td-C.d)*k;dirty=Math.max(dirty,1)}
let sh=0;for(let i=AN.length-1;i>=0;i--){const a=AN[i];a.t+=dt;if(a.t<0)continue;a.g.visible=true;const p=Math.min(1,a.t/.42);a.g.position.y=a.y+.16*(1-bounce(p));sh=1;if(p>=1){a.g.position.y=a.y;AN.splice(i,1)}}
if(dirty>1||sh){R.shadowMap.needsUpdate=true}if(sh)dirty=2;
if(steam)TB.traverse(o=>{const u=o.userData;if(!u.st)return;const t=(tm*.22+u.o)%1;o.position.set(u.x+Math.sin(tm*.9+u.o*9)*.006*t,u.y+t*.09,u.z+Math.cos(tm*.7+u.o*7)*.005*t);o.scale.set(.022+t*.036,.034+t*.05,1);o.material.opacity=Math.sin(t*PI)*.3})}
function loop(t){requestAnimationFrame(loop);const iv=AN.length||dirty||PT.size?0:33;if(t-last<iv-2)return;const dt=Math.min(.2,(t-last)/1000);last=t;const o=performance.now();step(dt);if(!dirty&&!steam)return;draw();dirty=Math.max(0,dirty-1);const c=performance.now()-o;
if(PT.size&&dt>.036){if(++slow>25&&DPR>.8){DPR=Math.max(.8,DPR*.8);slow=0;size();if(DPR<1){steam=0;TB.traverse(o=>{if(o.userData.st)o.visible=false})}}}else slow=Math.max(0,slow-.3)}
addEventListener('resize',size);
/* 皿のくぼみの高さ */
{M.plate.updateMatrixWorld(true);RC.set(new T.Vector3(0,.3,0),new T.Vector3(0,-1,0));const h=RC.intersectObject(M.plate,true)[0];PLY=(h?h.point.y:.01)+.002}
size();layout(1);mark();$('#ld').remove();requestAnimationFrame(loop);
/*TEST*/window.__h={S,C,M,R,SC,CAM,layout,mark,ui,draw,step,rim,size,PLY,AN};/*END*/
})().catch(e=>{document.querySelector('#ld').textContent='うまく動きませんでした。ページを読みこみ直してください。';console.error(e)});
