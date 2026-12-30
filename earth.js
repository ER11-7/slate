/* The revolving Earth on the home page. Wind and solar sites are real places, drawn larger than life. */
const SITES=[ // lon, lat, w = wind, s = solar, then the cities each one feeds
 [71.9,27.5,'s',[77.2,28.6],[75.8,26.9],[72.6,23.0]],          // Bhadla
 [69.6,23.9,'w',[72.6,23.0],[72.9,19.1],[67.0,24.9]],          // Khavda
 [77.3,14.1,'s',[77.6,13.0],[78.5,17.4],[80.3,13.1]],          // Pavagada
 [77.6,8.4,'w',[76.9,8.5],[80.3,13.1],[78.1,9.9]],             // Muppandal
 [81.6,24.5,'s',[80.9,26.8],[88.4,22.6],[79.1,21.1],[85.1,25.6]], // Rewa
 [74.6,21.2,'w',[72.9,19.1],[73.9,18.5],[75.9,22.7]],          // Dhule
 [54.6,24.0,'s',[55.3,25.2],[51.5,25.3],[46.7,24.7]],          // Al Dhafra
 [56.0,17.6,'w',[58.4,23.6],[44.2,15.4]],                      // Dhofar
 [32.7,24.4,'s',[31.2,30.0],[39.2,21.5],[32.5,15.6]],          // Benban
 [36.8,2.6,'w',[36.8,-1.3],[38.7,9.0],[32.6,.3]],              // Lake Turkana
 [24.0,-30.8,'s',[28.0,-26.2],[18.4,-33.9],[31.0,-29.9]],      // De Aar
 [-6.9,31.0,'s',[-7.6,33.6],[-3.7,40.4]],                      // Ouarzazate
 [1.9,53.9,'w',[-.1,51.5],[4.9,52.4],[-3.2,55.9],[10.0,53.6]], // Hornsea
 [28.7,44.6,'w',[26.1,44.4],[29.0,41.0],[23.3,42.7]],          // Fantanele
 [100.6,36.2,'s',[103.8,36.1],[108.9,34.3],[104.1,30.7]],      // Gonghe
 [95.8,40.6,'w',[103.8,36.1],[87.6,43.8]],                     // Jiuquan
 [121.4,33.2,'w',[121.5,31.2],[118.8,32.1],[126.9,37.5]],      // Jiangsu
 [105.8,9.2,'w',[106.7,10.8],[100.5,13.8],[104.9,11.6]],       // Bac Lieu
 [140.9,40.9,'w',[139.7,35.7],[141.4,43.1]],                   // Aomori
 [138.5,-33.1,'w',[138.6,-34.9],[145.0,-37.8]],                // Hornsdale
 [150.5,-26.9,'s',[153.0,-27.5],[151.2,-33.9]],                // Western Downs
 [-118.3,35.0,'w',[-118.2,34.1],[-122.4,37.8],[-115.1,36.2]],  // Alta
 [-101.0,32.3,'w',[-96.8,32.8],[-95.4,29.8],[-106.5,31.8]],    // Roscoe
 [-93.6,42.3,'w',[-87.6,41.9],[-93.3,45.0],[-90.2,38.6]],      // Iowa
 [-81.5,27.5,'s',[-80.2,25.8],[-84.4,33.7]],                   // Florida
 [-103.0,25.6,'s',[-100.3,25.7],[-99.1,19.4]],                 // Villanueva
 [-41.6,-8.6,'w',[-38.5,-12.9],[-34.9,-8.1],[-47.9,-15.8]],    // Lagoa dos Ventos
 [-44.9,-17.3,'s',[-43.2,-22.9],[-46.6,-23.5]],                // Janauba
 [-69.3,-22.8,'s',[-70.6,-33.4],[-65.4,-24.8]]];               // Atacama

function Earth(root,{paused}={}){
 const gc=root.querySelector('canvas'),oc=root.querySelectorAll('canvas')[1],c=oc.getContext('2d'),gl=gc.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
 const D=Math.PI/180,TURN=110,TILT=6*D,small=matchMedia('(max-width:760px)').matches;
 let t=0,last=0,raf=0,ready=0,W=0,H=0,R=0,cx=0,cy=0,seen=true,cap=small?2:1.75,slow=0,n0=0;const api={paused:!!paused,play(){api.paused=false;kick()},pause(){api.paused=true}};
 if(!gl){api.failed=true;return api}
 const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
 const FS=`#version 300 es
precision highp float;uniform vec2 res,ctr;uniform float R,lon,tilt,t;uniform sampler2D lights,land,clouds;out vec4 o;
const float PI=3.14159265;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),q=(f-ctr)/R;q.y=-q.y;float r=length(q);
 vec3 sun=normalize(vec3(-.76,.25,-.66));
 /* space and the sun behind the limb */
 vec2 sp=vec2(-.985,.62),d=q-sp;float ds=length(d),a=atan(d.y,d.x);
 float rays=pow(.5+.5*cos(a*8.),26.)*.55+pow(.5+.5*cos(a*8.+PI),60.)*.3;
 vec3 sky=vec3(.010,.020,.042)+vec3(.05,.20,.62)*exp(-ds*2.7)*.75;
 sky+=vec3(.35,.62,1.)*exp(-ds*9.)*.8+vec3(.55,.78,1.)*rays*exp(-ds*7.)+vec3(1.)*smoothstep(.056,.022,ds);
 vec2 g=floor(f/2.5);float st=step(.9988,h(g));sky+=st*h(g+7.)*.45;
 float side=clamp(dot(normalize(vec3(q,0.)),sun)*.5+.56,0.,1.);
 vec3 air=vec3(.16,.48,1.);
 vec3 col=sky+air*exp(-max(r-1.,0.)*34.)*pow(side,3.)*1.15+air*exp(-max(r-1.,0.)*90.)*.10;
 float edge=1.-smoothstep(1.-1.5/R,1.+1.5/R,r);
 if(edge>0.){float rr=min(r,.99999);vec3 n=vec3(q*(rr/max(r,1e-5)),0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
  float ct=cos(tilt),s=sin(tilt);vec3 m=vec3(n.x,ct*n.y+s*n.z,-s*n.y+ct*n.z);
  float la=asin(clamp(m.y,-1.,1.)),lo=atan(m.x,m.z)+lon;vec2 uv=vec2(lo/(2.*PI)+.5,.5-la/PI);
  float ps=1./(R*max(n.z,.12));float lod=log2(max(1.,float(textureSize(lights,0).x)*ps/(2.*PI)/max(.25,cos(la))));
  vec3 base=textureLod(land,uv,max(0.,lod-1.)).rgb;float cl=textureLod(clouds,uv+vec2(t*.00025,0.),0.).r;
  float L=textureLod(lights,uv,lod).r,B=textureLod(lights,uv,max(lod,3.2)).r,C=textureLod(lights,uv,max(lod,5.2)).r;
  float sea=smoothstep(.02,.12,base.b-max(base.r,base.g)*.86);
  float day=dot(n,sun),lit=smoothstep(-.10,.42,day+.0);
  float grey=dot(base,vec3(.3,.55,.15));
  vec3 night=mix(vec3(.030,.052,.088)*(.35+grey*2.3),vec3(.006,.014,.034),sea);night+=vec3(.020,.035,.06)*cl*.55;
  /* power moving through the lights */
  float w=.82+.18*sin(t*1.5-lo*22.+sin(la*17.)*2.);float tw=.86+.14*sin(t*2.3+h(floor(uv*vec2(2048.,1024.)))*40.);
  vec3 e=(vec3(1.,.66,.28)*pow(L,.92)*2.0*tw+vec3(1.,.90,.70)*pow(L,3.)*1.3+vec3(1.,.42,.10)*B*1.35+vec3(1.,.36,.08)*C*.9)*w;
  vec3 dayc=base*1.05+vec3(.02,.06,.12);dayc=mix(dayc,vec3(.88,.94,1.),smoothstep(.18,.85,cl)*.85);dayc=mix(dayc,vec3(.30,.60,1.),.28);
  vec3 sf=mix(night+e*(1.-cl*.35),dayc*1.25,lit);
  float fr=pow(1.-n.z,3.2);sf+=air*fr*(.06+1.5*pow(side,3.));
  sf*=mix(1.,.55+.45*n.z,1.-lit);col=mix(col,sf,edge);}
 col=col/(1.+max(col-.8,0.)*.55);col+=(h(f+t)-.5)/255.;o=vec4(col,1.);}`;
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){api.failed=true;return api}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const U={};for(const k of ['res','ctr','R','lon','tilt','t','lights','land','clouds'])U[k]=gl.getUniformLocation(pr,k);
 const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 const tex=(i,src,name,one)=>new Promise((ok,no)=>{const im=new Image;im.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,one?gl.R8:gl.RGB8,one?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(U[name],i);ok()};im.onerror=no;/* a blob is always readable by WebGL, even inside a sandboxed frame */fetch(src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{const u=URL.createObjectURL(b);im.addEventListener('load',()=>URL.revokeObjectURL(u));im.src=u}).catch(no)});

 /* geometry shared with the shader */
 const lon0=()=>(103-t*360/TURN)*D,ct=Math.cos(TILT),st=Math.sin(TILT);
 const vec=(lo,la)=>[Math.cos(la*D)*Math.sin(lo*D),Math.sin(la*D),Math.cos(la*D)*Math.cos(lo*D)];
 const cam=(v,l)=>{const cl=Math.cos(l),s=Math.sin(l),x=v[0]*cl-v[2]*s,z=v[0]*s+v[2]*cl;return[x,ct*v[1]+st*z,-st*v[1]+ct*z]};
 const slerp=(a,b,k)=>{const o=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]));if(o<1e-4)return a;const s=Math.sin(o),p=Math.sin((1-k)*o)/s,q=Math.sin(k*o)/s;return[0,1,2].map(i=>a[i]*p+b[i]*q)};
 const net=SITES.map(([lo,la,k,...to],i)=>({v:vec(lo,la),k,i,to:to.map((b,j)=>{const e=vec(...b),s=vec(lo,la),o=Math.acos(s[0]*e[0]+s[1]*e[1]+s[2]*e[2]);return{e,off:(i*.37+j*.29)%1,sp:.16+.05/Math.max(o,.05)*.6,pts:Array.from({length:25},(_,n)=>{const p=slerp(s,e,n/24),h=1+Math.sin(n/24*Math.PI)*Math.min(.05,o*.16);return p.map(x=>x*h)})}})}));
 const S=(p)=>[cx+p[0]*R,cy-p[1]*R];
 function size(){const b=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,cap);W=b.width;H=b.height;for(const x of [gc,oc]){x.width=Math.round(W*d);x.height=Math.round(H*d)}c.setTransform(d,0,0,d,0,0);
  if(W<760){R=Math.max(H,W*1.35);cx=W*1.05;cy=H*.5+R*.44}else{R=Math.max(W*.74,H*1.5);cx=W*.10+R*.89;cy=H*.5+R*.44}api.d=d;if(ready)draw()}
 function turbine(x,y,u,h,a,ph){const n=Math.hypot(u[0],u[1]),ux=u[0]/n,uy=u[1]/n,tx=x+ux*h,ty=y+uy*h,sx=-uy,sy=ux;
  const g=c.createLinearGradient(x,y,tx,ty);g.addColorStop(0,`rgba(150,172,190,${a*.75})`);g.addColorStop(1,`rgba(244,249,252,${a})`);
  c.fillStyle=g;c.beginPath();c.moveTo(x-sx*h*.034,y-sy*h*.034);c.lineTo(x+sx*h*.034,y+sy*h*.034);c.lineTo(tx+sx*h*.016,ty+sy*h*.016);c.lineTo(tx-sx*h*.016,ty-sy*h*.016);c.fill();
  c.fillStyle=`rgba(248,251,253,${a})`;for(let i=0;i<3;i++){const q=ph+i*2.0944,bx=(sx*Math.cos(q)*.86+ux*Math.sin(q)),by=(sy*Math.cos(q)*.86+uy*Math.sin(q)),l=h*.62,ox=-by,oy=bx;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+bx*l*.22+ox*h*.036,ty+by*l*.22+oy*h*.036);c.lineTo(tx+bx*l,ty+by*l);c.lineTo(tx-ox*h*.008,ty-oy*h*.008);c.fill()}
  c.beginPath();c.arc(tx,ty,h*.032,0,7);c.fill()}
 function solar(x,y,p,u,z,a,k){ // rows of tilted panels lying on the surface
  const n=Math.hypot(u[0],u[1]),ux=u[0]/n,uy=u[1]/n,sx=-uy,sy=ux,f=.62;
  for(let r=2;r>=0;r--)for(let q=-2;q<2;q++){const o=r*z*.40-z*.2,ax=x+sx*(q*z*.44+r*z*.10)+ux*o*f,ay=y+sy*(q*z*.44+r*z*.10)+uy*o*f,w=z*.40,h=z*.27;
   const P=[[0,0],[w,0],[w+z*.05,h],[z*.05,h]].map(([m,l])=>[ax+sx*m+ux*l,ay+sy*m+uy*l]);const gl=.5+.5*Math.sin(t*1.1-q*.5+r*.4+k);
   c.fillStyle=`rgba(${14+gl*40|0},${38+gl*66|0},${88+gl*84|0},${a})`;c.beginPath();P.forEach((m,i)=>i?c.lineTo(...m):c.moveTo(...m));c.closePath();c.fill();c.strokeStyle=`rgba(196,220,240,${a*.75})`;c.lineWidth=Math.max(.5,z*.016);c.stroke();
   c.beginPath();c.moveTo((P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);c.lineTo((P[2][0]+P[3][0])/2,(P[2][1]+P[3][1])/2);c.moveTo((P[0][0]+P[3][0])/2,(P[0][1]+P[3][1])/2);c.lineTo((P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2);c.strokeStyle=`rgba(196,220,240,${a*.32})`;c.stroke()}}
 const glow=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.35,`rgba(${col},${a*.35})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 function draw(){const l=lon0(),d=api.d;gl.viewport(0,0,gc.width,gc.height);gl.uniform2f(U.res,gc.width,gc.height);gl.uniform2f(U.ctr,cx*d,cy*d);gl.uniform1f(U.R,R*d);gl.uniform1f(U.lon,l);gl.uniform1f(U.tilt,-TILT);gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
  c.clearRect(0,0,W,H);const z=Math.max(17,Math.min(38,R*.034)),vis=[];
  for(const s of net){const p=cam(s.v,l);if(p[2]<.12)continue;const a=Math.min(1,(p[2]-.12)/.2)*Math.min(1,Math.max(0,(p[0]+.93)/.14));if(a<=0)continue;const [x,y]=S(p);if(x<-160||x>W+160||y<-160||y>H+160)continue;vis.push([s,p,a,x,y])}
  c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const [s,,a] of vis)for(const o of s.to){const q=o.pts.map(v=>cam(v,l));if(q[24][2]<.05)continue;const P=q.map(S);
   c.strokeStyle=`rgba(96,196,255,${a*.30})`;c.lineWidth=1.1;c.beginPath();P.forEach((m,i)=>i?c.lineTo(...m):c.moveTo(...m));c.stroke();
   for(let m=0;m<2;m++){const f=(t*o.sp+o.off+m*.5)%1,at=k=>{k=Math.max(0,Math.min(23.999,k*24));const i=k|0,g=k-i;return[P[i][0]*(1-g)+P[i+1][0]*g,P[i][1]*(1-g)+P[i+1][1]*g]};
    for(let n=0;n<9;n++){const k0=f-n*.022,k1=k0-.022;if(k0<=0)break;c.strokeStyle=`rgba(190,234,255,${a*.95*(1-n/9)**1.6})`;c.lineWidth=2.5*(1-n/11);c.beginPath();c.moveTo(...at(k0));c.lineTo(...at(Math.max(0,k1)));c.stroke()}
    glow(...at(f),7,'150,220,255',a*.55)}
   /* the city brightens as each pulse lands */
   const f=(t*o.sp*1+o.off)%.5*2,hit=Math.exp(-f*5);glow(...P[24],z*(.4+hit*.6),'255,186,96',a*(.16+hit*.6))}
  for(const [s,,a,x,y] of vis)glow(x,y,z*1.5,'70,165,255',a*.26);
  c.globalCompositeOperation='source-over';
  for(const [s,p,a,x,y] of vis.sort((m,n)=>m[4]-n[4])){const u=[p[0]*.8,-(p[1]*.55+.62)];
   if(s.k=='w'){const e=Math.hypot(...u),sx=-u[1]/e,sy=u[0]/e;[[-1.0,.12,.80],[.95,.05,.86],[0,-.14,1.12]].forEach(([m,o,h],i)=>turbine(x+sx*m*z*.62,y+sy*m*z*.62-o*z,u,z*1.3*h,a,t*(1.5+i*.13)+i*1.7+s.i))}
   else solar(x,y,p,u,z*.92,a,s.i)}}
 function frame(n){raf=0;if(!gc.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();ro.disconnect();io.disconnect();return}if(api.paused||!seen)return;const dt=last?n-last:0;t+=Math.min(.05,dt/1e3);last=n;
  /* on a slow device, draw fewer pixels rather than fewer frames */
  if(dt){n0++;if(dt>34)slow++;if(n0==40){if(slow>24&&cap>.6){cap=Math.max(.6,Math.min(cap,devicePixelRatio||1)*.7);size()}n0=slow=0}}api.t=t;draw();raf=requestAnimationFrame(frame)}
 function kick(){if(!raf&&ready&&!api.paused&&seen){last=0;raf=requestAnimationFrame(frame)}}
 api.seek=x=>{t=x;api.t=t;if(ready)draw()};
 const ro=new ResizeObserver(size);ro.observe(root);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;kick()});io.observe(root);
 Promise.all([tex(0,small||max<8192?'earth-lights-small.jpg':'earth-lights.jpg','lights',1),tex(1,'earth-land.jpg','land'),tex(2,'earth-clouds.jpg','clouds',1)]).then(()=>{ready=1;size();root.classList.add('on');kick()},()=>{api.failed=true;const b=document.querySelector('#hold');if(b)b.hidden=true});
 return api}
