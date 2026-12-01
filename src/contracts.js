/* ---------- Contracts pay more, and big ones you sign ----------------------------------
   The daily sponsor contracts pay three times what they did. The big contracts are all on
   show at once: sign one, and from that moment you have so many days to do what it asks -
   sign in on enough days, win, place, drive. Do it and claim a car, a small property, a
   set of customizations for the car you drive, or up to $2,000,000. Miss the deadline and
   the reward is lost. One signed contract at a time. ---------- */
{const tc=todaysContracts;todaysContracts=function(){return tc().map(c=>Object.assign(c,{pay:Math.round(c.pay*3/1000)*1000}));};}
/* what each kind of reward is, worked out when it's shown and when it's claimed */
const WK_CUSTOM=['finish','rim','rimstyle','caliper','glow','stripe'];
const WK_REWARD={
  car:max=>{const c=CARS.filter(c=>c.cost&&!c.odd&&!c.forklift&&!carOwned(c)&&c.cost<=max).sort((a,b)=>b.cost-a.cost)[0];
    return c?{txt:`The ${c.name}`,give(){econ.cars[c.id]=1;saveEcon();renderCarList();toast(`The ${c.name} is yours`);}}:{txt:fmtMoney(max),give(){award(max,'contract');}};},
  home:max=>{const g=GARAGES.filter(g=>!g.tpl&&g.price&&g.price<=max&&!garageOwned(g.id)).sort((a,b)=>b.price-a.price)[0];
    return g?{txt:g.name,give(){econ.garages[g.id]=1;saveEcon();toast(`${g.name} is yours`);}}:{txt:fmtMoney(max),give(){award(max,'contract');}};},
  custom:()=>{const c=CARS[state.carIdx];return {txt:`Every finish, wheel, caliper, underglow and stripe for the ${c.name}`,give(){const mine=econ.owned[c.id]=econ.owned[c.id]||{};
    WK_CUSTOM.forEach(s=>{if(SHOP[s])SHOP[s].opts.forEach(o=>(mine[s]=mine[s]||{})[o.id]=1);});saveEcon();toast(`New customizations unlocked for the ${c.name}`);}};},
  cash:n=>({txt:fmtMoney(n),give(){award(n,'contract');}})};
const DEALS=[{id:'s3',txt:'Sign in on 3 different days',k:'days',n:3,d:4,r:['car',200000]},{id:'s5',txt:'Sign in on 5 different days',k:'days',n:5,d:7,r:['home',150000]},
  {id:'s7',txt:'Sign in every day for a week',k:'days',n:7,d:7,r:['cash',750000]},{id:'w5',txt:'Win 5 races',k:'wins',n:5,d:3,r:['custom']},
  {id:'c5',txt:'Finish 5 races without touching a wall',k:'clean',n:5,d:3,r:['custom']},{id:'d8',txt:'Win 8 drag races',k:'dragWins',n:8,d:4,r:['cash',400000]},
  {id:'k300',txt:'Drive 300 km',k:'km',n:300,d:5,r:['car',400000]},{id:'r20',txt:'Start 20 races',k:'races',n:20,d:5,r:['home',150000]},
  {id:'p10',txt:'Finish on the podium 10 times',k:'podiums',n:10,d:5,r:['cash',600000]},{id:'w50',k:'trackWins',n:50,d:14,r:['cash',2000000]}];
/* the $2M contract: 50 wins on the longest race there is, its length times its laps, worked out once */
let _lt=null;const dealTrack=()=>_lt||(_lt=TRACKS.reduce((a,T)=>{const L=trackGeom(T).len*(T.laps||1);return L>a[1]?[T,L]:a;},[null,0])[0]);
Object.defineProperty(DEALS.find(c=>c.id==='w50'),'txt',{get:()=>`Win 50 races at ${dealTrack().name}, ${dealTrack().laps} laps each`});
{const ce=careerEvent;careerEvent=function(e){const D=career.deal;if(D&&D.id==='w50'&&e.mode==='track'&&e.track===dealTrack().id&&e.pos===1){D.tw=(D.tw||0)+1;}return ce.apply(this,arguments);};}
const dealGot=c=>{const D=career.deal;return c.k==='days'?D.days.length:c.k==='trackWins'?D.tw||0:Math.floor((career.stats[c.k]||0)-(D.base[c.k]||0));};
const dealLeft=D=>{const h=Math.max(0,(D.end-Date.now())/3.6e6);return h>=48?`${Math.ceil(h/24)} days left`:`${Math.ceil(h)} h left`;};
/* the signed contract, kept up to date: today counted as a sign-in, done when it's done, lost when the time runs out */
function dealState(){const D=career.deal;if(!D)return null;const c=DEALS.find(x=>x.id===D.id);if(!c){career.deal=null;saveCareer();return null;}
  const d=dayNo();if(!D.days.includes(d)){D.days.push(d);saveCareer();}
  if(!D.done&&dealGot(c)>=c.n){D.done=1;saveCareer();toast('Contract fulfilled · claim it in Career');}
  if(!D.done&&Date.now()>D.end){career.deal=null;saveCareer();toast(`Contract lost: ${c.txt.toLowerCase()} · time ran out`);return null;}
  return D;}
function signDeal(c){if(dealState())return;const now=Date.now();career.deal={id:c.id,end:now+c.d*864e5,base:Object.assign({},career.stats),days:[dayNo()]};saveCareer();toast(`Signed: ${c.txt.toLowerCase()} in ${c.d} days`);}
dealState();
{const cl=claimable;claimable=function(){const D=dealState();return cl()+(D&&D.done?1:0);};}
{const rc=renderCareer;renderCareer=function(){rc();if(careerTab!=='today')return;const D=dealState(),body=$('#careerBody'),grid=body.querySelector('.cgrid');if(!grid)return;
  const card=c=>{const R=WK_REWARD[c.r[0]](c.r[1]),mine=D&&D.id===c.id;let act;
    if(mine)act=D.done?`<button class="btn primary sm" data-deal="claim">Claim</button>`:`<span class="muted">${dealLeft(D)}</span>`;else act=D?'<span class="muted">One at a time</span>':`<button class="btn sm" data-deal="${c.id}">Sign</button>`;
    return `<div class="ccard ${mine?'done':''}"><span class="sp" style="background:#111;color:#f5c518">${mine?'SIGNED':c.d+' DAYS'}</span><p>${c.txt}${mine?`<br><small class="muted">${Math.min(dealGot(c),c.n).toLocaleString('en-US')} / ${c.n}</small>`:''}</p><div class="crow"><em>${R.txt}</em>${act}</div></div>`;};
  const list=D?[DEALS.find(x=>x.id===D.id),...DEALS.filter(x=>x.id!==D.id)]:DEALS;
  grid.insertAdjacentHTML('afterend',`<h3 class="grp">Contracts <small>sign one · miss the deadline and the reward is lost</small></h3><div class="cgrid">`+list.map(card).join('')+'</div>');
  body.querySelectorAll('[data-deal]').forEach(b=>b.onclick=()=>{const k=b.dataset.deal;
    if(k==='claim'){const S=dealState();if(!S||!S.done)return;const c=DEALS.find(x=>x.id===S.id);career.deal=null;saveCareer();WK_REWARD[c.r[0]](c.r[1]).give();}
    else{const c=DEALS.find(x=>x.id===k);if(c)signDeal(c);}
    renderCareer();refreshCareerBadge();});};}
