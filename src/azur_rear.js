/* =====================================================================
   MAISON AZUR, the back: an entry court between two single-storey
   pavilions. West, a pool hall under a skylight, off the spa; east, a gym
   off the bar and a guest suite behind it. Two reflecting pools with olives
   on islands either side of the drive, a wall with the gate. On the roofs:
   two skylights down the great room, a terrace with a hot tub and a glass
   sky lounge on the back block, a sedum roof over the pool hall, a helipad
   on the gym, solar panels on the garage.
   ===================================================================== */
/* gym pieces, in Wellness: each faces +z */
let GYM_M=null;
const gymM=()=>GYM_M||(GYM_M={belt:new THREE.MeshStandardMaterial({color:0x141416,roughness:.95}),frame:new THREE.MeshStandardMaterial({color:0x2a2c30,roughness:.35,metalness:.6}),
  pad:new THREE.MeshStandardMaterial({color:0x1a1a1c,roughness:.6}),iron:new THREE.MeshStandardMaterial({color:0x1e1f22,roughness:.4,metalness:.7}),
  red:new THREE.MeshStandardMaterial({color:0x8a1a1a,roughness:.55}),screen:new THREE.MeshBasicMaterial({color:0x3aa8ff})});
DECOR.push(
 {id:'treadmill',cat:'Wellness',name:'Treadmill',price:12000,rr:1.1,blurb:'A commercial treadmill: a long cushioned deck, handrails and a console showing a coastal run.',make(g,M){const X=gymM();
   dk(g,DB(.84,.18,2.1),X.frame,0,.09,0);dk(g,DB(.62,.02,1.9),X.belt,0,.19,-.02);[-1,1].forEach(s=>{dk(g,DB(.06,1.2,.08),X.frame,s*.38,.78,.86,.18);dk(g,DB(.04,.04,.6),M.chrome,s*.38,1.1,.55);});
   dk(g,DB(.78,.38,.14),X.frame,0,1.38,.98,.45);dk(g,new THREE.PlaneGeometry(.5,.24),X.screen,0,1.4,.9,.45,Math.PI);}},
 {id:'weightrack',cat:'Wellness',name:'Dumbbell rack',price:8000,rr:.9,blurb:'Two tiers of chrome dumbbells from five kilos to fifty on a black steel rack.',make(g,M){const X=gymM();
   [-.75,.75].forEach(x=>[-.18,.18].forEach(z=>dk(g,DB(.05,.85,.05),X.frame,x,.42,z)));[.42,.82].forEach((y,t)=>{dk(g,DB(1.6,.04,.5),X.frame,0,y,0);
     for(let i=0;i<5;i++){const x=-.6+i*.3,r=.05+i*.012+t*.03;[-.1,.1].forEach(dz=>{dk(g,DC(.015,.015,.2,8),M.chrome,x,y+r+.02,dz,0,0,Math.PI/2);[-.11,.11].forEach(e=>dk(g,DC(r,r,.06,12),X.iron,x+e,y+r+.02,dz,0,0,Math.PI/2));});}});}},
 {id:'weightbench',cat:'Wellness',name:'Bench and barbell',price:4500,rr:1,blurb:'A padded bench under a rack, the bar loaded with iron plates.',make(g,M){const X=gymM();
   dk(g,DB(.32,.08,1.2),X.pad,0,.46,.1);dk(g,DB(.08,.42,.08),X.frame,0,.21,.55);dk(g,DB(.08,.42,.08),X.frame,0,.21,-.35);dk(g,DB(.5,.05,.08),X.frame,0,.03,.55);dk(g,DB(.5,.05,.08),X.frame,0,.03,-.35);
   [-1,1].forEach(s=>dk(g,DB(.07,1.25,.07),X.frame,s*.55,.62,-.5));dk(g,DC(.016,.016,1.9,8),M.chrome,0,1.12,-.5,0,0,Math.PI/2);[-1,1].forEach(s=>{dk(g,DC(.23,.23,.05,20),X.iron,s*.72,1.12,-.5,0,0,Math.PI/2);dk(g,DC(.17,.17,.05,20),X.iron,s*.79,1.12,-.5,0,0,Math.PI/2);});}},
 {id:'boxingbag',cat:'Wellness',name:'Boxing bag',price:3500,rr:.7,blurb:'A red leather heavy bag on a steel stand, gloves hung on the post.',make(g,M){const X=gymM();
   dk(g,DC(.42,.46,.1,20),X.frame,-.45,.05,0);dk(g,DC(.04,.04,2.3,10),X.frame,-.45,1.2,0);dk(g,DB(.6,.05,.05),X.frame,-.18,2.32,0);dk(g,DC(.008,.008,.35,6),M.chrome,.1,2.12,0);
   dk(g,DC(.19,.19,1.05,18),X.red,.1,1.4,0);dk(g,DC(.2,.2,.04,18),M.black,.1,1.94,0);dk(g,DC(.2,.2,.04,18),M.black,.1,.87,0);[-.06,.06].forEach(z=>dk(g,DS(.07,10),X.red,-.4,1.5,z+.06).scale.set(1,1.3,.9));}});
DECOR.forEach(d=>DECOR_BY[d.id]=d);
Object.assign(IK,{
 /* treadmills, a rack and a bench, a bag in the corner */
 gym:S=>[['treadmill',-4.6,.35,0],['treadmill',-3.2,.35,0],['weightrack',-.6,0,0],['weightbench',1.6,.7,0],['boxingbag',4.6,.9,0]],
 /* a sauna in the corner, a rain shower and a plant beside it */
 sauna:S=>[['sauna',0,-.1,0],['rainshower',2.4,-.5,0],[S.plant||'plant',-2.1,-.3,0]]});
/* the pool in the pool hall, and the skylight over it */
const AZ_POOL={x0:-45,x1:-29,z0:-39.5,z1:-35},AZ_N=-46,AZ_SKY={x0:-45,x1:-29,z0:-38.5,z1:-36};
/* rectangles covering x0..x1, z0..z1 round a hole */
const azRing=(x0,x1,z0,z1,h)=>[[x0,x1,z0,h.z0],[x0,x1,h.z1,z1],[x0,h.x0,h.z0,h.z1],[h.x1,x1,h.z0,h.z1]];
/* trees for inside: a kind from the exterior's set, instanced */
function azTreesI(kind,list){const T=xTrees()[kind],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3(),R=scRnd(list.length*17+3);
  const M2=list.map(([x,z,y,sc])=>{e.set(0,R()*6.28,0);q.setFromEuler(e);s.setScalar(sc||1);p.set(x,y||0,z);return m.compose(p,q,s).clone();});
  [[T.t,T.tc],[T.c,T.cc]].forEach(([geo,col])=>{if(!geo)return;const I=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.92}),list.length);M2.forEach((mm,i)=>I.setMatrixAt(i,mm));world.add(I);});}
/* the great room's ceiling with two long skylights down the middle; the chandelier hangs from the beam between them */
function azGreatCeil(K,cD,ceil){const {PB,F}=AZ,SX=1.4,zt=F+(18-F)*(1-SX/20),S=[[-8.5,0],[4,10.5]];
  ceil(azPoly([[-20,PB],[-SX,PB],[-SX,zt],[-20,F]],(x,z)=>azP(z),cD,true));ceil(azPoly([[SX,PB],[20,PB],[20,F],[SX,zt]],(x,z)=>azP(z),cD,true));
  ceil(azPoly([[-SX,PB],[SX,PB],[SX,S[0][0]],[-SX,S[0][0]]],(x,z)=>azP(z),cD,true));ceil(azPoly([[-SX,S[0][1]],[SX,S[0][1]],[SX,S[1][0]],[-SX,S[1][0]]],(x,z)=>azP(z),cD,true));
  ceil(azPoly([[-SX,S[1][1]],[SX,S[1][1]],[SX,zt],[0,18],[-SX,zt]],(x,z)=>azP(z),cD,true));
  S.forEach(([a,b])=>{const up=.7;[-1,1].forEach(s=>azQuad([s*SX,azP(a),a],[s*SX,azP(b),b],[s*SX,azP(b)+up,b],[s*SX,azP(a)+up,a],cD));
    [a,b].forEach(z=>azQuad([-SX,azP(z),z],[SX,azP(z),z],[SX,azP(z)+up,z],[-SX,azP(z)+up,z],cD));
    for(let z=a;z<=b+.01;z+=(b-a)/4)K.box(K.frame,SX*2,.08,.1,0,azP(z)+up,z);});}
/* inside: the pavilions, the court seen through their glass, the back of the house and the canopy */
function azRearIn(K,stone,slab,epoxy,oak){const B=AZ.B,N=AZ_N,P=AZ_POOL,H=6,conc=K.M({color:0xb6b1a7,roughness:.9}),dark=K.M({color:0x2a2c30,roughness:.6,metalness:.3}),
    water=K.M({color:0x1c3440,roughness:.03,metalness:.85}),fl=([x0,x1,z0,z1],m)=>K.floor(x1-x0,z1-z0,(x0+x1)/2,(z0+z1)/2,m);
  /* the pool hall: stone round a sixteen-metre pool, lane ropes, a stone wall west, glass north and to the court, the skylight over the water */
  azRing(-50,-24,N,B,P).forEach(r=>fl(r,stone));
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(P.x1-P.x0,P.z1-P.z0),new THREE.MeshStandardMaterial({color:0x0a5a6a,emissive:0x0aa0b8,emissiveIntensity:.5,roughness:.05,metalness:.3}));
  pool.rotation.x=-Math.PI/2;pool.position.set((P.x0+P.x1)/2,-.04,(P.z0+P.z1)/2);world.add(pool);
  K.box(slab,P.x1-P.x0+.3,.04,.15,(P.x0+P.x1)/2,.02,P.z0-.08);K.box(slab,P.x1-P.x0+.3,.04,.15,(P.x0+P.x1)/2,.02,P.z1+.08);[P.x0-.08,P.x1+.08].forEach(x=>K.box(slab,.15,.04,P.z1-P.z0,x,.02,(P.z0+P.z1)/2));
  [-38,-36.5].forEach((z,i)=>K.box(K.M({color:i?0xf2f2f2:0x1e5aa8,roughness:.5}),P.x1-P.x0,.06,.07,(P.x0+P.x1)/2,-.01,z));
  K.wall(22,H,-50,-35,Math.PI/2,K.white);K.wall(12,H,-44,N,0,K.white);K.glassWall(-38,-24,N,H,3.5);K.glassWallX(N,B,-24,H,3.67);
  azRing(-50,-24,N,B,AZ_SKY).forEach(([x0,x1,z0,z1])=>K.ceilP(x1-x0,z1-z0,(x0+x1)/2,H,(z0+z1)/2,K.ceil));
  {const s=AZ_SKY,w=s.x1-s.x0,d=s.z1-s.z0,cx=(s.x0+s.x1)/2,cz=(s.z0+s.z1)/2;K.box(K.ceil,w,.6,.04,cx,H+.3,s.z0);K.box(K.ceil,w,.6,.04,cx,H+.3,s.z1);K.box(K.ceil,.04,.6,d,s.x0,H+.3,cz);K.box(K.ceil,.04,.6,d,s.x1,H+.3,cz);
}
  /* the gym and the guest suite: a dark floor and oak, a wall between them with a door, glass to the court and, from the suite, to the garden */
  fl([24,38,N,B],epoxy);fl([38,50,N,B],oak(12,22));K.wall(22,H,50,-35,-Math.PI/2,K.white);K.wall(14,H,31,N,0,K.white);K.glassWall(38,50,N,H,3);K.glassWallX(N,B,24,H,3.67);
  tplBands(K,K.white,'x',38,N,B,[[0,2.6,[[-27.5,1.6]]],[2.6,H,null]]);K.door(38,-27.5,Math.PI/2,1.6,2.6);K.ceilP(26,22,37,H,-35,K.ceil);
  /* the court: paving, two reflecting pools with an olive on each island, the wall and the gate */
  K.box(stone,48,.04,22,0,-.22,-35);
  [-1,1].forEach(s=>{const cx=s*13.5;K.box(dark,15,.1,16,cx,-.17,-35);const w=new THREE.Mesh(new THREE.PlaneGeometry(14.2,15.2),water);w.rotation.x=-Math.PI/2;w.position.set(cx,-.11,-35);world.add(w);
    [-31,-39].forEach(z=>K.box(slab,2.4,.5,2.4,cx,.01,z));});
  azTreesI('olive',[[-13.5,-31,.26,1],[-13.5,-39,.26,1.1],[13.5,-31,.26,1.05],[13.5,-39,.26,.95]]);
  [-1,1].forEach(s=>K.box(conc,19,3.2,.4,s*14.5,1.36,N));
  gLight(-37,4.6,-33,0xfff0dc,.5,22);gLight(31,4.6,-35,0xfff0dc,.45,18);gLight(44,4.6,-35,0xfff0dc,.4,16);
  K.spots([-46,-37,-28],[-43,-31,-27],H-.02);K.spots([27,31,35],[-41,-29],H-.02);K.spots([41,47],[-42,-30],H-.02);}
/* a helicopter, its parts as geometry: body, cabin glass, skids and rotors */
function azHeli(K,XM,m,x,y,z,ry){const T=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),G=(g,mat)=>{g.applyMatrix4(T);K.geo(mat,g);},dk2=XM.black,gl=XM.M({color:0x1a2430,roughness:.05,metalness:.7});
  G(new THREE.SphereGeometry(1,20,14).scale(1.1,1.05,2.1).translate(0,1.55,.4),m);G(new THREE.SphereGeometry(1,16,12,0,Math.PI*2,0,1.3).scale(1.02,.95,1.5).rotateX(-.5).translate(0,1.7,1.25),gl);
  G(new THREE.CylinderGeometry(.18,.3,5.2,10).rotateX(Math.PI/2).translate(0,1.85,-3.6),m);G(new THREE.BoxGeometry(.1,1.3,.9).translate(0,2.4,-6.1),m);G(new THREE.BoxGeometry(1.6,.08,.5).translate(0,1.9,-5.6),m);
  [-1,1].forEach(s=>{G(new THREE.CylinderGeometry(.05,.05,3.6,8).rotateX(Math.PI/2).translate(s*1,.08,.2),dk2);[-.8,1.1].forEach(zz=>G(new THREE.CylinderGeometry(.04,.04,.9,6).rotateZ(s*.35).translate(s*.85,.5,zz),dk2));});
  G(new THREE.CylinderGeometry(.12,.12,.4,10).translate(0,2.75,.2),dk2);[0,1,2,3].forEach(k=>G(new THREE.BoxGeometry(.3,.04,5.4).translate(0,0,2.7).rotateY(k*Math.PI/2+.4).translate(0,2.96,.2),dk2));
  G(new THREE.BoxGeometry(.04,1.4,.14).translate(.14,2.4,-6.1),dk2);}
/* outside: the court and the pavilions, then what's on the roofs */
function azRearX(K,XM,o){const B=AZ.B-K.E,N=AZ_N,H=6,gl=XM.glow,fr=o.fascia,sky=XM.M({color:0x6a8090,roughness:.05,metalness:.6,transparent:true,opacity:.3,depthWrite:false});
  /* the pavilions: a solid end and part of the back solid (the glass is the inside's own); the roof slab out past the walls, a fascia round it */
  [-1,1].forEach(s=>{const xo=s*50,cx=s*37;K.box(o.wall,.3,H+.3,22.6,xo+s*.17,(H+.3)/2,(N+B)/2-.15);
    if(s<0)K.box(o.wall,12.3,H+.3,.3,-44.17,(H+.3)/2,N-.17);else K.box(o.wall,14,H+.3,.3,31,(H+.3)/2,N-.17);
    const pieces=s<0?azRing(-51,-23,N-1,B,AZ_SKY):[[23,51,N-1,B]];pieces.forEach(([x0,x1,z0,z1])=>K.box(o.roof,x1-x0,.5,z1-z0,(x0+x1)/2,H+.3,(z0+z1)/2));
    K.box(fr,28.2,.6,.12,cx,H+.3,N-1.06);K.box(fr,.12,.6,22.4,s*51.06,H+.3,(N-1+B)/2);K.box(fr,.12,.6,22.4,s*22.94,H+.3,(N-1+B)/2);});
  /* the pool hall's roof: sedum, the skylight over the water */
  azRing(-50.6,-23.4,N-.6,B-.2,AZ_SKY).forEach(([x0,x1,z0,z1])=>K.ground(XM.T('sedum'),x1-x0,z1-z0,(x0+x1)/2,H+.56,(z0+z1)/2));
  {const s=AZ_SKY;K.box(sky,s.x1-s.x0,.06,s.z1-s.z0,(s.x0+s.x1)/2,H+.6,(s.z0+s.z1)/2);for(let x=s.x0;x<=s.x1+.01;x+=2)K.box(fr,.1,.1,s.z1-s.z0+.1,x,H+.64,(s.z0+s.z1)/2);}
  /* the gym's roof: a helipad, its lights, a helicopter on it */
  {const cx=37,cz=-35.5,top=H+.56;K.ground(XM.M({color:0x3a3c40,roughness:.8}),26,21,cx,top,cz);K.disc(XM.M({color:0x26282c,roughness:.7}),8.4,cx,top+.01,cz,48);
    K.geo(XM.white,new THREE.RingGeometry(7.6,8,64).rotateX(-Math.PI/2).translate(cx,top+.02,cz));[-1.6,1.6].forEach(dx=>K.box(XM.white,.6,.02,4.4,cx+dx,top+.02,cz));K.box(XM.white,2.6,.02,.6,cx,top+.02,cz);
    for(let k=0;k<16;k++){const a=k*Math.PI/8;K.cyl(XM.lamp,.09,.09,.14,cx+Math.cos(a)*8.4,top+.07,cz+Math.sin(a)*8.4,8);}
    azHeli(K,XM,o.heli||XM.M({color:0x14161a,roughness:.25,metalness:.6}),cx+.4,top+.02,cz+.2,2.3);}
  /* the great room's roof: two long skylights down the middle */
  [[-8.5,0],[4,10.5]].forEach(([a,b])=>{azSlab(K,sky,-1.5,1.5,a,b,z=>azP(z)+.66,.06);[-1.55,1.55].forEach(x=>azSlab(K,fr,x-.06,x+.06,a,b,z=>azP(z)+.66,.14));
    for(let z=a;z<=b+.01;z+=(b-a)/4)K.box(fr,3.2,.12,.12,0,azP(z)+.74,z);});
  /* the back block's roof: a deck, a hot tub, loungers, a fire table, planters, a glass sky lounge, glass round the edge */
  {const t=10.16,deck=XM.T('cedar',{color:0x8a6a4a}),gr=XM.M({color:0x2a2c30,roughness:.5,metalness:.4}),white=XM.M({color:0xf2f0ea,roughness:.6}),
     rail=XM.M({color:0x9ab0c0,roughness:.05,metalness:.3,transparent:true,opacity:.28,depthWrite:false});
    K.box(deck,36,.08,11.2,1,t+.04,-17.8);K.box(o.wall,3.6,.8,3.6,13,t+.4,-20.6);K.box(XM.M({color:0x2a8aa0,emissive:0x0a7a90,emissiveIntensity:.5,roughness:.05}),3.2,.02,3.2,13,t+.81,-20.6);
    [-4,-1.6,.8,3.2].forEach(x=>{K.box(white,.7,.3,1.9,x,t+.25,-14);K.box(white,.7,.5,.5,x,t+.45,-14.9);});K.box(gr,3,.4,1,7,t+.28,-16.5);K.box(XM.M({color:0xff9a3a,emissive:0xff7a1a,emissiveIntensity:.8}),2.4,.04,.4,7,t+.5,-16.5);
    const pl=[[-1.5,-22.7],[4,-22.7],[17.4,-14],[17.4,-17],[-8.4,-12.4]];pl.forEach(([x,z])=>K.box(o.wall,1.6,.6,1.1,x,t+.3,z));K.trees('dune',pl.map(([x,z])=>[x,z,t+.6,.8]),881);
    K.box(gl,8,3,.06,-14,t+1.5,-11.5);K.box(gl,8,3,.06,-14,t+1.5,-22.8);[-18,-10].forEach(x=>K.box(gl,.06,3,11.3,x,t+1.5,-17.15));K.box(o.roof,9.4,.3,12.6,-14.2,t+3.15,-17.2);K.box(fr,9.6,.12,12.8,-14.2,t+3.36,-17.2);
    K.box(rail,40.4,1.05,.06,0,t+.6,-24.25);[-20.2,20.2].forEach(x=>K.box(rail,.06,1.05,14.4,x,t+.6,-17));K.box(fr,40.4,.05,.08,0,t+1.12,-24.25);[-20.2,20.2].forEach(x=>K.box(fr,.08,.05,14.4,x,t+1.12,-17));}
  /* the garage's roof: rows of solar panels down the slope */
  {const sm=XM.M({color:0x1a2a48,roughness:.18,metalness:.6}),yr=z=>7.05+(z+24)*1.8/39+.5;for(let z=-23;z<=9.1;z+=2.3){K.box(sm,28,.05,2,72,yr(z)+.06,z);K.box(XM.alu,28,.03,.05,72,yr(z)+.09,z+1);}}}
/* ---- the plan grows: zones for the new rooms, the court in the bounds, a stop on the tour ---- */
const AZ_REAR=[
  /* the pool hall: loungers along the water, massage chairs on the stone wall, the sauna in the corner, crystal over it all */
  {t:'patio',x:-37,z:-31.4,f:IP},{t:'well',x:-49.6,z:-30.5,f:IP/2},{t:'sauna',x:-44,z:-45},{t:'art',x:-49.86,z:-40.5,f:IP/2,y:3,size:'big',n:1},
  {t:'plant',x:-25,z:-45},{t:'plant',x:-49,z:-25},{t:'ceil',x:-37,z:-31,ch:6,kind:'H'},{t:'acc',x:-27,z:-42.5,up:-2},
  /* the gym */
  {t:'gym',x:31.5,z:-45.1},{t:'tvw',x:37.86,z:-35,f:-IP/2,h:2.2},{t:'plant',x:25,z:-45},{t:'ceil',x:31,z:-34,ch:6,kind:'H'},
  /* the guest suite: the bed on the end wall, a tub by the garden glass, a dressing wall, two chairs */
  {t:'bed',x:47.3,z:-35,f:-IP/2,ch:6},{t:'bathsuite',x:42,z:-44.9},{t:'dress',x:38.45,z:-40.5,f:IP/2},{t:'nook',x:44,z:-25.9,f:IP},{t:'art',x:49.86,z:-29,f:-IP/2,y:3.2,n:3}];
INT_PLANS.azur.zones.push(...AZ_REAR);
Object.assign(ROOMS,{azur:[180,80,16]});ROOM_CZ.azur=-6;Object.assign(FREE_BOX,{azur:[-51,89,-47,32,15.5]});
WX_ROOMS.azur.dry.push([-50.4,-23.6,-46.4,-24,7],[23.6,50.4,-46.4,-24,7]);EXT_CAM.azur={c:[18,6,-10],r:155,p:.17,yaw:.6};
{const g=GARAGES.find(x=>x.id==='azur');g.cam.tour.splice(3,0,{name:'Pool hall',p:[-26,2.2,-26],yaw:-2.2,pitch:-.1,fov:66},{name:'Gym',p:[25.5,2,-25.5],yaw:2.6,pitch:-.06,fov:66});
  g.blurb=g.blurb.replace('; an infinity pool',"; behind, a court between a pool hall and a gym with a guest suite, a helipad and a sky lounge on the roofs; an infinity pool");}
/* ---- the roofs made into places: a level deck on a plinth over each wing out to the sea edge. West, an infinity pool,
   loungers, two cabanas and a bar; east, a lawn, an open-air screen with day beds, a fire lounge under a slatted pergola.
   A lookout with a telescope over the great room's prow. A line of light along every roof edge. ---- */
function azRoofX(K,XM,o){const DY=13.05,T=DY+.25,fr=o.fascia,led=XM.lamp,deck=XM.T('cedar',{color:0x8a6a4a}),white=XM.M({color:0xf2f0ea,roughness:.6}),
    timber=XM.M({color:0x5a3e2a,roughness:.8}),dark=XM.dark,rail=XM.M({color:0x9ab0c0,roughness:.05,metalness:.3,transparent:true,opacity:.28,depthWrite:false}),
    sheer=XM.M({color:0xffffff,roughness:.9,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}),
    rails=(x0,x1,z0,z1,y)=>{const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;[z0,z1].forEach(z=>{K.box(rail,w,1.05,.05,cx,y+.53,z);K.box(fr,w,.05,.08,cx,y+1.08,z);});[x0,x1].forEach(x=>{K.box(rail,.05,1.05,d,x,y+.53,cz);K.box(fr,.08,.05,d,x,y+1.08,cz);});},
    lounger=(x,z,ry)=>{K.box(white,.7,.3,1.9,x,T+.15,z,ry);K.box(white,.7,.5,.4,x-Math.sin(ry||0)*.75,T+.45,z-Math.cos(ry||0)*.75,ry);},
    planter=(x,z,kind,s)=>{K.box(o.wall,1.8,.7,1.8,x,T+.35,z);K.trees(kind,[[x,z,T+.7,s||.9]],Math.round(x*7+z*13)&1023);};
  [-1,1].forEach(s=>{const x0=s<0?-50.6:21.6,x1=s<0?-21.6:50.6,z0=-21,z1=15,cx=(x0+x1)/2,cz=(z0+z1)/2;
    azHexa(K,o.wall,(sx,sy,sz)=>{const x=sx<0?x0:x1,z=sz<0?z0:z1;return [x,sy<0?azW(z)+.45:DY,z];});K.box(fr,x1-x0+.3,.22,z1-z0+.3,cx,DY+.11,cz);K.ground(deck,x1-x0,z1-z0,cx,T-.02,cz);
    K.box(led,x1-x0+.3,.05,.05,cx,DY+.02,z1+.17);[x0-.17,x1+.17].forEach(x=>K.box(led,.05,.05,z1-z0+.3,x,DY+.02,cz));rails(x0+.1,x1-.1,z0+.1,z1-.1,T);
    /* a lift up from the court: a glass lobby at the back of each deck */
    K.box(XM.glow,4,2.8,3.4,s*45,T+1.4,-19);K.box(fr,4.4,.25,3.8,s*45,T+2.92,-19);K.box(led,4.4,.04,.04,s*45,T+2.78,-17.12);
    /* the wing roofs' own front edges lit */
    K.box(led,31.6,.05,.05,s*35.8,azW(16)+.04,16.28);});
  /* west: the infinity pool along the front, loungers, two cabanas with sheer curtains, a bar, olives in planters */
  K.box(white,24.6,.55,4.6,-36,T+.27,12.4);K.ground(XM.M({color:0x0a5a6a,emissive:0x0aa0b8,emissiveIntensity:.55,roughness:.05,metalness:.3}),24,4,-36,T+.56,12.4);K.box(rail,24.6,.7,.05,-36,T+.9,14.72);
  [-46,-42.5,-39,-33,-29.5,-26].forEach(x=>lounger(x,7.8,Math.PI));
  [-46.5,-40].forEach(x=>{[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(([a,b])=>K.box(dark,.12,2.7,.12,x+a,T+1.35,-1+b));K.box(white,3.6,.18,3.6,x,T+2.79,-1);
    [-1.6,1.6].forEach(a=>K.box(sheer,.02,2.5,3.2,x+a,T+1.3,-1));K.box(white,2.4,.45,2.2,x,T+.23,-1);K.box(XM.M({color:0xc8a060,roughness:.8}),2.2,.12,2,x,T+.5,-1);});
  K.box(o.wall,6,1.1,.8,-30,T+.55,-13.5);K.box(dark,6.2,.06,1,-30,T+1.13,-13.5);K.box(o.wall,6,2.2,.5,-30,T+1.1,-16.2);for(let x=-32.4;x<=-27.5;x+=1.2)K.cyl(dark,.22,.18,.75,x,T+.38,-12.5,12);
  [[-49,-18],[-23.5,-18],[-23.5,3],[-49,3]].forEach(([x,z])=>planter(x,z,'olive'));
  /* east: a lawn, the open-air screen at the back, day beds facing it, a fire lounge under a slatted pergola at the front */
  K.ground(XM.T('grass'),24,14,36,T+.01,-9);K.box(dark,10.4,6,.3,36,T+3,-19.6);K.box(XM.M({color:0x1a2a3a,emissive:0x4a90c8,emissiveIntensity:.55,roughness:.4}),9.6,5.2,.04,36,T+3.1,-19.43);
  [30,34,38,42].forEach(x=>{K.box(white,2,.4,2.2,x,T+.2,-6.5);K.box(white,2,.45,.35,x,T+.55,-5.5);});
  for(let x=26;x<=46.01;x+=.5)K.box(timber,.08,.2,8.4,x,T+3,8.6);[[26,4.6],[46,4.6],[26,12.6],[46,12.6]].forEach(([x,z])=>K.box(timber,.25,3,.25,x,T+1.5,z));K.box(timber,20.4,.3,.3,36,T+2.85,4.6);K.box(timber,20.4,.3,.3,36,T+2.85,12.6);
  K.cyl(o.wall,1.1,1.2,.5,36,T+.25,8.6,24);K.cyl(XM.M({color:0xff9a3a,emissive:0xff7a1a,emissiveIntensity:.9}),.9,.9,.04,36,T+.51,8.6,24);
  [[36,5.8,0],[36,11.4,Math.PI],[32.6,8.6,Math.PI/2],[39.4,8.6,-Math.PI/2]].forEach(([x,z,ry])=>{K.box(white,3.4,.45,1,x,T+.23,z,ry);K.box(white,3.4,.5,.3,x-Math.sin(ry)*.45,T+.6,z-Math.cos(ry)*.45,ry);});
  [[24,-18],[48,-18],[24,2],[48,2]].forEach(([x,z])=>planter(x,z,'round',.6));
  /* the lookout over the prow: a deck on a plinth, glass all round, a telescope and two chairs facing the sea */
  {const ly=17.05,y2=ly+.2;azHexa(K,o.wall,(sx,sy,sz)=>{const x=sx*5,z=sz<0?12.4:19.4;return [x,sy<0?azP(z)+.6:ly,z];});K.box(fr,10.3,.2,7.3,0,ly+.1,15.9);K.ground(deck,10,7,0,y2,15.9);rails(-4.9,4.9,12.5,19.3,y2);
    K.box(led,10.3,.05,.05,0,ly+.02,19.57);K.cyl(dark,.05,.07,1.3,0,y2+.65,18,8);K.geo(XM.bronze,new THREE.CylinderGeometry(.09,.13,1.3,12).rotateX(-1.2).translate(0,y2+1.45,18.2));
    [-1.6,1.6].forEach(x=>{K.box(white,.8,.45,.8,x,y2+.23,16.4);K.box(white,.8,.6,.2,x,y2+.75,16.05);});}
  /* the great room's roof plate lit along both edges of the prow */
  [-21.5,21.5].forEach(xa=>{const n=12;for(let i=0;i<n;i++){const z=AZ.F+(21-AZ.F)*(i+.5)/n,x=xa*(1-(i+.5)/n);K.box(led,Math.hypot(xa,21-AZ.F)/n+.05,.05,.05,x,azP(z)+.04,z,Math.atan2(AZ.F-21,-xa));}});}
