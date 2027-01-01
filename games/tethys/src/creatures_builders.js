// creatures_builders.js — how each creature is put together from primitives (all face +z)
// Each builder returns {g, anim(t,spd,state), hit, rigs}: hit is the body as capsules {a,b,r} in the unscaled frame (what
// other bodies and arms collide with: physics.js); rigs are the simulated chains (arms, tails, tentacles), built by
// armRing/makeRig, posed by anim (ringPose/tailPose) and stepped by physics.js after the body has moved.
// ---------- palettes ----------
const PAL={
  softP:{mantle:[0.36,0.52,0.50],belly:[0.64,0.74,0.70],ridge:[0.26,0.40,0.40],arm:[0.42,0.56,0.53],mouth:[0.05,0.06,0.07],eye:EYE_C},
  finP:{top:[0.17,0.30,0.35],belly:[0.78,0.82,0.80],mouth:[0.06,0.04,0.04],band:[0.30,0.14,0.10],plate:[0.14,0.24,0.28],eye:EYE_C},
  coilP:{shell:[0.90,0.82,0.66],band:[0.62,0.30,0.20],flesh:[0.42,0.56,0.54],belly:[0.62,0.72,0.68],mouth:[0.05,0.06,0.07],eye:EYE_C},
  arrow:{mantle:[0.46,0.60,0.60],belly:[0.72,0.80,0.76],ridge:[0.34,0.48,0.48],arm:[0.52,0.64,0.62],mouth:[0.05,0.06,0.07],eye:EYE_C},
  soarer:{mantle:[0.20,0.30,0.34],belly:[0.80,0.85,0.82],ridge:[0.13,0.20,0.23],arm:[0.15,0.23,0.27],web:[0.27,0.38,0.41],thru:[0.50,0.80,0.94],mouth:[0.05,0.06,0.07],eye:EYE_C}, // v11.371: dark above against the sea, pale below against the sky, as the birds that fish in clear water are
  darter:{top:[0.20,0.30,0.42],belly:[0.75,0.80,0.82],flank:[0.55,0.95],mouth:[0.06,0.04,0.04],band:[0.28,0.14,0.10],eye:EYE_C},
  grazer:{top:[0.42,0.40,0.33],belly:[0.72,0.70,0.62],mouth:[0.06,0.04,0.04],band:[0.30,0.16,0.10],plate:[0.34,0.32,0.26],eye:EYE_C},
  veil:{top:[0.22,0.28,0.30],belly:[0.42,0.50,0.50],web:[0.30,0.38,0.40],ridge:[0.16,0.22,0.24],mouth:[0.04,0.05,0.06],eye:EYE_C},
  great:{shell:[0.36,0.40,0.26],band:[0.18,0.17,0.12],flesh:[0.28,0.38,0.36],belly:[0.40,0.48,0.46],mouth:[0.04,0.05,0.06],eye:EYE_C},
  ridge:{top:[0.11,0.15,0.19],belly:[0.45,0.50,0.48],mouth:[0.06,0.04,0.04],band:[0.32,0.13,0.09],plate:[0.09,0.12,0.15],eye:EYE_C},
  ortho:{shell:[0.625,0.595,0.50],band:[0.19,0.165,0.14],flesh:[0.30,0.435,0.42],belly:[0.42,0.53,0.50],arm:[0.31,0.445,0.43],mouth:[0.055,0.07,0.07],eye:EYE_C},
  plumb:{shell:[0.585,0.505,0.45],band:[0.17,0.105,0.095],flesh:[0.28,0.405,0.40],belly:[0.40,0.51,0.49],arm:[0.285,0.41,0.405],mouth:[0.055,0.07,0.07],eye:EYE_C}, // v11.NNN: a dull rose under a dark seam (v11.223's was a pale rose under a helix, to tell it from the ortho's cream; the shape does that now)
  gleaner:{top:[0.375,0.36,0.285],belly:[0.52,0.50,0.41],shell:[0.565,0.54,0.44],band:[0.20,0.185,0.145],arm:[0.395,0.38,0.305],mouth:[0.06,0.055,0.045],claw:[0.19,0.17,0.145],eye:EYE_C}, // v11.NNN: a reef's greys and olives, its bone a little paler
  quill:{shell:[0.375,0.345,0.215],band:[0.13,0.115,0.07],flesh:[0.28,0.365,0.305],belly:[0.42,0.475,0.40],arm:[0.285,0.37,0.31],mouth:[0.055,0.07,0.06],eye:EYE_C}, // v11.227: the weed's olive — a stalk among stalks; v11.NNN: with the seam for its darker line
  hoop:{top:[0.20,0.23,0.26],belly:[0.66,0.64,0.58],mouth:[0.10,0.08,0.08],band:[0.14,0.13,0.14],plate:[0.24,0.26,0.28],eye:EYE_C}, // v11.227: open water's slate over a pale belly, the iron's rust in the dark of the mouth
  eel:{top:[0.215,0.240,0.245],plate:[0.285,0.300,0.290],ridge:[0.182,0.204,0.210],belly:[0.47,0.455,0.395],dark:[0.088,0.092,0.100],seam:[0.170,0.122,0.100],fin:[0.300,0.312,0.298],jaw:[0.34,0.29,0.24],mouth:[0.045,0.03,0.028],band:[0.285,0.108,0.085],eye:EYE_C}, // slate (the person, 1 January 2027, of the eel's third sheet); plate its flanks, ridge the line of its back, dark its marks, seam between its plates (longback.js lkCoat)
  lurker:{top:[0.34,0.38,0.40],belly:[0.5,0.52,0.52],ridge:[0.26,0.30,0.32],mouth:[0.05,0.06,0.07],eye:EYE_C},
  abyss:{top:[0.05,0.06,0.09],belly:[0.22,0.25,0.28],mouth:[0.06,0.04,0.04],band:[0.24,0.10,0.08],plate:[0.04,0.05,0.07],eye:EYE_C},
  glim:{top:[0.62,0.72,0.72],belly:[0.84,0.88,0.86],flank:[0.55,0.95],mouth:[0.06,0.04,0.04],band:[0.30,0.15,0.10],eye:EYE_C},
  scuttle:{top:[0.335,0.262,0.205],shell:[0.335,0.262,0.205],rim:[0.500,0.420,0.320],seam:[0.075,0.055,0.045],flesh:[0.390,0.325,0.240],belly:[0.620,0.520,0.400],leg:[0.300,0.236,0.184],flap:[0.300,0.236,0.184],plate:[0.290,0.228,0.178],claw:[0.600,0.540,0.410],joint:[0.500,0.430,0.310],lining:[0.640,0.580,0.450],mouth:[0.075,0.055,0.045],eye:EYE_C},
  // by blood (PLANET): ringmouths copper (grey-green, teal), slowbloods iron (rust, red-brown), hingeshells pale
  // (yellow-green joints, the machine look). Every eye is black (EYE_C, parts.js; v11.480); to v11.478 a ringmouth's was a pale iris round a pupil
  // and the hoop's silver-grey. No eye is bright: nothing glows (v11.8, the person: eyeshine is a reflection and there is no light to reflect down there)
  rasp:{shell:[0.90,0.84,0.70],band:[0.60,0.36,0.24],flesh:[0.40,0.54,0.52],mouth:[0.12,0.11,0.10],eye:EYE_C},
  watcher:{top:[0.26,0.50,0.48],belly:[0.56,0.70,0.66],ridge:[0.20,0.40,0.40],mouth:[0.05,0.06,0.07],eye:EYE_C},
  pall:{top:[0.05,0.06,0.07],belly:[0.10,0.12,0.13],web:[0.11,0.13,0.14],mouth:[0.03,0.03,0.04],eye:EYE_C},
  needle:{top:[0.40,0.28,0.20],belly:[0.82,0.78,0.68],mouth:[0.06,0.04,0.04],band:[0.30,0.13,0.09],plate:[0.34,0.24,0.17],eye:EYE_C},
  basker:{top:[0.09,0.08,0.08],belly:[0.30,0.24,0.20],rust:[0.52,0.22,0.10],mouth:[0.06,0.04,0.04],band:[0.38,0.14,0.08],plate:[0.16,0.12,0.11],eye:EYE_C},
  stone:{top:[0.14,0.13,0.12],belly:[0.28,0.26,0.24],plate:[0.26,0.25,0.22],band:[0.30,0.14,0.10],jaw:[0.22,0.20,0.18],eye:EYE_C},
  crusher:{top:[0.36,0.20,0.14],belly:[0.66,0.56,0.46],plate:[0.50,0.30,0.20],mouth:[0.06,0.04,0.04],band:[0.30,0.12,0.08],jaw:[0.80,0.78,0.70],eye:EYE_C},
  trap:{top:[0.500,0.430,0.310],shell:[0.455,0.395,0.285],rim:[0.550,0.485,0.355],seam:[0.250,0.205,0.145],flesh:[0.470,0.330,0.235],belly:[0.720,0.500,0.360],leg:[0.400,0.335,0.235],flap:[0.465,0.400,0.290],plate:[0.430,0.365,0.265],claw:[0.520,0.215,0.130],joint:[0.550,0.470,0.330],mouth:[0.250,0.205,0.145],eye:EYE_C},
  hook:{top:[0.415,0.355,0.430],shell:[0.386,0.330,0.400],rim:[0.460,0.402,0.474],seam:[0.095,0.084,0.088],flesh:[0.326,0.280,0.320],belly:[0.420,0.370,0.420],leg:[0.370,0.318,0.384],flap:[0.370,0.318,0.384],plate:[0.348,0.298,0.360],claw:[0.520,0.480,0.480],joint:[0.446,0.392,0.446],mouth:[0.060,0.054,0.048],eye:EYE_C}, // v11.NNN: the rock it lies on (world.js ROCK.flow) with a little red and blue over its grey, for ten metres of water turn a grey body green and the ground as it is drawn not (to v11.499 near black, and there to be seen from ten metres)
  tread:{top:[0.345,0.330,0.250],shell:[0.315,0.320,0.255],rim:[0.470,0.455,0.340],seam:[0.070,0.070,0.055],flesh:[0.345,0.330,0.250],belly:[0.56,0.52,0.42],leg:[0.290,0.285,0.220],flap:[0.290,0.285,0.220],plate:[0.265,0.265,0.205],claw:[0.640,0.600,0.450],joint:[0.500,0.480,0.350],mouth:[0.070,0.070,0.055],eye:EYE_C}, // v11.NNN: these three in the plated body's colours (plated.js)
  picker:{top:[0.680,0.680,0.580],shell:[0.600,0.600,0.505],rim:[0.740,0.740,0.620],seam:[0.130,0.130,0.105],flesh:[0.620,0.620,0.520],belly:[0.800,0.800,0.700],leg:[0.600,0.600,0.505],flap:[0.580,0.580,0.490],plate:[0.500,0.500,0.420],claw:[0.780,0.780,0.640],joint:[0.760,0.760,0.620],mouth:[0.130,0.130,0.105],eye:EYE_C},
  flicker:{top:[0.840,0.860,0.780],shell:[0.740,0.765,0.685],rim:[0.860,0.880,0.790],seam:[0.240,0.230,0.180],flesh:[0.660,0.640,0.530],belly:[0.840,0.860,0.780],leg:[0.740,0.760,0.680],flap:[0.780,0.800,0.720],plate:[0.700,0.720,0.640],claw:[0.840,0.860,0.780],joint:[0.840,0.860,0.780],gut:[0.500,0.440,0.340],mouth:[0.240,0.230,0.180],eye:EYE_C},
  hose:{top:[0.62,0.66,0.52],shell:[0.500,0.545,0.415],rim:[0.680,0.700,0.540],seam:[0.100,0.110,0.080],flesh:[0.600,0.600,0.460],belly:[0.80,0.82,0.70],leg:[0.460,0.515,0.400],flap:[0.460,0.515,0.400],plate:[0.400,0.440,0.340],claw:[0.240,0.220,0.160],joint:[0.700,0.660,0.420],mouth:[0.100,0.110,0.080],eye:EYE_C},
  sickle:{top:[0.380,0.345,0.245],shell:[0.285,0.270,0.215],rim:[0.475,0.440,0.320],seam:[0.060,0.055,0.045],flesh:[0.380,0.345,0.245],belly:[0.34,0.32,0.26],leg:[0.330,0.310,0.240],flap:[0.330,0.310,0.240],plate:[0.235,0.220,0.180],claw:[0.640,0.600,0.450],joint:[0.520,0.475,0.330],mouth:[0.060,0.055,0.045],eye:EYE_C},
  hood:{top:[0.20,0.22,0.18],shell:[0.225,0.240,0.185],rim:[0.390,0.400,0.290],seam:[0.045,0.050,0.038],flesh:[0.300,0.300,0.235],belly:[0.40,0.42,0.34],leg:[0.250,0.260,0.200],flap:[0.250,0.260,0.200],plate:[0.180,0.190,0.150],claw:[0.600,0.580,0.420],joint:[0.480,0.460,0.310],mouth:[0.045,0.050,0.038],eye:EYE_C},
  lash:{top:[0.360,0.300,0.220],shell:[0.310,0.255,0.200],rim:[0.490,0.415,0.310],seam:[0.070,0.054,0.044],flesh:[0.360,0.300,0.220],belly:[0.52,0.48,0.38],leg:[0.315,0.265,0.205],flap:[0.315,0.265,0.205],plate:[0.250,0.205,0.160],claw:[0.640,0.600,0.450],joint:[0.520,0.445,0.315],mouth:[0.070,0.054,0.044],eye:EYE_C},
  ram:{top:[0.26,0.24,0.20],shell:[0.245,0.225,0.185],rim:[0.460,0.430,0.335],seam:[0.048,0.043,0.036],flesh:[0.300,0.275,0.220],belly:[0.46,0.44,0.36],leg:[0.275,0.255,0.205],flap:[0.275,0.255,0.205],plate:[0.200,0.185,0.155],claw:[0.600,0.560,0.420],joint:[0.480,0.440,0.310],mouth:[0.048,0.043,0.036],eye:EYE_C},
  comb:{top:[0.74,0.72,0.62],shell:[0.590,0.570,0.475],rim:[0.750,0.725,0.600],seam:[0.130,0.122,0.098],flesh:[0.660,0.630,0.520],belly:[0.86,0.84,0.76],leg:[0.530,0.505,0.410],flap:[0.530,0.505,0.410],plate:[0.480,0.460,0.380],claw:[0.700,0.670,0.500],joint:[0.740,0.700,0.500],comb:[0.52,0.50,0.40],mouth:[0.130,0.122,0.098],eye:EYE_C},
  // v11.66, the variety pass: presets the place's chemistry shifts (creatures_spec.js coatChem) — the sifter's a filter feeder's straw, the
  // cinder's the sulfide black it always lives in, the wedge's the rust of the surf's rock, the plough's the sand's, the relict's the pale of a life below the light
  sifter:{top:[0.70,0.68,0.54],shell:[0.590,0.565,0.435],rim:[0.740,0.715,0.560],seam:[0.120,0.112,0.085],flesh:[0.640,0.610,0.470],belly:[0.84,0.82,0.70],leg:[0.520,0.495,0.380],flap:[0.520,0.495,0.380],plate:[0.470,0.450,0.350],claw:[0.690,0.650,0.470],joint:[0.730,0.690,0.470],comb:[0.56,0.52,0.40],mouth:[0.120,0.112,0.085],eye:EYE_C},
  cinder:{top:[0.120,0.110,0.110],shell:[0.115,0.107,0.104],rim:[0.210,0.198,0.182],seam:[0.030,0.028,0.028],flesh:[0.170,0.155,0.140],belly:[0.240,0.220,0.200],leg:[0.100,0.098,0.096],flap:[0.100,0.098,0.096],plate:[0.100,0.098,0.096],claw:[0.420,0.400,0.300],joint:[0.360,0.345,0.265],crust:[0.520,0.470,0.290],mouth:[0.030,0.028,0.028],eye:EYE_C},
  wedge:{top:[0.320,0.200,0.150],shell:[0.275,0.178,0.136],rim:[0.430,0.325,0.250],seam:[0.060,0.040,0.032],flesh:[0.320,0.235,0.180],belly:[0.520,0.420,0.340],leg:[0.235,0.158,0.120],flap:[0.235,0.158,0.120],plate:[0.220,0.150,0.115],claw:[0.550,0.480,0.350],joint:[0.520,0.450,0.320],mouth:[0.060,0.040,0.032],eye:EYE_C},
  plough:{top:[0.560,0.500,0.400],shell:[0.475,0.425,0.335],rim:[0.630,0.580,0.455],seam:[0.100,0.085,0.065],flesh:[0.530,0.465,0.360],belly:[0.720,0.660,0.540],leg:[0.420,0.368,0.282],flap:[0.420,0.368,0.282],plate:[0.390,0.345,0.270],claw:[0.660,0.610,0.460],joint:[0.660,0.600,0.430],mouth:[0.100,0.085,0.065],eye:EYE_C},
  relict:{top:[0.78,0.76,0.70],shell:[0.560,0.545,0.500],rim:[0.700,0.685,0.630],seam:[0.170,0.155,0.145],flesh:[0.640,0.590,0.545],belly:[0.86,0.84,0.78],leg:[0.510,0.498,0.458],flap:[0.510,0.498,0.458],plate:[0.540,0.525,0.480],claw:[0.430,0.400,0.360],joint:[0.740,0.700,0.600],mouth:[0.170,0.155,0.145],eye:EYE_C},
  // the drifters (DRIFTERS.md; v11.25 palettes, the builders' fixed colours as keys): the bell colourless in the lit water, dark red
  // below the light (red is the first colour the water eats); the float blue-violet, sunscreen at the surface; the lines the float's
  jelly:{bell:[0.86,0.92,0.96],core:[0.78,0.86,0.94],arm:[0.86,0.92,0.96]},
  deepbell:{bell:[0.42,0.07,0.1],core:[0.3,0.05,0.08],arm:[0.42,0.07,0.1]},
  sailer:{float:[0.6,0.64,0.94],crest:[0.9,0.62,0.84],body:[0.56,0.42,0.76],line:[0.52,0.56,0.92],arm:[0.52,0.56,0.92]}
};
// Palette variants (v11.8): quick colour swaps of a built palette, for looking at the roster in other coats in the bestiary
// (zoo.js: up/down) and the preview tool (PALV=k). Nothing in the world uses them. Eyes, glow, mouths and claws are
// left alone (the read of intent survives the coat); joints and bellies stay the pale keys. Every swap is in HSL.
const PAL_FIXED={eye:1,glow:1,mouth:1,claw:1,gut:1},PAL_PALE={belly:1,joint:1,jaw:1};
function rgb2hsl(c){const r=c[0],g=c[1],b=c[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return [0,0,l];const d=mx-mn,s=l>0.5?d/(2-mx-mn):d/(mx+mn);let h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);return [h*60,s,l];}
function hsl2rgb(h,s,l){h=((h%360)+360)%360;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r,g,b;if(h<60){r=c;g=x;b=0;}else if(h<120){r=x;g=c;b=0;}else if(h<180){r=0;g=c;b=x;}else if(h<240){r=0;g=x;b=c;}else if(h<300){r=x;g=0;b=c;}else{r=c;g=0;b=x;}return [r+m,g+m,b+m];}
// the variants: [name, f(hsl, key, clade) -> hsl]. The blood variant pulls every hue to the clade's pigment (PLANET, Cross-clade
// rules: copper teal-grey, iron rust, vanadium straw); the other swaps are blind.
const PAL_VARIANTS=[
  ['as built',null],
  ['hue +35',(c)=>[c[0]+35,c[1],c[2]]],
  ['hue -35',(c)=>[c[0]-35,c[1],c[2]]],
  ['complement',(c)=>[c[0]+165,c[1],c[2]]],
  ['blood',(c,k,cl)=>{const t=cl==='ringmouths'?[172,0.32]:cl==='slowbloods'?[14,0.55]:cl==='hingeshells'?[58,0.30]:[c[0],c[1]];return [lerp(c[0],t[0],0.85),lerp(c[1],t[1],0.7),PAL_PALE[k]?Math.max(c[2],0.62):c[2]];}],
  ['dark water',(c,k)=>[c[0],Math.min(1,c[1]+0.12),PAL_PALE[k]?c[2]*0.8:c[2]*0.5]],
  ['bleached',(c)=>[c[0],c[1]*0.4,lerp(c[2],0.84,0.6)]],
  ['hard countershade',(c,k)=>[c[0],c[1],PAL_PALE[k]?lerp(c[2],0.9,0.6):c[2]*0.55]]
];
function palVariant(pal,k,clade){
  const v=PAL_VARIANTS[((k%PAL_VARIANTS.length)+PAL_VARIANTS.length)%PAL_VARIANTS.length];if(!v[1])return pal;
  const out={};for(const key in pal){const c=pal[key];if(PAL_FIXED[key]||!Array.isArray(c)){out[key]=c;continue;}const h=v[1](rgb2hsl(c),key,clade);out[key]=hsl2rgb(h[0],clamp(h[1],0,1),clamp(h[2],0.02,0.97));}
  return out;
}
// which PAL entry a roster id builds with, where the two names differ
const PAL_OF={soft:'softP',fin:'finP',coil:'coilP',abyssal:'abyss',greatsailer:'sailer'};
function palKey(id){return PAL_OF[id]===undefined?id:PAL_OF[id];}

// ---------- creature builders (all face +z) ----------
// ---------- ringmouths (CLADES, v11.8: the ring kept open and told apart) ----------
// The clade's kit: no head (the mantle runs straight into the ring); a collar of small eyes round the mantle's rim on every one;
// predators add a forward cluster of three or five, set in the mantle over the ring (the eyes part, creatures_spec.js); the mouth shows as
// a dark ring with a beak at the ring's centre; the eight arms are differentiated 2-4-2 (PLAN242: two long grasp arms at the top,
// four short stiff oars held out at the sides, two short keel arms fused-looking under the siphon); the jetters carry a three-lobed
// skirt at the tail (the ring's relic) instead of paired fins, and a gladius ridge down the back. Copper blood: teal-grey, never pink.
const PLAN242=[{phi:-0.55,len:1.35,w:0.95},{phi:0.55,len:1.35,w:0.95},{phi:-1.3,len:0.5,w:1.7,sp:0.7},{phi:1.3,len:0.5,w:1.7,sp:0.7},
  {phi:-2.05,len:0.5,w:1.7,sp:0.7},{phi:2.05,len:0.5,w:1.7,sp:0.7},{phi:-2.9,len:0.5,w:1.4,sp:-0.15},{phi:2.9,len:0.5,w:1.4,sp:-0.15}];
// the mouth ring and beak at (0,y,z), radius R, facing +z
function ringMouth(P,pal,y,z,R){P.push(part(G.pit([R*1.1,R*0.35],R*1.05,8,true),0,y,z,pal.mouth,{r:[HPI,0,0]}));P.push(part(G.cone(R*0.38,R*0.9,4),0,y,z+R*0.35,pal.mouth,{r:[HPI,0,0]}));}
// The catchers (v11.NNN; arms.js CATCH): a pair of arms from (±R sin a, R cos a) at z, a round from the top: an upper arm and a forearm each fuller a third of the way down, the upper arm's end a
// ball the forearm turns in, so the elbow is shut however far it is folded, and a clasp of two leaves with a dark pad on the inner face of each and three teeth down it. Flat on its inner face, five-sided. o: {z, R,
// a, len (the two links), hand, w, ks, damp, cosMax, far}
const CATCH_SEC=[[0,1.1],[0.86,0.42],[0.66,-0.79],[-0.66,-0.79],[-0.86,0.42]],CATCH_LEAF=[[-0.05,0.4,0.44,0.02],[0.28,0.5,0.46,0.03],[0.68,0.34,0.3,0.035],[1,0.07,0.05,0]]; // a leaf: [along, half across, thick, off the middle], of its length and its width
function catchArms(g,pal,col,o){const A=o.len*0.489,B=o.len-A,L=[A,B,o.hand],w0=o.w,w1=o.w*0.875,w2=o.w*0.536,W=o.hand*0.42,far=o.far,segd=[],chains=[];
  const sec=(z,w)=>CATCH_SEC.map(q=>[q[0]*w/2,q[1]*w/2,z]),pad=i=>i===2?[0.7,0.74,0.78]:1,limb=(S,a)=>part(G.skin(()=>S.map(q=>sec(q[0],q[1])),{a:a,b:true,tone:pad}),0,0,0,col);
  const leaf=s=>part(G.skin(()=>(far?[CATCH_LEAF[0],CATCH_LEAF[1],CATCH_LEAF[3]]:CATCH_LEAF).map(r=>[[0,r[2]*0.9*W],[r[1]*W,r[2]*0.5*W],[r[1]*W*0.8,r[3]*0.2*W],[-r[1]*W*0.8,r[3]*0.2*W],[-r[1]*W,r[2]*0.5*W]].map(q=>[q[0],q[1]*s,r[0]*o.hand])),{a:true,b:true,tone:i=>i===2?[0.58,0.53,0.545]:1}),0,0,0,col);
  const teeth=s=>far?[]:[0.36,0.6,0.8].map(u=>{const z=u*o.hand,h=W*0.085;return part(G.skin(()=>[[[-h,0.004*s,z-h],[h,0.004*s,z-h],[0,0.004*s,z+h*1.2]],[0,1,2].map(()=>[0,-W*0.15*s,z-h*1.3])]),0,0,0,pal.claw||CUP.tooth);});
  for(let i=0;i<2;i++){const c=makeChain(3,1,i?1:-1,0,0,{ks:o.ks,damp:o.damp,cosMax:o.cosMax});c.phi=i?o.a:-o.a;c.ph=0;c.z=o.z;c.ringR=Math.sin(o.a)*o.R;c.y0=Math.cos(o.a)*o.R;c.kind=3;c.i=i;c.elbow=1;c.clasp=true;
    for(let k=0;k<3;k++){c.rl[k]=L[k];c.rr[k]=[w0,w1,w2][k]*0.5;}
    segd.push({parts:[limb((far?[]:[[-w0*0.55,w0*0.45]]).concat([[0,w0],[A*0.38,(w0+(w1-w0)*0.38)*1.2],[A,w1*1.04],[A+w1*0.34,w1*0.8],[A+w1*0.52,w1*0.34]]),false)],chain:c,k:0});
    segd.push({parts:[limb([[-w1*0.04,w1*0.9],[B*0.38,(w1+(w2-w1)*0.38)*1.24],[B,w2]],true)],chain:c,k:1});
    segd.push({parts:[leaf(1)].concat(teeth(1)),chain:c,k:3},{parts:[leaf(-1)].concat(teeth(-1)),chain:c,k:4});
    chains.push(c);}
  const rig=makeRig(segd,o.mat||MAT,chains);rig.hold=1;catchPose(rig,0,0,0);rigRest(rig);g.add(rig.mesh);return rig;} // hold: folded, an arm with an elbow goes with the body when it jumps; it has no way to trail
// The blades (v11.NNN): a small ring of six, each a low spike with its back to the lip, round a throat in the snout's own end; their points stand a third of the
// mouth apart. far: a dark end, no more
function bladeMouth(P,pal,y,z,R,far){const at=(a,r,d)=>[Math.sin(a)*r,y+Math.cos(a)*r,z+d],n=6;
  P.push(part(G.skin(()=>[0,1].map(j=>Array.from({length:n},(_,i)=>at((i+0.5)/n*TAU,R*(j?0.35:1),far?j*R*0.2:j?-R*1.2:-R*0.08))),{b:true,flip:!far}),0,0,0,pal.mouth||pal.top));if(far)return;
  for(let i=0;i<n;i++){const a=i/n*TAU,w=Math.PI/n*0.94;P.push(part(G.skin(()=>{const t=at(a,R*0.3,R*0.83);return [[at(a-w,R*1.02,-R*0.12),at(a,R*1.12,R*0.29),at(a+w,R*1.02,-R*0.12)],[t,t,t]];}),0,0,0,CUP.blade));}}
// ---------- the wound shell (v11.NNN) ----------
// A cone with one ridge wound round it from its mouth to its point, as the orthos' and the plumbs' are: the ridge stiffens it, and the dark line under the ridge is the seam each turn was laid down on. The
// animal stands in its mouth. All of it is in the shell part's numbers (creatures_spec.js, shell, wound). Here: how long the point past the last width is, of the length; rows: the faces between two turns,
// [share of the way from one to the next, height over the cone's skin in ridges], the second and the last with lean; tone: what the shell's colour is multiplied by on them (the crest, the line under it: null, the wall, its back half); lip, thick, deep: the mouth's rim, its
// thickness and how far in the dark of it goes, of the mouth's radius; wob: how far from even the turns are
const WOUND={point:0.05,rows:[[0,1],[0.045,0.8],[0.5,-0.32],[0.39,-0.12],[0.93,0.25]],tone:[1.19,null,1,0.87,1.19],lip:0.05,thick:0.1,deep:0.62,wob:0.035,far:[6,3]};
// its numbers as places: r(z) the cone's radius, turn(z) the turns of the ridge from the mouth to z and z(t) back, C(z) the middle, where the cone itself is twisted like a horn; area, volume: under its skin
function woundForm(p){const L=p.L,zt=p.z0-L,g=Math.max(1e-3,(p.pitch-p.pitch1)/L),e=p.pitch1/g,A=L+e,ss=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);},
    r=z=>{const u=clamp((p.z0-z)/L,0,1);return (p.r1+(p.r0-p.r1)*(1-u+p.swell*Math.sin(TAU*u)))*Math.min(1,(1-u)/WOUND.point);},turn=z=>-Math.log(Math.max(1e-6,(z-zt+e)/A))/g,
    C=z=>{if(!p.cork)return [0,0];const u=(p.z0-z)/L,a=turn(z)*TAU,k=p.cork*p.r0*ss(0.02,0.3,u)*lerp(1,0.35,ss(0.6,1.05,u));return [Math.sin(a)*k,Math.cos(a)*k];};
  return {zt:zt,T:Math.log(A/e)/g,r:r,turn:turn,z:t=>zt-e+A*Math.exp(-g*t)*(1+WOUND.wob*Math.sin(t*2.3+0.6)*ss(0,1.2,t)),C:C,ss:ss};}
function woundShell(P,pal,p,far){const W=woundForm(p),K=WOUND,m=far?K.far[0]:Math.round(p.segs),tw=far?Math.round(p.twist*K.far[0]/p.segs):Math.round(p.twist),ss=W.ss,lip=K.lip*p.r0,thick=K.thick*p.r0,w1=1+tw/m,
    front=a=>p.z0+p.brow*Math.cos(a),pt=(a,z,b)=>{const c=W.C(z),r=W.r(z)+b;return [c[0]+Math.sin(a)*r,p.y+c[1]+Math.cos(a)*r,z];},g1=lerp(0.5,0.1,p.lean),
    st=(far?[K.rows[0],K.rows[2],K.rows[4]]:K.rows).map(q=>q===K.rows[2]?[g1,q[1]]:q===K.rows[3]?[lerp(g1,1,q[0]),q[1]]:q).concat([[1,1]]),ns=st.length,sh=pal.shell||pal.top,bd=pal.band||sh,dark=[0,1,2].map(i=>lerp(1,clamp(bd[i]/Math.max(0.02,sh[i]),0,1),p.line)),
    tone=(far?[null,K.tone[2],K.tone[4]]:K.tone).map(v=>v===null?dark:[v,v,v]),part0=(S,o,c)=>P.push(part(G.skin(S,o),0,0,0,c||sh));
  // the strips from one turn to the next, each a corner of the ridge further on; past the mouth's rim they are cut by it, past the point they end in it
  const rim=[]; // which of its points the rim cut: there is no face between four of them
  part0(()=>{const S=[];for(let k=-Math.ceil(m*1.6);k<=Math.ceil((W.T+0.15)*m);k++)S.push(st.map(q=>{const T=k/m+q[0]*w1,a=(k+q[0]*tw)/m*TAU,z=W.z(T),f=front(a);rim.push(z>=f);
      return z>=f?pt(a,f,lip):z<=W.zt?pt(a,W.zt,0):pt(a,z,p.ridge*W.r(z)*(1+0.22*Math.sin(T*1.9+1))*q[1]*ss(-0.02,0.1,T)+lip*ss(0.4*p.r0,0,f-z));}));return S;},
    {open:true,tone:(i,j)=>[0,1,ns,ns+1].every(q=>rim[j*ns+i+q])?0:tone[i].map(v=>v*(1+0.035*Math.sin(j*2.4+i)))});
  const n=far?6:10,ring=(b,d)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=pt(a,front(a),b);return [q[0],q[1],q[2]-d];});
  if(!far)part0(()=>[ring(-thick*0.5,0.08*p.r0),ring(lip+0.007*p.r0,0.08*p.r0),ring(lip*0.7,-0.025*p.r0),ring(-thick,0)],{tone:()=>1.19}); // the rim
  part0(()=>[ring(far?lip:-thick,0),ring(-thick*1.5,K.deep*p.r0)],{flip:true,b:true},[0,1,2].map(i=>bd[i]*0.34));} // the dark inside it, that the head stands in
// One length of an arm with muscle on it (v11.NNN; the arms' cut, flat): five-sided, flat on its inner face with a darker pad there, drawn from its own width w0 to the next one's, w1, and into the one before it, so that a bent arm
// has no gap; the last ends in a small pale claw turned in. hooks: [how far along it, to which side] on the inner face, each a dark tooth leaning back to the root: what it holds cannot slip out along the arm
function armPiece(pal,col,w0,w1,dz,h,first,last,hooks,far,hand){if(last&&hand)return armPiece(pal,col,w0,w1,dz,h,first,false,hooks,far).concat(handPiece(col,dz*0.97,w1,hand,far)); // one that picks ends in a hand, not a claw
  const sec=(z,w,y)=>CATCH_SEC.map(q=>[q[0]*w/2,q[1]*w/2*h+(y||0),z]),cl=pal.claw||CUP.tooth,tip=[0,1,2].map(i=>cl[i]/Math.max(0.02,col[i])),pad=[0.7,0.74,0.78];
  const S=far?(last?[sec(0,w0),sec(dz,w0*0.06,-w0*0.3)]:[sec(0,w0),sec(dz,w1)]):(first?[sec(0,w0*0.94)]:[sec(-w0*0.3,w0*0.7)]).concat(last?[sec(dz*0.14,w0),sec(dz*0.62,w0*0.58),sec(dz*0.84,w0*0.32,-w0*0.05),sec(dz,w0*0.05,-w0*0.34)]:[sec(dz*(first?0.34:0.16),first?lerp(w0,w1,0.34)*1.15:w0),sec(dz+w1*0.1,w1)]),n=S.length;
  return [part(G.skin(()=>S,{a:!first&&!far,b:true,tone:(i,j)=>last&&!far&&j>=n-3?tip:i===2?pad:1}),0,0,0,col)].concat(far?[]:hooks.map(q=>part(G.skin(()=>{const z=q[0]*dz,w=lerp(w0,last?w0*0.3:w1,q[0]),x=q[1]*w*0.24,y=-w*0.36*h,e=w0*0.13;return [[[x-e,y,z-e*1.2],[x+e,y,z-e*1.2],[x,y,z+e*1.8]],[0,1,2].map(()=>[x,y-w0*0.52,z-w0*0.26])];}),0,0,0,CUP.blade)));}
// The ribbed body (v11.NNN; the person, 1 Jan 2027, of the arrow's drawing with a bony triangle: "like E without the spears … would look really good as a animal with a bony triangle around it", and of the two drawn after
// it, "I love the shell and the cousin"): a soft body, three-sided, between three ribs of bone that run the whole of it, one down the back and one along each side below, and end behind in three low vanes. The ribs stand still
// while the body between them fills and squeezes, and take a bite; at a threat it draws back between them (the arms' `shut`). Numbers for a body L long and R to a corner, as drawn; a body of others is scaled. Rows back to front,
// [along, the corner's radius, how three-sided (0 round), how far up its middle is]: body, the whole of it; sac, as far as the rim where there is one, and head, which stands in the rim. rib: front to back, [along, how far over the
// skin, deep, across]; the first `free` of them over the body, the rest the vane behind it; ribR: its front where it comes to a rim. lead: how far forward the rim goes at the ribs
const KEEL={L:1.06,R:0.172,n:12,pin:0.64,mid:0.77,corner:1.03,lead:0.03,free:6,
  body:[[-0.63,0.046,0.3,0.016],[-0.51,0.076,0.8,0.014],[-0.31,0.122,1,0.008],[-0.10,0.160,1,0],[0.07,0.172,0.9,-0.003],[0.19,0.154,0.5,-0.012],[0.29,0.123,0.2,-0.026],[0.375,0.083,0,-0.044],[0.43,0.037,0,-0.058]],
  sac:[[-0.62,0.040,0.2,0.016],[-0.50,0.070,0.7,0.014],[-0.31,0.120,1,0.008],[-0.10,0.158,1,0],[0.08,0.166,0.95,-0.004],[0.20,0.146,0.75,-0.010]],
  head:[[0.14,0.126,0.6,-0.010],[0.24,0.124,0.35,-0.018],[0.33,0.103,0.12,-0.034],[0.405,0.070,0,-0.052],[0.450,0.037,0,-0.063]],
  rib:[[0.255,-0.006,0.016,0.006],[0.10,0.017,0.040,0.036],[-0.05,0.021,0.042,0.038],[-0.20,0.020,0.040,0.034],[-0.36,0.016,0.038,0.028],[-0.50,0.016,0.036,0.022],[-0.62,0.026,0.044,0.016],[-0.72,0.040,0.046,0.010],[-0.80,0.036,0.012,0.003]],
  ribR:[0.222,0.008,0.030,0.024],gill:[[0.120,25],[0.082,22]]}; // gill: a slit's middle and half its length round the body (°): two a side, bent like an arrowhead, where the head is not behind a rim
// how much fatter it is at z by the knots a hand put in (c.girth: [how far along L, by how much]); at its two ends and its widest it is what R says
function keelGirth(c,z){const K=KEEL,u=z/c.L;let a=[K.body[0][0]/K.L,1];for(const b of c.girth.concat([[0.07/K.L,1],[K.body[8][0]/K.L,1]]).sort((p,q)=>p[0]-q[0])){if(u<=b[0])return u<=a[0]?a[1]:lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]));a=b;}return a[1];}
function keelForm(c,rim){const K=KEEL,kz=c.L/K.L,kr=c.R/K.R,sc=A=>A.map(r=>[r[0]*kz,r[1]*kr*(c.girth?keelGirth(c,r[0]*kz):1),r[2]*c.three,r[3]*kr]),B=sc(rim?K.sac:K.body),H=rim?sc(K.head):null,S=H?B.concat(H.filter(r=>r[0]>B[B.length-1][0])):B;
  const at=(z,A)=>{A=A||S;let i=1;while(i<A.length-1&&z>A[i][0])i++;const a=A[i-1],b=A[i],u=clamp((z-a[0])/(b[0]-a[0]),0,1);return [0,1,2,3].map(k=>k?lerp(a[k],b[k],u):z);},
    shape=(f,i,n)=>lerp(1,n===6?(i%2?K.pin:K.corner):i%4===0?K.corner:i%4===2?K.pin:K.mid,f),ring=(q,n,dz)=>cupRing(n,q[0],q[1],q[1],q[3],dz||null,i=>shape(q[2],i,n),0);
  return {kz:kz,kr:kr,B:B,H:H,S:S,at:at,ring:ring,pt:(z,a,o)=>{const q=at(z),u=((a/TAU)%1+1)%1*K.n,i=Math.floor(u),R=ring(q,K.n),v=R[i%K.n],w=R[(i+1)%K.n],k=u-i;return [lerp(v[0],w[0],k)+Math.sin(a)*o,lerp(v[1],w[1],k)+Math.cos(a)*o,z];}};}
// the body's own skin: one from the jet behind to the mouth, or to the rim and the head standing in it; the jet open behind, dark; the gills
function keelSkin(P,pal,c,rim,far){const K=KEEL,F=keelForm(c,rim),n=far?6:K.n,col=palk(pal,'top','flesh'),bel=pal.belly||col,dark=pal.band||pal.mouth,pick=A=>far?A.filter((r,i)=>i%2===0||i===A.length-1):A,edge=(i,j)=>!far&&(j===1||j===3)?c.bands:1;
  const sk=(S,o,x)=>P.push(part(G.skin(S,o),0,0,0,x||col,{c2:x?null:bel})),lead=i=>K.lead*F.kz*Math.cos(3*i/n*TAU),B=pick(F.B);
  const dk=dark.map((v,i)=>v/Math.max(0.02,col[i])),e=B[B.length-1];
  sk(()=>B.map((r,j)=>F.ring(r,n,rim&&j===B.length-1?lead:null)).concat(rim&&!far?[F.ring([e[0],e[1]*0.7,e[2],e[3]],n,lead)]:[]),{b:far&&!rim,tone:(i,j)=>j===B.length-1?dk:edge(i,j)});if(rim)sk(()=>pick(F.H).map(r=>F.ring(r,n)),{b:far,tone:(i,j)=>j===0?0.8:1});
  if(far)return;
  sk(()=>{const a=F.B[0],r=0.022*F.kr;return [F.ring(a,n),cupRing(n,a[0]+0.1*F.kz,r,r,a[3],null,null,0)];},{flip:true,b:true,bk:0.5},dark);
  if(!rim)for(const s of [1,-1])for(const g of K.gill)sk(()=>[0.5,-0.5].map(e=>[-1,0,1].map(u=>F.pt((g[0]+e*0.014*(1-Math.abs(u)*0.8)+0.03*(1-Math.abs(u)))*F.kz,(60+g[1]*u)*Math.PI/180*s,0.0035*F.kr))),{open:true,flip:s<0},dark);}
// the ribs and the rim: what stands still. high: how far the ribs stand out of the skin, of KEEL's; rim: how far the ring round the back of the head does, of the body's radius (0: none); bars: some lengths of the ribs darker
function keelBones(P,pal,p,c,far){const K=KEEL,rim=p.rim>0,F=keelForm(c,rim),bone=pal.shell||pal.top,gr=(pal.band||bone).map((v,i)=>v/Math.max(0.02,bone[i])),kz=F.kz,kr=F.kr,R0=K.rib.map((q,i)=>i===0&&rim?K.ribR:q),R=far?[0,2,4,6,7,8].map(i=>R0[i]):R0,free=far?3:K.free;
  for(const a of [0,TAU/3,-TAU/3])P.push(part(G.skin(()=>R.map(q=>{const z=q[0]*kz,b=F.at(z,F.B),o=b[1]*lerp(1,K.corner,b[2])+(q[1]>0?q[1]*p.high:q[1])*kr,d=q[2]*kr,w=q[3]*kr,P3=(r,t)=>[Math.sin(a)*r+Math.cos(a)*t,b[3]+Math.cos(a)*r-Math.sin(a)*t,z];
    return far?[P3(o,0),P3(o-d*0.6,w*0.5),P3(o-d*0.6,-w*0.5)]:[P3(o,0),P3(o-d*0.42,w*0.5),P3(o-d,w*0.36),P3(o-d,-w*0.36),P3(o-d*0.42,-w*0.5)];}),{a:true,b:true,tone:far?undefined:(i,j)=>i===1||i===3?(j<free?gr:0.8):i===2?(j<free?0:0.8):p.bars&&(j===2||j===4)?0.62:1}),0,0,0,bone));
  if(!rim)return;const n=far?6:K.n,e=F.B[F.B.length-1],g=(k,dz)=>F.ring([e[0]+dz*kz,e[1]*k,e[2],(e[3]+0.01*kr)*k-0.01*kr],n,i=>K.lead*kz*Math.cos(3*i/n*TAU));
  P.push(part(G.skin(()=>far?[g(1,-0.03),g(1+p.rim,-0.01),g(0.9,0)]:[g(1,-0.03),g(1+p.rim,-0.01),g(1+p.rim-0.09,0.008),g(0.9,0)]),0,0,0,bone));
  if(!far)P.push(part(G.skin(()=>[g(0.9,0),g(0.7,-0.05)],{flip:true}),0,0,0,pal.band||bone));}
// a small hand at the end of an arm (armPiece's `hand`: how long): two fingers outside and one against them, three-sided and blunt: it picks, and does not pierce. z: where the arm ends, w: how wide it is there
function handPiece(col,z,w,l,far){w*=1.2;return (far?[]:[[0.55,0.25,1],[-0.55,0.25,1],[0,-0.55,0.86]]).map(([x,y,k])=>part(G.skin(()=>[[-0.1,0.55,0.62],[0.42,1.1,0.54],[1,0.68,0.2]].map(([u,r,t])=>{const q=Math.hypot(x,y),nx=x/q,ny=y/q,X=x*w*r,Y=y*w*r,Z=z+u*l*k,h=t*w*0.5,b=-t*w*0.3;return [[X+nx*h,Y+ny*h,Z],[X+ny*h+nx*b,Y-nx*h+ny*b,Z],[X-ny*h+nx*b,Y+nx*h+ny*b,Z]];}),{b:true}),0,0,0,col));}
// the three-lobed skirt at z (one up, two down and out), lobes of height h and length L on a body of radius R; returns the meshes
function skirtTrio(g,pal,z,R,h,L,rz){const f=Math.min(R*0.45,(rz||R)*0.8),H=R*0.45+h-f; // rz: the body's radius there — each lobe's foot is in it (v11.478)
  const lobes=[];for(let i=0;i<3;i++){const G3=new THREE.Group();G3.position.set(0,0,z);G3.rotation.z=i*TAU/3;g.add(G3);const m=new THREE.Mesh(merge([part(G.box(R*0.14,H,L),0,f+H/2,0,pal.mantle||pal.top,{c2:pal.belly})]),MAT);G3.add(m);lobes.push(m);}return lobes;}
// The web wings (v11.371, made properly v11.378; LANDLIFE.md "How the ringmouths flew", FLIGHT.md "The body"): the four oar arms, two a side, with a web between them and run back
// along the mantle. The first arm is the leading edge, out past a wrist at WING.wr of the half span to the tip; the second runs back through the web to its trailing edge at WING.fb;
// between them the arm's side fingers (the cirri of a deep octopus) stiffen the web, drawn as its darker lines.
// An arm is muscle, not bone, so a wing does not fold at joints: it shortens. Three wings are kept, each a grid of points — spread; drawn in, a cloak round the mantle from the arm on the
// flank up over the back; and stood on, the wrist on the ground beside the ring and the tip laid back along the body — and a pose is a mix of them: k draws the wing in, the tip before the
// root, the wrist pushed forward on the way (the gannet's M); stand puts it down. On that: a wave of the beat out along the arm (amp, ph), the tip trailing the wrist, the wing drawn in on
// the upstroke; the load bending the tips up; the trailing edge dropped to brake; the two wings twisted against each other to roll (rr); the web's edge shivering, more when it is stalled (loose).
// The mesh is posed vertex by vertex each frame (both wings and the tail one mesh), in the body's frame before the scale. q: {k, amp, ph, load, brake, rr, stand, walk, loose}, all numbers (wingQ).
const WING={N:12,M:3,wr:0.42,fb:0.56,notch:0.15,foldL:1.75,fz:0.16,gap:0.03,rib:3,thin:0.45};
function wingQ(o){return Object.assign({k:0,amp:0,ph:0,load:1,brake:0,rr:0,stand:0,walk:0,loose:0},o);}
function wingLE(p,u){const h=p.span/2;return p.z+h*(0.11*smooth(0,WING.wr,u)-p.sweep*Math.pow(Math.max(0,(u-WING.wr)/(1-WING.wr)),1.5));} // the leading edge's z at u of the half span
function wingC(p,u){const f=WING.fb,q=Math.sin(Math.PI*(u<f?u/f:(u-f)/(1-f)));return p.chord*(1-p.taper*u)*Math.sqrt(Math.max(0,1-Math.pow(u,7)))*(1-WING.notch*q*q);} // the chord, scalloped between the arms' ends
function wingArea(p){let S=0;for(let i=0;i<60;i++)S+=wingC(p,(i+0.5)/60);return S/60*p.span;} // both wings, spread
function webWings(g,pal,p,mat,rAt){ // rAt: the body's radius at a z, for the wing laid along it
  const N=WING.N,M=WING.M,W1=M+1,nb=N-3,RN=N,nT=2*(N*M*4+(RN+nb)*8+4),pos=new Float32Array(nT*9),nor=new Float32Array(nT*9),col=new Float32Array(nT*9),h=p.span/2,th=p.th/2;
  const web=pal.web||pal.mantle,arm=pal.arm||pal.mantle,bel=pal.belly||web,rB=z=>Math.max(rAt?rAt(z):0.1,0.045),thru=pal.thru||bel; // thru: the web's underside, seen by the light that comes through it
  const sh=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mixc=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
  // the colours, a grid's point at a time: dark to the tip and the trailing edge, a line at each finger; below pale, dark only at the tip and the edge
  const Ct=[],Cb=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N,v=j/M,rib=i>0&&i<N&&i%2===0?1:0,tip=smooth(0.6,1,u);Ct.push(sh(mixc(web,arm,0.6*tip+0.25*smooth(0.6,1,v)),1.32-0.25*rib));Cb.push(sh(mixc(thru,arm,0.8*tip+0.3*smooth(0.7,1,v)*(1-tip)),1-0.22*rib));}
  const armU=sh(arm,1.05),armD=mixc(arm,bel,0.55);
  let o=0,paint=true; // paint: the first pose writes the colours, in the order it writes the triangles
  const T=(A,a,B,b,C,c,ca,cb,cc)=>{const ax=A[a],ay=A[a+1],az=A[a+2],bx=B[b],by=B[b+1],bz=B[b+2],cx=C[c],cy=C[c+1],cz=C[c+2],ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
    pos[o]=ax;pos[o+1]=ay;pos[o+2]=az;pos[o+3]=bx;pos[o+4]=by;pos[o+5]=bz;pos[o+6]=cx;pos[o+7]=cy;pos[o+8]=cz;for(let q=0;q<9;q+=3){nor[o+q]=nx;nor[o+q+1]=ny;nor[o+q+2]=nz;}
    if(paint)for(let q=0;q<3;q++){col[o+q]=ca[q];col[o+3+q]=cb[q];col[o+6+q]=cc[q];}o+=9;};
  const quad=(A,a,b,c,d,f,ca,cb,cc,cd)=>{if(f){T(A,a,A,b,A,c,ca,cb,cc);T(A,a,A,c,A,d,ca,cc,cd);}else{T(A,a,A,c,A,b,ca,cc,cb);T(A,a,A,d,A,c,ca,cd,cc);}};
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  geo.boundingSphere=new THREE.Sphere(V3(0,p.y,p.z-0.3*h),h*1.15);
  const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;g.add(mesh);
  // the wing laid along the body, and the one stood on: fixed grids of the +x side, made once
  const GF=new Float32Array((N+1)*W1*3),GS=new Float32Array((N+1)*W1*3);
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N,v=j/M,e=(i*W1+j)*3,z=p.z+WING.fz-WING.foldL*Math.pow(u,0.85),r=(rB(z)+WING.gap)*lerp(1,0.55,smooth(0.75,1,u)),a=lerp(-0.45,1.5,v)*(1-0.35*smooth(0.7,1,u));
    GF[e]=r*Math.cos(a);GF[e+1]=r*Math.sin(a)+0.02*(1-u);GF[e+2]=z-0.1*v*(1-u); // the arm on the flank, the web up over the back
    const w=WING.wr,s=u<w?u/w:(u-w)/(1-w),lx=u<w?lerp(p.x+0.1,p.sx,Math.pow(s,0.8)):lerp(p.sx,0.16,Math.pow(s,0.7)),ly=u<w?lerp(p.y,p.sy,s*s):lerp(p.sy,0.12,Math.pow(s,0.55)),lz=u<w?p.z+0.14*Math.sin(s*2.4):lerp(p.z+0.14*Math.sin(2.4),p.z-1.75,s),bz=p.z-1.15*u; // down to the wrist, and back up along the flank
    GS[e]=lerp(lx,0.05,v*(1-0.3*u));GS[e+1]=lerp(ly,rB(bz)+0.05,v*(1-0.45*u))-0.12*4*v*(1-v)*Math.sin(Math.PI*Math.min(1,u*1.2));GS[e+2]=lerp(lz,Math.min(bz,lz),v);}
  const G3=new Float32Array((N+1)*W1*3),GT=new Float32Array((N+1)*W1*6),L3=new Float32Array((RN+1)*3),B3=new Float32Array((nb+1)*3),K=new Float32Array(24),TL=new Float32Array(24);
  const rod=(A,n,r0,r1,f)=>{for(let i=0;i<=n;i++){const a=Math.max(0,i-1)*3,b=Math.min(n,i+1)*3;let dx=A[b]-A[a],dy=A[b+1]-A[a+1],dz=A[b+2]-A[a+2];const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;dx/=l;dy/=l;dz/=l; // a square rod on its edge, along the arm
      const st=Math.abs(dy)>0.92,rx=0,ry=st?0:1,rz=st?1:0;let ex=dy*rz-dz*ry,ey=dz*rx-dx*rz,ez=dx*ry-dy*rx;const m=Math.sqrt(ex*ex+ey*ey+ez*ez)||1,r=lerp(r0,r1,Math.pow(i/n,0.8));ex*=r/m;ey*=r/m;ez*=r/m;const nx=(ey*dz-ez*dy),ny=(ez*dx-ex*dz),nz=(ex*dy-ey*dx),q=i%2*12,x=A[i*3],y=A[i*3+1],z=A[i*3+2];
      K[q]=x+ex;K[q+1]=y+ey;K[q+2]=z+ez;K[q+3]=x+nx;K[q+4]=y+ny;K[q+5]=z+nz;K[q+6]=x-ex;K[q+7]=y-ey;K[q+8]=z-ez;K[q+9]=x-nx;K[q+10]=y-ny;K[q+11]=z-nz;
      if(i)for(let e=0;e<4;e++){const c=(ny>0)===(e<2)?armU:armD;quad(K,12-q+e*3,12-q+(e+1)%4*3,q+(e+1)%4*3,q+e*3,f,c,c,c,c);}}};
  const pose=(q,t)=>{o=0;const T0=t||0,up=Math.max(0,-Math.sin(q.ph)),S=q.stand,fl=1-0.85*clamp(q.k,0,1);
    for(let s=0;s<2;s++){const sx=s?-1:1,kS=clamp(q.k+0.16*Math.max(0,sx*q.rr)*(1-q.k),0,1),wk=S>0?Math.sin(q.walk+s*Math.PI):0,wl=S>0?Math.max(0,Math.cos(q.walk+s*Math.PI)):0;let X=p.x,Y=p.y;
      for(let i=0;i<=N;i++){const u=i/N,c=wingC(p,u),um=(u+Math.max(0,i-1)/N)/2,ku=clamp(kS*(1+0.7*u*(1-kS))+0.34*q.amp*up*smooth(0.15,1,u)*(1-kS),0,1); // drawn in from the tip; on the upstroke a little, as a bird's and a bat's are
        if(i){const a=(p.dih+q.amp*(0.35+0.75*um)*Math.cos(q.ph-1.15*um)+(0.05+0.1*(q.load-1))*um*2-0.1*um*um+0.012*Math.sin(T0*1.3+sx*0.6+um*2))*fl;X+=h/N*Math.cos(a);Y+=h/N*Math.sin(a);}
        const z=wingLE(p,u)+0.55*4*ku*(1-ku)*Math.exp(-Math.pow((u-WING.wr)/0.28,2)),tw=c*(-0.05+0.55*q.amp*u*Math.sin(q.ph-1.15*u)-0.4*q.brake*(1-0.4*u)-sx*0.3*q.rr*u+0.02*Math.sin(T0*2.1+u*3+s*2))*fl;
        for(let j=0;j<=M;j++){const v=j/M,e=(i*W1+j)*3,shv=v*v*c*(0.006+0.03*q.brake+0.07*q.loose)*Math.sin(T0*(17+9*q.loose)-u*8-v*2+s*1.7);
          let x=X,y=Y+v*tw+4*v*(1-v)*c*0.055*(0.5+0.7*q.load)+shv,zz=z-v*c;
          x=lerp(x,GF[e],ku);y=lerp(y,GF[e+1]+0.3*shv,ku);zz=lerp(zz,GF[e+2],ku);
          if(S>0){const sw=Math.sin(Math.PI*Math.min(1,u/(2*WING.wr)))*(1-0.6*v);x=lerp(x,GS[e],S);y=lerp(y,GS[e+1]+0.12*wl*sw,S);zz=lerp(zz,GS[e+2]+0.2*wk*sw,S);}
          G3[e]=sx*x;G3[e+1]=y;G3[e+2]=zz;}}
      for(let i=0;i<(N+1)*W1;i++){const e=i*3,f=e+(N+1)*W1*3;GT[e]=GT[f]=G3[e];GT[e+2]=GT[f+2]=G3[e+2];GT[e+1]=G3[e+1]+th;GT[f+1]=G3[e+1]-th;}
      const hf=(N+1)*W1*3,F=sx>0;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*W1+j,b=a+W1,cc=b+1,d=a+1;quad(GT,a*3,b*3,cc*3,d*3,F,Ct[a],Ct[b],Ct[cc],Ct[d]);quad(GT,hf+a*3,hf+b*3,hf+cc*3,hf+d*3,!F,Cb[a],Cb[b],Cb[cc],Cb[d]);}
      for(let i=0;i<=N;i++)for(let e=0;e<3;e++)L3[i*3+e]=G3[i*W1*3+e];
      rod(L3,RN,p.w*1.45,p.w*0.3,F);
      for(let i=0;i<=nb;i++){const f=i/nb,uf=f*WING.fb*N,i0=Math.min(N-1,Math.floor(uf)),fr=uf-i0,v=0.12+0.88*Math.pow(f,1.3),jf=v*M,j0=Math.min(M-1,Math.floor(jf)),fj=jf-j0,a=(i0*W1+j0)*3,b=a+W1*3; // the second arm, laid in the web
        for(let e=0;e<3;e++)B3[i*3+e]=lerp(lerp(G3[a+e],G3[a+3+e],fj),lerp(G3[b+e],G3[b+3+e],fj),fr);}
      rod(B3,nb,p.w*1.05,p.w*0.25,F);
      // the tail: the fins a squid has at its mantle's end, flat, forked; fanned to brake, twisted against a roll, shut in a dive and on the ground
      const kt=clamp(1-0.75*q.k+0.35*q.brake-0.5*S,0.2,1.35),x1=p.tw*0.5*kt,z0=p.tz+0.16,z1=p.tz-p.tl*(0.85+0.15*q.k),z2=p.tz-p.tl*(0.5+0.35*q.k),dy=-p.tl*(0.45*q.brake+0.07*q.amp*Math.sin(q.ph)-0.12*S)+0.01*Math.sin(T0*2.3),rl=sx*q.rr*0.25;
      for(let f=0;f<2;f++){const y=p.ty+(f?-th:th),e=f*12;TL[e]=0.03*sx;TL[e+1]=y;TL[e+2]=z0;TL[e+3]=sx*x1*0.72;TL[e+4]=y+(dy+rl*x1)*0.5;TL[e+5]=lerp(z0,z1,0.62);TL[e+6]=sx*x1;TL[e+7]=y+dy+rl*x1;TL[e+8]=z1;TL[e+9]=0;TL[e+10]=y+dy*0.7;TL[e+11]=z2;
        const c0=f?bel:sh(web,0.9),c1=f?mixc(bel,arm,0.5):arm;quad(TL,e,e+3,e+6,e+9,F===(f===0),c0,c0,c1,c0);}}
    if(o!==pos.length)throw new Error('webWings: '+o+' of '+pos.length);
    geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;};
  pose(wingQ(),0);paint=false;return {mesh:mesh,pose:pose,pos:pos};}
// The coiled shell of the coilshells: a log spiral of N spheres from R0 to R1 (1.75 turns), banded, spined on the outer whorl if
// asked. Parts pushed to S. Three carries: the Earth read (the yz plane round (cy,cz), the aperture at the mantle: a nautilus); flat
// (v11.8: the xz plane at height cy, a wheel carried level — the person: "sitting flatside on top of the animal"); up (v11.8.2, the
// person's fix: the same wheel stood on its edge, the yz plane, the outer whorl ending forward at height cy and curling up and back
// over the mantle — read from the side, edge-on to the water). The outer whorl ends at the front in both of the new carries.
function coilShell(S,pal,o){
  const N=o.n||22,R0=o.R0||0.12,R1=o.R1||1.0,thMax=1.75*TAU,b=Math.log(R1/R0)/thMax,cy=o.cy!==undefined?o.cy:1.0,cz=o.cz!==undefined?o.cz:-0.4,k=o.k||0.38,flat=!!o.flat;
  for(let i=0;i<=N;i++){
    const th=thMax*i/N,R=R0*Math.exp(b*th),rr=0.08*R1+k*R;
    let x=0,y,z,nx,ny,nz;
    if(flat){const a=th-thMax;x=R*Math.sin(a);z=cz+R*Math.cos(a);y=cy;nx=Math.sin(a);ny=0;nz=Math.cos(a);}
    else if(o.up){const a=th-thMax;z=cz+R*Math.cos(a);y=cy-R*Math.sin(a);nx=0;ny=-Math.sin(a);nz=Math.cos(a);}
    else{z=cz+R*Math.cos(th);y=cy+R*Math.sin(th);nx=0;ny=Math.sin(th);nz=Math.cos(th);}
    S.push(part(G.sph(rr,7,5),x,y,z,i%2?pal.band:pal.shell,{s:flat?[1,0.78,1]:[1.2,1,1]}));
    if(o.spines&&i>N*0.45&&i%2===0)S.push(part(G.cone(rr*0.4,rr*1.6,4),x+nx*rr*1.1,y+ny*rr*1.1,z+nz*rr*1.1,pal.band,{dir:V3(nx,ny,nz)}));
  }
}
// ---------- slowbloods (CLADES, v11.8.4: the ring fused into a point) ----------
// The clade's kit: the ancestral ring of arms kept as a ring of short stiff mouth tentacles closing to a point (st.strike, the
// player's pulse open them; never on their own — v11.8.5, the head must not move by
// itself); the eye ring survives as a ring of small dark eyes round the head, and predators carry two of them forward on lobes of
// the head's flesh, a big binocular pair (v11.8.7: no band); the mouth is rectangular flaps (v11.8.6: 'roof' — top
// 'pair' top and bottom, 'sides' one each side, 'trident' sides and a triangle below, 'square' four), blocky, small, once tentacles;
// the flaps ride the body mesh so they sway with it (v11.8.7); the
// ring's relic in the fins: three at 120° (one dorsal, two ventro-lateral) and a three-lobed tail; chevron rows of small plates
// down the back (scratchy chitin, PLANET); collar vents behind the band. No white teeth: the bite is the petals' inner edges.
// The petal snout at z (the hinge ring, radius r) reaching len forward; n petals; teeth: 'needle' (ridges), 'plate' (a thick inner
// plate: the crusher's vice), 'rake' (the grazer's comb), none. Returns {g, open(k)}: k 0 shut, 1 wide.
function mouthArms(g,pal,z,r,len,n,w,segs,capG){ // capG: where the cap goes (the spec's body frame, so it sways with the hull; the rig stays in g)
  // the mouth: n short stiff tentacles on a ring of radius r at z, converging to a point len ahead at rest (the ring's curve carries
  // each tip to the axis), blooming on the bite. The same chain rig as a ringmouth's arms, stiffer; ringPose every frame from open().
  const rig=armRing(g,n,z,r,len,w,pal.top,segs,-r/len,{ks:150,damp:14,cosMax:0.85,c2:pal.belly,taper:0.68,phase:0.5});for(const c of rig.chains){c.mouth=true;c.dz/=Math.sqrt(1+c.curve*c.curve);}ringPose(rig,0.3,0,0,0);rigRest(rig); // dz (v11.478): the points at rest as far apart as the links hold them, or a petal seen at rest had water between its root and its tip (creatures_spec.js PARTS.limb). mouth (v11.92): physics.js draws these to the struck point on the prey's surface, and only inside the mouth's cone — never to its centre through the head
  // the nose: a rounded cap the tentacles grow out of (the lathe is open at its front, and single-sided: without it you see into the
  // hull between the arms — seen v11.8.8), with the dark mouth at its centre, seen open
  mouthCap(capG||g,pal,z,r,len);
  return {rig:rig,open:(k,t)=>ringPose(rig,k*0.7,0,t||0)};
}
// the petals' nose cap and the dark mouth at its centre, seen open (the mouth style `hole` alone, v11.256: its petals placed as appendages)
function mouthCap(parent,pal,z,r,len){const m=new THREE.Mesh(merge([part(G.sph(r*1.12,8,6),0,0,z-r*0.15,pal.top,{s:[1,1,0.62],c2:pal.belly}),part(G.sph(r*0.55,6,5),0,0,z+len*0.18,pal.mouth||pal.band,{s:[1,1,0.6]})]),MAT);m.userData.still=true;parent.add(m);} // still: the ring's hook does not move it, so it may hold (creatures_spec.js the seat, v11.478)
// A slowblood's fin (v11.NNN; the person, 1 Jan 2027: no "square fins"; of two drawn for the slowbloods they took the webbed one): skin on three rays. Root at y 0, tip at h, its chord along z (ahead +, len at the root), swept
// back by sw of len and narrowing to tip of it; the hind edge hangs slack between the rays; a lens th thick at the root, an edge at the tip. 40 faces. To v11.492 a box
function finWeb(h,len,th,sw,tip){const O=[[0,0.5],[0.34,0.5-sw*0.26],[0.70,0.5-sw*0.62],[1,0.5-sw],[1,0.5-sw-tip],[0.84,0.5-sw*0.80-tip*1.55],[0.66,-0.19-sw*0.50],[0.52,-0.20-sw*0.36],[0.34,-0.34-sw*0.20],[0.16,-0.36],[0,-0.5]].map(p=>[0,p[0]*h,p[1]*len]);
  const M=[[0.0,0.06],[0.34,0.5-sw*0.26-0.34],[0.72,0.5-sw*0.68-tip*0.75]].map((p,i)=>[th*[0.5,0.36,0.18][i],p[0]*h,p[1]*len]),P=[]; // O round the edge from the root's front; M the thickest line, root to tip
  for(const s of [1,-1]){const m=M.map(v=>[v[0]*s,v[1],v[2]]),t=(a,b,c)=>s>0?P.push(...a,...b,...c):P.push(...c,...b,...a);
    t(O[0],m[0],m[1]);t(O[0],m[1],O[1]);t(O[1],m[1],m[2]);t(O[1],m[2],O[2]);t(O[2],m[2],O[3]);t(O[3],m[2],O[4]);t(O[4],m[2],O[5]);t(O[5],m[2],O[6]);t(O[6],m[2],O[7]);t(O[7],m[2],m[1]);t(O[7],m[1],O[8]);t(O[8],m[1],O[9]);t(O[9],m[1],m[0]);t(O[9],m[0],O[10]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;}
// Three fins at 120° (one dorsal at a0=HPI, two ventro-lateral) at z on a body of radius R, each hgt tall and len long (the back's the larger), swept
// back; returns the meshes (rotation.y beats them; the anim phases the ventral pair against the dorsal). Colour c (pal.top).
function finTrio(g,pal,z,R,hgt,len,c){const out=[];for(let i=0;i<3;i++){const a=HPI+i*TAU/3;const Gi=new THREE.Group();Gi.position.set(0,0,z);Gi.rotation.z=a-HPI;g.add(Gi);
  const m=new THREE.Mesh(merge([part(finWeb(hgt*(i?1.25:0.85),len*(i?1:0.9),R*0.12,i?0.95:1,0.16),0,R*0.84,-len*0.05,c||pal.top,{c2:pal.belly})]),MAT);Gi.add(m);m.userData.i=i;out.push(m);}return out;}
// The three-lobed tail: parts pushed to T (the tail mesh's parts) at z, one up and two down and out.
function tailTrio(T,pal,z,hgt,len,c){for(let i=0;i<3;i++){const a=HPI+i*TAU/3;T.push(part(finWeb(hgt*1.08,len*1.05,hgt*0.1,1.25,0.14),0,0,z+len*0.25,c||pal.top,{r:[0,0,a-HPI],order:'ZXY',c2:pal.belly}));}}
// Chevron rows down the back: paired low scales in a ^, half sunk in the skin (v11.NNN: blocks stood on it), from z0 to z1, spaced ds, on a body of radius rAt(z) (the lathe profile).
function chevrons(P,pal,z0,z1,ds,rAt,sz){for(let z=z0;z>z1;z-=ds){const r=rAt(z);if(r<0.05)continue;for(const sx of [1,-1])P.push(part(G.box(sz*1.1,sz*0.16,sz*1.25),sx*r*0.3,r*0.885,z,pal.plate||pal.band,{r:[0.1,sx*0.35,-sx*0.38]}));}}
// the radius of a lathe profile [[r,z],...] at z (linear between points; the profiles run from the tail to the nose)
function profR(prof){return (z)=>{for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i];if(z>=a[1]&&z<=b[1])return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));}return 0;};}
// ---------- the roster's new species (PLANET.md, Sep 2026) ----------
// Builders only: stats, roles and envelopes come when each is placed (creatures_defs.js). Authored in metres at s=1 so the
// numbers read as sizes. The action states every anim reads, so the bestiary and later the AI drive them the same way:
// st.tell (0..1: the hydraulic tell before a strike — limbs cock, eyestalks rise, the body swells), st.strike (0..1: the strike,
// the bite, the tail flick, the drop), st.jet. A builder with no strike ignores them. Geometry language by clade (PLANET):
// hingeshells are boxes and cones with the joints showing (trunk/leg), slowbloods lathes, ringmouths spheres and chains.

// A jointed trunk (hingeshells): n plates from z0 (front) back to z1, width w(u) and height h(u) (u 0 at the front, 1 at the
// back), each a box with a narrower joint box in the joint colour behind it. y(u): the centreline height. Parts pushed to P.
function trunk(P,pal,n,z0,z1,w,h,y,tilt){const L=(z0-z1)/n;for(let k=0;k<n;k++){const u=(k+0.5)/n,z=z0-(k+0.5)*L,ww=w(u),hh=h(u),yy=y?y(u):0;P.push(part(G.box(ww,hh,L*0.78),0,yy,z,pal.top,tilt?{c2:pal.belly,r:[tilt(u),0,0]}:{c2:pal.belly}));
  if(k<n-1){const uj=(k+1)/n;P.push(part(G.box(ww*0.8,hh*0.8,L*0.34),0,tilt?y(uj):yy,z-L*0.5,pal.joint,tilt?{r:[tilt(uj),0,0]}:undefined));}}} // tilt (v11.246, the spine): a bent trunk's plates and joints pitch along it, each joint on the bend where it falls
// Two solids of a hull that do not meet, joined (v11.478): a box in the joint colour from inside the one to inside the other, narrower than either, as
// the joints between a trunk's plates are. a, b: {y, z, w, h, l} boxes on the midline; b may be round (an ellipsoid). Nothing where they meet already
function neck(P,pal,a,b){
  const c=(v,m,r)=>Math.max(m-r,Math.min(m+r,v)),qy=c(b.y,a.y,a.h/2)-b.y,qz=c(b.z,a.z,a.l/2)-b.z; // a's nearest to b's middle
  if(b.round?Math.pow(qy*2/b.h,2)+Math.pow(qz*2/b.l,2)<0.7:Math.abs(qy)<b.h/2&&Math.abs(qz)<b.l/2)return;
  const top=Math.min(a.y+a.h/2,b.y+b.h/2),bot=Math.max(a.y-a.h/2,b.y-b.h/2),sg=a.z>b.z?1:-1,in_=o=>o.l*(o.round?0.3:0.35),z0=b.z+sg*in_(b),z1=a.z-sg*in_(a),lv=top-bot>0.3*Math.min(a.h,b.h); // level where their heights overlap, else from the one's middle to the other's
  const w=0.8*Math.min(a.w,b.w),h=0.8*(lv?top-bot:Math.min(a.h,b.h)),y0=lv?(top+bot)/2:b.y,y1=lv?y0:a.y,d=V3(0,y1-y0,z1-z0);
  P.push(part(G.box(w,h,d.length()),0,(y0+y1)/2,(z0+z1)/2,pal.joint||pal.top,{r:[Math.atan2(y0-y1,z1-z0),0,0]}));
}
// A side's legs swung as one mesh, every one at its own hip (v11.478): the hips are a line along the body at (±x, y), and the swing fore and aft is a
// shear — each point goes by its height under the hips — so no hip moves and no foot leaves the ground it stands on; turned about the body's axis, as to
// v11.478, the hips of the cinder's fore and hind legs went up and down out of its side. up: the turn about the hips' line (the hook's drop). The mesh's
// place (the seat's) is kept in its position
function legSwing(m,x,y,up,k){const e=m.matrix.elements,p=m.position,hx=m.userData.sx*x,c=Math.cos(up),s=Math.sin(up);m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;
  e[0]=c;e[1]=s;e[2]=0;e[4]=-s;e[5]=c;e[6]=k;e[8]=0;e[9]=0;e[10]=1;e[12]=p.x+hx-c*hx+s*y;e[13]=p.y+y-s*hx-c*y;e[14]=p.z-k*y;}
// A two-segment leg (hingeshells): the hip at (x,y,z), the knee at hip+(kx,ky,kz) with a joint knob, the foot at hip+(fx,fy,fz);
// w thick. hook: a claw of that length curving from the foot toward -y.
function leg(P,pal,x,y,z,kx,ky,kz,fx,fy,fz,w,hook){
  const u=V3(kx,ky,kz),ul=u.length(),col=pal.leg||pal.top;P.push(part(G.box(w,ul,w),x+kx/2,y+ky/2,z+kz/2,col,{dir:u}));
  P.push(part(G.sph(w*0.72,5,4),x+kx,y+ky,z+kz,pal.joint));
  const v=V3(fx-kx,fy-ky,fz-kz),vl=v.length();P.push(part(G.box(w*0.75,vl,w*0.75),x+(kx+fx)/2,y+(ky+fy)/2,z+(kz+fz)/2,col,{dir:v}));
  if(hook){const hx=x+fx,hy=y+fy,hz=z+fz,d=V3(-Math.sign(fx)*0.3,-1,0.15);P.push(part(G.sph(w*0.6,5,4),hx,hy,hz,pal.joint));P.push(part(G.cone(w*0.55,hook,4),hx+d.x*hook*0.45,hy+d.y*hook*0.45,hz+d.z*hook*0.45,col,{dir:d}));}
}
// A row of swimming flaps down one side (the paddlers): flaps k0, k0+every, ... of n along the body from z0 (front) to z1 (back),
// out to `len` at the widest (a hump: shorter at both ends), `w` wide, `th` thick, swept back by `rake`; hw(u) is the body's
// half-width there so every root is inside the body. One mesh pivoted on the body's side at (sx*px, py, 0): rotation.z beats
// it, the caller phases its siblings for the metachronal wave. Returns the mesh.
function flapRow(g,pal,n,k0,every,sx,px,py,z0,z1,len,w,th,rake,hw){
  const P=[],a=sx*rake;
  for(let k=k0;k<n;k+=every){const u=(k+0.5)/n,z=z0+(z1-z0)*u,L=len*(0.5+0.5*Math.sin(u*Math.PI)),r=hw(u,z)-px,e=Math.max(0.1,r/Math.cos(a)),X=sx*(L+0.1-e)/2; // e: in from the side to the hinge (v11.478; 0.1 before), so the beat turns the root in the body instead of lifting it out
    P.push(part(G.box(L+0.1+e,th,w*(0.75+0.25*Math.sin(u*Math.PI))),sx*r+X*Math.cos(a),0,z-X*Math.sin(a),pal.flap,{r:[0,a,0],c2:pal.belly}));}
  const m=new THREE.Mesh(merge(P),MAT);m.position.set(sx*px,py,0);m.userData.sx=sx;m.userData.ph=k0/every;g.add(m);return m;
}
// the flap wave: three phases down each side, damped when still
function flapWave(flaps,ph,amp,spd){const k=0.35+0.65*Math.min(1,spd);for(const m of flaps)m.rotation.z=m.userData.sx*amp*k*Math.sin(ph-m.userData.ph*2.1);}

// ---------- hingeshells (CLADES, v11.9: the ring sequenced and armoured) ----------
// The clade's kit, on top of trunk/leg/flapRow: `valves` — the bivalved carapace hinged at the midline along the back (the clade's own
// thing and its name), two plates raised when swimming or walking so the flaps and legs clear it, clamped shut on the tell and (later)
// through the moult; pale inside (the joint colour), so opening them shows. `comb` — a rake of rigid plates on the front of the shield
// in place of antennae (the clade has none): the sensing organ. `mouthRing` at the front (`front`), the ancestral ring of plates.
// Stalked eyes that never track, plus a rim row where the shield has an edge.
function valves(g,pal,z0,z1,w,y,th){
  const L=z0-z1,zc=(z0+z1)/2,out=[];
  for(const sx of [1,-1]){const Gi=new THREE.Group();Gi.position.set(0,y,zc);g.add(Gi);Gi.userData.sx=sx;
    Gi.add(new THREE.Mesh(merge([part(G.box(w/2,th,L),sx*w/4,0,0,pal.valve||pal.top,{c2:pal.joint})]),MAT));out.push(Gi);}
  return {set:(k)=>{for(const Gi of out)Gi.rotation.z=Gi.userData.sx*k;}};
}
function comb(P,pal,x,y,z,n,w,len){for(let i=0;i<n;i++){const u=n>1?i/(n-1)-0.5:0;P.push(part(G.box(len*0.14,len*0.3,len),x+u*w,y-len*0.15,z+len*0.45,pal.joint,{r:[0.55,u*0.7,0]}));}}
// The mouth of the anomalocarids: a ring of plates at (0,y,z), radius R — facing down (under the head), or forward (front: on the
// head's face, the axis z).
function mouthRing(P,pal,y,z,R,front){ // the plates in a cup (v11.478: in a ring open at both ends, which showed the water through itself wherever it stood proud of the head, and round a proboscis hung on nothing)
  if(front){P.push(part(G.pit([R*1.1,R*0.175],R*0.9,14,true),0,y,z,pal.belly,{r:[HPI,0,0]}));for(let i=0;i<14;i++){const a=i/14*TAU;P.push(part(G.box(R*0.2,R*0.28,R*0.7),Math.cos(a)*R*0.62,y+Math.sin(a)*R*0.62,z+R*0.15,pal.joint,{r:[0,0,a]}));}return;}
  P.push(part(G.pit([R*1.1,R*0.175],R*0.9,14,true),0,y,z,pal.belly,{r:[Math.PI,0,0]}));for(let i=0;i<14;i++){const a=i/14*TAU;P.push(part(G.box(R*0.28,R*0.2,R*0.8),Math.cos(a)*R*0.62,y-R*0.1,z+Math.sin(a)*R*0.62,pal.joint,{r:[0,HPI-a,0]}));}
}
// The remaining hand builders went in v11.25: every species of the roster is a spec in creatures_spec.js (SPECS); the kit above is what
// they compile from. The old builders are kept out of the repo (a session copy served test/ident.js).
