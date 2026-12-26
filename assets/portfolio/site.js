// index.html ve qedy.html ortak kullanır: cam ışığı ve arka plandaki cam Q
const $=s=>document.querySelector(s);
const still=matchMedia('(prefers-reduced-motion:reduce)');

// Cam kenarındaki ışık imleci izler
addEventListener('pointermove',e=>{const g=e.target.closest?.('.btn,.glass');if(!g)return;
 const r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

// Açılış yazıları .basla gelince akar: Q'nun ilk karesi hazır olunca, WebGL yoksa hemen
const basla=()=>{const c=document.documentElement.classList;if(c.contains('basla'))return;c.add('basla');setTimeout(()=>c.remove('giris'),3200)};

// Arka plan: uzay ve içinden ışık kırılan cam Q
const cv=$('#sky'),gl=cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
const UNI=`precision highp float;
uniform vec2 R;uniform float T,S,Z,P,W;uniform vec2 M,O;uniform sampler2D N;uniform vec3 A,B;
`,LIT=`vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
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
 vec2 d=(fract(g)-.2-.6*h.xy)/n*R.y*.5,o=normalize(p+.001);d-=o*dot(d,o)*min(W*1.4,.97);float w=h.z/k,l=dot(d,d)/(r*r);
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
`;
const FS=UNI+`uniform float V;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
mat3 Q;
float map(vec3 p){p=Q*p;
 float ring=length(vec2(length(p.xy)-1.,p.z))-.33;
 vec3 a=vec3(.52,-.52,0.),b=vec3(1.18,-1.2,0.);vec3 pa=p-a,ba=b-a;
 float tail=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.25;
 float h=clamp(.5+.5*(tail-ring)/.16,0.,1.);return mix(tail,ring,h)-.16*h*(1.-h);}
`+LIT+`float edge;
vec3 shade(vec2 uv){
 edge=0.;
 vec3 col=sky(uv);
 col+=stars(uv*(1.+W*.5),34.,.75,.5,.12)*.55+stars(uv*(1.+W*1.1),15.,1.05,.42,.22)*.9+stars(uv*(1.+W*2.),4.2,1.9,.3,.36);
 vec3 ro=vec3(0.,0.,6.),rd=normalize(vec3((uv-O)/Z,-3.));
 float b=dot(ro,rd),h=b*b-dot(ro,ro)+4.2;
 if(h>0.){
  float yw=.55*sin(T*.32)+M.x*.45+S*2.2,pt=-.28+.18*sin(T*.24)+M.y*.3;
  mat2 y=rot(yw),x=rot(pt),v=rot(V);
  Q=mat3(1.,0.,0.,0.,x[0][0],x[0][1],0.,x[1][0],x[1][1])*mat3(y[0][0],0.,y[0][1],0.,1.,0.,y[1][0],0.,y[1][1])*mat3(1.,0.,0.,0.,v[0][0],v[0][1],0.,v[1][0],v[1][1]);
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
// Buton: aynı camdan yatık bir tüp. D: boyut, C: ekrandaki yeri, K: yarı yükseklik, V/Y: cam rengi, G: yoğunluk
// E: kart için kenar kalınlığı ve köşe yarıçapı (0 ise buton), F: uzun kartlarda parça kaydırması
const BS=UNI+`uniform vec2 D,C,E;uniform float K,G,F;uniform vec3 V,Y;
float w,cap;
float map(vec3 p){p.x=max(abs(p.x)-w,0.);return length(p)-1.;}
`+LIT+`
void main(){
 vec2 px=gl_FragCoord.xy+vec2(0.,F)-D*.5,P=px*2./D.y,l=P,c;cap=1.;w=D.x/D.y-1.;
 if(E.x>0.){ // kart: yalnız kenarı yuvarlak cam, ortası boş kalır
  vec2 q=abs(px)-D*.5+E.y;float t=(E.y-length(max(q,0.))-min(max(q.x,q.y),0.))/E.x;
  if(t>1.){gl_FragColor=vec4(0.);return;}
  vec2 a=q.x>0.&&q.y>0.?normalize(q):q.x>q.y?vec2(1.,0.):vec2(0.,1.);
  c=a*sign(px)*clamp(1.-t,0.,.995);l=c;w=0.;cap=.86*(1.-smoothstep(.35,1.,t));
 }else{c=vec2(sign(l.x)*max(abs(l.x)-w,0.),l.y);c*=min(1.,.995/max(length(c),.001));}
 vec3 n=vec3(c,sqrt(1.-dot(c,c))),rd=vec3(0.,0.,-1.),r=reflect(rd,n);
 float f=.04+.96*pow(1.-n.z,4.);
 vec3 i1=refract(rd,n,.72),q=vec3(l,n.z)-n*.02;float s=0.;
 for(int i=0;i<24;i++){float k=-map(q+i1*s);if(k<.003)break;s+=max(k,.015);}
 vec3 m=-nor(q+i1*s),v0=refract(i1,m,1.24),v1=refract(i1,m,1.32),v2=refract(i1,m,1.40),tir=reflect(i1,m);
 if(dot(v0,v0)<.1)v0=tir;if(dot(v1,v1)<.1)v1=tir;if(dot(v2,v2)<.1)v2=tir;
 vec3 o=vec3(M*.25,0.),g=vec3(env(v0+o).r,env(v1+o).g,env(v2+o).b);
 vec2 u=C+P*K;
 vec3 t=vec3(sky(u+v0.xy*.30).r,sky(u+v1.xy*.33).g,sky(u+v2.xy*.36).b);
 g=mix(g*.55,t*1.7,.62)*exp(-s*vec3(.16,.08,.05));
 vec3 k=mix(V,Y,smoothstep(-.7,.7,l.x/(w+1.)));k*=k;
 g=g*mix(vec3(1.),k*2.2,G)+k*G*(.13+.75*pow(1.-n.z,1.3));
 g*=1.-.35*smoothstep(.8,.1,abs(l.y)); // yazının arkası loş kalır
 // tek ışık noktası ekranın sağ üstünde: her buton onu kendi yerinden yansıtır
 vec2 b=normalize(vec2(1.1,1.3)+M*.3-u);float e=length(c),a=max(dot(c/max(e,.001),b),0.),z=max(dot(c/max(e,.001),-b),0.);
 vec3 h=(e-vec3(.90,.865,.83))/.035;
 vec3 col=mix(g,env(r+o),f)+exp(-h*h)*(.75*a*a*a+.35*z*z*z)+vec3(.8,.93,1.)*pow(e,14.)*(.10+.55*a*a+.25*z*z);
 float x=E.x>0.?(px.x-b.x*D.x*.36)/(E.x*4.):(l.x-b.x*(w+.35))/.55,y=(l.y-.7)/.08;col+=exp(-x*x-y*y)*.7;if(E.x>0.)col*=1.45;
 col=col/(1.+col*.42);
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
 gl_FragColor=vec4(pow(max(col,0.),vec3(.82))*cap,cap);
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
const pr=gl&&make(gl,FS),np=pr&&make(gl,NS),bp=np&&make(gl,BS);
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
 const X={};if(bp)for(const k of 'RTMABPDCKGVYEF')X[k]=gl.getUniformLocation(bp,k);
 const U={};for(const k of 'RTSZMOABPVW')U[k]=gl.getUniformLocation(pr,k);
 // Bölüm başına iki ışık rengi: [soğuk, sıcak]
 const mood=[['#top',[.16,.62,.95],[1,.36,.18]],['#qedy',[.1,.42,1],[.1,.78,.85]],['#projeler',[.12,.66,.78],[1,.42,.26]],['#deneyim',[.12,.48,.95],[.1,.72,.7]],['#topluluk',[.14,.6,.9],[1,.38,.3]],['#yetkinlik',[.2,.5,.95],[1,.62,.3]],['#trailer',[.1,.42,1],[.1,.78,.85]],['#story',[.2,.45,.95],[1,.36,.18]],['#systems',[.12,.66,.78],[1,.5,.3]],['#sectors',[.16,.5,1],[1,.42,.2]],['#gallery',[.1,.55,.85],[.12,.7,.65]],['#devlog',[.2,.5,.95],[1,.6,.3]],['#iletisim',[.2,.68,1],[1,.34,.24]]]
  .map(([s,a,b])=>[$(s+':not(dialog)'),a,b]).filter(m=>m[0]);
 let A=[...mood[0][1]],B=[...mood[0][2]],mx=0,my=0,tx=0,ty=0,q=1,slow=0,last=0,id=0,sy=scrollY,sm=0,ya=0,busy=false;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2},{passive:true});
 // Q tutulup çevrilir: yaw/pit açı (radyan), vy/vp hız (radyan/sn), at: ekrandaki yeri [x, y, yarıçap]
 let yaw=0,pit=0,vy=0,vp=0,hold=null,at=[0,0,0];const root=document.documentElement;
 const onQ=e=>Math.hypot(e.clientX-at[0],e.clientY-at[1])<at[2]&&!e.target.closest?.('a,button,dialog,video,.glass,h1,h2,h3,p,footer');
 addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button||!onQ(e))return;hold={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};vy=vp=0;root.classList.add('tut')});
 addEventListener('pointermove',e=>{
  if(!hold){if(e.pointerType==='mouse')root.classList.toggle('ust',!!onQ(e));return}if(e.pointerId!==hold.id)return;
  const k=1.2/at[2],a=(e.clientX-hold.x)*k,b=(e.clientY-hold.y)*k,dt=Math.max(4,e.timeStamp-hold.t)/1000,lim=v=>Math.max(-14,Math.min(14,v));
  yaw+=a;pit=Math.max(-1.3,Math.min(1.3,pit+b));vy+=(lim(a/dt)-vy)*.4;vp+=(lim(b/dt)-vp)*.4;hold.x=e.clientX;hold.y=e.clientY;hold.t=e.timeStamp;if(still.matches)draw(0)},{passive:true});
 for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId!==hold?.id)return;if(still.matches||e.timeStamp-hold.t>90)vy=vp=0;hold=null;root.classList.remove('tut')});
 // bırakınca savrulur, yavaşlayınca en yakın düz duruşa yaylanır
 const spin=d=>{if(hold||still.matches)return;
  vy*=Math.exp(-d*1.1);if(Math.abs(vy)<1.6)vy-=((yaw-Math.round(yaw/6.28319)*6.28319)*4+vy*2.6)*d;yaw+=vy*d;
  vp-=(pit*9+vp*4)*d;pit+=vp*d};
 // Açılış: Q uzaktan dönerek gelir, yerine hafif yaylanarak oturur. geç: animasyonda geçen süre (takılan kare atlatmaz)
 let gec=root.classList.contains('giris')&&scrollY<9&&!still.matches?0:9999,kare=0;
 const size=()=>{const k=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(innerWidth*k);cv.height=Math.round(cv.clientHeight*k);gl.viewport(0,0,cv.width,cv.height)};
 const ease=x=>x*x*(3-2*x);
 // Buton ve kart camları aynı tuvalde çizilip kendi tuvallerine kopyalanır, sonra gökyüzü üstüne yazar
 const parts=[document.getElementsByClassName('btn'),document.getElementsByClassName('glass')],own=new WeakMap();let odd=0;
 const rgb=v=>v.trim().split(/\s+/).map(x=>x/255);
 const glass=(t,p)=>{
  gl.useProgram(bp);const W=innerWidth,H=cv.clientHeight;
  gl.uniform2f(X.R,W,H);gl.uniform1f(X.T,t);gl.uniform1f(X.P,p);gl.uniform2f(X.M,mx,my);gl.uniform3fv(X.A,A);gl.uniform3fv(X.B,B);
  for(const [card,list] of parts.entries())for(const b of list){
   const r=b.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;
   let c=own.get(b);if(!c){c=document.createElement('canvas');c.className='lens';c.setAttribute('aria-hidden','true');b.append(c);own.set(b,c=c.getContext('2d'))}
   const d=Math.min(devicePixelRatio||1,card?1.5:2,cv.width/b.offsetWidth),w=Math.round(b.offsetWidth*d),h=Math.round(b.offsetHeight*d),s=getComputedStyle(b);
   if(c.canvas.width!==w||c.canvas.height!==h){c.canvas.width=w;c.canvas.height=h}
   gl.uniform2f(X.D,w,h);gl.uniform2f(X.C,(r.left+r.right-W)/H,(H-r.top-r.bottom)/H);gl.uniform1f(X.K,r.height/H);
   if(card){gl.uniform2f(X.E,parseFloat(s.getPropertyValue('--e'))*d,Math.min(parseFloat(s.borderTopLeftRadius)*d,h/2));gl.uniform1f(X.G,0)}
   else{gl.uniform2f(X.E,0,0);gl.uniform3fv(X.V,rgb(s.getPropertyValue('--t')));gl.uniform3fv(X.Y,rgb(s.getPropertyValue('--t2')));gl.uniform1f(X.G,+s.getPropertyValue('--a'))}
   c.clearRect(0,0,w,h);
   for(let y=0;y<h;y+=cv.height){const n=Math.min(cv.height,h-y);gl.viewport(0,0,w,n);gl.uniform1f(X.F,h-y-n);gl.drawArrays(gl.TRIANGLES,0,3);c.drawImage(cv,0,cv.height-n,w,n,0,y,w,n)}}
  gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pr)};
 if(bp)document.documentElement.classList.add('cam');
 const draw=now=>{
  // kaydırma yumuşatılarak izlenir; vh tuvalden okunur ki telefonda adres çubuğu gizlenince değişmesin
  const vh=cv.clientHeight,max=Math.max(1,document.documentElement.scrollHeight-innerHeight),f=still.matches||!sm?1:1-Math.exp(-(now-last)/110);
  sy+=(scrollY-sy)*f;sm+=(max-sm)*f;// Q sayfa boyunca tam tur atar (2π/2.2), sonda geri sarmaz; uzun atlamada dönüş hızı sınırlı
  const yt=still.matches?0:sy/sm*Math.max(1,Math.round(sm/vh*.1))*2.856,yd=.0014*Math.min(60,now-last);
  ya+=still.matches?-ya:Math.max(-yd,Math.min(yd,yt-ya));spin(Math.min(.05,Math.max(0,now-last)/1000));busy=!!hold||Math.abs(scrollY-sy)>.5||Math.abs(yt-ya)>.002||Math.abs(vy)+Math.abs(vp)>.05;
  const y=Math.max(0,sy),s=Math.min(y/vh,1),end=ease(Math.max(0,Math.min(1,1-(sm-y)/vh)));
  let m=mood[0];for(const k of mood)if(k[0].getBoundingClientRect().top<vh*.5)m=k;
  const k=still.matches?1:.05;for(let i=0;i<3;i++){A[i]+=(m[1][i]-A[i])*k;B[i]+=(m[2][i]-B[i])*k}
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  const asp=innerWidth/vh,tall=asp<.9,go=ease(s)*(1-end);
  if(bp&&(odd^=1)|still.matches)glass(still.matches?2:now/1000,still.matches?0:y/vh);
  // Q açılışta sağda, projelerde kenara çekilir, sonda geri gelir
  const x0=tall?0:asp*.47,y0=tall?.34:.16,z0=tall?asp*.92:.98;
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,still.matches?2:now/1000);gl.uniform1f(U.V,pit);
  gl.uniform1f(U.P,still.matches?0:y/vh);if(kare++)basla();if(kare>1)gec+=Math.max(0,Math.min(50,now-last));const a=still.matches?1:Math.min(1,gec/2800)**1.3,far=(1-a)**4,k0=1-Math.exp(-4.4*a)*Math.cos(5*a)*(1-a);
  const ox=(x0+go*asp*(tall?.8:.3))*(1-far),oy=(y0+go*.1)*(1-far)+far*.12,oz=z0*(1+go*.25)*Math.max(.03,k0);at=[(ox/asp+1)*innerWidth/2,(1-oy)*vh/2,oz*vh*.4];
  gl.uniform1f(U.S,ya-yaw/2.2-far*4.3);gl.uniform1f(U.W,(1-a)**3);gl.uniform1f(U.Z,oz);gl.uniform2f(U.M,mx,my);gl.uniform2f(U.O,ox,oy);
  gl.uniform3fv(U.A,A);gl.uniform3fv(U.B,B);gl.drawArrays(gl.TRIANGLES,0,3)};
 const tick=now=>{id=requestAnimationFrame(tick);
  const dt=now-last;if(!busy&&scrollY>innerHeight&&dt<30)return; // açılıştan sonra 30 fps yeter
  if(dt<200&&scrollY<innerHeight){slow+=dt>26?1:-1;slow=Math.max(0,slow);if(slow>30&&q>.45){q*=.75;slow=0;size()}} // yavaş ekran kartında çözünürlük düşer
  draw(now);last=now};
 const run=()=>{cancelAnimationFrame(id);if(still.matches)draw(0);else if(!document.hidden)id=requestAnimationFrame(tick)};
 let sw=innerWidth,sh=cv.clientHeight;addEventListener('resize',()=>{if(innerWidth===sw&&cv.clientHeight===sh)return;sw=innerWidth;sh=cv.clientHeight;size();draw(still.matches?0:performance.now())});
 addEventListener('scroll',()=>{if(still.matches)draw(0)},{passive:true});
 document.addEventListener('visibilitychange',run);still.addEventListener('change',run);
 cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(id);cv.remove();document.documentElement.classList.remove('cam');basla()});
 size();run();for(const k of ['load','click'])addEventListener(k,()=>{if(still.matches)requestAnimationFrame(()=>draw(0))}); // hareket azaltılmışsa yalnız gerektiğinde çizilir
}
}

if(!document.documentElement.classList.contains('cam'))basla();

// Galeri: kareye tıklayınca büyür, ok tuşlarıyla gezilir
if($('#kutu')){
const all=[...document.querySelectorAll('.shots button')],box=$('#kutu');let at=0;
const show=i=>{at=(i+all.length)%all.length;const m=all[at].querySelector('img');$('#buyuk').src=m.src;$('#buyuk').alt=m.alt;$('#yazi').textContent=all[at].dataset.cap};
all.forEach((b,i)=>b.onclick=()=>{show(i);box.showModal()});
$('#geri').onclick=()=>show(at-1);$('#ileri').onclick=()=>show(at+1);$('#kapat').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
box.onkeydown=e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)};
}

// Baloncuk: set() yerini değiştirir; yolda uzar, varınca kenara yaslanıp ezilir, titreyip eski hâline döner
const glide=(b,set)=>{
 const at=()=>{const s=getComputedStyle(b);return [s.left,s.top,s.width,s.height].map(parseFloat)},a=at();
 b.getAnimations().forEach(x=>x.cancel());set();const z=at(),m=Math.abs(z[0]-a[0])>=Math.abs(z[1]-a[1])?0:1,d=z[m]-a[m];
 if(still.matches||Math.abs(d)<1)return;
 const q=Math.min(z[m+2]*.38,16),st=Math.min(Math.abs(d)*.55,z[m+2]*1.1,70);
 b.animate([[0,0,0,0],[.2,.42,st,-.2],[.38,1,-q,.2],[.54,1,q*.42,-.1],[.7,1,-q*.2,.06],[.85,1,q*.08,-.02],[1,1,0,0]].map(([offset,k,w,h])=>{
  const v=a.map((x,i)=>x+(z[i]-x)*k),n=1-m;h*=z[n+2];
  v[m+2]+=w;v[m]-=k<1?w/2:d>0?w:0;v[n+2]+=h;v[n]-=h/2;
  return {offset,easing:'ease-in-out',left:v[0]+'px',top:v[1]+'px',width:v[2]+'px',height:v[3]+'px'}}),820)};
// Kutuya baloncuk ekler; dönen işlev onu verilen öğenin üstüne götürür (öğe yoksa gizler)
const rider=(box,pad=0)=>{
 const b=document.createElement('i');b.className='bal';b.style.opacity=0;let el=null;
 const put=()=>{if(!el?.offsetWidth){b.style.opacity=0;return}
  Object.assign(b.style,{opacity:1,left:el.offsetLeft-pad+'px',top:el.offsetTop-pad+'px',width:el.offsetWidth+2*pad+'px',height:el.offsetHeight+2*pad+'px'})};
 const ro=new ResizeObserver(put);for(const c of box.children)ro.observe(c);box.append(b);
 return e=>{if(e===el)return;const hop=el?.offsetWidth&&e?.offsetWidth;el=e;hop?glide(b,put):put()}};

// Menü: baloncuk bulunulan bölümde durur, fareyle gezilen başlığa gider
{
const nav=$('nav'),go=rider(nav),links=[...nav.querySelectorAll('a[href^="#"]')].map(a=>[a,$(a.getAttribute('href'))]);let cur=null,over=null,aim=null;
const set=()=>go(over||aim||cur);
const spy=()=>{let n=null;for(const [a,s] of links)if(s.getBoundingClientRect().top<innerHeight*.5)n=a;
 if(n!==cur){cur?.removeAttribute('aria-current');n?.setAttribute('aria-current','true');cur=n}if(aim===cur)aim=null;set()};
nav.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){over=e.target.closest('a')||over;set()}});
nav.addEventListener('pointerleave',()=>{over=null;set()});
for(const k of ['wheel','pointerdown','keydown'])addEventListener(k,()=>{aim=null},{passive:true}); // kullanıcı kendisi kaydırırsa hedef bırakılır
for(const [a] of links)a.addEventListener('click',()=>{aim=a;set()});
addEventListener('scroll',spy,{passive:true});spy();
}
// Dil: ?lang=en|tr > kayıtlı seçim > tarayıcı dili. Sözlük en.js içinde; sonradan yazılan metinleri de gözlemci çevirir
{
const url=new URL(location),save=v=>{try{localStorage.lang=v}catch{}},ok=v=>v==='en'||v==='tr'?v:0,ATTR=['aria-label','alt','content'];
let lang=ok(url.searchParams.get('lang'));if(lang)save(lang);else{try{lang=ok(localStorage.lang)}catch{}lang=lang||(navigator.language.startsWith('tr')?'tr':'en')}
const memo=new WeakMap(); // düğüm → alan → [Türkçesi, son yazdığımız]
const put=(n,k,get,set)=>{const v=get();if(!v||!v.trim())return;let m=memo.get(n);if(!m)memo.set(n,m={});
 if(!m[k]||m[k][1]!==v)m[k]=[v,v];
 const t=m[k][0],key=t.trim().replace(/\s+/g,' '),p=key.match(/^(.+) %(\d+)$/);
 const out=lang==='tr'?t:p?`${EN[p[1]]||p[1]} ${p[2]}%`:EN[key]?t.match(/^\s*/)[0]+EN[key]+t.match(/\s*$/)[0]:t;
 m[k][1]=out;if(out!==v)set(out)};
const walk=n=>{
 if(n.nodeType===3){if(!n.parentElement?.closest('script,style'))put(n,'t',()=>n.data,v=>n.data=v);return}
 if(n.nodeType!==1)return;for(const a of ATTR)put(n,a,()=>n.getAttribute(a),v=>n.setAttribute(a,v));n.childNodes.forEach(walk)};
const sw=document.createElement('button');sw.id='dil';sw.type='button';sw.className='glass';sw.innerHTML=`<span><svg viewBox="0 0 24 24"><path fill="#e30a17" d="M0 0h24v24H0z"/><circle cx="10.6" cy="12" r="6" fill="#fff"/><circle cx="12.1" cy="12" r="4.8" fill="#e30a17"/><path fill="#fff" transform="translate(15.6 12)" d="M-3 0L2.427-1.763-.927 2.853V-2.853L2.427 1.763z"/></svg></span><span><svg viewBox="15 0 30 30"><clipPath id="uk"><path d="M30 15h30v15zv15H0zH0V15zV0h30z"/></clipPath><path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#fff" stroke-width="6" d="M0 0l60 30M60 0L0 30"/><path clip-path="url(#uk)" stroke="#c8102e" stroke-width="4" d="M0 0l60 30M60 0L0 30"/><path stroke="#fff" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60"/></svg></span><i></i>`;
const all=()=>{document.documentElement.lang=lang;sw.setAttribute('aria-label',lang==='tr'?'Switch to English':'Türkçeye geç');walk(document.documentElement)};
sw.onclick=()=>{lang=lang==='tr'?'en':'tr';save(lang);url.searchParams.delete('lang');url.hash=location.hash;history.replaceState(null,'',url);glide(sw.querySelector('i'),all)};
$('nav').after(sw);all();
new MutationObserver(l=>{for(const m of l)m.type==='childList'?m.addedNodes.forEach(walk):walk(m.target)}).observe(document.documentElement,{childList:true,characterData:true,attributes:true,attributeFilter:ATTR,subtree:true});
}

// Ziyaretçi sayacı (GoatCounter, çerezsiz; localhost'ta saymaz)
{const s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://ertugrul-tug.goatcounter.com/count';s.src='https://gc.zgo.at/count.js';document.head.append(s)}

// Uygulama olarak yükleme ve çevrimdışı açılış (sw.js)
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
