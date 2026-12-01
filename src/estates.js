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
 /* Mesa Vista: a long low house of plaster and limestone under timber vigas, a great room between two wings, four rooms behind, a pool on the terrace over the desert. */
 mesa(){const K=tplKit(),W=52,H=5.2,F=12,B=-22,D=F-B,cz=(F+B)/2,Z0=F+10;
   K.floor(W,D,0,cz,worldMat({map:finTex('limestone'),color:0xe8dcc6,roughness:.45},1.2));K.ceilP(W,D,0,H,cz,K.ceil);
   K.wall(W,H,0,B,0,K.white);K.wall(D,H,-W/2,cz,Math.PI/2,K.white);K.wall(D,H,W/2,cz,-Math.PI/2,K.white);K.glassWall(-W/2,W/2,F,H,4);
   const doors=[-15.5,-10,10,15.5];tplBands(K,K.white,'z',-10,-W/2,W/2,[[0,2.6,doors.map(c=>[c,1.6])],[2.6,H,null]]);doors.forEach(c=>K.door(c,-10,0,1.6,2.6));
   [-13,0,13].forEach(x=>K.box(K.white,.25,H,12,x,H/2,-16));
   [-1,1].forEach(s=>{tplBands(K,K.white,'x',s*12,-10,F,[[0,3,[[4,4]]],[3,H,null]]);K.door(s*12,4,Math.PI/2,4,3);});
   for(let x=-10.5;x<=10.6;x+=2.1)K.box(K.deck,.26,.3,22,x,H-.15,1);
   K.spots([-8,-3,3,8],[-6,0,6],H-.01);K.spots([-19,19],[-5,1,7],H-.01);K.spots([-19.5,-6.5,6.5,19.5],[-16],H-.01);K.turntable(3.6);
   /* the terrace: a pool along it, the desert past the rail */
   K.box(K.stone,W+8,.2,9,0,-.1,F+4.5);const pool=new THREE.Mesh(new THREE.PlaneGeometry(20,3.2),new THREE.MeshStandardMaterial({color:0x0a5a6a,emissive:0x0aa0b8,emissiveIntensity:.55,roughness:.05,metalness:.3}));
   pool.rotation.x=-Math.PI/2;pool.position.set(0,.02,F+5);world.add(pool);K.box(K.frame,20.3,.06,.15,0,.04,F+3.35);K.box(K.frame,20.3,.06,.15,0,.04,F+6.65);
   K.rail(-W/2-4,W/2+4,Z0);tplBluff(K,-W/2-80,W/2+80,B-30,Z0,0xd8b07a);K.flush();VIEW_BUILD.desert(Z0);
   gLight(0,H-.6,1,0xfff0dc,.6,26);[-19,19].forEach(x=>gLight(x,H-.6,1,0xfff0dc,.4,18));gLight(0,H-.6,-16,0xfff0dc,.4,32);sun.position.set(-20,30,60);sun.target.position.set(0,0,0);}});
[{id:'ranch',name:'Aspen Ridge Ranch',price:1750000,theme:'chalet',cam:{r:7,h:2.3,ly:.5,win:{p:[1.6,1.7,7.3],yaw:0,pitch:.03,fov:64}},
  blurb:'A long cedar-and-stone ranch on a ridge in the Alps: one room under timber beams round a fieldstone fireplace, a kitchen and table at the back, a bedroom wing, glass all along a deck over the peaks. Comes furnished in Alpine Lodge.'},
 {id:'redwood',name:'Redwood Retreat',price:4000000,theme:'panorama',cam:{r:8,h:2.6,ly:.8,win:{p:[1.6,1.7,9.3],yaw:0,pitch:.06,fov:64}},
  blurb:'Timber trusses seven metres up and a wall of glass onto the pines: a stone chimney with the fire lit, a sleeping gallery up an open stair, a kitchen and a TV den beneath it. Comes furnished in Nordic Calm.'},
 {id:'mesa',name:'Mesa Vista',price:30000000,theme:'desert',cam:{frame:true,cx:0,cz:1,r:12,minR:5,h:3.4,nearH:1.8,ly:.9,near:.6,fov:60,yaw0:2.7,sway:.4,arc:1.1,box:[-11.4,11.4,-9.4,11.4],win:{p:[0,1.7,11.3],yaw:0,pitch:.03,fov:66}},
  blurb:'A desert compound of plaster and limestone under timber vigas: a great room between a master suite and a kitchen wing, a spa, a study, a TV and games room and a wine room behind, a pool on the terrace over the mesas. Comes furnished in Milano Modern.'},
 {id:'azur',name:'Maison Azur',price:60000000,theme:'riviera',cam:{frame:true,cx:0,cz:2,r:14,minR:5,h:4.5,nearH:2,ly:1.1,near:.6,fov:62,yaw0:2.75,sway:.4,arc:1.1,box:[-16,16,-4.6,13],win:{p:[0,1.7,13.3],yaw:0,pitch:.04,fov:66}},
  blurb:'A clifftop villa over the Mediterranean: a ten-metre marble salon behind a wall of glass, a grand stair to a gallery, two wings of two floors and eight rooms behind - dining, a TV and games wing, a cellar, a library, a spa, five bedrooms - and an infinity pool over the sea. Comes furnished in Riviera Palazzo.'}
].forEach(g=>{const i=GARAGES.findIndex(x=>!x.tpl&&x.id!=='service'&&x.price>g.price);GARAGES.splice(i<0?GARAGES.length:i,0,g);});
Object.assign(GARAGE_INCOME,{ranch:13000,redwood:30000,mesa:225000,azur:450000});
Object.assign(ROOMS,{ranch:[30,16,4.2],redwood:[34,20,7],mesa:[52,34,5.2],azur:[76,44,10]});Object.assign(ROOM_CZ,{mesa:-5,azur:-8});
Object.assign(FREE_BOX,{ranch:[-14.7,14.7,-7.7,14,4],redwood:[-16.7,16.7,-9.7,16,6.8],mesa:[-25.7,25.7,-21.7,21,5],azur:[-37.7,37.7,-29.7,25,9.8]});
Object.assign(WX_ROOMS,{ranch:{dry:[[-15.4,15.4,-8.4,8.4,6]],low:-10,near:24},redwood:{dry:[[-17.4,17.4,-10.4,10.4,9]],low:-10,near:26},
  mesa:{dry:[[-26.4,26.4,-22.4,12.4,7]],low:-10,near:44},azur:{dry:[[-38.4,38.4,-30.4,14.4,11]],low:-10,near:56}});
Object.assign(BATH_AT,{ranch:{x:13.2,z:-6.5,style:'stone'},redwood:{x:-15.2,y:3.71,z:-7,ry:Math.PI/2,style:'stone'},mesa:{x:-24.2,z:-8.4,style:'white'},azur:{x:-35.2,y:5,z:-9.6,style:'marble'}});
Object.assign(EXT_CAM,{ranch:{c:[0,2,0],r:42,p:.15,yaw:.55},redwood:{c:[0,3.4,0],r:50,p:.15,yaw:.55},mesa:{c:[0,2.4,-5],r:74,p:.16,yaw:.55},azur:{c:[0,4.6,-8],r:108,p:.17,yaw:.55}});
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
/* Adobe Hacienda: thick earth-colored walls with soft parapets, timber vigas through the walls, a carved door, a courtyard of olives */
function extMesaAdobe(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,H=5.2,E=K.E,ad=XM.M({color:0xcf9e6e,roughness:.95}),vg=XM.timber;
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(ad,x0-E,x1+E,0,H+.8);W.wall(ad,z0-.03,z1+.03,0,H+.8);Ed.wall(ad,z0-.03,z1+.03,0,H+.8);
  for(let u=x0+1.5;u<x1;u+=2.2)N.bx(vg,.26,.26,1.1,u,H-.4,E+.5);for(let u=z0+1.5;u<z1;u+=2.2){W.bx(vg,.26,.26,1.1,u,H-.4,E+.5);Ed.bx(vg,.26,.26,1.1,u,H-.4,E+.5);}
  N.door(XM.M({color:0x5a3622,roughness:.6}),0,2.4,3,{frame:vg});[-17,-8,8,17].forEach(u=>N.win(u,1.2,1.6,1.8,{frame:vg,sillM:vg}));[W,Ed].forEach(S=>[-16,-4,6].forEach(u=>S.win(u,1.2,1.6,1.8,{frame:vg,sillM:vg})));
  K.flat(x0+.3,x1-.3,z0+.3,z1-.3,H,.3,null,ad,XM.roofTop);estGround(K,XM,EST_MESA_GROUND);}
/* Desert Modern: white plaster boxes under a thin flat roof that runs out five metres, a corten fascia and a corten screen at the door */
function extMesaModern(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,H=5.2,E=K.E,wh=XM.M({color:0xf2efe8,roughness:.7}),co=XM.M({color:0x8a4a2a,roughness:.8,metalness:.2});
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(wh,x0-E,x1+E,0,H);W.wall(wh,z0-.03,z1+.03,0,H);Ed.wall(wh,z0-.03,z1+.03,0,H);
  N.door(XM.M({color:0x2a2622,roughness:.5}),0,2,3,{frame:XM.black});N.bx(co,4,H,.1,-3.5,H/2,E+1.2);[-16,14].forEach(u=>N.win(u,.6,10,3.4,{frame:XM.black,mx:5,sill:false}));[W,Ed].forEach(S=>S.win(-6,.6,12,3.4,{frame:XM.black,mx:6,sill:false}));
  K.flat(x0,x1,z0,z1,H,.36,[5,5,3,3],co,XM.roofTop);estGround(K,XM,EST_MESA_GROUND);}
/* Pueblo Revival: adobe stepped up in two tiers, a second storey of earth over the back rooms, ladders, vigas and deep-set windows */
function extMesaPueblo(K,XM,gid){const x0=-26,x1=26,z0=-22,z1=12,H=5.2,E=K.E,ad=XM.M({color:0xc4905e,roughness:.95}),vg=XM.timber;
  const {N,W,E:Ed}=xSides(K,x0,x1,z0,z1);N.wall(ad,x0-E,x1+E,0,H+.6);W.wall(ad,z0-.03,z1+.03,0,H+.6);Ed.wall(ad,z0-.03,z1+.03,0,H+.6);K.flat(x0+.3,x1-.3,z0+.3,z1-.3,H,.3,null,ad,XM.roofTop);
  K.box(ad,30,3.4,10,0,H+1.7,-16.5);K.box(ad,30.4,.5,10.4,0,H+3.65,-16.5);K.box(ad,12,2.8,7,-6,H+3.4+1.4+.3,-17);
  for(let u=-13;u<=13;u+=2.2)K.box(vg,.24,.24,1,u,H+3,-22.2);[-8,0,8].forEach(u=>K.box(XM.glow,1.2,1.4,.06,u,H+1.8,-22.05));
  [[-17,-23],[10,-11.6]].forEach(([x,z])=>[-.35,.35].forEach(d=>K.box(vg,.1,4.4,.1,x+d,H+1.2,z)));
  N.door(XM.M({color:0x3a6a8a,roughness:.6}),0,1.8,2.6,{frame:vg});[-18,-9,9,18].forEach(u=>N.win(u,1.2,1.4,1.6,{frame:vg,sillM:vg}));estGround(K,XM,EST_MESA_GROUND);}
Object.assign(GARAGE_EXTERIOR,{ranch:extRanchStone,redwood:extRedwoodTimber,mesa:extMesaAdobe});
extRegister('ranch',[{id:'stone',name:'Stone & Cedar',price:0,keep:true,blurb:'Cedar boards on a fieldstone plinth, a low standing-seam roof under snow, the stone chimney of the fire inside.'},
 {id:'barn',name:'Modern Barn',price:420000,blurb:'Black boards top to toe under a steep black metal roof, tall glazed slots, a pale oak door.',build:extRanchBarn},
 {id:'prairie',name:'Prairie',price:480000,blurb:'Long brick walls under one deep flat roof reaching out past every side, a band of bronze windows, a brick chimney.',build:extRanchPrairie}]);
extRegister('redwood',[{id:'timber',name:'Timber & Stone',price:0,keep:true,blurb:'Cedar over a stone plinth, a steep shingled roof over the trusses, the stone chimney.'},
 {id:'charred',name:'Charred Cabin',price:1100000,blurb:'Shou sugi ban black timber, a black standing-seam roof, the windows framed in copper.',build:extRedwoodBlack},
 {id:'pavilion',name:'Glass Pavilion',price:1500000,blurb:'Stone walls and a thin flat roof floating on a band of clerestory light, deep eaves all round.',build:extRedwoodPavilion}]);
extRegister('mesa',[{id:'adobe',name:'Adobe Hacienda',price:0,keep:true,blurb:'Thick earth-colored walls with soft parapets, timber vigas through them, a carved door, a court of olives.'},
 {id:'modern',name:'Desert Modern',price:6000000,blurb:'White plaster under a thin flat roof that runs out five metres, a corten fascia and a corten screen at the door.',build:extMesaModern},
 {id:'pueblo',name:'Pueblo Revival',price:8000000,blurb:'Adobe stepped up in two tiers, an earth upper storey over the back rooms, ladders, vigas, deep-set windows.',build:extMesaPueblo}]);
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
 mesa:{tier:2,clear:[0,0,4],styles:['milano','gallery','zen','boho','future'],zones:[
  {t:'lounge',x:-6.5,z:5,ch:5.2},{t:'lounge',x:6.5,z:5,ch:5.2},{t:'console',x:0,z:-9.6},{t:'art',x:-4.5,z:-9.87,y:2.5,size:'big'},{t:'art',x:4.5,z:-9.87,y:2.5,size:'big',n:1},
  {t:'acc',x:-8,z:-8.4,k:'pair'},{t:'acc',x:8,z:-8.4,k:'pair'},{t:'plant',x:-11.2,z:11},{t:'plant',x:11.2,z:11},
  {t:'bed',x:-20,z:-7.3,ch:5.2,nx:1},{t:'dress',x:-25.55,z:2,f:IP/2},{t:'nook',x:-19,z:8.4},{t:'art',x:-12.14,z:-4,f:-IP/2,y:2.4,n:2},{t:'art',x:-20,z:-9.87,y:3.1,n:3},
  {t:'kitchen',x:20,z:-9.87},{t:'bar',x:20,z:-6.9,ch:5.2},{t:'dine',x:19,z:4.5,ch:5.2},{t:'dinex',x:25.55,z:-1,f:-IP/2},{t:'art',x:12.14,z:-4,f:IP/2,y:2.4,n:3},
  {t:'spa',x:-19.5,z:-17},{t:'well',x:-19.5,z:-21.6},{t:'ceil',x:-19.5,z:-16,ch:5.2,kind:'B'},{t:'art',x:-25.99,z:-16,f:IP/2,y:2.4,n:4},
  {t:'library',x:-6.5,z:-21.75},{t:'office',x:-12.72,z:-15.5,f:IP/2},{t:'ceil',x:-6.5,z:-16,ch:5.2,kind:'B'},{t:'art',x:-.13,z:-15,f:-IP/2,y:2.4,n:0},
  {t:'media',x:6.5,z:-21.75,ch:5.2},{t:'game',x:5.5,z:-13.8},{t:'art',x:12.86,z:-16,f:-IP/2,y:2.4,n:1},
  {t:'wine',x:20,z:-21.75},{t:'nook',x:20,z:-14,f:IP},{t:'art',x:25.99,z:-16,f:-IP/2,y:2.4,n:2},
  {t:'patio',x:-15,z:13.6},{t:'patio',x:15,z:13.6}]}});
