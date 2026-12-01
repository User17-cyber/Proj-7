/* test helpers: preview a template's interior design, render top-down, audit overlaps */
window.__img=u=>{document.getElementById('__im')?.remove();const im=document.createElement('img');im.id='__im';im.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99;object-fit:contain;background:#000';document.body.appendChild(im);im.src=u;};
window.__show=async(g,d)=>{if(garagePreview!==g)pickGarage(g);await new Promise(r=>setTimeout(r,2500));intPreview=d?{g,d}:null;showcase();await new Promise(r=>setTimeout(r,2500));};
window.__top=(cx,cz,half,y)=>{const a=innerWidth/innerHeight,c=new THREE.OrthographicCamera(-half*a,half*a,half,-half,.1,400);c.position.set(cx,y||60,cz);c.up.set(0,0,-1);c.lookAt(cx,0,cz);
  const hid=[];if(y){world.traverse(o=>{if(o.isMesh&&o.visible){o.geometry.computeBoundingBox&&!o.geometry.boundingBox&&o.geometry.computeBoundingBox();const b=new THREE.Box3().setFromObject(o);if(b.min.y>y-2){o.visible=false;hid.push(o);}}});}
  renderer.render(scene,c);const u=renderer.domElement.toDataURL('image/jpeg',.85);hid.forEach(o=>o.visible=true);__img(u);};
window.__labels=()=>{document.querySelectorAll('.__lb').forEach(e=>e.remove());};
window.__audit=()=>{const objs=decorObjs.filter(Boolean),R=decor.rooms[currentRoomId]||intRoom(garagePreview)||{},items=(intRoom(garagePreview)||R).items||[];const S=roomSurfaces(garagePreview||currentRoomId),out=[];
  const bx=objs.map((o,i)=>{const d=DECOR_BY[o.userData.decor]||{};const b=new THREE.Box3().setFromObject(o);return {k:o.userData.decor,b,flat:(b.max.y-b.min.y)<.12||/^rug/.test(o.userData.decor),wall:!!d.wall,ceil:!!d.ceil,p:o.position};});
  for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const A=bx[i],B=bx[j];if(A.flat||B.flat||A.ceil||B.ceil)continue;const I=A.b.clone().intersect(B.b);if(I.isEmpty())continue;const s=new THREE.Vector3();I.getSize(s);if(s.x>.12&&s.z>.12&&s.y>.1)out.push(`${A.k}@${A.p.x.toFixed(1)},${A.p.z.toFixed(1)} x ${B.k}@${B.p.x.toFixed(1)},${B.p.z.toFixed(1)} ${s.x.toFixed(2)}x${s.z.toFixed(2)}`);}
  const wb=S.walls.map(w=>new THREE.Box3().setFromObject(w)).filter(b=>Math.min(b.max.x-b.min.x,b.max.z-b.min.z)<1.2);bx.forEach(A=>{if(A.flat||A.wall||A.ceil)return;wb.forEach(W=>{const I=A.b.clone().intersect(W);if(I.isEmpty())return;const s=new THREE.Vector3();I.getSize(s);if(Math.min(s.x,s.z)>.08&&s.y>.3)out.push(`WALL ${A.k}@${A.p.x.toFixed(1)},${A.p.z.toFixed(1)}`);});});
  return {n:bx.length,issues:out};};

window.__all=async(g)=>{const out={};for(const d of intList(g)){await __show(g,d.id);out[d.id]=__audit().issues.filter(x=>!/kitchenisland.*stool/.test(x));}return out;};
