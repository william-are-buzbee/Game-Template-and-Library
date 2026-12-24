// pick.js — new game's founder picker (v11.311; the person, 11 Dec 2026: "the biggest barrier to entry when starting playing. Better to have a
// selection of 3d animals to click from, with there being the new 3 on screen for you to click"). The founders (creatures_defs.js FOUNDER_OF: the
// arrow, the needle, the scuttle) stand in a row at the stage, alive — the bestiary's bodies, swimming and turning in the game's own light and water —
// each with its name and a line under it; a click on one (or its words) starts a new game as it. The species seen up close (menu.js founderList) are a
// row of names under them, smaller. To v11.310 all of them were a list of words (v11.75).
// v11.389 (the person, 24 Dec 2026: "a better way to select a character at start that doesn't involve loading in a pretty looking shallows area … they are all
// renderings of the world and I think we could be smarter about how much we throw that around"; of the row in open water, "that's a great idea for the
// character select"): no world is drawn or waited for. The row hangs in dark open water, a backdrop and the bodies alone (PICK.layer: the camera sees only that
// layer, so the lights, the programs and the shadow map are the game's own), and opens as soon as the bodies are built. Behind it the new game's world is made:
// its ledger, its clock at the start, and the two places a founder can begin — shallows, and a strand for what walks — the one under the mouse first, the other
// when that stands. The sim waits. A click then finds the ground there (save.js startNew), and most of the black is gone.
// to v11.388 the row stood at the stage, in the world, where the fewest plants were, and moved as the cells came in.
const pick={on:false,shot:null,h:0,B:[],hover:-1,over:false,cx:0,cy:0,cz:0,ux:0,uz:1,W:2,dist:8,t:0,at:'water',want:'water',dwell:0,P:{water:null,land:null},ok:{water:false,land:false}};
// gap m between bodies; sway rad each body swings about its profile, at swayF Hz; face rad turned from the profile toward the camera (hface the hovered one's);
// margin the row's width over the view's; lift, drop the camera's rise and the aim's drop over the distance (the row above the middle, the words under it);
// narrow px of the window a founder needs for its words, under which they stand in two rows, `rows` of the view's height apart; depth m under the water the row hangs (the light's: near the surface, the sun's net on the backs); ms of a frame the world behind may take; dwell s the mouse
// rests on one before its place is the one built; hemi the fill's level and its two colours; top, mid, low the backdrop's colours; snow the drifting motes' share
const PICK={gap:0.9,sway:0.25,swayF:0.07,face:0.3,hface:1.0,margin:1.18,lift:0.1,drop:0.09,depth:12,layer:3,ms:10,dwell:0.25,words:0.13,narrow:190,rows:0.36,hemi:1.2,sky:[0.42,0.64,0.74],ground:[0.16,0.27,0.34],top:[0.035,0.115,0.165],mid:[0.010,0.038,0.062],low:[0.002,0.007,0.013]};
function pickFounder(r){return FOUNDER_OF[r.clade]===r.id||!!FOUNDER_ALSO[r.id];}
function pickSplit(){const L=founderList();return {main:L.filter(pickFounder),seen:L.filter(r=>!pickFounder(r))};}
function pickLine(r){const d=DEFS[r.id];return r.niche+(d&&d.legs?' · starts on the shore':FOUNDER_ALSO[r.id]?' · starts in the air':' · starts in the shallows')+(FOUNDER_ALSO[r.id]?' · '+derive(SPECS[r.id]).wingB.toFixed(1)+' m across':d?' · '+(2*d.size).toFixed(1)+' m':'');} // a walker starts on the strand (player.js startSpot, C.legs)
function pickKind(id){const d=DEFS[id];return d&&d.legs?'land':'water';}
// the open water the row hangs in: the deep nearest the stage, found once
let PICK_SEA=null;
function pickSea(){if(PICK_SEA)return PICK_SEA;for(let r=2000;r<60000;r+=1000){const n=Math.ceil(TAU*r/2000);for(let k=0;k<n;k++){const a=k*TAU/n,x=STAGE.x+Math.cos(a)*r,z=STAGE.z+Math.sin(a)*r;if(inWorld(x,z,2000)&&sampleH(x,z)<-400)return PICK_SEA=[x,z];}}return PICK_SEA=[STAGE.x,STAGE.z];}
const pickBack=(function(){const g=new THREE.PlaneGeometry(2,2),c=v=>'vec3('+v.map(x=>x.toFixed(4)).join(',')+')',m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:{value:0},uA:{value:1.6}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:'varying vec2 vP;uniform float uT;uniform float uA;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float y=vP.y*0.5+0.5,x=vP.x*uA;'+
    'vec3 c=mix('+c(PICK.low)+','+c(PICK.mid)+',smoothstep(0.0,0.55,y));c=mix(c,'+c(PICK.top)+',pow(y,2.2));'+
    'float d=length(vec2(x*0.8-0.1,vP.y-1.5));float a=(x-0.15)/(2.3-vP.y);float s=0.5+0.5*sin(a*17.0+uT*0.11)*sin(a*29.0-uT*0.07+1.7);c+='+c(PICK.top)+'*exp(-d*d*0.55)*(0.55+0.75*s*smoothstep(-0.5,1.0,vP.y));'+ // the light from over the row, and its slow beams
    'gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-0.5)/255.0,1.0);}'}),q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=-1000;q.layers.set(PICK.layer);q.visible=false;scene.add(q);return q;})();
for(const l of [hemi,sun,plight].concat(lightPool))l.layers.enable(PICK.layer);
function pickEnter(){
  if(pick.on)pickClear();else{pick.h=clockH;if(menu.worldOf!==null){menu.contOf=menu.worldOf;menu.worldOf=null;menu.worldRec=null;}} // the world under the title goes, the new game's comes: back is through the fade, and so is continue
  pick.on=true;menuEl.classList.add('picking');pick.shot=menu.shot;pick.hover=-1;pick.over=false;pick.t=0;pick.dwell=0;
  worldNew();{const st=HASH_FLAGS.indexOf('stage')>=0;pick.P.water=st?V3(STAGE.x,dispY,STAGE.z):startSpot(null);pick.P.land=st?pick.P.water:startSpot({legs:true});} /* #stage: startNew's */ pick.ok.water=pick.ok.land=false;pickGo(pick.want='water');
  plankton.layers.enable(PICK.layer);const S=pickSplit(),B=pick.B;
  for(const r of S.main){const d=DEFS[r.id];let b;try{b=d.build();}catch(e){console.warn('pick: '+r.id+': '+e.message);continue;}
    b.owner={b:b,pos:b.g.position,grab:null,reach:0,shapesW:null};castOn(b.g);b.g.traverse(q=>{q.layers.set(PICK.layer);});scene.add(b.g);
    B.push({r:r,b:b,d:d,R:Math.max(0.5,zooRadius(b.g)),ph:B.length*2.1,off:0,row:0,x:0,y:0,z:0,f:0,fly:FOUNDER_ALSO[r.id]?wingQ({k:0.35,amp:0.2,on:true}):undefined});}
  pickFit();pickLayout();
  mfoundersEl.innerHTML='<div id="pkrow">'+B.map((o,i)=>'<div class="pk" id="pk'+i+'" data-id="'+escH(o.r.id)+'"><b>'+escH(o.r.name||o.r.id)+'</b><span>'+escH(pickLine(o.r))+'</span></div>').join('')+'</div>'+
    (S.seen.length?'<div id="pkseen"><span class="mdim">also seen</span>'+S.seen.map(r=>'<i data-id="'+escH(r.id)+'">'+escH(r.name||r.id)+'</i>').join('')+'</div>':'');
  updatePick(0);}
// the world behind the row: the cells and the far regions stream round player.pos (chunks.js, far.js), so the place being built is where it is put
function pickGo(w){pick.at=w;const p=pick.P[w];player.pos.set(p.x,p.y,p.z);player.vel.set(0,0,0);}
function pickStream(dt){ // each frame: the place under the mouse; else the one in hand till it stands, then the other, then the water's again (three of the four start there)
  if(!cellsPending()&&!farPending())pick.ok[pick.at]=true;
  if(pick.over){if(pick.want===pick.at)pick.dwell=0;else if((pick.dwell+=dt)>PICK.dwell){pick.dwell=0;pickGo(pick.want);}return;}
  pick.dwell=0;if(pick.ok[pick.at]){const o=!pick.ok.water?'water':!pick.ok.land?'land':'water';if(o!==pick.at)pickGo(o);}}
function pickLayout(){const s=pickSea(),vx=pick.uz,vz=-pick.ux;pick.cx=s[0];pick.cz=s[1];pick.cy=TIDE-PICK.depth; // v: the screen's right (the camera looks along −u)
  for(const o of pick.B){o.x=pick.cx+vx*o.off;o.z=pick.cz+vz*o.off;o.y=pick.cy+o.row*PICK.rows*pick.dist*Math.tan((camera.fov||60)*Math.PI/360);o.b.g.position.set(o.x,o.y,o.z);}}
// horizon.js renderFrame, while the row is up: the backdrop and the bodies, nothing of the world. The light is the game's sun and its net on the backs; the fill, and the water between (none), are the row's own
function pickDraw(){const wd=wdBegin(),L=camera.layers.mask,f0=FOG_P[0],f1=FOG_PS[0],d=FOG_A[3],sp=FOG_SPEC[0],hi=hemi.intensity,pi=plight.intensity;
  _pkA.copy(hemi.color);_pkB.copy(hemi.groundColor);hemi.intensity=PICK.hemi*LI;hemi.color.setRGB(PICK.sky[0],PICK.sky[1],PICK.sky[2]);hemi.groundColor.setRGB(PICK.ground[0],PICK.ground[1],PICK.ground[2]);plight.intensity=0;FOG_P[0]=FOG_PS[0]=1e-6;FOG_A[3]=1e-6;FOG_SPEC[0]=0;
  pickBack.visible=true;pickBack.material.uniforms.uT.value=pick.t;pickBack.material.uniforms.uA.value=camera.aspect||1.6;camera.layers.set(PICK.layer);recGpu(0);MW.hide=true;renderer.render(scene,camera);MW.hide=false;recGpuEnd();
  camera.layers.mask=L;pickBack.visible=false;FOG_P[0]=f0;FOG_PS[0]=f1;FOG_A[3]=d;FOG_SPEC[0]=sp;hemi.intensity=hi;hemi.color.copy(_pkA);hemi.groundColor.copy(_pkB);plight.intensity=pi;if(wd){recGpu(0);wdEnd();recGpuEnd();}}
const _pkA=new THREE.Color(),_pkB=new THREE.Color();
function pickFit(){const a=camera.aspect||16/9,v=(camera.fov||60)*Math.PI/360,h=Math.atan(Math.tan(v)*a); // the distance that fits the row's width, and its height
  const B=pick.B,n=innerWidth/Math.max(B.length,1)<PICK.narrow?Math.ceil(B.length/2):B.length;pick.W=2;for(let i=0;i<B.length;i+=n){const L=B.slice(i,i+n);let W=-PICK.gap;for(const o of L)W+=2*o.R+PICK.gap;let x=-W/2;for(const o of L){x+=o.R;o.off=x;x+=o.R+PICK.gap;o.row=n===B.length?0:i?-1:1;}pick.W=Math.max(pick.W,W);} // one row, or two in a narrow window
  pick.dist=Math.max(4,(pick.W*PICK.margin/2)/Math.tan(h),2.4/Math.tan(v));}
function pickClear(){for(const o of pick.B){scene.remove(o.b.g);o.b.g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}pick.B.length=0;pick.hover=-1;}
function pickLeave(starting){ // back to the main page (the camera as it was), or into a game (the fade's cover: nothing to put back)
  if(!pick.on)return;pick.on=false;menuEl.classList.remove('picking');pickClear();mfoundersEl.innerHTML='';if(starting)mfoundEl.classList.remove('on');homeClock(pick.h);if(!starting&&pick.shot)menuCam(pick.shot);}
const _pkV=V3(0,0,0);
function pickScreen(o){_pkV.set(o.x,o.y,o.z).project(camera);const k=1/(pick.dist*Math.tan((camera.fov||60)*Math.PI/360));
  return {x:(_pkV.x+1)/2*innerWidth,y:(1-_pkV.y)/2*innerHeight,r:o.R*k*innerHeight/2};} // a body's centre on the screen and its reach in px
function pickPlace(){for(let i=0;i<pick.B.length;i++){const o=pick.B[i],s=pickScreen(o),el=document.getElementById('pk'+i);if(!el||!el.style)continue;
  el.style.left=s.x.toFixed(0)+'px';el.style.top=(s.y+innerHeight*PICK.words*(o.row?0.6:1)).toFixed(0)+'px';if(el.classList)el.classList.toggle('on',i===pick.hover);}}
function pickAt(px,py){let best=-1,bd=1e9;for(let i=0;i<pick.B.length;i++){const s=pickScreen(pick.B[i]),d=Math.hypot(px-s.x,py-s.y)/Math.max(s.r,20);if(d<1.15&&d<bd){bd=d;best=i;}}return best;}
function pickStart(id){const C=founderClade(id);if(!C)return;const w=pickKind(id),p=pick.on?pick.P[w].clone():null;if(p&&C.flies)p.y=FLY_H;menuGo(()=>{pickLeave(true);startNew(C,p);},'draw');} // into the place made for it behind the row
function updatePick(dt){
  if(!pick.on||mode!=='menu')return;pick.t+=dt||0;
  pickStream(dt||0);
  const vx=pick.uz,vz=-pick.ux,ux=pick.ux,uz=pick.uz;
  for(let i=0;i<pick.B.length;i++){const o=pick.B[i],b=o.b,hov=i===pick.hover,want=hov?PICK.hface:PICK.face+PICK.sway*Math.sin(TAU*PICK.swayF*pick.t+o.ph);
    o.f+=(want-o.f)*Math.min(1,(dt||0)*3);const fx=vx*Math.cos(o.f)+ux*Math.sin(o.f),fz=vz*Math.cos(o.f)+uz*Math.sin(o.f); // facing: the profile (the screen's right) turned toward the camera
    b.g.rotation.set(0,Math.atan2(fx,fz),0);if(o.fly){o.fly.k+=((hov?0:0.35)-o.fly.k)*Math.min(1,(dt||0)*4);o.fly.ph=pick.t*(hov?4:2.5);b.frame.rotation.z=-0.9;} /* v11.371: the flyer, rowing with its wings half in, open under the mouse; banked to show its pale belly: level it is a line, and its back is the water's own colour */ b.anim(pick.t+50,hov?1.1:0.35,{fly:o.fly});b.g.updateMatrix();worldShapes(b.owner);stepRigs(b.owner,null,dt);}
  const D=pick.dist,x=pick.cx+ux*D,z=pick.cz+uz*D,y=Math.min(pick.cy+D*PICK.lift,TIDE-1.0);
  camera.position.set(x,y,z);camera.lookAt(pick.cx,pick.cy-D*PICK.drop,pick.cz);camera.updateMatrixWorld();pickPlace();}
addEventListener('mousemove',e=>{if(!pick.on||mode!=='menu')return;const T=/** @type {any} */(e.target),el=T&&T.closest&&T.closest('[data-id]'),id=el&&el.dataset.id;let h=pickAt(e.clientX,e.clientY);if(id)h=pick.B.findIndex(o=>o.r.id===id);pick.over=!!id||h>=0;if(pick.over)pick.want=pickKind(id||pick.B[h].r.id);if(h!==pick.hover){pick.hover=h;if(document.body&&document.body.style)document.body.style.cursor=h>=0?'pointer':'';}});
addEventListener('click',e=>{if(!pick.on||mode!=='menu'||menu.busy)return;const t=/** @type {Element|null} */(e.target);if(t&&t.closest&&t.closest('.mi,[data-id]'))return; // the words have their own (menu.js)
  const h=pickAt(e.clientX,e.clientY);if(h>=0){if(document.body&&document.body.style)document.body.style.cursor='';pickStart(pick.B[h].r.id);}});
addEventListener('resize',()=>{if(pick.on){pickFit();pickLayout();pickPlace();}});
