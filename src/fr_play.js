/* ---------- Free-roam activities (v179) --------
   Things to do on the open map, all built from the roads that are already there:
   speed traps on the long straights, point-to-point sprints with medal times, thirty
   gold tokens hidden round the map, big-air jumps, drift scoring and near misses
   with traffic. Records live in store keys frTraps, frSprints, frTokens, frAirBest,
   frDriftBest and frNearBest. */
const FRP={traps:[],sprints:[],tokens:[],built:null,run:null};
const FRP_TRAP_TIERS=[{mph:110,pay:4000},{mph:150,pay:8000},{mph:190,pay:16000}];
const FRP_SPRINT_MEDALS=[{n:'Bronze',mph:75,pay:6000},{n:'Silver',mph:95,pay:12000},{n:'Gold',mph:115,pay:25000}];
const FRP_TOKEN_PAY=2500,FRP_TOKEN_ALL=100000,FRP_CP=250;

/* where things go: picked from the road network once per world, the same every time */
function frpRoadAt(Rd,s){let i=Math.min(Rd.n-2,Math.max(0,Math.floor(s/4)));while(i>0&&Rd.S[i]>s)i--;while(i<Rd.n-2&&Rd.S[i+1]<s)i++;return i;}
function frpLayout(){
  const roads=FR.roads,traps=[],sprints=[];
  /* speed traps: the straightest, flattest stretches outside the city, 700 m apart */
  const cand=[];
  roads.forEach((Rd,ri)=>{for(let i=40;i<Rd.n-40;i+=5){const a=i-37,b=i+37;if(frInCity(Rd.X[i],Rd.Z[i],60)||(Rd.up&&Rd.up[i]>3))continue;
    const h0=Math.atan2(Rd.TX[a],Rd.TZ[a]),h1=Math.atan2(Rd.TX[b],Rd.TZ[b]);let dh=Math.abs(h1-h0);if(dh>Math.PI)dh=2*Math.PI-dh;
    const sl=Math.abs(Rd.Y[b]-Rd.Y[a])/((Rd.S[b]-Rd.S[a])||1);cand.push({ri,i,k:dh+sl*2});}});
  cand.sort((p,q)=>p.k-q.k);
  for(const c of cand){if(traps.length>=10)break;const Rd=roads[c.ri],x=Rd.X[c.i],z=Rd.Z[c.i];if(traps.some(t=>Math.hypot(t.x-x,t.z-z)<700))continue;
    traps.push({id:'t'+traps.length,ri:c.ri,i:c.i,x,z,y:Rd.Y[c.i],tx:Rd.TX[c.i],tz:Rd.TZ[c.i],hw:Rd.hw});}
  const tn={};traps.forEach(t=>{const n=frAreaName(t.x,t.z);tn[n]=(tn[n]||0)+1;t.name='Speed trap · '+n+(tn[n]>1?' '+'II III IV V VI'.split(' ')[tn[n]-2]:'');});
  /* sprints: up to 3.2 km of road with both ends out of town, never overlapping */
  roads.forEach((Rd,ri)=>{let s0=60;
    while(s0<Rd.len-1600){const i0=frpRoadAt(Rd,s0);if(frInCity(Rd.X[i0],Rd.Z[i0],80)){s0+=100;continue;}
      let L=Math.min(3200,Rd.len-s0-60),ok=false;
      while(L>=1500){const i1=frpRoadAt(Rd,s0+L);let city=false;for(let s=s0;s<=s0+L;s+=FRP_CP){const k=frpRoadAt(Rd,s);if(frInCity(Rd.X[k],Rd.Z[k],60)){city=true;break;}}
        if(!city&&i1>i0){ok=true;break;}L-=250;}
      if(!ok){s0+=200;continue;}
      const cps=[];for(let s=s0+FRP_CP;s<s0+L;s+=FRP_CP)cps.push(frpRoadAt(Rd,s));cps.push(frpRoadAt(Rd,s0+L));
      sprints.push({id:'s'+sprints.length,ri,i0,cps,len:L,x:Rd.X[i0],z:Rd.Z[i0],y:Rd.Y[i0],tx:Rd.TX[i0],tz:Rd.TZ[i0],hw:Rd.hw});s0+=L+400;}});
  const seen={};sprints.forEach(p=>{const Rd=roads[p.ri],m=p.cps[p.cps.length>>1];let n=frAreaName(Rd.X[m],Rd.Z[m]);seen[n]=(seen[n]||0)+1;p.name='Sprint · '+n+(seen[n]>1?' '+'II III IV V'.split(' ')[seen[n]-2]:'');});
  /* gold tokens: on city corners, on road verges and out in the country, all reachable by car */
  const R=frRand(20261104),tokens=[],ok=(x,z)=>{if(Math.abs(x)>FR_EDGE-120||Math.abs(z)>FR_EDGE-120||frSeaMask(x,z)>.15)return false;const G=frGround(x,z,1e4);
    if(G.water!=null&&G.water>G.y-.3)return false;const sl=frSlopeAt(x,z,G.y);return Math.hypot(sl[0],sl[1])<.3&&!tokens.some(t=>Math.hypot(t.x-x,t.z-z)<250);};
  for(let t=0;t<200&&tokens.length<6;t++){const x=FR_XS[1+((R()*11)|0)],z=FR_ZS[1+((R()*11)|0)];if(ok(x,z))tokens.push({x,z});}
  for(let t=0;t<600&&tokens.length<18;t++){const Rd=roads[(R()*roads.length)|0],i=(R()*Rd.n)|0,sd=R()<.5?-1:1,o=Rd.hw+5+R()*20,x=Rd.X[i]-Rd.TZ[i]*o*sd,z=Rd.Z[i]+Rd.TX[i]*o*sd;
    if(!frInCity(x,z,30)&&ok(x,z))tokens.push({x,z});}
  for(let t=0;t<3000&&tokens.length<30;t++){const x=(R()*2-1)*(FR_EDGE-200),z=(R()*2-1)*(FR_EDGE-200);if(!frInCity(x,z,30)&&ok(x,z))tokens.push({x,z});}
  tokens.forEach((t,k)=>{t.id='g'+k;t.y=frGroundY(t.x,t.z,1e4);});
  FRP.traps=traps;FRP.sprints=sprints;FRP.tokens=tokens;}

/* the things you see: trap gantries, sprint beacons, the spinning tokens */
function frpBuild(){frpLayout();const grp=new THREE.Group();FR.group.add(grp);
  const steel=new THREE.MeshStandardMaterial({color:0x9aa0a8,roughness:.4,metalness:.7}),cam=new THREE.MeshStandardMaterial({color:0x222428,roughness:.5}),
    lens=new THREE.MeshBasicMaterial({color:0xffc020}),beam=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  FRP.traps.forEach(t=>{const g=new THREE.Group(),w=t.hw+2.2;g.position.set(t.x,t.y,t.z);g.rotation.y=Math.atan2(t.tx,t.tz);
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.3,6.4,.3),steel);p.position.set(s*w,3.2,0);g.add(p);});
    const bar=new THREE.Mesh(new THREE.BoxGeometry(2*w+.3,.4,.4),steel);bar.position.y=6.4;g.add(bar);
    [-.35,.35].forEach(f=>{const c=new THREE.Mesh(new THREE.BoxGeometry(.6,.45,.9),cam);c.position.set(f*w,5.95,0);g.add(c);const l=new THREE.Mesh(new THREE.CircleGeometry(.14,12),lens);l.position.set(f*w,5.95,.46);g.add(l);
      const l2=l.clone();l2.position.z=-.46;l2.rotation.y=Math.PI;g.add(l2);});
    grp.add(g);});
  FRP.startBeams=FRP.sprints.map(p=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(p.hw+1,p.hw+1,60,24,1,true),beam(0x40ff80));m.position.set(p.x,p.y+30,p.z);grp.add(m);return m;});
  FRP.cpBeam=new THREE.Mesh(new THREE.CylinderGeometry(8,8,80,24,1,true),beam(0xffd040));FRP.cpBeam.visible=false;grp.add(FRP.cpBeam);
  const gold=new THREE.MeshStandardMaterial({color:0xffcf40,roughness:.25,metalness:1,emissive:0x7a4a00,emissiveIntensity:.6}),coin=new THREE.CylinderGeometry(.9,.9,.16,28);coin.rotateX(Math.PI/2);
  const found=FRP.found=store.get('frTokens',{});
  FRP.tokenMesh=FRP.tokens.map(t=>{const g=new THREE.Group();g.position.set(t.x,t.y+1.6,t.z);g.add(new THREE.Mesh(coin,gold));
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,40,8,1,true),beam(0xffc020));b.position.y=20;g.add(b);g.visible=!found[t.id];grp.add(g);return g;});
  FRP.built=FR;}

/* ---- the HUD line under the place banner ---- */
function frpHud(html){let el=$('#frPlay');if(!el){const hud=$('#hud');if(!hud)return;el=document.createElement('div');el.id='frPlay';el.setAttribute('aria-live','polite');
    el.style.cssText='position:absolute;top:224px;left:50%;transform:translateX(-50%);text-align:center;pointer-events:none;font-family:var(--display);font-weight:800;font-style:italic;font-size:clamp(18px,2.2vw,26px);color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.75);white-space:nowrap';hud.appendChild(el);}
  if(el._h!==html){el._h=html;el.innerHTML=html;}el._t=performance.now();}
setInterval(()=>{const el=$('#frPlay');if(el&&el._h&&performance.now()-el._t>400){el._h='';el.innerHTML='';}},250);
const frpTime=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);};

function frpStartSprint(p){const P=FRP.run;P.sprint={p,k:0,t:0,cd:3};frBanner(p.name,(p.len/1000).toFixed(1)+' km · Gold at '+FRP_SPRINT_MEDALS[2].mph+' mph average');}
function frpCp(p,k){const Rd=FR.roads[p.ri],i=p.cps[k];return {x:Rd.X[i],y:Rd.Y[i],z:Rd.Z[i]};}
function frpEndSprint(ok){const P=FRP.run,S=P.sprint;P.sprint=null;FRP.cpBeam.visible=false;P.coolT=4;if(!ok)return;
  const p=S.p,mph=p.len/S.t*2.23694,all=store.get('frSprints',{}),rec=all[p.id]||{best:0,medal:-1};let medal=-1;FRP_SPRINT_MEDALS.forEach((m,k)=>{if(mph>=m.mph)medal=k;});
  let pay=0;for(let k=rec.medal+1;k<=medal;k++)pay+=FRP_SPRINT_MEDALS[k].pay;const pb=!rec.best||S.t<rec.best;
  all[p.id]={best:pb?S.t:rec.best,medal:Math.max(medal,rec.medal)};store.set('frSprints',all);FRP.sprRec=all;if(pay)award(pay,p.name+' · '+FRP_SPRINT_MEDALS[medal].n);
  frBanner(frpTime(S.t)+(pb?' · new best':''),medal<0?`No medal · ${Math.round(mph)} mph average · bronze needs ${FRP_SPRINT_MEDALS[0].mph}`:`${FRP_SPRINT_MEDALS[medal].n} · ${Math.round(mph)} mph average`,medal>=0);}

function frpStep(dt){const v=player.veh,g=game;if(!FRP.run||FRP.built!==FR)return;const P=FRP.run,mph=v.mph;
  const msg=[];P.coolT=Math.max(0,P.coolT-dt);
  /* speed traps: crossing the gantry line */
  FRP.traps.forEach(t=>{const dx=v.x-t.x,dz=v.z-t.z,al=dx*t.tx+dz*t.tz,lat=Math.abs(dx*t.tz-dz*t.tx),prev=P.side[t.id];P.side[t.id]=al;
    if(prev==null||Math.sign(prev)===Math.sign(al)||Math.abs(prev)>30||Math.abs(al)>30||lat>t.hw+3||Math.abs(v.y-t.y)>4)return;
    const all=store.get('frTraps',{}),best=all[t.id]||0;let tier=-1;FRP_TRAP_TIERS.forEach((q,k)=>{if(mph>=q.mph)tier=k;});let had=-1;FRP_TRAP_TIERS.forEach((q,k)=>{if(best>=q.mph)had=k;});
    let pay=0;for(let k=had+1;k<=tier;k++)pay+=FRP_TRAP_TIERS[k].pay;if(mph>best){all[t.id]=Math.round(mph);store.set('frTraps',all);FRP.trapRec=all;}
    const stars='★'.repeat(tier+1)+'☆'.repeat(2-tier);if(pay)award(pay,t.name);
    frBanner(Math.round(mph)+' mph',`${t.name} · ${stars}${mph>best&&best?' · new best':''}${tier<2?' · next ★ at '+FRP_TRAP_TIERS[tier+1].mph:''}`,tier>=0);});
  /* sprints */
  if(P.sprint){const S=P.sprint,p=S.p;if(S.cd>0){S.cd-=dt;msg.push(S.cd>0?'GO IN '+Math.ceil(S.cd):'GO!');if(S.cd<=0)S.t=0;}else S.t+=dt;
    const c=frpCp(p,S.k);FRP.cpBeam.visible=true;FRP.cpBeam.position.set(c.x,c.y+40,c.z);const d=Math.hypot(v.x-c.x,v.z-c.z);
    if(d<p.hw+6){S.k++;if(S.k>=p.cps.length){frpEndSprint(true);}else if(typeof sfx!=='undefined'&&sfx.tick)sfx.tick();}
    else if(d>FRP_CP*1.8){frBanner('Sprint abandoned','You left the route');frpEndSprint(false);}
    if(P.sprint)msg.push(`${p.name.replace('Sprint · ','')} · ${frpTime(S.t)} · ${S.k}/${p.cps.length}`);}
  else if(!P.coolT){for(const p of FRP.sprints){if(Math.hypot(v.x-p.x,v.z-p.z)<p.hw+3&&Math.abs(v.y-p.y)<4){frpStartSprint(p);break;}}}
  /* gold tokens */
  const found=FRP.found;FRP.tokens.forEach((t,k)=>{const m=FRP.tokenMesh[k];if(found[t.id]){m.visible=false;return;}m.children[0].rotation.y+=dt*2.4;
    if(Math.abs(v.x-t.x)<6&&Math.abs(v.z-t.z)<6&&Math.abs(v.y-t.y)<5){found[t.id]=1;store.set('frTokens',found);m.visible=false;const n=Object.keys(found).length;
      award(FRP_TOKEN_PAY,'gold token');if(n>=FRP.tokens.length)award(FRP_TOKEN_ALL,'every gold token');frBanner('Gold token',n+' of '+FRP.tokens.length+' found'+(n>=FRP.tokens.length?' · all of them!':''),true);}});
  /* big air: time off the ground, paid when you land */
  const rocket=v.car&&v.car.rocket;
  if(v.air&&!rocket){if(P.airT==null){P.airT=0;P.airX=v.x;P.airZ=v.z;}else P.airT+=dt;if(P.airT>.6)msg.push('AIR '+P.airT.toFixed(1)+' s');}
  else if(P.airT!=null){const t=P.airT,dist=Math.hypot(v.x-P.airX,v.z-P.airZ);P.airT=null;
    if(t>=1&&!v.wrecked){const best=store.get('frAirBest',0),rec=t>best;if(rec)store.set('frAirBest',+t.toFixed(2));award(Math.round(600*t*t)+(rec&&best?2000:0),'big air');
      frBanner(`Big air · ${t.toFixed(1)} s`,`${Math.round(dist)} m${rec?' · new record':''}`,rec);}}
  /* drift: sideways at speed, banked a second after it ends; a crash loses it */
  const slip=Math.atan2(Math.abs(v.v||0),Math.abs(v.u))*57.3,crash=Math.abs(v.u-(P.lastU==null?v.u:P.lastU))>6;P.lastU=v.u;
  if(crash&&P.drift){P.drift=null;frBanner('Drift lost','');}
  if(!v.air&&mph>25&&slip>12&&slip<75&&v.u>0){const D=P.drift||(P.drift={score:0,t:0,idle:0});D.t+=dt;D.idle=0;D.mult=Math.min(5,1+Math.floor(D.t/2));D.score+=slip*mph*dt*.1*D.mult;}
  else if(P.drift){const D=P.drift;D.idle+=dt;if(D.idle>1){P.drift=null;const sc=Math.round(D.score);if(sc>=100){const best=store.get('frDriftBest',0),rec=sc>best;if(rec)store.set('frDriftBest',sc);award(sc,'drift');frBanner('Drift · '+sc.toLocaleString('en-US'),rec?'New best drift':'',rec);}}}
  if(P.drift&&P.drift.score>=20)msg.push(`DRIFT ${Math.round(P.drift.score).toLocaleString('en-US')} ×${P.drift.mult}`);
  /* near misses: brushing past traffic at speed without touching it */
  if(mph>50){const W=v.car.dims[1]*.5;FR.traffic.forEach(o=>{if(o.wait>0||(o.nmT&&g.t-o.nmT<4))return;const dx=o.x-v.x,dz=o.z-v.z;if(Math.abs(dx)>8||Math.abs(dz)>8||Math.abs(o.y-v.y)>2)return;
    const K=FR.tkinds[o.kind],f=v.fwd,lat=Math.abs(dx*f[1]-dz*f[0]),al=dx*f[0]+dz*f[1],gap=lat-W-K.W*.5;
    if(Math.abs(al)<K.L*.5+1&&gap>.15&&gap<1.4){o.nmT=g.t;P.nm=(P.nmT&&g.t-P.nmT<5)?P.nm+1:1;P.nmT=g.t;const pay=250*P.nm;award(pay,'near miss');
      const best=store.get('frNearBest',0);if(P.nm>best)store.set('frNearBest',P.nm);P.nmMsgT=g.t;}});}
  if(P.nmMsgT&&g.t-P.nmMsgT<1.6)msg.push('NEAR MISS'+(P.nm>1?' ×'+P.nm:''));
  if(msg.length)frpHud(msg.join('<br>'));}

{const fa=frAttach;frAttach=function(){const r=fa.apply(this,arguments);if(FRP.built!==FR)frpBuild();return r;};}
{const fs=frStart;frStart=function(){const r=fs.apply(this,arguments);if(FRP.built!==FR)frpBuild();FRP.run={side:{},sprint:null,coolT:2,airT:null,drift:null,nm:0};if(FRP.cpBeam)FRP.cpBeam.visible=false;return r;};}
{const fr=frReset;frReset=function(){if(FRP.run&&FRP.run.sprint){frBanner('Sprint abandoned','');frpEndSprint(false);}if(FRP.run){FRP.run.drift=null;FRP.run.airT=null;FRP.run.side={};}return fr.apply(this,arguments);};}
{const fu=frUpdate;frUpdate=function(dt){fu.apply(this,arguments);try{frpStep(dt);}catch(e){console.error('free-roam activities',e);}};}
/* the map: traps, sprint starts, tokens found, and a tally on the big map */
{const md=frMapDraw;frMapDraw=function(v){md.apply(this,arguments);if(FRP.built!==FR)return;const cv=$('#map'),big=cv.classList.contains('big'),S=cv.width,g=cv.getContext('2d'),U=x=>(FR_H-x)/FR_MS,V=z=>(FR_H-z)/FR_MS,c=S/2;
  const traps=FRP.trapRec||(FRP.trapRec=store.get('frTraps',{})),spr=FRP.sprRec||(FRP.sprRec=store.get('frSprints',{})),tok=FRP.found;
  const mark=(x,y,kind,lvl)=>{g.save();g.translate(x,y);g.lineWidth=2;g.strokeStyle='#fff';
    if(kind==='trap'){g.fillStyle=['#555','#cd7f32','#c0c0c0','#f5c518'][lvl+1];g.fillRect(-6,-6,12,12);g.strokeRect(-6,-6,12,12);}
    else if(kind==='sprint'){g.fillStyle=['#40d070','#cd7f32','#c0c0c0','#f5c518'][lvl+1];g.beginPath();g.moveTo(-5,8);g.lineTo(-5,-8);g.lineTo(7,-4);g.lineTo(-5,0);g.closePath();g.fill();g.stroke();}
    else if(kind==='cp'){g.fillStyle='#ffd040';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.stroke();}
    else{g.fillStyle='#ffcf40';g.beginPath();g.arc(0,0,4,0,7);g.fill();}g.restore();};
  const trapLvl=t=>{const b=traps[t.id]||0;let k=-1;FRP_TRAP_TIERS.forEach((q,i)=>{if(b>=q.mph)k=i;});return k;},sprLvl=p=>(spr[p.id]?spr[p.id].medal:-1);
  const sprint=FRP.run&&FRP.run.sprint,cp=sprint&&frpCp(sprint.p,sprint.k);
  if(big){const k=S/FR_MPX,P=(x,z)=>[U(x)*k,V(z)*k];
    FRP.tokens.forEach(t=>{if(tok[t.id]){const [x,y]=P(t.x,t.z);mark(x,y,'token');}});
    FRP.traps.forEach(t=>{const [x,y]=P(t.x,t.z);mark(x,y,'trap',trapLvl(t));});FRP.sprints.forEach(p=>{const [x,y]=P(p.x,p.z);mark(x,y,'sprint',sprLvl(p));});
    if(cp){const [x,y]=P(cp.x,cp.z);mark(x,y,'cp');}
    const gold=FRP.traps.filter(t=>trapLvl(t)===2).length,sg=FRP.sprints.filter(p=>sprLvl(p)===2).length,nt=Object.keys(tok).length;
    g.fillStyle='rgba(10,12,16,.75)';g.fillRect(12,52,430,34);g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='left';g.textBaseline='middle';
    g.fillText(`Traps ★★★ ${gold}/${FRP.traps.length} · Sprint golds ${sg}/${FRP.sprints.length} · Gold tokens ${nt}/${FRP.tokens.length}`,22,69);return;}
  const span=650+Math.min(1,v.mph/180)*700,Z=S/(span/FR_MS),cs=Math.cos(v.yaw),sn=Math.sin(v.yaw);
  const tr=(x,z)=>{const du=(U(x)-U(v.x))*Z,dv=(V(z)-V(v.z))*Z;return [c+du*cs-dv*sn,c+du*sn+dv*cs];},inside=(x,y)=>Math.hypot(x-c,y-c)<c-10;
  FRP.traps.forEach(t=>{const [x,y]=tr(t.x,t.z);if(inside(x,y))mark(x,y,'trap',trapLvl(t));});
  if(!sprint)FRP.sprints.forEach(p=>{const [x,y]=tr(p.x,p.z);if(inside(x,y))mark(x,y,'sprint',sprLvl(p));});
  if(cp){let [x,y]=tr(cp.x,cp.z);const dx=x-c,dy=y-c,d=Math.hypot(dx,dy);if(d>c-14){x=c+dx/d*(c-14);y=c+dy/d*(c-14);}mark(x,y,'cp');}};}
