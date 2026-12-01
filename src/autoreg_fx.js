/* ---- the fantasy roads' regions: what each one brings into the road's own world ----
   Laid into an 800 m block g alongside the road's own block (same z, same three variants).
   K is the road's context (K.night), r the block's seeded random. */
const AU_ACC={
/* Strada del Cielo: islands drifting close by, balloons in among them */
isles(K,g,r){const I=[],C=[],T=[],B=[],Bk=[];
  for(let k=0;k<4;k++){const s=auS(r),x=s*(50+r()*150),y=-30+r()*70,z=r()*AU_BL,rr=14+r()*22;I.push([x,y-rr*.9,z,r()*6,rr,rr*1.8,rr,null,Math.PI]);C.push([x,y-1,z,0,rr*1.02,3,rr*1.02]);
    for(let j=0;j<5;j++){const a=r()*6.28,d=r()*rr*.6,h=5+r()*7;T.push([x+Math.cos(a)*d,y+2,z+Math.sin(a)*d,0,h*.35,h,h*.35]);}}
  for(let k=0;k<6;k++){const s=auS(r),x=s*(30+r()*160),y=10+r()*60,z=r()*AU_BL,rr=5+r()*3;B.push([x,y,z,0,rr,rr*1.2,rr,auPick(r,[0xff5a3a,0xffc61a,0x3aa8ff,0x5ad86a,0xff7ad0])]);Bk.push([x,y-rr*1.2-3.5,z,0,1.8,1.4,1.8]);}
  fxI(g,aug('isle',()=>new THREE.ConeGeometry(1,1,9,2)),tdM(0x8a7a6a,{roughness:1,flatShading:true}),I,true);fxI(g,auCylG(),tdM(0x6aa04a,{roughness:1}),C);fxI(g,auConeG(),tdM(0x3a7a3a,{roughness:1}),T);
  fxI(g,auBallG(),tdM(0xffffff,{roughness:.6}),B);fxI(g,auBoxG(),tdM(0x7a5a3a),Bk);},
/* the storm: banks of dark cloud at the road's level and towering beyond */
stormclouds(K,g,r){const P=[];for(let k=0;k<34;k++){const rr=10+r()*22,s=auS(r),x=s*(24+rr*2+r()*190),y=-70+r()*66,z=r()*AU_BL;for(let j=0;j<4;j++)P.push([x+(r()-.5)*rr*1.6,y+(r()-.3)*rr*.5,z+(r()-.5)*rr*1.6,0,rr*(.6+r()*.5),rr*(.4+r()*.3),rr*(.6+r()*.5)]);}
  for(let k=0;k<6;k++){const s=auS(r),x=s*(260+r()*300),z=r()*AU_BL,rr=50+r()*60;for(let j=0;j<5;j++)P.push([x+(r()-.5)*rr,-100+j*rr*.6,z+(r()-.5)*rr,0,rr*(1-j*.1),rr*.6,rr*(1-j*.1)]);}
  fxI(g,auBallG(),tdM(0x4a525c,{roughness:1}),P);},
/* the starry night: paper lanterns rising all round */
lanterns(K,g,r){const L=[],H=[];for(let k=0;k<80;k++){const s=auS(r),x=s*(12+r()*160),y=3+r()*90,z=r()*AU_BL;L.push([x,y,z,r()*6,1.1,1.7,1.1]);if(k%2===0)H.push([x,y+.85,z,0,3.4]);}
  fxI(g,auCylG(),fxGlow(0xffb050),L);fxI(g,auBallG(),fxAdd(0xffa040,.22),H);},
/* Via Lattea: clouds of glowing gas and crystal shards adrift in them */
nebula(K,g,r){[[0xff3a9a,.07],[0x9a3aff,.08],[0x2fe8ff,.06]].forEach(([c,o])=>{const L=[];for(let k=0;k<6;k++){const s=auS(r),rr=30+r()*70;L.push([s*(50+r()*280),-80+r()*200,r()*AU_BL,0,rr,rr*.7,rr]);}fxI(g,auBallG(),fxAdd(c,o),L);});
  const X=[];for(let k=0;k<40;k++){const s=auS(r),sc=1+r()*4;X.push([s*(20+r()*200),-40+r()*120,r()*AU_BL,r()*6,sc*.6,sc*1.6,sc*.6,null,r()*3,r()*3]);}fxI(g,new THREE.OctahedronGeometry(1,0),fxGlow(0xff7ad8),X);},
/* the rings: a band of ice and rock right across the road's level */
icering(K,g,r){const L=[];for(let k=0;k<260;k++){const s=auS(r),sc=.5+Math.pow(r(),2.5)*14,x=s*(16+sc*1.3+r()*230);L.push([x,x*.12+(r()-.5)*24,r()*AU_BL,r()*6,sc,sc*(.6+r()*.5),sc*(.7+r()*.5),auPick(r,[0xdcecff,0xc8d8e8,0xb8a890,0xf2f6ff]),r()*3,r()*3]);}
  fxI(g,new THREE.DodecahedronGeometry(1,0),tdM(0xffffff,{roughness:.35,metalness:.1,flatShading:true}),L,true);},
/* near the star: station modules with their panels spread to it */
starport(K,g,r){const M=[],P=[],T=[],Lt=[];for(let k=0;k<3;k++){const s=auS(r),x=s*(60+r()*90),y=10+r()*50,z=100+r()*600;M.push([x,y,z,0,6,6,40]);T.push([x,y,z,0,60,.8,.8]);
    [-1,1].forEach(q=>P.push([x+q*30,y,z,0,24,.3,12]));Lt.push([x,y+6.4,z+18,0,.8],[x,y+6.4,z-18,0,.8]);}
  fxI(g,aug('mod',()=>new THREE.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2)),tdM(0xd8dce4,{metalness:.6,roughness:.35}),M);fxI(g,new THREE.BoxGeometry(1,1,1),tdM(0x1a2a5a,{metalness:.7,roughness:.25,emissive:0x2a4aa0,emissiveIntensity:.25}),P);
  fxI(g,new THREE.BoxGeometry(1,1,1),tdM(0x8a9ab0,{metalness:.8,roughness:.3}),T);fxI(g,auBallG(),fxGlow(0xff3a2a),Lt);},
/* Tunnel dell'Abisso: the trench, its walls going up into the dark, things glowing on the floor */
trench(K,g,r){const W=[],A=[],J=[];[-1,1].forEach(s=>{for(let z=0;z<AU_BL;){const w=20+r()*40;W.push([s*(36+r()*20),0,z,r()*.3,10+r()*20,40+r()*80,w]);z+=w*.8;}});
  for(let k=0;k<70;k++){const s=auS(r);A.push([s*(15+r()*30),.3,r()*AU_BL,0,.3+r()*.5,.3+r()*.5,.3+r()*.5,auPick(r,[0x2fe8ff,0xff4ad8,0x7aff9a])]);}
  for(let k=0;k<18;k++){const s=auS(r);J.push([s*(16+r()*60),6+r()*30,r()*AU_BL,0,1.4+r()*2]);}
  fxI(g,auBoxG(),tdM(0x0a1a22,{roughness:1,flatShading:true}),W);fxI(g,auBallG(),fxGlow(0xffffff),A);
  fxI(g,aug('jelly',()=>new THREE.SphereGeometry(1,12,8,0,6.29,0,Math.PI/2)),fxAdd(0xff7ad8,.3),J);fxI(g,auBallG(),fxGlow(0xffb0f0),J.map(a=>[a[0],a[1]+.3,a[2],0,a[4]*.3]));},
/* the drowned city: arches, broken and fallen columns, heads of statues in the sand */
ruins(K,g,r){const st=tdM(0xb8b4a0,{roughness:.9}),A=[],C=[],F=[],H=[];
  for(let k=0;k<6;k++){const s=auS(r);A.push([s*(22+r()*70),0,r()*AU_BL,r()*3,1,1,1]);}
  for(let k=0;k<50;k++){const s=auS(r),h=3+r()*12;C.push([s*(18+r()*70),0,r()*AU_BL,0,1.2,h,1.2]);}
  for(let k=0;k<12;k++){const s=auS(r);F.push([s*(26+r()*64),1,r()*AU_BL,r()*6,1.2,10+r()*6,1.2,null,0,Math.PI/2]);}
  for(let k=0;k<5;k++){const s=auS(r);H.push([s*(25+r()*50),2,r()*AU_BL,r()*6,4,5,4.2]);}
  fxI(g,aug('arch',()=>new THREE.TorusGeometry(8,1.3,6,16,Math.PI)),st,A,true);fxI(g,auCylG(),st,C,true);fxI(g,aug('col',()=>new THREE.CylinderGeometry(1,1,1,12)),st,F);fxI(g,auBallG(),st,H);},
/* the lagoon: big coral heads in the light, sea grass, brighter shafts from the surface */
lagoon(K,g,r){const C=[],G=[],S=[];for(let k=0;k<60;k++){const s=auS(r),rr=1.5+r()*4;C.push([s*(15+rr+r()*70),0,r()*AU_BL,r()*6,rr,rr*(.6+r()*.5),rr,auPick(r,[0xff7a8a,0xffb05a,0xd88aff,0xffe070,0x5ae8d0])]);}
  for(let k=0;k<220;k++){const s=auS(r);G.push([s*(14+r()*90),0,r()*AU_BL,r()*6,.25,1.5+r()*2.5,.25,auPick(r,[0x4a8a3a,0x6aa04a,0x3a7a4a])]);}
  for(let k=0;k<24;k++){const s=auS(r);S.push([s*(20+r()*120),40,r()*AU_BL,r()*3,6+r()*8,90,1,null,0,(r()-.5)*.3]);}
  fxI(g,auBallG(),tdM(0xffffff,{roughness:.8}),C);fxI(g,auConeG(),tdM(0xffffff,{roughness:.9}),G);fxI(g,new THREE.PlaneGeometry(1,1),fxAdd(0xe0ffff,.09),S);},
/* Ponte dell'Inferno: the ash fields, charred trees and drifts of cinder */
ash(K,g,r){const T=[],B=[],M=[];for(let k=0;k<30;k++){const s=auS(r),x=s*(18+r()*120),z=r()*AU_BL,h=6+r()*9,tilt=(r()-.5)*.3;T.push([x,-2.8,z,0,.35,h,.35,null,tilt,tilt]);
    for(let j=0;j<2;j++)B.push([x,-2.8+h*(.55+j*.2),z,r()*6,3+r()*2,.25,.25,null,0,(r()-.5)*.8]);}
  for(let k=0;k<30;k++){const s=auS(r),w=6+r()*20;M.push([s*(14+w*1.4+r()*140),-2.8,r()*AU_BL,0,w,2+r()*5,w*1.4]);}
  fxI(g,auCylG(),tdM(0x16120f,{roughness:1}),T,true);fxI(g,auBoxG(),tdM(0x16120f,{roughness:1}),B);fxI(g,auBallG(),tdM(0x4a4642,{roughness:1}),M);},
/* the crystal field: clusters of violet crystal glowing out of the rock */
crystals(K,g,r){const X=[],H=[];for(let c=0;c<18;c++){const s=auS(r),cx=s*(18+r()*140),cz=r()*AU_BL;for(let k=0;k<5;k++){const h=4+r()*12;X.push([cx+(r()-.5)*8,-2.8+h*.4,cz+(r()-.5)*8,r()*6,1+r()*2,h,1+r()*2,null,(r()-.5)*.5,(r()-.5)*.5]);}H.push([cx,2,cz,0,9]);}
  fxI(g,new THREE.OctahedronGeometry(1,0),tdM(0x6a2a9a,{emissive:0xb04aff,emissiveIntensity:.85,roughness:.2,metalness:.3,flatShading:true}),X,true);fxI(g,auBallG(),fxAdd(0xb04aff,.1),H);},
/* the fountains of fire: lava thrown up out of the sea, pools glowing round them */
geysers(K,g,r){const J=[],H=[],P=[];for(let k=0;k<12;k++){const s=auS(r),x=s*(30+r()*150),z=r()*AU_BL,h=10+r()*28;J.push([x,-2.8,z,0,1.2+r(),h,1.2+r()]);H.push([x,-2.8+h,z,0,4+r()*3]);P.push([x,-2.7,z,0,9+r()*6,1,9+r()*6]);}
  fxI(g,aug('jet',()=>new THREE.CylinderGeometry(.35,1,1,10).translate(0,.5,0)),fxGlow(0xffa030),J);fxI(g,auBallG(),fxAdd(0xff6a10,.3),H);fxI(g,auFlatG(),fxGlow(0xff5010),P);},
/* Specchio della Luna (all mirrored in the flat): arches of salt at dawn */
saltarch(K,g,r){const up=fxMirrorUp(g),A=[],P=[];for(let k=0;k<5;k++){const s=auS(r),sc=10+r()*8;A.push([s*(30+r()*130),0,r()*AU_BL,r()*6,sc,sc,sc*1.4]);}
  for(let k=0;k<24;k++){const s=auS(r),h=3+r()*9;P.push([s*(16+r()*150),0,r()*AU_BL,0,.8+r(),h,.8+r()]);}
  fxI(up,aug('sarch',()=>new THREE.TorusGeometry(1,.18,8,20,Math.PI)),tdM(0xf4f0f8,{roughness:.6}),A,true);fxI(up,auCylG(),tdM(0xf4f0f8,{roughness:.6}),P,true);fxMirrorDown(g,up);},
/* crystal night: black obelisks with light running up their edges */
obelisks(K,g,r){const up=fxMirrorUp(g),O=[],E=[],T=[];for(let k=0;k<12;k++){const s=auS(r),x=s*(20+r()*140),z=r()*AU_BL,h=20+r()*24;O.push([x,0,z,0,1.8,h,1.8]);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>E.push([x+a*.92,0,z+b*.92,0,.12,h,.12]));T.push([x,h,z,0,1.3,2.4,1.3]);}
  fxI(up,auBoxG(),tdM(0x1a1428,{roughness:.3,metalness:.6}),O,true);fxI(up,auBoxG(),fxGlow(0x8af0ff),E);fxI(up,auConeG(),fxGlow(0xc8f8ff),T);fxMirrorDown(g,up);},
/* under the aurora: spires of ice catching its green */
icespires(K,g,r){const up=fxMirrorUp(g),S=[];for(let k=0;k<34;k++){const s=auS(r),h=10+r()*30;S.push([s*(16+r()*160),0,r()*AU_BL,r()*6,1.5+r()*3,h,1.5+r()*3]);}
  fxI(up,auConeG(),tdM(0xbfefff,{emissive:0x3affd0,emissiveIntensity:.35,roughness:.1,metalness:.2}),S,true);fxMirrorDown(g,up);},
/* Bosco Luminoso: the swamp, black pools under glowing lily pads, reeds, wisps */
swamp(K,g,r){const P=[],L=[],R=[],H=[],W=[];for(let k=0;k<10;k++){const s=auS(r),rr=8+r()*20,x=s*(14+rr*1.15+r()*100),z=r()*AU_BL;P.push([x,.05,z,0,rr,1,rr]);
    for(let j=0;j<10;j++){const a=r()*6.28,d=r()*rr*.8;L.push([x+Math.cos(a)*d,.09,z+Math.sin(a)*d,0,.8+r()*.8,1,.8+r()*.8]);}
    for(let j=0;j<8;j++){const a=r()*6.28,d=rr*(.9+r()*.2),h=1.5+r()*1.5;R.push([x+Math.cos(a)*d,0,z+Math.sin(a)*d,0,.06,h,.06]);H.push([x+Math.cos(a)*d,h,z+Math.sin(a)*d,0,.14,.5,.14]);}}
  for(let k=0;k<30;k++){const s=auS(r);W.push([s*(14+r()*100),1+r()*8,r()*AU_BL,0,.35]);}
  fxI(g,aug('pool',()=>new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2)),tdM(0x061410,{roughness:.05,metalness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),P);
  fxI(g,aug('pad',()=>new THREE.CircleGeometry(1,10).rotateX(-Math.PI/2)),fxGlow(0x6aff8a),L);fxI(g,auCylG(),tdM(0x3a4a2a,{roughness:1}),R);fxI(g,auCylG(),tdM(0x5a3a22,{roughness:1}),H);fxI(g,auBallG(),fxGlow(0x9affd0),W);},
/* the cavern: arches of rock over the road, stalagmites, crystals glowing in the dark */
cave(K,g,r){const A=[],S=[],X=[];for(let z=60;z<AU_BL;z+=150+r()*60)A.push([-6,0,z,0,1,1,1+r()*.6]);
  for(let k=0;k<70;k++){const s=auS(r),h=3+r()*12;S.push([s*(14+r()*90),0,r()*AU_BL,r()*6,.8+r()*1.8,h,.8+r()*1.8]);}
  for(let k=0;k<40;k++){const s=auS(r),sc=.5+r()*1.5;X.push([s*(13+r()*60),sc,r()*AU_BL,r()*6,sc*.6,sc*1.8,sc*.6,null,(r()-.5)*.6,(r()-.5)*.6]);}
  fxI(g,aug('cavearch',()=>new THREE.TorusGeometry(30,6,8,20,Math.PI)),tdM(0x2a2030,{roughness:1,flatShading:true}),A);fxI(g,auConeG(),tdM(0x3a2a3a,{roughness:1}),S);fxI(g,new THREE.OctahedronGeometry(1,0),fxGlow(0xb07aff),X);},
/* dawn in the wood: ordinary trees again, ferns, the low sun coming through in shafts */
dawnwood(K,g,r){const T=[],F=[],B=[];for(let k=0;k<50;k++){const s=auS(r);T.push([s*(16+r()*110),r()*AU_BL,3+r()*3,14+r()*10,4+r()*3,1,r()*6]);}
  for(let k=0;k<90;k++){const s=auS(r);F.push([s*(13+r()*60),0,r()*AU_BL,r()*6,1+r()*.8,.8+r()*.6,1+r()*.8]);}
  for(let k=0;k<20;k++){const s=auS(r);B.push([s*(40+r()*100),46,r()*AU_BL,.6,5+r()*6,80,1,null,0,-.5*s]);}
  auTrees(g,T,0x4a3a2a,0x3a6a2a);fxI(g,auConeG(),tdM(0x3a7a32,{roughness:1}),F);fxI(g,new THREE.PlaneGeometry(1,1),fxAdd(0xffe0a0,.08),B);}};
