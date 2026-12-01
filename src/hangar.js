/* =====================================================================
   AVIATOR'S HANGAR: a 1930s aircraft hangar on a grass aerodrome, made a
   home. One hall forty-four metres across under a riveted steel vault
   fourteen metres high, a skylight down its crown and a silver racing
   monoplane hung from the ribs; a glass wall in the arch where the doors
   have slid back onto the apron. A loft along the back up a steel stair:
   the bedroom, a study, a library corner and the bath. Beneath it the
   kitchen, a TV lounge and the workshop with two rigs. Two cars on pads in
   the hall, two more out on the apron by a private jet; the runway, the
   tower and the windsock beyond, the hills going gold.
   It took the Neon Arcade's place on the list and its id, so a player who
   bought the arcade owns the hangar.
   ===================================================================== */
const HG={W:22,B:-18,F:12,WH:7,RISE:7,MZ:-10,MY:3.8};
const HG_R=(HG.W*HG.W+HG.RISE*HG.RISE)/(2*HG.RISE),HG_YC=HG.WH+HG.RISE-HG_R,HG_A=Math.asin(HG.W/HG_R),hgV=x=>HG_YC+Math.sqrt(HG_R*HG_R-x*x);   // the vault: its radius, center, half-angle, height over x
/* part of the vault as a curved sheet from z0 to z1, the arc from angle t0 for tl (0 is the crown, measured from +x toward -x) */
function hgArc(r,z0,z1,t0,tl,seg){const g=new THREE.CylinderGeometry(r,r,z1-z0,seg||40,1,true,t0,tl);g.rotateX(Math.PI/2);g.translate(0,HG_YC,(z0+z1)/2);return g;}
/* the hall's end wall: a rectangle to the eaves and the arc over it */
function hgArch(){const {W,WH}=HG,s=new THREE.Shape();s.moveTo(-W,0);s.lineTo(W,0);s.lineTo(W,WH);s.absarc(0,HG_YC,HG_R,Math.PI/2-HG_A,Math.PI/2+HG_A,false);s.lineTo(-W,0);return s;}
/* a wing in plan: span, root and tip chords, sweep back to the tip, thickness; the leading edge of the root at z = 0, the trailing edge toward -z */
function hgWing(span,c0,c1,sw,th){const s=new THREE.Shape(),h=span/2;s.moveTo(-h,-sw);s.lineTo(0,0);s.lineTo(h,-sw);s.lineTo(h,-sw-c1);s.lineTo(0,-c0);s.lineTo(-h,-sw-c1);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,th,0);return g;}
/* a fin: root chord c0 back from its leading edge, tip chord c1, height h */
function hgFin(c0,c1,h,th){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(c0,0);s.lineTo(c0,h);s.lineTo(c0-c1,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-th/2,0,0);return g;}
/* an aeroplane, nose to +z: a silver racing monoplane on spats with a red cowl and tail, or a twin-engined business jet with a T-tail */
function hgPlane(o){const g=new THREE.Group(),L=o.len,b=o.body,t=o.trim,dkm=o.dark,gl=o.glass,P=(geo,m,x,y,z,rx,ry,rz)=>dk(g,geo,m,x||0,y||0,z||0,rx,ry,rz);
  const prof=(o.jet?[[0,0],[.42,.5],[.82,1.6],[1.02,3.4],[1.05,L*.62],[.82,L*.84],[.3,L*.98],[0,L]]:[[0,0],[.62,.15],[.72,.8],[.72,2.4],[.6,L*.55],[.34,L*.86],[.1,L*.99],[0,L]]).map(([r,y])=>new THREE.Vector2(r,y));
  const fu=new THREE.LatheGeometry(prof,28);fu.rotateX(Math.PI/2);fu.rotateY(Math.PI);fu.translate(0,0,L/2);P(fu,b);
  if(o.jet){P(hgWing(o.span,3.6,1.3,2.6,.24),b,0,-.75,1.8);P(hgFin(2.9,1.6,2.8,.22),t,0,.55,-L/2+3.2);P(hgWing(5.2,1.5,.8,1,.12),b,0,3.3,-L/2+1.9);
    [-1,1].forEach(s=>{P(DC(.56,.48,3.2,20),b,s*1.62,.55,-L/2+4.4,Math.PI/2);P(DC(.46,.46,.06,20),dkm,s*1.62,.55,-L/2+6.01,Math.PI/2);P(DB(.6,.16,1.2),b,s*1.1,.55,-L/2+4.4);
      for(let i=0;i<7;i++)P(DB(.04,.3,.42),dkm,s*1.04,.32,3.6-i*.95);P(DB(.04,.36,.8),dkm,s*.62,.62,L/2-1.6,0,s*.5);
      P(DC(.07,.07,1.1,8),dkm,s*1.7,-1.1,.3);P(DC(.3,.3,.24,16),dkm,s*1.7,-1.55,.3,0,0,Math.PI/2);});
    P(DC(.06,.06,1.1,8),dkm,0,-1.1,L/2-2.2);P(DC(.24,.24,.18,16),dkm,0,-1.6,L/2-2.2,0,0,Math.PI/2);}
  else{P(hgWing(o.span,2.1,1,.35,.2),b,0,-.42,1.9);P(hgWing(3.6,1.1,.6,.25,.08),b,0,.12,-L/2+1.1);P(hgFin(1.4,.75,1.35,.09),t,0,.2,-L/2+1.5);
    P(DC(.78,.74,.72,28),t,0,0,L/2-.42,Math.PI/2);P(new THREE.ConeGeometry(.28,.62,18),t,0,0,L/2+.3,Math.PI/2);[0,Math.PI/2].forEach(a=>P(DB(.15,2.7,.05),dkm,0,0,L/2+.04,0,0,a+.3));
    P(new THREE.SphereGeometry(.44,18,10,0,Math.PI*2,0,Math.PI/2),gl,0,.48,-.4).scale.set(1,.85,2.3);
    [-1,1].forEach(s=>{P(DB(.1,.7,.36),b,s*1.45,-.72,1.1);P(DS(.3,16),t,s*1.45,-1.1,1.1).scale.set(.7,1,2.1);P(DB(o.span*.42,.012,.16),t,s*o.span*.27,-.21,1.4);});}
  return g;}
/* the aerodrome round the hangar: the apron, the runway, its markings and lights, the taxiway, a windsock, two more hangars, the grass; a jet on the apron */
function hgField(K,Mf,add,jetMat){const RZ=100,asph=Mf({color:0x3a3c40,roughness:.92}),conc=Mf({color:0xb4b0a8,roughness:.88}),wh=Mf({color:0xf0f0ea,roughness:.6}),yel=Mf({color:0xe8b020,roughness:.6}),lamp=basicEm(0xfff0c8);
  K.box(conc,140,.1,42,0,-.07,33);K.box(yel,.3,.01,30,0,-.015,27);K.box(yel,.3,.01,60,-30,-.015,40,Math.PI/2);
  K.box(asph,1600,.1,30,0,-.08,RZ);for(let x=-780;x<=780;x+=30)K.box(wh,14,.01,.45,x,-.025,RZ);
  [-1,1].forEach(s=>{K.box(wh,1600,.01,.4,0,-.025,RZ+s*14.3);for(let k=0;k<8;k++)K.box(wh,24,.01,1.4,s*766,-.025,RZ-11+k*3.1);for(let x=-780;x<=780;x+=50)K.box(lamp,.25,.25,.25,x,.1,RZ+s*16);});
  K.box(asph,18,.1,RZ-15-54,-50,-.08,(54+RZ-15)/2);K.box(yel,.3,.01,RZ-15-54,-50,-.025,(54+RZ-15)/2);
  const gt=canvasTex(256,256,(g,w,h)=>{for(let x=0;x<w;x+=32){g.fillStyle=(x/32)%2?'#6a8a3c':'#7a9a44';g.fillRect(x,0,32,h);}for(let i=0;i<1400;i++){g.fillStyle=`rgba(${60+Math.random()*50|0},${90+Math.random()*50|0},40,.35)`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}},120,120);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000),new THREE.MeshStandardMaterial({map:gt,roughness:1}));gr.rotation.x=-Math.PI/2;gr.position.y=-.12;gr.receiveShadow=true;add(gr);
  /* the windsock: a striped pole, a sock of five bands lifting in the breeze */
  {const p=new THREE.Mesh(DC(.08,.1,7,10),Mf({color:0xf0f0ea,roughness:.5}));p.position.set(56,3.5,60);add(p);const sock=new THREE.Group();sock.position.set(56,6.8,60);add(sock);
    for(let k=0;k<5;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.42-k*.05,.38-k*.05,.7,14,1,true),new THREE.MeshStandardMaterial({color:k%2?0xf2f0ea:0xe8581a,roughness:.7,side:THREE.DoubleSide}));c.rotation.z=Math.PI/2;c.position.x=.35+k*.7;sock.add(c);}
    let t=0;addTick(dt=>{t+=dt;sock.rotation.y=-.5+Math.sin(t*.4)*.25;sock.rotation.z=-.12+Math.sin(t*1.3)*.05;});}
  /* two older hangars along the field */
  [-1,1].forEach(s=>{const m=Mf({color:0x8a8e90,roughness:.5,metalness:.5}),w=Mf({color:0xd8ccb4,roughness:.9}),x=s*96;K.box(w,26,6,20,x,3,22);const rg=new THREE.CylinderGeometry(13,13,20.4,28,1,false,Math.PI/2,Math.PI);rg.rotateX(Math.PI/2);rg.scale(1,.42,1);rg.translate(x,6,22);add(new THREE.Mesh(rg,m));
    K.box(Mf({color:0x3a4a42,roughness:.5}),14,5.4,.1,x,2.7,32.05);});
  const jet=hgPlane({len:16,span:15,jet:true,body:jetMat||Mf({color:0xf4f4f2,roughness:.22,metalness:.4}),trim:Mf({color:0x1e2a4a,roughness:.3,metalness:.4}),dark:Mf({color:0x16171a,roughness:.3,metalness:.5}),glass:Mf({color:0x1a2430,roughness:.05,metalness:.7})});
  jet.position.set(-28,1.86,33);jet.rotation.y=Math.PI/2+.35;add(jet);}
/* the control tower: a drum with deco bands and fins, a glass cab, a flat cap, a mast with a beacon */
function hgTower(K,add,x,z,wall,trim,glow){const c=(m,rt,rb,h,y,seg)=>{const o=new THREE.Mesh(DC(rt,rb,h,seg||28),m);o.position.set(x,y,z);o.receiveShadow=true;add(o);return o;};
  c(wall,3.2,3.4,9.6,4.8);[3.2,6.4,9.5].forEach(y=>c(trim,3.32,3.32,.28,y));for(let k=0;k<8;k++){const a=k*Math.PI/4,f=new THREE.Mesh(DB(.3,8.6,.5),trim);f.position.set(x+Math.cos(a)*3.35,4.6,z+Math.sin(a)*3.35);f.rotation.y=-a;add(f);}
  c(glow,3,3,2.6,11);for(let k=0;k<12;k++){const a=k*Math.PI/6,f=new THREE.Mesh(DB(.1,2.6,.12),trim);f.position.set(x+Math.cos(a)*3.02,11,z+Math.sin(a)*3.02);f.rotation.y=-a;add(f);}
  c(trim,3.9,3.9,.36,12.5);c(trim,.06,.06,3,14.2,8);const bc=c(basicEm(0xff3a20),.16,.16,.3,15.8,10);let t=0;addTick(dt=>{t+=dt;bc.visible=(t%1.6)<.8;});}
GARAGE_BUILD.neonarcade=function(){const K=tplKit(),{W,B,F,WH,MZ,MY}=HG,D=F-B,ZM=(B+F)/2,gap=Math.asin(2/HG_R),
    steel=K.M({color:0x3c4842,roughness:.5,metalness:.6}),slab=K.M({color:0xd0cdc8,roughness:.7}),cD=K.ceil.clone(),wD=K.white.clone(),
    floorM=worldMat({map:finTex('legacy:concrete'),color:0x9c9892,roughness:.35,metalness:.1},4);cD.side=wD.side=THREE.DoubleSide;
  /* the floor: polished concrete, a yellow taxi line out to the glass */
  K.floor(2*W,D,0,ZM,floorM);K.box(K.M({color:0xe8b020,roughness:.6}),.22,.004,7.4,0,.009,8.2);
  /* the vault in two halves either side of the skylight, the ribs, the purlins, the ties at the eaves */
  [[Math.PI-HG_A,HG_A-gap],[Math.PI+gap,HG_A-gap]].forEach(([t0,tl])=>{const m=new THREE.Mesh(hgArc(HG_R,B,F,t0,tl),cD);m.userData.ceil=true;world.add(m);});
  K.box(K.glass,4.3,.02,D,0,hgV(0)+.2,ZM);[-2.05,2.05].forEach(x=>K.box(K.ceil,.05,.3,D,x,hgV(2)+.1,ZM));for(let z=B;z<=F+.01;z+=2.5)K.box(steel,4.2,.1,.1,0,hgV(0)+.2,z);
  const ribs=[];for(let z=B+.25;z<=F-.2;z+=(D-.5)/8){const g=new THREE.TorusGeometry(HG_R-.16,.17,4,48,2*HG_A);g.rotateZ(Math.PI/2-HG_A);g.translate(0,HG_YC,z);ribs.push(g);
    K.box(steel,2*W,.06,.06,0,WH-.15,z);[-1,1].forEach(s=>K.box(steel,.3,WH,.42,s*(W-.15),WH/2,z));}
  {const m=new THREE.Mesh(mergeGeos(ribs),steel);m.castShadow=true;world.add(m);}
  [-4,-3,-2,-1,1,2,3,4].forEach(k=>{const p=k*(HG_A-.03)/4.2,r=HG_R-.36;K.box(steel,.12,.2,D,r*Math.sin(p),HG_YC+r*Math.cos(p),ZM);});
  /* the walls: the long sides, the arched back; the front all glass in the arch, steel mullions and transoms, a sill */
  [-1,1].forEach(s=>K.wall(D,WH,s*W,ZM,-s*Math.PI/2,K.white));
  {const m=new THREE.Mesh(new THREE.ShapeGeometry(hgArch(),24),wD);m.position.z=B;m.userData.paint=true;m.receiveShadow=true;world.add(m);}
  {const gm=glassMat(.06);gm.side=THREE.DoubleSide;const m=new THREE.Mesh(new THREE.ShapeGeometry(hgArch(),24),gm);m.position.z=F;world.add(m);
    for(let x=-W;x<=W+.01;x+=4){const h=hgV(Math.min(Math.abs(x),W));K.box(K.frame,.14,h,.2,x,h/2,F);}K.box(K.frame,2*W,.14,.2,0,3.4,F);K.box(K.frame,2*W,.14,.2,0,WH,F);
    const hw=Math.sqrt(HG_R*HG_R-Math.pow(10.5-HG_YC,2));K.box(K.frame,2*hw,.12,.2,0,10.5,F);K.box(K.frame,2*W,.12,.26,0,.06,F);}
  /* the loft: a slab on steel posts, oak upstairs, a glass rail, a steel stair up the east wall with a glass balustrade */
  K.box(slab,2*W,.3,MZ-B,0,MY-.16,(B+MZ)/2);{const f=new THREE.Mesh(new THREE.PlaneGeometry(2*W,MZ-B),K.oak(2*W,MZ-B));f.rotation.x=-Math.PI/2;f.position.set(0,MY,(B+MZ)/2);f.receiveShadow=true;world.add(f);}
  K.ceilP(2*W,MZ-B,0,MY-.31,(B+MZ)/2,K.ceil);K.box(steel,2*W,.42,.14,0,MY-.2,MZ+.07);[-16,-8,0,8,16].forEach(x=>K.box(steel,.22,MY-.3,.22,x,(MY-.3)/2,MZ+.1));azRail(K,-W,19.5,MZ,MY);
  for(let i=0;i<14;i++)K.box(K.deck,1.9,.08,.31,20.7,(i+1)*MY/14-.04,MZ+4.4-(i+.5)*.314);K.box(steel,.08,.3,4.6,19.72,MY/2,MZ+2.2);
  {const r=azQuad([19.7,1.05,MZ+4.4],[19.7,MY+1.05,MZ],[19.7,MY,MZ],[19.7,0,MZ+4.4],glassMat(.12));r.material.side=THREE.DoubleSide;}
  /* the racer hung from the ribs on three cables */
  {const red=K.M({color:0xb0201a,roughness:.35,metalness:.3}),pl=hgPlane({len:8,span:11,body:K.M({color:0xd8dce0,roughness:.18,metalness:.92}),trim:red,dark:K.frame,glass:K.M({color:0x1a2430,roughness:.05,metalness:.7})});
    pl.position.set(0,9.4,1.5);pl.rotation.set(0,.4,.07);world.add(pl);pl.updateMatrixWorld(true);
    [[5.3,-.3,1.4],[-5.3,-.3,1.4],[0,.6,-3.2]].forEach(p=>{const v=pl.localToWorld(new THREE.Vector3(...p)),top=hgV(Math.abs(v.x))-.3;K.box(K.frame,.02,top-v.y,.02,v.x,(top+v.y)/2,v.z);});}
  /* the cars: the one you drive on the turntable, two on pads in the hall, two out on the apron */
  K.turntable(4.2);const others=displayCars();HG_PADS.forEach(([x,y,z,ry],i)=>{azPad(K,x,y,z,2.9);const c=others[i];if(!c)return;
    const m=applyCosmetics(buildCar(c,PAINTS[carPaint(c)][1],false,!GFX[state.gfx].botModels),c);m.position.set(x,y+.15,z);m.rotation.y=ry;world.add(m);});
  /* outside: the aerodrome and the hills (the building's own outside, its tower and its doors are the exterior's) */
  hgField(K,K.M,m=>world.add(m));
  K.spots([-18,-12,-6,0,6,12],[-16,-12.4],MY-.33);K.flush();
  azTreesI('cypress',Array.from({length:44},(_,i)=>[-300+i*14,150+(i%3)*2,-.12,1.4+(i%4)*.15]));{const R=scRnd(4431);vTrees(R,160,-900,900,170,700,-.12,0x3e5a2e,false,()=>false);
    vHills(-.12,160,0x6a7a3a,[[-420,320,460,80],[320,440,560,120],[0,860,1000,170]]);scRange([[500,1700,800,420],[-700,1900,700,300]],-.12,0x6a6a7e,.5);}
  gLight(0,11,0,0xfff0dc,.8,46);gLight(-14,5,5,0xffe8c8,.5,22);gLight(14,5,5,0xffe8c8,.5,22);gLight(0,MY-.7,-14,0xfff0dc,.45,26);gLight(-8,MY+2.6,-14,0xfff0dc,.4,22);gLight(10,MY+2.6,-14,0xfff0dc,.4,22);
  try{bathPod(BATH_AT.neonarcade);}catch(e){console.warn('bathroom',e);}
  sun.position.set(-40,22,160);sun.target.position.set(0,0,0);};
const HG_PADS=[[-16,0,-4.8,.5],[16,0,-4.8,-.5],[6,0,26,-.6],[18,0,25,-.9]];
/* ---- outside, in three finishes ---- */
function hgExt(K,XM,o){const {W,B,F,WH}=HG,D=F-B,ZM=(B+F)/2,y=-.02,uv=(g,su,sv)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*su,u.getY(i)*sv);return g;},tl=o.roof.userData.t||[1,1],wt=o.wall.userData.t||[1,1];
  /* the vault in its cladding, out past both ends, a skylight down the crown, a trim round each end of the arc (the front's glass and steel are the inside's) */
  {const gp=Math.asin(2.1/HG_R),tl2=HG_A+.01-gp;[[Math.PI-HG_A-.01,tl2],[Math.PI+gp,tl2]].forEach(([t0,l])=>K.geo(o.roof,uv(hgArc(HG_R+.32,B-.6,F+.6,t0,l,24),HG_R*l/tl[0],(D+1.2)/tl[1])));
    K.ground(XM.M({color:0x6a8090,roughness:.05,metalness:.6,transparent:true,opacity:.3,depthWrite:false}),4.3,D+1.2,0,hgV(0)+.36,ZM);for(let z=B;z<=F+.01;z+=2.5)K.box(o.trim,4.4,.12,.12,0,hgV(0)+.4,z);[-2.15,2.15].forEach(x=>K.box(o.trim,.14,.3,D+1.2,x,hgV(2)+.3,ZM));}
  [B-.6,F+.6].forEach(z=>{const g=new THREE.TorusGeometry(HG_R+.34,.16,4,48,2*HG_A+.02);g.rotateZ(Math.PI/2-HG_A-.01);g.translate(0,HG_YC,z);K.geo(o.trim,g);});
  /* the back: the arched gable, a band of windows high up, the name, a door */
  {const g=new THREE.ExtrudeGeometry(hgArch(),{depth:.3,bevelEnabled:false,curveSegments:24});g.translate(0,0,B-.3);K.geo(o.wall,uv(g,1/wt[0],1/wt[1]));}
  K.box(XM.glow,16,1.4,.05,0,8.6,B-.33);for(let x=-8;x<=8.01;x+=2)K.box(o.trim,.1,1.5,.08,x,8.6,B-.36);K.box(o.accent,2.6,3.2,.08,0,1.6,B-.34);K.box(o.trim,3.4,.3,1.4,0,3.5,B-1);
  const sg=xSign('hgSign'+o.sign,1024,256,(g,w,h)=>{g.font='bold 120px "Futura","Century Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=o.sign;g.fillText("SANT'AGATA",w/2,h*.36);g.font='bold 64px "Futura","Century Gothic",sans-serif';g.fillText('A E R O D R O M O',w/2,h*.8);});
  xSignMesh(K,sg,14,3.5,0,11.3,B-.36,Math.PI);
  /* the long sides: buttresses at the ribs, a row of windows, the door pockets at the front with the doors stacked before them */
  [-1,1].forEach(s=>{K.box(o.wall,.3,WH,D,s*(W+.15),WH/2,ZM);for(let z=B+.25;z<=F-.2;z+=(D-.5)/8)K.box(o.trim,.5,WH+.3,.5,s*(W+.4),(WH+.3)/2,z);
    for(let z=-14.3;z<=6;z+=4.05){K.box(XM.glow,.05,1.5,2.6,s*(W+.31),4.5,z);K.box(o.trim,.08,.12,2.8,s*(W+.33),5.3,z);K.box(o.trim,.1,.08,2.8,s*(W+.34),3.72,z);}
    K.box(o.wall,5.6,8.2,5.4,s*(W+3.1),4.1,F-2.5);K.box(o.trim,6,.4,5.8,s*(W+3.1),8.4,F-2.5);for(let i=0;i<3;i++)K.box(o.door,4.6,7.7,.14,s*(W+2.9+i*.1),3.85,F+.55+i*.24);
    if(o.band)for(let z=B;z<F;z+=1)K.box(((z-B)|0)%2?XM.black:XM.white,.04,.9,1,s*(W+.32),WH-.6,z+.5);});
  /* the tower on the west and the link to it; a workshop lean-to on the east with a roller door */
  hgTower(K,m=>K.grp.add(m),-31,0,o.wall,o.trim,XM.glow);K.box(o.wall,5.4,4.2,8,-25,2.1,0);K.box(o.trim,5.8,.3,8.4,-25,4.35,0);K.box(XM.glow,.05,1.4,5,-27.72,2.4,0);
  K.box(o.wall,8,4.6,18,W+4.3,2.3,-8.5);K.box(o.trim,8.6,.3,18.6,W+4.3,4.75,-8.5);K.box(XM.glow,.05,1.4,12,W+8.32,2.6,-9.5);K.box(XM.T('shutter'),4,3.4,.06,W+4.3,1.7,.53);
  /* the field, the drive in from the lane, poplars and trees round it */
  K.ground(XM.T('asphalt'),8,90,0,y,B-45);K.ground(XM.T('gravel'),30,16,0,y+.005,B-9);
  K.trees('cypress',Array.from({length:40},(_,i)=>[-280+i*14,150+(i%3)*2,-.12,1.4+(i%4)*.15]).concat(Array.from({length:14},(_,i)=>[-12+(i%2)*24,-30-i*6,-.02,1.2])),4441);
  const R=scRnd(4443);K.trees('round',Array.from({length:60},()=>[-260+R()*520,-60-R()*240,-.02,1+R()*.5]).filter(([x])=>Math.abs(x)>14),4447);}
/* corrugated sheet: light ribs every fifteen centimetres, tinted */
function hgCorr(XM,col,met){const t=dCanvas('hgCorr',64,64,(g,w,h)=>{for(let y=0;y<h;y++){const v=.74+.26*Math.sin(y/h*Math.PI*16);g.fillStyle=`rgb(${v*255|0},${v*255|0},${v*255|0})`;g.fillRect(0,y,w,1);}}),m=XM.M({map:t,color:col,roughness:.42,metalness:met||.2});m.userData.t=[1.2,1.2];return m;}
const extHgHeritage=(K,XM)=>hgExt(K,XM,{roof:hgCorr(XM,0xd4d8dc,.35),wall:XM.M({color:0xe6dcc6,roughness:.85}),trim:XM.M({color:0x2f4a3c,roughness:.5,metalness:.3}),
  door:hgCorr(XM,0x4a6a5a),accent:XM.bronze,sign:'#2f4a3c'});
const extHgBlack=(K,XM)=>hgExt(K,XM,{roof:XM.T('seam',{color:0x1c1d20,metalness:.5,roughness:.4}),wall:XM.M({color:0x1e1f22,roughness:.5,metalness:.3}),trim:XM.bronze,
  door:XM.T('ribbed',{color:0x242528,metalness:.5}),accent:XM.bronze,sign:'#c9a26a'});
const extHgRace=(K,XM)=>hgExt(K,XM,{roof:hgCorr(XM,0xb02a22,.2),wall:XM.M({color:0xf2f0ea,roughness:.6}),trim:XM.M({color:0x1e2a4a,roughness:.5,metalness:.3}),
  door:hgCorr(XM,0xf2f0ea,.1),accent:XM.M({color:0xb02a22,roughness:.5}),sign:'#b02a22',band:true});
GARAGE_EXTERIOR.neonarcade=extHgHeritage;
extRegister('neonarcade',[{id:'heritage',name:'Heritage Aerodrome',price:0,keep:true,blurb:'Silver corrugated aluminium over cream render and racing-green steel, a deco control tower with a glass cab, the name painted on the gable.'},
 {id:'black',name:'Black Hangar',price:1200000,blurb:'Black standing seam and black steel with bronze trim and lettering, the tower and the workshop in black to match.',build:extHgBlack},
 {id:'airrace',name:'Air Race',price:1600000,blurb:'A red vault over white walls and navy steel, a black-and-white chequer band down both sides like a racing aircraft.',build:extHgRace}]);
/* ---- on the list, its rooms and bounds ---- */
{const g=GARAGES.find(x=>x.id==='neonarcade');gNameGetter(g,"Aviator's Hangar");Object.assign(g,{theme:'tuscany',
  cam:{frame:true,cx:0,cz:0,r:12,minR:5,h:3.6,nearH:1.8,ly:1,near:.6,fov:62,yaw0:2.6,sway:.4,arc:1.1,box:[-20,20,-9,11],win:{p:[0,1.7,10.8],yaw:0,pitch:.04,fov:66},
    tour:[{name:'The hall',p:[-19,2,10],yaw:2.38,pitch:.14,fov:68},{name:'Loft',p:[-20,5.6,-10.8],yaw:1.72,pitch:-.08,fov:66},{name:'Workshop',p:[10,1.8,-9],yaw:2.58,pitch:-.08,fov:64},{name:'Apron',p:[34,1.8,40],yaw:-2.44,pitch:.06,fov:64}]},
  blurb:"A 1930s aircraft hangar on a grass aerodrome, made a home: a hall forty-four metres across under a riveted steel vault fourteen metres high, a silver racer hung from the ribs, glass in the arch where the doors slide back; a loft up a steel stair for the bedroom, a study and a bath; the kitchen, a TV lounge and a workshop with two rigs beneath; two cars in the hall and two on the apron by the jet, the runway and the tower beyond. Comes furnished in Aviator."});}
DISPLAY_SETS.neonarcade={key:'display_hangar',sub:"Choose the two cars on pads in the hall and the two out on the apron. The car you're driving keeps the turntable.",
  spots:[['h1','Hall · west'],['h2','Hall · east'],['a1','Apron · by the jet'],['a2','Apron · east']]};
Object.assign(ROOMS,{neonarcade:[44,30,14]});ROOM_CZ.neonarcade=-3;FREE_BOX.neonarcade=[-21.7,21.7,-17.7,30,13.6];
WX_ROOMS.neonarcade={dry:[[-22.4,22.4,-18.4,12.4,15]],low:-1,near:40};BATH_AT.neonarcade={x:17.5,y:HG.MY,z:-16.4,style:'dark'};
EXT_CAM.neonarcade={c:[0,5,-2],r:92,p:.17,yaw:.6};FR_GHOME.neonarcade='meadow';
/* ---- inside: Aviator, and a plan of the hall, the rooms under the loft and the loft ---- */
INT_STYLES.aviator={name:'Aviator',blurb:'Racing-green Chesterfield and cognac leather on Persian rugs, a steel bed in the loft, sputnik lights under the vault, a V12 on a stand, blueprints and race posters, a pool table and a jukebox.',
  fin:{wall:'orig',floor:'orig',ceil:'orig',light:'orig'},
  lounge:{rug:'rugpersian',sofa:'sofa',table:'coffeetable',chair:'armchair',lamp:'lamptripod',plant:'plant'},ceil:{L:'pendantring',D:'chandsputnik',B:'pendantglobes',H:'chandsputnik',K:'pendantlinear'},
  dine:'dining',kT:'charcoal',bed:{b:'bedsteel',lamp:'lamptripod',rug:'rugpersian',extra:[['armoire',3.2,-.9,0]]},side:[],
  spa:[['clawtub',0,0,0],['troughsink',2.5,-1.1,0],['towelladder',-1.8,-1.5,0],['plant',-2.6,-.4,0]],
  library:[['bookcase',-2,0,0],['bookcase',0,0,0],['bookcase',2,0,0],['armchair',-1.1,2.4,[0,.6]],['armchair',1.1,2.4,[0,.6]],['lamptripod',2.5,2.4,0],['rugpersian',0,2.6,0]],
  wine:[['winecab',-.8,0,0],['winecab',.8,0,0],['barcart',2.2,.4,0]],
  acc:['engine','sc_cube','sc_horse','bull'],gal:'jukebox',plant:'plant',pair:'engine',tv:'tvstand',tvw:'tv85',
  game:[['pooltable',0,1.2,0],['jukebox',-2.6,-.1,0],['barcart',2.6,-.1,0]],
  art:{big:['p_blueprint','track'],med:['p_vintage','print','p_blueprint','noir']}};
INT_PLANS.neonarcade={tier:2,clear:[0,0,4.4],styles:['aviator','industrial','racer','club','gallery'],zones:[
  /* the hall: a salon and a table to the glass, a console and the V12 on the side walls, pictures, lights under the vault */
  {t:'lounge',x:-14,z:6.4,ch:hgV(14)},{t:'dine',x:14,z:6.4,ch:hgV(14)},{t:'console',x:-21.6,z:1.6,f:IP/2},{t:'acc',x:21.3,z:1.6,k:'pair'},
  {t:'art',x:-21.87,z:6,f:IP/2,y:3.2,size:'big'},{t:'art',x:21.87,z:6,f:-IP/2,y:3.2,size:'big',n:1},{t:'acc',x:-7.5,z:10.8},{t:'acc',x:7.5,z:10.8,up:-1},
  {t:'plant',x:-21,z:11.2},{t:'plant',x:21,z:11.2},{t:'ceil',x:-11,z:-1,ch:hgV(11),kind:'H'},{t:'ceil',x:11,z:-1,ch:hgV(11),kind:'H'},
  /* under the loft: the kitchen and its island, a TV lounge, the workshop and the rigs */
  {t:'kitchen',x:-15,z:-17.87,ch:HG.MY-.31},{t:'bar',x:-15,z:-13.8,ch:HG.MY-.31},{t:'media',x:0,z:-17.75,ch:HG.MY-.31},{t:'garagekit',x:14.5,z:-17.6},{t:'sim',x:13.5,z:-13.2},
  /* the loft: the bedroom and a dressing wall, a study, a library corner, chairs over the hall */
  {t:'bed',x:-15,z:-15.2,y:HG.MY,ch:hgV(15)},{t:'dress',x:-21.55,z:-13.4,y:HG.MY,f:IP/2},{t:'office',x:-3,z:-17.62,y:HG.MY},{t:'art',x:-3,z:-17.99,y:HG.MY+3.1,n:2},{t:'library',x:7,z:-17.75,y:HG.MY},
  {t:'nook',x:-6.5,z:-11.4,y:HG.MY},{t:'nook',x:11,z:-11.4,y:HG.MY},
  /* the apron: loungers in front of the glass */
  {t:'patio',x:-12,z:15.4}]};
EST_SIG.neonarcade='aviator';
