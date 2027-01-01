// Peachbrook · Draw original low-resolution canvas textures at startup.
let seed=827431;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
 r=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],I=Math.floor,
 tau=Math.PI*2,sin=Math.sin,cos=Math.cos;
function paint(w,h,fn){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;
 let c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
 let rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(I(x),I(y),Math.ceil(w),Math.ceil(h))};
 let oval=(x,y,a,b,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 let poly=(p,k)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(I(p[i]),I(p[i+1]));c.fillStyle=k;c.fill()};
 fn(c,rect,oval,poly);return cv
}
const bank=z=>6.55+.86*sin(z*.55)+.3*sin(z*1.13),
 pathZ=x=>-.42+.38*sin(x*.74)-.4*cos(x*.37),
 soil=(x,z)=>x>-4.9&&x<1.15&&z>1.72&&z<6.48;
function terrain(){
 return paint(2048,2048,(c,B,O,P)=>{
 let im=c.createImageData(2048,2048),d=im.data;
 const n=new Float32Array(256*256).map(()=>rand()*2-1);
 function noise(x,y){
  let i=I(x),j=I(y),a=x-i,b=y-j,k=(j&255)*256;
  return (1-b)*(n[k+(i&255)]*(1-a)+n[k+((i+1)&255)]*a)+b*(n[((k+256)&65535)+(i&255)]*(1-a)+n[((k+256)&65535)+((i+1)&255)]*a)
 }
 for(let j=0,k=0;j<2048;j++){
 let z=j/64-16,river=bank(z);
 for(let i=0;i<2048;i++,k+=4){
 let x=i/64-16,grain=noise(i/5,j/5),m=noise(i/26,j/26),l=noise(i/106,j/106),
 a=grain*.06+m*.14+l*.15, path=Math.min(Math.abs(z-pathZ(x))-.77,Math.abs(x-.55-sin(z*.8)*.7)-.8+Math.max(0,z)*1.3,Math.abs(x+3.8)-.65+Math.max(0,z, -3-z)),
 v=Math.abs(x-river)-1.5+a*.63, f=soil(x+a,z+a),color;
 if(v<0)color=[33,66,58];
 else if(f)color=[117,76,51];
 else if(path<a||v<.26)color=[166,135,97];
 else if(path<a+.14)color=[123,112,62];
 else color=[99+l*17,124+l*7,60];
 let t=1+grain*.093+m*.136+l*.15+r(-.08,.08);
 for(let b=0;b<3;b++)d[k+b]=color[b]*t;
 d[k+3]=255;
 }}
 c.putImageData(im,0,0);
 for(let j=0;j<110;j++)for(let i=0;i<118;i++){
 let x=i*18+r(-3,3)+j%2*9,y=j*14+r(-2,2),u=x/64-16,v=y/64-16;
 let dist=Math.min(Math.abs(v-pathZ(u))-.61,Math.abs(u-.55-sin(v*.8)*.7)-.65+Math.max(0,v)*1.3,Math.abs(u+3.8)-.48+Math.max(0,v,-3-v));
 if(dist>r(-.09,.19))continue;
 let a=r(6,10),b=r(5,8);
 let p=[x-a,y-2,x-a+4,y-b,x+a-3,y-b+1,x+a,y-1,x+a-2,y+b-2,x,y+b,x-a+1,y+b-2];
 P(p,'#70543ea6');c.save();c.translate(0,-1);P(p,pick(['#bda280','#b89c79','#aa8965','#c4a682','#b49474','#c0a786']));c.restore();B(x-a+4,y-b,6,1,'#f9e8c370');
 }
 for(let i=0;i<170000;i++){
 let x=rand()*2048,y=rand()*2048;B(x,y,r(.5,3.2),r(.5,2),pick(['#160d051c','#fff2bd26','#24181028','#ffffbf36']))}
 for(let i=0;i<20000;i++){
 let x=r(-14,14),z=r(-11,11);if(Math.abs(z-pathZ(x))<.79||soil(x,z)||Math.abs(x-.55-sin(z*.8)*.7)<.81&&z<0)continue;
 let u=x*64+1024,v=z*64+1024;
 for(let k=0;k<4;k++)B(u+r(-6,6),v+r(-4,3),r(1,4),r(1,4),pick(['#dedc784c','#c7de6a80','#293f22aa','#29352280','#fbf2cc55']));
 if(rand()<.08)O(u,v,2.3,1.8,'#fff5c6');
 }
 })
}
function pattern(kind){return paint(128,128,(c,B,O,P)=>{
 B(0,0,128,128,'#583827');
 if(kind==='tile'){
 for(let j=-1;j<8;j++)for(let i=-1;i<8;i++){
 let x=i*16+j%2*8,y=j*16;
 let g=c.createLinearGradient(x,0,x+16,0);
 ['#814128','#ce7241','#e58b50','#c26236','#994926'].forEach((v,i)=>g.addColorStop(i/4,v));
 B(x,y,15,15,g);B(x,y,16,4,'#4118105c');B(x,y+13,14,2,'#ffc38968');B(x,y,15,15,pick(['#4d13152b','#ffdf9312','#48121412','#fff5cc0b']));
 }}else{
 let plank=kind==='wood';
 for(let i=0;i<8;i++){
 B(0,i*16,128,plank?15:16,plank?pick(['#905239','#9f6341','#ac6f46','#98603e']):'#f1d7ad');
 B(0,i*16,128,1,plank?'#cf9561':'#c49d79');
 }
 for(let i=0;i<880;i++)B(rand()*128,rand()*128,r(1,16),1,rand()<.5?'#4e311016':'#ffe7b11a')
 }
 for(let i=0;i<3400;i++)B(rand()*128,rand()*128,1,1,rand()<.5?'#16060020':'#fff7c825');
})}
const greens=['#142e29','#28462b','#36572c','#52783a','#799643','#a8b952','#c2c567'],
 pinks=['#613b4b','#934761','#c0647a','#dd8493','#f8a3ad','#ffc4be','#ffe3d2'];
function foliage(type){
 const tree=type==='tree'||type==='pink',pink=type==='pink',flower=type==='flower',w=tree?224:72,h=tree?244:64;
 return paint(w,h,(c,B,O,P)=>{
 let pal=pink?pinks:greens;
 if(tree){
 P([79,242,96,224,105,161,86,136,55,111,91,127,109,141,124,95,123,147,170,116,156,140,125,169,120,221,140,243,111,236,106,242,103,235],'#442c23');
 P([91,235,104,213,112,161,89,132,120,155,113,218],'#77442d');
 P([104,219,112,177,109,215,96,234],'#af7442');
 }
 function tuft(x,y,s){
 O(x,y,s,s*.71,pal[1]);
 for(let j=0;j<125;j++){
 let a=rand()*tau,b=Math.sqrt(rand()),u=cos(a)*b,v=sin(a)*b,Y=y+v*s*.72,X=x+u*s;
 let level=I(Math.max(0,Math.min(6,2.85-v*2.45-u*.84+r(-1.35,1.35))));
 B(X,Y,s*.27+1,s*.18+1,pal[level]);
 B(X-2,Y-1,s*.15+1,2,pal[Math.min(6,level+1)]);
 }}
 if(tree){
 for(let row=0;row<5;row++){
 let size=[62,77,72,54,22][row];
 for(let i=0;i<9;i++)tuft(110+r(-size,size),140-row*24+r(-11,10),r(18,34))
 }
 }else if(flower){
 let color=pick([['#6a528f','#a687e8','#e2d5ff'],['#a24b4f','#fc946c','#ffce9d'],['#51397f','#9573d8','#d3b9ff'],['#bd7383','#ffb6bc','#ffede3'],['#b78c46','#f9e6be','#fffef2']]);
 for(let i=0;i<39;i++){
 let x=r(6,65),y=r(7,47);B(x,y,2,61-y,'#466633');
 for(let k=0;k<5;k++)B(x+r(-5,4),r(y,59),r(2,6),r(2,5),pick(greens.slice(1,6)));
 if(i%2===0)for(let k=0;k<5;k++)B(x+r(-3,2),y-k*2,4,4,color[I(k/2)]);
 }
 }else if(type==='crop'){
 for(let i=0;i<4;i++)O(22+i*9,47,8,10,'#ffceb0');
 for(let i=0;i<16;i++){let x=r(6,66),y=r(5,36);P([34,54,x-6,y+6,x,y,x+8,y+3,39,52],pick(greens.slice(2)));B(x-3,y,6,3,'#d9e887')}
 }else{for(let i=0;i<13;i++)tuft(r(14,54),r(20,49),r(9,16))}
 })
}
function farmer(direction,step){
 return paint(32,40,(c,B,O,P)=>{
 const line='#352135',boot='#64362d',red='#ca5233',lit='#ff9261',skin='#ffd19b',hair='#552938',mint='#499790';
 if(direction===3){c.translate(32,0);c.scale(-1,1)}
 const back=direction===2,side=direction%2;
 for(let i=0;i<2;i++){
 let rise=step===i+1?2:0,x=(side?13:10)+i*(side?2:7)+(side&&step?(i?3:-3):0);
 B(x,30-rise,6,9,line);B(x+1,32-rise,4,5,boot);B(x+1,33-rise,4,1,'#c78154');
 }
 c.translate(0,step?-1:0);
 B(9,21,14,13,line);B(10,23,12,10,'#255568');B(11,23,10,8,mint);B(11,25,10,1,'#97d7b0');
 if(!side)for(let i of [12,19]){B(i,22,2,10,boot);B(i,27,2,2,'#ffca68')}
 for(let i of (side?[12]:[6,21])){let y=23+(step===1?1:0);B(i,y,5,9,line);B(i+1,y+1,3,4,'#fff5ca');B(i+1,y+5,3,3,skin)}
 if(back||side){let x=side?6:11;B(x,23,10,10,line);B(x+1,24,8,8,'#a75531');B(x+1,24,8,4,'#ef9a52');B(x+4,27,2,3,'#ffe17d')}
 B(8,20,16,4,line);B(9,21,14,2,red);B(10,21,8,1,lit);
 B(5,10,22,9,line);B(7,17,18,4,line);B(7,10,18,8,hair);B(6,16,3,5,hair);
 if(!back){
 let x=side?13:9;
 B(x,12,side?13:14,7,'#e88e69');B(x+1,14,side?12:12,6,skin);
 for(let i of (side?[21]:[11,19])){B(i,14,2,4,line);B(i,14,1,1,'#fff')}B(x+1,17,3,1,'#ff886f');B(9,12,5,2,hair);B(15,12,2,3,hair);if(side)B(10,13,5,5,hair);
 }
 B(8,3,16,10,line);B(10,2,12,2,line);B(7,6,18,5,line);B(9,4,14,6,'#e59e42');B(10,3,12,5,'#ffce64');B(11,4,6,2,'#fff8b5');B(8,8,16,3,red);
 B(2,10,28,3,line);B(5,9,22,2,line);B(3,11,26,1,'#f5ad40');B(5,10,22,1,'#ffdf83');B(7,9,4,1,'#fffed2');B(22,7,3,3,'#fef3bc');B(23,8,1,1,'#eb6943')
 })
}
function chick(){return paint(24,24,(c,B,O,P)=>{
 B(12,3,6,5,'#be372c');B(14,2,2,2,'#e83d2d');B(8,19,2,4,'#d68331');B(14,19,2,4,'#d68331');
 B(3,10,17,9,'#875543');B(5,11,13,10,'#b68562');B(2,8,5,7,'#f4dfb5');B(5,10,14,9,'#ffeec4');B(11,6,8,10,'#fffadb');B(16,9,2,2,'#311b22');B(19,11,4,2,'#ff941f');B(17,13,2,3,'#cf4331');B(6,12,7,5,'#dfb888');B(5,12,7,4,'#fffcef')
})}
