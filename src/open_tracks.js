/* ---- Open country (v176): the tracks ---------------------------------------------------------------
   Each is laid out from its checkpoints: the arches sit on a rough ring, and the route between two of
   them bows out round whatever lies on the straight line - a dune, a pond, a ridge with a slot through
   it, a salt pan - so the straight line is the shortcut and the land decides what it costs. */
function olPlan(G,dets,lead){const N=G.length;let cx=0,cz=0;G.forEach(p=>{cx+=p[0]/N;cz+=p[1]/N;});const pts=[];
  for(let i=0;i<N;i++){const A=G[i],B=G[(i+1)%N],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);let px=-dz/L,pz=dx/L;if(px*((A[0]+B[0])/2-cx)+pz*((A[1]+B[1])/2-cz)<0){px=-px;pz=-pz;}
    pts.push(A);if(i===0)pts.push([A[0]+lead[0],A[1]+lead[1]]);const d=dets[i]||[];d.forEach((o,k)=>{const t=(k+1)/(d.length+1);pts.push([A[0]+dx*t+px*o,A[1]+dz*t+pz*o]);});
    if(i===N-1)pts.push([G[0][0]-lead[0],G[0][1]-lead[1]]);}
  return pts;}
/* a frame on the straight line between two arches: along it (a), across it pointing out of the ring (p) */
function olLeg(G,i){const N=G.length,A=G[i],B=G[(i+1)%N],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);let cx=0,cz=0;G.forEach(p=>{cx+=p[0]/N;cz+=p[1]/N;});
  const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];let px=-dz/L,pz=dx/L;if(px*(m[0]-cx)+pz*(m[1]-cz)<0){px=-px;pz=-pz;}
  return {m,L,at:(t,o)=>[A[0]+dx*t+px*o,A[1]+dz*t+pz*o],loc:(x,z)=>[(x-m[0])*dx/L+(z-m[1])*dz/L,(x-m[0])*px+(z-m[1])*pz]};}

/* ---- Mare di Sabbia: a rally raid through the dunes ---- */
THEMES.erg={sky:[0x2a64c0,0x86b2e2,0xe8d4b0],fog:[0xd2bf9c,700,3200],sun:[0xfff0d6,2.6],hemi:[0x9ab8e4,0x8a6a40,.85],ground:'sand',exposure:.8,
  cloud:{cov:.16,col:0xffffff,sun:0xfff4e0,dir:[.45,.66,.6],pow:2600,star:0},stands:[0xff6a13,0x1e4fd0]};
{const G=[[0,0],[600,-90],[975,-525],[712,-975],[187,-1087],[-262,-750],[-375,-300]],L1=olLeg(G,1),L3=olLeg(G,3),L4=olLeg(G,4),L5=olLeg(G,5),L2=olLeg(G,2),
  DU=L1.m,OA=L3.at(.5,30),
  /* the dune field: transverse ridges across the wind, crests bent by noise, gentle up the windward side and steep down the slip face */
  dunes=(x,z)=>{const u=x*.83+z*.56,v=-x*.56+z*.83,w=u/140+1.4*olFbm(v/380+3,u/900,5,3),f=w-Math.floor(w),p=f<.75?Math.sin(f/.75*Math.PI/2)**2:Math.pow((1-f)/.25,1.6);return p*(3+13*olFbm(x/520,z/520,9,3));},
  pan=(x,z)=>{const [a,p]=L5.loc(x,z);return Math.hypot(a/170,p/105);},
  jebel=(x,z)=>{const [a,p]=L4.loc(x,z),r=Math.exp(-((a/30)**2))*olSS(-150,-95,p)*olSS(330,250,p);return r*(30+8*olFbm(x/26,z/26,41,3))*(1-.9*Math.exp(-((p/9)**2)));},
  pond=(x,z)=>Math.hypot(x-OA[0],z-OA[1]),
  h=(x,z)=>{let y=4+5*olFbm(x/700,z/700,3,3);const dO=pond(x,z),dP=pan(x,z);y+=dunes(x,z)*olSS(90,240,dO)*olSS(.9,1.6,dP);
    {const d=Math.hypot(x-DU[0],z-DU[1]),a=Math.atan2(z-DU[1],x-DU[0]);y+=46*Math.exp(-((d/(150*(1+.18*Math.sin(5*a+1))))**2)*1.4);}
    y-=12*Math.exp(-((dO/90)**2));if(dP<1.25)y+=(1.4-y)*(1-olSS(.85,1.25,dP));return y+jebel(x,z);};
  TRACKS.push({id:'sabbia',name:'Mare di Sabbia',theme:'erg',laps:2,
    blurb:'Open country: a rally raid through the dunes, no walls anywhere. Drive through the checkpoint arches in order and take any line you like between them: over the big dune, through the slot in the ridge, across the salt pan, past the oasis.',
    pts:olPlan(G,[[40],[150,230,150],[85,-85,85,-60],[-120,-160,-120],[-150,-200,-150],[150,180,150],[-40]],[150,0]),
    open:{seed:11,route:0,water:-1,hw:8,oob:260,drift:.5,gates:G,h,
      kind:(x,z,y,d,sl)=>{if(pan(x,z)<1.02)return 11;const dO=pond(x,z);if(dO<125&&y>-1.2)return dO<85?1:9;if(jebel(x,z)>2.5||sl>.95)return 3;return sl<.09&&y<10?9:2;},
      col:(c,k,y,x,z,sl)=>{const n=olFbm(x/38,z/38,21,2);if(k===11)c.setRGB(.92,.89,.83).multiplyScalar(.94+.1*n);else if(k===3)c.setRGB(.56,.36,.24).multiplyScalar(.85+.3*n);else if(k===1)c.setRGB(.42,.5,.24).multiplyScalar(.85+.3*n);
        else c.setRGB(.8-.1*Math.min(1,sl*2),.6-.09*Math.min(1,sl*2),.39-.06*Math.min(1,sl*2)).multiplyScalar((k===9?.92:1)*(.93+.12*n));},
      rcol:(c,x,z)=>c.setRGB(.56,.45,.34).multiplyScalar(.94+.12*olNoise(x/9,z/9,4)),
      rib:{a:'rgba(90,64,40,.4)',b:'rgba(225,200,165,.3)',rut:'rgba(70,50,32,.34)'},dust:{2:0xe0c088,9:0xd8b884,11:0xf2eee6,3:0xb08060,1:0xb8a070},dustCol:0xd8b880,
      marks:{p:'flag',every:40,cols:[0xff3a1a,0xf4f2ec]},gateCol:0xff6a13,beam:0xffd060,waterCol:0x2a7a7a,
      bulls:[DU,L4.m,L5.m,L3.at(.5,-8),L2.m],
      rise:(x,z,o)=>o*.012*(10+30*olFbm(x/900,z/900,6,3)),
      scatter:[{p:'palm',n:80,s:[.8,1.25],near:[[OA[0],OA[1],150]],clear:4,shadow:true,c:R=>R()<.5?0xffffff:0xe8f0d8},
        {p:'tent',n:5,s:[1,1.25],near:[[...L3.at(.5,-60),45]],clear:8},
        {p:'rock',v:1,n:260,s:[.8,3.4],near:[[L4.m[0],L4.m[1],330]],clear:4,c:R=>[0x8a5a3a,0x7a4a30,0x9a6a44][(R()*3)|0],where:(x,z,y,k)=>k===3||k===2},
        {p:'rock',v:0,n:90,s:[.5,1.4],clear:4,c:()=>0x9a7050,where:(x,z,y,k)=>k===2||k===9},
        {p:'bush',n:520,s:[.35,.9],clear:2,c:R=>[0x8a8a4a,0x9a8a5a,0x6a7a3a][(R()*3)|0],where:(x,z,y,k)=>k===9||k===1||(k===2&&olHash(x|0,z|0,8)<.05),sink:.2},
        {p:'reeds',n:70,s:[.8,1.3],near:[[OA[0],OA[1],75]],clear:2,wet:true,where:(x,z,y)=>y>-1.6&&y<-.3}],
      extra:(W,Gm,grp)=>{const mud=tdM(0xb88a5a,{roughness:.95}),dark=tdM(0x5a3a22,{roughness:.9}),f=new THREE.Group(),[fx,fz]=L4.at(.35,-90),y=olY(fx,fz);   // a ruined ksar by the ridge
        [[0,0,26,7,26],[-12,9,4,9,4],[12,-12,4,10,4],[12,12,4,8,4],[-12,-12,4,11,4]].forEach(([x,z,w,h,d],k)=>{tdBox(f,k?mud:mud,w,h,d,x,h/2-1,z);if(!k)tdBox(f,dark,w-4,.6,d-4,x,h-1,z);});
        for(let k=0;k<12;k++)tdBox(f,mud,1.4,1.2,1.4,-13+k*2.4,6.6,13);f.position.set(fx,y,fz);f.rotation.y=.4;grp.add(f);tdMerge(f);
        olCol({t:0,x:fx,z:fz,r:16,y0:y-2,y1:y+12});}}});}

/* ---- Lago di Cristallo: ice racing on a frozen lake ---- */
THEMES.frost={sky:[0x2e4e8a,0x9cb0d6,0xf6d0b6],fog:[0xc6cce0,650,3300],sun:[0xffd4ac,1.9],hemi:[0xaabde6,0x6c7890,.9],ground:'snow',exposure:.7,
  cloud:{cov:.3,col:0xf4e8ee,sun:0xffcca0,dir:[.74,.15,.66],pow:900,star:0},stands:[0x1e4fd0,0xff6a13]};
{const G=[[0,0],[600,20],[1080,-200],[1000,-640],[520,-800],[-20,-700],[-250,-330]],L=G.map((p,i)=>olLeg(G,i)),IS=L[3].m,VI=L[4].m,RF=L[5].m,DF=L[6].m,
  lakeE=(x,z)=>Math.hypot((x-420)/900,(z+380)/560)+.05*(olFbm(x/260,z/260,15,3)-.5),isl=(x,z)=>Math.hypot(x-IS[0],z-IS[1]),
  /* a lead of open water across leg 1, frozen over only where the straight line between the arches crosses it */
  lead=(x,z)=>{const [a,p]=L[1].loc(x,z);return olSS(10,6,Math.abs(a-35*Math.sin(p/55)))*olSS(-330,-300,p)*olSS(48,34,p)*(1-olSS(9,5,Math.abs(p+4)));},
  /* a pressure ridge of heaved-up ice across leg 2, broken in two places */
  rp=p=>L[2].at(.5+25*Math.sin(p/40)/L[2].L,p),ridge=(x,z)=>{const [a,p]=L[2].loc(x,z);return Math.abs(a-25*Math.sin(p/40))<3.2&&p>-210&&p<40&&Math.abs(p+54)>7&&Math.abs(p-16)>7;},
  h=(x,z)=>{const e=lakeE(x,z);let y=e<1?0:(e-1)*55*(1+.7*olFbm(x/420,z/420,16,3))+olSS(1,1.3,e)*22*olFbm(x/170,z/170,17,4);const d=isl(x,z);
    if(d<90)y=Math.max(y,8*Math.exp(-((d/42)**2))-1+2.4*olFbm(x/24,z/24,18,2)*Math.exp(-((d/50)**2)));const w=e<.96?lead(x,z):0;return w>.02?Math.min(y,-3.4*w):y;};
  TRACKS.push({id:'cristallo',name:'Lago di Cristallo',theme:'frost',laps:2,
    blurb:'Open country: an ice race on a frozen alpine lake, the piste ploughed through the snow. Take the arches in order and any line between them: bare ice is quick in a straight line and treacherous in a turn, and the lake has an island, a reef, a village of fishing huts, a pressure ridge and a lead of open water to find a way round.',
    pts:olPlan(G,[[50],[80,110,80],[70,90,70],[-100,-140,-100],[60,80,60],[80,100],[70]],[140,0]),
    open:{seed:21,route:8,hw:9,water:-.5,oob:260,drift:.35,gates:G,h,
      post:(W,k,x,z,d)=>{const H=W.H,hw=W.hw;if(Math.abs(H[k])>.01||lakeE(x,z)>.99)return;
        if(d>hw+1&&d<hw+7.5)H[k]+=.8*Math.sin(Math.PI*(d-hw-1)/6.5)**1.5;   // the plough's bank either side of the piste
        else if(d>hw+11){const s=olFbm(x/70,z/70,19,3),t=Math.hypot(x-DF[0],z-DF[1])<170?.48:.66;if(s>t)H[k]+=Math.min(.5,(s-t)*4);}},   // drifts, deepest on leg 6
      kind:(x,z,y,d,sl)=>{if(lakeE(x,z)<1&&isl(x,z)>62){if(y<.12)return 5;if(y<1.3)return 4;}return sl>.75?3:4;},
      col:(c,k,y,x,z,sl)=>{const n=olFbm(x/34,z/34,23,2);if(k===5){if(y<-.4)c.setRGB(.05,.1,.13);else c.setRGB(.42,.56,.68).multiplyScalar(.86+.22*olFbm(x/16,z/16,24,3));}
        else if(k===3)c.setRGB(.33,.33,.37).multiplyScalar(.8+.3*n);else c.setRGB(.88,.9,.95).multiplyScalar(.95+.07*n-.16*Math.min(1,sl));},
      rcol:(c,x,z)=>c.setRGB(.7,.74,.81).multiplyScalar(.95+.08*olNoise(x/7,z/7,25)),
      rib:{a:'rgba(120,132,155,.34)',b:'rgba(255,255,255,.28)',rut:'rgba(90,104,130,.36)'},dust:{4:0xffffff,5:0xeaf4ff,8:0xf2f6fc,3:0xc8ccd4},dustCol:0xffffff,spray:0xdfeef4,
      marks:{p:'snowpole',every:22,cols:[0xffffff,0xff5a1a]},gateCol:0x1e6ad0,beam:0x9ad0ff,waterCol:0x14303c,waterOp:.92,
      bulls:[L[1].at(.5,-4),IS,VI,RF,rp(-54)],
      rise:(x,z,o)=>Math.min(1,o/1600)*(240+780*olFbm(x/900,z/900,26,3)),
      scatter:[{p:'pine',n:420,s:[.8,1.4],clear:8,shadow:true,where:(x,z,y,k)=>y>1.2&&k===4&&lakeE(x,z)>1.02},
        {p:'fir',n:200,s:[.8,1.3],clear:8,where:(x,z,y,k)=>y>2&&k===4&&lakeE(x,z)>1.03},
        {p:'pine',n:36,s:[.7,1.2],near:[[...IS,56]],clear:8,where:(x,z,y)=>y>.9&&isl(x,z)>8},
        {p:'rock',v:1,n:110,s:[.8,2.6],clear:6,c:R=>[0x5a5c64,0x6a6c74,0x4a4c54][(R()*3)|0],where:(x,z,y,k)=>k===3||(y>.8&&olHash(x|0,z|0,31)<.1)},
        {p:'rock',v:0,n:150,s:[.9,2.1],near:Array.from({length:13},(_,i)=>[...rp(-210+i*20),14]),clear:12,c:R=>R()<.5?0xd4e8f4:0xbcd6e8,where:ridge},
        {p:'rock',v:1,n:24,s:[2.2,4.4],near:[[...RF,55]],clear:12,c:()=>0x55575e,where:(x,z)=>Math.hypot(x-RF[0],z-RF[1])>12},
        ...[0,1,2,3].map(v=>({p:'icehut',v,n:3,s:[1,1.15],near:[[...VI,75]],clear:12,where:(x,z,y)=>y<.15&&Math.hypot(x-VI[0],z-VI[1])>14})),
        {p:'cabin',n:5,s:[1,1.1],near:[[0,205,75]],clear:14,where:(x,z)=>lakeE(x,z)>1.03}],
      extra:(W,Gm,grp)=>{const x0=-500,x1=1340,z0=-960,z1=200,S=512,   // a glaze over the bare ice, so the lake shines wherever it is not snow
        tex=canvasTex(S,S,c=>{const img=c.createImageData(S,S),d=img.data;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=x0+(i+.5)/S*(x1-x0),z=z0+(j+.5)/S*(z1-z0),y=olY(x,z),o=(j*S+i)*4;
          d[o]=d[o+1]=d[o+2]=olKind(x,z)===5&&y>-.25&&y<.1?255:0;d[o+3]=255;}c.putImageData(img,0,0);},1,1,true),
          geo=new THREE.PlaneGeometry(x1-x0,z1-z0),m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xdcecf8,roughness:.12,metalness:.1,transparent:true,opacity:.5,alphaMap:tex,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
        m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,.02,(z0+z1)/2);grp.add(m);W.disp.push(geo,tex,m.material);}}});}

/* ---- Savana Rossa: red dirt across the grasslands ---- */
THEMES.savanna={sky:[0x3a68b0,0x9cc0e2,0xf2d8aa],fog:[0xd8c8a6,900,3900],sun:[0xffdcaa,2.5],hemi:[0xa6bee0,0x7a5a36,.9],ground:'grass',exposure:.8,
  cloud:{cov:.34,col:0xffffff,sun:0xfff0d8,dir:[-.55,.42,.72],pow:1800,star:0},stands:[0xd8501c,0x1f9a4a]};
{const G=[[0,0],[620,40],[1050,-280],[900,-820],[380,-1000],[-180,-760],[-330,-300]],L=G.map((p,i)=>olLeg(G,i)),MO=L[0].m,KO=L[1].m,WH=L[3].m,AW=L[4].m,VI=L[5].m,MT=[520,-3700],TG=new THREE.Color(.74,.63,.36),
  wash=(x,z)=>{const [a,p]=L[2].loc(x,z);return Math.abs(a)<460?Math.abs(p-28*Math.sin(a/85)-10):99;},   // how far from the middle of the dry river
  pond=(x,z)=>{const [a,p]=L[3].loc(x,z);return [Math.hypot(a/60,p/150),p];},
  kop=(x,z)=>{const d=Math.hypot(x-KO[0],z-KO[1]),a=Math.atan2(z-KO[1],x-KO[0]);return 24*Math.exp(-((d/(72*(1+.2*Math.sin(3*a+1))))**2.4));},
  h=(x,z)=>{let y=4+4*olFbm(x/600,z/600,31,3)+1.4*olFbm(x/90,z/90,32,2);const w=wash(x,z);if(w<16)y-=3.2*olSS(15,10,w)*olSS(460,400,Math.abs(L[2].loc(x,z)[0]));
    y+=kop(x,z)*(1+.25*olFbm(x/14,z/14,33,2));const [pd,pp]=pond(x,z),f=olSS(.75,.45,pd);if(f>0)y+=(-2.6+1.6*Math.exp(-(((pp-35)/11)**2))-y)*f;return y;};   // the waterhole, a bar of shallows across it
  TRACKS.push({id:'savana',name:'Savana Rossa',theme:'savanna',laps:2,
    blurb:'Open country: red dirt across the grasslands, no walls anywhere. Take the arches in order and any line between them: over the kopje, along the dry riverbed, through the shallows at the waterhole, between the acacias or straight through the village.',
    pts:olPlan(G,[[70],[120,170,120],[90,110,90],[-110,-140,-110],[80,100,80],[70,90,70],[70]],[140,0]),
    open:{seed:31,route:12,hw:8,water:-.6,oob:260,drift:.5,gates:G,h,
      kind:(x,z,y,d,sl)=>{if(y>820)return 4;if(y>160)return 3;if(pond(x,z)[0]<.85)return 6;if(wash(x,z)<12)return 9;if((kop(x,z)>2.5&&sl>.3)||sl>.7)return 3;
        if(Math.hypot(x-VI[0],z-VI[1])<46)return 12;return olFbm(x/160,z/160,34,3)>.54?10:1;},
      col:(c,k,y,x,z,sl)=>{const n=olFbm(x/40,z/40,35,2);if(k===4)c.setRGB(.92,.93,.96);else if(k===6)c.setRGB(.34,.27,.2).multiplyScalar(.85+.3*n);else if(k===9)c.setRGB(.8,.66,.48).multiplyScalar(.92+.12*n);
        else if(k===3)c.setRGB(.58,.5,.46).multiplyScalar(.8+.35*n);else if(k===12)c.setRGB(.6,.37,.23).multiplyScalar(.9+.2*n);else if(k===10)c.setRGB(.76,.66,.38).multiplyScalar(.9+.18*n);
        else c.setRGB(.58,.57,.3).lerp(TG,olFbm(x/300,z/300,36,2)).multiplyScalar(.88+.2*n);},
      rcol:(c,x,z)=>c.setRGB(.64,.36,.22).multiplyScalar(.93+.14*olNoise(x/8,z/8,37)),
      rib:{a:'rgba(110,52,30,.38)',b:'rgba(220,150,110,.26)',rut:'rgba(90,40,22,.34)'},dust:{12:0xc07850,1:0xb8a070,10:0xc4ac74,9:0xd8c090,6:0x6a5038,3:0xb0a090},dustCol:0xc07850,spray:0xb8b098,
      marks:{p:'stake',every:30,cols:[0xffffff,0xff6a13]},gateCol:0xd8501c,beam:0xffb060,waterCol:0x4a5a3a,waterOp:.86,
      bulls:[MO,KO,L[3].at(.5,35),VI,AW],
      rise:(x,z,o)=>o*.004*(8+14*olFbm(x/900,z/900,37,3))+olSS(0,500,o)*1750*Math.exp(-((Math.hypot(x-MT[0],z-MT[1])/1250)**2)),
      scatter:[{p:'mound',n:45,s:[1.1,2.3],near:[[...MO,120]],clear:5,c:R=>R()<.5?0xa0583a:0x8a4a30,where:(x,z)=>Math.hypot(x-MO[0],z-MO[1])>7},
        {p:'mound',n:30,s:[.8,1.6],clear:5,c:()=>0x9a5236,where:(x,z,y,k)=>k===1||k===10},
        {p:'rock',v:1,n:60,s:[2.4,6],near:[[...KO,92]],clear:6,c:R=>[0x8a7a72,0x9a8a80,0x7a6a62][(R()*3)|0],where:(x,z)=>kop(x,z)>1.5&&Math.hypot(x-KO[0],z-KO[1])>10},
        {p:'acacia',n:170,s:[.85,1.35],near:[[...AW,150]],clear:6,shadow:true,where:(x,z)=>Math.hypot(x-AW[0],z-AW[1])>7},
        {p:'acacia',n:110,s:[.8,1.3],clear:6,shadow:true,where:(x,z,y,k)=>k===1||k===10},
        {p:'baobab',n:7,s:[.9,1.25],near:[[...L[6].m,130]],clear:8,shadow:true},{p:'baobab',n:8,s:[.8,1.2],clear:8,shadow:true,where:(x,z,y,k)=>k===1},
        {p:'hut',n:7,s:[.9,1.1],near:[[...VI,31]],clear:8,where:(x,z)=>Math.abs(L[5].loc(x,z)[1])>9&&Math.hypot(x-VI[0],z-VI[1])<31},
        {p:'tuft',n:1400,s:[.8,1.5],clear:1,c:R=>R()<.5?0xc8b070:0xb0a060,where:(x,z,y,k)=>k===10||(k===1&&olHash(x|0,z|0,38)<.3)},
        {p:'bush',n:240,s:[.5,1.1],clear:2,c:R=>[0x6a7a3a,0x7a8a44,0x5a6a30][(R()*3)|0],where:(x,z,y,k)=>k===1||k===9},
        {p:'reeds',n:60,s:[.8,1.3],near:[[...WH,160]],clear:2,wet:true,where:(x,z,y)=>y>-1.2&&y<.2}],
      extra:(W,Gm,grp)=>{const ua=Math.atan2(G[6][1]-G[5][1],G[6][0]-G[5][0]),R0=40,parts=[];   // a thorn boma round the village, open where the line between the arches runs through it
        for(let a=0;a<Math.PI*2-.01;a+=.12){if([ua,ua+Math.PI].some(b=>Math.abs(Math.atan2(Math.sin(a+.06-b),Math.cos(a+.06-b)))<.27))continue;
          const ax=VI[0]+Math.cos(a)*R0,az=VI[1]+Math.sin(a)*R0,bx=VI[0]+Math.cos(a+.12)*R0,bz=VI[1]+Math.sin(a+.12)*R0,mx=(ax+bx)/2,mz=(az+bz)/2,y=olY(mx,mz);
          parts.push([olLump(new THREE.BoxGeometry(5.2,1.5,1.4,3,2,2),.25,(a*100)|0).rotateY(-Math.atan2(bz-az,bx-ax)).translate(mx,y+.6,mz),0x6a5a46]);olCol({t:2,ax,az,bx,bz,r:.75,y0:y-1,y1:y+1.8});}
        const geo=olMerge(parts),m=new THREE.Mesh(geo,olMat('solid',{flatShading:true}));m.castShadow=m.receiveShadow=true;grp.add(m);W.disp.push(geo);}}});}

/* ---- Isola del Faro: round a tropical island ---- */
THEMES.tropic={sky:[0x1e66d0,0x78b6ea,0xd6eaf2],fog:[0xbcd6e6,800,3700],sun:[0xfff4e0,2.7],hemi:[0x9ac8f0,0x6a7a50,.95],ground:'sand',exposure:.8,
  cloud:{cov:.38,col:0xffffff,sun:0xfffaf0,dir:[.5,.6,.62],pow:2400,star:0},stands:[0x1aa0b0,0xffc61a]};
{const G=[[40,20],[700,110],[1120,-340],[880,-760],[260,-860],[-300,-480]],L=G.map((p,i)=>olLeg(G,i)),LG=L[1].m,HL=L[3].m,SW=L[4].m,RP=L[5].m,LH=[1460,-300],JG=new THREE.Color(.22,.34,.15),
  isl=(x,z)=>Math.hypot((x-450)/860,(z+390)/600)+.1*(olFbm(x/300,z/300,41,3)-.5),
  head=(x,z)=>{const ax=1200,az=-330,sx=LH[0]-ax,sz=LH[1]-az;let t=((x-ax)*sx+(z-az)*sz)/(sx*sx+sz*sz);t=t<0?0:t>1?1:t;return Math.hypot(x-ax-sx*t,z-az-sz*t);},
  lag=(x,z)=>{const [a,p]=L[1].loc(x,z);return Math.hypot(a/230,(p-80)/140);},   // the lagoon, open to the sea on its far side
  h=(x,z)=>{const e=isl(x,z);let y=e<.93?1.6+olSS(.93,.72,e)*(6+26*olFbm(x/380,z/380,42,3)):e<1?1.6*(1-e)/.07:-(e-1)*70;
    const hd=head(x,z);if(hd<160)y=Math.max(y,(9+5*olFbm(x/40,z/40,43,2))*olSS(85,35,hd)-30*olSS(60,160,hd));
    const lg=lag(x,z);if(lg<1.15)y+=(-.42+.25*olFbm(x/50,z/50,44,3)-y)*olSS(1.15,.85,lg);
    {const d=Math.hypot(x-HL[0],z-HL[1]);y+=40*Math.exp(-((d/75)**2))-14*Math.exp(-((d/18)**2));}   // an old volcano, a crater in its top
    {const d=Math.hypot(x-SW[0],z-SW[1]);if(d<170){const pl=olFbm(x/45,z/45,45,3);y+=((pl>.58?-.3:.5+pl)-y)*olSS(170,120,d);}}   // the mangrove swamp
    return y;};
  TRACKS.push({id:'faro',name:'Isola del Faro',theme:'tropic',laps:2,
    blurb:'Open country: round a tropical island, the sea on every side. Take the arches in order and any line between them: across the lagoon between the stilt houses, through the jungle, over the old crater, through the mangroves or out past the lighthouse.',
    pts:olPlan(G,[[40],[-120,-150,-120],[60,80,60],[100,130,100],[70,90,70],[70,100]],[140,58]),
    open:{seed:51,route:0,hw:8,water:0,oob:260,drift:.5,gates:G,h,ry:y=>Math.max(y,1.1),
      kind:(x,z,y,d,sl)=>{if(Math.hypot(x-SW[0],z-SW[1])<160&&y<1.5)return 6;if(y<.05)return 9;if(isl(x,z)>.9&&y<2.3&&head(x,z)>40)return y<.8?9:2;return sl>.6?3:1;},
      col:(c,k,y,x,z,sl)=>{const n=olFbm(x/36,z/36,46,2);if(k===6)c.setRGB(.3,.28,.18).multiplyScalar(.85+.3*n);else if(y<.05){const t=Math.min(1,-y/7);c.setRGB(.88-.62*t,.82-.44*t,.64-.22*t);}   // the sea bed: pale sand in the shallows, darker further out
        else if(k===9)c.setRGB(.9,.84,.68).multiplyScalar(.93+.1*n);else if(k===2)c.setRGB(.95,.9,.76).multiplyScalar(.93+.1*n);else if(k===3)c.setRGB(.42,.4,.36).multiplyScalar(.8+.3*n);
        else c.setRGB(.34,.45,.22).lerp(JG,olFbm(x/90,z/90,49,3)*.9).multiplyScalar(.82+.3*olFbm(x/11,z/11,50,2));},
      rcol:(c,x,z)=>c.setRGB(.8,.74,.6).multiplyScalar(.93+.12*olNoise(x/8,z/8,47)),
      rib:{a:'rgba(150,130,100,.32)',b:'rgba(255,250,235,.3)',rut:'rgba(120,100,76,.3)'},dust:{0:0xe8dcc0,9:0xf0e4c8,2:0xf4ead2,1:0xb8b08a,6:0x5a5038,3:0xb0a898},dustCol:0xe8dcc0,spray:0xf0fbff,
      marks:{p:'flag',every:40,cols:[0xffc61a,0x1aa0b0]},gateCol:0x1aa0b0,beam:0xfff0a0,waterCol:0x168ea8,waterOp:.7,
      bulls:[[LH[0]-16,LH[1]+1],LG,HL,SW,RP],
      rise:(x,z,o)=>-o*.02,
      scatter:[{p:'palm',n:600,s:[.75,1.3],clear:5,shadow:true,c:R=>R()<.5?0xffffff:0xe0ecd0,where:(x,z,y,k)=>k===1&&isl(x,z)<.9},
        {p:'tree',n:450,s:[.8,1.4],clear:6,shadow:true,c:R=>R()<.5?0xffffff:0xd8e8c8,where:(x,z,y,k)=>k===1&&isl(x,z)<.86&&head(x,z)>60},
        {p:'palm',n:140,s:[.8,1.25],clear:4,shadow:true,where:(x,z,y,k)=>(k===2||k===9)&&y>.6},
        {p:'palm',n:70,s:[.7,1.1],near:[[...SW,160]],clear:4,where:(x,z,y,k)=>k===6&&y>.1},
        {p:'bush',n:1100,s:[.5,1.2],clear:2,c:R=>[0x3a6a2a,0x4a7a30,0x2a5a22][(R()*3)|0],where:(x,z,y,k)=>k===1||(k===6&&y>.1)},
        {p:'stilt',n:7,s:[.9,1.1],near:[[...LG,150]],clear:10,wet:true,where:(x,z,y)=>y<-.1&&lag(x,z)<.9&&Math.hypot(x-LG[0],z-LG[1])>12},
        {p:'rock',v:1,n:44,s:[2,5],near:[[...RP,95]],clear:6,c:R=>[0x6a6660,0x5a5650,0x7a746a][(R()*3)|0],where:(x,z)=>Math.hypot(x-RP[0],z-RP[1])>9},
        {p:'rock',v:1,n:70,s:[1.2,3.4],near:[[...HL,95]],clear:6,c:()=>0x4a4440,where:(x,z,y,k)=>(k===3||y>12)&&Math.hypot(x-HL[0],z-HL[1])>12},
        {p:'rock',v:0,n:90,s:[1,2.6],clear:4,wet:true,c:()=>0x5a5852,where:(x,z,y)=>y<.4&&y>-2.5&&olHash(x|0,z|0,48)<.3},
        {p:'reeds',n:160,s:[.8,1.3],near:[[...SW,170]],clear:2,wet:true,where:(x,z,y)=>y<.6&&y>-.4},
        {p:'hut',n:4,s:[.9,1],near:[[1150,-290,60]],clear:10,where:(x,z,y)=>y>.8}],
      extra:(W,Gm,grp)=>{const f=new THREE.Group(),y=olY(LH[0],LH[1]),wh=tdM(0xf2efe6,{roughness:.6}),rd=tdM(0xc8281e,{roughness:.6}),dk=tdM(0x2a2c30,{roughness:.5});   // the lighthouse on the headland
        for(let k=0;k<6;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(3.3-(k+1)*.17,3.3-k*.17,4.4,20),k%2?rd:wh);m.position.y=k*4.4+2.2;m.castShadow=true;f.add(m);}
        const add=(g,m,yy)=>{const o=new THREE.Mesh(g,m);o.position.y=yy;f.add(o);};add(new THREE.CylinderGeometry(2.8,2.8,.45,20),dk,26.6);
        add(new THREE.CylinderGeometry(1.45,1.45,2.6,12),new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffd890,emissiveIntensity:1.4,roughness:.2}),28.1);add(new THREE.ConeGeometry(1.9,1.7,12),rd,30.25);
        tdBox(f,wh,9,4,6,9,2,0);tdBox(f,rd,9.6,.5,6.6,9,4.2,0);
        const bm=new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),beam=new THREE.Group(),cg=new THREE.ConeGeometry(7,160,16,1,true).translate(0,-80,0).rotateZ(Math.PI/2);
        [0,Math.PI].forEach(r=>{const c=new THREE.Mesh(cg,bm);c.rotation.y=r;beam.add(c);});beam.position.y=28.1;f.add(beam);ambient.push(dt=>{beam.rotation.y+=dt*.6;});
        f.position.set(LH[0],y,LH[1]);grp.add(f);W.disp.push(cg);
        olCol({t:0,x:LH[0],z:LH[1],r:3.6,y0:y-2,y1:y+31});olCol({t:1,x0:LH[0]+4.5,x1:LH[0]+13.5,z0:LH[1]-3,z1:LH[1]+3,y0:y-2,y1:y+5});}}});}

/* ---- Brughiera: over a highland moor ---- */
THEMES.moor={sky:[0x56677a,0x98a4ae,0xc6cac6],fog:[0xb2b8b6,450,2800],sun:[0xfff0dc,1.7],hemi:[0xb8c4cc,0x5a5040,1.15],ground:'grass',exposure:.92,
  cloud:{cov:.62,col:0xd4d8da,sun:0xfff8ee,dir:[.4,.5,.76],pow:1400,star:0},stands:[0x5a2a6a,0xd8c8a0]};
{const G=[[0,0],[640,-40],[1060,-380],[880,-880],[330,-1020],[-200,-780],[-320,-320]],L=G.map((p,i)=>olLeg(G,i)),BG=L[2].m,LO=L[3].m,TR=L[5].m,PL=L[6].m,CA=L[3].at(.35,-105),FD=L[3].at(.5+40/L[3].L,0),
  HB=new THREE.Color(.36,.3,.2),
  h=(x,z)=>{let y=2+22*olFbm(x/560,z/560,51,4)**2+2.5*olFbm(x/120,z/120,52,2);
    {const d=Math.hypot(x-TR[0],z-TR[1]);y+=30*Math.exp(-((d/80)**2.2))*(1+.3*olFbm(x/12,z/12,53,2));}   // the tor
    {const d=Math.hypot(x-CA[0],z-CA[1]);y+=6*Math.exp(-((d/45)**2));}   // the castle's knoll
    {const [a,p]=L[3].loc(x,z),f=olSS(1.25,.9,Math.hypot(a/150,p/80));if(f>0)y+=(-3+2.1*Math.exp(-(((a-40)/12)**2))-y)*f;}   // the loch, a ford across it
    {const d=Math.hypot(x-BG[0],z-BG[1]);if(d<140){const pl=olFbm(x/40,z/40,54,3);y+=((pl>.57?-.3:.35+pl*.5)-y)*olSS(140,90,d);}}   // the bog
    return y;};
  TRACKS.push({id:'brughiera',name:'Brughiera',theme:'moor',laps:2,
    blurb:'Open country: over a highland moor, where the only walls are dry-stone ones. Take the arches in order and any line between them: through the gateways in the field walls, across the bog, through the ford in the loch below the castle, over the tor or between the pines of the plantation.',
    pts:olPlan(G,[[60],[80,100,80],[100,130,100],[110,140,110],[70,90,70],[90,120,90],[70]],[150,0]),
    open:{seed:41,route:0,hw:8,water:0,oob:260,drift:.5,gates:G,h,ry:y=>Math.max(y,1.6),
      kind:(x,z,y,d,sl)=>{if(y<.1||(Math.hypot(x-BG[0],z-BG[1])<125&&y<1.3))return 6;if(sl>.55)return 3;return olFbm(x/110,z/110,55,3)<.36||y<3.5?1:13;},
      col:(c,k,y,x,z,sl)=>{const n=olFbm(x/30,z/30,56,2);if(y<0)c.setRGB(.2,.2,.16).multiplyScalar(.8+.3*n);else if(k===6)c.setRGB(.25,.21,.15).multiplyScalar(.85+.3*n);
        else if(k===3)c.setRGB(.5,.5,.48).multiplyScalar(.8+.3*n);else if(k===1)c.setRGB(.38,.44,.25).multiplyScalar(.85+.25*n);
        else c.setRGB(.38,.22,.36).lerp(HB,olFbm(x/70,z/70,57,2)*.7).multiplyScalar(.82+.3*olFbm(x/9,z/9,60,2));},
      rcol:(c,x,z)=>c.setRGB(.56,.53,.47).multiplyScalar(.93+.12*olNoise(x/7,z/7,58)),
      rib:{a:'rgba(80,74,64,.34)',b:'rgba(210,205,195,.26)',rut:'rgba(60,54,46,.32)'},dust:{0:0xb8b2a4,13:0x8a7a6a,1:0x8a9a6a,6:0x4a4030,3:0xa8a8a0},dustCol:0xb8b2a4,spray:0xd8dcd8,
      marks:{p:'cairn',every:35,cols:[0xb8b4aa,0x9c988e]},gateCol:0x6a2a7a,beam:0xe0c8ff,waterCol:0x2a3a44,waterOp:.88,
      bulls:[PL,BG,FD,[CA[0]+5,CA[1]+4],TR],
      rise:(x,z,o)=>o*.011*(6+22*olFbm(x/800,z/800,59,3)),
      scatter:[{p:'rock',v:1,n:70,s:[2,4.6],near:[[...TR,90]],clear:6,c:R=>[0x7a7a74,0x8a8a82,0x6a6a64][(R()*3)|0],where:(x,z)=>Math.hypot(x-TR[0],z-TR[1])>9},
        {p:'rock',v:0,n:160,s:[.6,1.8],clear:4,c:()=>0x8a8880,where:(x,z,y,k)=>k===13||k===3},
        {p:'fir',n:170,s:[.85,1.2],near:[[...PL,110]],clear:6,shadow:true,where:(x,z)=>Math.hypot(x-PL[0],z-PL[1])>8},
        {p:'tuft',n:900,s:[.6,1.1],clear:1,c:R=>R()<.5?0x6a4a5a:0x5a4a3a,where:(x,z,y,k)=>k===13},
        {p:'bush',n:260,s:[.4,.9],clear:2,c:R=>[0x5a3a4a,0x4a4a2a,0x6a4a50][(R()*3)|0],where:(x,z,y,k)=>k===13},
        {p:'reeds',n:140,s:[.8,1.3],near:[[...BG,140],[...LO,170]],clear:2,wet:true,where:(x,z,y)=>y<.8&&y>-.5}],
      extra:(W,Gm,grp,R)=>{const y=olY(CA[0],CA[1]),cs=[];   // the ruined castle by the loch, square to the compass so its walls are boxes: curtain walls broken to uneven heights, towers and a keep with merlons
        [[0,-15,32,2.2,6.5],[-10,15,12,2.2,6],[10,15,12,2.2,4],[-15,0,2.2,32,6],[15,-4,2.2,22,4.5],[-15,-15,6,6,10],[15,-15,6,6,8.5],[-15,15,6,6,9],[-6,-6,9,9,15]].forEach(([x,z,w,d,hh],q)=>{
          olCol({t:1,x0:CA[0]+x-w/2,x1:CA[0]+x+w/2,z0:CA[1]+z-d/2,z1:CA[1]+z+d/2,y0:y-4,y1:y+hh});
          if(w>=5&&d>=5){cs.push([olStone(w,hh+3,d,q*7).translate(CA[0]+x,y+hh/2-1.5,CA[1]+z),0x625e56]);
            for(let k=0;k<4;k++)for(let s=-w/2+.45;s<w/2;s+=1.8){const [mx,mz]=k<2?[x+s,z+(k?d:-d)/2-(k?.45:-.45)]:[x+(k>2?w:-w)/2-(k>2?.45:-.45),z+s];cs.push([olStone(.9,1,.9,q+k*31+(s*10|0)).translate(CA[0]+mx,y+hh+.5,CA[1]+mz),0x625e56]);}return;}
          const L=Math.max(w,d),n=Math.ceil(L/2.4),cl=L/n;for(let k=0;k<n;k++){const hc=hh*(R()<.12?.45:.8+.3*R()),o=-L/2+cl*(k+.5),[cx,cz]=w>d?[x+o,z]:[x,z+o];
            cs.push([olStone(w>d?cl:w,hc+3,w>d?d:cl,q*13+k).translate(CA[0]+cx,y+hc/2-1.5,CA[1]+cz),0x625e56]);}});
        {const geo=olMerge(cs),m=new THREE.Mesh(geo,olMat('solid',{flatShading:true}));m.castShadow=m.receiveShadow=true;grp.add(m);W.disp.push(geo);}
        const parts=[],C0=[340,-490];   // dry-stone field walls in two directions, each with a gateway or two, and always a gap where the route goes through
        for(let fam=0;fam<2;fam++){const an=fam?2.02:.4,ux=Math.cos(an),uz=Math.sin(an),vx=-uz,vz=ux;
          for(let k=-3;k<=3;k++){const off=k*(fam?240:190)+(R()-.5)*70,len=300+R()*440,sh=(R()-.5)*500,g1=R()*len,g2=R()<.5?R()*len:-99,cx=C0[0]+vx*off+ux*sh,cz=C0[1]+vz*off+uz*sh,
            P=s=>{const w=7*Math.sin(s/70+k*1.7);return [cx+ux*(s-len/2)+vx*w,cz+uz*(s-len/2)+vz*w];};
            for(let s=0;s<len;s+=4){if(Math.abs(s-g1)<4||Math.abs(s-g2)<4)continue;const [ax,az]=P(s),[bx,bz]=P(s+4),mx=(ax+bx)/2,mz=(az+bz)/2;
              if(mx<W.bx0||mx>W.bx1||mz<W.bz0||mz>W.bz1)continue;const y=olY(mx,mz);if(y<.6||olDist(mx,mz)<W.hw+5||Math.hypot(mx-CA[0],mz-CA[1])<30||Math.hypot(mx-BG[0],mz-BG[1])<120)continue;
              parts.push([olStone(4.1,1.2,.9,fam*9001+k*977+s,.62).rotateY(-Math.atan2(bz-az,bx-ax)).translate(mx,y+.4,mz),[0x5a574f,0x524f48,0x625f57][(s/4|0)%3]]);
              olCol({t:2,ax,az,bx,bz,r:.45,y0:y-1,y1:y+1.1});}}}
        const geo=olMerge(parts),m=new THREE.Mesh(geo,olMat('solid',{flatShading:true}));m.castShadow=m.receiveShadow=true;grp.add(m);W.disp.push(geo);}}});}
