/* ---- Open country (v176): what stands on the land ----------------------------------------------
   Every prop is one merged geometry with its colours baked into the vertices, so a whole palm or
   hut draws as a single instanced mesh. r is the radius a car hits at scale 1 (0: drive through
   it), h how tall that obstacle is. Geometry is built once and kept for every race after. */
const OLG={};const olGeo=(k,fn)=>OLG[k]||(OLG[k]=fn());
const OLM={};const olMat=(k,o)=>{k+=JSON.stringify(o||{});return OLM[k]||(OLM[k]=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.9,envMapIntensity:.6},o||{})));};
function olMerge(parts){const pos=[],nor=[],col=[],c=new THREE.Color();
  parts.forEach(([g,hex])=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();c.set(hex).convertSRGBToLinear();
    const P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color;for(let i=0;i<P.length;i++){pos.push(P[i]);nor.push(N[i]);}
    for(let i=0;i<P.length/3;i++)if(C)col.push(C.getX(i)*c.r,C.getY(i)*c.g,C.getZ(i)*c.b);else col.push(c.r,c.g,c.b);});
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  r.setAttribute('color',new THREE.Float32BufferAttribute(col,3));r.computeBoundingSphere();return r;}
/* lumpy without tearing: every copy of a corner moves by the same amount, then the faces are re-lit flat */
function olLump(g,amt,seed){g=g.index?g.toNonIndexed():g;const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),
    h=olHash(Math.round(x*97),Math.round(y*89)+Math.round(z*83)*7,seed||5),k=1+(h-.5)*2*amt;p.setXYZ(i,x*k,y*(1+(h-.5)*amt),z*k);}
  g.computeVertexNormals();return g;}
/* masonry: a box cut into stones about a metre by half a metre, each its own shade and a little darker and greener
   at the foot, every corner nudged a few centimetres (the same for every copy of it, so nothing tears); taper narrows the top */
function olStone(w,h,d,seed,taper){const g=new THREE.BoxGeometry(w,h,d,Math.max(1,Math.round(w/1.1)),Math.max(1,Math.round(h/.55)),Math.max(1,Math.round(d/1.1))).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=(a,b)=>olHash(Math.round(x*50)+a,Math.round(y*50)*7+Math.round(z*50)*13,seed+b)-.5;
    p.setXYZ(i,x+q(1,0)*.14,y+q(2,1)*.08,(z+q(3,2)*.14)*(taper&&y>0?taper:1));}
  for(let i=0;i<p.count;i+=6){const v=.6+.5*olHash(seed,i,61),lo=p.getY(i)<-h/2+.7;for(let k=i;k<i+6&&k<p.count;k++){c[k*3]=v*(lo?.8:1);c[k*3+1]=v*(lo?.84:1);c[k*3+2]=v*(lo?.7:1);}}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g;}
/* a leaf, frond or pennant as a strip of quads: w(t) its half width and y(t) its droop along length L */
function olStrip(L,segs,w,y){const pos=[];for(let s=0;s<segs;s++){const a=s/segs,b=(s+1)/segs,P=t=>[[-w(t),y(t),t*L],[w(t),y(t),t*L]],[p0,p1]=P(a),[q0,q1]=P(b);pos.push(...p0,...q0,...p1,...p1,...q0,...q1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;}
const OL_P={
  palm:()=>olGeo('palm',()=>{const tr=new THREE.CylinderGeometry(.15,.28,9,6,8,true).translate(0,4.5,0),p=tr.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)/9;p.setX(i,p.getX(i)+1.7*k*k);}
    const parts=[[tr,0x8a7356]];for(let f=0;f<9;f++){const fr=olStrip(4.8,5,t=>.12+.62*Math.sin(Math.PI*Math.min(1,t*1.15))*(1-t*.35),t=>.7*t-2.6*t*t);fr.rotateX(-.25+(f%3)*.12).rotateY(f/9*Math.PI*2+.2).translate(1.7,9,0);parts.push([fr,f%2?0x3c7a2a:0x4a8a30]);}
    parts.push([new THREE.IcosahedronGeometry(.42,0).translate(1.7,8.75,0),0x5a4a2a]);
    return {geo:olMerge(parts),mat:olMat('leafy',{side:THREE.DoubleSide,roughness:.8}),r:.45,h:9};}),
  acacia:()=>olGeo('acacia',()=>{const parts=[[new THREE.CylinderGeometry(.2,.34,3.4,6).translate(0,1.7,0),0x5a4634]];
    [[.9,.5],[-.8,-.6],[.1,-1]].forEach(([x,z])=>parts.push([new THREE.CylinderGeometry(.08,.14,2.2,5).translate(0,1.1,0).rotateZ(-x*.55).rotateX(z*.55).translate(0,3.2,0),0x5a4634]));
    parts.push([olLump(new THREE.IcosahedronGeometry(1,1),.3,3).scale(4.4,.75,4.1).translate(0,4.7,0),0x5f7a2c],[olLump(new THREE.IcosahedronGeometry(1,1),.3,9).scale(2.6,.55,2.4).translate(1.6,4.3,-1.2),0x6a8434]);
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:.42,h:5};}),
  baobab:()=>olGeo('baobab',()=>{const parts=[[olLump(new THREE.CylinderGeometry(1.05,1.75,7,10,2),.12,4).translate(0,3.5,0),0x8a7a6a]];
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2;parts.push([new THREE.CylinderGeometry(.16,.34,2.8,5).translate(0,1.4,0).rotateZ(.75).rotateY(a).translate(Math.cos(a)*.5,6.8,-Math.sin(a)*.5),0x7a6a5a]);
      parts.push([olLump(new THREE.IcosahedronGeometry(1,0),.3,k).scale(1.3,.7,1.3).translate(Math.cos(a)*2.4,8.9,-Math.sin(a)*2.4),0x6a8a3a]);}
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:1.7,h:9};}),
  tree:()=>olGeo('tree',()=>{const parts=[[new THREE.CylinderGeometry(.22,.38,5,6).translate(0,2.5,0),0x5a4a36]];   // a broadleaf: the jungle's canopy between the palms
    [[0,6.4,0,2.7],[1.5,5.5,.8,2],[-1.3,5.7,-.9,2.1]].forEach(([x,y,z,r],k)=>parts.push([olLump(new THREE.IcosahedronGeometry(r,1),.25,20+k).translate(x,y,z),k%2?0x2f5a26:0x3c6c2c]));
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:.5,h:8};}),
  pine:()=>olGeo('pine',()=>{const parts=[[new THREE.CylinderGeometry(.18,.3,3,6).translate(0,1.5,0),0x3a2a1c]];
    [[2.6,3.6,3.2],[2.1,3.2,5.4],[1.5,2.8,7.4],[.9,2.2,9.1]].forEach(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,9,1).translate(0,y,0).toNonIndexed();c.computeVertexNormals();
      const n=c.attributes.normal,col=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const s=n.getY(i)>.35?.92:0;col[i*3]=.07+s;col[i*3+1]=.16+s*.8;col[i*3+2]=.09+s*.85;}c.setAttribute('color',new THREE.BufferAttribute(col,3));parts.push([c,0xffffff]);});
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:.5,h:10};}),
  fir:()=>olGeo('fir',()=>{const parts=[[new THREE.CylinderGeometry(.18,.3,3,6).translate(0,1.5,0),0x3a2a1c]];
    [[2.5,3.6,3.2],[2,3.2,5.3],[1.4,2.8,7.2],[.8,2.2,8.8]].forEach(([r,h,y],k)=>parts.push([new THREE.ConeGeometry(r,h,8,1).translate(0,y,0),k%2?0x1f4a2a:0x245430]));
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:.5,h:10};}),
  bush:()=>olGeo('bush',()=>({geo:olMerge([[olLump(new THREE.IcosahedronGeometry(1,1),.35,7).scale(1.5,.95,1.4).translate(0,.6,0),0xffffff]]),mat:olMat('flat',{flatShading:true}),r:0,h:1})),
  rock:v=>olGeo('rock'+(v|0),()=>({geo:olMerge([[olLump(new THREE.DodecahedronGeometry(1,v>1?1:0),.42,11+(v|0)*7).scale(1,.7,1),0xffffff]]),mat:olMat('flat',{flatShading:true,roughness:1}),r:.85,h:1.4})),
  mound:()=>olGeo('mound',()=>({geo:olMerge([[olLump(new THREE.ConeGeometry(1.15,3.6,8,3),.22,13).translate(0,1.6,0),0xffffff],[olLump(new THREE.ConeGeometry(.5,1.6,6,1),.2,4).translate(.6,1.6,.2),0xffffff]]),mat:olMat('flat',{flatShading:true,roughness:1}),r:1,h:3.4})),
  tuft:()=>olGeo('tuft',()=>{const parts=[];for(let k=0;k<5;k++)parts.push([new THREE.ConeGeometry(.12,1.1+k%3*.35,3).translate(Math.cos(k*1.3)*.3,.5,Math.sin(k*1.3)*.3).rotateZ((k-2)*.16),0xffffff]);
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:0,h:1};}),
  hut:()=>olGeo('hut',()=>({geo:olMerge([[new THREE.CylinderGeometry(2.4,2.5,2.4,12).translate(0,1.2,0),0xc8a87a],[new THREE.ConeGeometry(3.3,2.8,12).translate(0,3.8,0),0x8a6a3a],
      [new THREE.BoxGeometry(1,1.7,.2).translate(0,.85,2.46),0x3a2a1a]]),mat:olMat('flat',{flatShading:true}),r:2.7,h:5})),
  tent:()=>olGeo('tent',()=>({geo:olMerge([[new THREE.ConeGeometry(3.6,2.6,4).rotateY(Math.PI/4).scale(1.5,1,1).translate(0,1.3,0),0x3a2a22],[new THREE.BoxGeometry(.12,3,.12).translate(0,1.5,0),0x2a1a12]]),
      mat:olMat('flat',{flatShading:true}),r:3.2,h:2.6})),
  icehut:v=>olGeo('icehut'+v,()=>({geo:olMerge([[new THREE.BoxGeometry(2.4,2.1,3.2).translate(0,1.05,0),[0xc8281e,0xf5c518,0x1e4fd0,0x1f9a4a][v%4]],
      [new THREE.CylinderGeometry(1.72,1.72,3.5,3).rotateX(-Math.PI/2).scale(1,.62,1).translate(0,2.1+.53,0),0xf2f6fa],[new THREE.BoxGeometry(.9,1.4,.12).translate(0,.7,1.62),0x3a2a1a],
      [new THREE.BoxGeometry(.22,.9,.22).translate(.7,3,0),0x5a5a60]]),mat:olMat('flat',{flatShading:true}),r:1.9,h:3})),
  cabin:()=>olGeo('cabin',()=>({geo:olMerge([[new THREE.BoxGeometry(7,3.2,5).translate(0,1.6,0),0x6a4a30],[new THREE.CylinderGeometry(3.3,3.3,7.6,3).rotateX(-Math.PI/2).rotateY(Math.PI/2).scale(1,.55,1).translate(0,3.2+.9,0),0xe8eef4],
      [new THREE.BoxGeometry(.7,1.8,.7).translate(2,4.6,0),0x5a5a60],[new THREE.BoxGeometry(1.1,.9,.1).translate(-1.6,1.9,2.52),0xffd890],[new THREE.BoxGeometry(1.1,.9,.1).translate(1.6,1.9,2.52),0xffd890]]),
      mat:olMat('flat',{flatShading:true}),r:4.2,h:5})),
  stilt:()=>olGeo('stilt',()=>{const parts=[[new THREE.BoxGeometry(5,.3,5).translate(0,2.2,0),0x8a6a44],[new THREE.BoxGeometry(4.2,2.2,4.2).translate(0,3.45,0),0xc8a878],[new THREE.ConeGeometry(4.2,2.6,4).rotateY(Math.PI/4).translate(0,5.85,0),0x9a7a44]];
    [[2,2],[-2,2],[2,-2],[-2,-2]].forEach(([x,z])=>parts.push([new THREE.CylinderGeometry(.14,.16,3,5).translate(x,.7,z),0x5a4026]));
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:3,h:7};}),
  reeds:()=>olGeo('reeds',()=>{const parts=[];for(let k=0;k<9;k++){const a=k*2.4,r=.25+(k%4)*.22;parts.push([new THREE.ConeGeometry(.05,1.6+(k%3)*.5,3).translate(Math.cos(a)*r,.8,Math.sin(a)*r).rotateZ(Math.cos(a)*.12),k%3?0x7a8a3a:0x9a9a52]);}
    return {geo:olMerge(parts),mat:olMat('flat',{flatShading:true}),r:0,h:1};}),
  /* route markers: none of them stops a car */
  flag:()=>olGeo('flag',()=>({geo:olMerge([[new THREE.CylinderGeometry(.035,.045,2.5,5).translate(0,1.25,0),0xe8e8e8],[olStrip(.9,2,t=>.32*(1-t),t=>0).rotateZ(Math.PI/2).translate(0,2.18,0),0xffffff]]),mat:olMat('leafy',{side:THREE.DoubleSide,roughness:.8}),r:0,h:2.5})),
  snowpole:()=>olGeo('snowpole',()=>({geo:olMerge([[new THREE.CylinderGeometry(.04,.04,1.3,5).translate(0,.65,0),0x1c1d22],[new THREE.CylinderGeometry(.045,.045,.5,5).translate(0,1.55,0),0xffffff]]),mat:olMat('flat',{emissive:0x000000}),r:0,h:1.8})),
  stake:()=>olGeo('stake',()=>({geo:olMerge([[new THREE.BoxGeometry(.12,1.2,.12).translate(0,.6,0),0x6a4a2a],[new THREE.BoxGeometry(.14,.16,.02).translate(0,1.05,.07),0xffffff]]),mat:olMat('flat'),r:0,h:1.2})),
  cairn:()=>olGeo('cairn',()=>({geo:olMerge([[olLump(new THREE.IcosahedronGeometry(.55,0),.3,2).scale(1,.6,1).translate(0,.3,0),0xffffff],[olLump(new THREE.IcosahedronGeometry(.4,0),.3,3).scale(1,.6,1).translate(.05,.78,0),0xffffff],
      [olLump(new THREE.IcosahedronGeometry(.27,0),.3,4).translate(0,1.12,.03),0xffffff]]),mat:olMat('flat',{flatShading:true,roughness:1}),r:0,h:1.3}))};
/* the arch over a checkpoint: an inflatable half-ring on two weighted feet, a banner under its crown */
function olArch(R,col,label,start){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,roughness:.55,emissive:col,emissiveIntensity:.08}),
  ring=new THREE.Mesh(new THREE.TorusGeometry(R,.95,8,28,Math.PI),m);ring.castShadow=true;g.add(ring);
  const base=tdM(0x2a2a2e,{roughness:.8});[-R,R].forEach(x=>{const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,.9,2.2),base);b.position.set(x,.45,0);g.add(b);});
  const tex=canvasTex(512,96,(c,w,h)=>{if(start){const s=24;for(let i=0;i<w/s;i++)for(let j=0;j<h/s;j++){c.fillStyle=(i+j)%2?'#111':'#f4f2ec';c.fillRect(i*s,j*s,s,s);}c.fillStyle='rgba(0,0,0,.72)';c.fillRect(70,14,w-140,h-28);}
    else{c.fillStyle='#16181d';c.fillRect(0,0,w,h);c.fillStyle='#'+new THREE.Color(col).getHexString();c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);}
    c.fillStyle='#fff';c.font='italic 900 52px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,w/2,h/2+2);},1,1);
  const ban=new THREE.Mesh(new THREE.PlaneGeometry(R*1.05,R*1.05*96/512*1.4),new THREE.MeshStandardMaterial({map:tex,roughness:.7,side:THREE.DoubleSide}));ban.position.set(0,R-1.9,0);ban.rotation.y=Math.PI;g.add(ban);
  g.userData.mat=m;return g;}
/* a corner board: three chevrons on two posts, pointing the way round */
const olChevTex=()=>tdTex('olchev',()=>canvasTex(256,96,(c,w,h)=>{c.fillStyle='#f4f2ec';c.fillRect(0,0,w,h);c.fillStyle='#c8281e';for(let k=0;k<3;k++){const x=40+k*70;c.beginPath();c.moveTo(x,10);c.lineTo(x+38,h/2);c.lineTo(x,h-10);c.lineTo(x+22,h-10);c.lineTo(x+60,h/2);c.lineTo(x+22,10);c.fill();}},1,1));
function olChevron(){return olGeo('chev',()=>({geo:olMerge([[new THREE.BoxGeometry(.1,1.6,.1).translate(-1.2,.8,0),0x50555e],[new THREE.BoxGeometry(.1,1.6,.1).translate(1.2,.8,0),0x50555e]]),
  board:new THREE.PlaneGeometry(3,1.1).translate(0,1.7,.06),bmat:new THREE.MeshStandardMaterial({map:olChevTex(),roughness:.6,side:THREE.DoubleSide})}));}
