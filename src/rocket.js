/* ---------- Rocket flight: the Roadster 2.0 (car.rocket) in free roam and on the Autostrada --------
   Hold T to fire the lift rockets and take off; let go and the thrusters hold the height; hold G to
   come down. In the air W/S thrust forward and back, A/D turn, Shift adds the main rocket. Speed in
   the air is held to the car's 250 mph. Touching down hands the car back to its tyres. ---------- */
const RK={up:9,down:8,thrust:20,boost:45,turn:1.1,ceil:300};
/* one physics substep of control, before the mode's own step; true while the rockets fly the car */
function rkControl(v,dt,air,wl){   // wl: the water level under it, or -Infinity
  if(keys.KeyT)v.fly=true;if(!v.fly)return false;
  v.vy=+v.vy||0;   // the Autostrada's car never had a vertical speed
  const up=!!keys.KeyT,down=!!keys.KeyG;
  v.vy+=(G+(up?RK.up:0)-(down?RK.down:0))*dt;if(!up&&!down)v.vy*=1-Math.min(1,dt*2.5);   // hover: the thrusters cancel gravity and settle
  v.vy=clamp(v.vy,down?-9:-4,22);if(v.alt>RK.ceil&&v.vy>0)v.vy=0;
  if(v.y<wl+.6)v.vy=Math.max(v.vy,(wl+.6-v.y)*3+G*dt);   // it skims the sea, never into it (the step after takes G*dt off)
  v.boosting=air&&(up||!!(keys.ShiftLeft||keys.ShiftRight));
  if(air){const th=(keys.KeyW||keys.ArrowUp)?1:0,br=(keys.KeyS||keys.ArrowDown)?1:0,st=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
    v.u+=(th*RK.thrust+(keys.ShiftLeft||keys.ShiftRight?RK.boost:0)-br*RK.thrust)*dt;v.u=clamp(v.u,-20,v.car.vmax);
    v.w=st*RK.turn;v.v*=1-Math.min(1,dt*3);}
  return true;}
/* free roam already flies the car through the air; the rockets only push it */
{const fp=frPhys;frPhys=function(v,dt){if(v!==player.veh||!v.car.rocket)return fp.apply(this,arguments);
  const g=frGround(v.x,v.z,v.y);v.alt=v.y-g.y;rkControl(v,dt,v.air,g.water>g.y?g.water:-Infinity);
  const r=fp.apply(this,arguments);if(v.fly&&!v.air&&v.vy<=.1&&!keys.KeyT){v.fly=false;v.boosting=false;}return r;};}
/* the Autostrada is flat: height above the road is v.hy, which rivals' and the camera already read */
{const ur=updateRace;updateRace=function(dt){const v=player.veh;
  if(!game||game.mode!=='infinite'||!v||!v.car.rocket||!(v.fly||keys.KeyT))return ur.apply(this,arguments);
  const st=v.step;v.step=function(dt){v.alt=v.hy||0;rkControl(v,dt,v.alt>.05,-Infinity);v.vy-=G*dt;v.hy=v.alt+v.vy*dt;
    if(v.hy<=0){v.hy=0;v.vy=Math.max(0,v.vy);if(!keys.KeyT){v.fly=false;v.boosting=false;}}
    v.x+=v.vx*dt;v.z+=v.vz*dt;v.yaw+=v.w*dt;v.w*=1-dt*.8;v.wheelRot+=v.u*dt/.35;v.gearStep(dt);
    const lim=WALL.infinite-v.car.dims[1]/2;if(Math.abs(v.x)>lim){v.x=Math.sign(v.x)*lim;v.setVel(0,v.vz);}   // over the motorway: the barriers' line holds sideways, so it lands on the road
    const k=1-.5*RHO*v.car.cda*Math.hypot(v.u,v.v)*dt/v.car.kg;v.u*=k;v.v*=k;};
  try{ur.apply(this,arguments);}finally{v.step=st;}
  const m=player.mesh;m.rotation.x=-Math.atan2(v.vy,Math.max(4,Math.abs(v.u)))*.6;
  if(m.userData.flames){m.userData.flames.visible=v.boosting;}};}
/* above the barriers, the barriers don't stop it */
{const wc=wallClamp;wallClamp=function(v){if(v.fly&&(v.hy||0)>1.2){v.scrape=false;return;}return wc.apply(this,arguments);};}
/* the race menu offers it only what it may enter, and says how to fly once it's out */
{const om=openRaceMenu;openRaceMenu=function(){const r=om.apply(this,arguments),no=!!CARS[state.carIdx].noRace;
  document.querySelectorAll('.mode').forEach(b=>{if(b.dataset.mode==='track'||b.dataset.mode==='drag')b.hidden=no;});
  if(no&&(state.mode==='track'||state.mode==='drag')){const b=document.querySelector('.mode[data-mode="infinite"]');if(b)b.click();}return r;};}
{const sr=startRace;startRace=function(){const r=sr.apply(this,arguments),c=CARS[state.carIdx];
  if(c.rocket&&game&&(game.mode==='free'||game.mode==='infinite')){player.veh.fly=false;toast('Rockets: hold T to lift off · G to come down · W/S thrust · A/D turn · Shift boost');}return r;};}
/* the flight panel: always on screen in a rocket car, what each key does, lit while it's held */
const RK_KEYS=[['T','Lift off · climb',()=>keys.KeyT,0],['G','Descend · land',()=>keys.KeyG,1],['W','Thrust forward',()=>keys.KeyW||keys.ArrowUp,1],
  ['S','Brake · reverse',()=>keys.KeyS||keys.ArrowDown,1],['A D','Turn',()=>keys.KeyA||keys.KeyD||keys.ArrowLeft||keys.ArrowRight,1],['Shift','Rocket boost',()=>keys.ShiftLeft||keys.ShiftRight,1]];
{const css=document.createElement('style');css.textContent=`#rkHud{position:absolute;left:16px;top:22%;min-width:200px;padding:10px 12px 8px;background:rgba(11,13,18,.78);border:1px solid var(--line);border-left:3px solid var(--accent);font-family:var(--display);color:var(--text);pointer-events:none}
#rkHud .st{font-weight:800;font-size:19px;letter-spacing:.08em;color:var(--accent)}#rkHud .alt{font-family:var(--mark);font-size:12px;color:var(--muted);margin:2px 0 6px}
#rkHud .go{font-weight:800;font-size:17px;color:#111;background:var(--warn);padding:3px 8px;margin:4px 0 6px;animation:rkPulse 1s ease-in-out infinite alternate}
#rkHud .row{display:flex;align-items:center;gap:8px;margin-top:4px;font-size:15px;font-weight:600;opacity:.6}#rkHud .row.on{opacity:1;color:var(--warn)}#rkHud .row.off{opacity:.3}
#rkHud .k{display:inline-grid;place-items:center;min-width:34px;height:24px;padding:0 5px;background:var(--surface2);border:1px solid var(--line);font-weight:800;font-size:13px;letter-spacing:.04em}
#rkHud .row.on .k{background:var(--accent);border-color:var(--accent);color:#111}#rkHud .note{font-size:12px;color:var(--muted);margin-top:6px}
@keyframes rkPulse{from{opacity:.65}to{opacity:1}}@media (prefers-reduced-motion:reduce){#rkHud .go{animation:none}}
@media (max-width:640px){#rkHud{top:16%;min-width:0;padding:7px 9px}#rkHud .row{font-size:13px}#rkHud .st{font-size:16px}}`;document.head.appendChild(css);}
let rkLast='';
function rkHud(){let el=document.getElementById('rkHud');const v=player.veh,c=v&&v.car,on=!!(c&&c.rocket&&game&&(game.mode==='free'||game.mode==='infinite'));
  if(!el){if(!on)return;el=document.createElement('div');el.id='rkHud';($('#hud')||document.body).appendChild(el);}
  el.hidden=!on;if(!on){rkLast='';return;}
  const air=!!v.fly,alt=Math.max(0,game.mode==='infinite'?(v.hy||0):(v.alt||0)),st=!air?'ON THE ROAD':keys.KeyT?'CLIMBING':keys.KeyG?'DESCENDING':v.mph>8?'FLYING':'HOVERING';
  const html=`<div class="st">ROCKETS · ${st}</div><div class="alt">ALT ${Math.round(alt)} m${air?` · ${Math.round(v.mph)} mph`:''}</div>${air?'':'<div class="go">Hold T to take off</div>'}`+
    RK_KEYS.map(([k,t,f,inAir])=>`<div class="row ${f()?'on':!air&&inAir?'off':''}"><span class="k">${k}</span>${t}</div>`).join('')+(air?'':'<div class="note">W S A D Shift steer it once airborne</div>');
  if(html!==rkLast){el.innerHTML=html;rkLast=html;}}
{const ur=updateRace;updateRace=function(){const r=ur.apply(this,arguments);rkHud();return r;};}
/* the launch: tyres and power are an ordinary hypercar's, so it corners like one; the sprint to sixty is
   the cold-gas thrusters (car.launchG, in g) pushing it along, fading out between 40 and 70 mph */
{const vs=Vehicle.prototype.step;Vehicle.prototype.step=function(dt){const r=vs.apply(this,arguments),c=this.car;
  if(c.launchG&&!this.fly&&this.throttle>0&&this.u>-.5){const f=1-THREE.MathUtils.smoothstep(this.u,18,31);
    if(f>0){this.u+=c.launchG*G*f*this.throttle*(this.surface||1)*dt;this.boosting=true;}}return r;};}
