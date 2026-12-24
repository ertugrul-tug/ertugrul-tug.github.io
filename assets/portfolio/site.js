// index.html ve qedy.html ortak kullanır: cam ışığı ve arka plandaki cam Q
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion:reduce)');

// Cam kenarındaki ışık imleci izler
addEventListener('pointermove',e=>{const g=e.target.closest?.('.btn,.glass');if(!g)return;
 const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

// Arka plan: ışık alanı ve içinden ışık kırılan cam Q
const cv=$('#sky'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const FS=`precision highp float;
uniform vec2 R;uniform float T,S,Z;uniform vec2 M,O;uniform vec3 A,B;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
mat3 Q;
float map(vec3 p){p=Q*p;
 float ring=length(vec2(length(p.xy)-1.,p.z))-.33;
 vec3 a=vec3(.52,-.52,0.),b=vec3(1.18,-1.2,0.);vec3 pa=p-a,ba=b-a;
 float tail=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.25;
 float h=clamp(.5+.5*(tail-ring)/.16,0.,1.);return mix(tail,ring,h)-.16*h*(1.-h);}
vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float box(vec3 d,vec3 l,float w){return smoothstep(w,1.,dot(d,normalize(l)));}
// cam nesnenin içinde yansıyan stüdyo
vec3 env(vec3 d){
 vec3 c=mix(vec3(.01,.035,.06),A*.38,smoothstep(-.7,.9,d.y));
 c+=A*2.1*box(d,vec3(.9,.55,-.4),.62);
 c+=B*2.3*box(d,vec3(-.8,-.6,-.35),.64);
 c+=vec3(1.,.98,.95)*3.*box(d,vec3(-.35,.9,.5),.86);
 c+=vec3(.8,.95,1.)*.8*smoothstep(.07,.0,abs(d.y+.18*sin(d.x*3.+T*.25)-.12));
 return c;}
vec3 sky(vec2 p){
 vec2 q=p+.18*vec2(sin(p.y*1.7+T*.13),cos(p.x*1.4-T*.11));
 vec3 c=vec3(.012,.032,.052);
 c+=A*.62*exp(-1.5*dot(q-vec2(1.05,.62),q-vec2(1.05,.62)));
 c+=B*.60*exp(-1.9*dot(q-vec2(-1.15,-.95),q-vec2(-1.15,-.95)));
 c+=mix(A,B,.5)*.16*exp(-6.*pow(q.y+.35*q.x+.12*sin(q.x*2.2+T*.2),2.));
 return c;}
float edge;
vec3 shade(vec2 uv){
 edge=0.;
 vec3 col=sky(uv);
 vec3 ro=vec3(0.,0.,6.),rd=normalize(vec3((uv-O)/Z,-3.));
 float b=dot(ro,rd),h=b*b-dot(ro,ro)+4.2;
 if(h>0.){
  float yw=.55*sin(T*.32)+M.x*.45+S*2.2,pt=-.28+.18*sin(T*.24)+M.y*.3;
  mat2 y=rot(yw),x=rot(pt);
  Q=mat3(1.,0.,0.,0.,x[0][0],x[0][1],0.,x[1][0],x[1][1])*mat3(y[0][0],0.,y[0][1],0.,1.,0.,y[1][0],0.,y[1][1]);
  float t=-b-sqrt(h),d=1.,near=1.;
  for(int i=0;i<56;i++){d=map(ro+rd*t);near=min(near,d);if(d<.0012||t>9.)break;t+=d;}
  if(d<.004){
   vec3 p=ro+rd*t,n=nor(p),r=reflect(rd,n);
   edge=step(dot(-rd,n),.3);
   float f=.05+.95*pow(1.-max(dot(-rd,n),0.),4.);
   vec3 i1=refract(rd,n,.72),q=p-n*.02;float s=0.;
   for(int i=0;i<30;i++){float k=-map(q+i1*s);if(k<.002)break;s+=max(k,.012);}
   vec3 e=q+i1*s,m=-nor(e);
   vec3 v0=refract(i1,m,1.26),v1=refract(i1,m,1.32),v2=refract(i1,m,1.38),tir=reflect(i1,m);
   if(dot(v0,v0)<.1)v0=tir;if(dot(v1,v1)<.1)v1=tir;if(dot(v2,v2)<.1)v2=tir;
   vec3 g=vec3(env(v0).r,env(v1).g,env(v2).b);
   vec3 thru=sky(uv+v1.xy*.55);
   g=mix(g,thru*1.5,.35)*exp(-s*vec3(.30,.12,.07));
   vec3 lit=mix(g,env(r),f)+pow(max(dot(r,normalize(vec3(-.35,.8,.55))),0.),90.)*1.6;
   col=lit;
  } else {col+=(A+B)*.05*exp(-near*7.);edge=step(near,.02);}
 }
 return col/(1.+col*.42);}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y,e=vec2(.25,.75)/R.y,f=vec2(.75,-.25)/R.y;
 vec3 col=shade(uv);
 // yalnız kenar pikselleri dört örnekle yumuşatılır
 if(edge>.5)col=(shade(uv+e)+shade(uv-e)+shade(uv+f)+shade(uv-f))/4.;
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
 gl_FragColor=vec4(pow(max(col,0.),vec3(.82)),1.);
}`;
const make=(gl,fs)=>{const pr=gl.createProgram();
 for(const [k,s] of [[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(k);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(sh));return null}gl.attachShader(pr,sh)}
gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return gl.getProgramParameter(pr,gl.LINK_STATUS)?pr:null};
{
const pr=gl&&make(gl,FS);
if(!pr)cv.remove(); // CSS arka planı devralır
else{
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const U={};for(const k of 'RTSZMOAB')U[k]=gl.getUniformLocation(pr,k);
 // Bölüm başına iki ışık rengi: [soğuk, sıcak]
 const mood=[['#top',[.16,.62,.95],[1,.36,.18]],['#qedy',[.1,.42,1],[.1,.78,.85]],['#projeler',[.12,.66,.78],[1,.42,.26]],['#deneyim',[.12,.48,.95],[.1,.72,.7]],['#topluluk',[.14,.6,.9],[1,.38,.3]],['#yetkinlik',[.2,.5,.95],[1,.62,.3]],['#trailer',[.1,.42,1],[.1,.78,.85]],['#story',[.2,.45,.95],[1,.36,.18]],['#systems',[.12,.66,.78],[1,.5,.3]],['#sectors',[.16,.5,1],[1,.42,.2]],['#gallery',[.1,.55,.85],[.12,.7,.65]],['#devlog',[.2,.5,.95],[1,.6,.3]],['#iletisim',[.2,.68,1],[1,.34,.24]]]
  .map(([s,a,b])=>[$(s),a,b]).filter(m=>m[0]);
 let A=[...mood[0][1]],B=[...mood[0][2]],mx=0,my=0,tx=0,ty=0,q=1,slow=0,last=0,id=0;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2},{passive:true});
 const size=()=>{const k=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(innerWidth*k);cv.height=Math.round(cv.clientHeight*k);gl.viewport(0,0,cv.width,cv.height)};
 const ease=x=>x*x*(3-2*x);
 const draw=now=>{
  const vh=innerHeight,y=scrollY,s=Math.min(y/vh,1),end=ease(Math.max(0,Math.min(1,1-(document.documentElement.scrollHeight-vh-y)/vh)));
  let m=mood[0];for(const k of mood)if(k[0].getBoundingClientRect().top<vh*.5)m=k;
  const k=still.matches?1:.05;for(let i=0;i<3;i++){A[i]+=(m[1][i]-A[i])*k;B[i]+=(m[2][i]-B[i])*k}
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  const asp=innerWidth/vh,tall=asp<.9,go=ease(s)*(1-end);
  // Q açılışta sağda, projelerde kenara çekilir, sonda geri gelir
  const x0=tall?0:asp*.47,y0=tall?.34:.16,z0=tall?asp*.92:.98;
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,still.matches?2:now/1000);gl.uniform1f(U.S,still.matches?0:y/vh*.35*(1-end));
  gl.uniform1f(U.Z,z0*(1+go*.25));gl.uniform2f(U.M,mx,my);gl.uniform2f(U.O,x0+go*asp*(tall?1.15:.62),y0+go*.1);
  gl.uniform3fv(U.A,A);gl.uniform3fv(U.B,B);gl.drawArrays(gl.TRIANGLES,0,3)};
 const tick=now=>{id=requestAnimationFrame(tick);
  const dt=now-last;if(scrollY>innerHeight&&dt<30)return; // açılıştan sonra 30 fps yeter
  if(dt<200&&scrollY<innerHeight){slow+=dt>26?1:-1;slow=Math.max(0,slow);if(slow>30&&q>.45){q*=.75;slow=0;size()}} // yavaş ekran kartında çözünürlük düşer
  last=now;draw(now)};
 const run=()=>{cancelAnimationFrame(id);if(still.matches)draw(0);else if(!document.hidden)id=requestAnimationFrame(tick)};
 addEventListener('resize',()=>{size();if(still.matches)draw(0)});
 addEventListener('scroll',()=>{if(still.matches)draw(0)},{passive:true});
 document.addEventListener('visibilitychange',run);still.addEventListener('change',run);
 cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(id);cv.remove()});
 size();run();
}
}

// Galeri: kareye tıklayınca büyür, ok tuşlarıyla gezilir
if($('#kutu')){
const all=[...document.querySelectorAll('.shots button')],box=$('#kutu');let at=0;
const show=i=>{at=(i+all.length)%all.length;const m=all[at].querySelector('img');$('#buyuk').src=m.src;$('#buyuk').alt=m.alt;$('#yazi').textContent=all[at].dataset.cap};
all.forEach((b,i)=>b.onclick=()=>{show(i);box.showModal()});
$('#geri').onclick=()=>show(at-1);$('#ileri').onclick=()=>show(at+1);$('#kapat').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
box.onkeydown=e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)};
}
