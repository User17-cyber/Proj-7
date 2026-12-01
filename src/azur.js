/* =====================================================================
   MAISON AZUR, built for its cliff: a hyper-modern estate on a headland
   over the Pacific. A great room under a roof that tilts up toward the
   sea, its glass folded into a prow; a glass gallery and a floating
   stair; two wings of two floors with cantilevered balconies; rooms
   behind for a library, a salon, a spa, a cellar, a cinema, games, a
   bar, five bedrooms; a glass-walled garage of six turntables down a
   glass bridge, two more cars on the terrace and one in the entry
   court. The terrace and its infinity pool run out past the cliff edge.
   ===================================================================== */
/* the plan: x across, +z toward the sea. Wings x ±(20..50), the great room x ±20, the back block behind it, the garage x 56..88 */
const AZ={B:-24,PB:-10,F:12,UY:6.31,CL:24,DK:31};
const azW=z=>9.6+(z+24)*2.4/36,azP=z=>11+(z+10)*5/28;   // the wing ceilings and the great room's ceiling, both rising toward the sea
/* a mesh from a list of [x,z] corners at heights yf(x,z), facing up (or down) */
function azPoly(pts,yf,mat,down){const v=pts.map(([x,z])=>new THREE.Vector2(x,z)),tri=THREE.ShapeUtils.triangulateShape(v,[]),pos=[],uv=[],idx=[];
  pts.forEach(([x,z])=>{pos.push(x,yf(x,z),z);uv.push(x/4,z/4);});
  tri.forEach(([a,b,c])=>{const A=new THREE.Vector3(...pos.slice(a*3,a*3+3)),B=new THREE.Vector3(...pos.slice(b*3,b*3+3)),C=new THREE.Vector3(...pos.slice(c*3,c*3+3)),n=B.sub(A).cross(C.sub(A));(n.y>0)!==!!down?idx.push(a,b,c):idx.push(a,c,b);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;world.add(m);return m;}
/* a quad a b c d */
function azQuad(a,b,c,d,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([a[0]/4+a[2]/4,a[1]/4,b[0]/4+b[2]/4,b[1]/4,c[0]/4+c[2]/4,c[1]/4,a[0]/4+a[2]/4,a[1]/4,c[0]/4+c[2]/4,c[1]/4,d[0]/4+d[2]/4,d[1]/4],2));g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;world.add(m);return m;}
/* a glass rail along x at z, or along z at x, standing on floor y */
function azRail(K,x0,x1,z,y){const r=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,1.05),glassMat(.12));r.material.side=THREE.DoubleSide;r.position.set((x0+x1)/2,y+.53,z);world.add(r);K.box(K.frame,x1-x0,.04,.06,(x0+x1)/2,y+1.07,z);}
function azRailZ(K,z0,z1,x,y){const r=new THREE.Mesh(new THREE.PlaneGeometry(z1-z0,1.05),glassMat(.12));r.material.side=THREE.DoubleSide;r.rotation.y=Math.PI/2;r.position.set(x,y+.53,(z0+z1)/2);world.add(r);K.box(K.frame,.06,.04,z1-z0,x,y+1.07,(z0+z1)/2);}
/* a car turntable away from the middle of the room: a dark disc, a ring of light */
function azPad(K,x,y,z,r){gCyl(r,r+.08,.14,K.M({color:0x16171a,roughness:.25,metalness:.5}),x,y+.07,z,64);const t=new THREE.Mesh(new THREE.TorusGeometry(r+.02,.03,8,96),basicEm(0xfff1dc));t.rotation.x=-Math.PI/2;t.position.set(x,y+.145,z);world.add(t);}
const AZ_PADS=[[62,0,-14,.4],[72,0,-14,.2],[82,0,-14,-.2],[62,0,2,.6],[72,0,2,.3],[82,0,2,0],[-40,0,20.5,-.7],[40,0,20.5,.7],[0,-.24,-34,Math.PI]];
/* the Pacific below the cliff: the headland's face, rocks and surf at its foot, sea stacks, the coast going away north and south, the sun going down over the water */
function azPacific(K,z0){const GL=-46,R=scRnd(907),mg=scMerge(),rock=scM({color:0x5e564c,roughness:1,flatShading:true}),rockL=scM({color:0x7a6e60,roughness:1,flatShading:true});
  tplBluff(K,-700,700,-600,z0,0x7e7c50);
  /* the cliff itself: a faceted face of sandstone from the edge down to the water */
  {const g=new THREE.PlaneGeometry(1400,-GL,140,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const top=p.getY(i)>=-GL/2-.01;p.setY(i,p.getY(i)+GL/2-.24);p.setZ(i,top?0:1.5+R()*4.5+(p.getY(i)<GL+6?R()*4:0));}
    g.computeVertexNormals();const c=new THREE.Mesh(g,scM({color:0x9a8670,roughness:1,flatShading:true}));c.position.z=z0;world.add(c);}
  for(let i=0;i<110;i++){const x=-680+R()*1360,y=GL+R()*30,s=3+R()*6,g=new THREE.IcosahedronGeometry(1,0);g.scale(s*(1+R()),s*(.8+R()*.8),s*.9);g.translate(x,y,z0+.5+R()*3.5);mg.add(R()<.5?rock:rockL,g);}
  for(let i=0;i<46;i++){const x=-680+R()*1360,s=2+R()*5,g=new THREE.IcosahedronGeometry(1,0);g.scale(s*1.6,s,s*1.3);g.translate(x,GL+s*.3,z0+4+R()*14);mg.add(rock,g);}
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(14000,9000),scM({color:0x17435e,roughness:.1,metalness:.4}));sea.rotation.x=-Math.PI/2;sea.position.set(0,GL,z0+4500);world.add(sea);
  const glit=canvasTex(64,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<900;i++){const y=Math.random()*h,a=.15+.85*(y/h);g.fillStyle=`rgba(255,${180+Math.random()*60|0},120,${a*Math.random()})`;g.fillRect(w/2+(Math.random()-.5)*w*(.2+.8*(1-y/h)),y,2+Math.random()*6,1);}},1,1);
  const gp=new THREE.Mesh(new THREE.PlaneGeometry(320,4200),scB({map:glit,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gp.rotation.x=-Math.PI/2;gp.position.set(0,GL+.1,z0+2200);world.add(gp);
  /* surf: bands of foam breaking along the foot of the cliff and round each stack */
  const foamT=canvasTex(512,64,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=`rgba(255,255,255,${.2+Math.random()*.6})`;g.fillRect(Math.random()*w,Math.random()*h,4+Math.random()*30,1+Math.random()*3);}},12,1);
  const foams=[];[[6,.9],[13,.55],[22,.3]].forEach(([d,o],k)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1400,6),scB({map:foamT,transparent:true,opacity:o,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.set(0,GL+.15+k*.02,z0+d);world.add(f);foams.push([f,o,k]);});
  [[-150,140,26,34],[90,210,18,28],[260,120,30,38],[-320,320,22,32],[420,380,34,40]].forEach(([x,z,r,h])=>{mg.add(rock,new THREE.ConeGeometry(r,h,7).translate(x,GL+h/2,z0+z));mg.add(rockL,new THREE.IcosahedronGeometry(r*.7,0).translate(x,GL+h*.85,z0+z));
    const ring=new THREE.Mesh(new THREE.RingGeometry(r*.9,r*1.5,24),scB({color:0xffffff,transparent:true,opacity:.45,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,GL+.12,z0+z);world.add(ring);foams.push([ring,.45,3]);});
  let t=0;addTick(dt=>{t+=dt;foams.forEach(([f,o,k])=>{f.material.opacity=o*(.65+.35*Math.sin(t*.7+k*1.3));});});
  scRange([[-900,z0+220,320,140],[-1500,z0+640,440,190],[-2300,z0+1150,540,230],[-3200,z0+1800,640,260],[900,z0+300,340,150],[1600,z0+820,460,200],[2400,z0+1400,580,250],[3300,z0+2100,680,280]],GL,0x5e6250,2);
  vHills(GL,z0,0x4a5a4a,[[-700,3400,520,120],[1100,3900,640,150]]);mg.done(true);}
Object.assign(GARAGE_BUILD,{
 azur(){const K=tplKit(),{B,PB,F,UY,CL,DK}=AZ,stone=worldMat({map:finTex('limestone'),color:0xe8e2d8,roughness:.3},1.2),slab=K.M({color:0xd8d6d2,roughness:.7}),
   wD=K.white.clone(),cD=K.ceil.clone(),gD=K.glass.clone(),oak=(w,d)=>K.oak(w,d),epoxy=K.M({color:0x1c1d21,roughness:.14,metalness:.3});wD.side=cD.side=gD.side=THREE.DoubleSide;
   const paint=m=>{m.userData.paint=true;return m;},ceil=m=>{m.userData.ceil=true;return m;};
   /* floors: one stone floor for the house, the great room's prow included; oak upstairs; the garage in dark epoxy */
   azPoly([[-50,B],[50,B],[50,F],[20,F],[0,18],[-20,F],[-50,F]],()=>.006,stone);
   const up=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;K.box(slab,w,.3,d,x,6.15,z);const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),oak(w,d));f.rotation.x=-Math.PI/2;f.position.set(x,UY,z);f.receiveShadow=true;world.add(f);K.ceilP(w,d,x,5.99,z,K.ceil);};
   up(-50,-20,B,F);up(20,50,B,F);up(-20,20,B,PB);up(-20,20,PB,-7);
   /* ceilings: the great room's tilts up from 11 m to 16 m at the prow; the wings' upper floors rise toward the sea; the back block upstairs is flat */
   azGreatCeil(K,cD,ceil);[[-50,-20],[20,50]].forEach(([a,b])=>ceil(azPoly([[a,B],[b,B],[b,F],[a,F]],(x,z)=>azW(z),cD,true)));K.ceilP(40,14,0,9.6,-17,K.ceil);
   /* the outer walls: the back, the solid ends of the wings, glass to the sea on the fronts and round the wing corners */
   tplBands(K,K.white,'z',B-.05,-50,50,[[0,2.6,[[-33,1.6],[36.6,1.6]]],[2.6,9.6,null]],.1);[-33,36.6].forEach(x=>K.door(x,B,0,1.6,2.6));
   [-1,1].forEach(s=>{tplBands(K,K.white,'x',s*50,B,-6,[[0,3,s>0?[[-15,4]]:null],[3,9.6,null]]);paint(azQuad([s*49.87,9.6,B],[s*49.87,9.6,-6],[s*49.87,azW(-6),-6],[s*49.87,azW(B),B],wD));
     K.glassWallX(-6,F,s*50,10.8,3);azQuad([s*50,10.8,-6],[s*50,10.8,F],[s*50,azW(F),F],[s*50,azW(-6),-6],gD);
     K.glassWall(s<0?-50:20,s<0?-20:50,F,azW(F),3);K.box(slab,30,.3,.3,s*35,6.15,F);});
   /* the prow: two great panes folding out to a point, mullions, a sill */
   [[-20,0],[0,20]].forEach(([xa,xb])=>{const za=xa?F:18,zb=xb?F:18;azQuad([xa,0,za],[xb,0,zb],[xb,azP(zb),zb],[xa,azP(za),za],gD);const L=Math.hypot(xb-xa,zb-za),ry=Math.atan2(xb-xa,zb-za)-Math.PI/2;
     for(let i=0;i<=6;i++){const x=xa+(xb-xa)*i/6,z=za+(zb-za)*i/6,h=azP(z);K.box(K.frame,.12,h,.18,x,h/2,z,ry);}K.box(K.frame,L,.12,.2,(xa+xb)/2,.06,(za+zb)/2,ry);});
   /* the great room's sides: openings to the wings below, a door from the gallery above, a tilted top; the wing face above them */
   [-1,1].forEach(s=>{tplBands(K,K.white,'x',s*20,PB,F,[[0,4,[[2,5]]],[4,6.3,null],[6.3,8.9,[[-8,2]]],[8.9,9,null]]);
     paint(azQuad([s*19.87,9,PB],[s*19.87,9,F],[s*19.87,azP(F),F],[s*19.87,azP(PB),PB],wD));paint(azQuad([s*20.13,9,PB],[s*20.13,9,F],[s*20.13,azW(F),F],[s*20.13,azW(PB),PB],wD));
     tplBands(K,K.white,'x',s*20,B,PB,[[0,9.6,null]]);paint(azQuad([s*20.13,9.6,B],[s*20.13,9.6,PB],[s*20.13,azW(PB),PB],[s*20.13,azW(B),B],wD));});
   /* the great room's back wall: doors into the library and the salon, and above them from the gallery into two bedrooms */
   tplBands(K,K.white,'z',PB,-20,20,[[0,2.8,[[-10,1.8],[10,1.8]]],[2.8,6.3,null],[6.3,8.9,[[-10,1.8],[10,1.8]]],[8.9,11,null]]);[-10,10].forEach(x=>K.door(x,PB,0,1.8,2.8));
   /* the wings' inner walls: a corridor wall on both floors, the back rooms split in two, the east front upstairs split for two guest suites */
   [[-1,[[-42.5,1.6],[-27.5,1.6]],[[-27.5,1.6]]],[1,[[27.5,1.6],[42.5,1.6]],[[22.5,1.6],[47.5,1.6]]]].forEach(([s,dg,du])=>{const a=s<0?-50:20,b=s<0?-20:50;
     tplBands(K,K.white,'z',-6,a,b,[[0,2.6,dg],[2.6,6,null],[6.3,8.9,du],[8.9,10.8,null]]);dg.forEach(([c])=>K.door(c,-6,0,1.6,2.6));
     tplBands(K,K.white,'x',s*35,B,-6,[[0,9.6,null]]);[-.13,.13].forEach(o=>paint(azQuad([s*35+o,9.6,B],[s*35+o,9.6,-6],[s*35+o,azW(-6),-6],[s*35+o,azW(B),B],wD)));});
   tplBands(K,K.white,'x',35,-6,F,[[6.3,10.8,null]]);[-.13,.13].forEach(o=>paint(azQuad([35+o,10.8,-6],[35+o,10.8,F],[35+o,azW(F),F],[35+o,azW(-6),-6],wD)));
   tplBands(K,K.white,'x',0,B,PB,[[0,9.6,null]]);
   /* the gallery's glass rail, and the floating stair up to it along the back of the great room */
   azRail(K,-20,2,-7,UY);azRail(K,4,20,-7,UY);K.box(slab,2,.3,1.8,3,6.15,-6.1);const lm=new THREE.Mesh(new THREE.PlaneGeometry(2,1.8),oak(2,1.8));lm.rotation.x=-Math.PI/2;lm.position.set(3,UY,-6.1);world.add(lm);
   for(let i=0;i<24;i++){const x=16-(i+.5)*.5,top=(i+1)*UY/24;K.box(K.deck,.5,.09,1.2,x,top-.045,-5.8);}K.box(K.frame,12.4,.25,.08,10,UY/2,-5.18,0);
   {const r=azQuad([16,1.05,-5.15],[4,UY+1.05,-5.15],[4,UY,-5.15],[16,0,-5.15],glassMat(.12));r.material.side=THREE.DoubleSide;}
   /* the glass bridge to the garage, and the garage: white walls, a dark floor, six turntables, glass to the sea, a line of light every four metres */
   {const f=new THREE.Mesh(new THREE.PlaneGeometry(6,4),epoxy);f.rotation.x=-Math.PI/2;f.position.set(53,.006,-15);world.add(f);K.ceilP(6,4,53,3.5,-15,K.ceil);[-17,-13].forEach(z=>{K.glassWall(50,56,z,3.5,3);});}
   {const f=new THREE.Mesh(new THREE.PlaneGeometry(32,36),epoxy);f.rotation.x=-Math.PI/2;f.position.set(72,.006,-6);f.receiveShadow=true;world.add(f);}K.ceilP(32,36,72,7,-6,K.ceil);
   tplBands(K,K.white,'x',56,B,F,[[0,3,[[-15,4]]],[3,7,null]]);K.wall(36,7,88,-6,-Math.PI/2,K.white);K.wall(32,7,72,B,0,K.white);K.glassWall(56,88,F,7,4);
   for(let z=-21;z<=9;z+=4)K.box(K.led,30,.02,.08,72,6.98,z);K.box(K.frame,7,4.6,.06,72,2.3,B+.04);
   /* the terrace: stone running out past the cliff edge, an infinity pool along it, glass rails; balconies off the upper floors */
   K.box(K.stone,104,.2,19,0,-.1,21.5);K.box(K.stone,34,.2,2,72,-.1,13);
   const pool=new THREE.Mesh(new THREE.PlaneGeometry(32,4),new THREE.MeshStandardMaterial({color:0x0a5a6a,emissive:0x0aa0b8,emissiveIntensity:.55,roughness:.05,metalness:.3}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.02,26);world.add(pool);
   K.box(K.frame,32.3,.06,.15,0,.04,23.95);K.box(K.frame,32.3,.06,.15,0,.04,28.05);azRail(K,-52,52,DK,0);[-52,52].forEach(x=>azRailZ(K,F,DK,x,0));
   [[-50,-22,20],[22,50,19]].forEach(([a,b,z1])=>{const w=b-a,d=z1-F,x=(a+b)/2,z=(F+z1)/2;K.box(slab,w,.3,d,x,6.15,z);const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),oak(w,d));f.rotation.x=-Math.PI/2;f.position.set(x,UY,z);f.receiveShadow=true;world.add(f);
     azRail(K,a,b,z1,UY);azRailZ(K,F,z1,a<0?a:b,UY);});
   /* the turntables: the car you drive in the great room, the others round the house */
   K.turntable(3.8);const others=displayCars();AZ_PADS.forEach(([x,y,z,ry],i)=>{azPad(K,x,y,z,2.9);const c=others[i];if(!c)return;
     const m=applyCosmetics(buildCar(c,PAINTS[carPaint(c)][1],false,!GFX[state.gfx].botModels),c);m.position.set(x,y+.15,z);m.rotation.y=ry;world.add(m);if(i<6){let a=ry;addTick(dt=>{a+=dt*.12;m.rotation.y=a;});}});
   K.spots([-12,-6,6,12],[-4,2,8],azP(2)-.02);K.spots([0],[2],azP(2)-.02);K.spots([-42.5,-27.5,27.5,42.5],[-15,3],5.98);K.spots([-10,10],[-17],5.98);K.spots([62,72,82],[-14,2],6.98);
   azRearIn(K,stone,slab,epoxy,oak);K.flush();azPacific(K,CL);
   gLight(0,10,4,0xfff0dc,.7,40);gLight(-35,4.6,3,0xfff0dc,.4,22);gLight(35,4.6,3,0xfff0dc,.4,22);gLight(0,4.6,-17,0xfff0dc,.4,26);gLight(-35,9,3,0xfff0dc,.35,22);gLight(35,9,3,0xfff0dc,.35,22);gLight(72,6,-6,0xf4f6ff,.6,30);
   sun.position.set(-30,40,90);sun.target.position.set(0,0,0);}});
{const g=GARAGES.find(x=>x.id==='azur');Object.assign(g,{theme:'riviera',cam:{frame:true,cx:0,cz:2,r:14,minR:5,h:4.5,nearH:2,ly:1.1,near:.6,fov:62,yaw0:2.75,sway:.4,arc:1.1,box:[-18,18,-4.6,15],win:{p:[0,1.7,15.5],yaw:0,pitch:.02,fov:66},
  tour:[{name:'Master suite',p:[-24,8.1,10],yaw:-2.2,pitch:-.12,fov:66},{name:'Garage',p:[85,2.2,10],yaw:-2.5,pitch:-.1,fov:66},{name:'Cinema',p:[35,2.2,9.5],yaw:Math.PI,pitch:-.05,fov:64},{name:'Library',p:[-3,2,-12],yaw:-2.4,pitch:-.08,fov:64},
    {name:'Gallery',p:[-17,8.2,-8.5],yaw:1.9,pitch:-.18,fov:66},{name:'Terrace',p:[0,1.8,29.5],yaw:Math.PI,pitch:.04,fov:66}]},
  blurb:'A hyper-modern estate on a headland over the Pacific: a great room under a roof that tilts up to sixteen metres, its glass folded into a prow; a floating stair to a glass gallery; two wings of two floors with cantilevered balconies; a library, salon, spa, cellar, cinema, games room, bar and five bedrooms; a glass-walled garage of six turntables, two more cars on the terrace and one in the court; an infinity pool out past the cliff edge. Comes furnished in Pacific Modern.'});}
DISPLAY_SETS.azur={key:'display_azur',sub:"Choose the six cars in the garage, the two on the terrace and the one in the entry court. The car you're driving keeps the turntable in the great room.",
  spots:[['g1','Garage · bay 1'],['g2','Garage · bay 2'],['g3','Garage · bay 3'],['g4','Garage · bay 4'],['g5','Garage · bay 5'],['g6','Garage · bay 6'],['t1','Terrace · west'],['t2','Terrace · east'],['c1','Entry court']]};
Object.assign(ROOMS,{azur:[180,72,16]});ROOM_CZ.azur=-2;Object.assign(FREE_BOX,{azur:[-51,89,-36,32,15.5]});
Object.assign(WX_ROOMS,{azur:{dry:[[-50.4,50.4,-24.4,12.4,17],[-20.4,20.4,12,18.4,17],[49.6,88.4,-24.4,12.4,9]],low:-50,near:90}});
Object.assign(BATH_AT,{azur:{x:-46.5,y:AZ.UY,z:-21.9,style:'marble'}});Object.assign(EXT_CAM,{azur:{c:[18,6,-4],r:150,p:.16,yaw:.6}});
/* ---- outside: the same angles in three finishes ---- */
/* a box with its eight corners put where f says: f(sx,sy,sz) for the corner on each side of the unit box */
function azHexa(K,m,f){const g=new THREE.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(Math.sign(p.getX(i)),Math.sign(p.getY(i)),Math.sign(p.getZ(i)));p.setXYZ(i,v[0],v[1],v[2]);}g.computeVertexNormals();K.geo(m,g);}
/* a slab over x0..x1, z0..z1 whose underside follows yf(z), th thick */
const azSlab=(K,m,x0,x1,z0,z1,yf,th)=>azHexa(K,m,(sx,sy,sz)=>{const x=sx<0?x0:x1,z=sz<0?z0:z1;return [x,yf(z)+(sy>0?th:0),z];});
function extAzurBuild(K,XM,o){const E=K.E,{B,PB,F}=AZ,y=-.24,R=scRnd(851);arTrees&&arTrees();
  const N=K.side('z',B,-1);N.wall(o.wall,-24,24,0,9.9);N.wall(o.wall,-50-E,-24,6.2,9.9);N.wall(o.wall,24,50+E,6.2,9.9);for(let u=-46;u<=46;u+=4){if(Math.abs(u)<9||Math.abs(u)>22)continue;N.bx(o.fin,.18,9.6,.9,u,4.8,E+.45);}
  N.door(o.accent,0,2.6,3.6,{frame:o.fascia});K.box(o.fascia,18,.5,9,0,4.6,B-E-4.5);K.box(XM.lamp,14,.04,.2,0,4.33,B-E-4.5);[-1,1].forEach(s=>N.win(s*14,1.2,6,.9,{frame:o.fascia,mx:3,sill:false}));
  [-1,1].forEach(s=>{azHexa(K,o.wall,(sx,sy,sz)=>{const z=sz<0?B-E:-6,x=s*50+(sx<0?(s<0?-E:0):(s<0?0:E));return [x,sy<0?0:azW(z)+.05,z];});
    azSlab(K,o.roof,s<0?-51.6:20,s<0?-20:51.6,B-E-.4,16,z=>azW(z)+.06,.5);azHexa(K,o.fascia,(sx,sy,sz)=>{const x=sx<0?(s<0?-51.6:20):(s<0?-20:51.6);return [x,azW(16)+(sy<0?0:.6),16+(sz<0?0:.25)];});
    K.box(o.fascia,30.6,.38,.4,s*35,6.15,F+.2);azHexa(K,o.wall,(sx,sy,sz)=>{const z=sz<0?PB:F;return [s*(20+(sx<0?(s<0?.13:-.03):(s<0?.03:.33))),sy<0?azW(z)+.5:azP(z)+.05,z];});});
  /* the great room's roof: a tilted plate over the room and its prow, out past the glass */
  [[-21.5,-1.5,PB-.3,F],[1.5,21.5,PB-.3,F],[-1.5,1.5,PB-.3,-8.5],[-1.5,1.5,0,4],[-1.5,1.5,10.5,F]].forEach(([a,b,c,d])=>azSlab(K,o.roof,a,b,c,d,z=>azP(z)+.06,.6));azHexa(K,o.roof,(sx,sy,sz)=>{const yb=(sz<0?azP(F):azP(21))+.06;if(sz<0)return [sx<0?-21.5:21.5,yb+(sy>0?.6:0),F];return [0,yb+(sy>0?.6:0),21];});
  K.box(o.roof,40.6,.5,14.4,0,9.91,-17);K.box(o.wall,40.4,1.4,.3,0,10.4,PB-.3);
  /* the garage: a single roof tipped up toward the sea, the bridge's flat roof, a roller door, the drive */
  K.side('z',B,-1).wall(o.wall,56-E,88+E,0,7);K.side('x',88,1).wall(o.wall,B-.03,F+.03,0,7);azSlab(K,o.roof,55.6,88.4+E,B-E-.4,15,z=>7.05+(z+24)*1.8/39,.5);
  [56,88].forEach(x=>azHexa(K,o.wall,(sx,sy,sz)=>{const z=sz<0?B-E:F;return [x+(sx<0?-.1:.2),sy<0?7:7.05+(z+24)*1.8/39,z];}));azHexa(K,o.fascia,(sx,sy,sz)=>[sx<0?56:88,sy<0?7:7.05+36*1.8/39,F+(sz<0?-.05:.15)]);
  K.box(o.roof,6.4,.3,4.6,53,3.65,-15);K.box(XM.T('shutter',{roughness:.5,metalness:.6}),7,4.6,.08,72,2.3,B-E-.04);
  K.ground(XM.T('asphalt'),9,46,72,y+.02,B-E-23);K.ground(XM.T('asphalt'),9,32,0,y+.02,-62);K.ground(XM.T('asphalt'),81,8,36,y+.021,B-E-50);
  /* the headland: cypress bent by the wind, sage and grasses, boulders */
  K.trees('cypress',[[-60,-30],[-64,-14],[-70,4],[96,-28],[100,-10],[104,8],[-30,-52],[30,-54],[-90,-40],[120,-40],[-110,-10],[-12,-58],[12,-60]].map(([x,z])=>[x,z,y,1.1+R()*.5]),853);
  K.trees('sage',Array.from({length:60},()=>[-110+R()*240,-80+R()*100,y,.8+R()*.6]).filter(([x,z])=>!(x>-54&&x<92&&z>-50)&&!(Math.abs(x)<14&&z>-60)&&!(Math.abs(x-72)<7)),857);
  K.trees('dune',Array.from({length:80},()=>[-120+R()*260,-70+R()*92,y,.9+R()*.4]).filter(([x,z])=>!(x>-54&&x<92&&z>-50)&&!(Math.abs(x)<14&&z>-60)&&!(Math.abs(x-72)<7)),859);
  for(let i=0;i<14;i++){const x=R()<.5?-58-R()*50:94+R()*30,z=-40+R()*60,s=.8+R()*1.6,g=new THREE.IcosahedronGeometry(s,0);g.scale(1.4,.8,1.1);g.translate(x,y+s*.3,z);K.geo(XM.rock,g);}
  azRearX(K,XM,o);azRoofX(K,XM,o);xBack(K,0x7e7c50,-600,y,700,AZ.CL);}
const extAzurCliff=(K,XM)=>extAzurBuild(K,XM,{wall:XM.T('conc'),roof:XM.M({color:0x2a2c30,roughness:.6,metalness:.3}),fascia:XM.black,fin:XM.T('cedar',{color:0x7a5a3e}),accent:XM.bronze});
const extAzurObsidian=(K,XM)=>extAzurBuild(K,XM,{wall:XM.M({color:0x18191c,roughness:.3,metalness:.45}),roof:XM.M({color:0x101114,roughness:.4,metalness:.4}),fascia:XM.bronze,fin:XM.bronze,accent:XM.black});
const extAzurMonolith=(K,XM)=>extAzurBuild(K,XM,{wall:XM.M({color:0xf4f2ee,roughness:.6}),roof:XM.M({color:0xeceae6,roughness:.55}),fascia:XM.M({color:0xf8f6f2,roughness:.5}),fin:XM.T('trav'),accent:XM.T('trav')});
GARAGE_EXTERIOR.azur=extAzurCliff;
extRegister('azur',[{id:'riviera',name:'Cliff House',price:0,keep:true,blurb:'Board-formed concrete and dark roof plates, cedar fins down the back, a cantilevered entry canopy, a black-framed prow over the sea.'},
 {id:'modern',name:'Obsidian',price:9000000,blurb:'Black glass-smooth stone and black roof plates, bronze fins and fascias, the whole house dark against the sunset.',build:extAzurObsidian},
 {id:'belle',name:'White Monolith',price:12000000,blurb:'Every plane in white, travertine fins and doors, the tilted roofs like folded paper over the cliff.',build:extAzurMonolith}]);
/* ---- inside: the finest of everything, and a plan of rooms that each do one thing ---- */
INT_STYLES.pacific={name:'Pacific Modern',blurb:'The finest of everything in white stone, smoked oak and bronze: gilt velvet on a gold rug, crystal over every room, the emperor bed, a banquet for twelve, a private cinema, a steam room and stone tubs, a monolith at the prow.',
  fin:{wall:'orig',floor:'orig',ceil:'orig',light:'orig'},
  lounge:{rug:'ruggold',sofa:'sofagold',sofaT:'ivory',table:'coffeetable',chair:'chaise',chairT:'ivory',lamp:'lampcolumn',plant:'bonsai'},ceil:{L:'chandcrystal',D:'chandcrystal',B:'chandcrystal',H:'chandcrystal',K:'pendantlinear'},
  dine:'banquet',dineRug:'ruggold',kT:'ivory',bed:{b:'bedemperor',lamp:'lampcolumn',rug:'ruggold',extra:[['vanity',3.4,-.8,0]]},side:[],
  spa:[['steamroom',-2.4,-.3,0],['stonetub',.6,.2,0],['rainshower',3.1,-.6,0],['bonsai',-4.2,-.8,0]],
  library:[['bookcase',-2,0,0],['bookcase',0,0,0],['bookcase',2,0,0],['sofagold',0,2.6,IP,'ivory'],['lampcolumn',2.4,2.2,0],['ruggold',0,2.4,0]],
  wine:[['winecab',-1.4,0,0],['winecab',0,0,0],['winecab',1.4,0,0],['espresso',3.1,.1,0],['consolemarble',0,2.6,0]],
  acc:['rings','sc_horse','balloondog','monolith'],gal:'piano',plant:'bonsai',pair:'sc_lion',tv:'tvvideowall',tvw:'tvwall',
  game:[['pooltable',0,1.2,0],['roulette',0,3.5,0],['stool',-1.9,-.1,[0,1.2]],['stool',1.9,-.1,[0,1.2]],['lampcolumn',3.2,-.1,0]],
  art:{big:['dusk','noir'],med:['desert','rainp','triptych','alpine','coastal']}};
Object.assign(IK,{
 /* a private cinema: the screen on the wall, two rows of seats facing it, lamps at the sides */
 cinema:(S,z)=>[['@W','cinema',0,2.6],['cinemarow',0,5.4,IP],['cinemarow',0,8,IP],['lampcolumn',-3.6,6.7,0],['lampcolumn',3.6,6.7,0],['@C',S.ceil.L,0,6.7,'L']],
 /* a freestanding stone tub by the glass, a towel ladder, a plant */
 bathsuite:S=>[['stonetub',0,0,0],['towelladder',-1.7,-.4,0],[S.plant||'plant',1.8,-.3,0]],
 /* two racing rigs and a gaming station */
 sim:S=>[['simrig',-1.4,.3,0],['simrig',1.4,.3,0],['tvgaming',4,.2,0]],
 /* the garage's back wall: tool chests either side of an engine on its stand */
 garagekit:S=>[['toolchest',-3,0,0],['engine',0,.6,0],['toolchest',3,0,0]]});
Object.assign(INT_W,{cinema:7.9,banquet:7.8,simrig:2.42});
INT_PLANS.azur={tier:3,clear:[0,0,4.2],styles:['pacific','palazzo','deco','hollywood','gallery'],zones:[
  /* the great room: two salons to the sea, crystal over the middle, the piano and a picture on the back wall, a monolith at the prow */
  {t:'lounge',x:-11,z:4.5,ch:azP(4.5)},{t:'lounge',x:11,z:4.5,ch:azP(4.5)},{t:'ceil',x:0,z:2,ch:azP(2),kind:'H'},{t:'music',x:-13,z:-6.4},
  {t:'console',x:-4,z:-9.6},{t:'art',x:-4,z:-9.87,y:3.2,size:'big'},{t:'art',x:-15,z:-9.87,y:3.4,size:'big',n:1},
  {t:'acc',x:0,z:15.6,f:IP},{t:'acc',x:-17.8,z:-8.2,up:-1},{t:'acc',x:17.8,z:-8.2,up:-2},{t:'plant',x:-18.8,z:10.6},{t:'plant',x:18.8,z:10.6},
  /* the gallery */
  {t:'art',x:-15,z:-9.87,y:7.8,n:2},{t:'art',x:0,z:-9.87,y:7.8,n:3},{t:'art',x:15,z:-9.87,y:7.8,n:4},
  /* west, downstairs: the dining room and the chef's kitchen; behind, the wine cellar and the spa */
  {t:'dine',x:-33,z:4.5,ch:6},{t:'kitchen',x:-36,z:-5.87},{t:'bar',x:-36,z:-2.9,ch:6},{t:'dinex',x:-20.4,z:9,f:-IP/2},{t:'art',x:-20.14,z:-3,f:-IP/2,y:2.6,n:0},{t:'plant',x:-49,z:11},
  {t:'wine',x:-42.5,z:-23.75},{t:'nook',x:-42.5,z:-13},{t:'art',x:-49.86,z:-15,f:IP/2,y:2.6,n:1},
  {t:'spa',x:-27.5,z:-17},{t:'well',x:-27.5,z:-23.6},{t:'ceil',x:-27.5,z:-15,ch:6,kind:'B'},
  /* west, upstairs: the master suite to the sea and its balcony; behind, the dressing room and the study */
  {t:'bed',x:-35,z:-3.3,y:AZ.UY,ch:azW(-3.3)},{t:'nook',x:-27,z:9.2,y:AZ.UY},{t:'bathsuite',x:-46.5,z:3,y:AZ.UY,f:IP/2},{t:'art',x:-20.14,z:4,f:-IP/2,y:8.9,n:2},{t:'patio',x:-36,z:16.4,y:AZ.UY},
  {t:'dress',x:-49.55,z:-12,y:AZ.UY,f:IP/2},{t:'art',x:-40,z:-23.99,y:8.8,n:3},
  {t:'library',x:-27.5,z:-23.75,y:AZ.UY},{t:'office',x:-34.72,z:-13,y:AZ.UY,f:IP/2},{t:'ceil',x:-27.5,z:-15,ch:azW(-15),kind:'B'},
  /* east, downstairs: the cinema; behind, the games room and the bar by the bridge to the garage */
  {t:'cinema',x:35,z:-5.87,ch:6},{t:'game',x:44,z:7},{t:'art',x:20.14,z:-3,f:IP/2,y:2.6,n:2},{t:'plant',x:49,z:11},
  {t:'game',x:27.5,z:-17},{t:'sim',x:27.5,z:-23.4},
  {t:'bar',x:42.5,z:-16.5,ch:6},{t:'wine',x:42.5,z:-23.75},
  /* east, upstairs: two guest suites to the sea; behind, a TV lounge off the gallery and a third guest room */
  {t:'bed',x:27.5,z:-3.3,y:AZ.UY,ch:azW(-3.3)},{t:'nook',x:27.5,z:9.2,y:AZ.UY},{t:'bed',x:42.5,z:-3.3,y:AZ.UY,ch:azW(-3.3)},{t:'nook',x:42.5,z:9.2,y:AZ.UY},{t:'art',x:20.14,z:4,f:IP/2,y:8.9,n:3},{t:'patio',x:36,z:15.6,y:AZ.UY},
  {t:'media',x:27.5,z:-23.75,y:AZ.UY,ch:azW(-20)},{t:'bed',x:42.5,z:-21.4,y:AZ.UY,ch:azW(-21.4)},{t:'dress',x:49.55,z:-12,y:AZ.UY,f:-IP/2},
  /* the back block, downstairs: the library and study, the salon; upstairs, two bedrooms */
  {t:'library',x:-10,z:-23.75},{t:'office',x:-19.72,z:-16,f:IP/2},{t:'ceil',x:-10,z:-17,ch:6,kind:'B'},
  {t:'lounge',x:10,z:-17.6,ch:6},{t:'console',x:19.72,z:-17,f:-IP/2},{t:'art',x:10,z:-23.99,y:3,n:4},
  {t:'bed',x:-10,z:-21.4,y:AZ.UY,ch:9.6},{t:'dress',x:-19.55,z:-13,y:AZ.UY,f:IP/2},{t:'art',x:-10,z:-23.99,y:8.9,n:0},
  {t:'bed',x:10,z:-21.4,y:AZ.UY,ch:9.6},{t:'nook',x:14.5,z:-12.6,y:AZ.UY,f:IP},{t:'art',x:10,z:-23.99,y:8.9,n:1},
  /* the garage */
  {t:'garagekit',x:72,z:-23.6},{t:'art',x:87.86,z:-6,f:-IP/2,y:3.4,n:0},
  /* the terrace */
  {t:'patio',x:-26,z:15.4},{t:'patio',x:26,z:15.4}]};
