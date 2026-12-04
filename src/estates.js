/* =====================================================================
   FOUR MORE PREMADE HOMES, finished and furnished: a mountain ranch
   ($1.75M), a redwood retreat in the forest ($4M), a desert compound
   ($30M) and a clifftop villa on the sea ($60M). Each is built the way
   the templates are - real walls Decorate can paint, rooms an interior
   design can lay out - so every one takes the exterior designs, the
   interior designs and decorating by hand. Each comes furnished: its
   signature interior is included in the price and laid out the moment
   you buy it, out of pieces you can move, recolor or put away.
   ===================================================================== */
const EST_SIG={ranch:'alpine',redwood:'scandi',mesa:'milano',azur:'pacific'};
/* Mesa Vista's two floors: the ground floor's ceiling, the upper floor, the top of the house under the vigas */
const MESA={W:52,GH:4.4,UY:4.7,UH:8.7,F:12,B:-22};
/* a fireplace in a stone breast on a wall at x = xw, the room on the dir side: a firebox, a hearth, flames that flicker */
function estFireX(K,xw,z,dir,H,stone){K.box(stone,.7,H,3.2,xw+dir*.35,H/2,z);K.box(stone,.6,.22,3.6,xw+dir*1,.11,z);K.box(K.frame,.05,.85,1.5,xw+dir*.71,.62,z);
  const fl=[];for(let k=0;k<5;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,6),new THREE.MeshBasicMaterial({color:k%2?0xff8a2a:0xffc04a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));
    f.position.set(xw+dir*.76,.42,z-.5+k*.25);world.add(f);fl.push(f);}
  let t=0;addTick(dt=>{t+=dt;fl.forEach((f,i)=>{const s=.8+.35*Math.abs(Math.sin(t*7+i*1.7));f.scale.set(1,s,1);f.position.y=.3+.25*s;});});gLight(xw+dir*1.6,.9,z,0xff9a4a,.6,9);}
Object.assign(GARAGE_BUILD,{
 /* Aspen Ridge Ranch: one long single-storey room under timber beams, a fieldstone fireplace, a bedroom wing behind a wall, glass onto a deck over the peaks. */
 ranch(){const K=tplKit(),W=30,D=16,H=4.2,F=D/2,Z0=F+7,PX=5,stone=K.M({color:0x8a7f72,roughness:.95,flatShading:true});
   K.floor(W,D,0,0,K.oak(W,D));K.ceilP(W,D,0,H,0,K.ceil);
   K.wall(W,H,0,-F,0,K.white);K.wall(D,H,-W/2,0,Math.PI/2,K.white);K.wall(D,H,W/2,0,-Math.PI/2,K.white);K.glassWall(-W/2,W/2,F,H,3);
   for(let x=-13;x<=13;x+=2.6)K.box(K.deck,.22,.3,D,x,H-.15,0);
   tplBands(K,K.white,'x',PX,-F,F,[[0,2.6,[[-1.2,2.4]]],[2.6,H,null]]);K.door(PX,-1.2,Math.PI/2,2.4,2.6);
   estFireX(K,-W/2,1.8,1,H,stone);
   K.spots([-11,-6,-1],[-4,1,5],H-.01);K.spots([8,12],[-3,3],H-.01);K.turntable(3.3);
   K.box(K.deck,W+6,.2,7,0,-.1,F+3.5);K.rail(-W/2-3,W/2+3,Z0);tplBluff(K,-W/2-60,W/2+60,-F-30,Z0,0xf2f6fa);K.flush();VIEW_BUILD.mountains(Z0);
   gLight(-6,H-.6,0,0xfff0dc,.55,22);gLight(10,H-.6,0,0xfff0dc,.4,14);sun.position.set(-20,26,60);sun.target.position.set(0,0,0);},
 /* Redwood Retreat: a seven-metre room of glass and timber trusses, a stone chimney, a sleeping gallery up an open stair, a kitchen and a den beneath it. */
 redwood(){const K=tplKit(),W=34,D=20,H=7,F=D/2,MY=3.4,Z0=F+7,stone=K.M({color:0x7a746a,roughness:1,flatShading:true});
   K.floor(W,D,0,0,K.oak(W,D));K.ceilP(W,D,0,H,0,tplMat('planks',W/3,D/3,{roughness:.8}));
   K.wall(W,H,0,-F,0,K.white);K.wall(D,H,-W/2,0,Math.PI/2,K.white);K.wall(D,H,W/2,0,-Math.PI/2,K.white);K.glassWall(-W/2,W/2,F,H,3.4);
   for(let x=-14;x<=14;x+=4)K.box(K.deck,.3,.45,D,x,H-.23,0);
   /* the gallery over the back of the room, its glass rail, the open stair up to it */
   K.box(K.white,23,.3,6,-5.5,MY+.15,-7);const mz=new THREE.Mesh(new THREE.PlaneGeometry(23,6),K.oak(23,6));mz.rotation.x=-Math.PI/2;mz.position.set(-5.5,MY+.31,-7);mz.receiveShadow=true;world.add(mz);K.ceilP(23,6,-5.5,MY-.01,-7,K.ceil);
   const rl=new THREE.Mesh(new THREE.PlaneGeometry(23,1.05),glassMat(.12));rl.position.set(-5.5,MY+.84,-4);world.add(rl);K.box(K.frame,23,.04,.06,-5.5,MY+1.38,-4);K.box(K.led,23,.02,.05,-5.5,MY-.01,-4.1);
   for(let i=0;i<15;i++){const x=13.6-i*.5;K.box(K.deck,.5,.08,1.1,x,(i+1)*(MY+.3)/15-.04,-4.6);}K.box(K.frame,.06,MY+.3,.06,6.1,(MY+.3)/2,-4.05);
   estFireX(K,-W/2,3,1,H,stone);
   K.spots([-12,-6,0,6,12],[2,6],H-.01);K.spots([-14,-9,-4,1],[-7],MY-.02);K.spots([10,14],[-6],H-.01);K.turntable(3.4);
   K.box(K.deck,W+6,.2,7,0,-.1,F+3.5);K.rail(-W/2-3,W/2+3,Z0);tplBluff(K,-W/2-60,W/2+60,-F-30,Z0,0x3a5a2e);K.flush();VIEW_BUILD.forest(Z0);
   gLight(0,H-1,2,0xfff0dc,.6,26);gLight(-5.5,MY+2.4,-7,0xfff0dc,.4,14);gLight(-5.5,MY-.6,-7,0xfff0dc,.35,14);sun.position.set(-20,26,60);sun.target.position.set(0,0,0);},
 /* Mesa Vista: a long house of plaster and limestone under timber vigas, two floors behind one wall of glass. The great room rises through both
    to the vigas and a timber stair climbs its east wall to a gallery across the back. Downstairs the master suite and the kitchen either side,
    a spa, a library, a TV and games room and a cellar behind; upstairs two guest suites out onto balconies, a gym, two bedrooms and a family
    room. A pool on the terrace, the desert past the rail. */
 mesa(){const K=tplKit(),{W,GH,UY,UH,F,B}=MESA,D=F-B,cz=(F+B)/2,Z0=F+10,slab=K.M({color:0xd8cfc2,roughness:.85});
   K.floor(W,D,0,cz,worldMat({map:finTex('limestone'),color:0xe8dcc6,roughness:.45},1.2));K.ceilP(W,D,0,UH,cz,K.ceil);
   /* the upper floor over both wings, the back rooms and the gallery: oak boards on a slab, the plaster ceiling of the room below under it */
   const deck=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;K.box(slab,w,UY-GH,d,x,(GH+UY)/2,z);
       const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),K.oak(w,d));f.rotation.x=-Math.PI/2;f.position.set(x,UY,z);f.receiveShadow=true;world.add(f);},
     door=(x,z,ry,w,h,y)=>{const c=Math.cos(ry),s=Math.sin(ry);K.box(K.frame,w+.16,.08,.08,x,y+h+.04,z,ry);[-1,1].forEach(d=>K.box(K.frame,.08,h,.08,x+d*(w/2+.04)*c,y+h/2,z-d*(w/2+.04)*s,ry));},
     viga=(x,z,len)=>K.box(K.deck,.24,.28,len,x,UH-.14,z),
     rail=(x0,x1,z,y)=>{const L=x1-x0,n=Math.max(1,Math.round(L/1.4));K.box(K.deck,L+.1,.1,.12,(x0+x1)/2,y+1.05,z);K.box(K.deck,L,.05,.05,(x0+x1)/2,y+.55,z);for(let k=0;k<=n;k++)K.box(K.deck,.1,1.05,.1,x0+L*k/n,y+.525,z);},
     railZ=(z0,z1,x,y)=>{const L=z1-z0,n=Math.max(1,Math.round(L/1.4));K.box(K.deck,.12,.1,L+.1,x,y+1.05,(z0+z1)/2);K.box(K.deck,.05,.05,L,x,y+.55,(z0+z1)/2);for(let k=0;k<=n;k++)K.box(K.deck,.1,1.05,.1,x,y+.525,z0+L*k/n);};
   [[-W/2,-12,B,F],[12,W/2,B,F],[-12,12,B,-7]].forEach(([a,b,c,d])=>{deck(a,b,c,d);K.ceilP(b-a,d-c,(a+b)/2,GH-.005,(c+d)/2,K.ceil);});
   /* the outer walls the full two floors, glass across the front, the floor's edge behind it */
   K.wall(W,UH,0,B,0,K.white);K.wall(D,UH,-W/2,cz,Math.PI/2,K.white);K.wall(D,UH,W/2,cz,-Math.PI/2,K.white);K.glassWall(-W/2,W/2,F,UH,4);
   [-1,1].forEach(s=>K.box(K.frame,W/2-12,UY-GH+.1,.16,s*(W/4+6),(GH+UY)/2,F));
   /* the wall between the front rooms and the four behind, doors on both floors; the back rooms' walls; the great room's sides, open to each wing below */
   const gd=[-15.5,-10,10,15.5],ud=[-24.3,-6.5,6.5,24.3];
   tplBands(K,K.white,'z',-10,-W/2,W/2,[[0,2.6,gd.map(c=>[c,1.6])],[2.6,UY,null],[UY,UY+2.6,ud.map(c=>[c,1.6])],[UY+2.6,UH,null]]);gd.forEach(c=>door(c,-10,0,1.6,2.6,0));ud.forEach(c=>door(c,-10,0,1.6,2.6,UY));
   [-13,0,13].forEach(x=>K.box(K.white,.25,UH,12,x,UH/2,-16));
   [-1,1].forEach(s=>{tplBands(K,K.white,'x',s*12,-10,F,[[0,3,[[4,4]]],[3,UY,null],[UY,UY+2.6,[[-8.5,1.6]]],[UY+2.6,UH,null]]);door(s*12,4,Math.PI/2,4,3,0);door(s*12,-8.5,Math.PI/2,1.6,2.6,UY);});
   /* vigas: across the great room two floors up, and over every room upstairs */
   for(let x=-10.5;x<=10.6;x+=2.1)viga(x,1,22);
   [-1,1].forEach(s=>{for(let k=0;k<6;k++)viga(s*(13.2+k*2.3),1,22);});
   [[-25,-13.6],[-12.4,-.6],[.6,12.4],[13.6,25]].forEach(([a,b])=>{const n=Math.round((b-a)/2.3);for(let k=0;k<=n;k++)viga(a+(b-a)*k/n,-16,12);});
   /* the gallery: a timber beam along its edge, a timber rail */
   K.box(K.deck,24,.42,.34,0,GH+.09,-7.17);rail(-12,10.3,-7.08,UY);
   /* the stair up the great room's east wall: thick timber treads let into the plaster, timber posts and a rail on the open side */
   {const n=16,z0=1.6,run=(z0+7)/n;for(let i=0;i<n;i++){const y=(i+1)*UY/n,z=z0-(i+.5)*run;K.box(K.deck,1.45,.12,run+.04,11.12,y-.06,z);if(i%2===0)K.box(K.deck,.07,.95,.07,10.45,y+.475,z);}
     const L=Math.hypot(UY,z0+7),g=new THREE.BoxGeometry(.09,.09,L);g.rotateX(Math.atan2(UY,z0+7));g.translate(10.45,(UY/n+UY)/2+.95,(z0-run/2-7)/2);const r=new THREE.Mesh(g,K.deck);r.castShadow=true;world.add(r);}
   /* balconies off the guest suites over the terrace, carried on vigas that run out past them, timber rails */
   [-1,1].forEach(s=>{const x0=s<0?-W/2+.4:12.4,x1=s<0?-12.4:W/2-.4,w=x1-x0,x=(x0+x1)/2,d=3.2;deck(x0,x1,F,F+d);
     for(let u=x0+.5;u<x1;u+=2.2)K.box(K.deck,.24,.28,d+.7,u,GH-.14,F+(d+.7)/2);rail(x0,x1,F+d-.08,UY);railZ(F,F+d,x0+.08,UY);railZ(F,F+d,x1-.08,UY);});
   K.spots([-8,-3,3,8],[-6,0,6],UH-.01);K.spots([-9,-3,3,9],[-8.5],GH-.01);K.spots([-19,19],[-5,1,7],GH-.01);K.spots([-19.5,-6.5,6.5,19.5],[-16],GH-.01);
   K.spots([-19,19],[-5,1,7],UH-.01);K.spots([-19.5,-6.5,6.5,19.5],[-16],UH-.01);K.turntable(3.6);
   /* the terrace: a pool along it, the desert past the rail */
   K.box(K.stone,W+8,.2,9,0,-.1,F+4.5);const pool=new THREE.Mesh(new THREE.PlaneGeometry(20,3.2),new THREE.MeshStandardMaterial({color:0x0a5a6a,emissive:0x0aa0b8,emissiveIntensity:.55,roughness:.05,metalness:.3}));
   pool.rotation.x=-Math.PI/2;pool.position.set(0,.02,F+5);world.add(pool);K.box(K.frame,20.3,.06,.15,0,.04,F+3.35);K.box(K.frame,20.3,.06,.15,0,.04,F+6.65);
   K.rail(-W/2-4,W/2+4,Z0);tplBluff(K,-W/2-80,W/2+80,B-30,Z0,0xd8b07a);K.flush();VIEW_BUILD.desert(Z0);
   gLight(0,UH-1,1,0xfff0dc,.65,30);[-19,19].forEach(x=>{gLight(x,GH-.6,1,0xfff0dc,.4,18);gLight(x,UH-.7,1,0xfff0dc,.35,18);});gLight(0,GH-.6,-16,0xfff0dc,.4,32);gLight(0,UH-.7,-16,0xfff0dc,.35,32);
   sun.position.set(-20,30,60);sun.target.position.set(0,0,0);}});
[{id:'ranch',name:'Aspen Ridge Ranch',price:1750000,theme:'chalet',cam:{r:7,h:2.3,ly:.5,win:{p:[1.6,1.7,7.3],yaw:0,pitch:.03,fov:64}},
  blurb:'A long cedar-and-stone ranch on a ridge in the Alps: one room under timber beams round a fieldstone fireplace, a kitchen and table at the back, a bedroom wing, glass all along a deck over the peaks. Comes furnished in Alpine Lodge.'},
 {id:'redwood',name:'Redwood Retreat',price:4000000,theme:'panorama',cam:{r:8,h:2.6,ly:.8,win:{p:[1.6,1.7,9.3],yaw:0,pitch:.06,fov:64}},
  blurb:'Timber trusses seven metres up and a wall of glass onto the pines: a stone chimney with the fire lit, a sleeping gallery up an open stair, a kitchen and a TV den beneath it. Comes furnished in Nordic Calm.'},
 {id:'mesa',name:'Mesa Vista',price:30000000,theme:'desert',cam:{frame:true,cx:0,cz:1,r:12,minR:5,h:3.4,nearH:1.8,ly:.9,near:.6,fov:60,yaw0:2.7,sway:.4,arc:1.1,box:[-11.4,9.9,-9.4,11.4],win:{p:[0,1.7,11.3],yaw:0,pitch:.03,fov:66},
  tour:[{name:'Master suite',p:[-13.4,1.8,10.4],yaw:-2.25,pitch:-.06,fov:66},{name:'Kitchen',p:[13.4,1.8,10.4],yaw:2.25,pitch:-.06,fov:66},{name:'Gallery',p:[-10.5,6.5,-8.4],yaw:.8,pitch:-.28,fov:70},
    {name:'Guest suite',p:[-13.4,6.5,10.4],yaw:-2.3,pitch:-.08,fov:66},{name:'Family room',p:[1.4,6.4,-11],yaw:2.6,pitch:-.06,fov:66},{name:'Gym',p:[-14,6.4,-11],yaw:-2.5,pitch:-.06,fov:66},{name:'Terrace',p:[0,1.8,20.5],yaw:Math.PI,pitch:.1,fov:66}]},
  blurb:'A desert compound of plaster and limestone under timber vigas, two floors behind one wall of glass: a great room open to the vigas, a timber stair up its wall to a gallery; the master suite and the kitchen either side, a spa, a library, a TV and games room and a cellar behind; upstairs two guest suites out onto balconies, a gym, two bedrooms and a family room; a pool on the terrace over the mesas. Comes furnished in Milano Modern.'},
 {id:'azur',name:'Maison Azur',price:60000000,theme:'riviera',cam:{frame:true,cx:0,cz:2,r:14,minR:5,h:4.5,nearH:2,ly:1.1,near:.6,fov:62,yaw0:2.75,sway:.4,arc:1.1,box:[-16,16,-4.6,13],win:{p:[0,1.7,13.3],yaw:0,pitch:.04,fov:66}},
  blurb:'A clifftop villa over the Mediterranean: a ten-metre marble salon behind a wall of glass, a grand stair to a gallery, two wings of two floors and eight rooms behind - dining, a TV and games wing, a cellar, a library, a spa, five bedrooms - and an infinity pool over the sea. Comes furnished in Riviera Palazzo.'}
].forEach(g=>{const i=GARAGES.findIndex(x=>!x.tpl&&x.id!=='service'&&x.price>g.price);GARAGES.splice(i<0?GARAGES.length:i,0,g);});
Object.assign(GARAGE_INCOME,{ranch:13000,redwood:30000,mesa:225000,azur:450000});
Object.assign(ROOMS,{ranch:[30,16,4.2],redwood:[34,20,7],mesa:[52,34,MESA.UH],azur:[76,44,10]});Object.assign(ROOM_CZ,{mesa:-5,azur:-8});
Object.assign(FREE_BOX,{ranch:[-14.7,14.7,-7.7,14,4],redwood:[-16.7,16.7,-9.7,16,6.8],mesa:[-25.7,25.7,-21.7,21,MESA.UH-.2],azur:[-37.7,37.7,-29.7,25,9.8]});
Object.assign(WX_ROOMS,{ranch:{dry:[[-15.4,15.4,-8.4,8.4,6]],low:-10,near:24},redwood:{dry:[[-17.4,17.4,-10.4,10.4,9]],low:-10,near:26},
  mesa:{dry:[[-26.4,26.4,-22.4,12.4,MESA.UH+1.8]],low:-10,near:44},azur:{dry:[[-38.4,38.4,-30.4,14.4,11]],low:-10,near:56}});
Object.assign(BATH_AT,{ranch:{x:13.2,z:-6.5,style:'stone'},redwood:{x:-15.2,y:3.71,z:-7,ry:Math.PI/2,style:'stone'},mesa:{x:-24.2,z:-8.4,style:'white'},azur:{x:-35.2,y:5,z:-9.6,style:'marble'}});
Object.assign(EXT_CAM,{ranch:{c:[0,2,0],r:42,p:.15,yaw:.55},redwood:{c:[0,3.4,0],r:50,p:.15,yaw:.55},mesa:{c:[0,4,-5],r:80,p:.16,yaw:.55},azur:{c:[0,4.6,-8],r:108,p:.17,yaw:.55}});
/* ---- their outsides: a signature design each and two more to buy ---- */
function estGround(K,XM,o){const R=scRnd(o.seed),y=-.24;K.ground(XM.T('gravel'),o.cw,o.cd,o.cx||0,y+.02,o.cz);
  K.trees(o.tree,o.trees.map(([x,z,s])=>[x,z,y,(s||1)*(o.ts||1)*(.9+R()*.25)]),o.seed+3);if(o.beds)K.trees(o.beds[0],o.beds[1].map(([x,z])=>[x,z,y,.35+R()*.15]),o.seed+5);
  if(o.bollards)K.bollards(o.bollards,y);xBack(K,o.top,o.back,y,o.hw,o.z0);}
const EST_RANCH_GROUND={seed:811,cw:22,cd:10,cx:-4,cz:-14.4,tree:'snowpine',trees:[[-22,-6],[-26,4],[22,-12],[26,0],[-12,-24],[6,-26],[18,-22],[-30,-18],[30,-26]],bollards:[[-14,-10],[-14,-17],[5,-10],[5,-17]],top:0xf2f6fa,back:-40,hw:75,z0:15};
/* Stone & Cedar: cedar boards on a fieldstone plinth, a low standing-seam roof under snow, the stone chimney of the fire inside */
function extRanchStone(K,XM,gid){const x0=-15,x1=15,z0=-8,z1=8,H=4.2,E=K.E,st=XM.T('stone',{color:0xa89a86}),cd=XM.T('cedar'),rf=XM.T('seam',{color:0x4a4e52,roughness:.6,metalness:.4});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(cd,x0-E,x1+E,0,H);W.wall(st,z0-.03,z1+.03,0,H);Ed.wall(cd,z0-.03,z1+.03,0,H);K.ring(st,x0,x1,z0,z1,-.24,.7,.04,'s');
  N.door(XM.M({color:0xb0602a,roughness:.5}),-6,1.2,2.4,{frame:XM.black});N.bx(XM.lamp,.1,.4,.06,-7.1,2.1,E+.03);N.win(1.5,1,7,2.2,{frame:XM.black,mx:4});N.win(10,1.2,6,1.6,{frame:XM.black,mx:3});N.win(-12,1.2,3,1.6,{frame:XM.black,mx:2});Ed.win(-2,1.2,5,1.6,{frame:XM.black,mx:2});
  K.pitch(x0,x1,z0,z1,H,1.7,'x',rf,1.4,.8,.25,true);K.gableEnd(cd,x0,x1,z0,z1,H,1.7,'x',-1);K.gableEnd(cd,x0,x1,z0,z1,H,1.7,'x',1);
  K.box(st,1.4,H+3.2,2.8,x0-E-.7,(H+3.2)/2-.24,1.8);K.box(XM.dark,1,.3,1,x0-E-.7,H+3,1.8);estGround(K,XM,EST_RANCH_GROUND);}
/* Modern Barn: black boards top to toe under a steep black metal roof, tall glazed slots, a pale oak door */
function extRanchBarn(K,XM,gid){const x0=-15,x1=15,z0=-8,z1=8,H=4.2,E=K.E,bk=XM.T('cedar',{color:0x2a2a2c,roughness:.8}),rf=XM.T('seam',{color:0x2e3034,roughness:.5,metalness:.5});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(bk,x0-E,x1+E,0,H);W.wall(bk,z0-.03,z1+.03,0,H);Ed.wall(bk,z0-.03,z1+.03,0,H);
  N.door(XM.M({color:0xc8a070,roughness:.5}),-6,1.4,2.6,{frame:XM.black});[[1.5,4],[9.5,4],[-12,2]].forEach(([u,w])=>N.win(u,.4,w,3.2,{frame:XM.black,mx:2,sill:false}));Ed.win(0,.4,3,3.2,{frame:XM.black,sill:false});
  K.pitch(x0,x1,z0,z1,H,4.4,'x',rf,.4,.3,.22,true);K.gableEnd(bk,x0,x1,z0,z1,H,4.4,'x',-1);K.gableEnd(bk,x0,x1,z0,z1,H,4.4,'x',1);
  K.box(bk,1.2,H+5.6,2.4,x0-E-.6,(H+5.6)/2-.24,1.8);estGround(K,XM,EST_RANCH_GROUND);}
/* Prairie: long brick walls under one deep flat roof that reaches out past every side, a band of bronze windows, a brick chimney */
function extRanchPrairie(K,XM,gid){const x0=-15,x1=15,z0=-8,z1=8,H=4.2,E=K.E,br=XM.T('brick',{color:0xa8664a}),wh=XM.M({color:0xe8e0d0,roughness:.7});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(br,x0-E,x1+E,0,H);W.wall(br,z0-.03,z1+.03,0,H);Ed.wall(br,z0-.03,z1+.03,0,H);K.ring(wh,x0,x1,z0,z1,.8,1,.06,'s');
  N.door(XM.M({color:0x4a3322,roughness:.5}),-6,1.2,2.4,{frame:XM.bronze});N.win(4,2,16,1.2,{frame:XM.bronze,mx:8,sillM:wh});N.win(-11.5,2,4,1.2,{frame:XM.bronze,mx:2,sillM:wh});[W,Ed].forEach(S=>S.win(-2,2,8,1.2,{frame:XM.bronze,mx:4,sillM:wh}));
  K.flat(x0,x1,z0,z1,H,.35,[2.4,2.4,3,3],wh,XM.roofTop);K.box(br,1.4,1.8,2.6,x0+1.2,H+1,1.8);estGround(K,XM,EST_RANCH_GROUND);}
const EST_RED_GROUND={seed:823,cw:26,cd:12,cx:-2,cz:-17.4,tree:'pine',ts:1.15,trees:[[-24,-8],[-28,4],[24,-14],[28,-2],[-14,-28],[4,-30],[18,-26],[-32,-20],[32,-28],[-40,-6],[40,-12]],bollards:[[-15,-12],[-15,-20],[11,-12],[11,-20]],top:0x3a5a2e,back:-44,hw:80,z0:17};
/* Timber & Stone: cedar over a stone plinth up to the window sills, a steep shingled roof over the trusses, the stone chimney */
function extRedwoodTimber(K,XM,gid){const x0=-17,x1=17,z0=-10,z1=10,H=7,E=K.E,st=XM.T('stone',{color:0x8a8070}),cd=XM.T('cedar',{color:0xa0704a}),rf=XM.T('shingle',{color:0x4a4038,roughness:.9});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(cd,x0-E,x1+E,0,H);W.wall(cd,z0-.03,z1+.03,0,H);Ed.wall(cd,z0-.03,z1+.03,0,H);K.ring(st,x0,x1,z0,z1,-.24,1.2,.06,'s');
  N.door(XM.M({color:0x6a3a22,roughness:.5}),2,1.6,2.6,{frame:XM.black});N.bx(XM.lamp,.1,.4,.06,.8,2.3,E+.03);N.win(-8,1.6,9,1.6,{frame:XM.black,mx:4});N.win(-8,4.4,9,1.8,{frame:XM.black,mx:4});N.win(10,1.6,6,4.6,{frame:XM.black,mx:3,my:2});
  K.pitch(x0,x1,z0,z1,H,4,'x',rf,1.2,.8,.28);K.gableEnd(cd,x0,x1,z0,z1,H,4,'x',-1);K.gableEnd(cd,x0,x1,z0,z1,H,4,'x',1);[W,Ed].forEach(S=>S.win(-4,4.4,4,1.8,{frame:XM.black,mx:2}));
  K.box(st,1.6,H+5,3.2,x0-E-.8,(H+5)/2-.24,3);estGround(K,XM,EST_RED_GROUND);}
/* Charred Cabin: shou sugi ban black timber, a black standing-seam roof, the windows framed in copper */
function extRedwoodBlack(K,XM,gid){const x0=-17,x1=17,z0=-10,z1=10,H=7,E=K.E,bk=XM.T('cedar',{color:0x1e1e20,roughness:.75}),rf=XM.T('seam',{color:0x26282c,roughness:.45,metalness:.55}),cu=XM.M({color:0xb0703a,roughness:.35,metalness:.85});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(bk,x0-E,x1+E,0,H);W.wall(bk,z0-.03,z1+.03,0,H);Ed.wall(bk,z0-.03,z1+.03,0,H);
  N.door(XM.M({color:0xc89a6a,roughness:.5}),2,1.6,2.8,{frame:cu});N.win(-8,1,9,5,{frame:cu,mx:3,my:2,sill:false});N.win(10,1,6,5,{frame:cu,mx:2,my:2,sill:false});
  K.pitch(x0,x1,z0,z1,H,5,'x',rf,.6,.4,.22);K.gableEnd(bk,x0,x1,z0,z1,H,5,'x',-1);K.gableEnd(bk,x0,x1,z0,z1,H,5,'x',1);
  K.box(rf,1.4,H+6.4,2.6,x0-E-.7,(H+6.4)/2-.24,3);estGround(K,XM,EST_RED_GROUND);}
/* Glass Pavilion: stone walls and a thin flat roof floating on a band of clerestory light, deep eaves on every side */
function extRedwoodPavilion(K,XM,gid){const x0=-17,x1=17,z0=-10,z1=10,H=7,E=K.E,st=XM.T('stone',{color:0xb4aa98}),wd=XM.M({color:0x6a4a32,roughness:.7});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(st,x0-E,x1+E,0,H-1);W.wall(st,z0-.03,z1+.03,0,H-1);Ed.wall(st,z0-.03,z1+.03,0,H-1);
  [N,W,Ed].forEach(S=>S.bx(XM.glow,S===N?x1-x0+2*E:z1-z0+2*E,.9,.04,0,H-.5,E+.02));N.door(wd,2,1.8,2.8,{frame:XM.black});N.win(-8,1.2,8,3,{frame:XM.black,mx:4,sill:false});
  K.flat(x0,x1,z0,z1,H,.4,[3,3,3,3],wd,XM.roofTop);estGround(K,XM,EST_RED_GROUND);}
const EST_MESA_GROUND={seed:837,cw:40,cd:14,cx:0,cz:-30.4,tree:'olive',ts:.85,trees:[[-34,-16],[34,-20],[-40,-34],[40,-38],[-16,-46],[14,-48],[-50,-4],[50,-8],[0,-30.4,1.2]],beds:['cactus',[[-24,-24],[-20,-24],[-16,-24],[16,-24],[20,-24],[24,-24]]],
  bollards:[[-20,-26],[-20,-36],[20,-26],[20,-36]],top:0xd8b07a,back:-54,hw:100,z0:18};
/* Adobe Hacienda: thick earth-colored walls two floors high with soft parapets, timber vigas through them at the floor and the roof, a carved door, a courtyard of olives */
function extMesaAdobe(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,{UY,UH:H}=MESA,E=K.E,ad=XM.M({color:0xcf9e6e,roughness:.95}),vg=XM.timber,wo={frame:vg,sillM:vg};
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(ad,x0-E,x1+E,0,H+.8);W.wall(ad,z0-.03,z1+.03,0,H+.8);Ed.wall(ad,z0-.03,z1+.03,0,H+.8);
  [H-.4,UY-.2].forEach(y=>{for(let u=x0+1.5;u<x1;u+=2.2)N.bx(vg,.26,.26,1.1,u,y,E+.5);for(let u=z0+1.5;u<z1;u+=2.2){W.bx(vg,.26,.26,1.1,u,y,E+.5);Ed.bx(vg,.26,.26,1.1,u,y,E+.5);}});
  N.door(XM.M({color:0x5a3622,roughness:.6}),0,2.4,3,{frame:vg});[-17,-8,8,17].forEach(u=>[1.2,UY+1].forEach(y=>N.win(u,y,1.6,1.8,wo)));[W,Ed].forEach(S=>[-16,-4,6].forEach(u=>[1.2,UY+1].forEach(y=>S.win(u,y,1.6,1.8,wo))));
  K.flat(x0+.3,x1-.3,z0+.3,z1-.3,H,.3,null,ad,XM.roofTop);estGround(K,XM,EST_MESA_GROUND);}
/* Desert Modern: white plaster boxes two floors high under a thin flat roof that runs out five metres, a corten band at the floor, a corten screen at the door */
function extMesaModern(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,{GH,UY,UH:H}=MESA,E=K.E,wh=XM.M({color:0xf2efe8,roughness:.7}),co=XM.M({color:0x8a4a2a,roughness:.8,metalness:.2}),wo={frame:XM.black,sill:false};
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(wh,x0-E,x1+E,0,H);W.wall(wh,z0-.03,z1+.03,0,H);Ed.wall(wh,z0-.03,z1+.03,0,H);
  N.door(XM.M({color:0x2a2622,roughness:.5}),0,2,3,{frame:XM.black});N.bx(co,4,H,.1,-3.5,H/2,E+1.2);
  [-16,14].forEach(u=>{N.win(u,.6,10,3.4,Object.assign({mx:5},wo));N.win(u,UY+.5,10,3,Object.assign({mx:5},wo));});[W,Ed].forEach(S=>{S.win(-6,.6,12,3.4,Object.assign({mx:6},wo));S.win(-6,UY+.5,12,3,Object.assign({mx:6},wo));});
  N.bx(co,x1-x0+2*E,UY-GH+.1,.06,0,(GH+UY)/2,N.S+.04);[W,Ed].forEach(S=>S.bx(co,z1-z0+E,UY-GH+.1,.06,(z0+z1)/2-E/2,(GH+UY)/2,S.S+.04));
  K.flat(x0,x1,z0,z1,H,.36,[5,5,3,3],co,XM.roofTop);estGround(K,XM,EST_MESA_GROUND);}
/* Pueblo Revival: adobe two floors high with a third tier stepped back over the back rooms, ladders, vigas and deep-set windows */
function extMesaPueblo(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,{UY,UH:H}=MESA,E=K.E,ad=XM.M({color:0xc4905e,roughness:.95}),vg=XM.timber,wo={frame:vg,sillM:vg};
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(ad,x0-E,x1+E,0,H+.6);W.wall(ad,z0-.03,z1+.03,0,H+.6);Ed.wall(ad,z0-.03,z1+.03,0,H+.6);K.flat(x0+.3,x1-.3,z0+.3,z1-.3,H,.3,null,ad,XM.roofTop);
  K.box(ad,24,3.2,9,-2,H+1.6,-16.5);K.box(ad,24.4,.4,9.4,-2,H+3.4,-16.5);for(let u=-13;u<=9.1;u+=2.2)K.box(vg,.24,.24,1,u,H+2.8,-11.8);[-9,-2,5].forEach(u=>K.box(XM.glow,1.2,1.4,.06,u,H+1.6,-21.03));
  [[-17,-23],[11,-11.6]].forEach(([x,z])=>[-.35,.35].forEach(d=>K.box(vg,.1,4.4,.1,x+d,H+1.2,z)));for(let u=x0+1.5;u<x1;u+=2.2)N.bx(vg,.24,.24,1,u,UY-.2,E+.45);
  N.door(XM.M({color:0x3a6a8a,roughness:.6}),0,1.8,2.6,{frame:vg});[-18,-9,9,18].forEach(u=>[1.2,UY+1.1].forEach(y=>N.win(u,y,1.4,1.6,wo)));[W,Ed].forEach(S=>[-15,-3,7].forEach(u=>S.win(u,UY+1.1,1.4,1.6,wo)));
  estGround(K,XM,EST_MESA_GROUND);}
Object.assign(GARAGE_EXTERIOR,{ranch:extRanchStone,redwood:extRedwoodTimber,mesa:extMesaAdobe});
extRegister('ranch',[{id:'stone',name:'Stone & Cedar',price:0,keep:true,blurb:'Cedar boards on a fieldstone plinth, a low standing-seam roof under snow, the stone chimney of the fire inside.'},
 {id:'barn',name:'Modern Barn',price:420000,blurb:'Black boards top to toe under a steep black metal roof, tall glazed slots, a pale oak door.',build:extRanchBarn},
 {id:'prairie',name:'Prairie',price:480000,blurb:'Long brick walls under one deep flat roof reaching out past every side, a band of bronze windows, a brick chimney.',build:extRanchPrairie}]);
extRegister('redwood',[{id:'timber',name:'Timber & Stone',price:0,keep:true,blurb:'Cedar over a stone plinth, a steep shingled roof over the trusses, the stone chimney.'},
 {id:'charred',name:'Charred Cabin',price:1100000,blurb:'Shou sugi ban black timber, a black standing-seam roof, the windows framed in copper.',build:extRedwoodBlack},
 {id:'pavilion',name:'Glass Pavilion',price:1500000,blurb:'Stone walls and a thin flat roof floating on a band of clerestory light, deep eaves all round.',build:extRedwoodPavilion}]);
extRegister('mesa',[{id:'adobe',name:'Adobe Hacienda',price:0,keep:true,blurb:'Thick earth-colored walls with soft parapets, timber vigas through them, a carved door, a court of olives.'},
 {id:'modern',name:'Desert Modern',price:6000000,blurb:'White plaster two floors high under a thin flat roof that runs out five metres, a corten band at the floor and a corten screen at the door.',build:extMesaModern},
 {id:'pueblo',name:'Pueblo Revival',price:8000000,blurb:'Adobe two floors high, a third tier stepped back over the back rooms, ladders, vigas, deep-set windows.',build:extMesaPueblo}]);
/* ---- their interiors: rooms with one purpose each, five designers apiece, the first included ---- */
Object.assign(INT_PLANS,{
 ranch:{tier:1,clear:[0,0,4],styles:['alpine','scandi','milano','industrial','coastal'],zones:[
  {t:'lounge',x:-11,z:1.8,f:-IP/2,ch:4.2},{t:'tvw',x:-14.28,z:1.8,f:IP/2,h:2.45},
  {t:'kitchen',x:-6.5,z:-8},{t:'bar',x:-6.5,z:-4.9,ch:4.2},{t:'dine',x:-12,z:-4.6,ch:4.2},
  {t:'console',x:4.4,z:4.6,f:-IP/2},{t:'acc',x:3.4,z:-6.4},{t:'art',x:1.5,z:-8,y:2.3,size:'big'},{t:'art',x:4.86,z:-5,f:-IP/2,y:2.3,n:0},{t:'plant',x:-14.2,z:7.2},{t:'plant',x:3.9,z:7.2},
  {t:'bed',x:8.8,z:-6.3,ch:4.2,nx:1},{t:'nook',x:10,z:5.6},{t:'dress',x:14.55,z:2.6,f:-IP/2},{t:'art',x:8.8,z:-8,y:3.05,n:1},
  {t:'patio',x:-7,z:9.4},{t:'patio',x:7,z:9.4}]},
 redwood:{tier:1,clear:[0,0,4],styles:['scandi','alpine','boho','industrial','zen'],zones:[
  {t:'lounge',x:-12,z:3,f:-IP/2,ch:7},{t:'tvw',x:-16.28,z:3,f:IP/2,h:2.6},
  {t:'kitchen',x:-12.5,z:-10},{t:'bar',x:-12.5,z:-7,ch:3.4},{t:'media',x:-2.6,z:-9.75,ch:3.4},
  {t:'dine',x:9.5,z:4.2,ch:7},{t:'music',x:14.6,z:-6.6,f:-IP/2},{t:'console',x:16.72,z:4,f:-IP/2},{t:'art',x:16.98,z:4,f:-IP/2,y:2.6,size:'big'},
  {t:'acc',x:-7.5,z:-2.4},{t:'plant',x:-16.2,z:9},{t:'plant',x:16.2,z:9},{t:'plant',x:5.4,z:-9.4},
  {t:'bed',x:-9.5,z:-7.4,y:3.71,ch:7,nx:1},{t:'dress',x:-1.6,z:-9.75,y:3.71},{t:'nook',x:3.2,z:-7.6,y:3.71},{t:'art',x:-9.5,z:-10,y:5.9,n:1},
  {t:'patio',x:-8,z:11.4},{t:'patio',x:8,z:11.4}]},
 mesa:{tier:2,clear:[0,0,4],styles:['milano','gallery','zen','boho','future'],zones:(({GH:G,UY:U,UH:T})=>[
  /* the great room, open to the vigas two floors up */
  {t:'lounge',x:-6.5,z:5,ch:T},{t:'lounge',x:6.5,z:5,ch:T},{t:'console',x:0,z:-9.6},{t:'art',x:-4.5,z:-9.87,y:2.3,size:'big'},{t:'art',x:4.5,z:-9.87,y:2.3,size:'big',n:1},
  {t:'acc',x:-8,z:-8.4,k:'pair'},{t:'acc',x:8,z:-8.4,k:'pair'},{t:'plant',x:-11.2,z:11},{t:'plant',x:11.2,z:11},
  /* downstairs west the master suite, east the kitchen and the table */
  {t:'bed',x:-20,z:-7.3,ch:G,nx:1},{t:'dress',x:-25.55,z:2,f:IP/2},{t:'nook',x:-19,z:8.4},{t:'art',x:-12.14,z:-4,f:-IP/2,y:2.3,n:2},{t:'art',x:-20,z:-9.87,y:3,n:3},
  {t:'kitchen',x:20,z:-9.87},{t:'bar',x:20,z:-6.9,ch:G},{t:'dine',x:19,z:4.5,ch:G},{t:'dinex',x:25.55,z:-1,f:-IP/2},{t:'art',x:12.14,z:-4,f:IP/2,y:2.3,n:3},
  /* downstairs behind: the spa, the library, the TV and games room, the cellar */
  {t:'spa',x:-19.5,z:-17},{t:'well',x:-19.5,z:-21.6},{t:'ceil',x:-19.5,z:-16,ch:G,kind:'B'},{t:'art',x:-25.99,z:-16,f:IP/2,y:2.3,n:4},
  {t:'library',x:-6.5,z:-21.75},{t:'office',x:-12.72,z:-15.5,f:IP/2},{t:'ceil',x:-6.5,z:-16,ch:G,kind:'B'},{t:'art',x:-.13,z:-15,f:-IP/2,y:2.3,n:0},
  {t:'media',x:6.5,z:-21.75,ch:G},{t:'game',x:5.5,z:-13.8},{t:'art',x:12.86,z:-16,f:-IP/2,y:2.3,n:1},
  {t:'wine',x:20,z:-21.75},{t:'nook',x:20,z:-14,f:IP},{t:'art',x:25.99,z:-16,f:-IP/2,y:2.3,n:2},
  /* the gallery */
  {t:'art',x:0,z:-9.87,y:U+2.2,size:'big',n:1},{t:'plant',x:-11.2,z:-9.2,y:U},
  /* upstairs at the front: two guest suites, each out onto its balcony */
  {t:'bed',x:-19,z:-7.3,y:U,ch:T},{t:'nook',x:-19,z:8.4,y:U},{t:'dress',x:-25.55,z:2,y:U,f:IP/2},{t:'art',x:-12.14,z:0,f:-IP/2,y:U+2.3,n:4},{t:'art',x:-19,z:-9.87,y:U+3,n:0},{t:'patio',x:-19,z:13.6,y:U},
  {t:'bed',x:19,z:-7.3,y:U,ch:T},{t:'nook',x:19,z:8.4,y:U},{t:'dress',x:25.55,z:2,y:U,f:-IP/2},{t:'art',x:12.14,z:0,f:IP/2,y:U+2.3,n:1},{t:'art',x:19,z:-9.87,y:U+3,n:2},{t:'patio',x:19,z:13.6,y:U},
  /* upstairs behind: the gym, two bedrooms, a family room */
  {t:'gym',x:-19.5,z:-21.4,y:U},{t:'tvw',x:-25.88,z:-16,f:IP/2,h:U+1.9},{t:'plant',x:-13.9,z:-10.9,y:U},
  {t:'bed',x:-6.5,z:-19.4,y:U,ch:T},{t:'dress',x:-12.55,z:-14,y:U,f:IP/2},{t:'art',x:-6.5,z:-21.99,y:U+3,n:3},
  {t:'lounge',x:6.5,z:-17.5,y:U,ch:T,f:IP},{t:'tvw',x:6.5,z:-21.88,h:U+1.7},{t:'plant',x:12.2,z:-21.2,y:U},
  {t:'bed',x:19.5,z:-19.4,y:U,ch:T},{t:'nook',x:19.5,z:-12.2,y:U,f:IP},{t:'art',x:25.99,z:-16,f:-IP/2,y:U+2.3,n:4},
  /* the terrace */
  {t:'patio',x:-15,z:13.6},{t:'patio',x:15,z:13.6}])(MESA)}});
