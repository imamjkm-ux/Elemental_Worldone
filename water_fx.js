/* Model legendaris, efek+pose 8 serangan, collider kuil. Muat SETELAH water_awakening.js. */
(function boot(n) {
'use strict';
const J=window.JKM, T=window.THREE, W=J&&J.Water2;
if (!W) { if ((n||0)<900) setTimeout(()=>boot((n||0)+1),100); return; }
const S=J.Story, G=J.Game, TAU=Math.PI*2, V=(x,y,z)=>new T.Vector3(x,y,z);
const lam=(c,e)=>new T.MeshLambertMaterial({color:c,emissive:e||0});
const gl=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});
const add=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);p.add(o);return o;};
const tube=(p,pts,r,m)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(a[0],a[1],a[2]))),16,r,6),m);

/* ---------- model ---------- */
const base=W.buildModel;
W.buildModel=function(core){
  const g=base(core), u=g.userData, silver=lam(0xd8e8f0,0x223344), pearl=lam(0xfaf6ea,0x333025), navy=lam(0x123c68,0x041220), coral=lam(0xd47b8c), water=gl(0x58d0ff,.5), lite=gl(0xbff6ff,.9);
  [-1,1].forEach(s=>{
    for(let i=0;i<3;i++){const p=add(g,new T.SphereGeometry(.3-i*.05,10,6,0,TAU,0,Math.PI/2),i%2?silver:navy,s*(.62+i*.1),2.2-i*.11,0);p.rotation.z=-s*.5;}
    tube(g,[[s*.62,2.35,0],[s*.95,2.6,-.1],[s*1.05,2.95,-.2],[s*.88,3.05,-.15]],.045,coral);
    tube(g,[[s*.8,2.55,-.1],[s*1.15,2.7,-.15],[s*1.2,2.9,-.2]],.03,coral);
    tube(g,[[s*.12,2.1,.36],[s*.34,2.22,.33],[s*.42,1.98,.3],[s*.2,1.82,.34]],.025,pearl);
    tube(g,[[s*.3,1.5,.3],[s*.55,1.05,.56],[s*.4,.55,.72],[s*.7,.15,.78]],.035,silver);
    tube(g,[[s*.2,2,-.3],[s*.9,2.35,-.6],[s*1.5,2.1,-.7],[s*1.75,1.55,-.55],[s*1.45,1.4,-.5]],.07,water);
    tube(g,[[s*.2,1.75,-.3],[s*.8,1.55,-.65],[s*1.25,1,-.7],[s*1.1,.6,-.55]],.05,water);
  });
  for(let i=0;i<7;i++){const x=(i-3)*.11; const h=u.hair[i]; tube(h,[[0,0,-.05],[x,-.5,-.35],[-x*.5,-1.1,-.3],[x*1.6,-1.8,-.5]],.045,water);}
  tube(g,[[-.26,2.7,.1],[-.14,2.83,.24],[0,2.76,.27],[.14,2.83,.24],[.26,2.7,.1]],.025,silver);
  add(g,new T.OctahedronGeometry(.08),lite,0,2.92,.24).scale.y=1.8;
  u.halo=new T.Group();u.halo.position.set(0,2.7,-.42);g.add(u.halo);
  add(u.halo,new T.TorusGeometry(.62,.025,6,40),lite);
  for(let i=0;i<12;i++){const a=i/12*TAU,d=add(u.halo,new T.ConeGeometry(.045,i%2?.22:.4,5),water,Math.cos(a)*.74,Math.sin(a)*.74,0);d.rotation.z=a-Math.PI/2;}
  u.drops=new T.Group();g.add(u.drops);
  for(let i=0;i<10;i++){const a=i/10*TAU;add(u.drops,new T.OctahedronGeometry(.06),lite,Math.cos(a)*1.25,.5+(i%4)*.55,Math.sin(a)*1.25).scale.y=1.7;}
  return g;
};
const an=W.animate;
W.animate=function(g,t,c){an(g,t,c);const u=g.userData;u.halo.rotation.z=t*.25;u.drops.rotation.y=t*.6;u.drops.position.y=Math.sin(t*1.7)*.12;};

/* ---------- pose per serangan: [lenganKiriX, kananX, bukaZ, condong, putar] saat puncak persiapan ---------- */
const POSE={crescent:[-.3,-1.6,1.1,0,-.8],spear:[-1.5,-3,.2,-.2,.35],undertow:[-.7,-.7,1.5,.35,0],mirror:[-1.6,-1.6,-.4,0,0],
  rain:[-2.7,-2.7,.7,-.15,0],echo:[-2.9,-.4,.5,0,.5],phantom:[-2.4,-2.4,1.2,-.1,0],tsunami:[-2.8,-2.8,.3,-.3,0],gema:[-2.4,-2.4,1.3,-.2,0],deluge:[-3.1,-3.1,.8,-.35,0]};
function pose(A,m){const g=m.w2,p=POSE[A.name],w=A.d.wind;
  let k=A.rec?Math.max(0,1-A.t/.35):Math.min(1,A.t/w);const s=A.rec?Math.sin(Math.PI*Math.min(1,A.t/A.d.rec)):0;
  g.userData.arms.forEach((a,i)=>{a.rotation.x=p[i]*k+(A.rec?.9*k:0);a.rotation.z=(i?1:-1)*(.18+p[2]*k);});
  g.rotation.x=p[3]*k+.3*s;g.rotation.y=A.rec?-p[4]*k:p[4]*k;
  g.position.y=(A.name==='deluge'||A.name==='phantom')?k*.8:-.2*s;}

/* ---------- efek ---------- */
let live=[];
const fx=(geo,c,o,x,y,z,life,step)=>{const m=add(G.scene,geo,gl(c,o),x,y,z);live.push({m,t:0,life,step});return m;};
const kill=m=>{G.scene.remove(m);m.geometry.dispose();m.material.dispose();};
G.register({update(dt){live=live.filter(e=>{e.t+=dt;if(e.t>=e.life){kill(e.m);return false;}e.step&&e.step(e.m,e.t/e.life,dt);return true;});}});
const Y=(x,z)=>G.heightAt(x,z);
W.fx={
  get count(){return live.length;},
  drop(){}, 
  start(A,m){const n=A.name,z=A.zones[0],w=A.d.wind,p=m.pos;
    if(n==='spear'){const s=fx(new T.ConeGeometry(.3,3.4,8),0x9ff4ff,.9,p.x,p.y+4,p.z,w,(o,k)=>o.scale.setScalar(.2+k));s.rotation.set(Math.PI/2,z.a,0,'YXZ');}
    if(n==='undertow')for(let i=0;i<4;i++){const r=fx(new T.TorusGeometry(1+i,.12,6,40,TAU*.75),0x2fa8e0,.8,z.x,Y(z.x,z.z)+.3+i*.05,z.z,w,(o,k,dt)=>{o.rotation.z+=dt*(5-i);o.scale.setScalar(1-.35*k);});r.rotation.x=Math.PI/2;}
    if(n==='deluge')fx(new T.IcosahedronGeometry(1.6,1),0x3cc8ff,.75,p.x,p.y+6,p.z,w,(o,k,dt)=>{o.scale.setScalar(.2+k*1.4);o.rotation.y+=dt*3;});
    if(n==='phantom')A.clones.concat([m.group]).forEach(c=>{const q=c.position;fx(new T.CylinderGeometry(1.2,1.6,4,12,1,true),0x7fe8ff,.5,q.x,q.y+2,q.z,.9,(o,k)=>{o.scale.set(1+k,1-k*.8,1+k);o.material.opacity=.5*(1-k);});});
    if(n==='tsunami')A.zones.forEach(b=>fx(new T.CylinderGeometry(1.1,1.1,b.w*2,10,1,true,0,Math.PI),0x2f9fe0,.7,b.x,Y(b.x,b.z)+.8,b.z,w,(o,k)=>{o.scale.x=.3+k*1.6;}).rotation.z=Math.PI/2);
  },
  tick(A,m){pose(A,m);
    if(A.name==='mirror')A.clones.forEach(c=>{const g=c.userData,src=m.w2.userData;g.arms.forEach((a,i)=>a.rotation.copy(src.arms[i].rotation));c.rotation.copy(m.w2.rotation);});},
  strike(A,m){const n=A.name,p=m.pos,z0=A.zones[0];
    if(n==='crescent'){const c=fx(new T.TorusGeometry(2.2,.4,6,24,Math.PI*.8),0x8ff0ff,.9,p.x,p.y+1.2,p.z,.55,(o,k)=>{const d=z0.r*k;o.position.x=p.x+Math.sin(z0.a)*d;o.position.z=p.z+Math.cos(z0.a)*d;o.scale.setScalar(1+k*1.8);o.material.opacity=.9*(1-k*.7);});c.rotation.set(Math.PI/2,0,Math.PI*.1-z0.a);}
    if(n==='spear'){const s=fx(new T.ConeGeometry(.45,4.5,8),0xcffcff,1,p.x,p.y+1.4,p.z,.35,(o,k)=>{o.position.x=p.x+Math.sin(z0.a)*z0.len*k;o.position.z=p.z+Math.cos(z0.a)*z0.len*k;});s.rotation.set(Math.PI/2,z0.a,0,'YXZ');}
    A.zones.forEach(z=>{const y=Y(z.x,z.z);
      if(n==='undertow')fx(new T.CylinderGeometry(.6,z.r,5,20,1,true),0x1f88d0,.7,z.x,y+2.5,z.z,.8,(o,k,dt)=>{o.rotation.y+=dt*14;o.scale.set(1-k*.7,1+k*.4,1-k*.7);o.material.opacity=.7*(1-k);});
      if(n==='mirror')for(let i=0;i<8;i++){const a=i/8*TAU;fx(new T.OctahedronGeometry(.5),0xd6c8ff,.9,z.x+Math.cos(a)*z.r*.7,y,z.z+Math.sin(a)*z.r*.7,.7,(o,k)=>{o.scale.set(1,1+Math.sin(k*Math.PI)*5,1);o.material.opacity=.9*(1-k);});}
      if(n==='echo')for(let i=0;i<3;i++){const r=fx(new T.TorusGeometry(1,.12,6,32),0x66ffe0,.9,z.x,y+.4+i*.35,z.z,.6+i*.15,(o,k)=>{o.scale.setScalar(Math.max(.1,k*z.r));o.material.opacity=.9*(1-k);});r.rotation.x=Math.PI/2;}
    });
    if(n==='phantom')for(let i=0;i<14;i++){const a=i/14*TAU;fx(new T.ConeGeometry(.35,3,5),0xa8b8ff,.85,p.x+Math.cos(a)*4.5,Y(p.x,p.z)-1,p.z+Math.sin(a)*4.5,.7,(o,k)=>{o.position.y=Y(p.x,p.z)-1+Math.sin(k*Math.PI)*2.6;});}
    if(n==='tsunami')A.zones.forEach(b=>fx(new T.BoxGeometry(b.w*2,4,1.2),0x3fb0f0,.65,b.x,Y(b.x,b.z)+2,b.z,1,(o,k)=>{o.position.z=b.z+b.len*k;o.scale.y=1-k*.5;}));
    if(n==='deluge')for(let i=0;i<24;i++){const a=i*2.4,r=z0.r0+1+(i%5)*2;fx(new T.CylinderGeometry(.15,.5,6,6),0x9fe8ff,.8,z0.x+Math.cos(a)*r,Y(z0.x,z0.z)+10,z0.z+Math.sin(a)*r,.55,(o,k)=>{o.position.y=Y(z0.x,z0.z)+10-k*9;});}
  },
  end(A){live.forEach(e=>e.life=Math.min(e.life,e.t+.2));const m=S.bossM;if(m&&m.w2){m.w2.rotation.set(0,0,0);m.w2.position.y=0;}}
};

/* ---------- dinding kuil: cincin collider per ruang, pintu di arah jalur ---------- */
const DOORS={ws_r1:[[16,8]],ws_r2:[[0,-20],[0,20]],ws_r3:[[-16,-8]],ws_trial:[[0,-12],[0,22]]};
W.walls=[];
const stone=lam(0x2a4a58);
Object.keys(DOORS).forEach(id=>{const p=S.sitePos(id),R=6;
  for(let i=0;i<28;i++){const a=i/28*TAU,x=p.x+Math.cos(a)*R,z=p.z+Math.sin(a)*R;
    if(DOORS[id].some(d=>Math.abs(Math.atan2(Math.sin(a-Math.atan2(d[1],d[0])),Math.cos(a-Math.atan2(d[1],d[0]))))<.45))continue;
    const c={x,z,r:.75};G.colliders.push(c);W.walls.push(c);
    const b=add(W.root,new T.BoxGeometry(1.4,2.2,1),stone,x,Y(x,z)+1.1,z);b.rotation.y=Math.PI/2-a;}});
})();
