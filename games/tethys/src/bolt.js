// ---------- lightning (v11.384, CLOUDS.md §26) ----------
// The person, 23 Dec 2026: "Go right ahead with the storms, whirlpools and waves." A cloud deep enough to hold ice and falling hail apart charges itself, its top one way and its middle the
// other. Here that is a gale's squalls (K.storm) and about one shower in three of the still season, whose towers stand over warm air no wind shears (c.el). Most strokes stay in
// the cloud and only light it; BOLT.ground of them come down to the sea. A flash is one to three strokes down the same channel, a sixth of a second or more apart, over a current that goes on between them.
// What it lights: the whole sky and all under it (K.flash, read by updateSky: one swell a flash, never the flicker); the cloud round the stroke, by its own lumps
// (the glow pass, over the marched clouds and not in them: their history would hold it for frames); and the channel, a ribbon. Thunder follows at the speed of sound.
// The flicker is held to three a second and flashes to one in `apart` s, for eyes a strobe can harm.
const BOLT={gale:12,cell:18,still:-0.15,share:0.35,ground:0.42,near:900,reach:13000,far:24000,apart:1.4,gap:[0.17,0.30],tau:0.075,on:0.30,life:1.1,sky:0.45,swell:0.24,half:3200,up:450,glow:[650,1700],snd:343,hear:16000,seg:64,br:7,brs:14,w:0.45};
/** @type {any[]} */
const BOLTS=[],RUMBLE=[]; // the flashes alight; the thunder on its way: {at (t), D (m), k}
const boltR=mulberry(40961);let boltT=0; // the time since the last
// a flash over (x, z): its strokes' times and strengths, its foot (straight down but for a drift) when it comes down
function boltBirth(x,z,ground){const r=boltR,b=cldBaseAt(x,z),q={x:x,y:b+BOLT.up*(0.6+0.8*r()),z:z,b:b,ground:ground,fx:x+(r()-0.5)*700,fz:z+(r()-0.5)*700,fy:TIDE,t:0,st:[[0,1]],k:0,sd:Math.floor(r()*1e6),D:0,on:false};
  const n=1+Math.floor(r()*3);let at=0;for(let i=1;i<n;i++){at+=lerp(BOLT.gap[0],BOLT.gap[1],r());q.st.push([at,0.55+0.4*r()]);}
  q.fy=Math.max(TIDE,sampleH(q.fx,q.fz));q.D=Math.hypot(x-player.pos.x,z-player.pos.z);return q;}
function boltE(q){let e=0;const T=q.st[q.st.length-1][0];for(const s of q.st)if(q.t>=s[0])e=Math.max(e,s[1]*Math.exp(-(q.t-s[0])/BOLT.tau));return Math.max(e,q.t<T+0.08?BOLT.on:BOLT.on*Math.exp(-(q.t-T-0.08)/0.12));} // the strokes over the current that goes on
function boltStrike(x,z,ground){const q=boltBirth(x,z,ground);BOLTS.push(q);boltT=0;const near=ground?Math.hypot(q.fx-player.pos.x,q.fz-player.pos.z):Math.hypot(q.D,q.b-player.pos.y);if(near<BOLT.hear)RUMBLE.push({at:t+near/BOLT.snd,D:near,k:ground?1:0.6});return q;}
function updateBolts(dt){const K=SKY,r=boltR;boltT+=dt;let gale=K.storm*K.storm/BOLT.gale,sum=gale;
  for(const c of CELLS){if(c.el===undefined)c.el=seasonAt(clockH)<BOLT.still&&mulberry(Math.floor(Math.abs(c.ax)+Math.abs(c.az))*31+7)()<BOLT.share;if(c.el)sum+=c.s*c.s/BOLT.cell;}
  if(sum>0&&boltT>BOLT.apart&&r()<sum*dt){let u=r()*sum,x=0,z=0;if(u<gale){const a=r()*TAU,d=BOLT.near*Math.pow(BOLT.reach/BOLT.near,r());x=player.pos.x+Math.cos(a)*d;z=player.pos.z+Math.sin(a)*d;}
    else{u-=gale;for(const c of CELLS)if(c.el){const w=c.s*c.s/BOLT.cell;x=c.x;z=c.z;if(u<w){break;}u-=w;}const a=r()*TAU,d=1800*Math.sqrt(r());x+=Math.cos(a)*d;z+=Math.sin(a)*d;}
    if(Math.hypot(x-player.pos.x,z-player.pos.z)<BOLT.far)boltStrike(x,z,r()<BOLT.ground);}
  K.flash*=Math.exp(-dt/BOLT.swell);if(K.flash<0.002)K.flash=0;
  for(let i=BOLTS.length-1;i>=0;i--){const q=BOLTS[i];q.k=boltE(q);if(q.t<0.06){const d=q.D/BOLT.half;K.flash=Math.max(K.flash,1/(1+d*d));}q.t+=dt;if(q.t>BOLT.life)BOLTS.splice(i,1);}
  for(let i=RUMBLE.length-1;i>=0;i--){const m=RUMBLE[i];if(t>=m.at){if(t-m.at<1)thunder(m.D,m.k,player.sub>0.5?0.22:1);RUMBLE.splice(i,1);}}}
// the channel: from the cloud to the foot by halving, each half's middle moved off its line; branches leave it downward and end in the air. P: x, y, z, strength, width, a row a point; a break is a strength below 0
function boltPath(q){const r=mulberry(q.sd),out=[],line=(a,b,n,amp,k0,k1,w)=>{const P=[a,b];let A=amp;while(P.length-1<n){for(let i=P.length-1;i>0;i--){const u=P[i-1],v=P[i];P.splice(i,0,[(u[0]+v[0])/2+(r()-0.5)*A,(u[1]+v[1])/2+(r()-0.5)*A*0.5,(u[2]+v[2])/2+(r()-0.5)*A]);}A*=0.54;}
    P.forEach((p,i)=>out.push([p[0],p[1],p[2],lerp(k0,k1,i/(P.length-1))*smooth(q.b+260,q.b-40,p[1]),w]));out[out.length-1].push(1);return P;};
  const top=[q.x,q.y,q.z],h=q.y-q.fy,M=line(top,[q.fx,q.fy,q.fz],BOLT.seg,h*0.30,1,1,BOLT.w);
  for(let i=0;i<BOLT.br;i++){const a=M[Math.floor(lerp(0.45,0.88,r())*(M.length-1))],an=r()*TAU,l=(a[1]-q.fy)*lerp(0.25,0.75,r());line(a,[a[0]+Math.cos(an)*l*0.8,a[1]-l*0.75,a[2]+Math.sin(an)*l*0.8],BOLT.brs,l*0.35,0.42,0.03,BOLT.w*0.5);}
  return out;}
const BOLT_PASS=(function(){if(!GL2)return null;
  const N=BOLT.seg+1+BOLT.br*17,u={uBf:{value:new THREE.Vector4()},uBh:{value:new THREE.Vector4()}},com=WD_GLSL+'uniform sampler2D uCldRT;uniform vec4 uCldRes,uCldB,uBf,uBh;uniform vec3 uCam,uHor;';
  const add={depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,fog:false},U=Object.assign({},skyU,WD_U,u);
  // the glow: the ray's nearest approach to the stroke, by how much cloud the ray met, brighter on its lit lumps and dimmer in its hollows (the marched cloud's own light and shade against the horizon's)
  const g=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.ShaderMaterial(Object.assign({uniforms:U,side:THREE.BackSide,
    vertexShader:'uniform vec4 uBf;varying vec3 vBx;void main(){vec3 p=uBf.xyz+position*'+(BOLT.glow[1]*7).toFixed(1)+';vBx=p;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.0);gl_Position.z=0.0;}',
    fragmentShader:com+'varying vec3 vBx;void main(){vec3 d=normalize(vBx);vec2 uv=gl_FragCoord.xy*uCldRes.xy;vec4 C=texture2D(uCldRT,uv);if(C.a<0.01)discard;float L=wdZ(texture2D(uWD,uv).r)/max(dot(d,uFwd),1e-4),tc=max(dot(uBf.xyz,d),0.0);vec3 m=d*tc-uBf.xyz;float r=length(m);'+
      'float b=dot(C.rgb,vec3(0.33))/C.a/max(dot(uHor,vec3(0.33)),0.004),k=C.a*(0.95*exp(-r*r*'+(1/(BOLT.glow[0]*BOLT.glow[0])).toExponential(4)+')+0.42*exp(-r*'+(1/BOLT.glow[1]).toExponential(4)+'))*clamp(b*b*1.1,0.25,1.5)*exp(-tc*uBh.x)*smoothstep(0.3,0.7,L/max(tc,1.0));'+
      'k*=1.0-smoothstep(5.5,7.0,r*'+(2/BOLT.glow[1]).toExponential(4)+');k*=uBf.w*mix(1.0,0.55,smoothstep(-100.0,400.0,uCam.y-uCldB.w));gl_FragColor=vec4(vec3(0.74,0.82,1.0)*0.85*(1.0-exp(-k*1.15)),0.0);}'},add)));
  // the channel: ribbons that face the eye, at least a pixel and a half of core however far, a halo round it; behind the world's depth, and behind the clouds from over them
  const G=new THREE.BufferGeometry(),pos=new Float32Array(N*4*3),oth=new Float32Array(N*4*3),sk=new Float32Array(N*4*4),ix=[];for(let i=0;i<N;i++){const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3);}
  G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('aO',new THREE.BufferAttribute(oth,3));G.setAttribute('aS',new THREE.BufferAttribute(sk,4));G.setIndex(ix); // aS: which side, the strength, the width, whether this end is the second
  const c=new THREE.Mesh(G,new THREE.ShaderMaterial(Object.assign({uniforms:U,side:THREE.DoubleSide,
    vertexShader:'attribute vec3 aO;attribute vec4 aS;uniform vec4 uBh;varying vec3 vP;varying vec2 vS;void main(){mat3 V=mat3(viewMatrix);vec3 a=V*position,b=V*aO,d=aS.w>0.5?a-b:b-a;float z=max(-a.z,1.0),w=max(aS.z*9.0,z*uBh.y*7.0);vec3 s=normalize(cross(d,a)+vec3(1e-5,0.0,0.0));vP=vec3(z,length(a),0.0);vS=vec2(aS.x,aS.y);gl_Position=projectionMatrix*vec4(a+s*w*aS.x,1.0);gl_Position.z=0.0;}',
    fragmentShader:com+'varying vec3 vP;varying vec2 vS;void main(){vec2 uv=gl_FragCoord.xy*uCldRes.xy;float zw=wdZ(texture2D(uWD,uv).r);if(vP.x>zw+20.0)discard;float v=vS.x,k=2.6*exp(-v*v*70.0)+0.30*exp(-v*v*7.0)*(1.0-v*v);k*=vS.y*uBh.z*exp(-vP.y*uBh.x);k*=1.0-texture2D(uCldRT,uv).a*smoothstep(-30.0,30.0,uCam.y-uCldB.w);gl_FragColor=vec4(vec3(0.80,0.84,1.0)*k,0.0);}'},add)));
  const sc=new THREE.Scene();g.frustumCulled=c.frustumCulled=false;g.renderOrder=0;c.renderOrder=1;sc.add(g);sc.add(c);return {scene:sc,glow:g,line:c,u:u,G:G,pos:pos,oth:oth,sk:sk,N:N,sd:-1};})();
function boltMesh(q){const P=BOLT_PASS,R=boltPath(q);let n=0;for(let i=0;i<R.length-1&&n<P.N;i++){const a=R[i],b=R[i+1];if(a.length>5)continue;for(let e=0;e<4;e++){const v=n*4+e,p=e<2?a:b,o=e<2?b:a;for(let k=0;k<3;k++){P.pos[v*3+k]=p[k]-q.off[k];P.oth[v*3+k]=o[k]-q.off[k];}P.sk[v*4]=e&1?1:-1;P.sk[v*4+1]=p[3];P.sk[v*4+2]=a[4];P.sk[v*4+3]=e<2?0:1;}n++;}
  P.G.setDrawRange(0,n*6);for(const k of ['position','aO','aS'])/** @type {any} */(P.G.attributes[k]).needsUpdate=true;}
function boltDraw(){const P=BOLT_PASS;if(!P||!BOLTS.length||camera.position.y<TIDE-1)return;const c=camera.position,U=P.u,q=BOLTS[BOLTS.length-1];
  const hz=1/Math.max(SKY.vis*1000*0.55,2500),px=1/camera.projectionMatrix.elements[5]*2*skyU.uCldRes.value.y; // px: a pixel's angle
  if(q.ground&&(P.sd!==q.sd||c.distanceToSquared(P.at)>1)){q.off=[c.x,c.y,c.z];P.at=c.clone();P.sd=q.sd;boltMesh(q);}
  P.line.visible=q.ground;U.uBf.value.set(q.x-c.x,q.y-c.y,q.z-c.z,q.k*(q.ground?0.75:1));U.uBh.value.set(hz,px,q.k,0);renderer.render(P.scene,camera);}
