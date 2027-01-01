'use strict';
const T=THREE, $=id=>document.getElementById(id), scene=new T.Scene(),
 renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'}),
 camera=new T.PerspectiveCamera(24,1,.5,78), canvas=renderer.domElement;
document.body.prepend(canvas);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const dayLight=new T.DirectionalLight(0xffe4bb,2.15), sky=new T.HemisphereLight(0xfff3eb,0xd3abb3,1.48);
dayLight.position.set(-9,13,6);dayLight.castShadow=true;
Object.assign(dayLight.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:45});
dayLight.shadow.mapSize.set(2048,2048);dayLight.shadow.normalBias=.025;dayLight.shadow.bias=-.00035;
scene.add(sky,dayLight);scene.fog=new T.FogExp2(0xffebcd,.0052);
const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(),pivot=new T.Object3D();
function tex(cv,smooth=false){
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.magFilter=smooth?T.LinearFilter:T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t
}
const matCache=new Map(),batch=new Map(),lights=[],solids=[];
function material(v){
 if(v.isMaterial)return v;
 if(!matCache.has(v))matCache.set(v,new T.MeshLambertMaterial({color:v}));
 return matCache.get(v);
}
function tiled(kind,u,v){
 let t=tex(pattern(kind));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);
 return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
}
const tiles=tiled('tile',3,1.35),boards=tiled('wood',2,1.6),wall=tiled('wall',1.5,1.5),oak=0x774531,dark=0x452724,
 glass=new T.MeshBasicMaterial({color:0xffdc91});
function place(geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 m=material(m);if(!batch.has(m))batch.set(m,new Map());let set=batch.get(m);if(!set.has(geo))set.set(geo,[]);
 pivot.position.set(x,y,z);pivot.scale.set(w,h,d);pivot.rotation.set(rx,ry,rz);pivot.updateMatrix();set.get(geo).push(pivot.matrix.clone());
}
const box=(...a)=>place(cube,...a);
function flush(){
 for(let [m,set] of batch)for(let [g,ms] of set){
 let inst=new T.InstancedMesh(g,m,ms.length);ms.forEach((ma,i)=>inst.setMatrixAt(i,ma));inst.castShadow=!m.isMeshBasicMaterial;inst.receiveShadow=true;scene.add(inst)
 }batch.clear()
}
function cardMat(cv){
 return new T.MeshLambertMaterial({map:tex(cv),alphaTest:.42,side:T.DoubleSide})
}
function card(m,x,z,w,h,y=0,turn=0){
 place(plane,m,x,y+h*.5,z,w,h,1,-.18,turn)
}
const meadow=new T.Mesh(plane,new T.MeshLambertMaterial({map:tex(terrain(),true)}));
meadow.rotation.x=-Math.PI/2;meadow.scale.set(32,32,1);meadow.receiveShadow=true;scene.add(meadow);
const aura=tex(paint(96,96,(c,B)=>{
 const g=c.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffff75');g.addColorStop(1,'#ffffff00');B(0,0,96,96,g)
}));
function glow(x,y,z,s){
 let o=new T.Sprite(new T.SpriteMaterial({map:aura,color:0xff912a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);lights.push(o)
}
function lantern(x,z,h){
 box(dark,x,h/2,z,.102,h,.102);box(oak,x,h-.04,z,.33,.12,.32);
 box(glass,x,h+.17,z,.235,.33,.225);box(dark,x,h+.365,z,.36,.1,.35);
 box(0xb27339,x,h+.455,z,.16,.1,.17);glow(x,h+.16,z+.14,1.9);
}
function cottage(){
 const x=-3.58,z=-4.32,w=6.15,f=z+1.81;
 solids.push([x,z,3.25,2.04]);
 box(0x826550,x,.22,z,w+.18,.44,3.75);box(wall,x,1.43,z,w,2.25,3.62);
 for(let a of [-3,-2.8,-.85,.85,2.8,3])box(oak,x+a,1.48,f+.04,.15,2.38,.21);
 for(let y of [.43,2.33,2.55])box(oak,x,y,f+.06,w+.16,.14,.19);
 for(let s of [-1,1]){
 let a=x+s*1.9;
 box(dark,a,1.46,f+.045,1.39,1.43,.16);box(glass,a,1.46,f+.14,1.17,1.19,.05);
 for(let i of [-1,1])box(oak,a+i*.19,1.46,f+.18,.047,1.22,.065);
 box(oak,a,1.55,f+.18,1.2,.064,.06);box(boards,a,.81,f+.23,1.58,.26,.45);box(0xbb844e,a,.93,f+.24,1.66,.085,.46);
 glow(a,1.5,f+.22,2.4);
 for(let j=-1;j<=1;j++)card(flowers[j+1],a+j*.44,f+.43,.6,.48,.89);
 box(tiles,x,3.42,z+s*1.18,w+.78,.15,3.04,s*.672);box(oak,x,2.43,z+s*2.37,w+.88,.2,.18);
 for(let i of [-1,1])box(oak,x+i*3.44,3.38,z+s*1.18,.16,.24,3.12,s*.672)
 }
 box(0x9c4828,x,4.41,z,7.04,.16,.2);
 box(boards,x-2.12,4.06,z-.32,.68,1.65,.68);box(dark,x-2.12,4.86,z-.32,.84,.18,.85);
 box(dark,x,1.26,f+.1,1.45,2.04,.18);box(boards,x,1.18,f+.19,1.22,1.89,.07);
 for(let i=-2;i<=2;i++)box(0x603729,x+i*.216,1.18,f+.23,.018,1.83,.03);
 box(0xf2b54f,x+.42,1.03,f+.27,.1,.12,.105);
 box(glass,x,1.7,f+.24,.76,.44,.04);box(oak,x,1.7,f+.28,.054,.48,.04);
 for(let j=0;j<3;j++)box(0xa18970,x,.06+j*.085,f+.84-j*.22,1.8-j*.14,.16,.52);
 // Timbered triangular dormer, ridge faces the path.
 const s=new T.Shape();s.moveTo(-1.42,0);s.lineTo(0,1.34);s.lineTo(1.42,0);
 place(new T.ShapeGeometry(s),wall,x,2.43,f+.91,1,1,1);
 box(dark,x,2.39,f+.93,3.01,.13,.16);
 for(let dir of [-1,1]){
 box(tiledDormer,x+dir*.75,3.11,f-.32,2.17,.13,2.84,0,0,-dir*.76);
 box(oak,x+dir*.75,3.11,f+1.11,2.28,.19,.17,0,0,-dir*.76);
 box(oak,x+dir*.91,1.52,f+.74,.124,2.2,.13);
 box(oak,x+dir*.61,2.68,f+.95,.1,.56,.11);
 }
 box(oak,x,3.02,f+.95,.12,1.28,.1);
 const ring=new T.CylinderGeometry(.29,.29,.1,12);
 place(ring,dark,x,2.97,f+1.01,1,1,1,Math.PI/2);place(ring,glass,x,2.97,f+1.08,.71,1,.71,Math.PI/2);
 box(oak,x,2.97,f+1.16,.05,.45,.08);box(oak,x,2.97,f+1.16,.45,.05,.08);
 lantern(x+.93,f+.79,1.52);
}
const variants=(k,n)=>Array.from({length:n},()=>cardMat(foliage(k))),
 flowers=variants('flower',14),bush=variants('bush',5),tree=variants('tree',4),pink=variants('pink',3),tiledDormer=tiled('tile',1,1);
cottage();
function grove(x,z,s,rose=false){
 if(Math.abs(x-bank(z))<1.95)x=bank(z)+(x<bank(z)?-2.35:2.35);
 card(pick(rose?pink:tree),x,z,s,s*1.09);
 solids.push([x,z,.32,.3])
}
for(let i=0;i<40;i++)grove(r(-14,14),r(-14,-8),r(4.5,7),rand()<.18);
for(let i=0;i<15;i++){grove(r(-14,-10),r(-9,10),r(4,6));grove(r(13,14.5),r(-8,10),r(4.5,6))}
for(const row of [[-8,-3.1,5,true],[-10,2.8,5],[3.38,-4.32,5.3,true],[8.9,-5,6],[11.8,4.4,4.4,true],[-7.7,7.3,5.1,true],[3.8,9.3,4.4],[-3,10,4.6]])grove(...row);
function fence(x,z,count){
 for(let j=0;j<=count;j++){
 let a=x+j*1.33;box(oak,a,.48,z,.16,.96,.16);box(0xb27b4d,a,.96,z,.21,.08,.21);
 if(j)for(let h of [.29,.7])box(boards,a-.665,h,z-.06,1.32,.13,.08)
 }
 solids.push([x+.665*count,z,.665*count,.14])
}
fence(-12,-6.84,9);fence(1.9,-6.84,2);fence(9,-6.84,3);fence(-10,1.7,3);fence(-4.9,6.8,5);fence(8.6,-2.5,4);
const rock=new T.DodecahedronGeometry(1,0);
for(let i=0;i<820;i++){
 let z=r(-11,12),s=pick([-1,1]),x=bank(z)+s*r(1.44,1.72),a=r(.12,.48);
 if(Math.abs(z)<.94)a*=.1;
 place(rock,pick([0x736751,0x86775b,0x5c6141,0x676940,0x99a350]),x,-.073,z,a,a*.77,a*.76,rand(),rand());
}
for(let i=0;i<4100;i++){
 let x=r(-13,13),z=r(-10,10),d=Math.abs(x-bank(z));
 if(Math.abs(z)<.98&&x>3.95&&x<8.8||Math.abs(z-pathZ(x))<r(.8,1.09)||d<1.7||soil(x,z)||Math.abs(x+3.58)<1.03&&z<0||Math.abs(x-.55-sin(z*.8)*.7)<1&&z<0)continue;
 if(x>-6.74&&x<-.47&&z<-2.51&&z>-6.7)continue;
 let dense=d<2.32||z< -1.24||x< -5.7||z>6.8||x>8||z>1.27&&z<1.75;
 if(!dense&&rand()<.94)continue;
 let shrub=rand()<.38&&dense,a=shrub?r(.52,1.34):r(.34,.74);
 if(!dense)a*=.58;
 card(pick(shrub?bush:flowers),x,z,a,a*(shrub?.74:.94),-.04,r(-.55,.55));
}
for(let i=0;i<17;i++){
 let x=4.06+i*.29;
 box(boards,x,.105,0,.277,.15,1.72,0,0,0);
 for(let sign of [-1,1])for(let dx of [-.07,.07])box(dark,x+dx,.184,sign*.71,.036,.014,.04)
}
for(let sign of [-1,1]){
 for(let x of [4.11,8.62])lantern(x,sign*.84,1.02);
 for(let h of [.43,.76])box(oak,6.37,h,sign*.84,4.52,.09,.09);
 for(let x=4.86;x<8.5;x+=.75)box(oak,x,.48,sign*.84,.076,.72,.076)
}
lantern(1.95,-1.78,1.94);lantern(-6.41,1.6,1.46);
const waterMat=new T.ShaderMaterial({
 uniforms:{t:{value:0},dim:{value:1}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;uniform float t,dim;
 float hash(vec2 st){return fract(sin(dot(st,vec2(125.7,317.3)))*41375.2);}
 float noise(vec2 st){vec2 i=floor(st),f=fract(st);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 float z=p.z;float k=abs(p.x-6.55-.86*sin(z*.55)-.3*sin(z*1.13));
 float a=noise(p.xz*vec2(3.,29.)+vec2(t*.38,t*.7));float b=noise(p.xz*vec2(1.4,13.)-vec2(t*.36,t*.69));
 float bank=smoothstep(.56,1.7,k+a*.32);
 vec3 c=mix(vec3(.062,.33,.34),vec3(.012,.08,.066),bank);
 c+=vec3(.086,.16,.14)*(a+b-1.)+smoothstep(.79,.99,a*.68+b*.32)*.61;
 c*=mix(.46,1.,smoothstep(.62,1.26,abs(z)));gl_FragColor=vec4(c*dim,1.);}`
});
let riverGeo=new T.PlaneGeometry(3.2,30,1,240);riverGeo.rotateX(-Math.PI/2);
let pos=riverGeo.attributes.position;for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+bank(pos.getZ(i)));
const water=new T.Mesh(riverGeo,waterMat);water.position.y=.014;scene.add(water);
const darkLeaf=cardMat(foliage('tree'));darkLeaf.colorWrite=false;darkLeaf.depthWrite=false;
// Invisible overhead canopy catches sunlight beyond the upper edge of the view.
for(let i=0;i<22;i++){
 let shade=new T.Mesh(plane,darkLeaf);shade.scale.set(r(2,4.3),r(2,4.3),1);
 shade.position.set(r(-14,4),9,r(-1,11));shade.rotation.x=-Math.PI/2;shade.castShadow=true;scene.add(shade)
}

for(let j=0;j<4;j++)for(let i=0;i<5;i++){
 let x=-4.29+i*1.205,z=2.33+j*1.18;
 box(0x795339,x,.033,z,1.13,.075,1.1);
 for(let k=0;k<5;k++)box(pick([0x996946,0x96623d,0x885833]),x,.073,z-.42+k*.21,1.12,.045,.145);
}
flush();
const plots=[],plant=cardMat(foliage('crop')),sprout=cardMat(foliage('bush'));
let day=1,coins=0,mode=0;
for(let j=0;j<4;j++)for(let i=0;i<5;i++){
 let m=new T.Mesh(plane,plant);m.rotation.x=-.28;m.castShadow=m.receiveShadow=true;
 m.position.set(-4.29+i*1.205,.55,2.33+j*1.18);
 scene.add(m);plots.push({m,state:(i+j)%5===0?0:i<2?3:j%2?2:1});
}
const saveKey='peachbrook-spring-1';
try{let s=JSON.parse(localStorage.getItem(saveKey));if(s&&s.p.length===20){day=s.day;coins=s.coins;plots.forEach((q,i)=>q.state=s.p[i])}}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({day,coins,p:plots.map(q=>q.state)}))}catch{}}
function updatePlants(){
 for(let q of plots){
 let s=q.state,a=[0,.37,.61,1][s];q.m.visible=!!s;q.m.material=s===3?plant:sprout;
 q.m.scale.set(a,a*.89,1);q.m.position.y=.09+a*.41;
 }}
updatePlants();
const heroFrames=Array.from({length:4},(_,i)=>[0,1,2].map(j=>tex(farmer(i,j))));
function actor(x,z,m,h,w){
 let o=new T.Mesh(plane,m);o.position.set(x,h*.47,z);o.scale.set(w,h,1);o.rotation.x=-.35;o.castShadow=true;scene.add(o);
 const sh=new T.Mesh(plane,new T.MeshBasicMaterial({color:0x211321,transparent:true,opacity:.84,map:aura,depthWrite:false}));
 sh.rotation.x=-Math.PI/2;sh.scale.set(w*1.18,w*.8,1);scene.add(sh);o.userData.sh=sh;return o
}
const hero=actor(0,0,cardMat(farmer(0,0)),1.42,1.14),hens=[0,1,2].map(()=>actor(0,0,cardMat(chick()),.59,.59));
hero.material.emissive.setHex(0x564131);
const petals=new T.InstancedMesh(plane,new T.MeshBasicMaterial({color:0xffc6c5,side:T.DoubleSide}),256);
scene.add(petals);petals.frustumCulled=false;
const pollen=Array.from({length:256},()=>[r(-14,14),rand()*10,r(-10,9),r(.034,.095)]);
scene.background=new T.Color(0x364d34);
const target=new T.WebGLRenderTarget(1280,720,{samples:0});
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const fx=new T.ShaderMaterial({uniforms:{source:{value:target.texture},px:{value:new T.Vector2()},mood:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
fragmentShader:`uniform sampler2D source; uniform vec2 px;uniform float mood;varying vec2 v;
void main(){
 vec3 raw=texture2D(source,v).rgb,c=raw*2.,light=vec3(0.);
 float blur=3.*smoothstep(.17,.53,abs(v.y-.48));
 for(int i=0;i<10;i++){
 float a=float(i)*2.4;vec2 d=vec2(cos(a),sin(a))*px*sqrt(float(i)+1.);
 c+=texture2D(source,v+d*blur*.38).rgb;
 vec3 s=texture2D(source,v+d*3.).rgb;
 light+=max(s-vec3(.57),vec3(0.))*.093;
 }
 c=c/12.+light*vec3(.5,.35,.18);
 c*=1.-.94*dot(v-.5,v-.5);
 c+=vec3(.085,.055,.034)*pow(v.y,3.)*(1.-mood*.49);
 c=pow(max(vec3(.0),c),vec3(.98,1.015,1.01));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
post.add(new T.Mesh(plane,fx));
function resize(){
 let asp=innerWidth/innerHeight,scale=Math.min(devicePixelRatio,1920/innerWidth,1290/innerHeight,1.6);
 renderer.setSize(innerWidth*scale|0,innerHeight*scale|0,false);
 camera.aspect=asp;camera.fov=Math.min(35,Math.max(24,40/asp));camera.updateProjectionMatrix();
 target.setSize(canvas.width,canvas.height);fx.uniforms.px.value.set(1/canvas.width,1/canvas.height)
}
resize();addEventListener('resize',resize);
const pools=[[-3.5,-1.34],[4.1,.2],[1.96,-1.4],[8.5,-.2]].map(([x,z])=>{
 const l=new T.PointLight(0xff963c,0,3.7,1.6);l.position.set(x,1.38,z);scene.add(l);return l
});
function refreshTime(){
 pools.forEach(l=>l.intensity=[0,1.25,4.6][mode]);
 const row=[[0xffe2b8,2.25,0xfff5ed,1.29,1,'☀','08:00'],[0xff9946,2.5,0xffd6df,.89,.63,'◒','17:30'],[0x829aff,.39,0x96adff,.76,.2,'☾','20:00']][mode];
 dayLight.color.set(row[0]);dayLight.intensity=row[1];dayLight.position.set(-9,[13,5,11][mode],6);
 scene.fog.color.set([0xffe7bd,0xf9a082,0x414a77][mode]);sky.color.set(row[2]);sky.intensity=row[3];waterMat.uniforms.dim.value=row[4];
 fx.uniforms.mood.value=mode;hero.material.emissive.setHex([0x564131,0x695150,0x957254][mode]);lights.forEach(l=>l.material.opacity=[.16,.4,.64][mode]);
 $('clock').textContent='春 '+day+' 日 · '+row[6]+(coins?'　'+coins+' G':'');$('sun').textContent=row[5]
}
refreshTime();
let timer;
function say(s){$('msg').textContent=s;$('msg').style.opacity='1';clearTimeout(timer);timer=setTimeout(()=>$('msg').style.opacity='0',2600)}
function next(){
 mode=(mode+1)%3;
 if(!mode){
 day++;plots.forEach(p=>{if(p.state===2)p.state=3});updatePlants();save();say('新的一天 · 浇过水的萝卜成熟了')
 }refreshTime()
}
const keys=new Set(),p=hero.position;
let joy=null,dir=0,followX=0,followZ=0,near=null,last=0,elapsed=0;
const ring=new T.Mesh(new T.RingGeometry(.62,.65,4,1,Math.PI/4),new T.MeshBasicMaterial({color:0xffed9e,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
function act(){
 if(!near){say('走到菜地旁照料萝卜 · 点击时间可过夜');return}
 const q=near;
 if(q.state===3){coins+=10;q.state=0;say('收获萝卜　+10 G')}
 else if(q.state===2)say('已浇水 · 点击时间到第二天收获');
 else {q.state++;say(q.state===1?'播下了萝卜种子 · 再按一次浇水':'浇好水了 · 明天来收获')}
 updatePlants();save();refreshTime()
}
$('act').onclick=act;$('time').onclick=next;$('help').onclick=()=>say('按住并拖动来走路，靠近菜地操作。点右上角切换时段。');
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='KeyT')next();if(e.code==='KeyE'||e.code==='Space')act();
 if(e.code==='KeyH')document.body.classList.toggle('hide')
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();joy=null});
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);joy={x:e.clientX,z:e.clientY,u:0,v:0}};
canvas.onpointermove=e=>{if(joy){joy.u=e.clientX-joy.x;joy.v=e.clientY-joy.z}};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>joy=null;
function walk(x,z){
 if(z< -2.33&&x<.15)return false;
 if(x< -8.7||x>10.1||z< -6.2||z>6.18)return false;
 if(x>3.97&&x<8.81&&Math.abs(z)<.68)return true;
 if(Math.abs(x-bank(z))<1.7||x>3.97&&x<8.81&&Math.abs(z)<.96)return false;
 return !solids.some(([a,b,w,d])=>Math.abs(x-a)<w+.21&&Math.abs(z-b)<d+.18)
}
function step(ms){
 let dt=Math.min(.08,(ms-last)/1000);last=ms;let t=elapsed+=dt;
 let key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b));
 let x=key('D','Right')-key('A','Left'),z=key('S','Down')-key('W','Up');
 if(joy&&Math.hypot(joy.u,joy.v)>6){x=joy.u;z=joy.v}
 let len=Math.hypot(x,z),running=!!len;
 if(len){
 dir=Math.abs(x)>Math.abs(z)?x>0?1:3:z>0?0:2;
 let speed=(keys.has('ShiftLeft')?5.4:3.55)*dt/len;
 if(walk(p.x+x*speed,p.z))p.x+=x*speed;if(walk(p.x,p.z+z*speed))p.z+=z*speed
 }
 let deck=p.x>3.9&&p.x<8.87&&Math.abs(p.z)<.7?.18:soil(p.x,p.z)?.115:0;
 p.y=deck+.677+(running?Math.abs(sin(t*12))*.055:.012*sin(t*3));
 hero.material.map=heroFrames[dir][running?[0,1,0,2][I(t*10)%4]:0];
 hero.userData.sh.position.set(p.x,.023+deck,p.z);
 hens.forEach((h,i)=>{
 let x=2.3+.81*sin(t*.52+i*2.03),z=1.38+i*.79+.45*cos(t*.63+i*4);
 h.position.set(x,.273+.04*Math.abs(sin(t*6+i)),z);h.scale.x=cos(t*.52+i*2.03)>0?.59:-.59;
 h.userData.sh.position.set(x,.018,z)
 });
 near=null;let best=1.26;
 for(let q of plots){let v=q.m.position,d=Math.hypot(v.x-p.x,v.z-p.z);if(d<best){near=q;best=d}}
 ring.visible=!!near;if(near)ring.position.set(near.m.position.x,.14,near.m.position.z);
 let action='E　'+(near?['播种','浇水','看长势','收获'][near.state]:'照料菜地');if($('act').textContent!==action)$('act').textContent=action;
 followX+=(p.x-followX)*(1-Math.exp(-dt*6));followZ+=(p.z-followZ)*(1-Math.exp(-dt*6));
 let cx=followX*(camera.aspect<1?.94:Math.min(.67,1.06/camera.aspect)),cz=followZ*.72;
 camera.position.set(cx+1.6,16.45,cz+20.9);camera.lookAt(cx,1.18,cz);
 pollen.forEach(([a,b,c,s],i)=>{
 pivot.position.set(a+sin(t*.6+b)*1.34,10-(t*.56+b)%10,c+sin(t*.7+a)*.69);
 pivot.scale.set(s,s*.56,s);pivot.rotation.set(t*1.7+b,t+c,t*1.4+a);pivot.updateMatrix();petals.setMatrixAt(i,pivot.matrix)
 });petals.instanceMatrix.needsUpdate=true;
 waterMat.uniforms.t.value=t;
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho);
 requestAnimationFrame(step)
}
$('start').remove();requestAnimationFrame(step);
