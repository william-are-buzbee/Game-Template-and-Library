// ---------- waterspouts (v11.370, CLOUDS.md §22) ----------
// The person, 22 Dec 2026: "Continue on with water spouts, I think these look awesome". The fair-weather kind: the air under the flank of a shower still growing
// already turns a little; the updraught stretches it and it spins up, a thread of low pressure from the base to the sea. The pressure in it falls enough for the
// damp air to condense, so what is seen is a cloud, from the base down as it deepens; at the foot the wind tears water off the sea. In order (Golden's
// stages): a dark spot on the water and a spiral of slicks round it, the ring of spray, the funnel whole, and, as the shower's cold air gets under it, a thin leaning
// rope that breaks. It wants light wind (a strong one shears it apart) and warm sea, and it dies at a shore.
// The sim: one at a time (SPOUTS), hung from its shower (c) at SPT.off of its radius, outside the rain. The foot lags the top (`lag` m at first and last).
const SPT={calm:0.6,at:170,life:430,off:0.72,r:[13,24],lag:[40,330],spot:45,spray:[35,80],fun:[25,110],die:95,shore:25,far:16000,deep:-4,sea:16,hs:32};
/** @type {any[]} */
const SPOUTS=[];
// p: {f funnel 0..1 down from the base, s spray, k the spot on the sea, o rope} at t seconds of its life
function spoutStage(t,p){const L=SPT.life,d=smooth(L-SPT.die,L,t),e=smooth(L,L-25,t);p.k=smooth(0,SPT.spot,t)*e;p.s=smooth(SPT.spray[0],SPT.spray[1],t)*(1-smooth(L-60,L-10,t));p.f=smooth(SPT.fun[0],SPT.fun[1],t)*(1-0.75*smooth(L-45,L,t));p.v=smooth(SPT.fun[0],SPT.fun[0]+20,t)*e;p.o=d;return p;}
function spoutBirth(c,seed){const r=mulberry(seed*4271+59),a=r()*TAU;return {c:c,ox:Math.cos(a)*c.R*SPT.off,oz:Math.sin(a)*c.R*SPT.off,t:0,r:lerp(SPT.r[0],SPT.r[1],r()),ph:r()*TAU,x:0,z:0,lx:0,lz:0,f:0,s:0,k:0,v:0,o:0,glow:0,chk:0};}
function spoutPlace(q){const l=lerp(SPT.lag[0],SPT.lag[1],smooth(0.3*SPT.life,SPT.life,q.t));q.lx=WA0*l;q.lz=WA1*l;q.x=q.c.x+q.ox-q.lx;q.z=q.c.z+q.oz-q.lz;}
function updateSpouts(dt){const K=SKY;
  // a shower born into light wind (K.windS, the wind before its own gust: v11.321) carries one, if there is sea under it when its hour comes: about one shower in seven
  for(const c of CELLS)if(c.spout===undefined){c.sd=Math.floor(Math.abs(c.ax)+Math.abs(c.az));c.spout=K.windS<SPT.calm;}
    else if(c.spout&&c.t>=SPT.at&&c.t<SHWR.life-SHWR.fade){c.spout=false;if(!SPOUTS.length){const q=spoutBirth(c,c.sd);spoutPlace(q);if(sampleH(q.x,q.z)<SPT.deep)SPOUTS.push(q);}}
  for(let i=SPOUTS.length-1;i>=0;i--){const q=SPOUTS[i];q.t+=dt;if(q.t>SPT.life||CELLS.indexOf(q.c)<0){SPOUTS.splice(i,1);continue;}
    spoutPlace(q);q.chk-=dt;if(q.chk<=0){q.chk=1;const s=sample(q.x,q.z);if(s.h>TIDE+SPT.deep)q.t=Math.max(q.t,SPT.life-SPT.shore);q.glow=FOG_SKF[3]>0?FOG_SKF[3]*smooth(MILKY.gold[0],MILKY.gold[1],plank(q.x,q.z,s,[0,0,0,0])[0]):0;} // come ashore, its water is gone and so is it
    spoutStage(q.t,q);const dx=q.x-player.pos.x,dz=q.z-player.pos.z;K.gust=Math.max(K.gust,q.s*smooth(260,60,Math.sqrt(dx*dx+dz*dz)));}}
// What it throws (v11.385; the person, 22 Dec 2026: "The waterspout should throw things"). The wind of it at a point, added to `o` (flight.js airAt for a flyer, spoutThrow for the rest): round at SPT_W.v at the
// foot's edge, in along the sea, up in the middle, as strong as its spray. A body is pushed by the wind past it squared, over its size (its area over its mass goes as mass^−1/3), so by the numbers a
// flasher of 20 kg goes up it and out over the side, and a ridge of a tonne is only rocked. It has hold of what is in the air or within a couple of metres of the face; the water takes it back.
const SPT_W={v:26,up:30,in:14,foot:0.55,drag:0.055,cap:42,skin:1.6};
function spoutAir(x,y,z,o){for(const q of SPOUTS){if(q.s<=0)continue;const R=Math.max(8,q.r*SPT_W.foot),h=y-TIDE,l=clamp(h/600,0,1),dx=x-q.x-q.lx*l,dz=z-q.z-q.lz*l,r=Math.sqrt(dx*dx+dz*dz),k=r/R;if(k>7||h>900)continue;
  const f=q.s*(1-smooth(4,7,k)),v=SPT_W.v*f*1.41421*k/Math.sqrt(1+k*k*k*k),u=SPT_W.in*f*Math.min(k,1)*(1-smooth(20,90,h)),e=1/Math.max(r,0.5);
  o.x+=(-dz*v-dx*u)*e;o.z+=(dx*v-dz*u)*e;o.y+=SPT_W.up*f*Math.exp(-k*k*0.17)*(1-0.6*l);}return o;}
const _spw={x:0,y:0,z:0};
function spoutThrow(p,vel,kg,sub,dt){const q=SPOUTS[0];if(q.s<=0||Math.abs(p.x-q.x)+Math.abs(p.z-q.z)>260)return;const g=(1-sub)+sub*0.75*Math.exp(-Math.max(TIDE-p.y,0)/SPT_W.skin);if(g<0.02)return;
  _spw.x=_spw.y=_spw.z=0;spoutAir(p.x,Math.max(p.y,TIDE),p.z,_spw);const x=_spw.x-vel.x,y=_spw.y-vel.y,z=_spw.z-vel.z,w=Math.sqrt(x*x+y*y+z*z);if(_spw.x*_spw.x+_spw.y*_spw.y+_spw.z*_spw.z<9)return;
  const a=Math.min(SPT_W.drag*Math.cbrt(20/Math.max(kg,0.5))*w,SPT_W.cap/Math.max(w,1),0.5/dt)*g*dt;vel.x+=x*a;vel.y+=y*a;vel.z+=z*a;}
// The look: one draw after the clouds and the dome (atmosphere.js cloudOver), its box round the funnel and the marked sea, over the frame, cut by the world's depth
// (uWD): nothing at all while there is none, and only its own pixels while there is. The funnel is a bent axis with a radius by the height; each ray's nearest
// approach to it is found by three steps of line against tangent, its path through the wall in closed form (a tube is a shell: thin in the middle, dense at
// the edges, as they are in photographs); the spray is SPT_N samples; the marks on the sea are read where the ray met it. The skin is the close detail's tile wound
// round it. Lit as a cloud, hazed by its distance, behind the rain where the rain is nearer, and under the clouds from over them.
const SPT_N=16,SPT_PASS=(function(){if(!GL2)return null;
  const u={uSpA:{value:new THREE.Vector4()},uSpT:{value:new THREE.Vector4()},uSpS:{value:new THREE.Vector4()},uSpG:{value:new THREE.Vector4()},uSpLo:{value:new THREE.Vector3()},uSpHi:{value:new THREE.Vector3()}};
  const vi=SKY_FS.indexOf(VOL_GLSL),rs=RAIN_AIR_GLSL.slice(0,RAIN_AIR_GLSL.indexOf('vec3 rainAir('));
  const fs=SKY_FS.slice(0,vi+VOL_GLSL.length)+rs+'uniform vec4 uSpA,uSpT,uSpS,uSpG;varying vec3 vBx;\n'+
  // the axis at height h (0 the sea, 1 the base), from the foot; its radius
  'vec2 spAx(float h){float w=(10.0+70.0*uSpS.w)*4.0*h*max(1.0-h,0.0);return uSpT.xy*h*(0.35+0.65*h)+vec2(-uSpT.y,uSpT.x)/max(length(uSpT.xy),1.0)*w*sin(h*4.6+uSpG.y+uSpA.w*0.06)+uSpT.xy/max(length(uSpT.xy),1.0)*w*0.6*sin(h*7.1+uSpG.y*2.0-uSpA.w*0.045);}\n'+
  'float spR(float h){float tip=1.0-uSpS.x;float k=clamp((h-tip)*3.0,0.0,1.0);h=clamp(h,0.0,1.1);float h2=h*h,h4=h2*h2;return uSpT.w*(0.40+0.60*h+1.1*h4+3.4*h4*h4)*mix(1.0,0.36,uSpS.w)*sqrt(k)*uSpG.z;}\n'+
  'void main(){vec3 d=normalize(vBx);vec2 uv=gl_FragCoord.xy*uCldRes.xy;float L=wdZ(texture2D(uWD,uv).r)/max(dot(d,uFwd),1e-4);vec3 F=uSpA.xyz;float H=uSpT.z,rm=uSpT.w;'+
  'vec3 sk=uZen*0.55+uHor*0.45,litC=mix(sk*1.1+uLumC*uMoonL*0.30,uDeckC*1.15,max(uDay,uDeckL)),shdC=mix(uShdC,sk*0.7,uRain*0.5);vec4 o=vec4(0.0);float tF=1e9;'+
  // (everything turns one way: the angle grows with the time) the marks on the sea: the dark spot, the ring round it, the spiral of slicks, the foam torn round the foot
  'if(uSpS.z>0.003&&d.y<-0.002){vec3 p=d*L-F;float q=length(p.xz)/rm;if(abs(p.y)<5.0&&q<'+SPT.sea.toFixed(1)+'){tF=L;float an=atan(p.z,p.x),lq=log(max(q,0.3)),W=uSpA.w;'+
    'float sp=0.5+0.5*sin(2.0*an+5.2*lq-W*0.55),nz=textureLod(uCldDet,vec3(p.x+W*2.0,W*3.0,p.z)*0.011,max(log2(L*0.0006),0.0)).r,nb=textureLod(uCldDet,vec3(cos(W*0.5)*p.x+sin(W*0.5)*p.z,W*6.0,cos(W*0.5)*p.z-sin(W*0.5)*p.x)*0.027,max(log2(L*0.0012),0.0)).r;'+
    'float fd=1.0-smoothstep(9.0,'+SPT.sea.toFixed(1)+',q),dk=0.55*exp(-q*q*0.045)+0.30*fd*smoothstep(0.45,0.95,sp+0.6*(nz-0.5)),lt=0.30*exp(-(q-7.0)*(q-7.0)*0.35)+0.16*fd*smoothstep(0.75,1.0,1.0-sp+0.5*(nz-0.5));'+
    'float fm=uSpS.y*0.8*smoothstep(0.42,0.80,nz+(nb-0.5)*0.9+0.10*sin(3.0*an+7.0*lq-W*1.6)+0.20*exp(-(q-2.2)*(q-2.2)*0.35)-0.02*q)*(1.0-smoothstep(3.0,6.5,q));'+
    'dk*=uSpS.z;lt*=uSpS.z;float a=dk+(1.0-dk)*lt;vec3 c=uShdC*0.10*dk+mix(shdC,uHor,0.4)*lt*(1.0-dk);o=vec4(c,a);o=vec4(mix(shdC,litC,0.55)*0.95,1.0)*fm+o*(1.0-fm);o.rgb+=vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*uSpG.x*fm*1.6;}}\n'+
  // the funnel
  'if(uSpS.x>0.01){float t=max(dot(F.xz,d.xz),0.0)/max(dot(d.xz,d.xz),1e-3),h=0.0;vec2 c=vec2(0.0);vec3 T=vec3(0.0,1.0,0.0);float sn=1.0;'+
    'for(int i=0;i<4;i++){h=clamp((d.y*t-F.y)/H,0.0,1.1);c=spAx(h);vec2 g=(spAx(h+0.02)-c)*50.0/H;T=normalize(vec3(g.x,1.0,g.y));vec3 w=F+vec3(c.x,h*H,c.y);float b=dot(d,T);sn=max(1.0-b*b,0.02);t=max((dot(d,w)-b*dot(T,w))/sn,0.0);}'+
    'h=(d.y*t-F.y)/H;c=spAx(clamp(h,0.0,1.1));vec3 x=d*t-F-vec3(c.x,h*H,c.y);x-=T*dot(x,T);float ro=length(x),r=spR(h);sn=sqrt(sn);'+
    'if(h>-0.02&&h<1.1&&r>0.05&&ro<r*1.3){float en=sqrt(max(r*r-ro*ro,0.0))/sn;vec3 pe=x-d*en+T*dot(d*en,T);float an=atan(pe.z,pe.x),W=uSpA.w,ld=max(log2(t*0.0011*32.0/(6.28*r)),0.0);'+
      'float v=h*H,sw=an/6.28318+v*0.006-W*0.30;float n1=textureLod(uCldDet,vec3(sw,v*0.0045-W*0.05,0.3),ld).r-0.5,n2=textureLod(uCldDet,vec3(sw*2.0+0.3,v*0.017-W*0.11,0.7),ld).r-0.5;'+
      'float R=r*(1.0+0.35*n1+0.15*n2),ri=R*0.66,co=sqrt(max(R*R-ro*ro,0.0))/sn,ci=sqrt(max(ri*ri-ro*ro,0.0))/sn;'+
      'float path=max(min(t+co,L)-max(t-co,0.0),0.0)-0.82*max(min(t+ci,L)-max(t-ci,0.0),0.0);'+
      'float a=1.0-exp(-path/R*(1.7+2.6*n2+1.5*n1)*mix(0.45,1.0,smoothstep(0.0,0.35,h))*mix(1.0,0.7+1.2*n1,uSpS.w));a*=(1.0-smoothstep(0.62,1.04,h)*smoothstep(0.62,1.04,h))*smoothstep(0.0,max(0.0018*t,0.06*R),R-ro)*smoothstep(-0.02,0.01,h)*uSpG.w*smoothstep(0.0,0.10,(h-1.0+uSpS.x)+step(0.999,uSpS.x));'+
      'vec3 n=pe/max(length(pe),1e-3);float wr=0.5+0.5*dot(n,uLum),bk=pow(max(dot(d,uLum),0.0),5.0);vec3 c3=mix(shdC*mix(1.0,0.78,smoothstep(0.6,1.0,h)),litC,clamp((0.02+0.95*wr*wr)*(1.0-0.6*smoothstep(0.45,1.0,h))+0.55*n1,0.0,1.0))*mix(0.62,1.0,smoothstep(0.0,0.75,wr+0.5*n2))+litC*bk*0.35*(1.0-0.6*a);'+
      'if(t-en<tF&&a>0.0){o=vec4(c3,1.0)*a+o*(1.0-a);tF=min(tF,t);}}}\n'+
  // the spray round the foot: a ring of it thrown up and out, falling back outside
  'if(uSpS.y>0.003){float hs='+SPT.hs.toFixed(1)+'*(0.6+0.05*rm),Rb=rm*4.6,hz2=max(dot(d.xz,d.xz),1e-4),tc=dot(F.xz,d.xz)/hz2,m2=dot(F.xz,F.xz)-tc*tc*hz2;if(m2<Rb*Rb){float w=sqrt((Rb*Rb-m2)/hz2),t0=max(tc-w,0.0),t1=min(tc+w,L);'+
    'float ya=F.y/(abs(d.y)>1e-4?d.y:1e-4),yb=(F.y+4.0*hs)/(abs(d.y)>1e-4?d.y:1e-4);t0=max(t0,min(ya,yb));t1=min(t1,max(ya,yb));if(t1>t0){float dt=(t1-t0)/'+SPT_N.toFixed(1)+',tau=0.0,wl=0.0,W=uSpA.w,ld=max(log2(tc*0.0011*32.0/90.0),0.0);'+
    'for(int i=0;i<'+SPT_N+';i++){vec3 p=d*(t0+(float(i)+0.5)*dt)-F;float y=max(p.y,0.0),q=length(p.xz)/rm,an=atan(p.z,p.x),e=(q-1.5-0.75*y/hs)/(0.62+0.50*y/hs);'+
      'float n=textureLod(uCldDet,vec3(an*0.31831-W*0.22,y*0.011-W*0.10,q*0.16),ld).r-0.5;float k=exp(-e*e-y/hs*1.15)*max(1.0+5.5*n,0.0)*(1.0-smoothstep(3.0,4.5,q));tau+=k;wl+=k*(p.x*uLum.x+p.z*uLum.z)/(max(q,0.2)*rm);}'+
    'float a=(1.0-exp(-tau*dt*0.085))*uSpS.y;if(a>0.002){float l=wl/max(tau,1e-3);vec3 c3=mix(shdC,litC,clamp(0.42+0.34*l,0.0,1.0))+litC*0.4*pow(max(dot(d,uLum),0.0),5.0)*(1.0-a);o=vec4(c3+vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*uSpG.x*1.9,1.0)*a+o*(1.0-a);tF=min(tF,tc);}}}}\n'+
  'if(o.a<0.003)discard;float tt=min(tF,L);'+
  // the air between: the rain's curtain, the distance and the haze as the dome's curtain has them; the clouds over it when the eye is over their base
  'float rn=max(rainShaft0(uCam,d,tt),rainShaft1(uCam,d,tt));o*=1.0-rn;vec3 cc=mix(o.rgb/o.a,uHor,0.7*(1.0-exp(-tt/11000.0)));float mh=1.0-exp(-mistRay(uCamH,uCamH+d.y*tt,tt));cc=mix(cc,uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(d,uLum),0.0),6.0)),mh);'+
  'o.a*=1.0-texture2D(uCldRT,uv).a*smoothstep(-30.0,30.0,uCam.y-uCldB.w);'+
  'cc=toneC(eyeC(cc,uEye),uSkD.w);vec2 vq=(gl_FragCoord.xy*uVig.xy-0.5)*1.41421;float vs=clamp(length(vq)*2.0-1.0,0.0,1.0);gl_FragColor=vec4(min(cc,vec3(1.0))*(1.0-uVig.z*vs*vs)*o.a,o.a);}';
  const m=new THREE.ShaderMaterial({uniforms:Object.assign({},skyU,WD_U,u,{uRainC:{value:FOG_RAINC}}),
    vertexShader:'uniform vec3 uSpLo,uSpHi;varying vec3 vBx;varying vec3 vDir;void main(){vec3 p=mix(uSpLo,uSpHi,position+0.5);vBx=p;vDir=p;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.0);gl_Position.z=0.0;}', // about the eye, in metres; no near or far plane (z 0)
    fragmentShader:fs,side:THREE.BackSide,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,fog:false});
  const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),m),sc=new THREE.Scene();o.frustumCulled=false;sc.add(o);return {scene:sc,mesh:o,u:u};})();
function spoutDraw(){const P=SPT_PASS,q=SPOUTS[0];if(!P||!q||q.k<=0)return;const c=camera.position,U=P.u,x=q.x-c.x,z=q.z-c.z,y=TIDE-c.y,H=cldBaseAt(q.x+q.lx,q.z+q.lz)-TIDE+15,R=q.r*SPT.sea,m=q.r*5+80,D=Math.sqrt(x*x+z*z);if(D>SPT.far)return;
  U.uSpA.value.set(x,y,z,q.t);U.uSpT.value.set(q.lx,q.lz,H,q.r);U.uSpS.value.set(q.f,q.s,q.k,q.o);U.uSpG.value.set(q.glow,q.ph,1,q.v*smooth(SPT.far,0.7*SPT.far,D));
  U.uSpLo.value.set(x+Math.min(-R,q.lx-m),y-4,z+Math.min(-R,q.lz-m));U.uSpHi.value.set(x+Math.max(R,q.lx+m),y+H*1.1,z+Math.max(R,q.lz+m));renderer.render(P.scene,camera);}
