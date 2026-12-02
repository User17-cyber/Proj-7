/* =====================================================================
   CAR SURFACES (v185). Every model's normals are rebuilt so the paint
   reads as one smooth panel instead of shrink-wrap over a lumpy shell:
   - a thinned body gets normals weighted by each triangle's corner angle,
     not its area, so the long slivers a simplifier leaves behind no longer
     drag the shading toward themselves; then three passes of smoothing that
     only average normals within 24 degrees of each other, which irons out
     the ripple the thinning left without softening creases or panel gaps;
   - a body that kept its authored normals (8-bit) has the quantisation
     ripple averaged out within 8 degrees; 16-bit normals (HD models) are
     already exact and left alone.
   HD models (models-hd/, the downloadable build) register as MODELS['hd:id']
   and replace the player's own car once they arrive; rivals and parked cars
   keep the standard models.
   ===================================================================== */
function cnTopo(g){const P=g.attributes.position.array,I=g.index.array,n=P.length/3,canon=new Int32Array(n),seen=new Map();
  for(let i=0;i<n;i++){const k=(Math.round(P[i*3]*4e3)+32768)*4294967296+(Math.round(P[i*3+1]*4e3)+32768)*65536+(Math.round(P[i*3+2]*4e3)+32768);let c=seen.get(k);if(c===undefined){c=seen.size;seen.set(k,c);}canon[i]=c;}
  const C=seen.size,cnt=new Int32Array(C+1);for(let t=0;t<I.length;t++)cnt[canon[I[t]]+1]++;for(let c=0;c<C;c++)cnt[c+1]+=cnt[c];
  const at=cnt.slice(0,C),list=new Int32Array(I.length);for(let t=0;t<I.length;t++)list[at[canon[I[t]]]++]=t;   // corners grouped by position
  return {canon,cnt,list};}
/* angle-weighted normals, averaged only across faces within 45 degrees of the vertex's own stored normal */
function cnRebuild(g,T){const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,n=P.length/3,F=new Float32Array(I.length),A=new Float32Array(I.length);
  const ang=(ax,ay,az,bx,by,bz)=>{const la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);if(!la||!lb)return 0;return Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by+az*bz)/(la*lb))));};
  for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;const l=Math.hypot(fx,fy,fz);if(!l)continue;
    if(fx*(N[a]+N[b]+N[c])+fy*(N[a+1]+N[b+1]+N[c+1])+fz*(N[a+2]+N[b+2]+N[c+2])<0){fx=-fx;fy=-fy;fz=-fz;}
    F[t]=fx/l;F[t+1]=fy/l;F[t+2]=fz/l;
    A[t]=ang(ux,uy,uz,vx,vy,vz);A[t+1]=ang(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2],P[c]-P[b],P[c+1]-P[b+1],P[c+2]-P[b+2]);A[t+2]=Math.PI-A[t]-A[t+1];}
  const out=new Float32Array(N.length),cs=Math.cos(Math.PI/4);
  for(let i=0;i<n;i++){const rx=N[i*3],ry=N[i*3+1],rz=N[i*3+2],rl=Math.hypot(rx,ry,rz)||1,c=T.canon[i];let sx=0,sy=0,sz=0;
    for(let j=T.cnt[c];j<T.cnt[c+1];j++){const k=T.list[j],t=k-k%3,w=A[k];if(!w)continue;const fx=F[t],fy=F[t+1],fz=F[t+2];if((fx*rx+fy*ry+fz*rz)/rl>=cs){sx+=fx*w;sy+=fy*w;sz+=fz*w;}}
    const l=Math.hypot(sx,sy,sz);if(l>0){out[i*3]=sx/l;out[i*3+1]=sy/l;out[i*3+2]=sz/l;}else{out[i*3]=rx/rl;out[i*3+1]=ry/rl;out[i*3+2]=rz/rl;}}
  N.set(out);}
/* Laplacian smoothing of the normal field: each normal moves toward the mean of its neighbours that lie within `deg` of it */
function cnDenoise(g,T,deg,iters,lam){const N=g.attributes.normal.array,I=g.index.array,n=N.length/3,cs=Math.cos(deg*Math.PI/180);let cur=Float32Array.from(N);
  for(let it=0;it<iters;it++){const nx=new Float32Array(cur.length);
    for(let i=0;i<n;i++){const x=cur[i*3],y=cur[i*3+1],z=cur[i*3+2],c=T.canon[i];let sx=0,sy=0,sz=0,m=0;
      for(let j=T.cnt[c];j<T.cnt[c+1];j++){const k=T.list[j],t=k-k%3;for(let q=0;q<3;q++){const v=I[t+q];if(v===i)continue;const vx=cur[v*3],vy=cur[v*3+1],vz=cur[v*3+2];if(vx*x+vy*y+vz*z>=cs){sx+=vx;sy+=vy;sz+=vz;m++;}}}
      let ox=x,oy=y,oz=z;if(m){ox+=lam*(sx/m-x);oy+=lam*(sy/m-y);oz+=lam*(sz/m-z);}const l=Math.hypot(ox,oy,oz)||1;nx[i*3]=ox/l;nx[i*3+1]=oy/l;nx[i*3+2]=oz/l;}
    cur=nx;}
  N.set(cur);g.attributes.normal.needsUpdate=true;}
const CN_SURF=new Set(['paint','glass','trim','carbon','coloured','clearglass','chrome','base','light','plate','grille','redglass','orangeglass']);
function carNormals(p){const g=p.geo;if(!g||!g.index)return;
  if(p.kn){if(!p.n16)cnDenoise(g,cnTopo(g),8,2,.5);return;}
  const T=cnTopo(g);cnRebuild(g,T);if(CN_SURF.has(p.key))cnDenoise(g,T,24,3,.6);}

/* ---- HD models: the downloadable build lists them in HD_FILES; each loads when its car is first shown ---- */
const HD_FILES=window.SGP_HD_FILES||{},HD_STATE={};
function hdModelId(car,withLights){const base=car.model,v=car.variant?'|'+car.variant:'';
  if(withLights!==false&&HD_FILES[base]){if(MODELS['hd:'+base])return 'hd:'+base+v;hdFetch(base);}
  return base+v;}
function hdFetch(id){if(HD_STATE[id])return;HD_STATE[id]='loading';
  loadScript(HD_FILES[id],180000).then(()=>{HD_STATE[id]='ready';if(MODEL_FLIP[id])MODEL_FLIP['hd:'+id]=true;
    if(window.sgpOpen&&state.screen==='garage'){const c=CARS[state.carIdx];if(c&&c.model===id)showcase();}}).catch(()=>{HD_STATE[id]='failed';});}
{const lm=loadModel;loadModel=function(id){const s=String(id),hd=s.startsWith('hd:')&&s.indexOf('|')<0,fresh=hd&&!MODEL_CACHE[s],h=lm(id);
  if(fresh&&MODELS[s]&&MODELS[s].data)MODELS[s].data='';   // the decoded geometry is all that is needed now: free the base64 text
  return h;};}

/* ---- Cinematic paint: metallic flakes under the clear coat. Each flake is a millimetre cell in the body's own
   space with its own tilt, so the base coat glitters as the light moves while the clear coat stays a mirror.
   They fade out once a flake is smaller than a pixel, so distance never turns them into noise. ---- */
const HD_FLAKE={amt:{value:.32},scale:{value:900}};
function hdFlakes(m){if(m.userData.flake||!renderer.capabilities.isWebGL2)return m;m.userData.flake=true;
  m.onBeforeCompile=sh=>{sh.uniforms.hdFlakeAmt=HD_FLAKE.amt;sh.uniforms.hdFlakeScale=HD_FLAKE.scale;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFlakeP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFlakeP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFlakeP;uniform float hdFlakeAmt,hdFlakeScale;')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 q=vFlakeP*hdFlakeScale,cell=floor(q);
       vec3 r=fract(sin(vec3(dot(cell,vec3(127.1,311.7,74.7)),dot(cell,vec3(269.5,183.3,246.1)),dot(cell,vec3(113.5,271.9,124.6))))*43758.5453)*2.0-1.0;
       float fw=length(fwidth(q));normal=normalize(normal+r*hdFlakeAmt*(1.0-smoothstep(0.4,1.4,fw)));}`);};
  m.customProgramCacheKey=()=>'hd-flake';m.needsUpdate=true;return m;}
{const mt=mats;mats=function(hex){const pm=mt(hex);if(state.gfx==='cinematic'){pm.roughness=.26;pm.clearcoatRoughness=.015;pm.envMapIntensity=1.2;hdFlakes(pm);}return pm;};}
