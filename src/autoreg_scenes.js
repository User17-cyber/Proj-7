/* ---- Autostrada regions: what stands beside the road in each one ----
   A builder lays its scenery into one 800 m block g (local z 0..AU_BL): r is the block's
   seeded random, gi which of the three block variants it is, night how lit the windows
   are (0 day .. 1 night). Right of the road starts past the barrier; left starts beyond
   the other carriageway (auX). Everything is instanced (fxI) and shares its geometry. */
const AUG={},aug=(k,f)=>AUG[k]||(AUG[k]=f());
const auS=r=>r()<.5?-1:1,auX=(r,s,a,b)=>s>0?WALL.infinite+a+r()*(b-a):-(31+a+r()*(b-a)),auPick=(r,a)=>a[(r()*a.length)|0];
const auBoxG=()=>aug('box',()=>new THREE.BoxGeometry(1,1,1).translate(0,.5,0)),auBallG=()=>aug('ball',()=>new THREE.SphereGeometry(1,14,10)),
  auRoofG=()=>aug('roof',()=>new THREE.ConeGeometry(.72,1,4).rotateY(Math.PI/4).translate(0,.5,0)),auConeG=()=>aug('cone',()=>new THREE.ConeGeometry(1,1,8).translate(0,.5,0)),
  auCylG=()=>aug('cyl',()=>new THREE.CylinderGeometry(1,1,1,12).translate(0,.5,0)),auFlatG=()=>aug('flat',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2));
const auFlatM=c=>tdM(c,{roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});   // patches laid on the ground
/* walls with windows: the first map tints with the house's colour, the second lights only the lit windows */
function auWinM(k,nx,ny,lit,night){const T=tdTex('auwin'+k,()=>{const mk=em=>canvasTex(128,128,g=>{g.fillStyle=em?'#000':'#fff';g.fillRect(0,0,128,128);const w=128/nx,h=128/ny;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const on=((x*37+y*61+nx*7)%100)/100<lit;g.fillStyle=on?'#ffd08a':em?'#000':'#4a4a52';g.fillRect(x*w+w*.28,y*h+h*.25,w*.44,h*.5);}},1,1);return [mk(0),mk(1)];});
  return tdM(0xffffff,{map:T[0],emissive:0xffffff,emissiveMap:T[1],emissiveIntensity:.05+night*.95,roughness:.85});}
/* houses: [x,z,w,h,d,colour,roof colour or null for a flat roof, ry] */
function auHouses(g,list,win){if(!list.length)return;fxI(g,auBoxG(),win,list.map(a=>[a[0],a[8]||0,a[1],a[7]||0,a[2],a[3],a[4],a[5]]),true);
  const roofs=list.filter(a=>a[6]!=null);if(roofs.length)fxI(g,auRoofG(),tdM(0xffffff,{roughness:.8}),roofs.map(a=>[a[0],(a[8]||0)+a[3],a[1],a[7]||0,a[2]*1.02,Math.min(a[2],a[4])*.38,a[4]*1.02,a[6]]),true);}
const auTrees=(g,list,trunk,crown)=>{fxI(g,aug('trunk',()=>new THREE.CylinderGeometry(1,1,1,6,1,true).translate(0,.5,0)),tdM(trunk,{roughness:1}),list.map(a=>[a[0],0,a[1],0,Math.min(.45,a[2]*.2),a[3],Math.min(.45,a[2]*.2)]));fxI(g,aug('crown',()=>new THREE.SphereGeometry(1,8,6)),tdM(0xffffff,{roughness:1}),list.map(a=>[a[0],a[3]+a[4]*.5,a[1],a[6]||0,a[2],a[4],a[2]*(a[5]||1),crown]),true);};
const auPalms=(g,list,trunk,frond)=>{fxI(g,aug('palmT',()=>new THREE.CylinderGeometry(.16,.3,7.5,6).translate(0,3.75,0)),tdM(trunk,{roughness:1}),list.map(a=>[a[0],0,a[1],0,1,a[2],1]));
  fxI(g,aug('palmF',()=>frondGeo().clone().translate(0,7.4,0)),tdM(frond,{roughness:1}),list.map(a=>[a[0],0,a[1],a[3]||0,a[2]]));};
const AU_SCENES={
/* the woods of the Appennino: firs either side, as the old road had */
firs(g,r){const L=[];for(let k=0;k<140;k++){const s=auS(r),sc=.7+r()*.9;L.push([auX(r,s,4,80),0,r()*AU_BL,r()*6,sc,sc*(.9+r()*.3),sc,auPick(r,[0x1d3a22,0x22422a,0x18321c,0x2a4a2a])]);}
  fxI(g,aug('fir',()=>firGeo(false).translate(0,3.6,0)),tdM(0xffffff,{roughness:1}),L,true);fxI(g,aug('firT',()=>new THREE.CylinderGeometry(.18,.26,1.6,6).translate(0,.8,0)),tdM(0x3a2a1a,{roughness:1}),L.map(a=>[a[0],0,a[2],0,a[4],1,a[4]]));},
/* Val d'Orcia: vineyards in rows, cypress avenues up to the farms, olive groves, a hill town with its tower */
vines(g,r,gi,night){const rows=[],cy=[],ol=[],hs=[],hay=[];
  for(let p=0;p<8;p++){const s=auS(r),x0=auX(r,s,6,150),z0=r()*(AU_BL-70),n=8+(r()*9|0),len=30+r()*55;for(let k=0;k<n;k++)rows.push([x0+s*len/2,0,z0+k*2.8,0,len,1.2,.55,auPick(r,[0x3e5a2a,0x4a6a2e,0x56702e])]);}
  for(let a=0;a<2;a++){const s=auS(r),z=r()*AU_BL,x1=s*(90+r()*90);for(let x=s*(WALL.infinite+8);Math.abs(x)<Math.abs(x1);x+=s*11)[-4,4].forEach(o=>cy.push([x,0,z+o,0,1.1,9+r()*3,1.1]));hs.push([x1+s*8,z,14,7,10,0xe8d0a8,0xa8483a,r()*.4]);}
  for(let p=0;p<3;p++){const s=auS(r),x0=auX(r,s,20,180),z0=r()*(AU_BL-60);for(let i=0;i<5;i++)for(let j=0;j<6;j++)ol.push([x0+s*i*9+(r()-.5)*2,z0+j*9+(r()-.5)*2,2.4+r()*.8,1.6,2.2,1.2,r()*6]);}
  for(let k=0;k<14;k++){const s=auS(r),x=auX(r,s,20,120),z=r()*AU_BL;hay.push([x,.8,z,r()*3,.8,.9,.8,0xc8a050,0,Math.PI/2]);}
  if(gi!==1){const s=gi?1:-1,cx=s*(170+r()*60),cz=200+r()*400;fxI(g,auBallG(),tdM(0x8a9a5a,{roughness:1}),[[cx,-14,cz,0,70,30,60]]);
    for(let k=0;k<16;k++){const a=r()*6.28,d=r()*34;hs.push([cx+Math.cos(a)*d,cz+Math.sin(a)*d,7+r()*6,6+r()*5,7+r()*5,auPick(r,[0xe8d4b0,0xd8b888,0xe0c090,0xf0e0c8]),0xa8483a,r()*.5,12]);}
    hs.push([cx,cz,5,24,5,0xd8c098,0x8a4a3a,0,14]);}
  fxI(g,auBoxG(),tdM(0xffffff,{roughness:1}),rows);fxI(g,auConeG(),tdM(0x2a4a26,{roughness:1}),cy,true);
  auTrees(g,ol,0x5a4a3a,0x7a8a5a);fxI(g,aug('bale',()=>new THREE.CylinderGeometry(1,1,1.4,12)),tdM(0xffffff,{roughness:1}),hay,true);auHouses(g,hs,auWinM('tus',3,2,.5,night));},
/* the Po valley in the fog: a patchwork of fields, rows of poplars, farmsteads with their silos, a canal */
plain(g,r,gi,night){const F=[],pop=[],bale=[],hs=[],silo=[];
  for(let k=0;k<16;k++){const s=auS(r),w=60+r()*120,d=60+r()*180;F.push([s>0?WALL.infinite+6+w/2+r()*240:-(33+w/2+r()*240),.05,r()*AU_BL,0,w,1,d,auPick(r,[0x5a4632,0xc8b060,0x5a7a34,0x8a9a4a,0x6a5a3a])]);}
  for(let l=0;l<5;l++){const s=auS(r),z=r()*AU_BL,x0=auX(r,s,10,60),n=8+(r()*12|0);for(let k=0;k<n;k++)pop.push([x0+s*k*7,z+(r()-.5),1.2+r()*.3,2,6+r()*2,1,0]);}
  for(let l=0;l<3;l++){const s=auS(r),x=auX(r,s,30,200),z0=r()*AU_BL;for(let k=0;k<12;k++)pop.push([x+(r()-.5),z0+k*7,1.2+r()*.3,2,6+r()*2,1,0]);}
  for(let k=0;k<24;k++){const s=auS(r);bale.push([auX(r,s,15,200),.85,r()*AU_BL,r()*3,.85,1.4,.85,0xd8b050,0,Math.PI/2]);}
  for(let f=0;f<2;f++){const s=f?1:-1,x=s*(70+r()*120),z=150+r()*500;hs.push([x,z,30,10,14,0xc8a87a,0xa8503a,0],[x+s*22,z-18,14,8,10,0xe8dcc0,0xa8503a,Math.PI/2],[x-s*4,z+22,18,6,10,0xb89878,0x8a4a3a,0]);
    for(let k=0;k<3;k++)silo.push([x+s*(10+k*7),0,z-30,0,3,18,3]);}
  fxI(g,auFlatG(),auFlatM(0xffffff),F);auTrees(g,pop,0x6a6a5a,0x5a7a3a);fxI(g,aug('bale',()=>new THREE.CylinderGeometry(1,1,1.4,12)),tdM(0xffffff,{roughness:1}),bale,true);
  fxI(g,auCylG(),tdM(0xc8ccd0,{roughness:.5,metalness:.4}),silo,true);fxI(g,aug('dome',()=>new THREE.SphereGeometry(1,12,8,0,6.29,0,Math.PI/2)),tdM(0xc8ccd0,{roughness:.5,metalness:.4}),silo.map(a=>[a[0],18,a[2],0,3,2,3]));
  auHouses(g,hs,auWinM('farm',4,2,.3,night));const can=new THREE.Mesh(new THREE.PlaneGeometry(7,AU_BL).rotateX(-Math.PI/2),tdM(0x4a6a72,{roughness:.1,metalness:.3,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));can.position.set(WALL.infinite+16,.06,AU_BL/2);g.add(can);},
/* Campania by night: lit towns under the umbrella pines, a domed church, the lamps of the streets */
town(g,r,gi,night){const hs=[],pin=[],lamp=[];
  for(let c=0;c<4;c++){const s=c%2?1:-1,cx=auX(r,s,45,150),cz=r()*AU_BL;for(let k=0;k<14;k++){const w=8+r()*6,x=cx+(r()-.5)*70;hs.push([s>0?Math.max(x,WALL.infinite+6+w*.75):Math.min(x,-(32+w*.75)),cz+(r()-.5)*90,w,6+r()*9,8+r()*5,auPick(r,[0xf0e4cc,0xe8c890,0xe8b8a0,0xf4f0e8,0xd8c0a0]),null,(r()<.5?0:Math.PI/2)]);}}
  for(let k=0;k<26;k++){const s=auS(r);pin.push([auX(r,s,6,120),r()*AU_BL,4.5+r()*1.5,8+r()*3,1.5+r()*.5,1]);}
  for(let z=10;z<AU_BL;z+=36)lamp.push([WALL.infinite+22,4.5,z,0,.4]);
  if(gi===1){const s=-1,x=-(70+r()*40),z=300+r()*200;hs.push([x,z,16,12,26,0xf2ead8,null,0]);fxI(g,auCylG(),tdM(0xf2ead8,{roughness:.7}),[[x,12,z,0,6,5,6]]);
    fxI(g,aug('dome',()=>new THREE.SphereGeometry(1,12,8,0,6.29,0,Math.PI/2)),tdM(0x6a8aa8,{roughness:.4,metalness:.3}),[[x,17,z,0,6.2,6,6.2]]);}
  auHouses(g,hs,auWinM('town',3,3,.45,night));auTrees(g,pin,0x5a4a3a,0x2f4a2a);fxI(g,auBallG(),fxGlow(0xffc87a),lamp);fxI(g,auBoxG(),tdM(0x2a2a2e),lamp.map(a=>[a[0],0,a[2],0,.12,4.5,.12]));},
/* the Cinque Terre: villages in bright colours stacked up the slope, terraces, boats at the shore */
villages(g,r,gi,night){const hs=[],ter=[],boat=[],rock=[];const cols=[0xe8a060,0xe8d070,0xd86a5a,0x9ac8c0,0xf0e0c8,0xe89a8a,0xc8d890];
  for(let v=0;v<(gi===1?1:2);v++){const cz=120+r()*560;for(let j=0;j<6;j++){const x=-(38+j*11),y=j*5.5;ter.push([x,0,cz,0,11,y+.2,70+r()*20,0x6a6a4a]);
      for(let k=0;k<6;k++)hs.push([x+(r()-.5)*3,cz-30+k*11+(r()-.5)*3,7+r()*3,9+r()*6,8+r()*2,auPick(r,cols),0x4a4a52,0,y]);}}
  for(let t=0;t<6;t++){const z0=r()*AU_BL;for(let j=0;j<5;j++)ter.push([-(36+j*10),0,z0,0,10,j*4+.4,40,0x5a6a32]);}
  for(let k=0;k<10;k++)boat.push([82+r()*90,.4,r()*AU_BL,(r()-.5)*.6,2.2,1,6,auPick(r,[0x2a6ab0,0xd8402a,0xf2f2ea,0x3a8a4a])]);
  for(let k=0;k<40;k++){const sc=1+r()*3;rock.push([73+r()*6,sc*.2,r()*AU_BL,r()*6,sc,sc*.7,sc]);}
  fxI(g,auBoxG(),tdM(0xffffff,{roughness:1}),ter,true);auHouses(g,hs,auWinM('cinq',3,3,.35,night));fxI(g,auBoxG(),tdM(0xffffff,{roughness:.6}),boat);
  fxI(g,auBoxG(),tdM(0xf2f2ea,{roughness:.6}),boat.map(a=>[a[0],a[1]+1,a[2]-1,a[3],1.4,1,2]));fxI(g,new THREE.DodecahedronGeometry(1,0),tdM(0x7a7060,{roughness:1,flatShading:true}),rock);},
/* the port of Genoa: container stacks on the quay, cranes over the water, ships alongside, the Lanterna */
port(g,r,gi,night){const ct=[],leg=[],beam=[],hull=[],top=[],shed=[];const cols=[0xc8281e,0x1e4fd0,0x2a8a4a,0xe8a020,0x8a8a90,0xd86a2a,0x5a3a8a,0xe8e8e8];
  for(let b=0;b<6;b++){const x0=26+r()*50,z0=r()*(AU_BL-90);for(let i=0;i<3;i++)for(let j=0;j<6;j++){const n=1+(r()*4|0);for(let t=0;t<n;t++)ct.push([x0+i*2.7,t*2.65,z0+j*13,0,2.5,2.6,12.2,auPick(r,cols)]);}}
  for(let c=0;c<3;c++){const z=80+c*260+r()*60,col=c%2?0x1e4fd0:0xc8281e;[[100,-9],[100,9],[124,-9],[124,9]].forEach(([x,o])=>leg.push([x,0,z+o,0,1.6,46,1.6,col]));beam.push([112,44,z,0,30,3,22,col],[150,40,z,0,60,2.4,3,col]);}
  if(gi!==2){const z=200+r()*300;hull.push([152,-2,z,0,26,13,190,auPick(r,[0x2a2a3a,0x8a2a22,0x1a3a6a])]);top.push([152,11,z-80,0,22,14,16,0xf2f2ea]);
    for(let i=0;i<4;i++)for(let j=0;j<9;j++)ct.push([140+i*7,11+((i+j)%3)*2.6,z-60+j*14,0,6.5,2.6,12.5,auPick(r,cols)]);}
  for(let k=0;k<4;k++){const w=40+r()*40;shed.push([-(40+w/2+r()*40),r()*AU_BL,w,10+r()*6,30+r()*30,auPick(r,[0x8a9098,0x6a7a8a,0xa8a090]),null,0]);}
  fxI(g,auBoxG(),tdM(0xffffff,{roughness:.6,metalness:.3}),ct.concat(leg,beam,hull,top),true);auHouses(g,shed,auWinM('ware',8,2,.2,night));
  if(gi===1){fxI(g,auBoxG(),tdM(0xe8e2d4,{roughness:.6}),[[-60,0,400,0,7,58,7],[-60,58,400,0,5,8,5]],true);fxI(g,auBallG(),fxGlow(0xfff0c0),[[-60,63,400,0,2.4]]);}},
/* the Côte d'Azur at blue hour: a palm promenade, villas lit on the hillside, yachts at anchor */
villas(g,r,gi,night){const pal=[],vil=[],ya=[],lamp=[];
  for(let z=6;z<AU_BL;z+=18)pal.push([WALL.infinite+7,z+(r()-.5)*3,.9+r()*.3,r()*6]);for(let z=15;z<AU_BL;z+=36)lamp.push([WALL.infinite+4,4.2,z,0,.35]);
  for(let k=0;k<18;k++){const j=r()*5|0,w=12+r()*10;vil.push([-(44+j*16+r()*6),r()*AU_BL,w,7+r()*6,10+r()*6,auPick(r,[0xf4ece0,0xf0dcc0,0xe8c8b0,0xf8f4ec]),0xb85a3a,(r()-.5)*.4,j*6]);}
  for(let k=0;k<12;k++)ya.push([90+r()*160,.6,r()*AU_BL,(r()-.5)*.5,4+r()*2,2,16+r()*12]);
  auPalms(g,pal,0x6a5a4a,0x2a5a32);auHouses(g,vil,auWinM('villa',4,2,.6,night));fxI(g,auBoxG(),tdM(0xffffff,{roughness:1}),vil.map(a=>[a[0],0,a[1],a[7],a[2]+2,a[8],a[4]+2,0x6a6a52]));
  fxI(g,auBallG(),tdM(0xf8f8f4,{roughness:.3,metalness:.2}),ya.map(a=>[a[0],a[1],a[2],a[3],a[4]*.5,a[5],a[6]*.5]));fxI(g,auBoxG(),tdM(0xe8e8ee,{roughness:.3}),ya.map(a=>[a[0],a[1]+.8,a[2],a[3],a[4]*.5,1.4,a[6]*.3]));
  fxI(g,auBoxG(),fxGlow(0xffd8a0),ya.map(a=>[a[0],a[1]+1.3,a[2],a[3],a[4]*.52,.3,a[6]*.31]));fxI(g,auBallG(),fxGlow(0xffd08a),lamp);fxI(g,auBoxG(),tdM(0x2a2a2e),lamp.map(a=>[a[0],0,a[2],0,.12,4.2,.12]));},
/* the Val d'Isarco at dawn: apple orchards in rows, a castle on its hill, an onion-domed church, wooden farms */
orchard(g,r,gi,night){const ap=[],hs=[],cas=[];
  for(let p=0;p<7;p++){const s=auS(r),x0=auX(r,s,6,120),z0=r()*(AU_BL-80);for(let i=0;i<5;i++)for(let j=0;j<10;j++)ap.push([x0+s*i*5,z0+j*5+(r()-.5),1.3+r()*.4,1.1,1.8,1,r()*6]);}
  for(let k=0;k<6;k++){const s=auS(r);hs.push([auX(r,s,30,160),r()*AU_BL,10+r()*4,7,12,auPick(r,[0xe8dcc8,0xd8c0a0]),0x6a4a32,r()*.5]);}
  if(gi!==2){const s=gi?1:-1,cx=s*(150+r()*80),cz=250+r()*300;fxI(g,auBallG(),tdM(0x5a6a3a,{roughness:1}),[[cx,-16,cz,0,50,36,46]]);
    cas.push([cx,18,cz,0,9,26,9],[cx+12,18,cz+8,0,22,10,2],[cx-10,18,cz-6,0,2,10,20],[cx+4,18,cz-14,0,20,9,2]);
    fxI(g,auRoofG(),tdM(0x4a4a52,{roughness:.7}),[[cx,44,cz,0,9.2,7,9.2]]);}
  if(gi===1){const x=-(70+r()*30),z=500;hs.push([x,z,10,9,22,0xf4ece0,0x8a3a2a,0]);cas.push([x,0,z-14,0,5,24,5]);
    fxI(g,auBallG(),tdM(0x3a6a4a,{roughness:.4,metalness:.4}),[[x,26.5,z-14,0,3.2,3.6,3.2]]);fxI(g,auConeG(),tdM(0x3a6a4a,{roughness:.4,metalness:.4}),[[x,29.5,z-14,0,.8,6,.8]]);}
  auTrees(g,ap,0x5a4a3a,0x4a7a2a);auHouses(g,hs,auWinM('chalet',4,2,.4,night));fxI(g,auBoxG(),tdM(0xc8c0b0,{roughness:.9}),cas,true);},
/* Lake Garda: olive trees and cypress on the shore, lemon houses on the terraces, sails out on the water */
lake(g,r,gi,night){const ol=[],cy=[],sail=[],lim=[],hs=[];
  for(let k=0;k<26;k++)ol.push([WALL.infinite+5+r()*18,r()*AU_BL,2+r()*.8,1.6,2,1.2,r()*6]);for(let k=0;k<14;k++)cy.push([WALL.infinite+4+r()*20,0,r()*AU_BL,0,1,9+r()*4,1]);
  for(let k=0;k<12;k++)sail.push([60+r()*420,0,r()*AU_BL,r()*6]);
  for(let t=0;t<4;t++){const z0=r()*(AU_BL-60),j=t%3;for(let k=0;k<8;k++)lim.push([-(40+j*12),0,z0+k*7]);}
  for(let k=0;k<10;k++){const j=r()*4|0;hs.push([-(44+j*14+r()*6),r()*AU_BL,9+r()*5,8+r()*5,9+r()*4,auPick(r,[0xf0d8a8,0xe8c090,0xf4ece0,0xe8a878]),0xa8503a,(r()-.5)*.4,j*5]);}
  auTrees(g,ol,0x5a4a3a,0x7a8a5a);fxI(g,auConeG(),tdM(0x2a4a26,{roughness:1}),cy,true);auHouses(g,hs,auWinM('garda',3,2,.4,night));fxI(g,auBoxG(),tdM(0xffffff,{roughness:1}),hs.map(a=>[a[0],0,a[1],a[7],a[2]+2,a[8],a[4]+2,0x7a7a5a]));
  fxI(g,auBoxG(),tdM(0xf2f2ea,{roughness:.6}),sail.map(a=>[a[0],0,a[2],a[3],1.6,.9,6]));fxI(g,auCylG(),tdM(0xd8d8d8),sail.map(a=>[a[0],.9,a[2],0,.08,11,.08]));
  fxI(g,aug('sail',()=>{const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute([0,1.5,0, 0,11,0, 0,1.5,4.6],3));s.computeVertexNormals();return s;}),tdM(0xffffff,{roughness:.8,side:THREE.DoubleSide}),sail.map(a=>[a[0],0,a[2],a[3]]));
  fxI(g,auBoxG(),tdM(0xf2ece0,{roughness:.8}),lim.map(a=>[a[0],a[1],a[2],0,.6,6,.6]),true);fxI(g,auBoxG(),tdM(0x6a5040,{roughness:1}),lim.map(a=>[a[0],a[1]+6,a[2],0,10,.4,7.4]));},
/* the glacier: seracs of blue ice, drifts, crevasses, the snow poles marking the road edge */
glacier(g,r){const ice=[],dr=[],cr=[],pole=[];
  for(let k=0;k<60;k++){const s=auS(r),h=4+r()*22,w=3+r()*8;ice.push([auX(r,s,4+w*1.2,160),h*.45,r()*AU_BL,r()*6,w,h,3+r()*8,auPick(r,[0xd8ecfa,0xc0dcf2,0xe8f4fc,0xa8ccea]),(r()-.5)*.3,(r()-.5)*.3]);}
  for(let k=0;k<50;k++){const s=auS(r),w=4+r()*9;dr.push([auX(r,s,3+w*1.3,120),0,r()*AU_BL,0,w,1.5+r()*3,6+r()*12]);}
  for(let k=0;k<14;k++){const s=auS(r);cr.push([auX(r,s,14,200),.06,r()*AU_BL,(r()-.5)*.4,2+r()*2,1,30+r()*60]);}
  for(let z=0;z<AU_BL;z+=25)[-1,1].forEach(s=>pole.push([s*(WALL.infinite+1.6),0,z,0,.07,2.2,.07,z%50?0xd8281e:0xf2f2f2]));
  fxI(g,new THREE.OctahedronGeometry(1,0),tdM(0xffffff,{roughness:.15,metalness:.1,emissive:0x2a4a6a,emissiveIntensity:.25,flatShading:true}),ice,true);
  fxI(g,auBallG(),tdM(0xf6f9fc,{roughness:.8}),dr);fxI(g,auFlatG(),auFlatM(0x2a3a5a),cr);fxI(g,auBoxG(),tdM(0xffffff,{roughness:.5}),pole);},
/* the industrial zone: sheds, chimneys with their red lights, gas holders, pipe racks, a cooling tower */
industry(g,r,gi,night){const sh=[],ch=[],band=[],bea=[],gas=[],pipe=[];
  for(let k=0;k<9;k++){const s=auS(r),w=40+r()*50;sh.push([s>0?WALL.infinite+20+w/2+r()*90:-(36+w/2+r()*90),r()*AU_BL,w,10+r()*10,30+r()*40,auPick(r,[0x8a9098,0x5a6a7a,0xa89a80,0x6a6a6a]),null,0]);}
  for(let k=0;k<5;k++){const s=auS(r),x=auX(r,s,60,220),z=r()*AU_BL,h=60+r()*40;ch.push([x,0,z,0,2.6,h,2.6]);band.push([x,h*.78,z,0,2.75,h*.08,2.75],[x,h*.9,z,0,2.75,h*.07,2.75]);bea.push([x,h+.6,z,0,.9]);}
  for(let k=0;k<4;k++){const s=auS(r);gas.push([auX(r,s,40,200),0,r()*AU_BL,0,14+r()*8,16+r()*8,14+r()*8]);}
  pipe.push([WALL.infinite+12,6,AU_BL/2,0,4,.8,AU_BL],[WALL.infinite+12,7.4,AU_BL/2,0,4,.6,AU_BL]);for(let z=0;z<AU_BL;z+=24)pipe.push([WALL.infinite+12,0,z,0,.4,6,.4]);
  auHouses(g,sh,auWinM('ind',10,2,.25,night));fxI(g,auCylG(),tdM(0xd8d4cc,{roughness:.8}),ch,true);fxI(g,auCylG(),tdM(0xc8281e,{roughness:.8}),band);fxI(g,auBallG(),fxGlow(0xff2a1a),bea);
  fxI(g,auCylG(),tdM(0xe8e8e4,{roughness:.5,metalness:.3}),gas,true);fxI(g,auBoxG(),tdM(0x6a6e74,{roughness:.6,metalness:.5}),pipe);
  if(gi===0){const pts=[];for(let i=0;i<=10;i++){const y=i/10;pts.push(new THREE.Vector2(26-12*Math.sin(y*Math.PI*.8)+y*4,y*70));}
    const ct=new THREE.Mesh(new THREE.LatheGeometry(pts,28),tdM(0xb8b4ac,{roughness:.9,side:THREE.DoubleSide}));ct.position.set(-(120+r()*60),0,300+r()*200);g.add(ct);}
  const lamp=[];for(let z=8;z<AU_BL;z+=40)lamp.push([-(33),5,z,0,.45]);fxI(g,auBallG(),fxGlow(0xffa040),lamp);fxI(g,auBoxG(),tdM(0x2a2a2e),lamp.map(a=>[a[0],0,a[2],0,.12,5,.12]));},
/* the airport: a runway alongside with its lights, hangars, the tower, airliners at the stands */
airport(g,r,gi,night){const X=150,lt=[],blue=[],han=[],pl=[];const run=new THREE.Mesh(new THREE.PlaneGeometry(45,AU_BL).rotateX(-Math.PI/2),tdM(0x2a2c30,{roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));run.position.set(X,.05,AU_BL/2);g.add(run);
  const mk=[];for(let z=0;z<AU_BL;z+=50)mk.push([X,.08,z,0,1,1,24]);fxI(g,auFlatG(),auFlatM(0xf2f2ee),mk);
  for(let z=0;z<AU_BL;z+=30){lt.push([X-23,.3,z,0,.35],[X+23,.3,z,0,.35],[X,.2,z+15,0,.25]);blue.push([X-60,.3,z,0,.3]);}
  for(let k=0;k<4;k++)han.push([X+110,r()*AU_BL]);
  for(let k=0;k<5;k++)pl.push([X+70,80+k*150+r()*40]);
  fxI(g,auBallG(),fxGlow(night>.3?0xfff2c8:0xd8d8d8),lt);fxI(g,auBallG(),fxGlow(0x3a8aff),blue);
  fxI(g,aug('hangar',()=>new THREE.CylinderGeometry(1,1,1,20,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2)),tdM(0xb8bcc4,{roughness:.5,metalness:.5,side:THREE.DoubleSide}),han.map(a=>[a[0],0,a[1],Math.PI/2,26,22,40]),true);
  const fus=pl.map(a=>[a[0],4.2,a[1],0,2.1,2.1,22]),wing=pl.map(a=>[a[0],3.4,a[1]+2,0,34,.5,5]),fin=pl.map(a=>[a[0],6,a[1]-19,0,.4,7,4]);
  fxI(g,aug('fus',()=>new THREE.CylinderGeometry(1,1,2,14).rotateX(Math.PI/2)),tdM(0xf2f2f2,{roughness:.4,metalness:.2}),fus,true);fxI(g,auBoxG(),tdM(0xe8e8ec,{roughness:.4}),wing.concat(fin));
  if(gi===1){fxI(g,auCylG(),tdM(0xd8d8d4,{roughness:.6}),[[-(60),0,400,0,3.5,38,3.5]],true);fxI(g,auCylG(),tdM(0x2a8a9a,{emissive:0x4ad8e8,emissiveIntensity:.2+.7*night,roughness:.1,metalness:.6}),[[-60,38,400,0,6.5,6,6.5]]);fxI(g,auBallG(),fxGlow(0xff2a1a),[[-60,46,400,0,.8]]);}
  if(gi===0){const t=new THREE.Mesh(new THREE.BoxGeometry(30,14,220).translate(0,7,0),tdM(0x8ab0c8,{emissive:0xffe8c0,emissiveIntensity:.15+.6*night,roughness:.1,metalness:.6}));t.position.set(-(70),0,300);g.add(t);}},
/* the fairground: a big wheel turning, a stadium under its floodlights, the exhibition halls lit in colour */
fair(g,r,gi,night){const hal=[],glow=[];
  if(gi===0){const w=new THREE.Group(),R=34,rim=tdM(0xe8e8f0,{roughness:.3,metalness:.6});w.add(new THREE.Mesh(new THREE.TorusGeometry(R,.6,8,64),rim));w.add(new THREE.Mesh(new THREE.TorusGeometry(R,.25,6,64),fxGlow(0xff4ad8)));
    for(let k=0;k<16;k++){const a=k/16*6.283,sp=new THREE.Mesh(new THREE.BoxGeometry(.3,R,.3),rim);sp.position.set(Math.cos(a)*R/2,Math.sin(a)*R/2,0);sp.rotation.z=a-Math.PI/2;w.add(sp);
      const c=new THREE.Mesh(new THREE.BoxGeometry(2.6,2.4,2.6),fxGlow([0xffd040,0x2fe8ff,0xff4a6a,0x7aff6a][k%4]));c.position.set(Math.cos(a)*R,Math.sin(a)*R,0);w.add(c);}
    w.position.set(-(70),R+4,380);g.add(w);g.userData.spin=[w];fxI(g,auBoxG(),rim,[[-70,0,374,0,1.2,R+6,1.2],[-70,0,386,0,1.2,R+6,1.2]]);}
  if(gi===1){const st=new THREE.Mesh(new THREE.CylinderGeometry(80,72,28,40,1,true),tdM(0xc8ccd4,{roughness:.6,side:THREE.DoubleSide}));st.position.set(140,14,400);g.add(st);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(80,.8,6,64),fxGlow(0x4ad8ff));ring.rotation.x=Math.PI/2;ring.position.set(140,28,400);g.add(ring);
    [[0,1],[1,0],[0,-1],[-1,0]].forEach(([a,b])=>{fxI(g,auBoxG(),tdM(0x3a3a40,{metalness:.6}),[[140+a*92,0,400+b*92,0,1.5,52,1.5]]);glow.push([140+a*92,52,400+b*92,0,6,3,6,0xfff8e0]);});}
  for(let k=0;k<5;k++){const s=auS(r),w=50+r()*40;hal.push([s>0?WALL.infinite+30+w/2+r()*60:-(40+w/2+r()*60),r()*AU_BL,w,14+r()*8,40+r()*30,0xe8e8f0,null,0]);}
  auHouses(g,hal,auWinM('hall',6,2,.6,night));const cols=[0xff2fa0,0x2fe8ff,0xffd040,0x9a5cff,0x4aff8a];
  hal.forEach((h,i)=>glow.push([h[0],h[3]-1.2,h[1],0,h[2]+.4,.8,h[4]+.4,cols[i%5]]));fxI(g,auBoxG(),fxGlow(0xffffff),glow);},
/* a sea of dunes: big ones near and far, tufts of grass, and on one stretch an oasis */
dunes(g,r,gi){const du=[],tuft=[];
  for(let k=0;k<44;k++){const s=auS(r),w=30+r()*80;du.push([s>0?WALL.infinite+6+w+r()*160:-(32+w+r()*160),-w*.08,r()*AU_BL,0,w,16+r()*30,w*(1.3+r())]);}
  for(let k=0;k<60;k++){const s=auS(r);tuft.push([auX(r,s,2,90),0,r()*AU_BL,r()*6,.5+r()*.6,.6+r()*.8,.5+r()*.6]);}
  fxI(g,auBallG(),tdM(0xd88e48,{roughness:1}),du,true);fxI(g,auConeG(),tdM(0x8a8a4a,{roughness:1}),tuft);
  if(gi===2){const x=70+r()*40,z=400;const p=new THREE.Mesh(new THREE.CircleGeometry(24,24).rotateX(-Math.PI/2),tdM(0x2a6a7a,{roughness:.08,metalness:.3,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));p.position.set(x,.08,z);g.add(p);
    const pal=[];for(let k=0;k<12;k++){const a=k/12*6.28;pal.push([x+Math.cos(a)*(27+r()*6),z+Math.sin(a)*(27+r()*6),.9+r()*.4,r()*6]);}auPalms(g,pal,0x6a5a4a,0x2f7a3e);}},
/* the red canyon: banded walls either side, hoodoos, boulders, and an arch over both carriageways */
canyon(g,r,gi){const wall=[],hoo=[],bo=[];const band=[0xa8482a,0xc86a3a,0x8a3a22,0xd8884a,0xb8582e];
  [-1,1].forEach(s=>{for(let z=0;z<AU_BL;){const w=30+r()*40,h=30+r()*60,x=s>0?WALL.infinite+8+(w+20)/2+r()*50:-(33+(w+20)/2+r()*50);for(let l=0;l<4;l++)wall.push([x+s*l*6,l*h/4,z,r()*.3,w+20-l*8,h/4+.5,w,band[(l+(z|0))%5]]);z+=w*.8;}});
  for(let k=0;k<20;k++){const s=auS(r),x=auX(r,s,8,40),z=r()*AU_BL,h=6+r()*10;hoo.push([x,0,z,0,1.6,h,1.6,0xb8582e],[x,h,z,r()*6,2.6,2,2.4,0x6a3a28]);}
  for(let k=0;k<40;k++){const s=auS(r),sc=.6+r()*2.4;bo.push([auX(r,s,3,40),sc*.4,r()*AU_BL,r()*6,sc,sc*.7,sc,0x9a4a2a]);}
  fxI(g,auBoxG(),tdM(0xffffff,{roughness:1,flatShading:true}),wall.concat(hoo),true);fxI(g,new THREE.DodecahedronGeometry(1,0),tdM(0xffffff,{roughness:1,flatShading:true}),bo);
  if(gi===0){const a=new THREE.Mesh(new THREE.TorusGeometry(40,7,8,24,Math.PI),tdM(0xb8582e,{roughness:1,flatShading:true}));a.position.set(-10,0,420);g.add(a);}},
/* the salt pans at night: heaps of harvested salt, brine ponds holding the moon, a power line marching alongside */
salt(g,r,gi){const heap=[],pond=[],shed=[];
  for(let b=0;b<4;b++){const s=auS(r),x0=auX(r,s,20,150),z0=r()*(AU_BL-80);for(let i=0;i<3;i++)for(let j=0;j<5;j++)heap.push([x0+s*i*14,0,z0+j*16,r()*6,5+r()*2,4+r()*2,5+r()*2]);}
  for(let k=0;k<10;k++){const s=auS(r),w=40+r()*60;pond.push([s>0?WALL.infinite+10+w/2+r()*200:-(33+w/2+r()*200),.06,r()*AU_BL,0,w,1,30+r()*50,auPick(r,[0xc8a8b8,0xa8b8c8,0xd8b8c0])]);}
  for(let k=0;k<3;k++){const s=auS(r);shed.push([auX(r,s,30,120),r()*AU_BL,10,5,7,0x8a7a62,0x5a4a3a,r()*3]);}
  fxI(g,auConeG(),tdM(0xf4f4f0,{roughness:.7}),heap,true);fxI(g,auFlatG(),tdM(0xffffff,{roughness:.05,metalness:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),pond);auHouses(g,shed,auWinM('salt',2,1,.5,1));
  /* each pylon is one lattice merged into a single mesh, so four of them are one draw */
  const st=tdM(0x6a6e76,{metalness:.6,roughness:.5}),py=aug('pylon',()=>{const t=new THREE.Group();tdLattice(t,st,34,4,1,0,0);tdBox(t,st,14,.5,.5,0,32,0);return mergeGeos(t.children.map(c=>{c.updateMatrix();return c.geometry.clone().applyMatrix4(c.matrix);}));});
  fxI(g,py,st,[100,300,500,700].map(z=>[WALL.infinite+40,0,z]),true);
  fxI(g,auBallG(),fxGlow(0xff2a1a),[100,300,500,700].map(z=>[WALL.infinite+40,35,z,0,.5]));[-6,0,6].forEach(o=>tdBox(g,tdM(0x2a2a2e),.08,.08,AU_BL,WALL.infinite+40+o,31.6,AU_BL/2));},
/* Neon City: black towers outlined in light, holograms between them */
neoncity(g,r,gi){const tw=[],edge=[],holo=[];const cols=[0xff2fa0,0x2fe8ff,0x9a5cff,0xffa02f];
  [-1,1].forEach(s=>{for(let z=0;z<AU_BL;){const w=14+r()*16,h=30+r()*110,d=14+r()*14,x=s>0?WALL.infinite+22+d/2+r()*30:-(40+d/2+r()*30),c=auPick(r,cols);tw.push([x,0,z+w/2,0,d,h,w]);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>edge.push([x+a*d/2,0,z+w/2+b*w/2,0,.35,h,.35,c]));edge.push([x,h,z+w/2,0,d+.4,.4,w+.4,c]);if(r()<.4)holo.push([x-s*(d/2+.6),h*.5,z+w/2,0,.2,8+r()*8,w*.8,auPick(r,cols)]);z+=w+6+r()*14;}});
  fxI(g,auBoxG(),tdM(0x07080d,{roughness:.4,metalness:.6}),tw,true);fxI(g,auBoxG(),fxGlow(0xffffff),edge);fxI(g,auBoxG(),tdTex('auholo',()=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),holo);},
/* the palm boulevard: black palms against the sunset, rings of neon on the trunks */
synthpalms(g,r){const pal=[],ring=[];for(let z=0;z<AU_BL;z+=26)[-1,1].forEach(s=>{const x=s>0?WALL.infinite+5+r()*3:-(33+r()*3),h=1+r()*.5;pal.push([x,z+(r()-.5)*4,h,r()*6]);ring.push([x,2.2*h,z,0,.5,.5,.5,s>0?0xff2fa0:0x2fe8ff],[x,4.4*h,z,0,.42,.42,.42,0xffa02f]);});
  for(let k=0;k<20;k++){const s=auS(r);pal.push([auX(r,s,30,140),r()*AU_BL,1.4+r()*.6,r()*6]);}
  auPalms(g,pal,0x0a0410,0x12061e);fxI(g,aug('ring',()=>new THREE.TorusGeometry(1,.18,4,12).rotateX(Math.PI/2)),fxGlow(0xffffff),ring);},
/* hyperspace: wire shapes adrift, streaks of light rushing past, rings round the road */
warp(g,r){const cube=[],oct=[],st=[],ring=[];const cols=[0x2fe8ff,0xff2fa0,0x9a5cff,0xffffff];
  for(let k=0;k<50;k++){const s=auS(r),sc=3+r()*14;(k%2?cube:oct).push([s*(25+r()*220),8+r()*120,r()*AU_BL,r()*6,sc,sc,sc,auPick(r,cols),r()*3,r()*3]);}
  for(let k=0;k<90;k++){const s=auS(r);st.push([s*(14+r()*160),2+r()*80,r()*AU_BL,0,.25,.25,30+r()*80,auPick(r,cols)]);}
  for(let z=0;z<AU_BL;z+=100)ring.push([-6,4,z,0,24,24,24,z%200?0x2fe8ff:0x9a5cff]);
  const wm=tdTex('auwire',()=>new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));fxI(g,new THREE.BoxGeometry(1,1,1),wm,cube);fxI(g,new THREE.OctahedronGeometry(1,0),wm,oct);
  fxI(g,auBoxG(),tdTex('austreak',()=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false})),st);
  fxI(g,aug('wring',()=>new THREE.TorusGeometry(1,.012,6,64)),fxGlow(0xffffff),ring);}};

/* ---- the horizon of each region: hills, peaks, mesas, a skyline, laid along its 4.8 km ---- */
const AU_HILLS={
cones(g,o,r){const L=[],n=o.n||10;for(let i=0;i<n;i++){const s=o.side||(i%2?1:-1),w=(260+r()*200)*(o.w||1);L.push([s*(Math.max(o.x||650,w+60)+r()*600),0,(i+r()*.8)*AU_RL/n,r()*6,w,(140+r()*150)*(o.h||1),w]);}
  fxI(g,aug('hill7',()=>new THREE.ConeGeometry(1,1,7).translate(0,.5,0)),tdM(o.col,{roughness:1}),L);if(o.lights)AU_HILLS.lights(g,L,o,r);return L;},
peaks(g,o,r){const L=AU_HILLS.cones(g,Object.assign({},o,{lights:0}),r);fxI(g,aug('hill7',()=>new THREE.ConeGeometry(1,1,7).translate(0,.5,0)),tdM(o.cap||0xf2f6fa,{roughness:.9}),L.map(a=>[a[0],a[5]*.6,a[2],a[3],a[4]*.42,a[5]*.4,a[6]*.42]));},
rolling(g,o,r){const L=[],n=o.n||16;for(let i=0;i<n;i++){const s=o.side||(i%2?1:-1),w=(160+r()*220)*(o.w||1);L.push([s*(Math.max(o.x||420,w*1.5+60)+r()*700),-w*.08,(i+r())*AU_RL/n,r()*6,w,(40+r()*70)*(o.h||1),w*1.5,o.cols?auPick(r,o.cols):null]);}
  fxI(g,auBallG(),tdM(o.cols?0xffffff:o.col,{roughness:1}),L);if(o.lights)AU_HILLS.lights(g,L,o,r);return L;},
mesas(g,o,r){const L=[];for(let i=0;i<(o.n||12);i++){const s=i%2?1:-1,w=60+r()*140;L.push([s*(380+r()*700),0,r()*AU_RL,r()*6,w,(50+r()*110)*(o.h||1),w*(.7+r()*.6)]);}
  fxI(g,aug('mesa',()=>new THREE.CylinderGeometry(1,1.25,1,8,2).translate(0,.5,0)),tdM(o.col,{roughness:1,flatShading:true}),L);},
skyline(g,o,r){const L=[];[-1,1].forEach(s=>{for(let z=0;z<AU_RL;z+=30+r()*50){const w=24+r()*40;L.push([s*((o.x||420)+r()*500),0,z,0,w,(50+r()*200)*(o.h||1),w]);}});
  fxI(g,auBoxG(),auWinM('sky'+(o.win||''),8,16,o.lit||.4,1),L);if(o.edge){const E=[];L.forEach((a,i)=>E.push([a[0],a[5],a[2],0,a[4]+.6,1.2,a[6]+.6,o.edge[i%o.edge.length]]));fxI(g,auBoxG(),fxGlow(0xffffff),E);}},
wire(g,o,r){for(let i=0;i<(o.n||14);i++){const s=i%2?1:-1,h=60+r()*150,m=new THREE.Mesh(aug('wcone',()=>new THREE.ConeGeometry(1.1,1,4,1).translate(0,.5,0)),tdTex('auw'+o.cols[i%o.cols.length],()=>new THREE.MeshBasicMaterial({color:o.cols[i%o.cols.length],wireframe:true,fog:false})));
  m.scale.set(h,h,h);m.position.set(s*(260+r()*420),0,r()*AU_RL);g.add(m);}},
volcano(g,o,r){const s=o.side||-1,x=s*1150,z=AU_RL*.5;fxI(g,aug('volc',()=>new THREE.CylinderGeometry(.16,1,1,24,1,true).translate(0,.5,0)),tdM(o.col,{roughness:1,side:THREE.DoubleSide}),[[x,0,z,0,900,560,900]]);
  AU_HILLS.cones(g,{col:o.col,side:s,n:6,h:.6,x:800},r);const T=[];for(let k=0;k<140;k++){const a=r()*6.28,d=520+r()*500;T.push([x+Math.cos(a)*d,1+r()*30,z+Math.sin(a)*d*.8,0,1.6]);}
  fxI(g,auBallG(),fxGlow(0xffc070),T);},
lights(g,L,o,r){const T=[];L.forEach(a=>{for(let k=0;k<10;k++){const t=r()*6.28,d=r()*a[4]*.85;T.push([a[0]+Math.cos(t)*d,1+r()*8,a[2]+Math.sin(t)*d,0,1.4]);}});fxI(g,auBallG(),fxGlow(o.lights),T);}};

/* ---- the sky of a region: things up there that fade in with it ---- */
const AU_SKY={
aurora(S){const au=tdTex('auaur',()=>{const t=canvasTex(256,128,(gg,w,h)=>{const gr=gg.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(120,255,200,0)');gr.addColorStop(.35,'rgba(120,255,200,.55)');gr.addColorStop(.7,'rgba(160,120,255,.35)');gr.addColorStop(1,'rgba(160,120,255,0)');gg.fillStyle=gr;gg.fillRect(0,0,w,h);},1,1);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t;});
  const m=new THREE.MeshBasicMaterial({map:au,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),a=new THREE.Mesh(new THREE.PlaneGeometry(2600,420),m);a.position.set(-200,520,1500);S.add(a);
  const b=a.clone();b.material=m;b.position.set(500,460,1900);b.rotation.y=-.5;S.add(b);let t=0;return (w,dt)=>{t+=dt;m.opacity=.6*w*(.8+.2*Math.sin(t*.7));a.visible=b.visible=w>.01;a.position.x=-200+Math.sin(t*.05)*60;};},
star(S){const c=new THREE.Mesh(new THREE.SphereGeometry(240,40,24),new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0,fog:false})),h=new THREE.Mesh(new THREE.SphereGeometry(420,32,20),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  c.position.set(180,170,2500);h.position.copy(c.position);S.add(c,h);return w=>{c.material.opacity=w;h.material.opacity=.3*w;c.visible=h.visible=w>.01;};},
plane(S){const p=new THREE.Group(),wh=tdM(0xf2f2f2,{roughness:.4,metalness:.2});p.add(new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,44,14).rotateZ(Math.PI/2),wh));
  const wg=new THREE.Mesh(new THREE.BoxGeometry(6,.5,40),wh);wg.position.x=2;p.add(wg);const fin=new THREE.Mesh(new THREE.BoxGeometry(4,7,.4),wh);fin.position.set(-20,4.5,0);p.add(fin);
  [[3,0,20,0xff2020],[3,0,-20,0x20ff40],[-22,8,0,0xffffff]].forEach(([x,y,z,c])=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),new THREE.MeshBasicMaterial({color:c,fog:false}));l.position.set(x,y,z);p.add(l);});
  p.visible=false;S.add(p);let t=-4;return (w,dt)=>{t+=dt;if(t>16){t=w>.5?0:-6;}const f=t/16;p.visible=w>.5&&f>=0&&f<=1;if(p.visible)p.position.set(700-f*1400,60+f*170,520+f*120);p.rotation.z=.18;};},
storm(S,o,st){const pts=[];const bolt=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xe8f0ff,fog:false}));bolt.visible=false;S.add(bolt);let next=3,ft=9;
  return (w,dt)=>{next-=dt;ft+=dt;if(next<=0&&w>.5){next=4+Math.random()*7;ft=0;pts.length=0;let x=(Math.random()<.5?-1:1)*(200+Math.random()*500),y=420,z=500+Math.random()*700;
      while(y>-140){pts.push(new THREE.Vector3(x,y,z));x+=(Math.random()-.5)*60;y-=30+Math.random()*40;z+=(Math.random()-.5)*30;}bolt.geometry.dispose();bolt.geometry=new THREE.BufferGeometry().setFromPoints(pts);}
    const fl=ft<.07?1:ft<.12?0:ft<.2?.6:ft<.26?0:ft<.34?.9:0;bolt.visible=fl>0;hemi.intensity=st.hemi+fl*2.2*w;};}};
