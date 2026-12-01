/* ---- Mixed field by real pace (v167). It used to draw every car rated no higher than yours from the stock tables, so a
   tuned Civic still met Ladas. Now your car is judged as tuned (tunedCar), and the field is the cars from 15% slower to
   10% quicker than it, measured the way the race is run: on a circuit by the overall rating with handling from the
   tuned grip, on the strip by the time over that strip's distance from the same launch model the 0-60 fit uses. When
   fewer than five cars fall in that window it reaches further down for the nearest slower ones. Which part of that window a race draws on is chosen at random (see nextKind). ---- */
const PACE={et:{}};
/* Time over d metres: the 0-60 fit's 1-D launch, carried on through the gears to the line and capped at a governed top speed. */
function etFor(c,d){const k=(c.tuned?c.id+'~'+c.mu.toFixed(3)+'~'+c.kw.toFixed(0)+'~'+c.kg+'~'+c.shift:c.id)+'@'+d;if(PACE.et[k])return PACE.et[k];
  const n=c.gears,wb=c.wb,mu=c.mu;let u=0,x=0,t=0,ax=0,gear=1,shiftT=0;const dt=.004;
  while(x<d&&t<120){const ratio=c.ratios[gear-1];let rpm=c.idle+(c.redline-c.idle)*u/(c.vmax*ratio*1.02);
    if(shiftT>0)shiftT-=dt;else if(rpm>=c.redline*.985&&gear<n){gear++;shiftT=c.shift;}
    if(u<3)rpm=Math.max(rpm,c.redline*.55);rpm=Math.min(rpm,c.redline);
    const df=.5*RHO*c.cla*u*u,tr=c.kg*ax*c.h/wb,Fzr=c.kg*G*c.a/wb+df*.6+tr,Fzf=c.kg*G*c.b/wb+df*.4-tr,rk=c.type==='suv'?1:1.12;
    const cap=c.drive==='AWD'?mu*(Fzf+Fzr*rk):mu*Fzr*rk;   // as the 0-60 fit has it, so the fitted grip means the same here
    let F=shiftT>0?0:Math.min(c.power(rpm)/Math.max(u,2),cap);const res=.5*RHO*c.cda*u*u+.012*c.kg*G;
    if(c.limitV&&u>=c.limitV)F=Math.min(F,res);F-=res;ax=F/c.kg;u=Math.max(0,u+ax*dt);x+=u*dt;t+=dt;}
  return PACE.et[k]=t;}
/* Higher is quicker. Handling is scored on the tuned grip against the stock garage's best, as the specs panel does. */
function paceOf(c){return state.mode==='drag'?1/etFor(c,dragDef().d):carRating(c);}
rivalPool=function(tier){const me=tunedCar(CARS[state.carIdx]),must=mustCars(tier);
  let all=CARS.filter(x=>!x.concept&&!x.noAI&&x.id!==me.id&&!must.includes(x)).sort((a,b)=>carRating(b)-carRating(a));
  if(tier.cap){const mine=paceOf(me),r=x=>paceOf(x)/mine,byR=all.map(x=>[x,r(x)]).filter(([,v])=>v<=1.1).sort((a,b)=>b[1]-a[1]);
    let pool=byR.filter(([,v])=>v>=.85);if(pool.length<5)pool=byR.slice(0,Math.min(byR.length,5));
    if(!pool.length)pool=all.map(x=>[x,r(x)]).sort((a,b)=>a[1]-b[1]).slice(0,4);   // nothing within 10% above or below: the closest four
    PACE.last=pool;PACE.below=byR.filter(([,v])=>v<=1.01);return pool.map(([x])=>x);}
  return tier.n?all.slice(0,tier.n):all;};
/* Each mixed race is, by an even chance, one of three kinds: every rival at your pace or slower, every rival quicker
   (by up to 10%), or some of each. A one-car drag race is slower or quicker, even odds. Within 1% of your pace counts as
   your speed. A kind with no cars to draw on (nothing quicker when you're in the quickest car) is left out. */
function nextKind(k,ok){const kinds=(k<2?['slow','fast']:['slow','fast','mix']).filter(ok);return kinds.length?kinds[(Math.random()*kinds.length)|0]:null;}
{const pr=pickRivals;pickRivals=function(k){const tier=rivalTier();if(!tier.cap)return pr.apply(this,arguments);
  rivalPool(tier);const P=PACE.last||[],fast=P.filter(([,v])=>v>1.01).map(([x])=>x);let slow=P.filter(([,v])=>v<=1.01).map(([x])=>x);
  if(slow.length<k)slow=(PACE.below||[]).slice(0,k).map(([x])=>x);   // too few slower cars in the window: the next ones down, so the grid isn't one car three times
  const kind=nextKind(k,x=>x==='slow'?slow.length>0:x==='fast'?fast.length>0:slow.length>0&&fast.length>0)||(slow.length?'slow':'fast');
  const draw=(from,n)=>{const a=shuffle(from.slice()).slice(0,n);while(a.length<n&&from.length)a.push(from[(Math.random()*from.length)|0]);return a;};
  let field,key;for(let tries=0;tries<12;tries++){
    if(kind==='mix'){const nf=1+((Math.random()*(k-1))|0);field=shuffle(draw(fast,nf).concat(draw(slow,k-nf)));}
    else field=draw(kind==='fast'?fast:slow,k);
    key=field.map(c=>c.id).sort().join();if(key!==lastRivals)break;}
  lastRivals=key;PACE.kind=kind;return field;};}
RIVALS.mixed.blurb='Cars around your pace, tuning included: up to 15% slower and 10% quicker';
/* v180: a wager covers one race only. Starting a race clears the choice, so the next race starts at No bet. */
{const pw=placeWager;placeWager=function(){const r=pw.apply(this,arguments);state.wager=0;store.set('wager',0);renderWager();return r;};}
state.wager=0;if(store.get('wager',0))store.set('wager',0);
/* v181: a car that can't race (the Roadster) says so before you pay for it, on the confirm step and when you can't afford it yet */
{const bc=buyCar;buyCar=function(c){const r=bc.apply(this,arguments);
  if(c&&c.noRace&&!carOwned(c)){const el=$('#bestLine');if(el)el.innerHTML+=`<br><span style="color:var(--warn)">⚠ The ${c.name} can't enter circuit or drag races. It's for free roam and the Autostrada only.</span>`;}
  return r;};}
