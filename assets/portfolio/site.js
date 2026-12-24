// index.html ve qedy.html ortak kullanır: cam ışığı ve arka plandaki cam Q
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion:reduce)');

// Cam kenarındaki ışık imleci izler
addEventListener('pointermove',e=>{const g=e.target.closest?.('.btn,.glass');if(!g)return;
 const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

// Arka plan: uzay ve içinden ışık kırılan cam Q
const cv=$('#sky'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const FS=`precision highp float;
uniform vec2 R;uniform float T,S,Z,P;uniform vec2 M,O;uniform sampler2D N;uniform vec3 A,B;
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
vec3 h3(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
// n: sıklık, r: yarıçap (piksel), k: görünen oran, v: kaydırma hızı
vec3 stars(vec2 p,float n,float r,float k,float v){
 p.y-=P*v;p+=M*v*.12;vec2 g=p*n,i=floor(g);vec3 h=h3(i+n);if(h.z>k)return vec3(0.);
 vec2 d=(fract(g)-.2-.6*h.xy)/n*R.y*.5;float w=h.z/k,l=dot(d,d)/(r*r);
 float s=exp(-l)+.06*exp(-l*.05)*step(1.3,r);
 s+=step(1.6,r)*.5*(exp(-abs(d.x)*2.-abs(d.y)*.22)+exp(-abs(d.y)*2.-abs(d.x)*.22));
 return mix(vec3(.62,.8,1.),vec3(1.,.8,.62),h.x)*s*(.35+.65*w*w)*(.8+.2*sin(T*(.6+h.y*1.8)+h.x*40.));}
vec3 sky(vec2 p){
 vec2 w=vec2(p.x,p.y-P*.1)*.17+M*.004+vec2(T*.0011,.31);
 vec4 a=texture2D(N,w),b=texture2D(N,w*2.3+vec2(.37-T*.0016,.11));
 float ga=smoothstep(.40,.74,a.r*.78+b.r*.22),gb=smoothstep(.42,.74,a.g*.78+b.g*.22),dust=smoothstep(.44,.68,a.b*.7+b.b*.3);
 float la=exp(-.75*dot(p-vec2(1.05,.5),p-vec2(1.05,.5))),lb=exp(-.95*dot(p-vec2(-1.2,-.9),p-vec2(-1.2,-.9)));
 vec3 c=vec3(.007,.013,.028);
 c+=A*ga*(.16+1.05*la);
 c+=B*gb*(.10+1.05*lb);
 c+=vec3(.52,.16,.85)*ga*gb*(.35+.5*(la+lb));
 c+=mix(A,vec3(1.),.45)*pow(a.a,7.)*ga*(.12+.55*la)+mix(B,vec3(1.),.4)*pow(b.a,7.)*gb*(.08+.45*lb);
 return c*(1.-.72*dust)*mix(.6,1.,smoothstep(-.3,.9,p.x))*(R.x<R.y?.72:1.);} // yazı tarafı daha loş
float edge;
vec3 shade(vec2 uv){
 edge=0.;
 vec3 col=sky(uv);
 col+=stars(uv,34.,.75,.5,.12)*.55+stars(uv,15.,1.05,.42,.22)*.9+stars(uv,4.2,1.9,.3,.36);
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
   vec3 thru=sky(uv+v1.xy*.55)*1.25;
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
// Bulutsu gürültüsü: açılışta bir kez dokuya çizilir
const NS=`precision highp float;
float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// k: tekrar aralığı, doku kenarda dikişsiz birleşsin diye
float n(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(mod(i,k)),h(mod(i+vec2(1,0),k)),f.x),mix(h(mod(i+vec2(0,1),k)),h(mod(i+1.,k)),f.x),f.y);}
float fbm(vec2 p,float k){float a=.5,s=0.;p=p*k;for(int i=0;i<7;i++){s+=a*n(p,k);p=p*2.+3.3;k*=2.;a*=.5;}return s;}
void main(){vec2 p=gl_FragCoord.xy/1024.,w=vec2(fbm(p,7.),fbm(p+vec2(.52,.13),7.))*.37;
 gl_FragColor=vec4(fbm(p+w,7.),fbm(p+.61+w.yx,6.),fbm(p+.27+.8*w,10.),1.-abs(2.*fbm(p+.41+w,9.)-1.));}`;
const make=(gl,fs)=>{const pr=gl.createProgram();
 for(const [k,s] of [[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(k);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(sh));return null}gl.attachShader(pr,sh)}
gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return gl.getProgramParameter(pr,gl.LINK_STATUS)?pr:null};
{
const pr=gl&&make(gl,FS),np=pr&&make(gl,NS);
if(!np)cv.remove(); // CSS arka planı devralır
else{
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
 gl.viewport(0,0,1024,1024);gl.useProgram(np);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);
 const U={};for(const k of 'RTSZMOABP')U[k]=gl.getUniformLocation(pr,k);
 // Bölüm başına iki ışık rengi: [soğuk, sıcak]
 const mood=[['#top',[.16,.62,.95],[1,.36,.18]],['#qedy',[.1,.42,1],[.1,.78,.85]],['#projeler',[.12,.66,.78],[1,.42,.26]],['#deneyim',[.12,.48,.95],[.1,.72,.7]],['#topluluk',[.14,.6,.9],[1,.38,.3]],['#yetkinlik',[.2,.5,.95],[1,.62,.3]],['#trailer',[.1,.42,1],[.1,.78,.85]],['#story',[.2,.45,.95],[1,.36,.18]],['#systems',[.12,.66,.78],[1,.5,.3]],['#sectors',[.16,.5,1],[1,.42,.2]],['#gallery',[.1,.55,.85],[.12,.7,.65]],['#devlog',[.2,.5,.95],[1,.6,.3]],['#iletisim',[.2,.68,1],[1,.34,.24]]]
  .map(([s,a,b])=>[$(s+':not(dialog)'),a,b]).filter(m=>m[0]);
 let A=[...mood[0][1]],B=[...mood[0][2]],mx=0,my=0,tx=0,ty=0,q=1,slow=0,last=0,id=0,sy=scrollY,sm=0,ya=0,busy=false;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2},{passive:true});
 const size=()=>{const k=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(innerWidth*k);cv.height=Math.round(cv.clientHeight*k);gl.viewport(0,0,cv.width,cv.height)};
 const ease=x=>x*x*(3-2*x);
 const draw=now=>{
  // kaydırma yumuşatılarak izlenir; vh tuvalden okunur ki telefonda adres çubuğu gizlenince değişmesin
  const vh=cv.clientHeight,max=Math.max(1,document.documentElement.scrollHeight-innerHeight),f=still.matches||!sm?1:1-Math.exp(-(now-last)/110);
  sy+=(scrollY-sy)*f;sm+=(max-sm)*f;// Q sayfa boyunca tam tur atar (2π/2.2), sonda geri sarmaz; uzun atlamada dönüş hızı sınırlı
  const yt=still.matches?0:sy/sm*Math.max(1,Math.round(sm/vh*.1))*2.856,yd=.0014*Math.min(60,now-last);
  ya+=still.matches?-ya:Math.max(-yd,Math.min(yd,yt-ya));busy=Math.abs(scrollY-sy)>.5||Math.abs(yt-ya)>.002;
  const y=Math.max(0,sy),s=Math.min(y/vh,1),end=ease(Math.max(0,Math.min(1,1-(sm-y)/vh)));
  let m=mood[0];for(const k of mood)if(k[0].getBoundingClientRect().top<vh*.5)m=k;
  const k=still.matches?1:.05;for(let i=0;i<3;i++){A[i]+=(m[1][i]-A[i])*k;B[i]+=(m[2][i]-B[i])*k}
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  const asp=innerWidth/vh,tall=asp<.9,go=ease(s)*(1-end);
  // Q açılışta sağda, projelerde kenara çekilir, sonda geri gelir
  const x0=tall?0:asp*.47,y0=tall?.34:.16,z0=tall?asp*.92:.98;
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,still.matches?2:now/1000);gl.uniform1f(U.S,ya);
  gl.uniform1f(U.P,still.matches?0:y/vh);gl.uniform1f(U.Z,z0*(1+go*.25));gl.uniform2f(U.M,mx,my);gl.uniform2f(U.O,x0+go*asp*(tall?.8:.3),y0+go*.1);
  gl.uniform3fv(U.A,A);gl.uniform3fv(U.B,B);gl.drawArrays(gl.TRIANGLES,0,3)};
 const tick=now=>{id=requestAnimationFrame(tick);
  const dt=now-last;if(!busy&&scrollY>innerHeight&&dt<30)return; // açılıştan sonra 30 fps yeter
  if(dt<200&&scrollY<innerHeight){slow+=dt>26?1:-1;slow=Math.max(0,slow);if(slow>30&&q>.45){q*=.75;slow=0;size()}} // yavaş ekran kartında çözünürlük düşer
  draw(now);last=now};
 const run=()=>{cancelAnimationFrame(id);if(still.matches)draw(0);else if(!document.hidden)id=requestAnimationFrame(tick)};
 let sw=innerWidth,sh=cv.clientHeight;addEventListener('resize',()=>{if(innerWidth===sw&&cv.clientHeight===sh)return;sw=innerWidth;sh=cv.clientHeight;size();draw(still.matches?0:performance.now())});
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
