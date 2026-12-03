// diorama.js — the rock diorama (v11.270): the game at a named place with an orbit camera, for judging rock in its setting. `#dio` in the
// address (`#dio=fan`, `#dio=scarp`, `#dio=edge`, `#dio=terrace` to start at one) skips the menu: the body is put at the place and hidden, held there so the
// cells and the far layer stream round it, and the camera orbits it — the real terrain, the real fog and light, the real rock. The person,
// 2 Dec 2026: changing the rocks' shape "in a vacuum is going to lead to just, it looking odd 15 different ways"; the rock goes to kits
// judged here first (ROCK.md). Not part of the game: nothing reads DIO unless the address asks for it.
// Keys: 1–4 the places, drag to turn, the wheel to come nearer, r the rock on and off (the bare ground under it), b the rock's foot blended into the ground or not (v11.274), n noon or as it was, h the help.
const DIO={on:HASH_FLAGS.some(f=>f==='dio'||f.indexOf('dio=')===0),started:false,place:0,yaw:0,pitch:0.35,dist:80,drag:null,rock:true,noon:true,helpEl:null,
  // the scarp and the fan (the person's pick, 2 Dec 2026): the collapse's axis is world.js COLL.a 3.9 rad from ours; the headwall drops from −5 to
  // −85 between 325 and 400 m out along it, the fan lies beyond at −100 to −220 (sampled 2 Dec 2026). x, z the centre the camera turns round,
  // y its height over the ground there, yaw the bearing the camera looks from (0 from +z, the south), pitch above level, dist metres
  places:[
    {id:'scarp',what:'the scarp: the collapse\'s headwall from its foot',x:-312,z:-295,y:12,yaw:-2.33,pitch:0.12,dist:75},
    {id:'fan',what:'the fan: the slide\'s field of broken blocks and hummocks',x:-406,z:-385,y:8,yaw:-2.0,pitch:0.45,dist:95},
    {id:'edge',what:'the fan\'s edge, out toward the apron',x:-581,z:-550,y:6,yaw:-2.6,pitch:0.35,dist:85},
    // v11.273: a terrace's riser (world.js terrRise), the fifth step down on ours' south flank (−94 to −105), from the tread below
    {id:'terrace',what:'a terrace\'s riser: the sand apron, the rock band, the crest',x:0,z:872,y:4,yaw:0.35,pitch:0.22,dist:45}]};
{const f=HASH_FLAGS.find(f=>f.indexOf('dio=')===0);if(f){const k=DIO.places.findIndex(p=>p.id===f.slice(4));if(k>=0)DIO.place=k;}}
const DIO_T=new THREE.Vector3();
// dioPlace(k): the camera to place k, as the place says
function dioPlace(k){const p=DIO.places[k];DIO.place=k;DIO.yaw=p.yaw;DIO.pitch=p.pitch;DIO.dist=p.dist;DIO_T.set(p.x,groundAt(p.x,p.z)+p.y,p.z);dioHelp();}
// dioStart(): once the boot is done, the body at the place and the cells round it, as menu.js choose() makes them — but in the mode 'dio', not
// play: no pointer lock (it wants a click), no save (a diorama is no game), no sound (an audio context wants a gesture), no hint
function dioStart(){DIO.started=true;const p=DIO.places[DIO.place];playerBody(CLADES[0],V3(p.x,sampleH(p.x,p.z)+p.y,p.z),0,0);cellsAround();mode='dio';menuEl.classList.add('gone');fxShow(false);
  dioPlace(DIO.place);dioRock(true);dioNoon(true);}
// dioFrame(dt) (main.js loop, after the camera's own): the body held at the place, unseen; the camera on its orbit round the centre
function dioFrame(dt){if(!DIO.on)return;if(!DIO.started){if(BOOT.done)dioStart();return;}if(mode!=='dio')return;
  const P=player;P.pos.copy(DIO_T);P.vel.set(0,0,0);if(P.g)P.g.visible=false;
  const cp=Math.cos(DIO.pitch);camera.position.set(DIO_T.x+Math.sin(DIO.yaw)*cp*DIO.dist,DIO_T.y+Math.sin(DIO.pitch)*DIO.dist,DIO_T.z+Math.cos(DIO.yaw)*cp*DIO.dist);
  const g=groundAt(camera.position.x,camera.position.z)+1.5;if(camera.position.y<g)camera.position.y=g; // never under the ground
  camera.up.set(0,1,0);camera.lookAt(DIO_T);if(DIO.noon)dioHold(0.25);}
// dioRock(on): every rock drawn or none — the boulders (MATROCKF), the structures (MATROCKB), the cliffs' ledges (MATROCK): the bare ground under them
function dioRock(on){DIO.rock=on;for(const m of [MATROCK,MATROCKF,MATROCKB])m.visible=on;dioHelp();}
// dioNoon(on): the light held at the local noon the rock is judged in (each frame the clock drifts a quarter hour past it, set back), or left to run
function dioNoon(on){DIO.noon=on;if(on)dioHold(0);dioHelp();}
function dioHold(tol){let d=((clockH+SOLAR_H0)%DAY_H+DAY_H)%DAY_H-DAY_H/2;if(Math.abs(d)<=tol)return;t=Math.max(0,t-d/CLOCK_RATE);clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);hazeSnap=true;eyeSnap=true;}
function dioHelp(){if(!DIO.on)return;if(!DIO.helpEl){const e=document.createElement('div');e.id='dio-help';e.style.cssText='position:fixed;left:18px;bottom:16px;color:#cfe;font:12px Georgia,serif;letter-spacing:0.18em;text-transform:lowercase;opacity:0.8;pointer-events:none;text-shadow:0 0 4px #000;white-space:pre';document.body.appendChild(e);DIO.helpEl=e;}
  const p=DIO.places[DIO.place];DIO.helpEl.textContent=p.what+'\n1–4 the places · drag to turn · wheel nearer · r rock '+(DIO.rock?'on':'off')+' · b blend '+(GBU.value?'on':'off')+' · n '+(DIO.noon?'noon':'the clock')+' · h hide';}
canvas.addEventListener('mousedown',e=>{if(mode!=='dio')return;DIO.drag={x:e.clientX,y:e.clientY};});
addEventListener('mouseup',()=>{DIO.drag=null;});
addEventListener('mousemove',e=>{if(mode!=='dio'||!DIO.drag)return;DIO.yaw-=(e.clientX-DIO.drag.x)*0.005;DIO.pitch=clamp(DIO.pitch+(e.clientY-DIO.drag.y)*0.004,-0.3,1.4);DIO.drag={x:e.clientX,y:e.clientY};});
canvas.addEventListener('wheel',e=>{if(mode!=='dio')return;DIO.dist=clamp(DIO.dist*Math.exp(e.deltaY*0.001),8,400);},{passive:true});
addEventListener('keydown',e=>{if(mode!=='dio')return;const k=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(k>=0&&k<DIO.places.length)dioPlace(k);
  if(e.code==='KeyR')dioRock(!DIO.rock);if(e.code==='KeyB'){GBU.value=GBU.value?0:1;dioHelp();}if(e.code==='KeyN')dioNoon(!DIO.noon);if(e.code==='KeyH'&&DIO.helpEl)DIO.helpEl.style.display=DIO.helpEl.style.display==='none'?'':'none';});
