/* ---- Open country (v176) ------------------------------------------------------------------------
   Circuits laid across a whole patch of land instead of between walls. An open track is a TRACKS
   entry with `open`: its route is the same closed spline as any circuit, graded into a heightfield
   and marked with flags, but nothing keeps you on it. The checkpoint arches round the lap have to
   be driven through in order; between them any line across the country counts - through sand,
   grass, snow and shallow water, each with its own grip and drag, round the trees and rocks that
   stop a car dead. The bots keep to the route, so a good shortcut is how a slower car wins. */
const OL_K=[   // what the ground does to a car: grip (x the tyres'), rolling resistance and drag (x tarmac's)
  {n:'Gravel',g:.8,r:1.8,d:1.1},{n:'Grass',g:.62,r:3.4,d:1.3},{n:'Soft sand',g:.56,r:5.5,d:1.5},{n:'Rock',g:.74,r:1.5,d:1.05},
  {n:'Deep snow',g:.46,r:5,d:1.6},{n:'Ice',g:.3,r:.9,d:1},{n:'Mud',g:.48,r:6,d:1.4},{n:'Tarmac',g:1,r:1,d:1},
  {n:'Packed snow',g:.55,r:1.6,d:1.05},{n:'Sand',g:.68,r:2.8,d:1.15},{n:'Tall grass',g:.58,r:4.2,d:1.5},{n:'Salt pan',g:.86,r:1.2,d:1},
  {n:'Dirt',g:.76,r:2.1,d:1.12},{n:'Heather',g:.6,r:3.8,d:1.4}];
const OL_LOOSE=[.7,.25,1,.15,.9,.3,.6,0,.8,.8,.3,.4,.75,.2];   // how much each kicks up behind the wheels
const olHash=(i,j,s)=>{let h=(Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(s|0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
function olNoise(x,z,s){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=olHash(i,j,s),b=olHash(i+1,j,s),c=olHash(i,j+1,s),d=olHash(i+1,j+1,s),su=u*u*(3-2*u),sv=v*v*(3-2*v);return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv;}
function olFbm(x,z,s,o){let t=0,a=.5,f=1,w=0;for(let k=0;k<(o||4);k++){t+=a*olNoise(x*f,z*f,s+k*31);w+=a;a*=.5;f*=2.03;}return t/w;}
const olRnd=seed=>{let s=seed%2147483646+1;return ()=>(s=(s*16807)%2147483647)/2147483647;};
const olSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
let OLW=null;
/* The land: heights on a 5 m grid, the route's distance and height splatted into it, the country graded
   up to the piste over `blend` metres either side so it runs on embankments and through cuttings */
function olWorld(def,G){const O=def.open,{pts,n}=G,cell=O.cell||5,hw=O.hw||8,bl=O.blend||24;
  let a=1e9,b=-1e9,c=1e9,d=-1e9;pts.forEach(p=>{a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z);});
  const M=O.margin||340,x0=Math.floor((a-M)/cell)*cell,z0=Math.floor((c-M)/cell)*cell,NX=Math.ceil((b+M-x0)/cell)+1,NZ=Math.ceil((d+M-z0)/cell)+1,NN=NX*NZ;
  const H=new Float32Array(NN),D=new Float32Array(NN).fill(99),RY=new Float32Array(NN),K=new Uint8Array(NN);
  for(let j=0,k=0;j<NZ;j++)for(let i=0;i<NX;i++,k++)H[k]=O.h(x0+i*cell,z0+j*cell);
  /* the route's own profile: the land under it smoothed so the piste rolls rather than jolts, level at the start */
  const hr=new Float64Array(n),sm=p=>{for(let q=0;q<p;q++){const s=hr.slice();for(let i=0;i<n;i++){let t=0;for(let k=-8;k<=8;k++)t+=s[(i+k+n)%n];hr[i]=t/17;}}};
  for(let i=0;i<n;i++)hr[i]=O.h(pts[i].x,pts[i].z);sm(O.smooth||6);if(O.ry){for(let i=0;i<n;i++)hr[i]=O.ry(hr[i],pts[i].x,pts[i].z,i/n);sm(2);}
  {const y0=hr[0];for(let k=-22;k<=12;k++){const i=(k+n)%n,w=Math.min(1,(k<0?22+k:12-k)/7);hr[i]=y0+(hr[i]-y0)*(1-w);}}
  for(let i=0;i<n;i++)pts[i].y=hr[i];
  const R=hw+bl+cell;
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],sx=q.x-p.x,sz=q.z-p.z,L2=sx*sx+sz*sz||1,ya=hr[i],yb=hr[(i+1)%n];
    const i0=Math.max(0,Math.floor((Math.min(p.x,q.x)-R-x0)/cell)),i1=Math.min(NX-1,Math.ceil((Math.max(p.x,q.x)+R-x0)/cell)),j0=Math.max(0,Math.floor((Math.min(p.z,q.z)-R-z0)/cell)),j1=Math.min(NZ-1,Math.ceil((Math.max(p.z,q.z)+R-z0)/cell));
    for(let j=j0;j<=j1;j++)for(let ii=i0;ii<=i1;ii++){const x=x0+ii*cell,z=z0+j*cell;let t=((x-p.x)*sx+(z-p.z)*sz)/L2;t=t<0?0:t>1?1:t;const dx=x-p.x-sx*t,dz=z-p.z-sz*t,dd=Math.sqrt(dx*dx+dz*dz),k=j*NX+ii;if(dd<D[k]){D[k]=dd;RY[k]=ya+(yb-ya)*t;}}}
  for(let k=0;k<NN;k++){const dd=D[k];if(dd>=hw+1+bl)continue;const w=dd<=hw+1?1:1-olSS(0,1,(dd-hw-1)/bl);H[k]+=(RY[k]-H[k])*w;}
  const W={def,O,cell,hw,x0,z0,NX,NZ,H,D,K,route:O.route||0,water:O.water==null?null:O.water,span:hw+7,col:new Map(),q:1,pts,n,disp:[],
    bx0:x0+3*cell,bx1:x0+(NX-4)*cell,bz0:z0+3*cell,bz1:z0+(NZ-4)*cell};OLW=W;
  if(O.post)for(let j=0,k=0;j<NZ;j++)for(let i=0;i<NX;i++,k++)O.post(W,k,x0+i*cell,z0+j*cell,D[k]);
  for(let j=0,k=0;j<NZ;j++)for(let i=0;i<NX;i++,k++){const sx=(H[j*NX+Math.min(NX-1,i+1)]-H[j*NX+Math.max(0,i-1)])/(2*cell),sz=(H[Math.min(NZ-1,j+1)*NX+i]-H[Math.max(0,j-1)*NX+i])/(2*cell);
    K[k]=O.kind(x0+i*cell,z0+j*cell,H[k],D[k],Math.hypot(sx,sz));}
  return W;}
/* heights as the terrain mesh draws them: each grid square split corner to corner the same way */
function olTri(A,x,z){const W=OLW,NX=W.NX,fx=(x-W.x0)/W.cell,fz=(z-W.z0)/W.cell;let i=Math.floor(fx),j=Math.floor(fz);i=i<0?0:i>NX-2?NX-2:i;j=j<0?0:j>W.NZ-2?W.NZ-2:j;
  let u=fx-i,v=fz-j;u=u<0?0:u>1?1:u;v=v<0?0:v>1?1:v;const c=j*NX+i,a=A[c],b=A[c+1],e=A[c+NX],f=A[c+NX+1];return u+v<1?a+(b-a)*u+(e-a)*v:f+(e-f)*(1-u)+(b-f)*(1-v);}
const olY=(x,z)=>olTri(OLW.H,x,z),olDist=(x,z)=>olTri(OLW.D,x,z);
function olKind(x,z){const W=OLW;if(olDist(x,z)<W.hw)return W.route;const i=Math.round((x-W.x0)/W.cell),j=Math.round((z-W.z0)/W.cell);return W.K[Math.max(0,Math.min(W.NZ-1,j))*W.NX+Math.max(0,Math.min(W.NX-1,i))];}
/* things a car hits: circles (t0), boxes (t1) and thick lines (t2) in 16 m buckets */
const OL_CG=16,olCK=(a,b)=>(a+4096)*8192+(b+4096);
function olCol(c){const W=OLW;let x0,z0,x1,z1;if(c.t===0){x0=c.x-c.r;x1=c.x+c.r;z0=c.z-c.r;z1=c.z+c.r;}else if(c.t===1){x0=c.x0;x1=c.x1;z0=c.z0;z1=c.z1;}
  else{x0=Math.min(c.ax,c.bx)-c.r;x1=Math.max(c.ax,c.bx)+c.r;z0=Math.min(c.az,c.bz)-c.r;z1=Math.max(c.az,c.bz)+c.r;}c.q=0;
  for(let a=Math.floor(x0/OL_CG);a<=Math.floor(x1/OL_CG);a++)for(let b=Math.floor(z0/OL_CG);b<=Math.floor(z1/OL_CG);b++){const k=olCK(a,b);let L=W.col.get(k);if(!L)W.col.set(k,L=[]);L.push(c);}}
const OL_V=new THREE.Vector3();
function olCollide(v,dt){const W=OLW,f=v.fwd,L=v.car.dims[0],Wd=v.car.dims[1],r=Wd*.48,h=L/2-Wd/2,y=v.y||0;W.q++;
  for(const s of [1,0,-1]){let cx=v.x+f[0]*h*s,cz=v.z+f[1]*h*s;const a0=Math.floor((cx-r)/OL_CG),a1=Math.floor((cx+r)/OL_CG),b0=Math.floor((cz-r)/OL_CG),b1=Math.floor((cz+r)/OL_CG);
    for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const Lc=W.col.get(olCK(a,b));if(!Lc)continue;for(let k=0;k<Lc.length;k++){const c=Lc[k],tag=W.q*4+s+1;if(c.q===tag)continue;c.q=tag;if(y+1.3<c.y0||y+.25>c.y1)continue;
      let qx,qz,rr=r;if(c.t===0){qx=c.x;qz=c.z;rr=r+c.r;}else if(c.t===1){qx=Math.max(c.x0,Math.min(c.x1,cx));qz=Math.max(c.z0,Math.min(c.z1,cz));}
      else{const sx=c.bx-c.ax,sz=c.bz-c.az;let t=((cx-c.ax)*sx+(cz-c.az)*sz)/(sx*sx+sz*sz||1);t=t<0?0:t>1?1:t;qx=c.ax+sx*t;qz=c.az+sz*t;rr=r+c.r;}
      let dx=cx-qx,dz=cz-qz,d=Math.hypot(dx,dz);if(d>=rr)continue;
      if(d<1e-4){if(c.t===1){const l=cx-c.x0,rt=c.x1-cx,bt=cz-c.z0,tp=c.z1-cz,m=Math.min(l,rt,bt,tp);dx=m===l?-1:m===rt?1:0;dz=m===bt?-1:m===tp?1:0;d=0;rr=r+m;}else{dx=-f[0];dz=-f[1];d=0;}}
      const ll=Math.hypot(dx,dz)||1,nx=dx/ll,nz=dz/ll,pen=rr-d;v.x+=nx*pen;v.z+=nz*pen;cx+=nx*pen;cz+=nz*pen;
      const vn=v.vx*nx+v.vz*nz;if(vn<0){impact(v,player.mesh,OL_V.set(cx-nx*r,y+.5,cz-nz*r),-vn);v.setVel(v.vx-vn*nx*1.25,v.vz-vn*nz*1.25);const sp=Math.hypot(v.vx,v.vz),fr=sp>.1?Math.max(0,1-3*dt/sp):1;v.setVel(v.vx*fr,v.vz*fr);v.w-=Math.min(-vn,8)*s*.04*Math.sign(nx*f[1]-nz*f[0]);}
      v.scrape=true;}}}}
/* driving on it: the free-roam model on this land - the ground's own grip and drag, air over a crest,
   deep water and faces too steep to climb pushing back, then whatever stands in the way */
function olPhys(v,dt){const W=OLW,px=v.x,pz=v.z,py=v.y,g0=olY(v.x,v.z),gap=v.y-g0;v.air=gap>.32;
  if(!v.air){const f=v.fwd,yF=olY(v.x+f[0]*1.7,v.z+f[1]*1.7),yB=olY(v.x-f[0]*1.7,v.z-f[1]*1.7);v.slope=Math.max(-.9,Math.min(.9,(yF-yB)/3.4));
    const k=olKind(v.x,v.z),K=OL_K[k],deep=W.water==null?-1:W.water-g0,wet=deep>.05?Math.min(1,deep/.7):0;
    v.surface=(wet?Math.min(K.g,.5):K.g)*(gap>.06?.6:1);v.sDrag=K.d+wet*2.2;v.sRoll=K.r+wet*7;v.olK=wet?-1:k;v.step(dt);}
  else{v.x+=v.vx*dt;v.z+=v.vz*dt;v.yaw+=v.w*dt;v.w*=1-dt*.8;v.wheelRot+=v.u*dt/.35;v.gearStep(dt);const sp=Math.hypot(v.u,v.v),k=1-.5*RHO*v.car.cda*sp*dt/v.car.kg;v.u*=k;v.v*=k;}
  const g1=olY(v.x,v.z),moved=Math.hypot(v.x-px,v.z-pz);let blocked=0;
  if(W.water!=null&&W.water-g1>.9)blocked=1;else if(g1-py>.6&&g1-py>1.25*moved+.4)blocked=2;if(v.x<W.bx0||v.x>W.bx1||v.z<W.bz0||v.z>W.bz1)blocked=3;
  if(blocked){let nx,nz;if(blocked===3){nx=v.x<W.bx0?1:v.x>W.bx1?-1:0;nz=v.z<W.bz0?1:v.z>W.bz1?-1:0;}
    else{const sx=(olY(v.x+1.5,v.z)-olY(v.x-1.5,v.z))/3,sz=(olY(v.x,v.z+1.5)-olY(v.x,v.z-1.5))/3;nx=blocked===1?sx:-sx;nz=blocked===1?sz:-sz;}
    let l=Math.hypot(nx,nz);if(l<1e-4){nx=px-v.x;nz=pz-v.z;l=Math.hypot(nx,nz)||1;}nx/=l;nz/=l;v.x=px;v.z=pz;const vn=v.vx*nx+v.vz*nz;
    if(vn<0){if(blocked===2)impact(v,player.mesh,OL_V.set(v.x-nx*2,v.y+.5,v.z-nz*2),-vn);v.setVel(v.vx-vn*nx*1.3,v.vz-vn*nz*1.3);}v.scrape=true;}
  olCollide(v,dt);
  const gy=olY(v.x,v.z);v.vy-=G*dt;let ny=v.y+v.vy*dt;
  if(ny<=gy){const vin=v.vy,land=v.air&&vin<-7;ny=gy;v.vy=Math.max(-25,Math.min(9,v.u*v.slope));   // the suspension soaks up the rest: a crest gives a hop, not a launch
    if(land){game.landT=game.t;if(state.damage&&vin<-14)v.hit('front',(-vin-14)*1.2);}}
  if(ny<gy-.5)ny=gy;v.y=ny;v.hy=v.y;}
function olStep(v,g,dt,sub){v.scrape=false;for(let i=0;i<sub;i++)olPhys(v,dt/sub);g.offRoad=false;}
/* The lap: through every arch in order. Crossing any arch further on first is a missed checkpoint, and the
   lap only counts once you go back for it. Your place is your progress along the route between the last
   arch and the next, so the order stays right however far off the route you are. */
function olLaps(g,v,dt){const W=track.open,{pts,tan,right,n}=track,Gs=W.gates,K=Gs.length;
  if(!g.ol)g.ol={next:0,ps:new Float32Array(K).fill(NaN),miss:-1,oob:0,oobT:0,far:0};const S=g.ol;
  for(let k=0;k<K;k++){const gi=Gs[k],p=pts[gi],t=tan[gi],r=right[gi],dx=v.x-p.x,dz=v.z-p.z,s=dx*t.x+dz*t.z,l=dx*r.x+dz*r.z,prev=S.ps[k];S.ps[k]=s;
    if(!(prev<0&&s>=0)||Math.abs(l)>W.span||Math.abs(v.y-p.y)>9||!g.started||g.done)continue;
    if(k===S.next)olGate(g,k);else if(S.next>0&&(k===0||k>S.next)&&S.miss!==S.next){S.miss=S.next;frBanner('Missed checkpoint '+S.next,'Go back through it');}}
  {const a=S.next===0?(g.crossed?Gs[K-1]:n-90):Gs[S.next-1],b=S.next===0?n-1:Gs[S.next];let best=a%n,bd=1e18;
    for(let i=a;i<=b;i++){const q=pts[i%n],dx=q.x-v.x,dz=q.z-v.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i%n;}}g.idx=best;}
  S.oobT-=dt;if(S.oobT<=0){S.oobT=.25;let bd=1e18;for(let i=0;i<n;i+=2){const q=pts[i],dx=q.x-v.x,dz=q.z-v.z,d=dx*dx+dz*dz;if(d<bd)bd=d;}S.far=Math.sqrt(bd);}
  if(S.far>W.oob&&g.started&&!g.done&&!v.wrecked){S.oob+=dt;if(S.oob>5){S.oob=0;resetCar();}}else S.oob=0;}
function olGate(g,k){const S=g.ol,W=track.open,K=W.gates.length;S.miss=-1;
  if(k===0){if(!g.crossed){g.crossed=true;if(g.t-g.lapStart<8)g.lapStart=g.t;S.next=1;olMark(1);return;}
    const lt=g.t-g.lapStart;g.lapTimes.push(lt);if(!g.best||lt<g.best){g.best=lt;g.newBest=true;store.set(bestKey(),lt);}checkMedal(track.def,lt);if(g.pos===1)award(lapLedPay(track.def),'lap led');
    g.lap++;g.lapStart=g.t;S.next=1;olMark(1);if(g.lap>g.laps&&!g.done){g.done=true;finishTrack();}return;}
  S.next=(k+1)%K;olMark(S.next);frBanner(`Checkpoint ${k} of ${K-1}`,fmtT(g.t-g.lapStart));}
function olMark(k){const W=track.open;W.arches.forEach((a,i)=>{a.userData.mat.emissiveIntensity=i===k?.45:.06;});const p=track.pts[W.gates[k]];W.beacon.position.set(p.x,p.y+60,p.z);}
/* ---- building it ---- */
function olBuild(def){applyTheme(def.theme);const O=def.open,G=trackGeom(def),{pts,tan,right,kappa,n,len,ds}=G,t0=performance.now();
  const W=olWorld(def,G),grade=new Float32Array(n);for(let i=0;i<n;i++)grade[i]=(pts[(i+1)%n].y-pts[(i-1+n)%n].y)/(2*ds);
  terrainY=olY;W.oob=O.oob||240;W.gates=[0];   // arches by position: each the route sample nearest it, in order round the lap
  O.gates.slice(1).forEach(q=>{const a=W.gates[W.gates.length-1]+10;let best=a,bd=1e18;for(let i=a;i<n-10;i++){const d=(pts[i].x-q[0])**2+(pts[i].z-q[1])**2;if(d<bd){bd=d;best=i;}}W.gates.push(best);});
  const grp=new THREE.Group();world.add(grp);W.grp=grp;
  olTerrain(W,grp);olFar(W,grp);if(W.water!=null)olWater(W,grp);olRibbon(W,G,grp);olMarks(W,G,grp);olGates(W,G,grp);
  const R=olRnd(O.seed||7);olScatter(W,grp,O.scatter||[],R);if(O.extra)O.extra(W,G,grp,R);
  const trap=addSpeedTrap(pts,right,tan,n,kappa),tp=trap.flash.parent;tp.position.y=olY(tp.position.x,tp.position.z);
  const tokens=olBulls(def,W);olDust(W);
  def.km=len/1000;track={pts,tan,right,kappa,n,len,ds,curve:G.curve,def,grade,trap,tokens,open:W};
  ambient.push(()=>olLod(W));console.log('open country built in',Math.round(performance.now()-t0),'ms');renderTracks&&renderTracks();}
function olTerrain(W,grp){const {NX,NZ,H,D,K,cell,x0,z0,O,hw}=W,NN=NX*NZ,nor=new Float32Array(NN*3),col=new Float32Array(NN*3),c=new THREE.Color(),rc=new THREE.Color();
  for(let j=0,k=0;j<NZ;j++)for(let i=0;i<NX;i++,k++){const sx=(H[j*NX+(i?i-1:i)]-H[j*NX+(i<NX-1?i+1:i)])/(2*cell),sz=(H[(j?j-1:j)*NX+i]-H[(j<NZ-1?j+1:j)*NX+i])/(2*cell),l=Math.hypot(sx,1,sz);
    nor[k*3]=sx/l;nor[k*3+1]=1/l;nor[k*3+2]=sz/l;const x=x0+i*cell,z=z0+j*cell;O.col(c,K[k],H[k],x,z,Math.hypot(sx,sz),D[k]);
    const t=olSS(hw+3,hw-1.5,D[k]);if(t>0){O.rcol(rc,x,z);c.lerp(rc,t);}c.convertSRGBToLinear();col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b;}
  const mat=frGroundMat(),CH=32;W.chunks=[];
  for(let cj=0;cj<NZ-1;cj+=CH)for(let ci=0;ci<NX-1;ci+=CH){const w=Math.min(CH,NX-1-ci),h=Math.min(CH,NZ-1-cj),L=[1,4].map(st=>{const g=olChunk(W,ci,cj,w,h,st,nor,col),m=new THREE.Mesh(g,mat);m.receiveShadow=true;grp.add(m);W.disp.push(g);return m;});
    W.chunks.push({f:L[0],c:L[1],x:x0+(ci+w/2)*cell,z:z0+(cj+h/2)*cell});}
  olLod(W);}
function olChunk(W,ci,cj,w,h,st,nor,col){const {NX,H,cell,x0,z0}=W,xs=[],zs=[];for(let i=0;i<w;i+=st)xs.push(i);xs.push(w);for(let j=0;j<h;j+=st)zs.push(j);zs.push(h);
  const P=[],N=[],C=[],U=[],I=[],nx=xs.length,put=(i,j,dy)=>{const k=(cj+j)*NX+ci+i,x=x0+(ci+i)*cell,z=z0+(cj+j)*cell;P.push(x,H[k]+dy,z);N.push(nor[k*3],nor[k*3+1],nor[k*3+2]);C.push(col[k*3],col[k*3+1],col[k*3+2]);U.push(x/9,z/9);return P.length/3-1;};
  zs.forEach(j=>xs.forEach(i=>put(i,j,0)));
  for(let b=0;b<zs.length-1;b++)for(let a=0;a<nx-1;a++){const p=b*nx+a,q=p+1,r=p+nx,s=r+1;I.push(p,r,q,q,r,s);}
  /* an apron under every edge hides the cracks where a near chunk meets a far, coarser one */
  const edge=L=>{for(let e=0;e<L.length-1;e++){const a=put(L[e][0],L[e][1],0),b=put(L[e+1][0],L[e+1][1],0),c=put(L[e][0],L[e][1],-2.5),d=put(L[e+1][0],L[e+1][1],-2.5);I.push(a,c,b,b,c,d,a,b,c,b,d,c);}};
  edge(xs.map(i=>[i,0]));edge(xs.map(i=>[i,h]));edge(zs.map(j=>[0,j]));edge(zs.map(j=>[w,j]));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g;}
function olLod(W){const cx=camera.position.x,cz=camera.position.z,far=(scene.fog?scene.fog.far:2200)+500;W.chunks.forEach(ch=>{const d=Math.hypot(ch.x-cx,ch.z-cz),near=d<560;ch.f.visible=near;ch.c.visible=!near&&d<far;});}
/* the country beyond the patch, coarse, out to the haze: the same land, rising into whatever rims it */
function olFar(W,grp){const O=W.O,S=80,E=O.farExt||3400,X1p=W.x0+(W.NX-1)*W.cell,Z1p=W.z0+(W.NZ-1)*W.cell,X0=W.x0-E,Z0=W.z0-E,nx=Math.ceil((X1p+E-X0)/S)+1,nz=Math.ceil((Z1p+E-Z0)/S)+1;
  const P=[],C=[],U=[],I=[],c=new THREE.Color();
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+i*S,z=Z0+j*S,out=Math.max(W.x0-x,x-X1p,W.z0-z,z-Z1p,0);let y=O.h(x,z)+(O.rise?O.rise(x,z,out):0);if(!out)y-=3;
    P.push(x,y,z);O.col(c,O.kind(x,z,y,99,.1),y,x,z,.1,99);c.convertSRGBToLinear();C.push(c.r,c.g,c.b);U.push(x/9,z/9);}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=X0+i*S,z=Z0+j*S;if(x>=W.x0+S&&x+S<=X1p-S&&z>=W.z0+S&&z+S<=Z1p-S)continue;const p=j*nx+i,q=p+1,r=p+nx,s=r+1;I.push(p,r,q,q,r,s);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  grp.add(new THREE.Mesh(g,frGroundMat()));W.disp.push(g);}
const olWaterTex=()=>tdTex('olwater',()=>{const S=256,h=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]=olFbm(x/32,y/32,77,4)*.7+olFbm(x/9,y/9,78,2)*.3;
  return canvasTex(S,S,(c,w)=>{const img=c.createImageData(S,S),d=img.data;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const hx=h[y*S+(x+1)%S]-h[y*S+(x+S-1)%S],hy=h[((y+1)%S)*S+x]-h[((y+S-1)%S)*S+x],l=Math.hypot(hx*6,hy*6,1),o=(y*S+x)*4;
    d[o]=128+127*(-hx*6/l);d[o+1]=128+127*(-hy*6/l);d[o+2]=128+127/l;d[o+3]=255;}c.putImageData(img,0,0);},1,1,true);});
function olWater(W,grp){const O=W.O,E=O.farExt||3400,sx=(W.NX-1)*W.cell+2*E,sz=(W.NZ-1)*W.cell+2*E,m=new THREE.MeshStandardMaterial({color:O.waterCol||0x2a6a8a,roughness:.07,metalness:.15,transparent:true,opacity:O.waterOp||.8,depthWrite:false,
    normalMap:olWaterTex().clone(),normalScale:new THREE.Vector2(.35,.35)});m.normalMap.needsUpdate=true;m.normalMap.repeat.set(sx/26,sz/26);
  const geo=new THREE.PlaneGeometry(sx,sz),p=new THREE.Mesh(geo,m);p.rotation.x=-Math.PI/2;p.position.set(W.x0+(W.NX-1)*W.cell/2,W.water,W.z0+(W.NZ-1)*W.cell/2);p.renderOrder=1;grp.add(p);W.disp.push(geo);
  ambient.push(dt=>{m.normalMap.offset.x+=dt*.004;m.normalMap.offset.y+=dt*.0025;});}
/* the piste: ruts and grit laid over the land's own colour, fading out at its edges */
function olRibTex(s){s=s||{};return tdTex('olrib'+JSON.stringify(s),()=>canvasTex(256,512,(c,w,h)=>{c.clearRect(0,0,w,h);
  for(let i=0;i<5200;i++){c.fillStyle=i%2?(s.a||'rgba(70,50,30,.32)'):(s.b||'rgba(230,210,180,.28)');c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.5,1+Math.random()*2.5);}
  (s.ruts||[.34,.43,.57,.66]).forEach((u,k)=>{c.fillStyle=s.rut||'rgba(55,38,24,.24)';for(let y=0;y<h;y+=2){const x=u*w+Math.sin(y/h*Math.PI*4+k*2.1)*3;c.fillRect(x-6,y,12,2);}});
  const img=c.getImageData(0,0,w,h),D=img.data;for(let x=0;x<w;x++){const u=x/(w-1),a=Math.min(1,Math.min(u,1-u)/.16);for(let y=0;y<h;y++)D[(y*w+x)*4+3]*=a;}c.putImageData(img,0,0);},1,1));}
function olRibbon(W,G,grp){const {pts,right,n}=G,hw=W.hw+2.5,cols=[-1,-.55,-.2,.2,.55,1],m=cols.length,P=[],U=[],I=[];let d=0;
  for(let i=0;i<=n;i++){const p=pts[i%n],r=right[i%n];if(i)d+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);cols.forEach(f=>{const x=p.x+r.x*f*hw,z=p.z+r.z*f*hw;P.push(x,olY(x,z)+.06,z);U.push((f+1)/2,d/26);});}
  for(let i=0;i<n;i++)for(let k=0;k<m-1;k++){const a=i*m+k,b=a+m;I.push(a,b,a+1,a+1,b,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:olRibTex(W.O.rib),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));mesh.receiveShadow=true;grp.add(mesh);W.disp.push(g);}
/* the route's markers either side, and a board on the outside of every tight corner */
function olMarks(W,G,grp){const M=W.O.marks||{},{pts,right,tan,n,ds}=G,P=OL_P[M.p||'flag'](M.v),L=[],step=Math.max(1,Math.round((M.every||30)/ds)),cols=M.cols||[0xff5a1a,0xf4f2ec];let k=0;
  for(let i=0;i<n;i+=step,k++)for(const sd of (M.both===false?[k%2?1:-1]:[-1,1])){const off=sd*(W.hw+(M.off||1.4)),x=pts[i].x+right[i].x*off,z=pts[i].z+right[i].z*off,s=(M.s||1)*(.9+olHash(i,sd,3)*.2);
    L.push([x,olY(x,z),z,Math.atan2(tan[i].x,tan[i].z)+(sd<0?Math.PI:0),s,s,s,olLin(cols[(k+(sd>0?1:0))%cols.length])]);}
  W.disp.push(fxI(grp,P.geo,olIC(P.mat,true),L,false));
  const C=olChevron(),B=[],Q=[],ang=i=>Math.atan2(tan[(i+n)%n].x,tan[(i+n)%n].z);let last=-1e9;
  for(let i=0;i<n;i++){const turn=(a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;})(ang(i+8)-ang(i-8)),k1=Math.abs(turn)/(16*ds);if(k1<1/85||i-last<70/ds)continue;
    let pk=i;for(let j=i;j<i+30&&j<n;j++){const t2=Math.abs((a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;})(ang(j+8)-ang(j-8)));if(t2>Math.abs(turn))pk=j;}
    last=pk;const t1=tan[(pk-8+n)%n],t2=tan[(pk+8)%n],cr=t1.x*t2.z-t1.z*t2.x,sd=cr<0?-1:1,j=(pk-4+n)%n,off=sd*(W.hw+5),x=pts[j].x+right[j].x*off,z=pts[j].z+right[j].z*off,y=olY(x,z),ry=Math.atan2(tan[j].x,tan[j].z)+Math.PI;
    B.push([x,y,z,ry,cr<0?-1:1,1,1]);Q.push([x,y,z,ry]);}
  W.disp.push(fxI(grp,C.board,C.bmat,B,false),fxI(grp,C.geo,olMat('flat'),Q,false));}
function olGates(W,G,grp){const {pts,tan}=G,col=W.O.gateCol||0xff6a13;
  W.arches=W.gates.map((gi,k)=>{const a=olArch(W.hw+3,k?col:0xf4f2ec,k?'CHECKPOINT '+k:'START · FINISH',!k),p=pts[gi];a.position.set(p.x,p.y-.3,p.z);a.rotation.y=Math.atan2(tan[gi].x,tan[gi].z);grp.add(a);return a;});
  const bm=new THREE.MeshBasicMaterial({color:W.O.beam||0xffd860,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});W.beacon=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,120,14,1,true),bm);grp.add(W.beacon);
  let t=0;ambient.push(dt=>{t+=dt;bm.opacity=.1+.06*Math.sin(t*3);});
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(W.hw*2,1.6),new THREE.MeshStandardMaterial({map:detailTex('checker'),roughness:.6,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  sl.rotation.x=-Math.PI/2;sl.rotation.z=-Math.atan2(tan[0].x,tan[0].z);sl.position.set(pts[0].x,pts[0].y+.08,pts[0].z);grp.add(sl);}
/* everything scattered over the land: S.n of prop S.p, kept S.clear off the route, where S.where says;
   solid ones always in full (they decide which shortcuts are safe), the rest thinned on lower settings */
function olScatter(W,grp,list,R){const X=(W.NX-1)*W.cell,Z=(W.NZ-1)*W.cell;
  list.forEach(S=>{const P=OL_P[S.p](S.v),solid=P.r>0&&!S.soft,n=Math.round(S.n*(solid?1:tdDensity())),out=[],cl=(S.clear!=null?S.clear:3)+W.hw;let tries=0;
    while(out.length<n&&tries<n*40){tries++;let x,z;if(S.near){const c=S.near[(R()*S.near.length)|0],a=R()*6.283,r=Math.sqrt(R())*c[2];x=c[0]+Math.cos(a)*r;z=c[1]+Math.sin(a)*r;}else{x=W.x0+R()*X;z=W.z0+R()*Z;}
      const sc=S.s[0]+R()*(S.s[1]-S.s[0]);if(olDist(x,z)<cl+P.r*sc)continue;const y=olY(x,z),k=olKind(x,z);if(S.where&&!S.where(x,z,y,k))continue;if(W.water!=null&&!S.wet&&y<W.water+.2)continue;
      out.push([x,y-(S.sink||0)*sc,z,R()*6.283,sc*(S.sx||1),sc*(S.sy||1),sc*(S.sx||1),S.c?olLin(S.c(R,x,z)):null]);if(solid)olCol({t:0,x,z,r:P.r*sc,y0:y-1,y1:y+P.h*sc});}
    W.disp.push(fxI(grp,P.geo,olIC(P.mat,!!S.c),out,!!S.shadow));});}
/* r128 keeps the program a material was first compiled with, so instances with their own colours need a material of their own */
const olIC=(m,ic)=>ic?(m._ic||(m._ic=m.clone())):m;
/* fxI takes its colours as they come, so the hex values here (picked as sRGB, like the land's) are made linear first */
const olLin=h=>new THREE.Color(h).convertSRGBToLinear();
const OL_HAZE=new THREE.Color(0xf2ece2);   // what dust thrown into the air is lightened toward
function olBulls(def,W){const have=career.tokens[def.id]||0,list=[],face=new THREE.MeshStandardMaterial({map:bullTex(),metalness:.8,roughness:.25,emissive:0xffc040,emissiveIntensity:.35}),
  rim=new THREE.MeshStandardMaterial({color:0xd8a020,metalness:1,roughness:.2,emissive:0x5a3a00}),glow=new THREE.MeshBasicMaterial({color:0xffc84a,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false});
  (def.open.bulls||[]).slice(0,5).forEach(([x,z],k)=>{if(have&(1<<k)){list.push(null);return;}const g=new THREE.Group(),coin=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.16,28),[rim,face,face]);coin.rotation.x=Math.PI/2;
    g.add(coin,new THREE.Mesh(new THREE.SphereGeometry(1.25,12,8),glow));g.position.set(x,olY(x,z)+1.4,z);world.add(g);list.push(g);});
  ambient.push(dt=>list.forEach(g=>{if(g&&g.visible)g.rotation.y+=dt*2.4;}));return list;}
/* what the wheels throw up: dust, sand, snow, spray */
function olDust(W){const N=260,pos=new Float32Array(N*3),cl=new Float32Array(N*3),al=new Float32Array(N),sz=new Float32Array(N),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('cl',new THREE.BufferAttribute(cl,3));g.setAttribute('al',new THREE.BufferAttribute(al,1));g.setAttribute('sz',new THREE.BufferAttribute(sz,1));
  const m=new THREE.ShaderMaterial({uniforms:{k:{value:500}},transparent:true,depthWrite:false,
    vertexShader:'attribute vec3 cl;attribute float al;attribute float sz;varying vec3 vc;varying float va;uniform float k;void main(){vc=cl;va=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*k/max(1.,-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vc;varying float va;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.)discard;gl_FragColor=vec4(vc,va*(1.-d)*(1.-d));}'});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;W.grp.add(pts);W.disp.push(g);const P=[];for(let i=0;i<N;i++)P.push({life:0,age:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,c:[1,1,1]});let emit=0,next=0;const c=new THREE.Color();
  W.dust={tick(dt,v){m.uniforms.k.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));const sp=Math.hypot(v.vx,v.vz),k=v.olK,loose=v.air?0:k===-1?1.4:k==null?0:OL_LOOSE[k];
    emit+=dt*Math.min(90,sp*2.6)*loose*(sp>4?1:0);const f=v.fwd,l=v.left,L=v.car.dims[0]*.42,Wd=v.car.dims[1]*.45;
    /* the points are drawn unlit straight to the screen, so the colour stays as picked (sRGB); dust in the air reads
       paler than the ground it came off, and in the ground's own colour the cloud vanished against it */
    if(emit>=1){const dc=k===-1?(W.O.spray||0xe8f2f4):(W.O.dust&&W.O.dust[k])||W.O.dustCol||0xc8a878;c.set(dc);if(k!==-1)c.lerp(OL_HAZE,.4);}
    /* thrown out sideways from each rear wheel as well as up, so the cloud shows either side of the car from the chase camera;
       the car's wake carries it along at first, or it is already behind the camera by the time it shows */
    while(emit>=1){emit--;const p=P[next];next=(next+1)%N;const sd=next%2?1:-1,o=1.5+Math.random()*3;p.x=v.x-f[0]*L+l[0]*Wd*sd;p.z=v.z-f[1]*L+l[1]*Wd*sd;p.y=(v.y||0)+.25;
      p.vx=v.vx*.72+l[0]*sd*o+(Math.random()-.5)*2;p.vz=v.vz*.72+l[1]*sd*o+(Math.random()-.5)*2;p.vy=1+Math.random()*2+(k===-1?2:0);
      p.age=0;p.life=1.4+Math.random()*1.4;p.c=[c.r,c.g,c.b];p.s0=k===-1?.8:1.6;}
    for(let i=0;i<N;i++){const p=P[i];if(p.age<p.life){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-dt*1.5;p.vz*=1-dt*1.5;p.vy=p.vy*(1-dt*2)-(k===-1?4:0)*dt;}
      const t=p.age/p.life,on=p.age<p.life;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;cl[i*3]=p.c[0];cl[i*3+1]=p.c[1];cl[i*3+2]=p.c[2];al[i]=on?.7*(1-t)*Math.min(1,p.age*25):0;sz[i]=(p.s0||1)*(1+t*4);}
    g.attributes.position.needsUpdate=g.attributes.cl.needsUpdate=g.attributes.al.needsUpdate=g.attributes.sz.needsUpdate=true;}};}
/* after the race step: the car's pitch and roll on the land, the camera kept out of the ground, the dust */
function olAfter(dt){const v=player.veh,m=player.mesh,g=game;if(!v||!m)return;
  const tp=v.air?-Math.atan2(v.vy,Math.max(4,Math.abs(v.u)))*.6:-Math.atan(v.slope||0);g.olP=g.olP==null?tp:g.olP+(tp-g.olP)*Math.min(1,dt*(v.air?3:14));m.rotation.x=g.olP;
  let roll=0;if(!v.air){const l=v.left,yl=olY(v.x+l[0]*.9,v.z+l[1]*.9),yr=olY(v.x-l[0]*.9,v.z-l[1]*.9);roll=Math.max(-.5,Math.min(.5,Math.atan((yl-yr)/1.8)));}
  g.olR=(g.olR||0)+(roll-(g.olR||0))*Math.min(1,dt*10);m.rotation.z=g.olR;
  const cp=camera.position,gy=olY(cp.x,cp.z);if(cp.y<gy+.8){cp.y=gy+.8;camera.lookAt(v.x,v.hy+.9,v.z);}
  if(g.landT&&g.t-g.landT<.25)cp.y+=(Math.random()-.5)*.12*(1-(g.t-g.landT)/.25);
  if(track.open.dust)track.open.dust.tick(dt,v);}
function olStart(){const v=player.veh,W=track.open;v.y=olY(v.x,v.z);v.hy=v.y;v.vy=0;v.air=false;v.slope=0;
  ai.forEach(r=>{if(r.f!=null){r.f*=OL_K[W.route].g*(W.O.aiK||1);r.prof=r.profC=null;}});olMark(0);}
function olMap(){const c=mapCtx,S=340,{pts,n,right}=track,W=track.open;c.clearRect(0,0,S,S);let a=1e9,b=-1e9,e=1e9,f=-1e9;pts.forEach(p=>{a=Math.min(a,p.x);b=Math.max(b,p.x);e=Math.min(e,p.z);f=Math.max(f,p.z);});
  const s=(S-40)/Math.max(b-a,f-e),ox=20+((S-40)-(b-a)*s)/2,oz=20+((S-40)-(f-e)*s)/2,X=x=>ox+(b-x)*s,Z=z=>oz+(f-z)*s;
  c.beginPath();for(let i=0;i<n;i+=4){const p=pts[i];i?c.lineTo(X(p.x),Z(p.z)):c.moveTo(X(p.x),Z(p.z));}c.closePath();c.strokeStyle='rgba(150,140,120,.5)';c.lineWidth=6;c.setLineDash([9,7]);c.stroke();c.setLineDash([]);
  const nx=game&&game.ol?game.ol.next:0;W.gates.forEach((gi,k)=>{const p=pts[gi],r=right[gi];c.beginPath();c.moveTo(X(p.x+r.x*16),Z(p.z+r.z*16));c.lineTo(X(p.x-r.x*16),Z(p.z-r.z*16));
    c.strokeStyle=k===nx?'#FFC61A':k?'rgba(238,234,224,.6)':'#EEEAE0';c.lineWidth=k===nx?7:4;c.stroke();});
  ai.forEach(r=>{c.beginPath();c.arc(X(r.mesh.position.x),Z(r.mesh.position.z),6,0,7);c.fillStyle='#9aa0aa';c.fill();});
  const v=player.veh;c.beginPath();c.arc(Math.max(6,Math.min(S-6,X(v.x))),Math.max(6,Math.min(S-6,Z(v.z))),8,0,7);c.fillStyle='#FF6A13';c.fill();}
/* ---- hooks into the circuit race ---- */
{const bt=buildTrack;buildTrack=function(def){if(def&&def.open)return olBuild(def);return bt.apply(this,arguments);};}
{const cw=clearWorld;clearWorld=function(){if(OLW){OLW.disp.forEach(x=>{try{x&&x.dispose&&x.dispose();}catch(e){}});OLW=null;}return cw.apply(this,arguments);};}
{const sr=startRace;startRace=function(){const r=sr.apply(this,arguments);if(game&&game.mode==='track'&&track&&track.open)olStart();return r;};}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);if(game&&game.mode==='track'&&track&&track.open)olAfter(dt);return r;};}
{const rc=resetCar;resetCar=function(){const r=rc.apply(this,arguments);if(game&&game.mode==='track'&&track&&track.open){const v=player.veh;v.y=olY(v.x,v.z);v.hy=v.y;v.vy=0;v.air=false;v.slope=0;if(game.ol){game.ol.oob=0;game.ol.ps.fill(NaN);}}return r;};}
{const dm=drawMap;drawMap=function(){if(track&&track.open)return olMap();return dm.apply(this,arguments);};}
{const uh=updateHUD;updateHUD=function(){const r=uh.apply(this,arguments),g=game;if(!g||g.mode!=='track'||!track||!track.open||!g.ol)return r;const v=player.veh,S=g.ol,W=track.open,K=W.gates.length;
  const st=$('#status');if(!v.wrecked){const t=S.oob>0?`Out of bounds · back on the route in ${Math.ceil(5-S.oob)}`:S.miss>=0?`Missed checkpoint ${S.miss} · go back through it`:v.air?'Airborne':v.olK===-1?'In the water':v.scrape?'Contact':
    v.olK!=null&&v.olK!==W.route&&v.mph>6?OL_K[v.olK].n:'';st.textContent=t;st.classList.toggle('on',!!t);}
  const p=track.pts[W.gates[S.next]];$('#side').insertAdjacentHTML('afterbegin',`<div class="row"><span class="label">${S.next?`Checkpoint ${S.next}/${K-1}`:g.crossed?'Finish':'Start'}</span><b class="acc">${Math.round(Math.hypot(p.x-v.x,p.z-v.z))} m</b></div>`);return r;};}
{const mt=medalTimes;medalTimes=function(def){if(!def||!def.open||MEDAL_T[def.id])return mt.apply(this,arguments);const saved=track;
  if(!(track&&track.def===def)){const G=trackGeom(def);track={pts:G.pts,tan:G.tan,right:G.right,kappa:G.kappa,n:G.n,len:G.len,ds:G.ds,grade:G.grade,def};}
  const ref=CARS.find(c=>c.id==='chiron')||CARS[0],mesh=new THREE.Object3D();mesh.userData.wheels=[];const r=new AIRacerLegacy(ref,mesh,0,OL_K[def.open.route||0].g*(def.open.medalK||1));r.s=0;r.idx=0;r.lap=0;r.v=0;
  const dt=1/30;let t=0,first=null,lap=0;for(let k=0;k<60000;k++){const b=r.lap;r.step(dt,true,null,0);t+=dt;if(r.lap!==b){if(first==null)first=t;else{lap=t-first;break;}}}
  track=saved;if(!lap)lap=180;const out={};MEDALS.forEach(([m,f])=>out[m]=lap*f);return MEDAL_T[def.id]=out;};}
/* Prize money by distance: open country pays more a kilometre than any circuit (the best of those, Neon District,
   pays about $9,600 a km for the win); 4th place gets three fifths of 1st. Medals, contracts and the lap bonuses
   follow from the purse. */
const OL_PAY_KM=12000;
{const pf=prizeFor;prizeFor=function(t){if(!(t&&t.open))return pf.apply(this,arguments);
  const km=(t.km||trackGeom(t).len/1000)*(t.laps||2),hi=Math.round(km*OL_PAY_KM/1000)*1000;return [Math.round(hi*.6/1000)*1000,hi];};}
{const rt=renderTracks;renderTracks=function(){const r=rt.apply(this,arguments);if(state.mode==='track')document.querySelectorAll('#tracks .trk').forEach(b=>{const t=TRACKS.find(x=>x.id===b.dataset.t),s=b.querySelector('small');
  if(t&&t.open&&s&&!s.dataset.ol){s.dataset.ol=1;s.textContent='Open country · '+s.textContent;}});return r;};}
