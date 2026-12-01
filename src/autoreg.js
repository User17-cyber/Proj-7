/* =====================================================================
   AUTOSTRADA REGIONS. No Autostrada is one landscape any more: each runs
   through four regions in turn, 4.8 km apiece (six of its 800 m blocks),
   and each changes what you can see - what stands beside the road, the
   ground, the hills or the sea on the horizon, the weather, the time of
   day and the light. The sky turns from one region to the next over the
   last few hundred metres, the ground changes along a ragged line across
   the road, and a banner names each region as you enter it. The first
   region is the road as it always was; after the fourth it comes round
   again. The fantasy roads keep their own worlds and bring new things
   into them, under a new light.
   ===================================================================== */
const AU_RN=6,AU_RL=AU_RN*AU_BL,auMod=(a,n)=>((a%n)+n)%n;
const AU_LK=(base,o)=>Object.assign({base},o||{});
const AU_REGIONS={
 sole:[
  {n:'Appennino',look:'forest',scene:'forest',add:['firs'],ground:'grass',hills:{k:'cones',col:0x1b1630},wx:'motes'},
  {n:"Val d'Orcia",look:AU_LK('tuscany',{sky:[0x3468b8,0xd8a870,0xffd498],fog:[0xe6c89c,360,2000],sun:[0xffd8a0,2.7],hemi:[0xc8c0e0,0x6a5030,1],exposure:.98,cloud:{cov:.42,col:0xffe8d0,sun:0xffd090,dir:[.72,.2,.66],pow:900,star:0}}),
   scene:'vines',furn:'forest',ground:'meadow',hills:{k:'rolling',cols:[0xa8a060,0x8a9a50,0xb8a868]},towns:['SIENA','MONTALCINO','PIENZA','AREZZO'],night:0},
  {n:'Pianura Padana',look:AU_LK('autumn',{sky:[0x8f9cae,0xb9c1c9,0xd6dade],fog:[0xc9ced2,60,700],sun:[0xfff2e0,1.3],hemi:[0xc8ced6,0x5a5a48,1.15],exposure:1,cloud:{cov:.95,col:0xd0d4d8,sun:0xfff4e8,dir:[.5,.35,.79],pow:600,star:0}}),
   scene:'plain',furn:'forest',ground:'leaves',towns:['PIACENZA','PARMA','MODENA','BOLOGNA'],night:.1},
  {n:'Vesuvio',look:AU_LK('forest',{sky:[0x03050e,0x0e1430,0x3a2440],fog:[0x101222,200,1300],sun:[0x8a9cff,.6],hemi:[0x34406a,0x120e0c,.95],exposure:1.18,cloud:{cov:.35,col:0x1a1a30,sun:0x8a9cff,dir:[-.4,.5,.77],pow:3000,star:1.1}}),
   scene:'town',furn:'forest',ground:'grass',hills:{k:'volcano',col:0x221c26,side:-1},towns:['CASERTA','NAPOLI','POMPEI','SALERNO'],night:1}],
 riviera:[
  {n:'Scogliere',look:'coast',scene:'coast',ground:'sand',water:{x:75,col:0x1a5a8a},hills:{k:'cones',col:0x6a5a6a,side:-1},tunnel:true,wx:'motes'},
  {n:'Cinque Terre',look:'riviera',scene:'villages',furn:'coast',ground:'grass',water:{x:75,col:0x1a6a90,sand:8},hills:{k:'rolling',side:-1,col:0x4a6a3a,h:2.2,x:300},tunnel:true,towns:['LEVANTO','VERNAZZA','MANAROLA','LERICI'],night:.3},
  {n:'Porto di Genova',look:'harbor',scene:'port',furn:'city',ground:'pavement',water:{x:120,col:0x1a3a50},hills:{k:'cones',side:-1,col:0x3a3a4a},towns:['GENOVA','PORTO','VOLTRI','SAVONA'],night:.6},
  {n:'Costa Azzurra',look:AU_LK('coast',{sky:[0x0a1438,0x24347a,0x8a5a9a],fog:[0x2a2e50,260,1800],sun:[0x9ab0ff,.9],hemi:[0x5a6aa8,0x2a2420,1],exposure:1.12,cloud:{cov:.3,col:0x3a3a6a,sun:0xb0a0ff,dir:[.6,.18,.78],pow:2000,star:.7}}),
   scene:'villas',furn:'coast',ground:'grass',water:{x:75,col:0x0e2444,sand:30},hills:{k:'cones',side:-1,col:0x1e2036,lights:0xffd08a},towns:['MENTONE','MONACO','NIZZA','CANNES'],night:.9}],
 brennero:[
  {n:'Passo del Brennero',look:'alpine',scene:'alpine',ground:'snow',hills:{k:'peaks',col:0x8a9ab8,h:2.2,w:1.4},tunnel:true,wx:'snow',sky:'aurora'},
  {n:"Val d'Isarco",look:AU_LK('alpine',{sky:[0x34548e,0xd89aa0,0xffcf9e],fog:[0xd8b6b0,240,1600],sun:[0xffc8a0,2.1],hemi:[0x9aaed8,0x4a5a3a,1],exposure:1,cloud:{cov:.4,col:0xe8b0b0,sun:0xffb080,dir:[.86,.12,.5],pow:900,star:0}}),
   scene:'orchard',furn:'forest',ground:'meadow',hills:{k:'peaks',col:0x6a7a8a,h:2,w:1.2},towns:['BRESSANONE','CHIUSA','BOLZANO','MERANO'],night:0},
  {n:'Lago di Garda',look:AU_LK('chalet',{fog:[0xc8d8ea,420,2600],sun:[0xfff4e4,2.4],hemi:[0xc8dcff,0x4a6a3a,.9],exposure:.92}),
   scene:'lake',furn:'forest',ground:'grass',water:{x:36,col:0x154456,sand:8},hills:{k:'peaks',col:0x5a6a5a,cap:0xd8e0e8,h:2.4,w:1.1,x:700},towns:['RIVA','ARCO','TORBOLE','MALCESINE'],night:0},
  {n:'Ghiacciaio',look:AU_LK('alpine',{sky:[0x8494a8,0xbcc8d4,0xe6ecf2],fog:[0xdfe6ee,70,650],sun:[0xeef4ff,1.3],hemi:[0xdce8f4,0xb8c4d2,1.35],exposure:.95,cloud:{cov:1.05,col:0xd8dee6,sun:0xffffff,dir:[.4,.6,.69],pow:2000,star:0}}),
   scene:'glacier',furn:'alpine',ground:'snow',hills:{k:'peaks',col:0xdfe6ee,cap:0xffffff,h:2.6,w:1.3},tunnel:true,towns:['VIPITENO','STELVIO','RESIA','BRENNERO'],wx:'snow',night:0}],
 tang:[
  {n:'Centro',look:'city',scene:'city',ground:'pavement',hills:{k:'skyline',lit:.45,h:1.2}},
  {n:'Zona industriale',look:AU_LK('city',{sky:[0x070403,0x24140a,0x6a3a12],fog:[0x3a220e,110,850],sun:[0xffa050,.8],hemi:[0x6a4a2a,0x1a1008,1.25],exposure:1.12,cloud:{cov:.75,col:0x3a2414,sun:0xff9040,dir:[.38,.52,.76],pow:3200,star:.05}}),
   scene:'industry',furn:'city',ground:'pavement',hills:{k:'skyline',lit:.15,h:.6,win:'i'},towns:['MARGHERA','DOGANA','INTERPORTO','RAFFINERIA']},
  {n:'Aeroporto',look:AU_LK('city',{sky:[0x01030b,0x081634,0x183a66],fog:[0x0a1426,220,1500],sun:[0x9ab4ff,.9],hemi:[0x3a4a7a,0x0c1018,1.15],exposure:1.12,cloud:{cov:.25,col:0x101a30,sun:0x8aa0ff,dir:[.38,.52,.76],pow:3200,star:1.2}}),
   scene:'airport',furn:'city',ground:'grass',towns:['MALPENSA','LINATE','TERMINAL 1','CARGO'],sky:'plane'},
  {n:'Fiera',look:AU_LK('city',{sky:[0x08030f,0x260a36,0x5a1a58],fog:[0x1c0a26,150,1100],sun:[0xff80d0,.8],hemi:[0x6a3a8a,0x140a18,1.3],exposure:1.15,cloud:{cov:.5,col:0x2a1030,sun:0xff70c0,dir:[.38,.52,.76],pow:3200,star:.3}}),
   scene:'fair',furn:'city',ground:'pavement',hills:{k:'skyline',lit:.5,edge:[0xff2fa0,0x9a5cff,0x2fe8ff],win:'f'},towns:['FIERA','STADIO','LUNA PARK','EXPO']}],
 deserto:[
  {n:'Altopiano',look:'desert',scene:'desert',ground:'salt',hills:{k:'cones',col:0x9a6a4a},wx:'dust'},
  {n:'Mare di dune',look:AU_LK('desert',{sky:[0x3a6cc0,0xb8a888,0xf0c890],fog:[0xe0b47a,520,2700],sun:[0xffe2b0,3.3],hemi:[0xa8b4d0,0x8a5a32,.7],exposure:.86,cloud:{cov:.1,col:0xf4e8d0,sun:0xfff0d0,dir:[.75,.26,.6],pow:1200,star:0}}),
   scene:'dunes',furn:'desert',ground:'sand',hills:{k:'rolling',col:0xd8b47a,h:1.6,w:1.4},towns:['ERG','KSAR','DUNE','OASI'],wx:'dust'},
  {n:'Canyon rosso',look:'canyon',scene:'canyon',furn:'canyon',ground:'redsand',hills:{k:'mesas',col:0x9a4a2a,h:1.2},towns:['GOLA','ARCO','ROCCIA','PIETRA']},
  {n:'Saline',look:AU_LK('desert',{sky:[0x02030a,0x0a1430,0x2a3458],fog:[0x101830,600,2600],sun:[0xb8c8ff,1],hemi:[0x4a5a8a,0x3a3a44,1.05],exposure:1.12,cloud:{cov:.15,col:0x101828,sun:0xb8c8ff,dir:[-.5,.4,.77],pow:4000,star:1.5}}),
   scene:'salt',furn:'desert',ground:'salt',hills:{k:'cones',col:0x2a3040,h:.7,x:900},towns:['SALINE','LUNA','SALE','MIRAGGIO'],night:1}],
 neon:[
  {n:'La Griglia',look:'synth',scene:'synth',ground:'grid',hills:{k:'wire',cols:[0xff2fa0,0x9a5cff]}},
  {n:'Neon City',look:AU_LK('synth',{sky:[0x00040c,0x00243e,0x00b8e8],fog:[0x021624,200,1400],sun:[0x7af0ff,1.4],hemi:[0x2a6aaa,0x0a1a2a,1.2],cloud:{sun:0x2fe8ff}}),
   scene:'neoncity',furn:'synth',ground:'grid',hills:{k:'skyline',lit:.3,edge:[0x2fe8ff,0xff2fa0],win:'n',h:1.4},towns:['SECTOR 7','DOWNTOWN','NEXUS','GRIDLINE']},
  {n:'Viale delle palme',look:AU_LK('synth',{sky:[0x14031f,0x7a1650,0xff9a3a],fog:[0x401236,260,1600],sun:[0xffa0c0,1.7],hemi:[0x9a3a8a,0x2a0a1a,1.15],cloud:{sun:0xffa040}}),
   scene:'synthpalms',furn:'synth',ground:'grid',hills:{k:'wire',cols:[0xffa02f,0xff2fa0]},towns:['SUNSET','OCEAN DRIVE','MIAMI','VICE']},
  {n:'Iperspazio',look:AU_LK('synth',{sky:[0x000000,0x08021a,0x2a0a5a],fog:[0x05010e,320,2200],sun:[0xb08aff,1.2],hemi:[0x4a2a9a,0x0a0418,1.1],cloud:{star:1.5,sun:0x9a5cff}}),
   scene:'warp',furn:'synth',ground:'grid',towns:['ARCADIA','WARP','VOID','PIXEL']}],
 cielo:[
  {n:'Alba sulle nuvole',look:'skyroad'},
  {n:'Arcipelago',look:AU_LK('skyroad',{sky:[0x1a56c0,0x5a98e8,0xcfe4f8],fog:[0xdfeaf6,900,3600],sun:[0xffffff,2.6],hemi:[0xc8dcff,0xe8eef4,1],exposure:.88,cloud:{cov:.3,col:0xffffff,sun:0xfff8f0,dir:[.3,.8,.52],pow:1600,star:0}}),acc:'isles'},
  {n:'Temporale',look:AU_LK('skyroad',{sky:[0x1a1e26,0x3a4250,0x6a7480],fog:[0x4a5260,300,1600],sun:[0xc8d0e0,.8],hemi:[0x6a7484,0x3a4048,1],exposure:1.05,cloud:{cov:1.1,col:0x3a4048,sun:0x8a94a4,dir:[.3,.5,.81],pow:1500,star:0}}),acc:'stormclouds',sky:'storm'},
  {n:'Notte stellata',look:AU_LK('skyroad',{sky:[0x020410,0x0a1838,0x2a3a6a],fog:[0x101a34,700,3200],sun:[0x9ab0ff,.8],hemi:[0x3a4a7a,0x1a2030,.9],exposure:1.12,cloud:{cov:.25,col:0x1a2a4a,sun:0x9ab0ff,dir:[-.5,.4,.77],pow:3000,star:1.5}}),acc:'lanterns',sky:'aurora'}],
 orbita:[
  {n:'Via Lattea',look:'orbit'},
  {n:'Nebulosa',look:AU_LK('orbit',{sky:[0x05010a,0x1a0626,0x4a1250],fog:[0x2a0a36,500,3000],sun:[0xff9ad8,2],hemi:[0x8a3aa0,0x1a0a20,.8],exposure:1.08,cloud:{star:1.2}}),acc:'nebula'},
  {n:'Anelli di ghiaccio',look:AU_LK('orbit',{sky:[0x000208,0x041028,0x0a2a4a],fog:[0x061a30,800,4000],sun:[0xe0f0ff,3],hemi:[0x8ab0d8,0x1a2a3a,.75]}),acc:'icering'},
  {n:'Stella gigante',look:AU_LK('orbit',{sky:[0x080202,0x2a0a04,0x8a3a10],fog:[0x3a1406,900,4200],sun:[0xffc070,3.2],hemi:[0xffa060,0x3a1a10,.9],exposure:1.05}),acc:'starport',sky:'star'}],
 abisso:[
  {n:'Barriera corallina',look:'abyss'},
  {n:'Fossa',look:AU_LK('abyss',{sky:[0x000206,0x000e1c,0x002234],fog:[0x01121c,14,150],sun:[0x5ab8ff,.7],hemi:[0x1a5a80,0x020a10,.9],exposure:1.2}),acc:'trench'},
  {n:'Città sommersa',look:AU_LK('abyss',{sky:[0x001410,0x003a30,0x1a6a58],fog:[0x0a4a40,22,220],sun:[0xa8ffd8,1.1],hemi:[0x3aa088,0x0a2018,1.2]}),acc:'ruins'},
  {n:'Laguna',look:AU_LK('abyss',{sky:[0x0a5a8a,0x1aa0c0,0x6ae0e8],fog:[0x2aa8c0,40,420],sun:[0xe0ffff,2.2],hemi:[0x8ae8ff,0x5a8a70,1.4],exposure:1}),acc:'lagoon'}],
 inferno:[
  {n:'Mare di lava',look:'inferno'},
  {n:'Ceneri',look:AU_LK('inferno',{sky:[0x0c0a0a,0x2a2624,0x5a524a],fog:[0x3a3632,120,1000],sun:[0xffc8a0,1],hemi:[0x5a5450,0x2a1a10,.9],exposure:1.1,cloud:{cov:1,col:0x2a2624,sun:0xff9a6a,dir:[.25,.2,.95],pow:600,star:0}}),acc:'ash',tint:{col:0x5a4a44,em:.3},wx:'dust'},
  {n:'Cristalli',look:AU_LK('inferno',{sky:[0x06020e,0x2a0a3a,0x8a2a9a],fog:[0x2a0a36,180,1400],sun:[0xd08aff,1.4],hemi:[0x7a3aa0,0x3a0a40,.95]}),acc:'crystals',tint:{col:0xb070ff,em:.8}},
  {n:'Fontane di fuoco',look:AU_LK('inferno',{sky:[0x1a0402,0x7a1a06,0xffa030],fog:[0x8a2a08,160,1300],sun:[0xffc060,2],hemi:[0xff8040,0xff4010,1],exposure:1.12}),acc:'geysers',tint:{col:0xffffff,em:1.6},wx:'embers'}],
 specchio:[
  {n:'Specchio della Luna',look:'mirror'},
  {n:"Alba d'oro",look:AU_LK('mirror',{sky:[0x2a3a8a,0xe09a6a,0xffd88a],fog:[0xf0c898,700,3200],sun:[0xffe0a0,2.2],hemi:[0xffd8b0,0xfff0d8,1.1],exposure:.95,cloud:{cov:.3,col:0xffc0a0,sun:0xffd080,dir:[.8,.15,.58],pow:900,star:0}}),acc:'saltarch'},
  {n:'Notte di cristallo',look:AU_LK('mirror',{sky:[0x02030c,0x0a1640,0x2a3a7a],fog:[0x141c40,500,2800],sun:[0x9ab8ff,1],hemi:[0x4a5aa0,0x8a9ad8,1],exposure:1.1,cloud:{cov:.15,col:0x101a30,sun:0x9ab8ff,dir:[-.35,.14,.93],pow:800,star:1.6}}),acc:'obelisks'},
  {n:'Aurora',look:AU_LK('mirror',{sky:[0x010a10,0x06303a,0x1a8a7a],fog:[0x0a3a3a,500,2800],sun:[0x8affd8,1.1],hemi:[0x3aa090,0x6ad8c0,1],exposure:1.12,cloud:{star:1.2,sun:0x8affd8}}),acc:'icespires',sky:'aurora'}],
 fungaia:[
  {n:'Bosco Luminoso',look:'mycelium'},
  {n:'Palude',look:AU_LK('mycelium',{sky:[0x020a04,0x0a2a10,0x1a4a20],fog:[0x0e3014,50,480],sun:[0x8aff9a,.6],hemi:[0x2a7a3a,0x0a1a0a,1.1],exposure:1.2}),acc:'swamp'},
  {n:'Caverna',look:AU_LK('mycelium',{sky:[0x030208,0x120a24,0x2a1448],fog:[0x160c2a,40,420],sun:[0xb08aff,.5],hemi:[0x4a2a8a,0x0a0614,1.05],exposure:1.22}),acc:'cave'},
  {n:'Alba nel bosco',look:AU_LK('mycelium',{sky:[0x3a5aa0,0xd8a0a0,0xffd8a8],fog:[0xc8b0a8,90,800],sun:[0xffd0a0,1.8],hemi:[0xb8c0e0,0x4a5a3a,1],exposure:1,cloud:{cov:.4,col:0xe8b8b0,sun:0xffc080,dir:[.8,.15,.58],pow:900,star:0}}),acc:'dawnwood'}]};
/* a region's look: a theme, or a theme with some of it changed */
function auRegs(key){const L=AU_REGIONS[key];if(!L)return null;
  L.forEach(r=>{if(r.lk)return;const o=typeof r.look==='string'?{base:r.look}:r.look,B=THEMES[o.base]||THEMES.forest;r.lk=Object.assign({},B,o);r.lk.cloud=Object.assign({},B.cloud,o.cloud||{});if(r.night==null)r.night=TD_NIGHT[o.base]||0;});return L;}
const auKey=R=>Object.keys(AUTOS).find(k=>AUTOS[k]===R);
/* the light part way from one look to the next: what applyTheme sets, blended */
const AUC=[0,1,2,3,4,5,6,7,8,9].map(()=>new THREE.Color()),AUV=[new THREE.Vector3(),new THREE.Vector3()];
const auMix=(i,a,b,t)=>AUC[i].set(a).lerp(AUC[9].set(b),t);
function auSetLook(A,B,t,st){const u=sky.material.uniforms,l=(a,b)=>a+(b-a)*t,cf=camera.far*.92,a=A.cloud,b=B.cloud;
  u.top.value.copy(auMix(0,A.sky[0],B.sky[0],t));u.mid.value.copy(auMix(1,A.sky[1],B.sky[1],t));u.hor.value.copy(auMix(2,A.sky[2],B.sky[2],t));
  scene.fog.color.copy(auMix(3,A.fog[0],B.fog[0],t));scene.fog.near=Math.min(l(A.fog[1],B.fog[1]),cf*.33);scene.fog.far=Math.min(l(A.fog[2],B.fog[2]),cf);
  sun.color.copy(auMix(4,A.sun[0],B.sun[0],t)).convertSRGBToLinear();sun.intensity=l(A.sun[1],B.sun[1]);
  hemi.color.copy(auMix(5,A.hemi[0],B.hemi[0],t)).convertSRGBToLinear();hemi.groundColor.copy(auMix(6,A.hemi[1],B.hemi[1],t)).convertSRGBToLinear();hemi.intensity=st.hemi=l(A.hemi[2],B.hemi[2]);
  renderer.toneMappingExposure=l(A.exposure,B.exposure);u.mode.value=t<.5?(A.skyMode||0):(B.skyMode||0);
  u.cov.value=l(a.cov,b.cov);u.cloudCol.value.copy(auMix(7,a.col,b.col,t));u.sunCol.value.copy(auMix(8,a.sun,b.sun,t));u.sunPow.value=Math.exp(l(Math.log(a.pow),Math.log(b.pow)));u.starAmt.value=l(a.star,b.star);
  u.sunDir.value.copy(AUV[0].set(a.dir[0],a.dir[1],a.dir[2]).normalize().lerp(AUV[1].set(b.dir[0],b.dir[1],b.dir[2]).normalize(),t).normalize());}
/* the line where one region's ground gives way to the next: ragged, the same from either side */
const auEdge=(x,b)=>{const q=b*1.37+.5;return 150*(Math.sin(x*.0041+q*2.1)*.55+Math.sin(x*.0113+q*5.3)*.3+Math.sin(x*.029+q*3.7)*.15);};
/* a region's land: its ground (with the beach and the water, if it has them) and its horizon, in its own 4.8 km */
function auLand(r,k,n){const g=new THREE.Group();g.userData.td=1;g.visible=false;world.add(g);
  const wa=r.water,xs=wa?wa.x:1e9,sb=wa&&wa.sand?xs-wa.sand:xs,X=[];for(let x=-1700;x<=1700;x+=50)X.push(x);if(wa)X.push(xs,sb);
  const C=[...new Set(X)].sort((a,b)=>a-b),mi=x=>x>=xs?2:x>=sb?1:0,pos=[],uv=[],nor=[],idx=[],geo=new THREE.BufferGeometry();
  C.forEach(x=>{const z0=auEdge(x,k),z1=AU_RL+auEdge(x,auMod(k+1,n)),u=(x+1600)/3200;pos.push(x,0,z0,x,0,z1);uv.push(u,z0/3200,u,z1/3200);nor.push(0,1,0,0,1,0);});
  let cur=-1,start=0;for(let i=0;i<C.length-1;i++){const m=mi((C[i]+C[i+1])/2);if(m!==cur){if(cur>=0)geo.addGroup(start,i*6-start,cur);cur=m;start=i*6;}const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  geo.addGroup(start,(C.length-1)*6-start,cur);geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const water=wa?tdTex('auwater'+wa.col,()=>new THREE.MeshStandardMaterial({color:wa.col,roughness:.12,metalness:.25,envMapIntensity:1.2})):null,G=GROUND[r.ground]||grassMat;
  if(r.ground!=='none'){const m=new THREE.Mesh(geo,[G,GROUND.sand,water||G]);m.receiveShadow=true;g.add(m);}   // 'none': the blocks bring their own ground
  g.position.y=r.landY||0;   // a region whose land lies below the road (the viaduct over the city)
  if(r.hills&&AU_HILLS[r.hills.k])AU_HILLS[r.hills.k](g,r.hills,fxRnd(7177+k*331));return g;}
function auLandPlace(land,z){const n=land.length,cur=Math.floor(z/AU_RL);land.forEach(g=>g.visible=false);for(let s=cur-1;s<=cur+1;s++){const g=land[auMod(s,n)];g.position.z=s*AU_RL;g.visible=true;}}
/* what every road's regions share: the light, the reflections, the weather, what is in the sky, the banner */
function auRun(R,regs,fix){const n=regs.length,st={a:null,t:-1,env:null,cur:null,hemi:hemi.intensity},S=new THREE.Group(),Wt=new Float32Array(n),wx={},sk=[];S.userData.td=1;world.add(S);
  regs.forEach((r,k)=>{if(r.wx&&!wx[r.wx]){const i=world.children.length;addWeather(r.wx);wx[r.wx]=world.children[i];}
    [].concat(r.sky||[]).forEach(nm=>{const f=AU_SKY[nm]&&AU_SKY[nm](S,r,st);if(f)sk.push([k,f]);});});
  ambient.push(dt=>sk.forEach(([k,f])=>f(Wt[k],dt)));
  return {st,update(z){const B=Math.round(z/AU_RL),t0=clamp((z-B*AU_RL+650)/900,0,1),t=t0*t0*(3-2*t0),ka=auMod(B-1,n),kb=auMod(B,n);
    if(B!==st.a||t!==st.t){auSetLook(regs[ka].lk,regs[kb].lk,t,st);st.a=B;st.t=t;st.ka=ka;st.kb=kb;if(fix)fix(st);}
    const dom=t<.5?ka:kb;if(dom!==st.env){st.env=dom;const E=regs[dom].lk.env||regs[dom].lk.sky;buildEnv(E[0],E[1],E[2]);}
    Wt.fill(0);Wt[ka]=1-t;Wt[kb]+=t;
    for(const k in wx){let w=0;regs.forEach((r,i)=>{if(r.wx===k)w+=Wt[i];});wx[k].visible=w>.02;wx[k].material.opacity=Math.min(1,w);}
    S.position.set(0,0,z);
    const cur=Math.floor(z/AU_RL);if(cur!==st.cur){if(st.cur!=null&&game&&game.mode==='infinite')frBanner(regs[auMod(cur,n)].n,R.name);st.cur=cur;}}};}
const auMts=()=>world.children.find(o=>o.isGroup&&o.children.length===10&&o.children[0].geometry&&o.children[0].geometry.type==='ConeGeometry');
/* every shader the regions need, compiled while the road is built rather than at a region's edge */
function auCompile(list){const hid=list.filter(o=>o&&!o.visible);hid.forEach(o=>o.visible=true);try{renderer.compile(scene,camera);}catch(e){console.warn('precompile',e);}hid.forEach(o=>o.visible=false);}
/* scenery a block builder adds for its region (see auBlock) */
function auSceneHook(g,R,gi,night,rnd){const r=R.reg;if(!r)return;[r.scene].concat(r.add||[]).forEach(k=>{const f=AU_SCENES[k];if(f)f(g,rnd,gi,night,r);});}

/* ---- the motorways: blocks for each region, the land under them, the traffic, the cameras ---- */
autoExtras=function(R){const regs=auRegs(auKey(R));if(!regs)return;const n=regs.length,V=R.vars||3,Wn=Math.min(V,R.win||3);   // block variants per region, blocks in view (a road that sees further keeps more)
  inf.trees.cone.visible=inf.trees.trunk.visible=false;inf.gnd.visible=false;const mts=auMts();if(mts)mts.visible=false;
  const blk=regs.map((r,k)=>[...Array(V).keys()].map(gi=>{const b=auBlock(Object.assign({},R,{theme:r.furn||R.theme,scene:r.scene,towns:r.towns||R.towns,tunnel:!!r.tunnel,seed:k*7,reg:r}),gi,r.night);
    if(r.tunnel&&gi===2)b.userData.tun=[AU_BL*.2-6,AU_BL*.56+6];b.visible=false;world.add(b);return b;})),all=blk.flat();
  const land=regs.map((r,k)=>auLand(r,k,n)),run=auRun(R,regs);
  /* traffic on the other carriageway, coming at you */
  const pool=CARS.filter(c=>!c.concept&&!c.noAI&&!c.forklift&&!c.build),cars=[];
  for(let i=0;i<9;i++){const c=pool[i%pool.length],m=buildCar(c,PAINTS[(i*5)%PAINTS.length][1],false,true);m.rotation.y=Math.PI;m.userData.td=1;world.add(m);cars.push({m,v:28+Math.random()*12,x:i%2?-18.2:-25.8});}
  const truck=[0,1].map(i=>{const g=new THREE.Group();tdBox(g,tdM(i?0xf2f2f0:0xc8281e,{roughness:.5}),2.5,3.6,12,0,2.2,-1.5,true);tdBox(g,tdM(0x2a4a8a,{roughness:.4}),2.4,2.8,2.6,0,1.8,6.2,true);g.userData.td=1;world.add(g);return {m:g,v:24+i*3,x:-25.8};});
  const traffic=cars.concat(truck);traffic.forEach((t,i)=>{t.z=200+i*110;});
  ambient.push(dt=>{const pz=player.veh?player.veh.z:0;
    traffic.forEach(t=>{t.z-=t.v*dt;if(t.z<pz-160)t.z=pz+700+Math.random()*700;t.m.position.set(t.x,0,t.z);if(t.m.userData.wheels)t.m.userData.wheels.forEach(w=>w.rotation.x-=t.v*dt/.35);});
    all.forEach(b=>{const c=b.userData.cam;if(c.t>0){c.t-=dt;c.flash.material.opacity=Math.max(0,c.t/.18);}if(!b.visible)return;if(b.userData.spin)b.userData.spin.forEach(w=>w.rotation.z+=dt*.12);if(b.userData.tick)b.userData.tick(dt);});});
  /* the blocks follow you, each from the region it falls in; a camera you pass reads your speed */
  let last=null,act=[];const up=inf.update;
  inf.update=function(z){up.call(this,z);const i0=Math.floor((z-200)/AU_BL);act.forEach(b=>b.visible=false);act=[];
    for(let k=0;k<Wn;k++){const idx=i0+k,b=blk[auMod(Math.floor(idx/AU_RN),n)][auMod(idx,V)];b.position.z=idx*AU_BL;b.visible=true;act.push(b);
      if(b.userData.city)b.userData.city.scale.x=auMod(Math.floor(idx/V),2)?-1:1;}   // a variant met again in the same region comes the other way round
    auLandPlace(land,z);
    inf.poles.forEach(p=>{p.visible=!act.some(b=>b.userData.tun&&p.position.z>b.position.z+b.userData.tun[0]&&p.position.z<b.position.z+b.userData.tun[1]);});   // no lamp posts through a tunnel roof
    if(last!=null&&game&&game.mode==='infinite'&&player.veh)act.forEach(b=>{const cz=b.position.z+b.userData.cam.z;if(last<cz&&z>=cz){const mph=player.veh.mph,c=b.userData.cam;c.board.draw(mph);c.t=.18;
      if(mph>TRAP_FROM)award(Math.round((mph-TRAP_FROM)*AUTO_CAM_RATE),`Autovelox ${Math.round(mph)} mph`);}});
    last=z;run.update(z);};
  auCompile(all.concat(land));};

/* ---- the fantasy roads: their own world as before, with each region's light and what it brings ---- */
function auDome(d){const u=sky.material.uniforms,p=d.geometry.attributes.position,c=d.geometry.attributes.color,t=AUC[9];
  for(let i=0;i<p.count;i++){const h=Math.min(1,-p.getY(i)/1300);t.copy(u.hor.value).lerp(u.mid.value,Math.min(1,h/.12));if(h>.12)t.lerp(u.top.value,Math.pow((h-.12)/.88,.6));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}
fxExtras=function(R){const F=AUFX[R.fx],th=R.theme,K={R,F,night:TD_NIGHT[th]||0,t:0,z:0},regs=auRegs(auKey(R)),n=regs?regs.length:1;
  inf.trees.cone.visible=inf.trees.trunk.visible=false;inf.marks.forEach(m=>m.visible=false);if(F.noPoles!==false)inf.poles.forEach(p=>p.visible=false);
  const mts=auMts();if(mts)mts.visible=false;
  const ribbon=inf.road.children[0],wallG=inf.road.children[1];
  if(F.road)ribbon.material=F.road();
  if(F.walls==='hide'&&wallG)wallG.visible=false;else if(F.walls&&wallG)wallG.traverse(o=>{if(o.isMesh)o.material=F.walls();});
  if(F.ground===null)inf.gnd.visible=false;else if(F.ground){inf.gnd.material=F.ground();if(F.groundY!=null)inf.gnd.position.y=F.groundY;}
  if(F.setup)F.setup(K);
  const blocks=[0,1,2].map(i=>{const g=new THREE.Group();g.userData.td=1;g.userData.noMerge=true;const rnd=fxRnd(97+i*1931+R.fx.length*71);F.block(K,g,rnd,i);fxGate(K,g,F.gate,i);world.add(g);return g;});
  const skyG=new THREE.Group();skyG.userData.td=1;world.add(skyG);if(F.sky)F.sky(K,skyG);
  const tiles=F.far?fxTiles(F.farP||1200,t=>F.far(K,t,fxRnd(4231+R.fx.length*7))):null;
  K.blocks=blocks;K.sky=skyG;K.tiles=tiles;
  /* what each region brings, block by block alongside the road's own */
  const acc=regs?regs.map((r,k)=>[0,1,2].map(gi=>{if(!r.acc||!AU_ACC[r.acc])return null;const g=new THREE.Group();g.userData.td=1;g.userData.noMerge=true;g.visible=false;AU_ACC[r.acc](K,g,fxRnd(53+k*7919+gi*131),gi,r);world.add(g);return g;})):[];
  /* the parts of the road's sky drawn in its own colours: the fog-coloured rim round the cloud sea, the mirrored dome under the glass */
  let rim=null,dome=null;skyG.traverse(o=>{if(!o.isMesh||!o.material||o.material.side!==THREE.BackSide)return;if(o.geometry.type==='CylinderGeometry')rim=o;else if(o.material.vertexColors)dome=o;});
  const gm=inf.gnd.visible&&inf.gnd.material&&inf.gnd.material.color?inf.gnd.material:null,g0=gm?{c:gm.color.clone(),e:gm.emissiveIntensity||0}:null,tc=new THREE.Color();
  const fix=st=>{if(rim)rim.material.color.copy(scene.fog.color);if(dome)auDome(dome);
    if(g0&&regs.some(r=>r.tint)){const A=regs[st.ka].tint,B=regs[st.kb].tint,ea=A?A.em:1,eb=B?B.em:1;gm.color.copy(A?tc.set(A.col):g0.c).lerp(AUC[9].set(B?B.col:g0.c.getHex()),st.t);gm.emissiveIntensity=g0.e*(ea+(eb-ea)*st.t);}};
  const run=regs?auRun(R,regs,fix):null;
  ambient.push(dt=>{K.t+=dt;if(F.tick)F.tick(K,dt);
    blocks.forEach(b=>{const c=b.userData.cam;if(c.t>0){c.t-=dt;c.flash.material.opacity=Math.max(0,c.t/.25)*.8;}});});
  let last=null,act=[];const up=inf.update;
  inf.update=function(z){up.call(this,z);K.z=z;const i0=Math.floor((z-200)/AU_BL);act.forEach(g=>g.visible=false);act=[];
    for(let k=0;k<3;k++){const idx=i0+k;blocks[auMod(idx,3)].position.z=idx*AU_BL;const a=acc.length?acc[auMod(Math.floor(idx/AU_RN),n)][auMod(idx,3)]:null;if(a){a.position.z=idx*AU_BL;a.visible=true;act.push(a);}}
    skyG.position.z=z;if(tiles)tiles.update(z);
    if(last!=null&&game&&game.mode==='infinite'&&player.veh)blocks.forEach(b=>{const c=b.userData.cam,cz=b.position.z+c.z;if(last<cz&&z>=cz){const mph=player.veh.mph;c.board.draw(mph);c.t=.25;
      if(mph>TRAP_FROM)award(Math.round((mph-TRAP_FROM)*AUTO_CAM_RATE),`${R.name} gate ${Math.round(mph)} mph`);}});
    last=z;if(run)run.update(z);};
  auCompile(acc.flat());};
/* the menu says what is coming */
{const ri=renderRaceInfo;renderRaceInfo=function(){ri.apply(this,arguments);if(state.mode!=='infinite')return;const L=AU_REGIONS[state.auto]||AU_REGIONS.sole,el=$('#raceBlurb');
  if(el&&L)el.textContent+=` It changes every ${(AU_RL/1000).toFixed(1)} km: ${L.map(r=>r.n).join(' · ')}, then round again.`;};}
