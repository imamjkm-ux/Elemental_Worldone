/* Visual upgrade: shader air, partikel, tekstur prosedural. Muat setelah water_fx.js. Tanpa post-processing. */
(function boot(n){'use strict';
const J=window.JKM,T=window.THREE,W=J&&J.Water2;
if(!(W&&W.fx)){if((n||0)<900)setTimeout(()=>boot((n||0)+1),100);return;}
const S=J.Story,G=J.Game,TAU=Math.PI*2,rnd=Math.random,Y=(x,z)=>G.heightAt(x,z),V2=(x,y)=>new T.Vector2(x,y);
const time={value:0};
/* air: derau bergulir + buih + rim */
const VS='uniform float time,wave;varying vec2 u;varying float f;void main(){u=uv;vec3 p=position;p+=normal*sin(uv.x*25.+time*7.+uv.y*11.)*wave;vec4 mv=modelViewMatrix*vec4(p,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}';
const FS='uniform float time,fade,flow,foam;uniform vec3 deep,lit;varying vec2 u;varying float f;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}float ns(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+1.),k.x),k.y);}void main(){float a=ns(u*vec2(14.,4.)+vec2(time*flow,-time*2.));float b=ns(u*vec2(30.,9.)-vec2(time*flow*1.7,time));float w=smoothstep(foam,foam+.25,a*.65+b*.45);vec3 c=mix(deep,lit,a+f*.4);c=mix(c,vec3(.93,1.,1.),w);gl_FragColor=vec4(c,clamp(.45+f*.4+w*.5,0.,1.)*fade);}';
const water=(o)=>new T.ShaderMaterial({uniforms:{time,fade:{value:1},wave:{value:o&&o.wave!=null?o.wave:.12},flow:{value:o&&o.flow||1.5},foam:{value:o&&o.foam||.62},deep:{value:new T.Color(o&&o.deep||0x064a86)},lit:{value:new T.Color(o&&o.lit||0x35c6ee)}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:T.DoubleSide});
/* sprite lembut */
const cv=(s,fn)=>{const c=document.createElement('canvas');c.width=c.height=s;fn(c.getContext('2d'),s);const t=new T.CanvasTexture(c);return t;};
const soft=cv(64,(g,s)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(200,240,255,.6)');r.addColorStop(1,'rgba(160,220,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s);});
let live=[];
const put=(o,life,step)=>{G.scene.add(o);live.push({o,t:0,life,step});return o;};
const mesh=(geo,mat,x,y,z,life,step)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.frustumCulled=false;return put(m,life,step);};
const low=()=>J.Config&&J.Config.lowFx;
function spray(x,y,z,N,speed,up,size,grav,life,spread){N=low()?N>>1:N;const p=new Float32Array(N*3),v=[];
  for(let i=0;i<N;i++){const a=rnd()*TAU,r=rnd()*(spread||.5),s=speed*(.3+rnd()*.7);p.set([x+Math.cos(a)*r,y,z+Math.sin(a)*r],i*3);v.push([Math.cos(a)*s,up*(.4+rnd()*.6),Math.sin(a)*s]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  const pts=new T.Points(g,new T.PointsMaterial({map:soft,size,color:0xcdf4ff,transparent:true,depthWrite:false}));pts.frustumCulled=false;
  return put(pts,life,(o,k,dt)=>{for(let i=0;i<N;i++){v[i][1]-=grav*dt;p[i*3]+=v[i][0]*dt;p[i*3+1]+=v[i][1]*dt;p[i*3+2]+=v[i][2]*dt;}g.attributes.position.needsUpdate=true;o.material.opacity=1-k*k;});}
const mist=(x,y,z,r)=>spray(x,y,z,22,r*.6,1.2,3.2,.3,1.4,r*.6);
const fade=(m,k,from)=>m.material.uniforms.fade.value=Math.max(0,k<from?1:1-(k-from)/(1-from));
const lathe=a=>new T.LatheGeometry(a.map(p=>V2(p[0],p[1])),32);
/* cincin ombak bermahkota */
function ripple(x,z,R,life,h){const g=new T.TorusGeometry(1,.16,8,56);g.rotateX(Math.PI/2);mesh(g,water({foam:.45,wave:.1}),x,Y(x,z)+.25,z,life,(m,k)=>{const s=.2+k*R;m.scale.set(s,(h||2)*(1-k)+.3,s);fade(m,k,.4);});}
function geyser(x,z,r,h,life){const y=Y(x,z);mesh(lathe([[r*1.3,0],[r*.55,h*.15],[r*.4,h*.6],[r*.7,h*.85],[r*.15,h]]),water({flow:4,wave:.25,foam:.55}),x,y,z,life,(m,k,dt)=>{const s=Math.sin(Math.min(1,k*1.3)*Math.PI*.75);m.scale.set(1+k*.4,Math.max(.05,s*1.2),1+k*.4);m.rotation.y+=dt*5;fade(m,k,.55);});spray(x,y+h*.6,z,45,4,7,.45,16,life+.3,r);}
function blade(R,w){const N=40,p=[],uv=[],ix=[];for(let i=0;i<=N;i++){const t=i/N,a=(t-.5)*2.4,th=Math.sin(t*Math.PI)*w;[0,.5,1].forEach(j=>{const rr=R-th*(1-j);p.push(Math.sin(a)*rr,j===1?0:j===.5?th*.45:0,Math.cos(a)*rr-R);uv.push(t,j);});}
  for(let i=0;i<N;i++)for(let j=0;j<2;j++){const a=i*3+j;ix.push(a,a+3,a+1,a+1,a+3,a+4);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
function helix(r,len,turns,thick){const p=[];for(let i=0;i<=60;i++){const t=i/60,a=t*turns*TAU,q=r*Math.sin(t*Math.PI*.9+.2);p.push(new T.Vector3(Math.cos(a)*q,Math.sin(a)*q,(t-.5)*len));}return new T.TubeGeometry(new T.CatmullRomCurve3(p),90,thick,6);}
function spear(x,y,z,a,life,step){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;const core=lathe([[0,-2.6],[.16,-1.6],[.22,.9],[.55,1.3],[0,3]]);core.rotateX(Math.PI/2);
  g.add(new T.Mesh(core,water({lit:0xaef4ff,flow:5,wave:.04,foam:.5})));[0,Math.PI].forEach(r=>{const h=new T.Mesh(helix(.6,5,2.5,.07),water({flow:6,foam:.4}));h.rotation.z=r;g.add(h);});
  return put(g,life,(o,k,dt)=>{o.children[1].rotation.z+=dt*12;o.children[2].rotation.z+=dt*12;step&&step(o,k,dt);});}
function vortex(x,z,R,h,life,dir){const y=Y(x,z);[1,.7,.42].forEach((s,i)=>mesh(lathe([[.3,.1],[R*s*.35,h*.25],[R*s*.7,h*.6],[R*s,h]]),water({flow:6*(dir||1),wave:.18,foam:.6-i*.05}),x,y,z,life,(m,k,dt)=>{m.rotation.y+=dt*(6+i*3);const q=Math.min(1,k*4);m.scale.set(q,q*(1-k*.5),q);fade(m,k,.6);}));}
/* dinding gelombang melengkung */
function wall(w,h){const g=new T.PlaneGeometry(w,1,Math.max(8,w*2|0),12),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,x=p.getX(i),a=t*3.6;p.setXYZ(i,x,(t<.75?t/.75:1-(t-.75)*1.4)*h*(1+Math.sin(x*1.7)*.08),t<.55?-Math.sin(t*2.8)*1.1:-1+(t-.55)*5.5);}g.computeVertexNormals();return g;}

const fx=W.fx;
fx.start=(A,m)=>{const n=A.name,z=A.zones[0],w=A.d.wind,p=m.pos,y=Y(p.x,p.z);ripple(p.x,p.z,4,Math.min(w,1.2),1);
  if(n==='crescent')for(let i=0;i<2;i++)mesh(helix(2,1.2,1.5,.12),water({flow:5}),p.x,y+1.6,p.z,w,(o,k,dt)=>{o.rotation.x=Math.PI/2;o.rotation.z+=dt*(5+i*3);o.scale.setScalar(1.4-k*.8);});
  if(n==='spear')spear(p.x,y+4.2,p.z,z.a,w,(o,k)=>o.scale.setScalar(.2+k));
  if(n==='undertow'){vortex(z.x,z.z,z.r,.9,w+.1,-1);}
  if(n==='mirror')A.clones.forEach(c=>{const q=c.position;geyser(q.x,q.z,.8,3.4,.9);});
  if(n==='rain')A.zones.forEach(q=>spear(q.x,Y(q.x,q.z)+7,q.z,0,w,(o,k)=>{o.rotation.x=Math.PI;o.position.y=Y(q.x,q.z)+7-5*k*k;}));
  if(n==='echo'){[0,3].forEach(i=>{const zz=A.zones[i?1:0];ripple(zz.x,zz.z,zz.r,w,.5);});}
  if(n==='phantom')A.clones.concat([m.group]).forEach(c=>{const q=c.position;mesh(helix(1.3,4,3,.14),water({deep:0x23307a,lit:0x9fb0ff,flow:4}),q.x,q.y+2,q.z,w,(o,k,dt)=>{o.rotation.x=Math.PI/2;o.rotation.z+=dt*4;fade(o,k,.7);});mist(q.x,q.y+.5,q.z,2);});
  if(n==='tsunami')A.zones.forEach(b=>mesh(wall(b.w*2,2),water({foam:.5}),b.x,Y(b.x,b.z),b.z,w,(o,k)=>{o.scale.y=.15+k;o.position.z=b.z+Math.sin(k*9)*.3;}));
  if(n==='deluge'){const oy=y+7;mesh(new T.IcosahedronGeometry(2,4),water({wave:.35,flow:3}),p.x,oy,p.z,w,(o,k,dt)=>{o.scale.setScalar(.2+k*1.5);o.rotation.y+=dt*2;});
    for(let i=0;i<4;i++)mesh(helix(5,2,1.2,.15),water({flow:7}),p.x,oy,p.z,w,(o,k,dt)=>{o.rotation.set(i*.8,i*1.7+k*7,o.rotation.z+dt*5);o.scale.setScalar(1.6-k*1.2);});
    ripple(p.x,p.z,14,w,.6);if(J.VFX)J.VFX.flash('#1b7bd0',.25,.5);}
};
fx.strike=(A,m)=>{const n=A.name,p=m.pos,z=A.zones[0],y=Y(p.x,p.z);
  if(n==='crescent'){mesh(blade(4,2),water({lit:0x8ff0ff,flow:5,foam:.5}),p.x,y+1,p.z,.65,(o,k,dt)=>{const d=1+z.r*k;o.position.x=p.x+Math.sin(z.a)*d;o.position.z=p.z+Math.cos(z.a)*d;o.rotation.y=z.a;o.scale.setScalar(.7+k*1.2);fade(o,k,.65);if(rnd()<.5)spray(o.position.x,y+1,o.position.z,6,3,3,.4,12,.6,3);});}
  if(n==='spear')spear(p.x,y+1.5,p.z,z.a,.45,(o,k)=>{o.position.x=p.x+Math.sin(z.a)*z.len*k;o.position.z=p.z+Math.cos(z.a)*z.len*k;if(rnd()<.6)spray(o.position.x,y+1.5,o.position.z,8,2,1,.35,8,.5,.3);});
  if(n==='undertow'){vortex(z.x,z.z,z.r,5,1.1);geyser(z.x,z.z,1.2,6,.9);mist(z.x,Y(z.x,z.z)+1,z.z,z.r);}
  A.zones.forEach(q=>{if(n==='mirror'){for(let i=0;i<5;i++){const a=i/5*TAU;geyser(q.x+Math.cos(a)*2,q.z+Math.sin(a)*2,.45,2.5+i%2,.8);}ripple(q.x,q.z,q.r,.7,2);}
    if(n==='rain'){geyser(q.x,q.z,.8,3.5,.6);ripple(q.x,q.z,q.r,.5,2);}
    if(n==='echo'){geyser(q.x,q.z,1.1,4,.8);for(let i=0;i<3;i++)ripple(q.x,q.z,q.r*(1-i*.22),.6+i*.2,3);}});
  if(n==='phantom'){mesh(lathe([[6,0],[5.2,1.6],[4,2.6],[3,1.8]]),water({deep:0x23307a,lit:0x9fb0ff,wave:.4,flow:4}),p.x,y,p.z,.8,(o,k,dt)=>{o.rotation.y+=dt*4;o.scale.y=Math.sin(k*Math.PI)*1.5+.05;fade(o,k,.6);});ripple(p.x,p.z,7,.7,3);spray(p.x,y+2,p.z,110,7,8,.5,15,1.1,4);}
  if(n==='tsunami')A.zones.forEach(b=>{mesh(wall(b.w*2,5.5),water({foam:.52,wave:.2,flow:2.5}),b.x,Y(b.x,b.z),b.z,1.2,(o,k,dt)=>{o.position.z=b.z+b.len*k;o.scale.y=1-k*k*.6;fade(o,k,.75);if(rnd()<.4)spray(o.position.x,o.position.y+4,o.position.z,18,2,3,.6,12,.7,b.w);});});
  if(n==='deluge'){geyser(z.x,z.z,3.2,16,1.6);for(let i=0;i<10;i++){const a=i/10*TAU;geyser(z.x+Math.cos(a)*9,z.z+Math.sin(a)*9,1,5+i%3*2,1.1);}
    for(let i=0;i<3;i++)ripple(z.x,z.z,15-i*3,1+i*.3,6-i);spray(z.x,Y(z.x,z.z)+9,z.z,220,13,9,.8,13,2,3);mist(z.x,Y(z.x,z.z)+1,z.z,12);if(J.VFX)J.VFX.flash('#cdf6ff',.5,.6);S.shake&&S.shake(.5,1.2);}
};
fx.end=A=>{const m=S.bossM;if(m&&m.w2){m.w2.rotation.set(0,0,0);m.w2.position.y=0;}};
Object.defineProperty(fx,'count',{get:()=>live.length});
G.register({update(dt){/*WV_TICK*/time.value+=dt;live=live.filter(e=>{e.t+=dt;const k=Math.min(1,e.t/e.life);if(e.t>=e.life){G.scene.remove(e.o);e.o.traverse(c=>{if(c.geometry){c.geometry.dispose();c.material.dispose();}});return false;}e.step&&e.step(e.o,k,dt);return true;});}});

/* ---------- tekstur prosedural ---------- */
const tex=(base,line,kind,rep)=>{const t=cv(256,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);for(let i=0;i<1400;i++){g.fillStyle=rnd()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.09)';g.fillRect(rnd()*s,rnd()*s,1+rnd()*5,1+rnd()*5);}
  g.strokeStyle=line;g.lineWidth=kind==='brick'?5:3;
  if(kind==='brick')for(let r=0;r<4;r++){g.strokeRect(-4,r*64,s+8,64);for(let c=0;c<3;c++){const x=c*96+(r%2)*48;g.beginPath();g.moveTo(x,r*64);g.lineTo(x,r*64+64);g.stroke();g.beginPath();g.arc(x+48,r*64+32,11,0,5);g.stroke();}}
  if(kind==='scale')for(let r=0;r<9;r++)for(let c=0;c<9;c++){g.beginPath();g.arc(c*32+(r%2)*16,r*30,18,0,Math.PI);g.stroke();}
  if(kind==='vein')for(let i=0;i<34;i++){g.beginPath();let x=rnd()*s,y=rnd()*s;g.moveTo(x,y);for(let k=0;k<4;k++){x+=rnd()*44-22;y+=rnd()*44-10;g.lineTo(x,y);}g.stroke();}});
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.encoding=T.sRGBEncoding;return t;};
const phong=(m,map,shine,glow)=>new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.04,shininess:shine,specular:0x8fd8ff,emissive:glow||0,transparent:m.transparent,opacity:m.opacity,side:m.side});
const armor=tex('#dce8ee','#5a8aa8','scale',2),navy=tex('#1c5688','#8fd8f0','scale',3),coral=tex('#d9808f','#7a2c48','vein',2),stone=tex('#5d8390','#1d3a46','brick',1);
const gem=new T.MeshPhongMaterial({color:0x2fb8e8,emissive:0x0c5f86,shininess:120,specular:0xffffff,flatShading:true});
const hair=water({deep:0x0b5f9e,lit:0x69dcff,wave:.015,flow:.8,foam:.72});
const base=W.buildModel;
W.buildModel=core=>{const g=base(core),cache=new Map();g.traverse(o=>{if(!o.isMesh)return;const m=o.material,c=m.color;if(!c)return;const h=c.getHexString(),geo=o.geometry.type;
  if(m.isMeshBasicMaterial){if(geo==='TubeGeometry'||(geo==='ConeGeometry'&&m.opacity===.55)||m.opacity===.4)o.material=hair;else if(geo==='OctahedronGeometry')o.material=gem;return;}
  if(!cache.has(h))cache.set(h,phong(m,c.r>.6&&c.g<.5?coral:c.r>.5&&c.g>.55?armor:navy,c.r>.5?80:40,c.b>.5&&c.r<.2?0x04243c:0));o.material=cache.get(h);});return g;};
/* kuil: dinding bertekstur, lantai kaustik, obelisk rune */
const wallMat=new T.MeshPhongMaterial({map:stone,bumpMap:stone,bumpScale:.12,emissive:0x06222e,shininess:25});
W.root.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.material.color&&o.material.color.getHex()===0x2a4a58)o.material=wallMat;
  if(o.isGroup)o.children.forEach(c=>{if(c.isMesh&&c.material.color&&c.material.color.getHex()===0x31505c)c.material=wallMat;});});
const floor=water({deep:0x041f33,lit:0x14708f,wave:0,flow:.25,foam:.78});floor.uniforms.fade.value=.75;
['ws_gate','ws_r1','ws_r2','ws_r3','ws_trial','ws_arena'].forEach(id=>{const p=S.sitePos(id),R=id==='ws_arena'?12.5:5.6,geo=new T.CircleGeometry(R,40,0,TAU);geo.rotateX(-Math.PI/2);
  const a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,Y(p.x+a.getX(i),p.z+a.getZ(i))-p.y);
  const f=new T.Mesh(geo,floor);f.position.set(p.x,p.y+.09,p.z);W.root.add(f);});
W.visual={v:3};
})();
