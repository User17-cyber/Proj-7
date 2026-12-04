Object.keys(EST_SIG).forEach(b=>{intRegister(b,INT_PLANS[b]);const D=INT_DESIGNS[b].find(d=>d.id===EST_SIG[b]);if(D){D.price=0;D.inc=true;D.blurb='Included with the house. '+D.blurb;}});
/* the signature interior shows while you look round a house you don't own yet, and is laid out the moment you buy it */
{const ir=intRoom;intRoom=function(gid){const r=ir(gid);if(r)return r;const b=extBase(gid),sig=EST_SIG[b];if(!sig||garageOwned(gid)||decor.rooms[gid])return null;
  const D=(INT_DESIGNS[b]||[]).find(d=>d.id===sig);if(!D)return null;const o={wall:'orig',floor:'orig',ceil:'orig',light:'orig',items:D.items.map(it=>Object.assign({},it))};Object.keys(D.fin).forEach(k=>o[k]=D.fin[k]);return o;};}
{const pg=pickGarage;pickGarage=function(id){const b=extBase(id),sig=EST_SIG[b],had=!!sig&&garageOwned(id),r=pg.apply(this,arguments);
  if(sig&&!had&&garageOwned(id)){const D=(INT_DESIGNS[b]||[]).find(d=>d.id===sig),S=intState();if(D){(S.owned[id]=S.owned[id]||{})[sig]=1;S.sel[id]=sig;store.set('intdes',S);intApply(id,D,true);showcase();}}return r;};}
/* Maison Azur was rebuilt from the ground up after it first went on sale: a house bought before then has its pieces put back
   into storage and laid out again in the new rooms - in Pacific Modern if it still had the old included design - once */
{const R=decor.rooms.azur;if(R&&!R.az2&&garageOwned('azur')){const S=intState(),L=INT_DESIGNS.azur;let sid=S.sel.azur;if(!sid||sid==='palazzo'||!L.find(d=>d.id===sid))sid='pacific';
  const D=L.find(d=>d.id===sid);(S.owned.azur=S.owned.azur||{}).pacific=1;S.sel.azur=sid;store.set('intdes',S);R.items=[];
  const need={};D.items.forEach(it=>need[it.k]=(need[it.k]||0)+1);Object.keys(need).forEach(k=>{const short=need[k]-inStorage(k);if(short>0)decor.inv[k]=(decor.inv[k]||0)+short;});
  intApply('azur',D,false);decor.rooms.azur.az2=decor.rooms.azur.az3=1;saveDecor();}
 else if(R&&!R.az2){R.az2=1;}}
/* the pool hall, the gym and the guest suite came later: a Maison Azur already laid out gets their pieces, in its own design, once, the rest of its rooms left as they are */
{const R=decor.rooms.azur;if(R&&!R.az3&&garageOwned('azur')){const sid=intState().sel.azur,D=intCompose({id:'azur',tier:3,zones:AZ_REAR},INT_STYLES[sid]?sid:'pacific'),need={};
  D.items.forEach(it=>need[it.k]=(need[it.k]||0)+1);Object.keys(need).forEach(k=>{const short=need[k]-inStorage(k);if(short>0)decor.inv[k]=(decor.inv[k]||0)+short;});
  R.items.push(...D.items.map(it=>Object.assign({},it,{p:it.p.slice()})));R.az3=1;saveDecor();}
 else if(R&&!R.az3)R.az3=1;}
/* the Neon Arcade became the Aviator's Hangar: an arcade bought before then has what was in it put back into storage and the hangar laid out in Aviator, once */
{const R=decor.rooms.neonarcade;if(garageOwned('neonarcade')&&!(R&&R.hg1)){const S=intState(),D=INT_DESIGNS.neonarcade.find(d=>d.id==='aviator');(S.owned.neonarcade=S.owned.neonarcade||{}).aviator=1;S.sel.neonarcade='aviator';store.set('intdes',S);
  if(R)R.items=[];const need={};D.items.forEach(it=>need[it.k]=(need[it.k]||0)+1);Object.keys(need).forEach(k=>{const short=need[k]-inStorage(k);if(short>0)decor.inv[k]=(decor.inv[k]||0)+short;});
  intApply('neonarcade',D,false);decor.rooms.neonarcade.hg1=1;saveDecor();}
 else if(R&&!R.hg1)R.hg1=1;}
/* Mesa Vista went up to two floors: a house bought before then has its pieces put back into storage and laid out again,
   in the design it had, over both floors, once */
{const R=decor.rooms.mesa;if(R&&!R.ms2&&garageOwned('mesa')){const S=intState(),L=INT_DESIGNS.mesa;let sid=S.sel.mesa;if(!sid||!L.find(d=>d.id===sid))sid=EST_SIG.mesa;
  const D=L.find(d=>d.id===sid);(S.owned.mesa=S.owned.mesa||{})[sid]=1;S.sel.mesa=sid;store.set('intdes',S);R.items=[];
  const need={};D.items.forEach(it=>need[it.k]=(need[it.k]||0)+1);Object.keys(need).forEach(k=>{const short=need[k]-inStorage(k);if(short>0)decor.inv[k]=(decor.inv[k]||0)+short;});
  intApply('mesa',D,false);decor.rooms.mesa.ms2=1;saveDecor();}
 else if(R&&!R.ms2)R.ms2=1;}
/* every Maison Azur, Mesa Vista and hangar laid out from now on is already in the new rooms */
{const ia=intApply;intApply=function(gid){const r=ia.apply(this,arguments),b=extBase(gid),R=decor.rooms[gid];if(R&&b==='azur'){R.az2=R.az3=1;saveDecor();}if(R&&b==='neonarcade'){R.hg1=1;saveDecor();}if(R&&b==='mesa'){R.ms2=1;saveDecor();}return r;};}
