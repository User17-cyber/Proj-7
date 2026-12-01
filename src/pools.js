/* ---------- Pools, in Wellness. Above-ground ones stand on the floor. An in-ground one is a
   hole: a mask at floor level marks the pixels where the hole shows (stencil), those pixels
   get the far depth punched back, and the basin built under the floor draws only there.
   Each pool takes its own stencil value, so one basin never shows through another's hole. ---------- */
let POOL_REF=0;const PM={};
function poolStencil(){if(typeof composer!=='undefined'&&composer&&!composer.renderTarget1.stencilBuffer)[composer.renderTarget1,composer.renderTarget2].forEach(t=>{t.stencilBuffer=true;t.dispose();});}
function poolMats(){if(PM.ok)return PM;const S=o=>new THREE.MeshStandardMaterial(o);
  const tile=(a,b,n)=>canvasTex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;for(let i=0;i<=n;i++){c.fillRect(i*w/n-1,0,2,h);c.fillRect(0,i*h/n-1,w,2);}},1,1);
  const pebble=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#4f93a8';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=i%2?'rgba(225,235,236,.35)':'rgba(24,58,78,.35)';c.beginPath();c.arc(Math.random()*w,Math.random()*h,1+Math.random()*2.5,0,7);c.fill();}},1,1);
  const boards=canvasTex(256,256,(c,w,h)=>{for(let y=0;y<h;y+=32){const v=Math.random()*24;c.fillStyle=`rgb(${136+v|0},${88+v*.7|0},${54+v*.5|0})`;c.fillRect(0,y,w,31);c.fillStyle='rgba(50,30,16,.6)';c.fillRect(0,y+31,w,1);}},1,1);
  Object.assign(PM,{ok:1,aqua:tile('#86d4e2','#eaf7f9',8),white:tile('#eef4f5','#b9c9cd',8),slate:tile('#353b42','#1d2125',6),black:tile('#131416','#2a2c31',6),pebble,boards,
    trav:S({color:0xe2d6c2,roughness:.65}),limestone:S({color:0xf0ece4,roughness:.55}),granite:S({color:0x161618,roughness:.18,metalness:.15}),
    panel:S({color:0x7d9cb8,metalness:.55,roughness:.35}),liner:S({color:0x62b8d8,roughness:.5,side:THREE.DoubleSide}),
    water:S({color:0x3aa8d8,emissive:0x0a5a8a,emissiveIntensity:.55,roughness:.04,metalness:.2}),
    glow:new THREE.MeshBasicMaterial({color:0xd4f6ff})});return PM;}
/* a tiled material whose tiles keep their size: shape and extrude UVs are in metres */
function poolTile(tex,m,side,o){const t=tex.clone();t.needsUpdate=true;t.repeat.set(1/m,1/m);return new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.25,side:side||THREE.FrontSide},o||{}));}
function poolPts(shape){const p=shape.getPoints(28);if(p.length>2&&p[0].distanceTo(p[p.length-1])<1e-4)p.pop();return THREE.ShapeUtils.isClockWise(p)?p.reverse():p;}
/* the outline pushed out by w, for the coping round a hole */
function poolGrow(p,w){return p.map((c,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],n1=new THREE.Vector2(c.y-a.y,a.x-c.x).normalize(),n2=new THREE.Vector2(b.y-c.y,c.x-b.x).normalize(),n=n1.clone().add(n2).normalize();return c.clone().addScaledVector(n,w/Math.max(.5,n.dot(n1)));});}
function poolRect(w,l,r){const s=new THREE.Shape(),x=l/2,z=w/2;r=Math.min(r||.02,x,z);s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s;}
function poolKidney(a,b){const p=[];for(let i=0;i<64;i++){const t=i/64*Math.PI*2,x=a*Math.cos(t);let y=b*Math.sin(t);if(y>0)y-=b*.55*Math.exp(-((x/(a*.38))**2));p.push(new THREE.Vector2(x,y));}return new THREE.Shape(p);}
const flatY=geo=>geo.rotateX(-Math.PI/2);
/* the hole, the basin under it and the water in it; returns im(m), a copy of m that draws only in this hole */
function poolHole(g,shape,depth,basinM,water){poolStencil();const ref=POOL_REF++%254+1,
  st={stencilWrite:true,stencilRef:ref,stencilFunc:THREE.EqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp},
  im=m=>Object.assign(m.clone(),st),flat=flatY(new THREE.ShapeGeometry(shape,32)),
  mk=(geo,m,y,ro)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.renderOrder=ro;g.add(o);return o;};
  mk(flat,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:ref,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}),.03,30).raycast=()=>{};
  mk(flat,new THREE.ShaderMaterial(Object.assign({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,depthFunc:THREE.AlwaysDepth},st)),.03,31).raycast=()=>{};
  const basin=mk(flatY(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32})),Object.assign(basinM.clone(),st,{side:THREE.BackSide}),-depth,32);basin.receiveShadow=true;
  mk(flat,Object.assign(new THREE.MeshStandardMaterial(Object.assign({color:0x1a8ab4,emissive:0x05506e,emissiveIntensity:.35,roughness:.04,metalness:.1,transparent:true,opacity:.62,depthWrite:false},water||{})),st),-.1,33);
  const io=(geo,m,x,y,z,ry)=>{const o=mk(geo,im(m),y,32);o.position.x=x;o.position.z=z;o.rotation.y=ry||0;return o;};
  return {im,io};}
/* coping: a band of stone w wide round the hole, h proud of the floor */
function poolCoping(g,shape,w,h,m){const p=poolPts(shape),out=new THREE.Shape(poolGrow(p,w));out.holes.push(new THREE.Path(p.slice().reverse()));
  const o=new THREE.Mesh(flatY(new THREE.ExtrudeGeometry(out,{depth:h,bevelEnabled:false,curveSegments:32})),m);o.castShadow=o.receiveShadow=true;g.add(o);}
/* straight steps across the x=-l/2 end, three treads down */
function poolSteps(H,l,w,depth,m){for(let k=0;k<3;k++){const top=-(k+1)*.35,run=.42*(3-k);H.io(DB(run,depth+top,w-.02),m,-l/2+run/2,(top-depth)/2,0);}}
/* a ladder on the x=+l/2 end: chrome rails over the coping, rungs under the water */
function poolLadder(g,M,H,l){const x=l/2;[-.26,.26].forEach(z=>{const up=new THREE.CatmullRomCurve3([DV(x+.42,0,z),DV(x+.42,.72,z),DV(x+.2,.96,z),DV(x-.12,.7,z),DV(x-.12,0,z)]);
    dk(g,new THREE.TubeGeometry(up,24,.022,8),M.chrome,0,0,0);H.io(DC(.022,.022,1.1,8),M.chrome,x-.12,-.55,z);});
  [-.3,-.6,-.9].forEach(y=>H.io(DB(.08,.03,.5),M.chrome,x-.15,y,0));}
/* lights set in the long walls, below the water */
function poolLights(H,l,w,n,y){for(let i=0;i<n;i++){const x=-l/2+(i+.5)*l/n;[-1,1].forEach(s=>H.io(new THREE.CircleGeometry(.11,20),PM.glow,x,y,s*(w/2-.01),s<0?0:Math.PI));}}
function inGround(g,M,o){const P=poolMats(),sh=o.shape,H=poolHole(g,sh,o.depth,o.basin,o.water);poolCoping(g,sh,o.cw||.35,o.ch||.04,o.coping);return H;}
DECOR.push(
 {id:'pool_round',cat:'Wellness',name:'Above-ground round pool',price:400000,rr:3.1,blurb:'Five and a half metres across: a blue steel wall, a vinyl liner, a rolled top rail and an A-frame ladder over the side.',make(g,M){const P=poolMats(),R=2.75,Ht=1.3;
   dk(g,new THREE.CylinderGeometry(R,R,Ht,56,1,true),P.panel,0,Ht/2,0);dk(g,new THREE.CylinderGeometry(R-.04,R-.04,Ht-.02,56,1,true),P.liner,0,Ht/2,0);dk(g,new THREE.CircleGeometry(R-.04,56),P.liner,0,.03,0,-Math.PI/2);
   dk(g,new THREE.CircleGeometry(R-.05,56),P.water,0,Ht-.18,0,-Math.PI/2);dk(g,new THREE.TorusGeometry(R,.07,8,64),P.panel,0,Ht,0,Math.PI/2);
   for(let i=0;i<14;i++){const a=i/14*Math.PI*2;dk(g,DB(.1,Ht,.06),M.alu,Math.cos(a)*(R+.04),Ht/2,Math.sin(a)*(R+.04),0,-a);}
   [-.28,.28].forEach(z=>{drod(g,DV(R+1.1,0,z),DV(R+.15,Ht+.35,z),.025,M.alu);drod(g,DV(R-.75,.2,z),DV(R-.15,Ht+.35,z),.025,M.alu);});dk(g,DB(.36,.04,.6),M.alu,R,Ht+.35,0);
   for(let k=1;k<4;k++){const t=k/4;dk(g,DB(.18,.03,.56),M.alu,R+1.1-t*.95,t*(Ht+.35),0);dk(g,DB(.18,.03,.56),M.alu,R-.75+t*.6,.2+t*(Ht+.15),0);}}},
 {id:'pool_plunge',cat:'Wellness',name:'In-ground plunge pool',price:450000,rr:2.4,blurb:'Four metres by two and a half, sunk into the floor: slate tile, a granite edge, three steps down at one end and a light in each wall.',make(g,M){const P=poolMats(),l=4,w=2.4,d=1.4,sh=poolRect(w,l,.04);
   const H=inGround(g,M,{shape:sh,depth:d,basin:poolTile(P.slate,.6),coping:P.granite,water:{color:0x16708e,opacity:.66}});poolSteps(H,l,w,d,poolTile(P.slate,.6));poolLights(H,l,w,1,-.55);}},
 {id:'pool_oval',cat:'Wellness',name:'Cedar-clad oval pool',price:750000,rr:4,blurb:'An oval above-ground pool, seven metres long, clad in cedar boards with a cedar cap, and a deck along one side with steps up to it.',make(g,M){const P=poolMats(),a=3.65,b=1.85,Ht=1.2,ced=poolTile(P.boards,1.2,0,{roughness:.8});
   const ov=(geo,m,y,rx)=>{const o=dk(g,geo,m,0,y,0,rx||0);o.scale.set(a,1,b);if(rx)o.scale.set(a,b,1);return o;};
   ov(new THREE.CylinderGeometry(1,1,Ht,64,1,true),ced,Ht/2);ov(new THREE.CylinderGeometry(.97,.97,Ht-.02,64,1,true),P.liner,Ht/2);ov(new THREE.CircleGeometry(.97,64),P.liner,.03,-Math.PI/2);ov(new THREE.CircleGeometry(.965,64),P.water,Ht-.17,-Math.PI/2);
   ov(new THREE.RingGeometry(.95,1.04,64),poolTile(P.boards,1.2,THREE.DoubleSide,{roughness:.8}),Ht+.005,-Math.PI/2);
   dk(g,DB(3.2,1.0,1.3),ced,0,.5,b+.35);dk(g,DB(3.3,.05,1.4),M.oak,0,1.02,b+.35);[1,2].forEach(k=>dk(g,DB(1.2,1-k*.33,.36),ced,0,(1-k*.33)/2,b+1+k*.36-.18));
   [-1.55,1.55].forEach(x=>{[b-.2,b+.98].forEach(z=>dk(g,DB(.07,.9,.07),M.oak,x,1.47,z));dk(g,DB(.07,.06,1.25),M.oak,x,1.9,b+.39);});}},
 {id:'pool_lap',cat:'Wellness',name:'In-ground lap pool',price:1100000,rr:7.6,blurb:'Fourteen metres of white tile for swimming lengths: a lane line and T on the floor, a limestone edge, steps at one end, a chrome ladder at the other, lights down both walls.',make(g,M){const P=poolMats(),l=14,w=2.6,d=1.4,sh=poolRect(w,l,.04),T=poolTile(P.white,.5);
   const H=inGround(g,M,{shape:sh,depth:d,basin:T,coping:P.limestone,cw:.4});const lane=new THREE.MeshStandardMaterial({color:0x1a3a7a,roughness:.5});
   H.io(DB(l-3.4,.01,.25),lane,.3,-d+.006,0);[-l/2+1.6+.1,l/2-1.0].forEach(x=>H.io(DB(.25,.01,1.1),lane,x,-d+.006,0));
   poolSteps(H,l,w,d,T);poolLadder(g,M,H,l);poolLights(H,l,w,4,-.55);}},
 {id:'pool_stone',cat:'Wellness',name:'Raised stone pool with waterfall',price:1300000,rr:3.4,blurb:'A travertine basin built up from the floor, six metres by three, with a wall at the back that pours a sheet of water into it from a bronze lip.',make(g,M){const P=poolMats(),l=6,w=3,Ht=.9,t=.35;
   [[l,w/2-t/2],[l,-w/2+t/2]].forEach(([len,z])=>dk(g,DB(len,Ht,t),P.trav,0,Ht/2,z));[-1,1].forEach(s=>dk(g,DB(t,Ht,w-2*t),P.trav,s*(l/2-t/2),Ht/2,0));
   [[l+.1,w/2-t/2],[l+.1,-w/2+t/2]].forEach(([len,z])=>dk(g,DB(len,.05,t+.1),P.limestone,0,Ht+.025,z));[-1,1].forEach(s=>dk(g,DB(t+.1,.05,w-2*t),P.limestone,s*(l/2-t/2),Ht+.025,0));
   dk(g,DB(l-2*t-.02,Ht-.06,w-2*t-.02),poolTile(P.aqua,.5,THREE.BackSide),0,(Ht-.06)/2+.01,0);
   dk(g,DB(l-2*t,.02,w-2*t),P.water,0,Ht-.14,0);
   dk(g,DB(3,1.9,.5),P.trav,0,.95,-w/2-.25);dk(g,DB(3.1,.06,.6),P.limestone,0,1.93,-w/2-.25);dk(g,DB(1.6,.04,.5),d5m().bronze,0,1.55,-w/2+.25);
   const sheet=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.78),new THREE.MeshStandardMaterial({color:0xbfeeff,emissive:0x3aa8d8,emissiveIntensity:.5,transparent:true,opacity:.55,roughness:.05,side:THREE.DoubleSide,depthWrite:false}));
   sheet.position.set(0,1.15,-w/2+.47);sheet.rotation.x=-.08;g.add(sheet);}},
 {id:'pool_family',cat:'Wellness',name:'In-ground family pool',price:1600000,rr:5,blurb:'Nine metres by four and a half with rounded corners, aqua mosaic, Roman steps curving into the shallow end, travertine coping and lights all round.',make(g,M){const P=poolMats(),l=9,w=4.5,d=1.6,sh=poolRect(w,l,.6),T=poolTile(P.aqua,.4);
   const H=inGround(g,M,{shape:sh,depth:d,basin:T,coping:P.trav,cw:.45});
   [1.7,1.25,.8].forEach((r,k)=>{const top=-(k+1)*.35;H.io(new THREE.CylinderGeometry(r,r,d+top,40,1,false,0,Math.PI),T,-l/2,(top-d)/2,0);});
   poolLadder(g,M,H,l);poolLights(H,l,w,3,-.6);}},
 {id:'pool_kidney',cat:'Wellness',name:'Kidney pool',price:2200000,rr:5,blurb:'A freeform kidney curve sunk into the floor, finished in blue pebble that throws the light about, with a wide travertine edge.',make(g,M){const P=poolMats(),sh=poolKidney(4.6,2.5);
   inGround(g,M,{shape:sh,depth:1.6,basin:poolTile(P.pebble,.9,0,{roughness:.6}),coping:P.trav,cw:.45,water:{color:0x2a9cc0,opacity:.58}});}},
 {id:'pool_glass',cat:'Wellness',name:'Glass-walled raised pool',price:2800000,rr:4.4,blurb:'Eight metres long and built up on a stone plinth, its front a single pane of glass so you see straight into the water, white tile behind, a line of light under the lip.',make(g,M){const P=poolMats(),l=8,w=3.5,Ht=1.5,t=.3,T=poolTile(P.white,.4);
   dk(g,DB(l+.2,.25,w+.2),P.granite,0,.125,0);const y0=.25,h=Ht-y0;
   dk(g,DB(l,h,t),P.limestone,0,y0+h/2,-w/2+t/2);[-1,1].forEach(s=>dk(g,DB(t,h,w-t),P.limestone,s*(l/2-t/2),y0+h/2,t/2));
   dk(g,DB(l-2*t,.02,w-t-.05),T,0,y0+.01,t/2-.02);dk(g,new THREE.PlaneGeometry(l-2*t,h),T,0,y0+h/2,-w/2+t+.005);[-1,1].forEach(s=>dk(g,new THREE.PlaneGeometry(w-t-.05,h),T,s*(l/2-t-.005),y0+h/2,t/2-.02,0,-s*Math.PI/2));
   const wv=new THREE.Mesh(DB(l-2*t,h-.18,w-t-.06),new THREE.MeshStandardMaterial({color:0x58c8e8,emissive:0x0a5a8a,emissiveIntensity:.4,transparent:true,opacity:.42,roughness:.04,depthWrite:false}));wv.position.set(0,y0+(h-.18)/2,t/2-.02);g.add(wv);
   const gl=new THREE.Mesh(new THREE.PlaneGeometry(l-2*t,h),glassMat(.16));gl.material.side=THREE.DoubleSide;gl.position.set(0,y0+h/2,w/2-.02);g.add(gl);
   [-1,1].forEach(s=>dk(g,DB(.04,h,.06),M.chrome,s*(l/2-t-.02),y0+h/2,w/2-.02));dk(g,DB(l,.05,t+.1),P.limestone,0,Ht+.025,-w/2+t/2);[-1,1].forEach(s=>dk(g,DB(t+.1,.05,w),P.limestone,s*(l/2-t/2),Ht+.025,0));
   dk(g,DB(l-2*t,.03,.03),P.glow,0,y0+h-.32,-w/2+t+.02);}});
DECOR.forEach(d=>DECOR_BY[d.id]=d);
