// atmosphere.js — the sea surface, the sky, marine snow, fog and light by medium/biome/depth, HUD
// ---------- the surface ----------
// One mesh, both faces. A non-uniform grid (dense under the camera, coarse far out) displaced in the vertex shader by the
// same wave sum the physics uses. Flat-shaded Phong so the facets catch the sun. The look is chosen by the *face* (v11.42: the top
// face is the topside, the back face the underside — since the mesh writes depth and is a height field, a ray from air only ever
// meets a top face first and a ray from water a back face, so the face is the medium the ray is in; v8.3–v11.41 chose by the camera's
// medium (uUnder), which the split camera cannot use — with the eye at the line the top half of the view is air and the bottom water in one
// frame). uUnder stays for one case: a back face seen with the camera in air (v11.5, below). Since v11.5 the
// mesh writes depth, so a crest's front slope hides the slopes behind it, and a back face seen with the camera in air — the
// inside of a wave, from a camera in a trough looking through a crest — is drawn as the water body, opaque and dark, not as the
// far surface's underside in sky colour (the pale ceiling with a hard edge at the crest line that v11–v11.4 chased). Seen from above: teal, Fresnel toward the sky at grazing angles, foam at the crests. Seen from below: the
// facet normal is flipped so sunlight reads as coming through; inside Snell's window (the ~48° cone overhead) the sky
// comes through — since v11.43 the sky itself, the eye refracted through each facet into a reduced copy of the sky shader (skyLite:
// the gradient, the sun's aureole, disc and glare, the moon, the deck's shade; WATER.md B — v11.49: the clouds themselves (the slice deck, struck v11.90 for the volume) and cirrusA
// refracted per facet, in place of the deck's mean shade, and the sun's disc and sharp glare drawn once from the *mean* surface rather than through
// every facet, which put a little bright circle on each facet that flickered as they turned; the person, 14 Sep: "I can't see the skybox", "in the bin"), so the sun wobbles facet by facet and a
// sunset or a moon comes through the window; past the critical angle the horizon's colour, and the window is still widened to a soft
// 15–50° band, the person's look since v11.7, blending into the mirror; outside it the surface is a
// total-internal-reflection mirror of the water below, so it takes the veil's colour (fogColor, the veil at the camera)
// and the underwater horizon is one colour whether you look at the surface, the far floor or the dome. The mesh follows
// the camera, snapped to the finest spacing so the tessellation doesn't swim.
// The topside's body (v11.42, WATER.md item 3): the water's own colour is the column's, painted by the two-segment fog on what is beneath (scene.js), so the surface
// itself keeps only SURF_BODY of its dark diffuse at normal incidence (0.66 to v11.41 — the shallows wore the deep's teal), the Fresnel sky to 1.0 at grazing, and the foam opaque.
// v11.461 (WATER.md Part 8): and that share × the plankton's tint of the place (scene.js cropT), as UPWELL has been since v11.82.1. To v11.455 it was the one teal everywhere, over a green bloom too:
// at the person's spot the column under it was hue 105 to 118°, 114 to 122° from under the water, and 137 to 161° through the body, before the sky was added. In poor water the tint is 1: the open sea moves by under 1 of 255.
const SURF_BODY=0.22;
// The mirror as what it reflects (v11.172, WATER.md Part 5 items 1 and B; the person, 17 Nov 2026: "sounds about right"). Outside the window the underside shows, by total
// internal reflection, the light coming *up* at the mirrored angle — the dimmest light in the sea — so it is darkened as the fog darkens a downward ray seen from the air
// (UPWELL): by `dn` with the reflected ray straight down, nothing at grazing, the full darkening once the ray points `full` (its −y) down; and the underside's own dim
// diffuse, lit by the sun from above, is dropped (with the veil it made the surface 1.8× the level water from 4 m under, seen: a lit ceiling to the horizon, the
// person's "unrealistically large ceiling"). The window stays the one bright thing overhead; at grazing the mirror is the level veil and fades into it. `dim mirror`
// on the effects list (uMirK 0: as before).
const MIRROR={dn:[0.42,0.40,0.55],full:0.7};
// The horizon in the window's rim (v11.174, WATER.md Part 5 items 2 and D; the person, 17 Nov 2026: "physical version first"). The window shows the frame straight
// through each facet (v11.50–51, the person's "through a shader"), the sky within ~40–60° of the zenith, so it never showed the horizon — and a sunset is all within
// 10° of the horizon: from 4 m under, a pink-orange sunset was a dark blue-grey. A real window squeezes the whole sky into 97°, the horizon at its rim. Here only
// the rim: the eye refracted out through the facet (Snell, water to air, 1.33) — the horizon past the critical angle — and near that angle the sky that way (skyLite2,
// no disc — the sun's disc through every facet was "in the bin", 14 Sep) over what the facet shows, by `k`, faded to nothing either side of the critical angle so the
// rim is soft and the dim mirror (v11.172) meets it without an edge: the band is laid in the eye's angle to the facet (RIM_C ± `out`/`in`), not the refracted ray's height. Pale at noon; at dusk the glow, the low sun's light and the pink, the facets turning it.
// `window rim` on the effects list.
const RIM={k:0.6,out:0.10,in:0.30},RIM_C=Math.sqrt(1-1/(1.33*1.33)); // k: the strength; the band in the cosine of the eye's angle to the facet, `out` outside the critical angle (RIM_C, cos 48.8°: the horizon held there, past it) and `in` inside it — v11.174's first cut weighed by the refracted ray's height and drew a thin hard ring (seen): near the critical angle the sky's last 10° squeeze into a degree
// The window's detail by the water between (v11.174, WATER.md Part 5 items 6 and E). In water forward scattering blurs a picture long before it dims it: a diver
// sees clouds through the window only in the top ten or twenty metres, then a soft bright disc with the sun a blurred spot, then a glow without an edge. Here
// the frame through the window (and the rim) is mixed toward the sky's smooth light in a direction pulled `pull` of the way to the zenith (skyLite2 without
// the disc: the gradient and the sun's broad glow, and the sun as a blurred spot) by 1 − exp(−distance/`L`): ~15% at 4 m, 70% at 30, 96% at 80. `window depth` on the effects list.
const WIN_DET={L:25,pull:0.35,spot:0.6,n:40}; // spot, n: the sun's blurred spot in the window's light, toward the refracted sun (SUN_W), its strength by the beam's share and its width (cos^n: ~10° to half)
// The topside's reflection (v11.45, WATER.md Part 3 / item J): the sky in the reflected direction (skyLite, scene.js — the dome's own sky, the sun's disc and glare in
// it), weighted by the Fresnel term as before, in place of one constant (uSkyR, 0.85·horizon + 0.2·zenith, v11.3–v11.44) for every direction. Near the feet the sea
// reflects the zenith, far off the horizon: the reflection gradient a sea has from any height. The direction follows the *facet* by REFL_FACET (1: the facet;
// 0: the mean surface): a facet's tilt swings the reflected ray by twice its slope, so a front and a back slope of the swell reflect sky 8° apart — a tone step
// where the sky's gradient is steep (near the horizon) and nothing where it is flat (overhead): facets from above that strengthen with distance, the rows
// converging to the horizon, and at grazing a sea that reflects the sky a few degrees up — darker than the horizon's haze band, the dark sea line under a pale
// sky (the person, 14 Sep: facets yes; the line's side my call — the natural one). The Fresnel *weight* stays on the mean normal (vNup, v11.7): the wedges
// from just above the water were the weight swinging, not the direction.
const REFL_FACET=1.0,REFL_GRAZE=[0.12,0.35],WIN_T=0.7,WIN_LO=0.35,WIN_HI=0.8; // WIN_* (v11.50; v11.51 narrowed the band from 0.05–0.8 to 0.35–0.8 — the window was full to 37° off the facet and only gone at 87°, so from 14 m under the whole ceiling was one flat sky; now full to 37°, gone by 70°, the physical 49° rim softened outward rather than the snowglobe's): the underside's translucency looking straight up (the sky's share of the pixel) and the band of the facet's cosine to the eye over which it goes from nothing to full — the naive window, no critical angle // REFL_GRAZE: the cosine (of the view to the mean surface) below which the Fresnel weight is the mean surface's and above which it is the facet's — 7° to 20° of depression
// Light through the crests (v11.165, WATER.md Part 4 item 3: the person's order of 17 Nov 2026, after the colour by channel). A wave's top is a few metres of water
// and thin: with the luminary low behind it, its light goes in at the back, through, and out of the face turned to the eye, coloured by the water it crossed —
// the green-teal glow along the crests toward a low sun that Sea of Thieves builds from the view angle, the sun's direction and a mask of the wave peaks, and
// Crest from a sun-falloff knob. Here: the luminary's beam (`uGlint`'s colour and level, × the cloud over the player as the beam is) × what the water it crossed
// passes (`K`, `s`, below) × `k` × the water's forward scattering toward the eye (a Henyey–Greenstein lobe, `g` 0.8 —
// sea water's is ~0.9 — relative to an even spread, capped at `cap`: ~4 looking 25° off the luminary, ~1 at 45°, so a high sun is never behind a crest and a
// low one is; this lobe is why the glow is bright at all — v11.165's first cut used cos⁴ and on this gentle swell came to 1/255, seen) × the crest (`h`: the
// wave's height over its amplitude, from h[0] to h[1]) × the facet less where it faces the light × the
// share the facet itself transmits (its own Fresnel, not the mean surface's R, which is near 1 at the grazing angles crests are seen at) and no foam. Topside only — from below the window already shows the light above the crest. `crest light` on
// the effects list. On the flat facets each crest lights face by face: a row of lit panes along the swell.
// `k` 2 is a look, not a measurement (seen headless toward a sun 21° up, the clock frozen and the switch flipped): a rough single-scatter estimate (σs ~0.03–0.3 /m
// over ~2 m of crest) puts it near 0.1–0.5, which on this gentle swell (steepness 0.07) is 1–3 levels of 255 — nothing; at 1 a hint, at 2 a band of teal light
// in the swell toward the sun, at 4 a painted stripe. The slider under `crest light` (`crestK`, 0–2) scales it.
// v11.NNN (the colour audit): the colour is the water's own where it is. To v11.498 it was one green for every sea, `col` (0.16, 0.62, 0.52) at `k` 2, and over a blue sea (hue 237) a crest was the
// most saturated thing in sight, mint: hue 176, OKLab chroma 0.13. What a few metres of clear sea pass (Pope & Fry's absorption, Morel's scattering, 0.1 mg/m³): `K`, by channel and metre on the
// screen's scale, 3 m a pale sea-green, 10 m a strong turquoise, never the two at once. `s`: the metres the light crosses at a crest's foot and at its top, so it is palest where the water is thinnest.
// × the plankton's tint of the place (cropT: the body's own, SURF_BODY), so a bay's crest is green and the open sea's is not, and × its mean: fed water scatters the beam out of the crest before it is through. `sky`: the share of the crest's light that is the sky's, not the beam's.
// `knee`: ÷ √(1 + (knee × its strongest channel)²), so a faint crest is as it was and a strong one never more than a third of white: toward a sun 10° up over fed water it was a strip of neon green (hue 148, chroma 0.15, behind the columns).
// `low` (v11.374): all of it with the luminary over sin 0.3 (17°), a third at 6°, where the whole swell toward the sun lit up emerald under an orange sky (seen).
const CREST={K:[0.20,0.032,0.016],s:[9.0,2.5],k:1.0,knee:3.0,sky:0.1,g:0.8,cap:12.0,h:[0.0,0.6],low:[-0.02,0.30]};
// The shore's foam (v11.169, WATER.md Part 4 item 4: Wind Waker's white lines that follow the coast and travel in, made of what the surf is). The surf's foam to
// v11.168 was the breaking excess on the floor map (vBrk: ~36 m texels, blurred over ~70 m) — a band along the shore, nothing at the beach's own scale. Here a
// near map of the ground (NEAR_F: the loaded 5×5 cells' own fine ground, what the terrain mesh is built from (v11.400; their 4.5 m grids to v11.398), 481² texels at 2.2 m, the ground
// from H[0] to H[1] m in a byte; rebuilt when the player changes cell or a cell loads) gives the water's depth d under each fragment of the surface, and its slope m.
// Two foams from it, both × the place's wave height (the swell × the place's energy, the chop × the wind; vDw.y, far.js wmFill): the line at the water's edge
// (d under `edge` + the run-up, which swings with the swell's period — the swash), and the bores in the surf zone (d under the breaking depth H/0.78, faded by
// `zone`): a broken wave runs in as a bore at √(g·d), so its crest reaches a point at phase ω·t − 2ω·√d/(m·√g) — the shallow-water wave's own travel time up a
// slope m — which bunches the lines as the water shoals and bends them to the depth contours, as refraction bends real breakers; each line sharp at its front and
// decaying behind it (`tail`), broken by a value noise (`brk`). ω the longest swell's (9.8 s). Topside, and a paler patch from below. `shore foam` on the effects
// list, its strength `shoreK`.
const SHORE={H:[-12,4],edge:0.12,run:0.15,flat:[0.02,0.1],slope:[0.02,0.07],zone:[0.7,1.3],lw:1.2,trail:0.6,brk:[0.30,0.62],k:0.9,dmax:6.0,dry:[-0.30,-0.08],surf:[0.5,1.6,1.2,2.0],lace:[0.03,0.07]}; // surf (v11.387): the true depths a breaker stands in, from a least to where the sea that is running breaks (times its H/0.78): the waves' own (waveBrk) is by the floor map, 36 m to a texel and 4 m to a step, and stood whole in a pool a foot deep inside a bar and in the channel beside it // slope: the bores only where the floor rises (v11.169, seen: over a 2–3 m flat — all inside the breaking depth — the lines traced every bump of the depth like a contour map); mMin: the least slope the phase takes
// (its map of the ground is the reach's since v11.476: reach.js, the same points, in half floats)
// The foam's look (v11.316; the person, 11 Dec 2026: "a sortof cyan-blue that ought to be the white foamy characteristic. Also, foam is created just for
// being close to the surface"). Seen at the start's shore, before: the bores a translucent grey sheet over the whole shallow flat, pulsing once a swell
// period, and streaks of it on the teal further out. Three causes:
//  - the amount was the foam's alpha and its share of the colour as it came, so foam under 0.5 let the teal through, and its light was the sky's
//    alone (uWin). Now its amount goes through FOAM_COV (none under the first, whole over the second) and it is lit by the sky and the luminary over
//    it (uGlint × FOAM_SUN × the luminary's height): white, in the sun;
//  - the bores' phase was the travel time on a plane slope (√d / m, m the local slope): on a bumpy flat m and d barely change, so the whole flat
//    took one phase and foamed at once. A bore is now a front at a depth that falls from the zone's outer edge to the shore over a swell period
//    (df), a line SHORE.lw m wide whatever the slope (its width in depth is m × lw: on a dead flat, none), sharp on the shore side and trailing
//    foam seaward (SHORE.trail), the along-shore noise staggering it;
//  - the line at the water's edge was a depth (to 0.18 m + half the wave's height): on a flat, the whole flat. Now 0.12 m + SHORE.run of the wave's
//    height, and its depth narrows with the floor's slope under SHORE.flat[1] (to SHORE.flat[0] of it): a flat awash is glassy water, not foam
const FOAM_COV=[0.15,0.55],FOAM_SUN=0.6;
const SHORE_U=new THREE.Vector4(0,0,0,0),EDGE_U=new THREE.Vector2(0,0),EDGE_LIFT=0.15,SHEET_U=new THREE.Vector2(0,0),SHORE_LIFT=[3,8]; // SHORE_LIFT (v11.476): m between the sheet's points over which it stops riding a wave's run: far off, a triangle from the sea to the sand would lift the water off the shore between
const SH_W0=(()=>{let b=WAVES[0];for(const w of WAVES)if(w.L>b.L)b=w;return b.w;})(),SH_SW=WAVES.reduce((a,w)=>a+(w.L<20?0:w.A),0),SH_CH=WAVES.reduce((a,w)=>a+(w.L<20?w.A:0),0),SH_GL=WAVES.reduce((a,w)=>a+w.A*w.g,0)/SH_SW;
function nearBuild(){if(wayBuild(cellOf(player.pos.x),cellOf(player.pos.z),!WAY.on)){wayEdge();wayPools();}arrStep(false);} // reach.js: a few thousand points a frame, the first one whole
const SHN_GLSL='float shHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+
  'float shNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(shHash(i),shHash(i+vec2(1.0,0.0)),f.x),mix(shHash(i+vec2(0.0,1.0)),shHash(i+vec2(1.0,1.0)),f.x),f.y);}\n'; // a hash and a noise of the plane, 0 to 1, with no derivatives in them
const SHORE_GLSL=REACH_U+arrGLSL()+'uniform vec4 uShore;float dryK=1.0;\n'+
  'float nfH(vec2 p){return texture2D(uReach,(p-uReachO.xy)*uReachO.z+uReachO.w).r*'+RCH.enc[1].toFixed(1)+'+('+RCH.enc[0].toFixed(1)+');}\n'+
  SHN_GLSL+
  'float shoreD(vec2 p,float y,float fd){vec2 uv=(p-uReachO.xy)*uReachO.z+uReachO.w,e=min(uv,1.0-uv);float k=smoothstep(0.01,0.08,min(e.x,e.y));return k>0.0?mix(fd,y-nfH(p),k):fd;}\n'+ // v11.387: the true depth here, off the cells' own grid, going over to the floor map's (fd) at their edge. No water over ground that stands out of it. The surface used to be drawn there, whole and white (the edge's foam at a depth under nothing), and the ground was trusted to hide it: from the air the ground is the coarser far one (scene.js FAR_TWIN) and does not
  'float shoreSurf(float b,vec2 p,float d,float t,float en){if(b<=0.0)return 0.0;float db=2.0/0.78*('+SH_SW.toFixed(3)+'*(0.5+0.5*en)*(1.0+'+SH_GL.toFixed(3)+'*max(uChop-1.0,0.0))+'+SH_CH.toFixed(3)+'*min(uChop,1.0)*en);'+ // v11.387: a breaker's foam, torn, and only where the water is of a depth to break one
    'return b*smoothstep('+SHORE.surf[0].toFixed(2)+','+SHORE.surf[1].toFixed(2)+',d)*(1.0-smoothstep(db*'+SHORE.surf[2].toFixed(2)+',db*'+SHORE.surf[3].toFixed(2)+',d))*(0.30+0.85*shNoise(p*0.19+vec2(t*0.05,0.0))+0.45*shNoise(p*0.71-vec2(0.0,t*0.09)));}\n'+
  arrLeadGLSL()+'float shoreFoam(vec2 p,float y,float t,float en){'+(ARR_GL?'float pw=max(fwidth(p.x),fwidth(p.y));':'')+'if(uShore.x<=0.0||(vSpace<-0.5&&vSpace>-1.5))return 0.0;vec2 uv=(p-uReachO.xy)*uReachO.z+uReachO.w;if(uv.x<0.01||uv.y<0.01||uv.x>0.99||uv.y>0.99)return 0.0;'+
  'float g=nfH(p),d=y-g;if(d>'+SHORE.dmax.toFixed(1)+')return 0.0;float e='+STEP.toFixed(3)+';float m=length(vec2(nfH(p+vec2(e,0.0))-g,nfH(p+vec2(0.0,e))-g))/e;'+
  'float A='+SH_SW.toFixed(3)+'*(0.5+0.5*en)*(1.0+'+SH_GL.toFixed(3)+'*max(uChop-1.0,0.0))'+(ARR_GL?'*arrLong()':'')+'+'+SH_CH.toFixed(3)+'*min(uChop,1.0)*en'+(ARR_GL?'*arrS':'')+';float H=2.0*A,db=H/0.78,dd=max(d,0.0);'+
  'float brk=smoothstep('+SHORE.brk[0].toFixed(2)+','+SHORE.brk[1].toFixed(2)+',shNoise(p*0.35+vec2(t*0.07,-t*0.05)));'+
  'float fr=fract('+(SH_W0/(2*Math.PI)).toFixed(5)+'*t+0.13*shNoise(p*0.06)),df=db*'+SHORE.zone[1].toFixed(2)+'*(1.0-fr),w=max(m,0.004)*'+SHORE.lw.toFixed(2)+',x=(dd-df)/w;'+
  'float lead=(x<0.0?exp(-4.0*x*x):exp(-'+SHORE.trail.toFixed(2)+'*x))*smoothstep(0.0,0.08,1.0-fr)*mix(0.35,1.0,brk)*smoothstep('+SHORE.slope[0].toFixed(3)+','+SHORE.slope[1].toFixed(3)+',m);'+
  'float zn=smoothstep(db*'+SHORE.zone[1].toFixed(2)+',db*'+SHORE.zone[0].toFixed(2)+',dd)*min(H/0.3,1.0),band=lead*zn;'+(ARR_GL?'if(arrM>0.0&&zn>0.0)band=mix(band,arrLead(p,t,dd,H,pw,zn),arrM);':'')+ // v11.491: on the crest that is there, not at a depth (arrive.js)
  'float run=0.5+0.5*sin('+SH_W0.toFixed(4)+'*t);'+(ARR_GL?'run=arrRun(p,t,run,1.0);':'')+'float edge=(1.0-smoothstep(0.0,('+SHORE.edge.toFixed(2)+'+'+SHORE.run.toFixed(2)+'*H*run)*clamp(m/'+SHORE.flat[1].toFixed(3)+','+SHORE.flat[0].toFixed(2)+',1.0),max(reachQ,dd)))*mix(0.5,1.0,brk)*(0.4+0.6*min(H/0.4,1.0));if(edge>0.0&&m<'+SHORE.lace[1].toFixed(3)+')edge*=mix(smoothstep(0.52,0.80,0.6*shNoise(p*0.33+vec2(t*0.06,-t*0.04))+0.4*shNoise(p*1.1)),1.0,smoothstep('+SHORE.lace[0].toFixed(3)+','+SHORE.lace[1].toFixed(3)+',m));'+ // v11.387: over a flat a few cm under, the edge is the whole flat: torn there, or a bar awash is a white slab
  'return clamp(max(band*'+SHORE.k.toFixed(2)+',edge),0.0,1.0)*uShore.x;}\n';
// The gale's foam (v11.383). The whitecaps by steepness (v11.46) went at the person's word (v11.50.2: sparkles from below, and gone from above too), and the trades' sea has none still. A gale's
// sea is not itself without: at 20 m/s about a twelfth of it is white. Two things, both only over SEA_CHOP 1 and only from above: the caps, torn patches where a crest is high, left on the water as the
// crest goes on, tens of metres long and ragged at every size down to a decimetre; and the streaks, foam the wind has drawn out into lines along its own way (WMO, Beaufort 8: "well-marked streaks").
// p in the wind's frame, both noises fading to their mean where they are finer than the pixel (fwidth), so far off it is a paler sea, not a glitter.
// The lace: three ridged noises, each turned off the last and pushed about by a slow one, so no grid shows (a first cut on straight ones was a woven cloth); `c` is how much of the water is covered
// there, solid where it is high, threads where it is low. Behind land there is as much of it as of the short waves (arrS, arrive.js; v11.491): in a gale off a lee beach the streaks stood out from the shore, and the wind had had a hundred metres of water to raise them in.
const GFOAM={cap:[0.61,1.05],most:0.68,streak:0.42,mean:0.05,deep:[0.50,1.75],sky:[0.66,1.10]}; // most: the caps never whole, foam is holes too; deep, sky: the body's light and the mirrored sky's in the troughs and on the crests of a gale's sea (a trough sees its walls for half its sky; light comes through a crest)
const GFOAM_GLSL='float gn(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));return mix(shNoise(p),0.5,smoothstep(0.4,1.1,w));}float gr(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));return mix(1.0-abs(2.0*shNoise(p)-1.0),0.5,smoothstep(0.4,1.1,w));}\n'+
  'float galeFoam(vec2 p,float t,float h,float en){float g=clamp(uChop-1.0,0.0,1.0)*en'+(ARR_GL?'*arrS':'')+';if(g<0.01)return 0.0;vec2 q=vec2(dot(p,vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')),dot(p,vec2('+(-WA1).toFixed(5)+','+WA0.toFixed(5)+')));'+
  'vec2 w=vec2(shNoise(q*0.11+3.1),shNoise(mat2(0.8,0.6,-0.6,0.8)*q*0.13+9.7))-0.5,q1=q+7.0*w,q2=mat2(0.74,0.67,-0.67,0.74)*(q+3.2*w),q3=mat2(0.26,0.97,-0.97,0.26)*(q+1.6*w);'+
  'float l1=gr(q1*vec2(0.20,0.29)+vec2(-t*0.06,0.0)),l2=gr(q2*0.62+vec2(0.0,t*0.05)),l3=gr(q3*1.9),l=0.42*l1+0.34*l2+0.24*l3;'+
  'float a=gn(q1*vec2(0.052,0.024)+vec2(-t*0.034,t*0.011)),c='+GFOAM.most.toFixed(2)+'*smoothstep('+GFOAM.cap[0].toFixed(2)+','+GFOAM.cap[1].toFixed(2)+',0.75*a+0.55*smoothstep(-0.05,0.65,h)+0.20*gn(q2*0.09-t*0.02));'+
  'float s=gn(vec2(q.x*0.011-t*0.012,q.y*0.21+2.2*shNoise(q*vec2(0.012,0.03)+5.0)));c=max(c,'+GFOAM.streak.toFixed(2)+'*smoothstep(0.60,0.85,s));'+
  'float e=1.0-0.95*c;return g*smoothstep(e,e+0.22,l)*smoothstep(0.0,0.15,c)*(0.50+0.55*c);}\n';
const SN=Q.surf,SR=FAR*1.05,SSTEP=SR*0.06*2/SN; // reaches past the far plane; ~1 unit between vertices under the camera (v11.4: was 2.1, which could not resolve the chop), ~50 at the edge
// Is this square of the map the edge's own sheet's, and the eight round it (v11.476; reach.js wayNine)? The sea's sheet leaves such a square out
const EDGE_SQ_GLSL=REACH_U+'uniform vec2 uEdge;\nbool edgeSq(vec2 q){if(min(q.x,q.y)<0.0||max(q.x,q.y)>='+(RCH.N-1).toFixed(1)+')return false;float k=texture2D(uReach,(q+0.5)/'+RCH.N.toFixed(1)+').a*'+RCH.enc[1].toFixed(1)+'+('+RCH.enc[0].toFixed(1)+');return k>uEdge.x&&k<uEdge.y;}\n';
// The sheet as it is drawn, at any point of the ground (v11.476): its three points round p, each with the waves the vertex stage gives it, and the flat between them. sheetSp: how far apart its points are there. The water's edge has a sheet of its own (WAY_EDGE), and where the two
// meet its points lie on this, or the sea has a line of cracks in it. sg's map is x = SR·(0.06u + 0.94u³), and u is that cubic's one root; every square of it is cut from b to c
const SHEET_GLSL=(()=>{const p=0.06/0.94,h=Math.sqrt(p/3),q=3/(2*p*0.94)*Math.sqrt(3/p),R=SR.toFixed(4);return 'uniform vec2 uSheet;uniform vec2 uEdge;\n'+
  'float shU(float x){float a=min(abs(x)/'+R+',1.0)*'+q.toFixed(5)+',l=log(a+sqrt(a*a+1.0))/3.0;return '+h.toFixed(7)+'*(exp(l)-exp(-l))*sign(x);}\nfloat shX(float u){return '+R+'*(0.06*u+0.94*u*u*u);}\nfloat shS(float u){return '+(SR*2/SN).toFixed(5)+'*(0.06+2.82*u*u);}\n'+
  'float sheetSp(vec2 d){return max(shS(shU(d.x)),shS(shU(d.y)));}\n'+
  'float edgeRim(vec2 p){vec2 q=floor((p-uReachO.xy)*uReachO.z*'+RCH.N.toFixed(1)+'+0.5);float k=99.0;for(int i=0;i<4;i++){vec2 s=q-vec2(i==1||i==3?1.0:0.0,i>1?1.0:0.0);k=min(k,texture2D(uReach,(s+0.5)/'+RCH.N.toFixed(1)+').a);}return k*'+RCH.enc[1].toFixed(1)+'+('+RCH.enc[0].toFixed(1)+')<uEdge.x?1.0:0.0;}\n';})(); // edgeRim: 1 at a point of the edge's sheet that a square of the sea's touches
const sg=(function(){
  const n=SN+1,pos=new Float32Array(n*n*3),sp=new Float32Array(n*n),idx=[];
  const map=u=>SR*(0.06*u+0.94*u*u*u),dmap=u=>SR*(0.06+2.82*u*u)*(2/SN);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=-1+2*i/SN,v=-1+2*j/SN,k=j*n+i;pos[k*3]=map(u);pos[k*3+1]=0;pos[k*3+2]=map(v);sp[k]=Math.max(dmap(u),dmap(v));}
  // The triangles go down from the eye outward, a row and a column each side in turn, and in a square the one toward the eye first (v11.462; test/sea.js). The sheet is see-through and its own depth
  // is what hides the back of a wave behind its crest, so whatever is nearer must be drawn first. To v11.457 they went from one corner to the other: over the half of the sea where that is far to near the
  // water behind a crest was painted and the crest over it, twice the water in the squares' own zigzag, a row of pale teeth (reports #458, #459; the person: "a super old long standing bug").
  const out=[],mid=SN/2;for(let k=0;k<=mid;k++){if(k<mid)out.push(mid+k);if(k>0)out.push(mid-k);} // the eye is always over the square mid, mid (updateSurface)
  for(const j of out)for(const i of out){const a=j*n+i,b=a+1,c=a+n,d=c+1;if(i+j>=2*mid)idx.push(a,c,b,b,c,d);else idx.push(b,c,d,a,c,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aSpace',new THREE.BufferAttribute(sp,1));g.setIndex(idx);return g;
})();
// The refraction (v11.51, the person on v11.50: "almost zero occlusion or any kind of warping or refraction … it can't be a completely straight view through"):
// what is above the water is seen through the underside *displaced* per facet. The frame as drawn so far — the sky, the land, anything in the air, all opaque and
// already down before the surface (transparent, renderOrder −1) draws — is copied to a texture in the surface's onBeforeRender (copyFramebufferToTexture: one
// blit of the drawing buffer, only with the camera under water and the switch on), and the underside's fragment reads it at its own screen position moved by the
// *differential* refraction: the eye refracted into the air through the facet (tilted further by the ripple layer, ripSlope — the caustic's trains and the
// capillaries, so the wobble has the ripples' grain inside a facet) minus the eye refracted through the mean surface, projected to pixels. The mean's own bending —
// Snell's cone, the sky compressed into 97° — is what the person called a snowglobe (v11.50), so it is left out: the image sits where it sits and each facet
// wobbles it by what its tilt adds, growing toward the rim as the true window's does (near 45° a facet's 5° is 14° of sky). Past the critical angle, where
// refract has nothing, the small-angle 0.33·tilt stands in; the shift is capped at REFR_MAX of the screen's height, since a pixel pulled from an opaque body
// nearer than the surface is the artefact every screen-space refraction has — a wobbling fringe of the body's colour along its edge (seen: the player's
// dark head smeared into the sky). So the copy is not taken by the surface itself but by an empty mesh, refrMark, at renderOrder 0.5 in the *opaque* pass:
// after the sky, the far layer, the terrain, the flora and the creatures (0), before the player's own body, which finishPlayer (player.js) puts at
// renderOrder 1 while it is under water — drawn after the copy, before the surface, so it occludes the surface by depth and is never in what the surface
// samples. In the air the body goes back to 0 and is in the copy, refracted like the land. Other creatures stay at 0: a fish between the eye and the
// surface can fringe, narrow while the cap is. Five taps blurred REFR_BLUR px, wider with distance, where the ripples are under a pixel. The switch is
// `refraction` on the effects list with its `wobble` slider (FX.refrK, a multiplier on REFR_K); off, the underside blends over the frame plainly as v11.50 did.
const REFR_K=1.0,REFR_RIP=0.35,REFR_MAX=0.05,REFR_BLUR=1.5; // REFR_K: the differential shift's gain (1 physical); REFR_RIP: the ripple layer's share of the facet's tilt (the rings alone, ripSlopeR — with the capillaries the sky from 17 m was an interlace of 4–8 px stripes, their shift more than their wavelength; seen); REFR_MAX: the cap, fraction of the screen's height (0.05: 45 px at 900); REFR_BLUR: the taps' radius in px at the eye, ×2.5 at 120 m
// v11.218: on r187 a copy of the frame goes into a FramebufferTexture (its storage made at its size; r187 copies into nothing else), a new one when the
// drawing buffer's size changes; r128's DataTexture of no data, sized each copy, as before
function refrFb(w,h){const t=new /** @type {any} */(THREE).FramebufferTexture(w,h);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;return t;}
let refrTex=T187?refrFb(1,1):new THREE.DataTexture(null,1,1,+THREE.REVISION>=137?THREE.RGBAFormat:THREE.RGBFormat,THREE.UnsignedByteType) /* v11.215 (three.js-ready): a later three's WebGL2 storage takes no unsized RGB; r128 keeps RGB */;if(!T187){refrTex.minFilter=refrTex.magFilter=THREE.LinearFilter;refrTex.generateMipmaps=false;refrTex.wrapS=refrTex.wrapT=THREE.ClampToEdgeWrapping;refrTex.needsUpdate=true;} // RGB: the drawing buffer has no alpha (WebGLRenderer alpha:false), and a copy may not ask for a component the framebuffer lacks
const REFR_V=new THREE.Vector2();
const surfaceU={uSss:{value:new THREE.Vector3(0,0,0)},uRefr:{value:refrTex},uRefrOn:{value:0},uRefrRes:{value:new THREE.Vector4(1,1,1,1)},uRefrK:{value:REFR_K},uAmp:{value:WAVE_AMP},uUnder:{value:1},uWin:{value:new THREE.Vector3(1,1,1)},uGlint:{value:new THREE.Vector3(1.0,0.97,0.88)},uRain:{value:0},uBody:{value:SURF_BODY},uMirK:{value:1},uRim:{value:RIM.k},uWinD:{value:1/WIN_DET.L}}; // (uSpk, the breakers' glow of v11.160.1, struck v11.162 with the wake)
// uRefr (v11.51): the frame before the surface, uRefrOn 1 while it is fresh, uRefrRes (width, height, focal x, focal y — all px), uRefrK the wobble's gain; uUnder: 1 when the camera is under water; uWin: Snell's window's light relative to noon; uGlint: the sun's (or the moon's) colour for the refracted glint;
// uRain: rain 0..1 — bright specks where drops hit the water; uBody: the topside's body alpha (SURF_BODY). The reflected sky (uSkyR to v11.44) is skyLite
// of the reflected direction now (REFL_FACET, above). The sky as the window and the topside see it — skyLite, and skyFar with the haze to infinity — lives in
// scene.js since v11.45 (the air's fog converges to it too) and reads the sky's shared uniforms (uSkA..uSkF, written by pushSky); SKY_FS is its reference.
// WFACE, a wave's face (v11.475; report #469, in a gale, and v11.468's #464 and #465): a level ray that goes in by the face of a wave stays in the water, and the chop has scrambled what it carries (SCAT), so there
// the surface is the water's own colour whole and nothing behind it shows: the far sea's haze as a pale line at the horizon's height, the shore's shoal as a dark strip under it. How much of a face
// a point is, by how far up it stands from the waves' mean toward the eye's level, `up`: none on a flat sea or from a height, whole on a crest that stands to the eye; all of it from an
// eye within `low` × the chop of the mean, or under it, in a trough. Down to SCAT[0] under level, gone by twice that: nearer than that a shoal is seen through the face, as it should be
const WFACE={up:[0.25,0.6],low:0.4};
const SURF_MAT=(function(){
  // The topside Fresnel (cm) is judged against the mean surface (vNup, up), not the facet, since v11.7: at grazing a facet's small tilt
  // swung it from 0.7 to 0.9 and the foreshortened grid read as tennis-court wedges from just above the water; the facet still lights the
  // diffuse, the specular and the glint. The underside's window (cv) stays per facet: each facet flipping between the bright window and
  // the mirror is what makes the surface from below read as moving water (v11.7's first cut smoothed it too, and the person missed it).
  const m=oneP(new THREE.MeshPhongMaterial({color:0x123a4c,specular:0xd8d8d8,shininess:500,emissive:0x081820,transparent:true,opacity:0.66,side:THREE.DoubleSide,flatShading:true,depthWrite:true})); // depth is written since v11.5: a crest's front slope hides the slopes behind it (from a low camera the far waves' back slopes are back faces, and they were drawn over the front ones in index order)
  m.onBeforeCompile=function(sh){
    sh.uniforms.uTime=timeU;sh.uniforms.uChop=chopU;sh.uniforms.uWhl=WHL_U.uWhl;sh.uniforms.uWhT=WHL_U.uWhT;sh.uniforms.uVtP=VT_UP;sh.uniforms.uVtF=VT_UF;sh.uniforms.uVtX=VT_UX;sh.uniforms.uVtK=VT_UK;sh.uniforms.uReach={value:RCH_T};sh.uniforms.uReachO={value:RCH_O};sh.uniforms.uArr={value:ARR_TX};sh.uniforms.uArrO={value:ARR_O};sh.uniforms.uArrC={value:ARR_C};sh.uniforms.uEdge={value:EDGE_U};sh.uniforms.uSheet={value:SHEET_U};sh.uniforms.uShore={value:SHORE_U};sh.uniforms.uRkT={value:RKF_T};sh.uniforms.uRkO={value:RKF_O};sh.uniforms.uSss=surfaceU.uSss;sh.uniforms.uAmp=surfaceU.uAmp;sh.uniforms.uUnder=surfaceU.uUnder;sh.uniforms.uWin=surfaceU.uWin;sh.uniforms.uGlint=surfaceU.uGlint;sh.uniforms.uRain=surfaceU.uRain;sh.uniforms.uBody=surfaceU.uBody;sh.uniforms.uMirK=surfaceU.uMirK;sh.uniforms.uRim=surfaceU.uRim;sh.uniforms.uSunW={value:SUN_W};sh.uniforms.uWinD=surfaceU.uWinD;sh.uniforms.uRefr=surfaceU.uRefr;sh.uniforms.uRefrOn=surfaceU.uRefrOn;sh.uniforms.uRefrRes=surfaceU.uRefrRes;sh.uniforms.uRefrK=surfaceU.uRefrK;sh.uniforms.uFogP={value:FOG_PSURF};for(let i=0;i<CAU_TEX.length;i++)sh.uniforms['uCauR'+i]={value:CAU_TEX[i].g};sh.uniforms.uCauG={value:CAU_GTEX};sh.uniforms.uWindOff=windOffU;// v11.52: the Snell window and its cloud march are gone from the surface (the person, 15 Sep: it looks bad); the sky's uniforms are no longer wired here. FOG_PSURF (v11.42): the surface is the boundary — its ray is fogged in the camera's medium whole (scene.js). v11.44: for one version this comment sat mid-line and ate the six bindings after it — the surface's fog set fell back to the split one and its own crests were classed under water: dark patches along every far crest from above
    sh.vertexShader='uniform float uTime;uniform sampler2D uFloorMap;uniform vec2 uWmO;attribute float aSpace;varying float vH;varying vec2 vWp;varying vec3 vNup;varying float vBrk;varying float vSpace;varying vec2 vDw;\n'+WHL_V+WAVE_DEP_GLSL+WAVE_GLSL+reachGLSL('seaReach','uChop')+SHEET_GLSL+'float edgeOn;\n'+WAVE_SLOPE_GLSL+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n{vWp=transformed.xz+modelMatrix[3].xz;vec2 dw=vec2(1.0,0.0),g0=vec2(0.0),g1=vec2(0.0),g=vec2(0.0);float hh=0.0,sp=0.0,on=0.0,own=0.0,rim=0.0,T=modelMatrix[3].y;bool lo=true;edgeOn=0.0;int n=aSpace<-1.5||aSpace>=0.0?1:0;'+
      // the points of the sea it stands on: its own, last, and before it, for one of the edge's sheet that meets the sea's (on), the three of the sea's triangle round it. The sea's waves are written once here and gone round for: a renderer that runs both sides of an if and keeps one (SwiftShader, CI's) pays for every copy in the program at every point
      'if(aSpace<-1.5){float dl=T-texture2D(uReach,(vWp-uReachO.xy)*uReachO.z+uReachO.w).g*'+RCH.enc[1].toFixed(1)+'-('+RCH.enc[0].toFixed(1)+');on=max(edgeRim(vWp),smoothstep('+(0.5*RCH.deep).toFixed(2)+','+RCH.deep.toFixed(2)+',dl));edgeOn=step(0.999,on);if(on>0.0)n=4;'+
        'vec2 d=vWp-uSheet,q=floor((vec2(shU(d.x),shU(d.y))+1.0)*'+(SN/2).toFixed(1)+'+1e-3),a,b;g0=q*'+(2/SN).toFixed(8)+'-1.0;g1=(q+1.0)*'+(2/SN).toFixed(8)+'-1.0;a=vec2(shX(g0.x),shX(g0.y));b=vec2(shX(g1.x),shX(g1.y));g=clamp((d-a)/(b-a),0.0,1.0);lo=g.x+g.y<=1.0;if(!lo)g=1.0-g.yx;}'+
      (GL2?'for(int k=0;k<n;k++){':'for(int k=0;k<4;k++){if(k>=n)break;')+'int i=n-1-k;vec2 u=i==1?vec2(g1.x,g0.y):i==2?vec2(g0.x,g1.y):lo?g0:g1,p=i==0?vWp:vec2(shX(u.x),shX(u.y))+uSheet;float s=i>0?max(shS(u.x),shS(u.y)):aSpace<0.0?sheetSp(vWp-uSheet):aSpace;'+
        'vec2 w=waveDep(p,T);'+ARR_AT('p')+'vec3 rc=seaReach(p,T,uTime,w);float h=waveH(p,uTime,s,vec2(rc.x,w.y)),y=h+rc.y*(i==0&&aSpace<0.0?1.0:1.0-smoothstep('+SHORE_LIFT[0].toFixed(1)+','+SHORE_LIFT[1].toFixed(1)+',s))-whlDip(p,s);'+
        'if(i==0){hh=h;dw=w;sp=s;own=y;}else rim+=y*(i==1?g.x:i==2?g.y:1.0-g.x-g.y);}'+
      'transformed.y+=mix(own,rim,on);vH=hh;vBrk=aSpace<-1.5||aSpace>=0.0?waveBrk(vWp,uTime,sp,dw):0.0;vNup=normalMatrix*vec3(0.0,1.0,0.0);vSpace=aSpace;vDw=dw;}').replace('#include <project_vertex>','#include <project_vertex>\nif(edgeOn>0.0){float l=length(mvPosition.xyz),d=clamp('+EDGE_LIFT.toFixed(2)+'*l/max(abs(cameraPosition.y-(modelMatrix*vec4(transformed,1.0)).y),0.1),0.1,0.3*l);vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.0-d/l),1.0);gl_Position.z=q.z/q.w*gl_Position.w;}'); // the whitecaps (v11.46–v11.50.1, WATER.md E: the foam by steepness — chopSlope against FOAM_S, trailed 2.5 and 5 m downwave, hashed into streaks 6 m by 1.5 m, the varying vFoam) are struck in v11.50.2: from below they were sparkles, and the person asked for them gone from above as well; the surf (vBrk) is all the foam now // the mesh sits at the tide (modelMatrix[3].y), so the water depth is the floor map's plus that (v11.44); vBrk: the breaking excess, the foam // vNup: the mean surface's normal (up) in view space — the Fresnel and the window are judged against it, not the facet (v11.6)
    sh.fragmentShader='#define FOG_WHOLE\n'+EDGE_SQ_GLSL+'uniform vec3 uSss;uniform float uTime;uniform float uAmp;uniform float uUnder;uniform vec3 uWin;uniform vec3 uGlint;uniform float uRain;uniform float uBody;uniform float uMirK;uniform float uRim;uniform float uWinD;uniform vec4 uSunW;uniform float uChop;uniform mat3 uFogR;varying float vH;varying vec2 vWp;varying vec3 vNup;varying float vBrk;varying float vSpace;varying vec2 vDw;float cv2=1.0;float winT=0.0;float trwG=1.0;float su2=0.0;uniform sampler2D uRefr;uniform float uRefrOn;uniform vec4 uRefrRes;uniform float uRefrK;\n'+SHORE_GLSL+rkfGLSL()+GFOAM_GLSL+WHL_F+VT_MILK()+RIP_PARS+RIP_GLSL+WSHD_GLSL+seaRoughGLSL('seaRough','uChop')+RIP_VAR_GLSL+SEA_G_GLSL+
      'float rainRing(vec2 wp){vec2 cw=wp*1.25,ci=floor(cw),cf=cw-ci-0.5;vec3 h=fract(sin(vec3(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3)),dot(ci,vec2(419.2,371.9))))*43758.5);float ph=fract(uTime*0.9+h.x),on=step(fract(h.x*7.3),0.3+0.6*uRain);vec2 o=(h.yz-0.5)*0.36;float dd=length(cf-o)*0.8,rr=ph*0.34;float ring=(1.0-smoothstep(0.0,0.045,abs(dd-rr)))*(1.0-ph)*(1.0-ph),dot0=(1.0-smoothstep(0.0,0.05,dd))*(1.0-smoothstep(0.0,0.15,ph));return (ring*0.55+dot0)*on;}\n'+sh.fragmentShader // rainRing (v11.46): the v11.18 drop rings as a function, so the underside can show them too (WATER.md K)
      .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{'+ARR_AT('vWp')+'float wt=fogReach(vWp,uFogW.x,uTime,vDw).z;if((vSpace<-0.5&&vSpace>-1.5)==(wt>0.5))discard;if(vSpace>-0.5&&uReachO.z>0.0){if(edgeSq(floor((vWp-uReachO.xy)*uReachO.z*'+RCH.N.toFixed(1)+')))discard;}}')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n{vec3 V=normalize(vViewPosition);float cv=abs(dot(V,normal)),cm=abs(dot(V,normalize(vNup)));cv2=cv;'+
        'float shf=0.0;vec2 rkf=vec2(0.0,1.0);if(gl_FrontFacing||uUnder>=0.5){if(vSpace>-0.5||vSpace<-1.5)rkf=rockFoam(vWp,vFogPos.y,uTime,vDw.y,length(vViewPosition));shf=shoreFoam(vWp,vFogPos.y,uTime,vDw.y);}'+ // the foams of the shore and of the rocks, asked once for both faces
        'if(!gl_FrontFacing&&uUnder<0.5){diffuseColor.rgb=vec3(0.0);diffuseColor.a=1.0;specularStrength=0.0;vec3 rdw=normalize(vFogPos-uFogC);vec3 Tw=refract(rdw,normalize(uFogR*normal),0.75);if(dot(Tw,Tw)<0.5)Tw=vec3(rdw.x,-0.2,rdw.z);Tw=normalize(Tw);float fd=texture2D(uFloorMap,(vFogPos.xz-uWmO)*'+WM_SCALE+'+0.5).r*'+FM_SCALE.toFixed(1)+';float L=min(uFogW.w,(vFogPos.y+fd)/max(-Tw.y,0.05));totalEmissiveRadiance=fogVeil(vFogPos,Tw,L)*mix(vec3(1.0),vec3('+UPWELL.map(v=>v.toFixed(2)).join(',')+'),clamp(-Tw.y,0.0,1.0));}'+ // seen from the water's side with the camera in air — through a crest from a trough — this is the water itself: opaque, unlit, and since v11.45 the column's own colour, the veil along the eye refracted into the water as far as the floor or the veil's reach, darkened downward as the fog chunk paints the seabed beside it (UPWELL). To v11.44 it was black plus one constant: a flat dark slab with a hard straight edge across the bottom of the view from a camera in a trough (WATER.md Part 3, "also seen")
        'else if(gl_FrontFacing){float sdT=shoreD(vWp,vFogPos.y,vDw.x);dryK=smoothstep('+SHORE.dry[0].toFixed(2)+','+SHORE.dry[1].toFixed(2)+',sdT);vec4 rs=seaRough(vWp,uTime,vSpace,vDw);vec2 rv=ripVar(vWp,length(vViewPosition),uChop);su2=rs.z+rv.x;float s2t=rs.w+rv.y;float wf=smoothstep('+REFL_GRAZE[0].toFixed(2)+','+REFL_GRAZE[1].toFixed(2)+',cm);float fr=seaFr(mix(sqrt(cm*cm+'+SEA_RGH.fres.toFixed(4)+'*s2t),cv,wf)),fm=smoothstep('+FOAM_COV[0].toFixed(2)+','+FOAM_COV[1].toFixed(2)+',max(rkf.x,rkf.y*max(shoreSurf(vBrk*0.85,vWp,sdT,uTime,vDw.y),shf)));fm=max(fm,galeFoam(vWp,uTime,vH/uAmp,vDw.y));float wdk=whlDark(vWp);fm=max(fm,whlFoam(vWp));float R=fr*(1.0-fm);vec4 vtm=vtMilk(vWp,length(vViewPosition));vtm.x*=1.0-smoothstep('+(FAR*0.72).toFixed(1)+','+(FAR*0.97).toFixed(1)+',length(vViewPosition));R*=1.0-'+SPRING.dull.toFixed(2)+'*vtm.x;float vtb=mix(uBody,1.0,vtm.x);float a0=max(max(vtb+R-vtb*R,fm),wdk);vec3 rdw=normalize(vFogPos-uFogC);'+ // v11.289 (scene.js SEA_RGH): su2, the mean square of the slopes no longer drawn here; the Fresnel from grazing by the facets that face the eye — v11.291: by all the slopes' (s2t), drawn or not: the mean's Fresnel at grazing sees none of the drawn facets, so with su2 alone it was a calm's near the eye and the far sea's darker past it, a band under the horizon 100–400 m out and the sea line darker over it (the person, 7 Dec 2026)
        'float wb=max(smoothstep('+(FAR*SEA_RGH.band[0]).toFixed(1)+','+(FAR*SEA_RGH.band[1]).toFixed(1)+',length(vFogPos-uFogC)),1.0-smoothstep('+(0.5*WAVE_AMP).toFixed(2)+','+(WAVE_AMP+1).toFixed(2)+',uFogW.x-'+DOME_M.toFixed(2)+'-uFogC.y-'+(FAR*0.95).toFixed(1)+'*(rdw.y+fwidth(rdw.y)))),lw=uFogW.x+('+WAVE_MEAN.toFixed(4)+'),nd=uFogC.y-lw;wb=max(wb,max(1.0-smoothstep(0.0,'+WFACE.low.toFixed(2)+'*uFogTC.y,nd),smoothstep('+WFACE.up[0].toFixed(2)+','+WFACE.up[1].toFixed(2)+',(vFogPos.y-lw)/max(nd,0.05)))*(1.0-smoothstep('+SCAT[0].toFixed(2)+'*uFogTC.y,'+(2*SCAT[0]).toFixed(2)+'*uFogTC.y,-rdw.y)));float a=1.0-(1.0-a0)*(1.0-wb);'+ // v11.291: and wherever the water dome may step aside behind it (its own test, DOME_M below, by the ray's depth at the dome a pixel's step down, the waves' trough under it): from a low eye the sea line's last rows, where the sky came through the translucent surface as a pale line (the person, 7 Dec 2026)
         // v11.289: the near surface's last stretch takes the far sea's column for what is under it (v11.291: seaUnder, the water there seen from above, where it was seaCol, the open ocean's), so at the far plane it is the far sea (horizon.js) to the term: a0 is the surface's own cover, a with the column the share of the pixel it decides (1 at SEA_RGH.band[1])
        'vec3 Nw=normalize(uFogR*normalize(mix(normalize(vNup),normal,'+REFL_FACET.toFixed(2)+')));Nw=normalize(Nw+vec3(vtm.z-rs.x,0.0,vtm.w-rs.y));vec3 Rw=reflect(rdw,Nw);Rw.y=sqrt(max(Rw.y,0.0)*max(Rw.y,0.0)+'+SEA_RGH.refl.toFixed(4)+'*su2);Rw=normalize(Rw+vec3(0.0,1e-3,0.0));'+ // the mirrored ray climbs by the facets that face the eye (v11.289); v11.50.2: the foam is the breaking (vBrk) alone — the whitecaps by steepness (v11.46) are struck; to v11.45 it was by height; the reflection's normal is the facet's plus the slope of what the mesh faded out (seaRough, scene.js; restSlope to v11.288): the rows go on past the grid's reach in the light alone // the reflected sky by direction (v11.45, REFL_FACET above): the reduced sky along the eye reflected off the facet, clamped to the horizon (a steep facet at grazing can reflect below it) // // foam (v11.44): the breaking excess (vBrk, the surf) and the crests' whitecaps (by height, halved and by the chop — a wind sea's, not the swell's, which shoaling now raises over the whole shelf), *emissive* in the sky's light (uWin), not lit by the facet: far off the flat normal comes from screen derivatives across triangles under a pixel quad and lit foam went dark — dark streaks along every far crest from the beach (seen 14 Sep)
        'vec3 cM=cropT(vWp);diffuseColor.rgb*=cM;totalEmissiveRadiance*=cM;'+ // v11.461 (SURF_BODY): the body is the water's colour, so it takes the plankton's tint as the column under it does
        'float gh=smoothstep(-0.55,0.65,vH/uAmp),gl=clamp(uChop-1.0,0.0,1.0),gb=mix(1.0,mix('+GFOAM.deep[0].toFixed(2)+','+GFOAM.deep[1].toFixed(2)+',gh),gl),gs=mix(1.0,mix('+GFOAM.sky[0].toFixed(2)+','+GFOAM.sky[1].toFixed(2)+',gh),gl);diffuseColor.rgb*=gb;totalEmissiveRadiance*=gb;'+
        'diffuseColor.rgb=diffuseColor.rgb*uBody*(1.0-vtm.x)*(1.0-R)*(1.0-fm)/a;totalEmissiveRadiance=((totalEmissiveRadiance*uWin*uBody*(1.0-vtm.x)+vtMilkC(vtm.x,vtm.y)*vtL(uWin+uGlint*'+FOAM_SUN.toFixed(2)+'*max(uFogS.y,0.0))*vtm.x)*(1.0-R)+skyRefl(Rw,exp(-'+SEA_RGH.disc.toFixed(1)+'*su2))*R*gs)*(1.0-fm)/a+vec3(0.88,0.92,0.92)*(0.9-0.5*wdk)*(uWin+uGlint*'+FOAM_SUN.toFixed(2)+'*max(uFogS.y,0.0))*fm/a;diffuseColor.a=a;'+ // v11.289: the luminary's disc and sharp glare leave the mirrored sky as su2 grows (the glint's lobe carries them)
        'if(uSss.g>0.0){float g='+CREST.g.toFixed(2)+',ca=dot(rdw,uFogS.xyz);float ph=min((1.0-g*g)/pow(1.0+g*g-2.0*g*ca,1.5),'+CREST.cap.toFixed(1)+');float cr=smoothstep('+CREST.h[0].toFixed(2)+','+CREST.h[1].toFixed(2)+',vH/uAmp);vec3 Es=uSss*cM*dot(cM,vec3(0.3333))*exp(-vec3('+CREST.K.map(v=>v.toFixed(3)).join(',')+')*mix('+CREST.s[0].toFixed(1)+','+CREST.s[1].toFixed(1)+',smoothstep(0.0,0.9,vH/uAmp)))*ph*cr*(1.0-0.5*max(dot(Nw,uFogS.xyz),0.0))*(1.0-pow(1.0-cv,3.0)*0.85)*(1.0-fm);float em='+CREST.knee.toFixed(1)+'*max(Es.r,max(Es.g,Es.b));totalEmissiveRadiance+=Es*inversesqrt(1.0+em*em)/a;}'+ // light through the crests (v11.165, CREST above): uSss the beam's colour × k, 0 with the switch off; v11.NNN: × what the water passes, and the place's tint
        '{float mk=0.0;if(uSkF.w>0.0){vec4 fqm=texture2D(uFloorMap,(vWp-uWmO)*'+WM_SCALE+'+0.5);float gq='+PLK.cmin.toFixed(3)+'*exp2(fqm.a*'+PLK_ENC.toFixed(4)+');mk=uSkF.w*smoothstep('+MILKY.gold[0].toFixed(2)+','+MILKY.gold[1].toFixed(2)+',gq);totalEmissiveRadiance+=vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*mk*(1.0-R)*(1.0-fm)/a;}if(wb>0.0)totalEmissiveRadiance+=seaUnder(vFogPos,vec3(rdw.x,min(rdw.y,0.0),rdw.z),max(length(vFogPos-uFogC),uFogW.w),cM)*((1.0-a0)*wb/a);}'+ // a milky sea from above (v11.161): the surface\'s own body takes the glow beneath it, or it hid the sea under its dark tint (seen) // the breakers glow (v11.160.1): the flashers in the breaking water, the stock off the floor map's two crops as fx.js reads it (world.js flashC, the vertical left out: this is the surface), the colour SPK.col; not scaled by uWin — it is its own light
        'vec2 rp=ripSlope(vWp,length(vViewPosition),uTime);normal=normalize(normalize(Nw+vec3(-rp.x,0.0,-rp.y)*'+GLIT_K.toFixed(2)+')*uFogR);specularStrength*=(1.0-fm)*a0/a*'+LUM_SET+';'+ // the glitter (v11.46, WATER.md F): the normal the sun's specular sees is the facet's tilted by the ripple layer's slope (ripSlope: the caustic's own trains as a gradient, scene.js), back in view space (v*M = Mᵀv); the reflected sky above and the Fresnel keep the flat facet. Foam has no gloss // composited as a reflection (v11.45): what reaches the eye is R of the sky plus (1−R) of the water — the body's tint over the column beneath — and the foam over both; alpha is the fraction of the column covered (uBody + R − uBody·R, the foam whole) and the colour is divided by it so the blend gives exactly R·sky. To v11.44 the reflection was scaled by the body's alpha as well (mix(uBody,1,fr)): a third of itself at 25°, the facets' swing lost in the column. R takes the *facet's* Fresnel where the view is steep (wf: cm above REFL_GRAZE[1]) and the mean's at grazing (below REFL_GRAZE[0]), where the facet weight made the v11.7 wedges
        'if(uRain>0.0){float rd=length(vViewPosition),rk=uRain*(1.0-smoothstep(10.0,34.0,rd));specularStrength*=1.0-0.6*uRain;'+ // rain: the surface goes matte
        'if(rk>0.001){vec2 cw=vWp*1.25,ci=floor(cw),cf=cw-ci-0.5;vec3 h=fract(sin(vec3(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3)),dot(ci,vec2(419.2,371.9))))*43758.5);'+
        'float ph=fract(uTime*0.9+h.x),on=step(fract(h.x*7.3),0.3+0.6*uRain);vec2 o=(h.yz-0.5)*0.36;float dd=length(cf-o)*0.8,rr=ph*0.34;'+
        'float ring=(1.0-smoothstep(0.0,0.045,abs(dd-rr)))*(1.0-ph)*(1.0-ph),dot0=(1.0-smoothstep(0.0,0.05,dd))*(1.0-smoothstep(0.0,0.15,ph));'+
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.86,0.88),(ring*0.55+dot0)*on*rk);}}}'+ // a drop's ring (v11.18): per 0.8 m cell a splash then a ring growing out and fading over 1.1 s, within ~30 m; it was a bright 0.67 m square per cell for a frame
        'else{normal=-normal;float fo=max(max(max(vBrk,shf)*rkf.y,rkf.x)*0.6,0.75*whlFoam(vWp));float trw=mix(exp(-uFogP.x*vFogDepth),exp(-uFogA.w*uFogA.w*vFogDepth*vFogDepth),uFogP.y);trwG=trw;winT=smoothstep('+WIN_LO.toFixed(2)+','+WIN_HI.toFixed(2)+',cv)*'+WIN_T.toFixed(2)+'*trw*(1.0-0.3*uRain)*(1.0-fo);diffuseColor.rgb=mix(vec3(0.22,0.46,0.56)*0.3*(1.0-uMirK),vec3(0.6,0.62,0.62),fo);if(uRefrOn>0.5){diffuseColor.rgb*=1.0-winT;specularStrength*=1.0-winT;diffuseColor.a=1.0;}else diffuseColor.a=1.0-winT;}}') // v11.51: with the refraction on the underside is opaque and the frame is mixed in by winT in the emissive block below, read through the facet; off, the same share is the fragment's alpha over the frame as drawn // the underside (v11.50, the person on v11.49's window: "like a snowglobe … I just want to look up and see what is going on above me, through a shader"): translucent by the facet's angle to the eye — the sky dome, drawn under water too now, and anything in the air show through by winT (WIN_T straight up, falling to nothing by WIN_LO of cos, × the water's own transmittance to the fragment, since the dome is not fogged; less under rain and foam) over the mirror's colour; each facet its own share, so the surface still moves. The physical window (v11.43–v11.49: Snell's cone, the critical angle, the mirror outside, the sun once) is the `snell window` row on the effects list (uSnell), off by default // the underside is opaque (v11.42.1): outside the window it is a total-internal-reflection mirror, inside it the window's own colour until WATER.md B draws the refracted sky. At 0.62–0.74 the shore and the sky behind it — fogged as air since v11.42 — bled through and flickered as the facets flipped (the person's video: a white flash at the water line); the black dome and the shimmer used to be what showed through
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(!gl_FrontFacing&&uUnder>0.5){vec3 rdw=normalize(vFogPos-uFogC);vec3 R=reflect(rdw,normalize(uFogR*normal));float fd=texture2D(uFloorMap,(vFogPos.xz-uWmO)*'+WM_SCALE+'+0.5).r*'+FM_SCALE.toFixed(1)+';float L=min(uFogW.w,(vFogPos.y+fd)/max(-R.y,0.05));vec3 V=normalize(vViewPosition);float rk=uRain*(1.0-smoothstep(10.0,34.0,length(vViewPosition)));vec3 mir=fogVeil(vFogPos,R,L)*mix(vec3(1.0),vec3('+MIRROR.dn.map(v=>v.toFixed(2)).join(',')+'),clamp(-R.y/'+MIRROR.full.toFixed(2)+',0.0,1.0)*uMirK);totalEmissiveRadiance=mix(mir,vec3(0.72,0.75,0.75)*uWin,vBrk*0.6)+vec3(0.80,0.86,0.90)*uWin*rainRing(vWp)*0.5*rk;'+
        'float dk=1.0-exp(-vFogDepth*uWinD);vec3 sm=skyLite2(normalize(mix(vec3(0.0,1.0,0.0),rdw,'+WIN_DET.pull.toFixed(2)+')),1.0,0.0)+uSkD.xyz*uSkA.w*uSunW.w*'+WIN_DET.spot.toFixed(2)+'*pow(max(dot(rdw,uSunW.xyz),0.0),'+WIN_DET.n.toFixed(1)+');'+ // v11.174: the window's detail by the water between (WIN_DET)
        'if(uRefrOn>0.5&&winT>0.001){vec2 rp=ripSlopeR(vWp,length(vViewPosition),uTime)*'+REFR_RIP.toFixed(2)+';vec3 Nfw=normalize(normalize(uFogR*normal)+vec3(-rp.x,0.0,-rp.y));vec3 Nfv=normalize(Nfw*uFogR),Nmv=normalize(vNup);vec3 Tf=refract(-V,-Nfv,1.33),Tq=refract(-V,-Nmv,1.33);'+
        'vec2 off=(dot(Tf,Tf)>0.5&&dot(Tq,Tq)>0.5&&Tf.z<-0.05&&Tq.z<-0.05)?(Tf.xy/(-Tf.z)-Tq.xy/(-Tq.z)):(Nmv.xy-Nfv.xy)*0.33/max(V.z,0.3);off*=uRefrRes.zw*uRefrK;float ol=length(off),om='+REFR_MAX.toFixed(3)+'*uRefrRes.y;if(ol>om)off*=om/ol;'+
        'vec2 uv=(gl_FragCoord.xy+off)/uRefrRes.xy;vec2 bx=vec2('+REFR_BLUR.toFixed(2)+'*(0.5+min(length(vViewPosition),120.0)/60.0))/uRefrRes.xy;vec3 thru=(texture2D(uRefr,uv).rgb*2.0+texture2D(uRefr,uv+bx).rgb+texture2D(uRefr,uv-bx).rgb+texture2D(uRefr,uv+vec2(bx.x,-bx.y)).rgb+texture2D(uRefr,uv+vec2(-bx.x,bx.y)).rgb)/6.0;'+
        'thru=mix(thru,sm,dk);totalEmissiveRadiance=totalEmissiveRadiance*(1.0-winT)+thru*winT;}'+
        'if(uRim>0.0){vec3 Nd=-normalize(uFogR*normal);float ci=-dot(rdw,Nd);vec3 Tw=refract(rdw,Nd,1.33);if(dot(Tw,Tw)<0.5)Tw=vec3(rdw.x,0.0,rdw.z);Tw=normalize(vec3(Tw.x,max(Tw.y,0.004),Tw.z));float w=smoothstep('+(RIM_C-RIM.out).toFixed(3)+','+RIM_C.toFixed(3)+',ci)*(1.0-smoothstep('+RIM_C.toFixed(3)+','+(RIM_C+RIM.in).toFixed(3)+',ci));totalEmissiveRadiance=mix(totalEmissiveRadiance,mix(skyLite2(Tw,1.0,0.0),sm,dk),w*uRim*trwG*(1.0-0.3*uRain));}}') // v11.174: the horizon in the rim (RIM): the eye refracted out through the facet, the sky that way where it leaves near the horizon, faded at the critical angle
      .replace('#include <fog_fragment>',()=>seaFogFrag()) // v11.386: the sun's road is not grey near the eye
      .replace('#include <lights_phong_pars_fragment>',seaPhongPars()) // v11.289: the glint's masking, Smith's where the slopes are filtered (scene.js seaGk)
      .replace('#include <lights_phong_fragment>','#include <lights_phong_fragment>\nmaterial.specularShininess=2.0/('+SEA_RGH.m0.toExponential(6)+'+su2)-2.0;') // v11.289: the glint's lobe widened by what the pixel's facets do (scene.js SEA_RGH): Blinn-Phong's shininess from Beckmann's m², the drawn surface's own (500) plus su2 — 500 where nothing is faded, and the underside's always
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(Q.cldSh?'if(gl_FrontFacing&&uUnder<0.5){vec2 ck=cloudKs(vFogPos);reflectedLight.directDiffuse*=ck.x;reflectedLight.directSpecular*=ck.y;}':'')) // the clouds' shadows on the sea (v11.87, clouds.js cloudSh): the topside's direct light — the sun's glitter and the little diffuse — by the deck between the point and the luminary, relative to the shade over the player (the sun light is already the player's own), so the sea under a cloud goes dark and the sea in a gap stays bright while the player stands in shade; the sky's reflection is untouched (the sky is still there). v11.288: clouds.js cloudK, the one rule the land near and far takes too (to v11.287 capped at 4: a gap seen from under a thick cloud had 0.6 of its sun)
      // the refraction (v11.51, REFR_* above): the facet's normal in world space tilted by the ripple layer as the glitter's is, back to view space (v*M = Mᵀv); the eye refracted through it and through the mean surface (-N faces the water; eta 1.33); their difference projected to pixels by the focal lengths (uRefrRes.zw) is where this facet shows the frame from, capped; the small-angle 0.33·tilt where either refract fails (past the critical angle); five taps of the frame, the blur wider with distance; the frame's share is winT (the v11.50 window's translucency), the mirror and the foam keep the rest // v11.50.1: the whitecaps were taken off the underside — from 40 m down the wind-aligned streaks were pale lozenges scattered over the surface, read as sparkles (the person, 15 Sep); v11.50.2 struck them from the topside too; the surf (vBrk) still shows from below // rain from below (v11.46, WATER.md K): the drops roughen the surface, so the eye's refraction leans toward the mean surface (Nd: the facets' flip matted by half) and the window toward the sky's mean (the sun's disc smeared), and the drops' rings and dots read as bright specks from beneath (rainRing, within ~30 m); the breaking (vBrk) is a grey patch from below // the window (v11.43, WATER.md B): the eye refracted through the facet into the air (eta 1.33; -normal faces the water) and the sky read in that direction; past the critical angle refract returns zero and the horizon's colour stands in, which the soft band blends into the mirror // the mirror is the veil in the reflected direction (v11.42.3, WATER.md C): the ray reflected off the facet, the water along it as far as the floor (uFloorMap) or the veil's reach, through the fog chunk's own fogVeil. To v11.42.2 it was fogColor·0.9, the CPU's veil at the camera — one flat colour with no daylight by direction and no sun — and with the underside opaque a camera at the line saw the near facets overhead as a dark slab against the sunlit water beside them
      ; // the refracted glint (v8.3–v11.42.4: pow(dot(T,L),40) toward the luminary) is gone in v11.43 — the sun's disc and glare in skyLite, read through the refracted eye, are the glint
  };
  m.customProgramCacheKey=function(){return 'surf';};
  return m;
})();
const surface=new THREE.Mesh(sg,SURF_MAT);surface.frustumCulled=false;scene.add(surface);
// The water's edge (v11.476, reach.js WAY_K): a sheet of its own on the map's own points, 2.2 m apart. The sea's has its points 1 m apart at the eye and 6 at 30 m, too few to lie on a shore: it cut through the sand in blocks. The squares are sorted by
// the lip, so those within RCH.deep of water of the tide, and as far up as a run goes, are one stretch of the index: nothing is built as the tide goes. The points never change (they are against the map's corner); a new map writes the index. The sea's sheet leaves those squares out
// (uEdge, the two heights, in its fragments), so there is one sheet everywhere. aSpace −2 is how the material knows it.
const WAY_EDGE=(function(){const N=RCH.N,st=CELL/RCH.n,p=new Float32Array(N*N*3),g=new THREE.BufferGeometry();for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=3){p[k]=i*st;p[k+2]=j*st;}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aSpace',new THREE.BufferAttribute(new Int8Array(N*N).fill(-2),1));const o=new THREE.Mesh(g,SURF_MAT);o.frustumCulled=false;o.visible=false;scene.add(o);return {o,n:0};})();
function wayEdge(){const M=WAY.m,g=WAY_EDGE.o.geometry,ix=WAY_K.ix;if(!g.index||g.index.array!==ix)g.setIndex(new THREE.BufferAttribute(ix,1));else{const a=/** @type {any} */(g.index),n=WAY_K.q*6;if(a.addUpdateRange){a.clearUpdateRanges();a.addUpdateRange(0,n);}else{a.updateRange.offset=0;a.updateRange.count=n;}a.needsUpdate=true;}WAY_EDGE.o.position.set(M.x0,0,M.z0);}
function wayEdgeDraw(){const E=WAY_EDGE,K=WAY_K;if(!WAY.on)return;const top=RCH.run*(1+WAY_G*Math.max(SEA_CHOP-1,0)),a=wayStep(TIDE-RCH.deep),b=wayStep(TIDE+top)+1,i=K.at[a],n=K.at[Math.min(b,K.n)]-i;E.n=n;E.o.visible=n>0;E.o.geometry.setDrawRange(i*6,n*6);E.o.position.y=TIDE;E.o.renderOrder=surface.renderOrder-0.1;
  EDGE_U.set(K.lo+a*RCH.kdb,K.lo+b*RCH.kdb);}
// The pools (v11.476, reach.js): the hollows the sea has left, each a level sheet at its lip, of the sea's own material. aSpace under 0 is how the material knows one: no wave, no foam, and drawn only where
// the sea is not (its fragment asks the same map, so the two never lie over each other). Runs of squares along x, each at one height, the highest lips first: what is drawn is the ones over the tide.
const WAY_POOLS=(function(){const o=new THREE.Mesh(new THREE.BufferGeometry(),SURF_MAT);o.frustumCulled=false;o.visible=false;scene.add(o);return {o,lv:new Float32Array(0),n:0};})();
function wayPools(){const M=WAY.m,st=CELL/RCH.n,Q=WAY.strips,n=Q.length,P=WAY_POOLS,p=new Float32Array(n*12),sp=new Float32Array(n*4).fill(-1),ix=new Uint32Array(n*6);P.lv=new Float32Array(n);P.n=n;
  for(let q=0;q<n;q++){const [l,a,b,j]=Q[q],x0=a*st,x1=b*st,z0=j*st,z1=z0+st,o=q*4;P.lv[q]=l;p.set([x0,l,z0,x1,l,z0,x0,l,z1,x1,l,z1],q*12);ix.set([o,o+2,o+1,o+1,o+2,o+3],q*6);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aSpace',new THREE.BufferAttribute(sp,1));g.setIndex(new THREE.BufferAttribute(ix,1));P.o.geometry.dispose();P.o.geometry=g;P.o.position.set(M.x0,0,M.z0);}
function wayPoolsDraw(){const P=WAY_POOLS,lv=P.lv;let a=0,b=P.n;while(a<b){const m=(a+b)>>1;if(lv[m]>TIDE-0.02)a=m+1;else b=m;}P.o.visible=a>0;P.o.geometry.setDrawRange(0,a*6);P.o.renderOrder=surface.renderOrder;}
// The underside as an occluder (v11.187, DESIGN "The surface from below"). Under water the underside outside the window is opaque — the mirror, where the
// facet's cosine to the eye is under WIN_LO and winT is 0 — and yet everything in the air behind it was drawn first and painted over: the sky's dome with
// its cloud volume, the land, the tidewood, the far cards; about a fifth of an underwater frame looking toward a shore (test/fill.js). So under water the
// surface is drawn first as depth alone (SURF_OCC, renderOrder −12, before the dome and the sky), and only its facets under OCC.cv (a margin under WIN_LO,
// for the window's refraction reads the frame up to REFR_MAX of the screen off), pushed back by a few depth steps (polygonOffset) so the real surface still
// draws over it: what lies beyond it fails the depth test before its pixel shader runs. Its vertices are the surface's own (SURF_MAT's vertex code); its
// pixel shader only the facet's cosine. In the air, or OCC.on false, it is not drawn. Nor in the squares that have the edge's own sheet (v11.476): that lies a little over or under this one there.
const OCC={on:true,cv:0.25,cvU:{value:0.25}}; // cvU (v11.240): the threshold the shader reads — OCC.cv while the frame is refracted, WIN_LO when it is not (skyUnder)
const SURF_OCC=(function(){const m=new THREE.MeshPhongMaterial({flatShading:true,side:THREE.DoubleSide,colorWrite:false,depthWrite:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
  m.onBeforeCompile=function(sh){SURF_MAT.onBeforeCompile.call(SURF_MAT,sh);sh.uniforms.uOccCv=OCC.cvU;sh.fragmentShader=EDGE_SQ_GLSL+'uniform float uOccCv;varying vec3 vViewPosition;varying vec2 vWp;\nvoid main(){if(uReachO.z>0.0&&edgeSq(floor((vWp-uReachO.xy)*uReachO.z*'+RCH.N.toFixed(1)+')))discard;vec3 n=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(gl_FrontFacing||abs(dot(normalize(vViewPosition),n))>uOccCv)discard;gl_FragColor=vec4(0.0);}';};
  m.customProgramCacheKey=function(){return 'surfocc';};m.extensions={derivatives:true};
  const o=new THREE.Mesh(sg,m);o.frustumCulled=false;o.renderOrder=-12;o.visible=false;scene.add(o);return o;})();
const refrMark=(function(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(0),3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=0.5;scene.add(m);return m;})(); // the copy's place in the frame (v11.51, REFR_* above): an empty mesh (r128 lists it and returns from renderBufferDirect at its zero-length position) whose onBeforeRender runs in the opaque pass after everything at renderOrder 0 and before the player's body at 1
refrMark.onBeforeRender=function(r,sc,cam){surfaceU.uRefrOn.value=0;if(!FX.refract||surfaceU.uUnder.value<0.5||cam!==camera||(r.getRenderTarget()!==null&&r.getRenderTarget()!==WD.rt))return;r.getDrawingBufferSize(REFR_V);const w=REFR_V.x|0,h=REFR_V.y|0;if(w<2||h<2)return;if(T187){if(refrTex.image.width!==w||refrTex.image.height!==h){refrTex.dispose();refrTex=refrFb(w,h);surfaceU.uRefr.value=refrTex;}}else{refrTex.image.width=w;refrTex.image.height=h;}const pm=camera.projectionMatrix.elements;surfaceU.uRefrRes.value.set(w,h,pm[0]*w*0.5,pm[5]*h*0.5);surfaceU.uRefrK.value=REFR_K*FX.refrK;if(WD.rt&&r.getRenderTarget()===WD.rt){wdRefr();surfaceU.uRefr.value=WD.refr;surfaceU.uRefrOn.value=1;return;}surfaceU.uRefr.value=refrTex;try{if(+THREE.REVISION>=165)/** @type {any} */(r).copyFramebufferToTexture(refrTex,REFR_V.set(0,0));else r.copyFramebufferToTexture(REFR_V.set(0,0),refrTex); /* v11.215 (three.js-ready): r165 swapped the arguments */surfaceU.uRefrOn.value=1;}catch(e){}}; // the frame so far (v11.51): copied only under water, only to the screen or the world's own target (v11.326, scene.js WD: blitted from its buffers by wdRefr — a multisampled framebuffer cannot be copied from) (the world shadow pass renders the scene to a target and would copy that), sized to the drawing buffer every time (a resize just changes what the next copy allocates); the focal lengths in px from the projection; the uniforms are read when the surface draws, later in the same render
function updateSurface(){nearBuild();wayEdgeDraw();wayPoolsDraw();rkBuild();rkSpray();SHORE_U.x=FX.shore?FX.shoreK:0; // the shore's foam (v11.169): its near map and strength
  surface.position.set(Math.floor(camera.position.x/SSTEP)*SSTEP,TIDE,Math.floor(camera.position.z/SSTEP)*SSTEP);SHEET_U.set(surface.position.x,surface.position.z);SURF_OCC.position.copy(surface.position);SURF_OCC.visible=OCC.on&&surfaceU.uUnder.value>0.5;} // the occluder (v11.187) under water only // the mesh rides the tide; the shader adds the waves
// ---------- the sky (v11) ----------
// The sky's state this frame, from the clock (world.js: the sun's and the moon's hour angles, the moon's phase, the weather) —
// read by the dome shader, the lights, the fog, the surface and the readout. Nothing here is a place: the whole world sees one sky.
const SKY={sun:V3(0,1,0),moon:V3(0,-1,0),lum:V3(0,1,0),sunAlt:1,moonAlt:-1,illum:1,dayK:1,moonUp:0,moonL:0,skyL:1,skyLw:1,twil:0,sunL:1,lumL:1,lumLw:1,night:0,cover:0,rain:0,rainA:0,
  zen:[0,0,0],hor:[0,0,0],glow:[0,0,0],sunC:[1,1,1],lumC:[1,1,1],tint:[1,1,1],tint0:[1,1,1],tintS:[1,1,1],tintV:[1,1,1],bow:0,wind:[0,0],windOff:[0,0],windS:-1,starT:0,
  cirrus:0,upperOff:[0,0],cirrC:[1,1,1],plan:PLANETS.map(()=>V3(0,1,0)),spray:0,windK:1,salt:1,wash:0,vis:0,pool:0,eclS:0,eclL:0,dawn:0,storm:0,sea:0,galeK:0,flash:0,lag:0,cloudHere:0,cellNear:0,gust:0,ice:0,eye:1,eyeT:1,beamV:0}; // cloudHere (v11.87): the deck's density over the player along the luminary, what the beam reads // v11.17: the cirrus cover, the upper wind's drift, the cirrus' colour (sunlit after sunset), the planets' directions, the surf's spray at the camera
const WX={},cirrTmp=[0,0,0];
function skyLerp(out,keys,idx,s){let a=keys[0],b=keys[keys.length-1];for(let i=1;i<keys.length;i++)if(s<=keys[i][0]){a=keys[i-1];b=keys[i];break;}
  const u=clamp((s-a[0])/(b[0]-a[0]),0,1),ca=a[idx],cb=b[idx];out[0]=lerp(ca[0],cb[0],u);out[1]=lerp(ca[1],cb[1],u);out[2]=lerp(ca[2],cb[2],u);return out;}
function updateSky(dt){const K=SKY;
  skyDir(sunHA(clockH),K.sun,sunDec(clockH));skyDir(moonHA(clockH),K.moon);K.sunAlt=K.sun.y;K.moonAlt=K.moon.y;K.illum=0.5*(1-K.sun.dot(K.moon)); // the lit fraction from the geometry (v11.17.1; moonIllum(h) was a cosine on the hour, an hour out of step with the conjunctions)
  weatherAt(clockH,WX);updateCells(dt);
  // the gale (v11.383, world.js GALE): the wind now, and the sea it has raised, behind it by game hours; at once on a boot or a skip, as the haze. Its rain is squalls over the whole sky, on a noise by the clock
  K.galeK=clamp(K.galeK+(GALE.on?dt/20:-dt/40),0,1);{const st=Math.max(WX.storm,K.galeK),dh=dt*CLOCK_RATE;K.storm=st;K.sea=hazeSnap?st:st>K.sea?Math.min(st,K.sea+(GALE.on?dt/30:dh/GALE.up)):Math.max(st,K.sea-(K.galeK>0?dt/40:dh/GALE.down));
    if(st>0){WX.wind=Math.max(WX.wind,st);WX.cover=lerp(WX.cover,0.92,K.galeK);if(st>0.02)K.rain=Math.max(K.rain,st*lerp(GALE.rain[0],GALE.rain[1],smooth(0.35,0.65,fbm(t*0.021,5.5,2)))*smooth(cldBaseAt(player.pos.x,player.pos.z)+150,cldBaseAt(player.pos.x,player.pos.z)-50,player.pos.y));}}
  if(mode!=='play')updateWhirl(dt,camera.position.x,camera.position.z); // v11.385 (whirl.js); in play it is the step's (v11.398, step.js)
  updateBolts(dt); // v11.384 (bolt.js): the lightning, and K.flash: what it lends the sky below
  K.cover=clamp(WX.cover+0.25*K.cellNear,0.08,0.92);K.rainA+=(K.rain-K.rainA)*(1-Math.exp(-0.5*dt)); // v11.88: the rain is the shower cell's at the camera (clouds.js updateCells; WX.rain is only the trigger), the cover lifted a quarter near one; a shower arrives over a few seconds
  // the cloud field's state (v11.87, clouds.js): the threshold by the cover's quantile, the streets while the trades blow, the tops spreading, the giant's cap (the trades over its flank
  // all day, swelling through the afternoon as the land heats), and the cloud over the player — the deck's base along the luminary, eased over a second or so, which the beam reads below
  if(K.windS<0)K.windS=WX.wind;K.windS+=(WX.wind-K.windS)*(1-Math.exp(-dt/WIND_EASE)); // v11.321: the sky's wind, the weather's eased over WIND_EASE (world.js) — not the camera's gust
  CLD_S.life=FOG_LIFE[0]=cldLifeAt(t);CLD_S.th=cldThOf(K.cover);CLD_S.street=K.windS;CLD_S.rise=CLD.rise*(1-0.6*WX.spread);
  {const lh=(clockH+SOLAR_H0)%DAY_H,aft=smooth(10,19,lh)*smooth(26,21,lh);CLD_S.cap=(0.22+0.20*aft)*(0.4+0.6*WX.wind)*(1-0.5*WX.rain);}
  {const dir=K.sun.y>0.05?K.sun:K.moon;const c=cloudAt(player.pos.x,player.pos.y,player.pos.z,dir);CLD_S.here+=(c-CLD_S.here)*(1-Math.exp(-1.5*dt));K.cloudHere=CLD_S.here;}
  K.cirrus=WX.cirrus;K.upperOff[0]+=Math.cos(UPPER_A)*UPPER_U*dt;K.upperOff[1]+=Math.sin(UPPER_A)*UPPER_U*dt; // the cirrus streams on the upper wind, real time
  K.ice=iceAt(clockH,K.cirrus);
  for(let i=0;i<PLANETS.length;i++){const e=PLANETS[i][0]*Math.PI/180;skyDir(sunHA(clockH)-e,K.plan[i],TILT*Math.sin(TAU*yearPhase(clockH)-e));} // the wanderers on the ecliptic (v11.83: the sun's track tilted, each at its own longitude's declination)
  // daylight at the surface as a fraction of noon's: the sun's disc is a fiftieth as bright on the horizon, the sky a tenth — in a
  // renderer without exposure the look is what counts: dusk clearly lit and warm at ~0.22, gone by six degrees under
  K.dayK=smooth(-0.12,0.05,K.sunAlt)*0.28+smooth(0,0.4,K.sunAlt)*0.72;
  // the eclipses (v11.17.1; world.js UMBRA_R): the sun's disc covered by the moon's, and the moon's disc in the planet's shadow
  K.eclS=discOverlap(Math.acos(clamp(K.sun.dot(K.moon),-1,1)),SUN_R,MOON_R);K.eclL=discOverlap(Math.acos(clamp(-K.sun.dot(K.moon),-1,1)),MOON_R,UMBRA_R);
  K.dayK*=1-0.97*K.eclS; // totality is deep twilight: the light, the sky's colours below and the stars follow
  K.windK=Math.max(WX.wind,K.rain,0.9*K.gust); // a shower is a gust front (v11.88: the cell's, here)
  K.moonUp=smooth(-0.05,0.25,K.moonAlt);K.moonL=MOONL*K.moonUp*Math.pow(K.illum,1.8)*(1-0.97*K.eclL); // a half moon gives a third of a full one's light (the Moon's own: a tenth; the comment said a tenth to v11.158); an eclipsed moon almost none
  const shade=1-0.30*K.cover-0.20*K.rain-0.10*K.storm; // cloud takes what it takes from the whole sky (v11.18: a shower leaves ~0.52 of noon; it left 0.24, under a full-moon night's 0.31 — 'much worse than nighttime'. The beam still dies under it, below)
  // The night's cloud (v11.34). Rain reached the night twice: weatherAt adds 0.5*rain straight into cover, and the night term then
  // took 0.7 of that off the moon — so a full shower left half of a clear night (0.128 against 0.256, fitted from the person's own
  // readouts), and half of a night is unreadable where half of noon is merely grey. coverN is the cover rain did not put there, and
  // the rain's own share is a gentle 0.15 on top, so a rainy night keeps ~0.75 of a clear one and a clear night is unchanged to the
  // digit (the person, 13 Sep: night itself is 'perfectly fine'; it was the rain). The beam is left alone below: no direct moonlight
  // survives thick cloud, and an overcast sky scatters rather than extinguishes, which is what this term is.
  const coverN=Math.max(0.08,K.cover-0.5*K.rain);
  K.sunL=K.dayK*(1-CLD_SHADE*K.cloudHere)*(1-0.7*K.rain); // the direct beam: gone under a shower; v11.87: by the cloud actually over the player (cloudHere), not the cover — full sun in a gap, shade as a cloud drifts over at the wind's speed (to v11.86: ×(1−0.85·cover^1.5), never full sun under any cloud in the sky, never shade)
  K.twil=twilAt(K.sunAlt,K.dayK)*(1-K.eclS); // v11.374 (world.js TWIL)
  const sunP=K.sunL,moonP=K.moonL*(1-0.8*K.cloudHere)*(1-0.7*K.rain),keyK=keyEase(sunP,moonP),keyF=KEY.fill*(1-keyK)*Math.max(sunP,moonP); // the key's two (below), and what a turn from one to the other leaves the sky
  K.skyL=K.dayK*shade+K.twil*shade+keyF+(1-K.dayK)*(K.moonL*(1-0.7*coverN-0.15*K.rain)+STARL);
  // the water's light (v11.23): the sea is lit by the whole sky's downwelling light, and an overcast sky is still a sky — cloud takes
  // its share of the *beam* (the caustics, the shafts, the shadows die with sunL) but little of the diffuse light the water sees; and
  // the renderer has no exposure, so the look is what counts (the person: a shower under water was 'extremely dark'). skyLw is what
  // everything under the water scales by (the veil, the ambient, the depth's daylight); skyL stays the air's and the surface's from above.
  K.skyLw=(K.dayK+K.twil)*(1-0.12*K.cover-0.08*K.rain)+keyF+(1-K.dayK)*(K.moonL*(1-0.4*coverN-0.08*K.rain)+STARL);
  {const f=BOLT.sky*K.flash;if(f>0){K.skyL+=f;K.skyLw+=0.7*f;}} // v11.384: a flash
  skyLerp(K.zen,SKYC,1,K.sunAlt);skyLerp(K.hor,SKYC,2,K.sunAlt);skyLerp(K.glow,SKYC,3,K.sunAlt);skyLerp(K.sunC,SKYC,4,K.sunAlt);
  const ml=K.moonL/MOONL*(1-K.dayK); // the moonlit sky: a little brighter and blue
  for(let i=0;i<3;i++){K.zen[i]+=[0.030,0.045,0.080][i]*ml;K.hor[i]+=[0.050,0.060,0.090][i]*ml;}
  const gk=clamp(0.55*K.cover+0.5*K.rain,0,1),gl=K.dayK+ml*0.3; // overcast: toward grey by day, darker by night
  for(let i=0;i<3;i++){K.zen[i]=lerp(K.zen[i],GREYC[i]*0.85*gl+K.zen[i]*0.15,gk*K.dayK)*(1-0.5*gk*(1-K.dayK));K.hor[i]=lerp(K.hor[i],GREYC[i]*1.15*gl+K.hor[i]*0.15,gk*K.dayK)*(1-0.5*gk*(1-K.dayK));K.glow[i]*=1-0.8*gk;}
  if(K.flash>0)for(let i=0;i<3;i++){const f=BOLT.sky*K.flash*[0.44,0.50,0.62][i];K.zen[i]+=f*0.8;K.hor[i]+=f;}
  // the luminary: the one directional light is the sun by day and the moon by night — whichever gives more
  if(sunP>=moonP){K.lum.copy(K.sun);K.lumL=sunP*keyK;for(let i=0;i<3;i++)K.lumC[i]=K.sunC[i];}else{K.lum.copy(K.moon);K.lumL=moonP*keyK;for(let i=0;i<3;i++)K.lumC[i]=MOONC[i];}
  K.lumLw=Math.max(K.lumL,0.6*K.dayK*(1-0.12*K.cover-0.08*K.rain)); // the key light under water when the beam is gone: the overcast sky's diffuse light from above (scene.js updateShadow raises the key to the zenith as the beam dies)
  // the light's colour relative to noon, for everything that scales a noon look: warm at dusk, blue-grey by moonlight, grey under rain
  // v11.172 (WATER.md Part 5, items 3 and A; the person, 17 Nov 2026: "physical version first"): the night's colour weighed by the night's light — the moon's and the
  // stars' (1 − dayK)·(moonL + STARL) — not by the sun's absence alone, which gave the moon three quarters of the tint at the sun's setting whether it was up or not:
  // (0.78, 0.73, 0.80), a violet grey, where the sunlight is (1.00, 0.50, 0.25) of noon's. tint0 is the old weighing, kept for `dusk light` off. And the sky's own
  // colour beside the beam's: tintS is the clear zenith relative to noon's at the eye's luminance 1 (DUSK.lum) — the diffuse light that enters the water when a low sun
  // mostly reflects off it (Fresnel), bluer at dusk — and tintV, the veil's and the light under the water's, is the two by the beam's share (SUN_W[3], below).
  {const w=K.dayK*(1-0.6*gk),wt=K.twil,wn=(1-K.dayK)*(K.moonL+STARL),wg=K.dayK*0.6*gk,L=DUSK.lum;let zl=0;const zr=skyLerp(cirrTmp,SKYC,1,K.sunAlt);for(let i=0;i<3;i++){zr[i]/=SKYC[4][1][i];zl+=L[i]*zr[i];} // the clear sky's zenith by the sun's height (the overcast's grey is wg's, as in tint)
    for(let i=0;i<3;i++){const g=[0.9,0.92,0.95][i],zc=clamp(zr[i]/Math.max(zl,1e-4),DUSK.clamp[0],DUSK.clamp[1]);K.tint0[i]=(K.sunC[i]/SKYC[4][4][i]*w+MOONC[i]*(1-K.dayK)+g*wg)/(w+(1-K.dayK)+wg);K.tint[i]=(K.sunC[i]/SKYC[4][4][i]*w+zc*wt+MOONC[i]*wn+g*wg)/(w+wt+wn+wg+1e-6);
      K.tintS[i]=(zc*(w+wt)+MOONC[i]*wn+g*wg)/(w+wt+wn+wg+1e-6);}}
  K.night=Math.max(smooth(-0.02,-0.14,K.sunAlt),0.8*smooth(0.93,1.0,K.eclS))*(1-0.55*K.moonUp*K.illum*(1-K.eclL))*(1-0.9*gk); // how much the stars show: from the sun a degree under to eight (civil twilight's end), washed by the moon and hidden by cloud (v11.17: it was (1-dayK)², which had stars out at sunset with the sun still up)
  K.bow=Math.max(K.rainA,K.cellNear)*K.sunL*smooth(0.66,0.35,K.sunAlt)*smooth(0.0,0.04,K.sunAlt); // v11.88: a cell in reach, and the dome draws the bow only on its curtain (or in the rain here) // a bow needs sun behind you and rain in front; below 42° or there is no bow above the horizon
  {const u=WIND_U*(0.15+0.85*K.windS)*(1+(GALE.u-1)*K.storm);K.wind[0]=Math.cos(WIND_A)*u;K.wind[1]=Math.sin(WIND_A)*u;} // a calm leaves a breath of the trades; v11.321: the weather's wind eased (K.windS) — it was the gust at the camera, ×1.8 in a shower's rain, so the whole sky sped up within seconds as a shaft reached you
  K.windOff[0]+=K.wind[0]*dt;K.windOff[1]+=K.wind[1]*dt;windOffU.value.set(K.windOff[0]%CAU_GUST[0],K.windOff[1]%CAU_GUST[0]); // the wind's integral, real time: the clouds drift with it (their field's offset is its negative, FOG_CLD: v11.321 — it was the integral itself, so the deck drifted upwind); and the caustic's gusts' (scene.js, v11.39), modulo the gust tile
  K.starT=sunHA(clockH); // the stars turn with the sun (no year is decided: the same stars every night)
  // the cirrus' colour: at CIRRUS_H it stays in the sun until the sun is ~3 degrees under the horizon (the depression for 9.5 km),
  // lit then by the reddened light of a sun that low — the pink after sunset — and by day a white a touch warmer than the sky; unlit it
  // is the night sky's grey, moonlit a little
  {const dep=Math.sqrt(2*CIRRUS_H/6.371e6),cl=smooth(-dep-0.02,-dep+0.02,K.sunAlt),lc=skyLerp(cirrTmp,SKYC,4,K.sunAlt+dep);
    for(let i=0;i<3;i++){const lit=lc[i]*0.78+K.zen[i]*0.30+0.06,nt=K.zen[i]*0.55+K.hor[i]*0.15+MOONC[i]*K.moonL*0.4;K.cirrC[i]=lerp(lerp(nt,lit,cl),K.hor[i]*1.02,gk);}} // v11.87: under an overcast the cirrus goes to the grey sky's own colour (it was ×(1−0.55·gk): brown streaks through the gaps of a shower's deck, seen 24 Sep); unlit, the cirrus is darker than the twilight behind it (a silhouette), not lighter — it was zen·0.9+hor·0.35, a field of pale ticks over the stars (seen 23 Sep)
  // the deck's sunlight (v11.87, clouds.js CLD_S): at CLOUD_H the deck stays in the sun until the sun is ~0.8° under the horizon, lit then from below by the reddened light of a sun that
  // low — the undersides amber and pink at sunset while the tops go grey; by day a white barely warmer than the sky. To v11.86 the deck's lit colour followed the beam's strength, so
  // at sunset the clouds went blue-grey as the sun weakened, the one hour they should be lit
  {const dep=Math.sqrt(2*CLOUD_H/6.371e6);CLD_S.deckL=smooth(-dep-0.015,-dep+0.03,K.sunAlt)*(1-0.5*K.rainA);const lc=skyLerp(cirrTmp,SKYC,4,K.sunAlt+dep),dim=(0.55+0.45*smooth(0,0.15,K.sunAlt))*(1-0.55*K.storm);/* v11.384: a gale's cloud lies under a higher sheet; to v11.383 its gaps showed noon's white edges */for(let i=0;i<3;i++)CLD_S.deckC[i]=lc[i]*dim;} // dim: a sun on the horizon is dimmer than the keyframes' colour says (their red stays 1.0), so the lit sides at sunset are vivid, not noon-bright
  FOG_T[0]=K.skyL;
  FOG_S[0]=K.lum.x;FOG_S[1]=K.lum.y;FOG_S[2]=K.lum.z;FOG_S[3]=SEA_FOG.sun*clamp(K.lumL/Math.max(K.skyL,0.02),0,1.2); // the veil's glow toward the light: the beam's share of the sky's light
  sun.position.copy(K.lum).multiplyScalar(100);sun.color.setRGB(K.lumC[0],K.lumC[1],K.lumC[2]);
  // the sun under water (v11.13, scene.js SUN_W): the luminary refracted at the surface (sin θw = sin θa / 1.33: never flatter than 48°
  // from the vertical), and the beam's share of the light — the caustics and the shadows scale by it: nothing under cloud or rain,
  // little from a low sun (a grazing beam mostly reflects), a full moon's share under a clear sky, a crescent's not
  {const L=K.lum,ly=L.y;if(ly>0.01){const sa=Math.sqrt(Math.max(0,1-ly*ly))/1.33,cwr=Math.sqrt(1-sa*sa),hl=Math.max(Math.hypot(L.x,L.z),1e-6);SUN_W[0]=L.x/hl*sa;SUN_W[1]=cwr;SUN_W[2]=L.z/hl*sa;}else{SUN_W[0]=0;SUN_W[1]=1;SUN_W[2]=0;}
    const bk=clamp(K.lumL/Math.max(K.skyL,0.02),0,1)*clamp(K.lumL*3,0,1);SUN_W[3]=bk*(FX.golden?fresnelT(ly):smooth(0.03,0.3,ly));SKY.beamV=bk*smooth(0.03,0.3,ly);} // v11.176: the beam by Fresnel's transmission (world.js GOLD); beamV, the old gate, for the veil's tint
  {const b=K.beamV;for(let i=0;i<3;i++)K.tintV[i]=FX.dusk?lerp(K.tintS[i],K.tint[i],b):K.tint0[i];if(!FX.dusk)for(let i=0;i<3;i++){K.tintS[i]=K.tint0[i];K.tint[i]=K.tint0[i];}} // v11.172: the veil's tint, the sky's light and the beam's by the beam's share; `dusk light` off, every tint the old one
  FOG_T[1]=K.tintV[0];FOG_T[2]=K.tintV[1];FOG_T[3]=K.tintV[2]; // the veil's tint in the top 40 m (scene.js fogVeil)
}
// One dome that follows the camera, shown only when the camera is above water, and one shader that is the whole sky (v11.17 rewrote
// most of it; DESIGN, The sky). In order: the gradient (horizon = the air fog's colour, zenith above, brightest toward the sun and
// darkest 90° from it as a Rayleigh sky is, with a broad aureole round the sun from the haze); the glow round a low sun; the stars —
// two hashed grids in the sky's own frame (a 3D cell grid on the unit sphere, so a star is the same round dot everywhere: the old
// azimuth/elevation grid drew them as radial dashes near the pole and the zenith), a band of a galaxy with a dark lane, hidden by
// day and washed by the moon; the wanderers (PLANETS: steady, untwinkling, on the sun's track, out in the twilight before the stars);
// the moon — a sphere lit by the sun's actual direction, so the phase is geometry, with the planet's own light on its dark side and
// mare-like patches; the sun's disc; the cirrus (a streaked field at CIRRUS_H moving on the upper wind, thin, sunlit pink after
// sunset); the cumulus as a volume (cloudVol, v11.89: clouds.js's field read from the atlas and marched, the light banded after the cloud; the slices of
// v11.17 struck v11.90); then the boundary-layer
// haze (MIST_GLSL mistFar: the same layer every fragment in air integrates, here to infinity — the horizon's white band, glowing
// toward the light), the sun's glare, and the bow. The moon's disc, the stars and the planets only pay for pixels near them.
const uSunG={value:0}; // a low sun's glare now (v11.NNN, sunGlare)
const skyU={uVig:{value:VIG},uAir:{value:FOG_SKG},uSkH:{value:FOG_SKH},uShdC:{value:new THREE.Vector3()},uAirX:{value:new THREE.Vector3(AIR.ray[0],AIR.ray[1],AIR.ray[2])},uZen:{value:new THREE.Vector3()},uHor:{value:new THREE.Vector3()},uGlow:{value:new THREE.Vector3()},uSunC:{value:new THREE.Vector3()},uLumC:{value:new THREE.Vector3()},uCirrC:{value:new THREE.Vector3()},
  uSun:{value:new THREE.Vector3()},uMoon:{value:new THREE.Vector3()},uLum:{value:new THREE.Vector3()},uCam:{value:new THREE.Vector3()},uWind:{value:new THREE.Vector2()},uUpper:{value:new THREE.Vector2()},uIce:{value:new THREE.Vector4()},uSkF:{value:FOG_SKF},
  uDay:{value:1},uNight:{value:0},uCover:{value:0},uRain:{value:0},uMoonL:{value:0},uLumL:{value:1},uStarT:{value:0},uTime:timeU,uBow:{value:0},uCloudH:{value:CLOUD_H},uCirrusH:{value:CIRRUS_H},uCirr:{value:0},uCamH:{value:0},uSkyStep:{value:0},uEclS:{value:0},uEclL:{value:0},uFxCloud:{value:1},
  uDeckC:{value:new THREE.Vector3(1,1,1)},uDeckL:{value:0},uSunG:uSunG,uCld:{value:FOG_CLD},uCldB:{value:FOG_CLDB},uCellA:{value:FOG_CELLA},uCellB:{value:FOG_CELLB},uRainK:{value:FOG_RAINK},uRainL:{value:FOG_RAINL},uFntA:{value:FOG_FNTA},uFntB:{value:FOG_FNTB},uCldL:{value:FOG_LIFE},uCldTex:cldTexU,uCldDet:cldDetU,uVolT:{value:new THREE.Vector2(CLOUD_T,CLOUD_T)},uSkyFx:{value:new THREE.Vector4(1,1,1,1)},uSkD:{value:FOG_SKD},uFloorMap:{value:floorMap},uLagMap:{value:lagMap},uWmO:{value:WM_O}, // v11.178: the switches (cloud light, airglow, twilight, lagoon glow), the tone's, the floor map for the lagoon glow
   // v11.89 (clouds.js): the atlas, the deck's depth (a plain deck's, the deepest cell's) // v11.87 (clouds.js): the deck's sunlight and its colour, the lumps' share (the deck fades out under them), the field's state
  uCldRT:{value:null},uCldRes:{value:new THREE.Vector4(1,1,0,1)},uLid:{value:new THREE.Vector4()},uFrJ:{value:0},uEye:{value:1},uMist:{value:MIST_P},uMistC:{value:MIST_C},uMistL:{value:MIST_L},uMistW:{value:MIST_W},uPlanD:{value:new Float32Array(9)},uPlanC:{value:new Float32Array(PLANETS.map(p=>[p[1][0],p[1][1],p[1][2],p[2]]).flat())}};
// The ground under the deck (v11.325, a second part; the person, 13 Dec 2026, of v11.325 from over the deck by the giant: "I just see the mountain on top. like it's just
// sortof been sliced in two"). The lid lays the march over everything under the deck's top, and the march ran from the top to the base whatever stood in
// the way, so a slope under the top took every cloud behind the mountain: the hill cut level at the lid's height, the clouds past it drawn over its foot.
// Now the march stops where its ray goes under the ground. The ground is the horizon's lattice (horizon.js hzMember: its heights as each member is built),
// every GND.step m, in bytes of GND.q m (to 4080) — land only, the sea 0 — and the march reads it only under the highest (uGndM): one fetch a step there. Only with the lid or the shell on
// (cloudLid): under the deck the march is the dome's alone, behind the world, and the read (a fifth more march at the coast, test/fill.js) would buy nothing.
const GND={step:200,q:16,eye:1,k:1,i0:0,j0:0,w:0,h:0,d:null,max:-1e9,top:-1e9,tex:null,dirty:false};
skyU.uGnd={value:(function(){const t=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat,THREE.UnsignedByteType);t.needsUpdate=true;return t;})()};skyU.uGndT={value:new THREE.Vector4(0,0,0,0)};skyU.uGndM={value:-1e9};skyU.uGndE={value:0};skyU.uLidS={value:0};skyU.uFrontP={value:new THREE.Vector2(-1,-2)}; // v11.325: where the shell's cloud starts (cloudLid) and the near camera's depth terms
// the box: the tops that reach the deck's lowest base (CLOUD_H under the strongest cell): the march never goes under it, so lower land can stop no ray
// (seed 32: the giant, m122 and m109 of 15 — ~1000 × 475 texels, against 2386 × 1466 for the horizon's whole box)
function gndSetup(x0,z0,S,tops){const k=Math.max(1,Math.round(GND.step/S)),G=k*S,lo=CLOUD_H*(1-SHWR.drop),T=tops.filter(q=>q.h>lo);GND.k=k;if(!T.length)return;
  const i0=Math.floor(Math.min(...T.map(q=>q.x-q.t-x0))/G),i1=Math.ceil(Math.max(...T.map(q=>q.x+q.t-x0))/G),j0=Math.floor(Math.min(...T.map(q=>q.z-q.t-z0))/G),j1=Math.ceil(Math.max(...T.map(q=>q.z+q.t-z0))/G),w=i1-i0+1,h=j1-j0+1;
  GND.i0=i0;GND.j0=j0;GND.w=w;GND.h=h;GND.d=new Uint8Array(w*h*4);GND.max=-1e9;
  const t=new THREE.DataTexture(GND.d,w,h,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;GND.tex=t;skyU.uGnd.value=t;
  skyU.uGndT.value.set(x0+(i0-0.5)*G,z0+(j0-0.5)*G,1/(w*G),1/(h*G));}
function gndPut(i,j,h){if(!GND.d||h<=0||i%GND.k||j%GND.k)return;const gi=i/GND.k-GND.i0,gj=j/GND.k-GND.j0;if(gi<0||gj<0||gi>=GND.w||gj>=GND.h)return;GND.d[(gj*GND.w+gi)*4]=Math.min(255,Math.round(h/GND.q));GND.dirty=true;if(h>GND.max)GND.max=h;}
// the ground as the march reads it (bilinear between the texels' centres, as the GPU filters), for the eye's clearance (cloudLid: uGndE lowers the
// ground the march reads so the eye is GND.eye over it — on a crest the 200 m texels stand over the real ground, and every ray would start in it)
function gndAt(x,z){if(!GND.d)return -1e9;const T=skyU.uGndT.value,fx=(x-T.x)*T.z*GND.w-0.5,fz=(z-T.y)*T.w*GND.h-0.5,i=Math.max(0,Math.min(GND.w-2,Math.floor(fx))),j=Math.max(0,Math.min(GND.h-2,Math.floor(fz))),a=Math.min(1,Math.max(0,fx-i)),b=Math.min(1,Math.max(0,fz-j)),D=GND.d,W=GND.w,g=(p,q)=>D[(q*W+p)*4]*GND.q;
  return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;}
function gndFlush(){if(!GND.tex||!GND.dirty)return;GND.dirty=false;GND.tex.needsUpdate=true;GND.top=GND.max+GND.q;}
const SKY_VS='varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
// The sky's noise and its clouds as strings (v11.49): the cumulus deck (marched base to top), the scud and the cirrus were inline in SKY_FS; the surface's
// window draws them too now, refracted per facet, so the clouds are seen from under the water (WATER.md item 6 said the window had none — the person, 14 Sep:
// "I can't see the skybox"). cirrusA(d) is the cirrus'
// alpha. Both read the sky's uniforms (SURF_MAT binds skyU's own objects for them). SKY_FS is the reference for everything else in the dome.
const SKY_NOISE_GLSL=['float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}','float h31(vec3 p){return h21(vec2(dot(p,vec3(1.0,57.0,113.0)),dot(p,vec3(7.7,13.3,31.1))));}','float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=h21(i),b=h21(i+vec2(1.0,0.0)),c=h21(i+vec2(0.0,1.0)),d=h21(i+vec2(1.0,1.0));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}','float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.07+vec2(17.3,9.1);a*=0.5;}return s*1.0667;}'].join('\n')+'\n';
// v11.87 (CLOUDS.md §3): the cirrus is thresholded on a coarse field for where it is (sheets ~20 km along the upper wind) and a fine one for its fibres, so half
// cover is fewer streaks, not shorter ones (it was one threshold on the fine field: a sky of dashes at any partial cover, seen 23 Sep). The cumulus deck that lived
// here (five marched slices of a flat map, v11.17–v11.89) is struck (v11.90): cloudVol below is the clouds.
// v11.349 (CLOUDS.md §13; the person, 17 Dec 2026: "looks 3D now, volume later"): the cirrus with a thickness, a light and a fall. Two sheets of the
// same fibres (CIRR.dz under and over CIRRUS_H, each its own place in the sky, so as the eye moves or turns they slide over each other, where one
// plane moved as a whole), slid along the upper wind by its shear (CIRR.shear m a metre up: the fibres lean); each fibre lit by the slope of its
// own density toward the sun (read CIRR.ls m sunward: a fibre's sunward edge bright, its lee side in its own shade, CIRR.lit/CIRR.shade; none at
// night or under an overcast); under them the fall streaks, two faint sheets (CIRR.fall m under) of the same fibres read where the heads were
// (CIRR.lag m upwind a metre down: falling ice meets the slower wind below and trails behind its head), so a head hangs a hooked tail. The
// coarse field (where the cirrus is) once, at CIRRUS_H; nothing past it where it is clear. Its light is vCirL, read after cirrusA by SKY_FS.
const CIRR={dz:120,shear:1.5,ls:900,lit:0.30,shade:0.18,core:0.18,amp:0.26,fall:[500,1000],lag:1.2,fa:[0.16,0.10],fl:0.80,blur:[0.75,0.45]};
const CLOUD_GLSL=['float vCirL=1.0;','float cirrN2(vec2 p){return (vn(p)*0.5+vn(p*2.07+vec2(17.3,9.1))*0.25)*1.3333;}', // fbm's first two octaves, for what is read soft
  'vec2 cirrP(vec3 d,float h,float s){vec2 ua=vec2('+Math.cos(UPPER_A).toFixed(4)+','+Math.sin(UPPER_A).toFixed(4)+');vec2 cq=uCam.xz+d.xz*(h/d.y)+uUpper+ua*s;return vec2(dot(cq,ua),dot(cq,vec2(-ua.y,ua.x)))*vec2(1.0/7000.0,1.0/1600.0);}',
  'float cirrusA(vec3 d){float up=d.y;vCirL=1.0;',
  '  if(uCirr<0.002||up<0.012||uCirrusH<'+(CIRR.fall[1]+50)+'.0)return 0.0;',
  '  float cov=fbm(cirrP(d,uCirrusH,0.0)*0.30+vec2(5.7,1.3));float thc=0.70-0.30*uCirr;float wh=smoothstep(thc,thc+0.16,cov);if(wh<0.002)return 0.0;',
  '  float fade=smoothstep(0.012,0.09,up),sk=smoothstep(-0.06,0.05,uSun.y)*(1.0-smoothstep(0.55,0.85,uCover));vec2 su=normalize(vec2(dot(uSun.xz,vec2('+Math.cos(UPPER_A).toFixed(4)+','+Math.sin(UPPER_A).toFixed(4)+')),dot(uSun.xz,vec2('+(-Math.sin(UPPER_A)).toFixed(4)+','+Math.cos(UPPER_A).toFixed(4)+')))+1e-5)*vec2('+(CIRR.ls/7000).toFixed(5)+','+(CIRR.ls/1600).toFixed(5)+');',
  '  float tr=1.0,lt=0.0,wl=0.0;',
  '  for(int k=0;k<2;k++){float dz=k==0?-'+CIRR.dz.toFixed(1)+':'+CIRR.dz.toFixed(1)+';vec2 cp=cirrP(d,uCirrusH+dz,dz*'+CIRR.shear.toFixed(2)+');',
  '    float a=fbm(cp),fib=k==0?a*0.7+0.3*fbm(cp*vec2(1.0,2.5)+vec2(2.3,7.1)):a,dn=wh*smoothstep(0.50,0.76,fib);if(dn<0.002)continue;',
  '    float sl=cirrN2(cp)-cirrN2(cp+su),l=1.0+sk*('+CIRR.lit.toFixed(2)+'*smoothstep(0.0,0.12,sl)-'+CIRR.shade.toFixed(2)+'*smoothstep(0.0,0.12,-sl));float al=dn*'+CIRR.amp.toFixed(2)+'*fade;l*=1.0-'+CIRR.core.toFixed(2)+'*sk*smoothstep(0.35,0.9,dn);lt+=tr*al*l;wl+=tr*al;tr*=1.0-al;}',
  '  for(int k=0;k<2;k++){float dz=k==0?'+CIRR.fall[0].toFixed(1)+':'+CIRR.fall[1].toFixed(1)+';vec2 cp=cirrP(d,uCirrusH-dz,dz*'+CIRR.lag.toFixed(2)+'-'+CIRR.dz.toFixed(1)+'*'+CIRR.shear.toFixed(2)+');',
  '    float dn=wh*smoothstep(0.50,0.78,cirrN2(cp*vec2('+CIRR.blur[0].toFixed(2)+','+CIRR.blur[1].toFixed(2)+')));float al=dn*(k==0?'+CIRR.fa[0].toFixed(2)+':'+CIRR.fa[1].toFixed(2)+')*fade;lt+=tr*al*'+CIRR.fl.toFixed(2)+';wl+=tr*al;tr*=1.0-al;}',
  '  vCirL=wl>1e-4?lt/wl:1.0;return 1.0-tr;}',
].join('\n')+'\n';
// The volume (v11.89, CLOUDS.md §8): the deck marched as a slab of density — the ray's entry and exit of the slab (the base uCldB.w to the deepest top uVolT.y; a camera
// inside it starts at itself: fogged in on the giant's summit), up to Q.march steps growing with the distance (VOL_DT) with an ordered 4×4 dither of the start (a hashed jitter was speckle, a small one bands; since v11.314 a pandiagonal magic square, each row, column and diagonal the same sum, so CLDP's 4×4 box cancels it where the cloud changes across the block too: the old order climbed with x and left vertical stripes), the density off the atlas (clouds.js cldDensT), the transmittance by
// VOL_SIG; at every step with cloud two samples toward the luminary (VOL_L1, VOL_L2 m) give the light that reaches it — the sun's share is the mean over the ray's cloud,
// quantised to three steps (the light banded after it has passed through the cloud: terminator lines on a form, not contours of a map), the ambient by the mean height in the
// deck (the base darker); a low sun lights the bases and the sunward sides on its own, since the light samples from a base leave the cloud sideways into clear air; the
// silver lining stays (forward scatter for thin cloud); the whole fogged toward the horizon by the mean distance of what was seen (aerial perspective). VOL_FAR caps the march: the lowest degrees of the sky ran 45 km through the slab.
// land (v11.367): the ground's share of that grey — the sea and the land under the deck are already seen through the haze layer the clouds stand over (world.js HAZE); the
// whole of it on them too turned the sea to milk from 6 km (test/depth_page.js, the far deck)
const AIR_X=[AIR.ray[0],AIR.ray[1],AIR.ray[2]],VOL_AIR={H:8000,b:4.76e-5,land:0.35,rise:1100,soft:0.12,s0:300,s1:1500};
// VOL_HIGH (v11.379): the march's step grows with the distance (VOL_DT), and from 60 km up it was longer than the deck is deep: a cloud was met by one ray in two, then in five, and the deck went out
// over its own shadows. A step is now no longer than an n-th of the ray's stretch through the deck, and the fields' blur follows it, to px of the distance (about two pixels). Under ~8 km up nothing is changed by it.
const VOL_HIGH={n:8,px:0.0015};
const VOL_SIG=1/120,VOL_SIGL=1/150,VOL_L1=120,VOL_L2=300,VOL_FAR=16000,VOL_DT=[30,0.018],VOL_DECK={soft:40,blend:200,far:3,fade:0.5,R:6.371e6,graze:0.25,k:Q.march>=60?0.1:0.3,back:12,n:0};
// v11.329: from the deck or over it (dk) a ray's steps start fine and grow with its way into the deck, (t − t0)·VOL_DECK.k, to the ray's length over
// Q.march (as to v11.328, all along it: 600 m on a level ray, 1.7 km on the low tier) — on the high tier 30 m to 300 m, 100 at 1 km, 300 at 3; the low
// tier 90 m at 300 m. A cloud a step wide was hit or missed by the step's jitter, and over the frames its opacity was the share of them that hit it: from
// beside a thick cloud, or passing through one, the horizon showed through (the person, 14 Dec 2026: "typically I see right through the clouds and into
// the horizon or the mountain line"). The steps added near come on top of the old budget (VOL_DECK.n the most a level ray takes: 108 on the high tier, 44
// on the low): taking them from it made the far deck's steps coarser than 600 m, and from over the deck its clouds grainy (seen).
// v11.375 (the person, 22 Dec 2026: "passing through somewhere from 500 to 1000m shows a band or two that passes over the clouds and changes their shape
// subtly"): those long steps are the near-level rays' alone, so they made a strip at the eye's own level, and it went up the clouds as the eye did. In it a
// cloud's lumps were read levels too coarse for its distance (vMidL, vDetL and vFarE took the step's length) and it was met a step's length too deep, darker.
// Now what is read is by the distance alone (dL), the same from any height, and a long step crosses clear air only: one that lands in cloud goes back to the
// last clear sample (tc) and on by the distance's own steps (dF) until it is out again (fn, the metres still to go so), `back` more steps allowed for it.
VOL_DECK.n=(()=>{const L=VOL_FAR*VOL_DECK.far,u=L/Q.march;let t=0,n=0;while(t<L&&n<1000){t+=Math.max(VOL_DT[0],t*VOL_DT[1],Math.min(t*VOL_DECK.k,u));n++;}return n;})(); // VOL_DECK (v11.317): with the eye within `blend` m of the deck's base or over it (dk), the march reaches VOL_FAR × far, fades a rising ray's cloud by the distance it starts at (from fade × the reach) where under the deck it fades by the ray's angle, and takes no step shorter than the ray's path through the deck ÷ Q.march, so it crosses all of it (near the deck the steps ran out short of the far side: the clouds shrank as you neared them). v11.319: a falling ray meets the deck curved with the planet (radius R; its drop t²·|d.xz|²/2R raises every sample), so from over it the deck runs on to its own horizon, as far as √(2R·h) (122 km from 1.2 km over its top), and fades only where the ray grazes it (the root's √D over the ray's fall, to `graze`) — where the haze (fk) has already made it the horizon's colour; to v11.318 it was flat and faded from 24 km to the reach, 48 km, so from a summit a band of the sky's horizon showed between its far edge and the horizon (the person, 12 Dec 2026: "a strange line on the horizon also cutting through"). The reach is now the most a ray travels inside it (t0 + VOL_FAR × far); // the extinction per metre of full density (a 300 m path is 92% opaque); the light samples' extinction; the two light samples' distances (m); the march's reach (m); the step: the greater of 45 m and 2.2% of the distance (v11.89: an even step over the slab was 400 m on a low ray and drew the far clouds' sides as stripes)
// The sky in the world's palette (v11.178; the person, 18 Nov 2026: the clouds' dark undersides "resemble the night sky in a way that is hard to distinguish",
// and "not being sure where is sky until you see stars can be off-putting" — "make the sky and the clouds part of the palette"). To v11.177 the cloud's light was
// made of the sky's colours (its shade zen·0.9 + hor·0.2 by night, half that pulled to grey by day): the core of a cloud at night was the night sky to the level,
// and by day a darker sky-blue. A cloud is white droplets: its colour is the light that reaches it. CL_LIT, with `cloud light` on: the dome's light on it is the
// sky's mean (zen·0.55 + hor·0.45) with all but `sat` of its colour gone (lit from every side by a sky brightest at the horizon, and from below by a dark sea);
// the shade `shD` of that by day, `shN` by night — below the sky behind it, so an unlit cloud at night is a dark starless shape, as it is over an open sea; the
// side toward the luminary at night `litN` of it plus the moon's light × `moon`; under rain `rain`; the three light bands' edges eased over ±`soft` of a band.
// LAGOON, with `lagoon glow`: a base over shallow water is lit from below by it — the turquoise on a cloud's underside the Pacific's navigators read for an atoll
// out of sight. Under the mean point of what the ray saw, how much of a pale floor shows through the water (far.js lagGlow, LAG: the floor's colour and its depth, `lagMap`): `tint` × `k`, the most at the
// base (by the height in the deck) and on the shaded side. v11.NNN (the colour audit): only a pale floor sends light up. To v11.498 it asked the depth alone, 1 to 40 m, at twice the strength, with a hard edge at the
// waterline, so the clouds over the first coast's black sand and lava carried green patches with straight sides.
// v11.367 (the person, 22 Dec 2026: "Smooth light please"): the three bands are gone; the sun's share runs smooth from `lo` to `hi` of what the two samples
// say, the lumps' hollows (vCav) taking `cav` of it off and their crowns adding it, and `cavA` of the sky's. The light that gets through the cloud has two parts, as in a
// real one: `k1` of it lost fast (the sun's own beam), the rest slowly (scattered on and on). The second sample stands further out under a low sun (`far` m
// at sin 0.1, VOL_L2 from 0.6): the light comes the long way through. Past `deep`[0] of the view
// left through the cloud the light is read again only every `deep`[1] m: what is behind that adds little, and it was a third of the new cost. The shade (cldShade, one function for the march and the eye's fog): bluer and deeper the
// lower the sun — a real sunset's shaded sides read 0.42 of the lit (a photograph from an airliner), ours 0.70 — since what lights them is the blue overhead (`zen` of it), not
// the glow behind them: by `low` (the sun's sine, none over the first, all under the second) `satL` of the sky's colour kept, and `shL` of its light.
const CL_LIT={sat:0.30,shD:0.92,shN:0.45,litN:0.80,moon:0.30,rain:0.55,lo:0.0,hi:1.14,cav:1.0,cavA:0.7,deep:[0.45,150],k1:[0.72,1.3],k2:[0.28,0.3],far:800,low:[0.55,0.10],satD:0.42,satL:0.72,shL:0.74,zen:0.85},CLD_SHC=[0,0,0];
function cldShade(){const K=SKY,z=K.zen,h=K.hor,d=smooth(0,0.5,K.dayK),lo=smooth(CL_LIT.low[0],CL_LIT.low[1],K.sunAlt)*smooth(0.02,0.25,K.dayK),w=lerp(0.55,CL_LIT.zen,lo),r=z[0]*w+h[0]*(1-w),g=z[1]*w+h[1]*(1-w),b=z[2]*w+h[2]*(1-w),
  lm=0.25*r+0.62*g+0.13*b,s=lerp(lerp(CL_LIT.sat,CL_LIT.satD,d),CL_LIT.satL,lo),k=lerp(CL_LIT.shN,CL_LIT.shD,d)*lerp(1,CL_LIT.shL,lo);CLD_SHC[0]=(lm+(r-lm)*s)*k;CLD_SHC[1]=(lm+(g-lm)*s)*k;CLD_SHC[2]=(lm+(b-lm)*s)*k;return CLD_SHC;}
// GLORY (v11.367): what an eye over a lit deck sees round the point opposite the sun. The glory: rings of colour on the cloud, red outermost, `r` the
// first bright ring's radius (rad) for red, green and blue in droplets ~10 µm across the radius (2.4° for red, the Hong Kong Observatory's), fainter outward by
// `fall`; smaller droplets, wider rings, so the size runs ±`var` from cloud to cloud (the regional cover's noise). The cloudbow: the rainbow's kin in droplets
// too small to part the colours, a pale arc at `bow` rad, `bw` wide. Both by the sun on the cloud (q, the deck's light).
// ICE (v11.369, CLOUDS.md §21): the halo. The cirrus is ice, and a six-sided crystal turns light by 22° at the least, red a little less than blue (`r`, rad): a ring
// round the sun or a bright moon, its inner edge sharp and red (`in`), fading outward (`fall` /rad), only where the ray meets ice. Streaked cirrus gives it in scraps
// (seen), so on its days the ice is also a thin even veil, cirrostratus, up to `veil` of the sky's light: the whole ring. Flat crystals lie level as they fall and
// give the sun dogs: a bright patch each side at the sun's own height (`dog`; `dw` wide, `dh` high, a tail outward), a little outside the ring and further out the higher
// the sun, gone past 60° up. By K.ice (updateSky): thick cirrus, on the days its crystals are the right ones; `moon` the moon's share. uIce: the strength, the
// dogs' azimuth from the sun (rad), the dogs' strength, the veil.
const MILKY_TAPS=[];for(let i=0;i<12;i++){const r=1300*Math.sqrt((i+0.5)/12),a=i*2.39996;MILKY_TAPS.push([r*Math.cos(a),r*Math.sin(a)]);} // v11.369: a base 650 m up is lit by the sea for a kilometre or so round (one read under it: a hard line across the cloud, seen); only on a milky night
const GLORY={r:[0.0436,0.0365,0.0310],k:0.28,fall:1.35,var:0.35,bow:[0.692,0.684,0.672],bw:0.052,bk:0.08},ICE={r:[0.3780,0.3835,0.3905],in:0.010,fall:24,k:0.17,moon:0.4,dog:0.42,dw:0.020,dh:0.018,tail:9,n:1.311,veil:0.22},LAGOON={k:0.9,tint:[0.90,1.06,1.06]};
// AIRGLOW, with `airglow`: the upper air's own faint light, at night the most of a moonless sky's — brighter toward the horizon by the layer's slant depth (van
// Rhijn's 1/√(1 − (R/(R+h))²·cos²) for a layer at 90 km, `r` its (R/(R+h))², held to `max`) and dimmed in the last degrees (`ext`): the sky above the sea is
// lighter than the sea, so its line shows, and the clouds stand dark against it. `col` its level at the zenith, × (1 − dayK).
// TWI, with `twilight`: scene.js.
const AIRGLOW={col:[0.0050,0.0058,0.0054],r:0.9723,max:4.0,ext:0.06};
// The world's depth for the clouds (v11.327; CLOUDS.md §11, stage 2). WD.depth (scene.js) holds both passes: the horizon pass drawn into the back
// half of the depth range (uWDk.x = WD.split to 1) with its own camera's planes (uHzK), the world into the front half (0 to WD.split) with the camera's
// (uWDk.yz), so nothing between them is cleared. wdZ: a stored depth back to the view's depth (m), 1e9 where nothing was drawn (the sky).
// The world's far plane is stored as WD.split, which a 24-bit depth rounds to a step past it (v11.328): to WD.split + 1e-6 is the world's (the horizon pass's
// near plane would be 20.00004 m there, where it draws nothing), not the horizon pass's 20 m — read as that, a pixel at the world's edge took no cloud (dark specks
// along 1600 m on the giant's flank) and the march's rays there stopped at 20 m.
const WD_U={uWD:{value:WD.depth},uWDk:{value:new THREE.Vector4(0.5,0.2,1600,0)},uHzK:{value:new THREE.Vector2(20,250000)},uFwd:{value:new THREE.Vector3(0,0,-1)},uNearK:{value:0},uLoTx:{value:new THREE.Vector2(1,1)}};Object.assign(skyU,WD_U); // v11.328: the dome's too (cldUp)
const WD_GLSL='uniform sampler2D uWD;uniform vec4 uWDk;uniform vec2 uHzK;uniform vec3 uFwd;uniform float uNearK;uniform vec2 uLoTx;\nfloat wdZ(float d){if(d<uWDk.x+1e-6){float w=min(d/uWDk.x,1.0);return uWDk.y*uWDk.z/(uWDk.z-w*(uWDk.z-uWDk.y));}if(d<1.0){float w=(d-uWDk.x)/(1.0-uWDk.x);return uHzK.x*uHzK.y/(uHzK.y-w*(uHzK.y-uHzK.x));}return 1e9;}\n';
// cldUp (v11.328, from CLD_OVR's own of v11.327): the march's cloud at a full-size pixel uv whose depth is z (1e9 the sky) — the four march pixels
// round it, each weighted by its share (bilinear) and by how near its depth is to z (CLD_OVER.k: e^(−k·r²), r the difference over the nearer); where none
// is near (a twig thinner than a march pixel), the nearest-depth one, its cloud scaled by the depths' ratio, no less than the eye's cloud fog to z (uNearK).
// The overlay's for what the world drew; the dome's for the sky (z 1e9) since v11.328: read bilinearly, a sky pixel beside a leaf took the march pixel that
// ran to the leaf and stopped, and every leaf and branch against a cloud wore a rim of clear sky.
const CLD_OVER={k:400,same:'0.0015',zs:30000}; // zs (v11.351, CLOUDS.md §14): past it every depth is the sky's in the matching — from inside the deck the far sea (40 km) and the sky beside it read as a leaf and the sky, and the sea's horizon became a row of dashes // same: under it all four march pixels count as at the pixel's depth (e^(−k·r²) over 0.999)
// v11.331: the four texels written out, not looped, rr and zz set before use, and read at level 0 (textureLod on WebGL2): Windows' compiler (FXC)
// warned of a gradient in a loop (X3595) and of rr, zz read unset (X4000) — harmless, but every load printed them, and a level-0 read is what
// a texture without mipmaps gives anyway
const CLDUP_O=[[0,0,'x'],[1,0,'y'],[0,1,'z'],[1,1,'w']],cldUpTx=(s,uv)=>GL2?'textureLod('+s+','+uv+',0.0)':'texture2D('+s+','+uv+')';
const CLDUP_GLSL='vec4 cldUp(vec2 uv,float z){vec2 q=uv/uLoTx-0.5,i0=floor(q),f=q-i0;vec4 rr=vec4(0.0),zz=vec4(0.0);float zi,zs=min(z,'+CLD_OVER.zs.toFixed(1)+'),zt;'+
  CLDUP_O.map(([x,y,c])=>'zi=wdZ('+cldUpTx('uWD','(i0+vec2('+x+'.0,'+y+'.0)+0.5)*uLoTx')+'.r);zz.'+c+'=zi;zt=min(zi,'+CLD_OVER.zs.toFixed(1)+');rr.'+c+'=abs(zt-zs)/max(min(zt,zs),1e-3);').join('')+
  'vec4 res;if(max(max(rr.x,rr.y),max(rr.z,rr.w))<'+CLD_OVER.same+')res='+cldUpTx('uCldRT','uv')+';else{vec4 acc=vec4(0.0),best=vec4(0.0),c;float ws=0.0,bz=1e9,br=1e9,w;'+ // all four at its depth: the filtered read (most pixels; the sky's)
  CLDUP_O.map(([x,y,k])=>'c='+cldUpTx('uCldRT','(i0+vec2('+x+'.0,'+y+'.0)+0.5)*uLoTx')+';w='+(x?'f.x':'(1.0-f.x)')+'*'+(y?'f.y':'(1.0-f.y)')+'*exp(-'+CLD_OVER.k.toFixed(1)+'*rr.'+k+'*rr.'+k+');acc+=c*w;ws+=w;if(rr.'+k+'<br){br=rr.'+k+';best=c;bz=zz.'+k+';}').join('')+
  'if(ws>1e-4)res=acc/ws;else{float an=1.0-exp(-uNearK*min(z,'+CFOG.deckR.toFixed(1)+')),a=min(best.a,max(best.a*clamp(z/bz,0.0,1.0),an));res=best*(a/max(best.a,1e-4));}}return res;}\n'; // one return (v11.338): Direct3D's compiler (ANGLE on Windows) warned X4000, "potentially uninitialized variable (f_cldUp)", at the early ones
// v11.361: whether the clouds are marched in a pass of their own (CLDP.on: WebGL2 and Q.cloudRes under 1). Then the dome and the lid only read that pass's
// target, and their shaders carry no march: since v11.188 each kept cloudVol in an `else` it never takes (it runs only with the clouds off, where it returns
// at once), and Chrome on Windows draws through ANGLE's Direct3D 11, which flattens an if that holds texture reads in a loop: both arms run, every dome pixel paying
// for a march nobody sees. The person's probes on both their Windows machines put the dome's one draw at 8 ms of 23 (the tower, low, #363) and 22 of 38
// (the 4060, high, under water, #366), where the software proxy, which takes the branch, puts it at a twentieth of the frame.
// The rule (ANGLE's OutputHLSL visitIfElse): an if whose arms hold a loop with an implicit-level texture read or a derivative in it, in its own code or
// anything it calls, is flattened. So the march's ground halvings (gndH) and the resolve's loops (PZ_GLSL) read by textureLod (cldUpTx; no mipmaps: the same
// texels). test/flatten.js lists every such if in the game's shaders (CLOUDS.md §18).
const CLD_SEP=Q.cloudRes<1&&GL2;
const VOL_GLSL=['uniform sampler2D uLagMap;float vMaxT=1e9,vNearK=0.0,vCldZ=1e9;\nfloat gndH(vec2 p){return '+cldUpTx('uGnd','(p-uGndT.xy)*uGndT.zw')+'.r*'+(255*GND.q).toFixed(1)+'-uGndE;}\nvec4 cloudVol(vec3 d,vec3 zen,vec3 hor){float up=d.y;float base=uCldB.w-uCam.y,top=base+uVolT.y;float dk=smoothstep(-'+VOL_DECK.blend.toFixed(1)+',0.0,-base);if((abs(up)<0.004&&dk<=0.0)||uFxCloud<0.5)return vec4(0.0);float far=mix('+VOL_FAR.toFixed(1)+','+(VOL_FAR*VOL_DECK.far).toFixed(1)+',dk);float t0,t1,cv=0.0,gk=1.0;', // v11.314: down too, from over the base (CLD_LID); v11.317: dk, the eye at the deck (below)
  '  if(up>=0.0){up=max(up,1e-5);if(top<=0.0)return vec4(0.0);t0=base>0.0?base/up:0.0;t1=min(top/up,far);}else{up=min(up,-1e-5);if(base>=0.0)return vec4(0.0);cv=dot(d.xz,d.xz)*'+(0.5/VOL_DECK.R).toExponential(6)+';float qt=-top,qb=-base,Dt=up*up-4.0*cv*qt;if(Dt<0.0)return vec4(0.0);float sD=sqrt(Dt);'+ // v11.319: the deck curved with the planet (VOL_DECK.R), the roots in their stable forms
  't0=qt>0.0?2.0*qt/(sD-up):0.0;float tx=qt>0.0?(cv>1e-12?qt/(cv*t0):1e9):(-up-sD<-1e-9?2.0*qt/(-up-sD):1e9),Db=up*up-4.0*cv*qb,tb=Db>=0.0?2.0*qb/(sqrt(Db)-up):1e9;t1=min(min(tb,tx),t0+far);gk=smoothstep(0.0,'+VOL_DECK.graze.toFixed(2)+',sD/(-up));}'+
  'bool vCut=vMaxT<t1;t1=min(t1,vMaxT);t0=max(t0,uLidS);if(t1<=t0)return vec4(0.0);float hf=mix(smoothstep(0.004,0.05,abs(up)),up>=0.0?1.0-smoothstep('+VOL_DECK.fade.toFixed(2)+'*far,far,t0):gk,dk);float dmin=dk*(t1-t0)/'+Q.march.toFixed(1)+';',
  '  vec2 bq=mod(floor(gl_FragCoord.xy),4.0),b2=mod(bq,2.0),bh=floor(bq*0.5);float jit=(4.0*(2.0*b2.x+3.0*b2.y-4.0*b2.x*b2.y)+(2.0*bh.x+3.0*bh.y-4.0*bh.x*bh.y)+0.5)/16.0;jit=fract(jit+uFrJ);float rowW=cldRowW(uCam.xz+d.xz*t0);',
  '  vec3 dayLit=mix(zen*2.2+hor*0.8,uDeckC*1.3,uDeckL*0.9),litC,shdC;',
  '  if(uSkyFx.x>0.5){vec3 sk=zen*0.55+hor*0.45;vec3 amb=mix(vec3(dot(sk,vec3(0.25,0.62,0.13))),sk,'+CL_LIT.sat.toFixed(2)+');litC=mix(amb*'+CL_LIT.litN.toFixed(2)+'+uLumC*uMoonL*'+CL_LIT.moon.toFixed(2)+',dayLit,max(uDay,uDeckL));shdC=mix(uShdC,amb*'+CL_LIT.rain.toFixed(2)+',uRain*0.5);}', // v11.178 (CL_LIT): the light that reaches the cloud, not the sky's colour
  '  else{litC=mix(zen*1.6+hor*0.6+uLumC*uMoonL*0.30,dayLit,max(uDay,uDeckL));shdC=mix(mix(zen*0.9+hor*0.2,mix(zen*0.5+hor*0.45,vec3(0.62,0.64,0.67),0.5),uDay),hor*0.5,uRain*0.5);}', // `cloud light` off: v11.90–177
  '  float sCv=0.0,T=1.0,sA=0.0,sS=0.0,sM=0.0,sT=0.0,fz=0.0,fzl=0.0,lt=1.0,ltT=-1e9,sH=0.0,sHw=0.0,gS=clamp(vNearK*'+(1/(CFOG.deck*CLD_SHEET.gate)).toFixed(3)+',0.0,1.0),d0=mix('+VOL_DT[0].toFixed(1)+','+CLD_SHEET.fine.toFixed(1)+',gS);vec2 sP=vec2(0.0);vec3 L=uLum;float lF=mix('+CL_LIT.far.toFixed(1)+','+VOL_L2.toFixed(1)+',smoothstep(0.1,0.6,L.y)),fw=pow(max(dot(d,uLum),0.0),16.0)*uDeckL*uDay;',
  '  float dCap=max(d0,(t1-t0)*'+(1/VOL_HIGH.n).toFixed(4)+'),t=t0,tc=t0,fn=0.0;for(int i=0;i<'+(VOL_DECK.n+VOL_DECK.back+(GL2?CLD_SHEET.extra:0))+';i++){float dF=max(d0,min(t*'+VOL_DT[1].toFixed(4)+',dCap)),dt=fn>0.0?dF:max(dF,min((t-t0)*'+VOL_DECK.k.toFixed(3)+',dmin));float ts=t+jit*dt,tp=t,sl=dt;t+=dt;if(ts>t1){if(!vCut||tp>=t1)break;ts=0.5*(tp+t1);}vec3 wp=uCam+d*ts;wp.y+=cv*ts*ts;bool last=vCut&&t>=t1;if(last)sl=t1-tp;if(wp.y<uGndM&&wp.y<gndH(wp.xz)){float lo=tp,hi=ts;for(int k=0;k<4;k++){float m=0.5*(lo+hi);vec3 q=uCam+d*m;q.y+=cv*m*m;if(q.y<gndH(q.xz))hi=m;else lo=m;}if(lo-tp<1.0)break;sl=lo-tp;ts=0.5*(tp+lo);wp=uCam+d*ts;wp.y+=cv*ts*ts;last=true;}float dL=max(d0,min(ts*'+VOL_DT[1].toFixed(4)+',max(dCap,ts*'+VOL_HIGH.px.toFixed(4)+')));vFarE='+VOL_AIR.soft.toFixed(2)+'*smoothstep('+VOL_AIR.s0.toFixed(1)+','+VOL_AIR.s1.toFixed(1)+',dL);if(ts>vCvTB){if(ts<vCvTB+'+CLD_VAR.step.toFixed(1)+'){vCvTA=vCvTB;vCvA=vCvB;}else{vCvTA=ts;vCvA=cldVarAt(wp);}vCvTB=max(vCvTA+'+CLD_VAR.step.toFixed(1)+',ts);vec3 qb=uCam+d*vCvTB;qb.y+=cv*vCvTB*vCvTB;vCvB=cldVarAt(qb);}vCv=mix(vCvA,vCvB,clamp((ts-vCvTA)/max(vCvTB-vCvTA,1.0),0.0,1.0));vDetW=1.0-smoothstep('+CLD_DET.near.toFixed(1)+','+CLD_DET.far.toFixed(1)+',ts);vDetL=min(log2(dL*'+(1/CLD_DET.lodS).toExponential(4)+'),'+CLD_DET.lodMax.toFixed(1)+');'+(GL2?'vMidW=1.0-smoothstep('+CLD_MID.near.toFixed(1)+','+CLD_MID.far.toFixed(1)+',ts);vMidL=floor(max(log2(dL*'+(1/CLD_MID.lodS).toExponential(4)+'),0.0)+jit);vDetW*=mix(1.0,'+CLD_MID.wisp.toFixed(2)+',vMidW);':'')+
    /* v11.348: the march's slow fields (vCv) taken every CLD_VAR.step m along the ray, between by a line (clouds.js) */
    'float dn=cldDensT(wp,rowW,fz),cav=vCav;if(dn>0.003){if(fn<=0.0&&dt>1.3*dF&&!last){fn=ts-tc;t=tc;vCvTB=-1e9;continue;}fn=max(fn-dt,dt);}else fn-=dt;tc=fn>0.0?t:ts;float '+(GL2?'nk=0.0,shd=-1.0;if(ts<'+CFOG.deckR.toFixed(1)+'&&gS>0.0&&dn>0.003){float lS=max(log2(dt*'+(CLD_DET.n/CLD_SHEET.v).toFixed(4)+')-'+CLD_SHEET.bias.toFixed(1)+',0.0),m0=cldSheet(wp,lS);nk=gS*'+CFOG.deck.toFixed(3)+'*dn*m0*smoothstep(uCldB.w,uCldB.w+'+VOL_DECK.soft.toFixed(1)+',wp.y);shd=clamp(1.0+'+CLD_SHEET.g.toFixed(2)+'*(m0-cldSheet(wp+L*'+CLD_SHEET.ls.toFixed(1)+',lS)),'+(1-CLD_SHEET.r).toFixed(2)+','+(1+CLD_SHEET.r).toFixed(2)+');}':'nk=ts<'+CFOG.deckR.toFixed(1)+'?vNearK*smoothstep(uCldB.w,uCldB.w+'+VOL_DECK.soft.toFixed(1)+',wp.y):0.0')+';if(dn>0.003||nk>0.0){float a=1.0-exp(-(dn*'+VOL_SIG.toExponential(4)+'+nk)*sl);if(abs(ts-ltT)>(T>'+CL_LIT.deep[0].toFixed(2)+'?'+CLD_SHEET.lt.toFixed(1)+':'+CL_LIT.deep[1].toFixed(1)+')){vLs=1.0;float l1=cldDensT(wp+L*'+VOL_L1.toFixed(1)+',rowW,fzl),l2=vFarE>'+(VOL_AIR.soft*0.5).toFixed(3)+'?l1:(vLs=2.0,cldDensT(wp+L*lF,rowW,fzl));vLs=0.0;float ta=(l1*'+VOL_L1.toFixed(1)+'+l2*'+(VOL_L2-VOL_L1).toFixed(1)+')*'+VOL_SIGL.toExponential(4)+';lt='+CL_LIT.k1[0].toFixed(2)+'*exp(-'+CL_LIT.k1[1].toFixed(2)+'*ta)+'+CL_LIT.k2[0].toFixed(2)+'*exp(-'+CL_LIT.k2[1].toFixed(2)+'*ta);ltT=ts;}float w=T*a;sA+=w;sS+=w*lt;'+(GL2?'if(shd>=0.0){sH+=w*shd;sHw+=w;}':'')+'sM+=w*fz;sCv+=w*cav;sT+=w*ts;sP+=w*wp.xz;T*=1.0-a;if(T<0.02)break;}if(last)break;}', // v11.325: the step that crosses the ground is cut at it (four halvings) and laid to there: inside the deck a step is up to 1/Q.march of the ray (600 m), and a ray meeting a slope 100 m off broke with nothing laid, so under the eye's level the near land stood clear of the cloud the level above had — the person's line at the horizon
  '  if(sA<0.002){vCldZ=0.5*(t0+t1);return vec4(0.0);}float qx=sS/sA,cv0=clamp(sCv/sA,-0.4,0.4),q=uSkyFx.x>0.5?smoothstep('+CL_LIT.lo.toFixed(2)+','+CL_LIT.hi.toFixed(2)+',qx+'+CL_LIT.cav.toFixed(2)+'*cv0):floor(qx*3.0+0.5)/3.0;float amb=(0.95+0.25*(sM/sA))*(1.0+'+CL_LIT.cavA.toFixed(2)+'*cv0);vec3 col=mix(shdC*amb,litC,q)+uDeckC*fw*(1.0-sA)*1.2;'+(GL2?'col*=mix(1.0,sH/max(sHw,1e-4),sHw/sA);':''), // v11.367: smooth (CL_LIT), the lumps' hollows darker; v11.178–366: three bands, their edges softened by 0.12 of one; `cloud light` off: three hard bands, as to v11.177
  '  if(uDeckL*uDay>0.01){float ag=acos(clamp(-dot(d,uSun),-1.0,1.0));vec3 bo=(vec3(ag)-vec3('+GLORY.bow.map(v=>v.toFixed(4)).join(',')+'))*'+(1/GLORY.bw).toFixed(3)+',gl=vec3(0.0);if(ag<0.25){vec3 gf=cldVarAt(vec3(uCam.x+d.x*sT/sA,0.0,uCam.z+d.z*sT/sA));vec3 g=ag/(vec3('+GLORY.r.map(v=>v.toFixed(4)).join(',')+')*(1.0+'+(2*GLORY.var).toFixed(2)+'*(gf.x-0.5)));gl=(0.25+cos(6.2832*g))*exp(-g*'+GLORY.fall.toFixed(2)+')*'+GLORY.k.toFixed(2)+';}col*=1.0+q*uDeckL*uDay*('+GLORY.bk.toFixed(3)+'*exp(-bo*bo)+gl);}', // v11.367 (GLORY)
  '  if(uSkyFx.w>0.5){float lg=texture2D(uLagMap,(sP/sA-uWmO)*'+WM_SCALE+'+0.5).r*pow(1.0-clamp(sM/sA,0.0,1.0),1.5)*(1.0-0.8*q)*(1.0-uRain)*'+LAGOON.k.toFixed(2)+';col*=mix(vec3(1.0),vec3('+LAGOON.tint.map(v=>v.toFixed(3)).join(',')+'),lg);}', // v11.178 (LAGOON): the base over shallow water lit from below by it
  '  if(uSkF.w>0.0){float mk=0.0;vec2 mu=(sP/sA-uWmO)*'+WM_SCALE+'+0.5;'+MILKY_TAPS.map(q=>'mk+=smoothstep('+MILKY.gold[0].toFixed(2)+','+MILKY.gold[1].toFixed(2)+','+PLK.cmin.toFixed(3)+'*exp2(texture2D(uFloorMap,mu+vec2('+q.map(v=>(v*Number(WM_SCALE)).toExponential(4)).join(',')+')).a*'+PLK_ENC.toFixed(4)+'));').join('')+'col+=vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*uSkF.w*'+MILKY.under.toFixed(2)+'*mk*'+(1/MILKY_TAPS.length).toFixed(5)+'*pow(1.0-clamp(sM/sA,0.0,1.0),1.5);}', // v11.369: a milky sea lights the bases over it (MILKY.under)
  'float tm=sT/sA;vec3 fk=vec3(1.0-exp(-tm/9000.0));if(dk>0.0){float yc=uCamH+d.y*tm+cv*tm*tm;float ya=max(uCamH,0.0),yb=max(yc,0.0),dy=yb-ya,ra=abs(dy)<1.0?exp(-ya*'+(1/VOL_AIR.H).toExponential(4)+'):(exp(-ya*'+(1/VOL_AIR.H).toExponential(4)+')-exp(-yb*'+(1/VOL_AIR.H).toExponential(4)+'))*'+VOL_AIR.H.toFixed(1)+'/dy;fk=mix(fk,1.0-exp(-mistRay(uCamH,yc,tm)-ra*tm*uAirX),dk);}float cs=dot(d,uSun);vec3 ha=hor;if(dk>0.0){vec3 hd=mix(hor*(0.92+0.10*cs*cs),uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(d,uLum),0.0),6.0)),1.0-exp(-mistFar(uCamH,d.y)));skyGl(d,uSun,uGlow);ha=mix(hor,twiSide(hd*gGT+gGH,d.y,uSun.y),dk);}col=mix(col,ha,fk*(0.85+0.15*smoothstep('+VOL_FAR.toFixed(1)+','+(VOL_FAR*VOL_DECK.far).toFixed(1)+',tm)))*(1.0-0.35*uRain);vCldZ=tm;return vec4(col,sA*hf);}'].join('\n')+'\n'; // v11.319: from the deck or over it (dk) the haze takes a far cloud to what the dome shows on its ray (SKY_FS: the gradient at the horizon, uHor × (0.92 + 0.10·cs²), under the marine haze, mistFar) — to v11.318 to uHor, brighter at night than the dome there — and past VOL_FAR (which only a ray from the deck or over it reaches) wholly, by the reach, where to v11.318 it went 0.85 of the way at any distance: 15% of the far deck's moonlit tops stayed, and from a summit the deck ended in a light line along the sky. From under the deck, as it was
const SKY_FS=[DITHER_PARS,EYE_GLSL,SKYGLOW_GLSL,'uniform vec4 uAir,uIce,uSkF;uniform vec3 uShdC,uAirX;uniform vec3 uZen,uHor,uGlow,uSunC,uLumC,uCirrC,uSun,uMoon,uLum,uCam,uDeckC;uniform vec2 uWind,uUpper;uniform float uDay,uNight,uCover,uRain,uMoonL,uLumL,uStarT,uTime,uBow,uCloudH,uCirrusH,uCirr,uCamH,uSkyStep,uEclS,uEclL,uFxCloud,uDeckL,uEye,uSunG;uniform vec4 uSkyFx,uSkD;uniform sampler2D uFloorMap;uniform vec2 uWmO;',
  'uniform vec3 uMistL;uniform vec4 uMist,uMistC,uMistW,uCld,uCldB,uCellA,uCellB,uFntA,uFntB,uCldL;uniform vec2 uVolT;uniform vec3 uPlanD[3];uniform vec4 uPlanC[3];uniform sampler2D uCldRT;uniform vec4 uCldRes;uniform float uFrJ;uniform vec4 uLid;uniform sampler2D uGnd;uniform vec4 uGndT;uniform float uGndM,uGndE,uLidS;varying vec3 vDir;',
  MIST_GLSL,
  SKY_NOISE_GLSL,CLD_GLSL,CLOUD_GLSL,CLD_VOL_GLSL,WD_GLSL+CLDUP_GLSL,VOL_GLSL,
  RAIN_SH_GLSL,'float curtain(vec3 d,inout vec3 col,vec4 C,float a,vec3 shd){a*=1.0-smoothstep(-40.0,20.0,uCam.y-uCldB.w);if(a<0.002||d.y<0.0)return 0.0;float t0=max(length(C.xy-uCld.xy-uCam.xz)-0.3*inversesqrt(C.z),0.0)/max(length(d.xz),0.1),fk=1.0-exp(-t0/9000.0),mh=1.0-exp(-mistRay(uCamH,uCamH+d.y*t0,t0));', // v11.370: none with the eye at the shower's own base or over it (to v11.369 a dark bar through the fog of the cloud from the level up to CLOUD_H)
  '  col=mix(col,mix(mix(shd,uHor,fk*0.85),uMistC.rgb,mh),a);return a;}', // v11.382: the opacity is the air's own (clouds.js rainShaft0, 1); here its colour, fogged toward the horizon by its distance
  'vec3 rotAx(vec3 v,vec3 ax,float a){float c=cos(a),s=sin(a);return v*c+cross(ax,v)*s+ax*dot(ax,v)*(1.0-c);}',
  // a star: the cell of a 3D grid over the unit sphere holds one at a hashed point, its angular size by its brightness (the chord
  // is the angle at these sizes), a core and a faint halo on the brightest, a twinkle, a tint by hash
  // gSt (v11.374): the dimmest a star may be to show: the brightest from ~4° under, all by 12° (to v11.373 dozens of every size at 5°, some at 2°)
  'float gSt=0.0;float star(vec3 s,float N,float thr,float sz,inout vec3 c){vec3 i=floor(s*N);float h=h31(i);if(h<thr)return 0.0;',
  '  vec3 o=vec3(h31(i+7.1),h31(i+3.3),h31(i+5.9))*0.6+0.2;vec3 q=normalize((i+o)/N);float br=(h-thr)/(1.0-thr);float r=sz*(0.5+br);float dd=length(s-q);',
  '  float tw=0.8+0.2*sin(uTime*(2.0+5.0*h31(i+1.7))+h31(i+2.9)*6.28);float v=(1.0-smoothstep(r*0.35,r,dd))*tw*(0.3+0.7*br)+br*br*0.10*exp(-dd*dd/(r*r*12.0));',
  '  float hc=h31(i+4.4);c=hc<0.14?vec3(0.72,0.82,1.0):(hc<0.34?vec3(1.0,0.84,0.66):vec3(1.0));return v*smoothstep(gSt-0.15,gSt,br);}',
  'void main(){{float dy=normalize(vDir).y;if(uCamH+(dy+uSkyStep*(abs(dFdx(dy))+abs(dFdy(dy))))*'+(FAR*0.94).toFixed(1)+'<0.0)discard;}vec3 d=normalize(vDir);float up=d.y;float cs=dot(d,uSun);',
  // the gradient: horizon to zenith, brightest toward the sun and darkest 90 degrees from it, a broad haze aureole round the sun
  '  float k=smoothstep(-0.04,0.55-'+SKY_AIR.toFixed(2)+'*uAir.w,up);vec3 col=mix(uHor,uZen*uAir.xyz,k)*(0.92+0.10*cs*cs);', // v11.367: uAir, the eye's height (skyAir)
  '  col+=(uSunC*0.55+uHor*0.45)*0.17*pow(max(cs,0.0),6.0)*uDay*(1.4-0.6*k);',
  '  skyGl(d,uSun,uGlow);col=col*gGT+gGA;', // v11.374 (scene.js SKY_GLOW)
  // the airglow (v11.178, AIRGLOW): brighter toward the horizon by its slant depth through the layer
  '  if(uSkyFx.y>0.5)col+=vec3('+AIRGLOW.col.map(v=>v.toFixed(4)).join(',')+')*(1.0-uDay)*min(inversesqrt(max(1.0-'+AIRGLOW.r.toFixed(4)+'*(1.0-up*up),1e-4)),'+AIRGLOW.max.toFixed(1)+')*smoothstep(-0.01,'+AIRGLOW.ext.toFixed(3)+',up);',
  // the stars, in the frame that turns with the sky (the pole LAT above the north horizon); the galaxy a band with a dark lane
  '  if(uNight>0.002&&up>-0.02){vec3 ax=vec3(0.0,'+Math.sin(LAT).toFixed(4)+','+(-Math.cos(LAT)).toFixed(4)+');vec3 s=rotAx(d,ax,uStarT);float dn=max(1.0-smoothstep(-0.21,-0.05,uSun.y),smoothstep(0.93,1.0,uEclS));gSt=1.0-1.15*dn;',
  '    vec3 bn=normalize(vec3(0.3,0.55,0.78));vec3 bu=normalize(cross(bn,vec3(0.0,1.0,0.0)));vec3 bv=cross(bn,bu);float bx=dot(s,bn);float al=atan(dot(s,bv),dot(s,bu));',
  '    float mw=exp(-bx*bx*34.0)*(0.5+1.0*fbm(vec2(al*2.2,bx*9.0)+vec2(3.1,0.0)))*(1.0-0.6*exp(-pow((bx+0.03)*55.0,2.0))*smoothstep(0.3,0.6,fbm(vec2(al*4.0,7.0))));',
  '    vec3 c1=vec3(1.0),c2=vec3(1.0);float v=star(s,16.0,0.66-0.15*mw,0.0016,c1);vec3 sc=c1*v;v=star(s+vec3(0.37,0.11,0.53),44.0,0.74-0.28*mw,0.0012,c2)*0.7;sc+=c2*v;',
  '    col+=(sc+vec3(0.085,0.095,0.135)*mw*dn*dn)*uNight*smoothstep(-0.02,0.12,up);}',
  // the wanderers: steady points on the sun's track, out in the twilight, gone low in the haze
  '  float pl=smoothstep(0.30,0.10,uDay)*smoothstep(0.0,0.10,up);if(pl>0.001){for(int i=0;i<3;i++){float dd=length(d-uPlanD[i]);if(dd<0.02){float v=(1.0-smoothstep(0.0009,0.0022,dd))*uPlanC[i].w+0.10*uPlanC[i].w*exp(-dd*dd/2.0e-5);col+=uPlanC[i].rgb*v*pl;}}}',
  // the moon: a sphere lit by the sun, with the planet's light on its night side
  '  float cm=dot(d,uMoon);float mm=0.0;',
  '  if(cm>'+Math.cos(MOON_R*1.3).toFixed(6)+'){vec3 e1=normalize(cross(uMoon,vec3(0.01,1.0,0.0)));vec3 e2=cross(uMoon,e1);vec2 q=vec2(dot(d,e1),dot(d,e2))*'+(1/Math.sin(MOON_R)).toFixed(3)+';float r2=dot(q,q);',
  '    if(r2<1.0){float nz=sqrt(1.0-r2);vec3 n=e1*q.x+e2*q.y-uMoon*nz;float lit=smoothstep(-0.02,0.14,dot(n,uSun));',
  '      float alb=0.72+0.28*fbm(q*3.1+vec2(4.2,1.7));alb=mix(alb,0.5,smoothstep(0.52,0.66,fbm(q*1.6+vec2(9.0,3.0))));',
  '      vec3 mc=vec3(1.05,1.0,0.92)*alb*lit+vec3(0.30,0.42,0.60)*0.10*nz*alb*(1.0-lit);mc=mix(mc,vec3(0.55,0.16,0.06)*alb*0.5,uEclL); // in the planet\'s shadow the moon is lit by every sunset on the planet at once: red',
  '      float ma=(1.0-smoothstep(0.90,1.0,r2))*max(mix(1.0,lit*0.7,uDay),step(0.001,uEclS));mm=ma*step(0.001,uEclS);col=mix(col,mix(mc,col,0.35*uDay*(1.0-mm)),ma);}}',
  '  col+=vec3(0.80,0.85,0.95)*0.22*uMoonL*(1.0-uDay)*exp(-(1.0-cm)*2600.0); // the moon\'s halo: its light forward-scattered by the haze',
  // the sun: its disc, then the clouds over it, then the glare that spills round them
  
  // the cirrus: a thin streaked field high up, stretched along the upper wind, seen through the deck below it
  '  {float ci=cirrusA(d);col=mix(col,uCirrC*vCirL,ci);if(uIce.w>0.001&&d.y>0.012&&uCirrusH>0.0){float vl=uIce.w*(0.12+0.88*smoothstep(0.25,0.75,cirrN2(cirrP(d,uCirrusH,0.0)*vec2(0.35,0.12)+vec2(3.1,8.4))))*smoothstep(0.012,0.12,d.y);col=mix(col,uCirrC,vl);ci+=vl;}if(uIce.x>0.001&&ci>0.002){float ah=acos(clamp(dot(d,uLum),-1.0,1.0));vec3 h=vec3(0.0);if(ah>0.35&&ah<0.65){vec3 q=vec3(ah)-vec3('+ICE.r.map(v=>v.toFixed(4)).join(',')+');h=smoothstep(vec3('+(-ICE.in).toFixed(4)+'),vec3('+(ICE.in*0.6).toFixed(4)+'),q)*exp(-max(q.g,0.0)*'+ICE.fall.toFixed(1)+');}'+
  '  if(uIce.z>0.001){float az=acos(clamp(dot(d.xz,uLum.xz)/max(length(d.xz)*length(uLum.xz),1e-4),-1.0,1.0)),dv=(d.y-uLum.y)*'+(1/ICE.dh).toFixed(2)+';vec3 q=vec3(az)-uIce.y*vec3('+ICE.r.map(v=>(v/ICE.r[1]).toFixed(4)).join(',')+');vec3 g=q*'+(1/ICE.dw).toFixed(2)+';h+=uIce.z*exp(-dv*dv)*mix(exp(-max(q,vec3(0.0))*'+ICE.tail.toFixed(1)+')*0.35*step(vec3(0.0),q),vec3(1.0),exp(-g*g));}'+
  '  col+=uIce.x*min(ci*4.0,1.0)*h*uLumC;}}', // v11.349: its light (vCirL) by each fibre's slope to the sun
  // the twilight's far side (v11.178, scene.js TWI): the planet's shadow rising, the pink band over it; the haze takes it too (below), and the clouds in their own air (cloudVol)
  '  col=twiSide(col,up,uSun.y);',
  // the cumulus deck, marched base to top
  '  vec4 cdk;float ca;float lw=uLid.x>1.5?0.0:1.0;if(uLid.x>0.5&&uLid.x<1.5&&d.y<0.0){float hz=dot(d.xz,d.xz),cv=hz*'+(0.5/VOL_DECK.R).toExponential(6)+',D=d.y*d.y+4.0*cv*uLid.y;if(D>=0.0)lw=step(uLid.z,-2.0*uLid.y/(sqrt(D)-d.y)*sqrt(hz));}'+ // v11.319: a ray that meets the lid is the lid's (CLD_LID), so the cloud is laid once; v11.321: met on the planet's curve, as the disc is bent (uLid.y the lid's height from the eye, uLid.z its inner radius)
  'if(uCldRes.z>0.5){vec2 cuv=gl_FragCoord.xy*uCldRes.xy;cdk=(uWDk.w>0.5?cldUp(cuv,1e9):texture2D(uCldRT,cuv))*lw;ca=cdk.a;col=col*(1.0-ca)+cdk.rgb*uCldRes.w;}else{'+(CLD_SEP?'cdk=vec4(0.0);ca=0.0;':'cdk=cloudVol(d,uZen,uHor);ca=cdk.a*lw;if(ca>0.001)col=mix(col,cdk.rgb,ca);')+'}', /* v11.361 (CLD_SEP): with the march's own pass the dome has no march in it at all */ // the volume (v11.89); since v11.188 marched at Q.cloudRes of the screen (CLDP below), premultiplied, read back here — the same blend
  // the showers' rain curtains (v11.88): the shaft under each cell as a vertical cylinder from the sea to the base, the ray's path through it
  '  float cta=0.0;if(uFxCloud>0.5){vec3 shdC=mix(uZen*0.42+uHor*0.36,uHor*0.5,0.5)*('+RAINC.lit.toFixed(2)+'-0.35*uRain);cta=max(curtain(d,col,uCellA,rainShaft0(uCam,d,1e6),shdC),curtain(d,col,uCellB,rainShaft1(uCam,d,1e6),shdC));}',
  // the boundary layer seen edge on: the marine haze (and the spray) to infinity, whitening the lowest degrees and glowing toward the light
  '  float tq=mistFar(uCamH,up),hm=(1.0-exp(-tq))*(1.0-cta)*(uLid.x>0.1?1.0-ca:uWDk.w>0.5?mix(1.0-ca,1.0,uLid.z):1.0);{vec3 hc=uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(d,uLum),0.0),6.0));col=mix(col,twiSide(hc*gGT+gGH,up,uSun.y),hm);}', // v11.88: a ray into a rain curtain takes the haze to the curtain, not to infinity (the curtain fogs itself to its own distance). v11.319: from the deck or over it (uLid) the haze is under the cloud, as the lid has it; v11.327: uLid.x 0.25 when the clouds are laid by the world's depth (CLD_OVR) with the eye over the base
  // the sun's disc, over the haze (a low sun through haze is still a disc, dimmed and reddened by it) and under the clouds. v11.292 (SUN_DISC): put on
  // after the tone curve, display-referred — the beam's colour at the display's white, whitened as an overexposed source is while the haze along the
  // ray lets through more than `clear` of it. To v11.291 mixed into the scene's colour toward the beam's by the daylight (uDay), then toned with the
  // rest, whose curve keeps a colour's hue to its top: from ~20° down an orange dot dimmer than its own aureole (at 8°: 0.61 of white against 0.68)
  '  float disc=smoothstep('+Math.cos(SUN_R*1.3).toFixed(6)+','+Math.cos(SUN_R*0.85).toFixed(6)+',cs)*step(-'+SUN_R.toFixed(5)+',uSun.y)*(1.0-ca);float lk=1.0-smoothstep('+SUN_DISC.air[0].toFixed(1)+','+SUN_DISC.air[1].toFixed(1)+',tq);vec3 dc=mix(mix(uSunC/max(max(uSunC.r,uSunC.g),max(uSunC.b,1e-3)),vec3('+SUN_DISC.low.map(v=>v.toFixed(2)).join(',')+'),'+SUN_DISC.lowK.toFixed(2)+'*lk),mix(vec3('+SUN_DISC.low.map(v=>v.toFixed(2)).join(',')+'),vec3(1.0),smoothstep('+SUN_DISC.high[0].toFixed(2)+','+SUN_DISC.high[1].toFixed(2)+',uSun.y)),'+SUN_DISC.white.toFixed(2)+'*smoothstep(0.0,'+SUN_DISC.clear.toFixed(2)+',1.0-hm));'+ // v11.NNN: lk, a low sun's own brightness, by the haze in front of it (SUN_DISC)
  'float dw=disc;if(uSunG>0.0)dw=max(dw,'+SUN_GLARE+'*uSunG*(1.0-ca));dw*=(1.0-mm)*(1.0-cta)*(1.0-smoothstep('+SUN_DISC.air[1].toFixed(1)+','+SUN_DISC.air[2].toFixed(1)+',tq));col+=uSunC*0.6*exp(-(1.0-cs)*9000.0)*smoothstep(0.9,1.0,uEclS)*(1.0-mm); // the moon over the sun; the corona in totality',
  '  col+=uSunC*(pow(max(cs,0.0),300.0)*0.7+pow(max(cs,0.0),10.0)*0.13)*uDay*(1.0-0.85*ca)*(1.0-0.6*hm);', // the glare, less through the haze (the disc has to read at the horizon)
  // the bow: 42 degrees from the point opposite the sun, violet inside to red outside, and the fainter reversed one at 51
  '  if(uBow>0.002&&up>-0.02){float ang=acos(clamp(dot(d,-uSun),-1.0,1.0));float x=(ang-0.7243)/0.0157;float x2=(0.9076-ang)/0.0175;',
  '    float w=1.0-smoothstep(0.8,1.0,abs(x)),w2=(1.0-smoothstep(0.8,1.0,abs(x2)))*0.35;float xx=w>w2?x:x2;float ww=max(w,w2);',
  '    vec3 rb=vec3(smoothstep(-0.25,0.65,xx),1.0-min(abs(xx)*1.3,1.0),1.0-smoothstep(-0.6,0.35,xx));col+=rb*0.30*ww*uBow*max(cta,uRain)*smoothstep(-0.02,0.1,up)*(1.0-0.6*ca);}', // v11.88: the bow stands on the rain — the curtain along the ray, or the rain here
  '  gl_FragColor=vec4(dithering(mix(toneC(eyeC(col,uEye),uSkD.w),dc,dw)),1.0);}'].join('\n'); // v11.178: the tone curve with `soft highlights`, as the world and the horizon pass (to v11.177 the dome was left out: the sky not in the palette) // dithered (v11.29): the dusk gradient bands like the deep does; the eye's gain (v11.159, NIGHT_EYE) as every fogged material takes it in its fog chunk
const sky=(function(){const g=new THREE.SphereGeometry(FAR*0.94,24,12);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:skyU,vertexShader:SKY_VS,fragmentShader:SKY_FS,side:THREE.BackSide,depthWrite:false,fog:false,extensions:{derivatives:true}}));m.frustumCulled=false;m.renderOrder=-10;m.visible=false;scene.add(m);return m;})();
// The cloud volume at a fraction of the screen (v11.188; the person, 20 Nov 2026, on v11.187's "the sky's cloud march": "that's not a bad idea, you have my
// consent"). cloudVol marches up to Q.march steps for every sky pixel — 13–16% of a frame at the shore (test/fill.js), every pixel behind the land and the
// trees too, since the horizon pass draws before the world. The cloud is soft, so it is marched into a target Q.cloudRes of the drawing buffer on a side (0.5:
// a quarter of the pixels; 0.35 on the low tier), premultiplied by its alpha so the bilinear upsampling keeps its edges' colour, and the dome reads it at its
// own pixel (uCldRes); the disc, the moon, the stars, the bow and the haze stay the dome's own at full size. The ray is the camera's through the pass's pixel —
// exact, where the dome's vDir is its 24×12 facets' chords (a degree off at most). Half floats where the target can be one, else bytes at half scale (uCldRes.w).
// Q.cloudRes 1 (or CLDP.on false) marches in the dome as to v11.187.
// The dither, resolved over time (v11.317; the person, 11 Dec 2026, of v11.314's 4×4 box on the work tower: "clouds are incredibly blurry"). The march's
// start is dithered (VOL_GLSL `jit`, a 4×4 Bayer order), and upsampled the pattern read as hatching, worst from above, where a ray crosses the deck in
// a few long steps. v11.314 averaged each pixel's 4×4 block, which holds every offset once: the pattern gone, but 4 target pixels wide, and the target
// shrinks with the frame's resolution (main.js resStep, to half) — on a weak GPU 10–16 screen pixels of blur. A 2×2 box (the Bayer's coarse half)
// left its fine half as a grid. Now the offset turns every frame (uFrJ, the golden ratio's steps) and a resolve pass at the target's size keeps a
// history: each pixel's ray is found in the last frame's view by its direction (uPrevVP: the projection and the turn, not the move — the clouds are
// hundreds of metres off) and the history is clamped to the 3×3 around the pixel in this frame (so a cloud that moved, or the eye that did, leaves no
// trail), then blended in at 1 − CLDT.a. Over ~10 frames every pixel has taken every offset, at the target's own sharpness. Reset (CLDT.a 1) on the
// first frame, a resize, or a frame the pass did not run.
// Since v11.328 the clamp's 3×3 is only the pixels at the centre's depth (the world's, WD; within CLDT.dz of it, as a share of the nearer): one that ran
// to a leaf and one that ran past it to the sky hold different clouds, and with both in the range a pixel kept the other's history while the eye moved —
// a rim of clear sky round the leaves and flecks of cloud on them. With none at its depth (a twig one pixel wide) it keeps only this frame's.
// v11.330 (stage 4's first part): the history is found by the eye's move too. The march writes its cloud's distance (cloudVol's tm, the mean of the
// steps' distances weighted by what each gave: vCldZ) as a second output into P.rz, and the resolve takes the ray from where the eye was: the last
// frame's view (still rotation only) of r·zc + uDE, uDE the eye's move. A pixel with no cloud, or past CLDT.zFar, is taken by its direction as before.
// Half floats only (P.rz needs EXT_color_buffer_float): on bytes the history goes by the turn alone.
// v11.359 (the person, 20 Dec 2026, at(-1697,762.8,-6223,-1.4,0.38,24.66,-3.14), high: "hard blurring when I looked quickly … You can see my tail
// outline on it"). Two things a fast turn showed. The history was taken wherever the turn put it, though there the last frame had the body in front: the
// march stops at what was drawn, so the body's pixels hold almost no cloud, and that hole was carried across the cloud behind as a dark print of the tail
// for ~10 frames (the clamp did not catch it: the 3×3 it clamps to is the dither's own spread, which holds a hole's value). And a pixel with no history (the
// edge a turn uncovers, or under the body) showed the march as it is, its 4×4 dither in columns, since the 3×3 mean takes in only part of the pattern.
// Now the resolve keeps the world's depth it saw (P.pz, 1/z; −1 where the frame had no world depth) and reads the history by hand: of the four texels its bilinear read blends,
// only those whose depth last frame was within `dis` of this pixel's (of the nearer) are kept, reweighted; with under 5% of the weight left, none (past 10 km, 1/z under
// 1e-4, no difference counts); a pixel with none takes the 4×4 box
// round it at its own depth (every offset of the Bayer once), and the history builds from that over the next frames as anywhere.
// v11.392 (the person, 25 Dec 2026, of the world from above on low: "a circle is created around you that seems like a distant rendering thing. Lots of flickering"). Two things of the far cloud.
// zU: P.rz is a half float, which ends at 65,504, so a cloud past zFar was found by its direction, as if the eye had not moved. Rising through 60 km the clouds within it were carried right and the rest
// not: a circle round the point under the eye, and from higher all of it smeared from there. The distance is kept over uZU, the eye's height / `zU` (1 under it: as before), so zFar goes up with the eye; and a ray between two clouds takes the deck's distance there, for the gaps go by as the clouds do.
// hi: from up there a cloud is smaller than a pixel of the march, and as the eye rose the pixels blinked. Between the two `hi` (the eye's height over the march's rows: metres a pixel, near enough) the march's rays come to be moved over their pixel and half of each beside it (jw pixels in all), another place each
// frame, and the history kept longer (aHi, aMv while the eye moves, or the blur of finding it again draws a cross; the plain mean of the frames so far while they are fewer), so what a pixel shows is the share of it that is cloud; and the history is not held to this frame's neighbours (uHiK), which are as chancy as the pixel.
const CLDT={a:0.12,dz:0.1,zFar:60000,mv:[0.25,2.0],dis:0.25,zU:10000,hi:[130,320],aHi:0.03,aMv:0.1,jw:2,jump:0.02}; // mv (v11.351): the history's move in march pixels over which this frame's part is taken as its neighbours' mean (the dither, which a moving history cannot average, averaged across instead)
const PZ_IZ='uWDk.w>0.5?1.0/max(min(wdZ(texture2D(uWD,gl_FragCoord.xy*uTx).r),'+CLD_OVER.zs.toFixed(1)+'),0.1):-1.0'; // v11.359: what P.pz keeps, and what the resolve compares with it
const PZ_GLSL='vec4 hq=texture2D(uHist,pu);if(uPZOn>0.5&&ok>0.5){float iz0='+PZ_IZ+';if(iz0>=0.0){vec2 f=pu/uTx-0.5,b0=floor(f),fr=f-b0;vec4 hs=vec4(0.0);float ws=0.0;for(int k=0;k<4;k++){vec2 o=vec2(float(k-k/2*2),float(k/2)),tq=(b0+o+0.5)*uTx;float w=(o.x>0.5?fr.x:1.0-fr.x)*(o.y>0.5?fr.y:1.0-fr.y),pz='+cldUpTx('uPZ','tq')+'.r;if(pz>=0.0&&abs(pz-iz0)>'+CLDT.dis.toFixed(2)+'*max(pz,iz0)+1e-4)w=0.0;hs+=w*'+cldUpTx('uHist','tq')+';ws+=w;}if(ws<0.05)ok=0.0;else hq=hs/ws;}}'+ /* the history's bilinear read by hand, each of its four texels kept only if its depth then was this pixel's now */
  'if(ok<0.5){vec4 bs=vec4(0.0);float bn=0.0;for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){q=uv+vec2(float(i),float(j))*uTx;zn=uWDk.w>0.5?min(wdZ('+cldUpTx('uWD','q')+'.r),'+CLD_OVER.zs.toFixed(1)+'):0.0;if(uWDk.w<0.5||abs(zn-z)<'+CLDT.dz+'*min(zn,z)){bs+='+cldUpTx('uCur','q')+';bn+=1.0;}}if(bn>0.0)c=bs/bn;}'; // a pixel without history: the 4×4 box at its depth
const CLD_VS=j=>'uniform mat4 uPInv;uniform mat3 uCRot;'+(j?'uniform vec2 uJit;':'')+'varying vec3 vDir;void main(){vec4 v=uPInv*vec4(position.xy'+(j?'+uJit':'')+',1.0,1.0);vDir=uCRot*(v.xyz/v.w);gl_Position=vec4(position.xy,0.0,1.0);}'; // the ray of the pass's pixel; the march's moved in it by uJit (CLDT.hi), the resolve's not
const CLDP=(function(){const on=CLD_SEP,ext=on&&!!renderer.extensions.get('EXT_color_buffer_float'),k=ext?1:2;
  const rtO={type:ext?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false},rt=new THREE.WebGLRenderTarget(4,4,rtO);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const tx=WD_U.uLoTx.value,u=Object.assign({},skyU,WD_U,{uPInv:{value:new THREE.Matrix4()},uCRot:{value:new THREE.Matrix3()},uCldK:{value:1/k},uFrJ:{value:0},uZU:{value:1},uJit:{value:new THREE.Vector2()},uLoTx:{value:tx},uUwY:{value:-2}});
  const vi=SKY_FS.indexOf(VOL_GLSL);if(vi<0)throw new Error('CLDP: the sky shader has no cloudVol');const fs=SKY_FS.slice(0,vi+VOL_GLSL.length)+'uniform float uCldK,uUwY,uZU;\nlayout(location=0) out highp vec4 cldC;layout(location=1) out highp vec4 cldZ;\nvoid main(){vec3 d=normalize(vDir);if(d.y<uUwY){cldC=vec4(0.0);cldZ=vec4('+CLDT.zFar.toFixed(1)+');return;}/* v11.364: under the water, a ray whose window is too faint to show (skyUnder) */if(uWDk.w>0.5){float z=wdZ(texture2D(uWD,gl_FragCoord.xy*uLoTx).r);vMaxT=z>=1e9?1e9:z*length(vDir)/max(dot(vDir,uFwd),1e-6);vNearK=uNearK;}vec4 c=cloudVol(d,uZen,uHor);cldC=vec4(c.rgb*c.a*uCldK,c.a);cldZ=vec4(c.a>0.0||uZU>1.0?min(vCldZ/uZU,'+CLDT.zFar.toFixed(1)+'):'+CLDT.zFar.toFixed(1)+');}'; // the dome's declarations and functions to cloudVol, then the march alone; v11.330: GLSL3, its second output the cloud's distance (P.rz)
  const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:CLD_VS(true),fragmentShader:fs,glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,fog:false});
  const sc=new THREE.Scene(),mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;sc.add(mesh);
  const rh=[new THREE.WebGLRenderTarget(4,4,rtO),new THREE.WebGLRenderTarget(4,4,rtO)],bu={uPZ:{value:null},uPZOn:{value:0},uCur:{value:rt.texture},uHist:{value:rh[1].texture},uTx:{value:tx},uA:{value:1},uPInv:u.uPInv,uCRot:u.uCRot,uPrevVP:{value:new THREE.Matrix4()},uZ:{value:null},uZOn:{value:0},uDE:{value:new THREE.Vector3()},uZU:u.uZU,uHiK:{value:0},uWD:WD_U.uWD,uWDk:WD_U.uWDk,uHzK:WD_U.uHzK};skyU.uCldRT.value=rh[0].texture;
  const nb=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].map(o=>'q=uv+vec2('+o[0]+'.0,'+o[1]+'.0)*uTx;n=texture2D(uCur,q);zn=wdZ(texture2D(uWD,q).r);zn=min(zn,'+CLD_OVER.zs.toFixed(1)+');if(uWDk.w<0.5||abs(zn-z)<'+CLDT.dz+'*min(zn,z)){mn=min(mn,n);mx=max(mx,n);sm+=n;cn+=1.0;}').join(''); // v11.328: only the neighbours at the pixel's own depth (within CLDT.dz of it), over the world
  // v11.351: the distance the history is taken by, over the march's 4×4 (every offset of its Bayer once): the march's own (vCldZ) is dithered with
  // its start, so pixel to pixel it ran 1.7 to 4.7 m in the fog of a cloud's inside, and with the eye moving each pixel's history came from its own
  // distance's place — the dither's grid printed into the history (the person's dots mid-jump, 18 Dec 2026). Averaged as 1/z, the parallax's own
  // measure, so the sky's 60 km beside a near cloud counts as none of it.
  const ZB=[-1,0,1,2].map(y=>[-1,0,1,2].map(x=>'iz+=1.0/max(texture2D(uZ,uv+vec2('+x+'.0,'+y+'.0)*uTx).r,0.1);').join('')).join('');
  const bm=new THREE.ShaderMaterial({uniforms:bu,vertexShader:CLD_VS(false),fragmentShader:WD_GLSL+'uniform sampler2D uCur,uHist,uZ,uPZ;uniform vec2 uTx;uniform float uA,uZOn,uPZOn,uZU,uHiK;uniform mat4 uPrevVP;uniform vec3 uDE;varying vec3 vDir;void main(){vec2 uv=gl_FragCoord.xy*uTx,q;vec4 c=texture2D(uCur,uv),mn=c,mx=c,n,sm=c;float cn=1.0,zn,z=uWDk.w>0.5?min(wdZ(texture2D(uWD,uv).r),'+CLD_OVER.zs.toFixed(1)+'):0.0;'+nb+
    'vec3 r=normalize(vDir);float zc='+CLDT.zFar.toFixed(1)+';if(uZOn>0.5){float iz=0.0;'+ZB+'zc=16.0/max(iz,1e-9);}vec4 p=zc<'+(CLDT.zFar*0.99).toFixed(1)+'?uPrevVP*vec4(r*(zc*uZU)+uDE,1.0):uPrevVP*vec4(r,0.0);vec2 pu=p.xy/max(p.w,1e-6)*0.5+0.5;float ok=step(1e-6,p.w)*step(0.0,pu.x)*step(pu.x,1.0)*step(0.0,pu.y)*step(pu.y,1.0);vec2 sh=(pu-uv)/uTx;c=mix(c,sm/cn,smoothstep('+CLDT.mv[0].toFixed(2)+','+CLDT.mv[1].toFixed(2)+',length(sh)));'+PZ_GLSL+'gl_FragColor=mix(c,clamp(hq,mn-uHiK,mx+uHiK),ok*(1.0-uA));}',depthTest:false,depthWrite:false,fog:false});
  const bs=new THREE.Scene(),bmesh=new THREE.Mesh(g,bm);
  const pz=ext?new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false}):null;bu.uPZ.value=pz?pz.texture:null;bu.uPZOn.value=pz?1:0; // v11.359: the world's depth the resolve saw (1/z), for the next frame's
  const zm=new THREE.ShaderMaterial({uniforms:{uWD:WD_U.uWD,uWDk:WD_U.uWDk,uHzK:WD_U.uHzK,uFwd:WD_U.uFwd,uNearK:WD_U.uNearK,uLoTx:WD_U.uLoTx,uTx:bu.uTx},vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:WD_GLSL+'uniform vec2 uTx;void main(){gl_FragColor=vec4('+PZ_IZ+');}',depthTest:false,depthWrite:false,fog:false});
  const zs=new THREE.Scene(),zmesh=new THREE.Mesh(g,zm);zmesh.frustumCulled=false;zs.add(zmesh);bmesh.frustumCulled=false;bs.add(bmesh);
  const rz=ext?new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false}):null;bu.uZ.value=rz?rz.texture:null;bu.uZOn.value=rz?1:0; // v11.330: the cloud's distance, the march's second output (cldZ); half floats only, else the history by its turn alone
  return {on:on,k:k,rt:rt,rh:rh,rz:rz,pz:pz,zs:zs,zfb:null,ztx:null,ph:0,bu:bu,scene:sc,box:bs,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),u:u,v:new THREE.Vector2(),vp:new THREE.Matrix4(),rot:new THREE.Matrix4(),eye:new THREE.Vector3(),fr:0,n:0,last:-2,frame:0,clk:0};})();
// v11.330: the march's framebuffer takes P.rz as its second colour attachment (r128 has no multiple targets, and never sets the draw buffers, so they stay as
// set here); again whenever three makes either anew (a resize). Called with P.rt bound.
function cldZAttach(){const P=CLDP,gl=/** @type {WebGL2RenderingContext} */(renderer.getContext()),fb=renderer.properties.get(P.rt).__webglFramebuffer,tx=renderer.properties.get(P.rz.texture).__webglTexture;
  if(fb===P.zfb&&tx===P.ztx)return;P.zfb=fb;P.ztx=tx;gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);}
// The clouds from above (v11.314; the person, 11 Dec 2026: "Make clouds visible when you're above them"). To v11.313 cloudVol marched only rays that
// rise (the dome's): over the deck, looking down, the ray met the ground or the sea first, and the dome is behind both, so a flyer over the clouds saw
// the land through them as if the sky were clear, the clouds' shadows on it and no cloud. cloudVol now marches a falling ray too, from the deck's top
// (or the eye, inside it) to its base, and the march's result is laid over the world by the lid: a square 2·VOL_FAR·VOL_DECK.far on a side (v11.317: 2·VOL_FAR ended short of the rays near level) at the deck's top (at its base
// with the eye inside the deck), in the near pass and the horizon's (one copy each: a mesh has one parent), drawn after the world and the sea with
// the depth test, so a peak over the deck stands through it and the ground under it is covered. Its fragment reads CLDP's target where the march is
// drawn into one (the same premultiplied colour the dome reads), or marches itself where it is not (Q.cloudRes 1). The march stops at the base (v11.325: or
// the ground, GND): a summit inside the deck is wrapped in the cloud before it, which is where it is
// v11.321: a disc VOL_LID.R in radius, not the square (the person, 12 Dec 2026: "a sortof square or something that is also punching through the clouds ...
// flickering beyond where it should", and "horizon lines punching through the clouds"): the square ended 48 km out along its sides and 68 at its corners, and a ray
// past its edge was the dome's, whose cloud below the horizon the far sea covers — so the far deck stopped at a square that turned as the head did, with the sea
// through it. The disc is bent with the planet in its vertex shader (the deck's own curve, VOL_DECK.R: cloudVol's falling ray), so it sinks behind its own
// horizon with the deck before its edge is reached: rings spaced by the square of their index (VOL_LID.rings; the chord's sag under 2 m at the rim), VOL_LID.seg
// around (the rim's chord 32 m inside the circle). R under the horizon pass's far plane (horizon.js HZ_FAR; test/horizon.js holds it).
const VOL_LID={R:240000,seg:192,rings:48},LID_IN=30;
// Inside a cloud (v11.325, a third part; the person, 13 Dec 2026, in the forest in a cloud: "still seeing the horizon line when you're inside a cloud, no
// matter which cloud or where you are"). The shell laid each ray's whole march over whatever the world drew on it, near or far: a ray over the level ran
// kilometres through the cloud and drowned a tree 200 m off, the ray under it met the slope a hundred metres out and laid little, so the trees were cut
// at the level. Now the air's own cloud fog (clouds.js capFog, the deck's density at the eye, which now fills the deck's whole depth) has the near
// field, by each thing's own distance, and the shell lays the march only from where that fog has hidden all but e^−LID_S.tau (5%) — uLidS, ~100 m in a
// full cloud, to CFOG.deckR — drawn at that distance (gl_FragDepth), so what is nearer stands in front of it. Eased to LID_IN as the eye leaves the cloud
// (by the eye's density over LID_S.dn): in the clear air of the deck near clouds are the march's. Above the level and under it, what is past uLidS is
// 95% the fog's already, so the two cannot differ by more than the rest. (Tried first: a second pass for the cloud's front along each ray, at the
// march's size — its edges were the size of its pixels against the land's, and in steps.)
// v11.366: the cloud laid over the world, by the lid or by the depth (CLD_OVR), takes the tone curve as the dome's does, always (uLid.w 1). To v11.365 it
// went untoned from over the deck (from v11.319: toned, the tops clipped to white went cream), and the dome's toned, so one cloud standing across the
// sea's horizon was two: white over the far sea, cream on the sky, cut by a line along the horizon (the person's, 21 Dec 2026, #377: "clouds that are
// stable and actually cover what they should"). Shown both ways, the person chose the curve: the tops roll off, none clipped (3.5% of the lower half at 255 before).
const LID_S={tau:3,dn:0.3}; // LID_IN (m, v11.325): the shell's radius round the eye inside the deck (past the body the camera follows)
const CLD_LID=(function(){const S=VOL_LID.seg,K=VOL_LID.rings,pos=new Float32Array((1+K*S)*3),idx=[];
  for(let k=1;k<=K;k++){const r=VOL_LID.R*(k/K)*(k/K);for(let j=0;j<S;j++){const a=j/S*TAU,o=(1+(k-1)*S+j)*3;pos[o]=r*Math.cos(a);pos[o+2]=r*Math.sin(a);}}
  for(let j=0;j<S;j++)idx.push(0,1+(j+1)%S,1+j);
  for(let k=1;k<K;k++)for(let j=0;j<S;j++){const a=1+(k-1)*S+j,b=1+(k-1)*S+(j+1)%S,c=a+S,d=b+S;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);
  const vi=SKY_FS.indexOf(VOL_GLSL),fs=SKY_FS.slice(0,vi+VOL_GLSL.length)+'varying vec3 vLw;\nvoid main(){vec4 c;if(uCldRes.z>0.5){c=texture2D(uCldRT,gl_FragCoord.xy*uCldRes.xy);c.rgb*=uCldRes.w;}else{'+(CLD_SEP?'c=vec4(0.0);':'c=cloudVol(normalize(vLw-uCam),uZen,uHor);c.rgb*=c.a;')+'}if(c.a<0.002)discard;vec3 e=eyeC(c.rgb/c.a,uEye);c.rgb=mix(e,toneC(e,uSkD.w),uLid.w)*c.a;gl_FragColor=c;}'; // v11.319: the eye's gain at night on the lid's cloud, as the dome's (SKY_FS's last line) and the world's under it have it: to v11.318 the lid laid it without, so from over the deck at night it was darker than the same cloud on the dome. By day the eye is 1, so nothing changes; the tone curve stays off it from over the deck (on, the tops it clips to white would go cream) — v11.321: and on with the eye inside the deck (uLid.w), where the lid's cloud below the level meets the dome's above it: untoned; v11.366: on always (uLid.w 1), as the dome has it — the line on the sea's horizon against toned, the person's "horizon lines punching through the clouds" (white under the line, the dome's cream over it)
  const fsF=fs.replace('varying vec3 vLw;\n','varying vec3 vLw;\nuniform vec2 uFrontP;\n').replace('gl_FragColor=c;}','gl_FragColor=c;float vz=min((viewMatrix*vec4(uCam+normalize(vLw-uCam)*uLidS,1.0)).z,-1e-3);gl_FragDepthEXT=clamp(((uFrontP.x*vz+uFrontP.y)/(-vz))*0.5+0.5,0.0,1.0);}'); // v11.325: the shell at uLidS (cloudLid)
  const mat=(bend,front)=>new THREE.ShaderMaterial({uniforms:skyU,vertexShader:'varying vec3 vDir;varying vec3 vLw;void main(){vec4 w=modelMatrix*vec4(position,1.0);'+(bend?'w.y-=dot(position.xz,position.xz)*'+(0.5/VOL_DECK.R).toExponential(6)+';':'')+'vLw=w.xyz;vDir=vec3(0.0);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:front?fsF:fs,extensions:front?{fragDepth:true}:{},
    transparent:true,depthWrite:false,depthTest:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,fog:false});
  const m=mat(true),mk=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=20;o.visible=false;return o;},near=mk(g,m),far=mk(g,m),shell=mk(new THREE.SphereGeometry(LID_IN,32,16),mat(false,true));scene.add(near);scene.add(shell); // v11.325: the shell, inside the deck: a sphere LID_IN round the eye, in the near pass only (it is never past its far plane)
  return {near:near,far:far,shell:shell};})();
// The clouds over the world (v11.327, CLOUDS.md §11 stage 2; with scene.js WD). The march (CLDP) runs after the world and the horizon pass, each ray
// from the eye to what was drawn on it (WD.depth, its own pixel's) or the deck's far side, and this lays it over what was drawn: a full-screen pass at
// the depth range's far end with the depth test `greater`, so it touches every sample something was drawn on and none of the sky's (the dome, drawn
// last the same way with `less or equal`, has those and lays its own rays' cloud as ever). One march for the sky, the land, the sea, the near and the
// far: the disc on the deck (v11.314), the shell inside it (v11.325), the ground texture (GND) and the cloud fog's deck and caps (clouds.js capFog) are
// WebGL1's and the underwater frame's only. The march is at Q.cloudRes of the screen; each of this pass's pixels takes the four march pixels round it,
// each weighted by its share of the pixel (bilinear) and by how near its own depth is to this pixel's (CLD_OVER.k: e^(−k·r²), r the difference over
// the nearer) — a march pixel that ran to the sky behind a tree's edge gives the tree none of that sky's cloud. Where none is near (a twig thinner than
// a march pixel), the nearest-depth one, its cloud scaled by the depths' ratio (the optical depth goes with the distance). Then the eye's gain and
// the tone curve as the lid had them (uLid.w).
const CLD_OVR=(function(){const vi=SKY_FS.indexOf(VOL_GLSL),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const fs=SKY_FS.slice(0,vi+VOL_GLSL.length)+'void main(){vec2 uv=gl_FragCoord.xy*uCldRes.xy;float z=wdZ(texture2D(uWD,uv).r);vec4 c=cldUp(uv,z);c.rgb*=uCldRes.w;if(c.a<0.002)discard;if(uLid.x<0.1&&uLid.z>0.0){vec3 d=normalize(vDir);float L=z*length(vDir)/max(dot(vDir,uFwd),1e-6),hm=uLid.z*(1.0-exp(-mistRay(uCamH,uCamH+d.y*L,L)));skyGl(d,uSun,uGlow);c.rgb=mix(c.rgb,twiSide((uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(d,uLum),0.0),6.0)))*gGT+gGH,d.y,uSun.y)*c.a,hm);}vec3 e=eyeC(c.rgb/c.a,uEye);c.rgb=mix(e,toneC(e,uSkD.w),uLid.w)*c.a;vec2 vq=(gl_FragCoord.xy*uVig.xy-0.5)*1.41421;float vs=clamp(length(vq)*2.0-1.0,0.0,1.0);c.rgb=min(c.rgb,vec3(c.a))*(1.0-uVig.z*vs*vs);gl_FragColor=c;}'; // the vignette as dithering() has it (scene.js DITHER_PARS): the world under is vignetted, so the cloud laid over it is too
  const m=new THREE.ShaderMaterial({uniforms:Object.assign({},skyU,WD_U,{uPInv:CLDP.u.uPInv,uCRot:CLDP.u.uCRot}),vertexShader:'uniform mat4 uPInv;uniform mat3 uCRot;varying vec3 vDir;void main(){vec4 v=uPInv*vec4(position.xy,1.0,1.0);vDir=uCRot*(v.xyz/v.w);gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:fs,
    depthTest:true,depthWrite:false,depthFunc:THREE.GreaterDepth,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,fog:false});
  const sc=new THREE.Scene(),o=new THREE.Mesh(g,m);o.frustumCulled=false;sc.add(o);return {scene:sc,mesh:o,sky:new THREE.Scene()};})(); // sky: the dome's scene in that frame, drawn last
// v11.325: the deck's base and top where the eye is (cldBaseAt, cellKAt), not the slab's lowest and highest: a cell anywhere raised the slab to ~3.3 km,
// so from 3 km over the giant the eye counted as inside and the lid lay at the base, under the mountain, which hid every cloud between the eye and it (the
// person, 13 Dec 2026: "the mountain shows right through"). And inside the deck the cloud is laid on a shell
// LID_IN round the eye (every ray, up and down; the dome lays none, uLid.x 2), not on a lid at the base: land above the base stood in front of that lid and
// hid the cloud before it, and land above the eye before the dome. Past the shell every ray's land is behind it and wrapped in the ray's cloud, as a summit
// is from over the deck (the march stops at the deck's bounds or the ground, GND); nearer than LID_IN the land shows as it is
function cloudLid(cn){const L=CLD_LID,cp=camera.position,cy=cp.y,base=cldBaseAt(cp.x,cp.z),top=base+skyU.uVolT.value.x*(1+2*cellKAt(cp.x,cp.z)),on=sky.visible&&skyU.uFxCloud.value>0.5&&cy>base;
  if(cn){L.near.visible=L.far.visible=L.shell.visible=false;const U=skyU.uLid.value;U.x=on?0.25:0;U.z=on?0:smooth(0,VOL_DECK.blend,base-cy);U.w=1;skyU.uGndM.value=-1e9;skyU.uGndE.value=0;skyU.uLidS.value=0;WD_U.uNearK.value=FOG_CAP[3];FOG_CAP[0]=FOG_CAP[3]=0;return;} // v11.327 (CLD_OVR): the march laid over the world by depth — no disc, no shell, no ground texture, and the cloud fog's caps and deck are the march's own; uLid.w the tone as the lid had it (1 under the deck)
  const inD=on&&cy<=top;L.near.visible=L.far.visible=on&&!inD;L.shell.visible=inD;const U=skyU.uLid.value;U.x=!on?0:inD?2:1;skyU.uGndM.value=on?GND.top:-1e9;skyU.uGndE.value=on&&GND.d?Math.max(0,gndAt(cp.x,cp.z)+GND.eye-cy):0;{const e=camera.projectionMatrix.elements;skyU.uFrontP.value.set(e[10],e[14]);const k=FOG_CAP[3],w=smooth(0,LID_S.dn,k/CFOG.deck);skyU.uLidS.value=inD?lerp(LID_IN,clamp(LID_S.tau/Math.max(k,1e-6),LID_IN,CFOG.deckR),w):0;}if(!on)return;if(inD)L.shell.position.copy(cp);const y=inD?cy:top;L.near.position.set(camera.position.x,y,camera.position.z);L.far.position.copy(L.near.position);U.y=y-cy;U.z=VOL_LID.R*Math.cos(Math.PI/VOL_LID.seg);U.w=1;} // uLid (v11.319): the dome leaves the lid to it — v11.321: the disc's inner radius, met by the ray on the curve
// ---------- the sky under the water (v11.240) ----------
// The person (25 Nov 2026), on the work tower's F8 (#208: under water at 10 m the sky 1.75 ms and the clouds 2.18 of a 15.8 ms GPU frame): "make sure being
// deep underwater actually stops the sky from trying to render". It did not: under water the dome (renderOrder −10, after the water dome) and the cloud
// pass (CLDP) ran every frame at any depth, though the dome reaches the screen only through Snell's window — on the underside the surface's own colour
// over it with alpha 1 − winT (the frame not refracted), or the refracted copy of the frame at winT × (1 − dk) (refracted: dk the window's detail by the
// water between, WIN_DET) — and a sky fragment under the tide's plane is thrown away first thing (SKY_FS). Measured looking straight up at noon, the
// same frame drawn with the sky and without (1600×900 at 400×225): high tier 47 levels of 255 at 20 m, 12 at 50, 3 at 80, none over 1 from 100 m; low tier
// (no refraction: the dome is the window) 150 at 20 m, 101 at 100, 35 at 200, 10 at 480, 6 at 800. So, each frame under the water, what can reach the
// screen is bounded, and the dome and the cloud pass are left out when it is nothing:
//  - deep: the window's weight on the dome at the nearest surface (WIN_T × the water's transmission to it, the surface's own fog FOG_PSURF, × e^(−d·uWinD)
//    when the frame is refracted) under half a level of 255 — a pixel's value moves by at most that, so by at most one level after rounding. The high
//    tier from ~135 m (with the window's detail on), the low tier only from ~2.5 km: its window is the dome.
//  - looking away: no direction in the view rises above the tide's plane as the dome meets it (D/R up, D the depth, R the dome's radius), the zenith
//    checked and the view's edges sampled with a margin wider than the samples' spacing.
// And with the frame not refracted the occluder (SURF_OCC) covers to the window's own edge, WIN_LO, where the surface is opaque (winT 0, alpha 1), not
// OCC.cv's margin, which is the refraction's reach.
// v11.364: and ray by ray (SKY_UW.y, the march's uUwY): the window's weight falls with the water between, and a ray rising at y (its direction's
// height) meets the surface no nearer than (D − 2·WAVE_AMP)/y, so below the y at which that distance takes the weight under half a level of 255 no
// cloud the march finds can reach the screen. The march's rays below it are left out, less a margin: the refraction's reach (REFR_MAX of the screen's
// height, at most 0.1·tan(fov/2) of angle) and the resolve's and the dome's reads around a pixel (CLD_YPX of the march's pixels). Deep under (#374,
// 48 m) the clouds were 2.3 ms of the 4060's frame, the march over the whole screen for the little circle overhead that shows them.
const CLD_YPX=6;
function skyRayY(D,refr){const d0=D-2*SEA_TOP;if(!(d0>0))return -2; // the camera in reach of a trough: every ray may show
  const P=FOG_PSURF,dn=FOG_A[3],k=refr?surfaceU.uWinD.value:0,lim=0.5/255,w=s=>WIN_T*((1-P[1])*Math.exp(-P[0]*s)+P[1]*Math.exp(-dn*dn*s*s))*Math.exp(-s*k);
  let lo=d0,hi=d0*64;if(w(hi)>=lim)return -2;for(let i=0;i<40;i++){const m=0.5*(lo+hi);if(w(m)>=lim)lo=m;else hi=m;} // the distance the weight falls to the limit at
  const h=1/camera.projectionMatrix.elements[5],H=Math.max(1,CLDP.rt.height),mg=h*((refr?2*REFR_MAX:0)+2*CLD_YPX/H)+0.005;
  return Math.sin(Math.asin(Math.min(1,d0/hi))-mg);}
const SKY_UW={need:true,why:'',w:0,y:-2},_skD=new THREE.Vector3();
function skyUnder(){ // horizon.js renderFrame, under the water, before the cloud pass: whether the dome and its clouds can reach the screen this frame
  const refr=!!FX.refract;OCC.cvU.value=refr?OCC.cv:WIN_LO;
  const D=TIDE-camera.position.y;SKY_UW.y=-2;if(!(D>0)){SKY_UW.need=true;SKY_UW.why='';return true;}
  const d=Math.max(0,D-2*SEA_TOP),P=FOG_PSURF,dn=FOG_A[3],trw=(1-P[1])*Math.exp(-P[0]*d)+P[1]*Math.exp(-dn*dn*d*d);
  const w=WIN_T*trw*(refr?Math.exp(-d*surfaceU.uWinD.value):1);SKY_UW.w=w;
  if(w*255<0.5){SKY_UW.need=false;SKY_UW.why='deep';return false;}
  const yT=D/(FAR*0.94);if(yT>=1){SKY_UW.need=false;SKY_UW.why='deep';return false;}
  if(skyViewMaxY()<yT-0.03){SKY_UW.need=false;SKY_UW.why='away';return false;}
  SKY_UW.need=true;SKY_UW.why='';SKY_UW.y=skyRayY(D,refr);return true;}
function skyViewMaxY(){ // the highest a direction in the view rises (its y): 1 if the zenith is in view, else the most along its edges, sampled
  const e=camera.matrixWorld.elements,pm=camera.projectionMatrix.elements,tx=1/pm[0],ty=1/pm[5];
  const rx=e[1],uy=e[5],fy=-e[9]; // the view's right, up and forward vectors' y
  {const zx=e[1],zy=e[5],vz=-e[9];if(vz>0){const px=zx/vz/tx,py=zy/vz/ty;if(Math.abs(px)<=1&&Math.abs(py)<=1)return 1;}} // the zenith (0,1,0) in view space is the camera matrix's second row: its x, y, z
  let m=-1;const N=48;
  for(let i=0;i<=N;i++){const s=-1+2*i/N;
    for(const [a,b] of [[s,-1],[s,1],[-1,s],[1,s]]){const x=a*tx,y=b*ty,l=Math.sqrt(x*x+y*y+1),dy=(x*rx+y*uy+fy)/l;if(dy>m)m=dy;}}
  return m;}
function cloudPass(cn){const P=CLDP,R=skyU.uCldRes.value,on=P.on&&sky.visible&&skyU.uFxCloud.value>0.5;R.z=on?1:0;cloudLid(cn);P.frame++;WD_U.uWDk.value.w=0;if(!on||cn)return;cldMarch();} // horizon.js renderFrame, before the frame's passes; cn (v11.327): the march waits for the world (cloudOver)
// A jump of the clock (at() with an hour, skip, creative's hours; no frame takes `CLDT.jump` of an hour, 3 s of play) starts the history afresh (v11.NNN): the clouds of the hour before are clamped to this frame's neighbours, which at a cloud's edge run from no cloud to
// all of it, so there they stayed, a dark line of night round a white cloud at noon for some twenty frames (seen in pictures, which were one frame each and kept it)
function cldJump(P,h){const j=Math.abs(h-P.clk)>CLDT.jump;P.clk=h;return j;}
function cldMarch(){const P=CLDP,R=skyU.uCldRes.value; // the march and its resolve into P.rh (skyU.uCldRT)
  renderer.getDrawingBufferSize(P.v);const sr=Math.min(Q.cloudRes,Math.sqrt(Q.cloudPx/Math.max(1,P.v.x*P.v.y))),w=Math.max(1,Math.round(P.v.x*sr)),h=Math.max(1,Math.round(P.v.y*sr)); /* sr: Q.cloudRes of the buffer on a side, to Q.cloudPx pixels at most (v11.341) */let reset=P.last!==P.frame-1;if(cldJump(P,clockH))reset=true;
  if(P.rt.width!==w||P.rt.height!==h){P.rt.setSize(w,h);P.rh[0].setSize(w,h);P.rh[1].setSize(w,h);if(P.rz)P.rz.setSize(w,h);if(P.pz)P.pz.setSize(w,h);P.bu.uTx.value.set(1/w,1/h);reset=true;}P.last=P.frame;
  R.set(1/P.v.x,1/P.v.y,1,P.k);P.u.uUwY.value=SKY_UW.y;P.u.uPInv.value.copy(camera.projectionMatrixInverse);P.u.uCRot.value.setFromMatrix4(camera.matrixWorld);
  P.fr=(P.fr+1)%4096;P.u.uFrJ.value=(P.fr*0.6180339887)%1;{const y=camera.position.y,mv=smooth(0.0005,0.004,Math.hypot(camera.matrixWorld.elements[12]-P.eye.x,camera.matrixWorld.elements[13]-P.eye.y,camera.matrixWorld.elements[14]-P.eye.z)/Math.max(1,y)),hi=smooth(CLDT.hi[0],CLDT.hi[1],y/h);P.u.uZU.value=Math.max(1,y/CLDT.zU);P.bu.uHiK.value=hi;P.u.uJit.value.set(hi*CLDT.jw*(2*((P.fr*0.7548777)%1)-1)/w,hi*CLDT.jw*(2*((P.fr*0.5698403)%1)-1)/h);P.n=reset?0:P.n+1;P.bu.uA.value=reset?1:Math.max(lerp(CLDT.a,lerp(CLDT.aHi,CLDT.aMv,mv),hi),hi/(P.n+1),Math.min(0.8,4*SKY.flash));}/* v11.384: a flash is on the clouds at once, not over the history's frames */P.bu.uPrevVP.value.copy(P.vp); // the last frame's view, then this one's for the next
  {const e=camera.matrixWorld.elements;P.bu.uDE.value.set(e[12]-P.eye.x,e[13]-P.eye.y,e[14]-P.eye.z);P.eye.set(e[12],e[13],e[14]);} // v11.330: the eye's move since the last frame (the history's ray from where the eye was)
  P.rot.copy(camera.matrixWorldInverse);{const e=P.rot.elements;e[12]=e[13]=e[14]=0;}P.vp.multiplyMatrices(camera.projectionMatrix,P.rot);
  const out=P.rh[P.ph],hist=P.rh[1-P.ph];P.ph=1-P.ph;P.bu.uHist.value=hist.texture;skyU.uCldRT.value=out.texture;
  const prev=renderer.getRenderTarget();if(P.rz&&!renderer.properties.get(P.rz.texture).__webglTexture)renderer.setRenderTarget(P.rz);renderer.setRenderTarget(P.rt);if(P.rz)cldZAttach();recGpu(2);renderer.render(P.scene,P.cam);renderer.setRenderTarget(out);renderer.render(P.box,P.cam);if(P.pz){renderer.setRenderTarget(P.pz);renderer.render(P.zs,P.cam);}recGpuEnd();renderer.setRenderTarget(prev);}
function cloudOver(){ // v11.327 (horizon.js renderFrame, the frame's clouds by the world's depth): after the horizon pass and the world, the depth resolved, the march to it, laid over what was drawn (CLD_OVR), then the dome over the rest; the world's target bound throughout
  const U=WD_U,gl=/** @type {WebGL2RenderingContext} */(WD_CTX);U.uWDk.value.set(WD.split,camera.near,camera.far,1);U.uHzK.value.set(hzCam.near,hzCam.far);camera.getWorldDirection(U.uFwd.value);U.uWD.value=WD.depth;
  wdDepth();cldMarch();gl.depthRange(1,1);recGpu(2);renderer.render(CLD_OVR.scene,CLDP.cam);recGpuEnd();renderer.render(CLD_OVR.sky,camera);if(SPOUTS.length){recGpu(2);spoutDraw();recGpuEnd();}if(BOLTS.length){recGpu(2);boltDraw();recGpuEnd();}gl.depthRange(0,1);}
// The sky by the eye's height (v11.367, CLOUDS.md §19): the zenith is the air over the eye lit by the sun, and at 10 km two thirds of the air is below. uSkG (and
// the dome's uAir, the same array): xyz the zenith's share of itself at the sea, by channel — (1 − e^−τa)/(1 − e^−τ), a = e^(−y/8000) of the air left, τ
// a clear sky's depth in red, green, blue; w the way to none left (1 − a), by which the pale band over the horizon, the long way through the air, draws in
// (scene.js SKY_AIR). Only the eye's own rays take it (the dome, skyFar); the sky a sea's reflection or an underwater window shows is the sea's.
const SKY_TAU=[0.05,0.11,0.25];
function skyAir(y){const a=Math.exp(-Math.max(y,0)/8000);for(let i=0;i<3;i++)FOG_SKG[i]=(1-Math.exp(-SKY_TAU[i]*a))/(1-Math.exp(-SKY_TAU[i]));FOG_SKG[3]=1-a;}
function iceAt(h,cirrus){return smooth(0.25,0.6,cirrus)*smooth(0.40,0.55,fbm(h*0.035+7.7,61.3,2));} // the halo's day (ICE): enough ice, and the crystals that turn light, which come and go over a day or two
function iceU(v){const K=SKY,y=clamp(K.lum.y,0,1),day=K.lum.y===K.sun.y,c=Math.sqrt(1-y*y),k=ICE.k*K.ice*smooth(0.02,0.12,K.lum.y)*(day?K.dayK*(1-0.6*K.cover*K.cover):ICE.moon*K.moonL/MOONL)*(1-K.rainA);
  const s=c>0.05?Math.sqrt(ICE.n*ICE.n-y*y)/c*0.5:2; // the sun dogs' azimuth from the sun: least deviation of a slanted ray through upright faces (Bravais): 22° across the sky with the sun low, 28 at 40° up, none past 60
  v.set(k,s<1?2*Math.asin(s)-Math.PI/3:0,s<1?ICE.dog/ICE.k*smooth(1,0.85,s)*(day?1:0.5):0,ICE.veil*K.ice*(1-0.5*K.cover));}
// The glare of a low sun (v11.NNN, world.js SUN_DISC): `uSunG`, its strength now, shared with the far land (horizon.js), over which it lies as over the sky, for the air before a mountain 60 km off is as bright as the sky beside it and nobody sees that
// mountain: to draw the glare on the sky alone was to cut it along a slope that is not there to the eye. It goes when the disc does: with the haze before the sun (SUN_DISC.air), and with the land's height along the sun's bearing (SUN_HID: n distances, a pair a frame; all of them after a jump)
const SUN_HID={n:64,d:[300,160000]};let hidI=0,hidM=-1,hidE=-1,hidX=1e9,hidZ=0;
function sunGlare(K){const D=SUN_DISC,H=SUN_HID,y=K.sun.y;if(!D.glare.length||y>=D.gone[1]||y<=-SUN_R){uSunG.value=0;hidX=1e9;return;}
  const C=camera.position,l=Math.hypot(K.sun.x,K.sun.z)||1,ux=K.sun.x/l,uz=K.sun.z/l;let n=2;if(Math.hypot(C.x-hidX,C.z-hidZ)>1500){n=H.n;hidI=0;hidM=-1;hidX=C.x;hidZ=C.z;}
  for(;n>0;n--){const d=H.d[0]*Math.pow(H.d[1]/H.d[0],hidI/(H.n-1));hidM=Math.max(hidM,(sampleH(C.x+ux*d,C.z+uz*d)-C.y)/d-d/(2*HZ_R));if(++hidI===H.n){hidE=hidM;hidM=-1;hidI=0;hidX=C.x;hidZ=C.z;}}
  const c=Math.max(C.y-TIDE,0),q=(MIST_P[0]*Math.max(CLOUD_H-c,0)+MIST_P[1]*clamp(CLOUD_H+CLOUD_T-c,0,CLOUD_T)+MIST_P[2]*Math.exp(-c*MIST_P[3])/MIST_P[3]+MIST_W[3]*Math.min(Math.max(HAZE.rainH-c,0),Math.max(y,0.012)*HAZE.rainR))/Math.max(y,0.012); // the haze before the sun, as mistFar has it (scene.js)
  uSunG.value=(1-K.eclS)*(1-smooth(D.air[0],D.air[1],q))*smooth(-SUN_R,SUN_R,y)*(1-smooth(D.gone[0],D.gone[1],y))*smooth(-SUN_R,SUN_R,y-hidE);}
function pushSky(){const K=SKY,U=skyU;U.uZen.value.fromArray(K.zen);U.uHor.value.fromArray(K.hor);U.uGlow.value.fromArray(K.glow);U.uSunC.value.fromArray(K.sunC);U.uLumC.value.fromArray(K.lumC);U.uCirrC.value.fromArray(K.cirrC);
  U.uSun.value.copy(K.sun);sunGlare(K);U.uMoon.value.copy(K.moon);U.uLum.value.copy(K.lum);U.uCam.value.copy(camera.position);U.uWind.value.set(-K.windOff[0],-K.windOff[1]);U.uUpper.value.set(-K.upperOff[0],-K.upperOff[1]);
  U.uSkyFx.value.set(FX.cloudLight?1:0,FX.airglow?1:0,FX.twilight?1:0,FX.lagoon?1:0);skyDusk(K.sunAlt,FX.twilight);U.uDay.value=K.dayK;U.uEye.value=K.eye;U.uNight.value=K.night;U.uCover.value=K.cover;U.uRain.value=K.rainA;{const z=K.zen,h=K.hor,r=U.uRain.value,k=RAINC.lit-0.35*r;for(let i=0;i<3;i++)FOG_RAINC[i]=((z[i]*0.42+h[i]*0.36)*0.5+h[i]*0.25)*k;}/* the rain's shade (clouds.js rainAir): the dome curtain's shdC × 0.9 */U.uMoonL.value=K.moonL/MOONL;U.uLumL.value=clamp(K.lumL,0,1);U.uStarT.value=K.starT;U.uBow.value=K.bow;U.uCirr.value=K.cirrus;iceU(U.uIce.value);U.uEclS.value=K.eclS;U.uEclL.value=K.eclL;U.uFxCloud.value=FX.clouds?1:0;
  const cy=camera.position.y;U.uCloudH.value=CLOUD_H*(1-0.35*K.rainA)-cy;U.uCirrusH.value=CIRRUS_H-cy;U.uCamH.value=cy-TIDE; // under a shower the base drops (the congestus is the cell's, in the volume)
  U.uShdC.value.fromArray(cldShade());U.uAirX.value.fromArray(AIR_X);skyAir(camera.position.y);
  U.uDeckC.value.fromArray(CLD_S.deckC);U.uDeckL.value=CLD_S.deckL;{const cm=cellMax(),T0=CLOUD_T*(WX.deep||1);U.uVolT.value.set(T0,T0*(1+2*cm));}FOG_CLD[0]=-K.windOff[0];FOG_CLD[1]=-K.windOff[1];FOG_CLD[2]=CLD_S.th+ABV.ck;FOG_CLD[3]=CLD_S.here;FOG_CLDB[0]=CLD_S.street;FOG_CLDB[1]=CLD_S.cap;FOG_CLDB[2]=CLD_S.rise;FOG_CLDB[3]=CLOUD_H*(1-SHWR.drop*cellMax()); // the field's state for every shader that reads it (v11.87, clouds.js): the dome, the sea's topside, the land in air; v11.89: the deck's depth and the deepest cell's (uVolT)
  const pd=U.uPlanD.value;for(let i=0;i<3;i++){const v=K.plan[i];pd[i*3]=v.x;pd[i*3+1]=v.y;pd[i*3+2]=v.z;}
  for(let i=0;i<3;i++){FOG_SKA[i]=K.zen[i];FOG_SKB[i]=K.hor[i];FOG_SKC[i]=K.glow[i];FOG_SKD[i]=K.sunC[i];}FOG_SKA[3]=K.dayK;FOG_SKB[3]=K.cover;FOG_SKC[3]=K.moonL/MOONL;FOG_SKE[0]=K.sun.x;FOG_SKE[1]=K.sun.y;FOG_SKE[2]=K.sun.z;FOG_SKF[0]=K.moon.x;FOG_SKF[1]=K.moon.y;FOG_SKF[2]=K.moon.z;} // the same sky for every material's skyLite/skyFar (v11.45, scene.js)
// The mist above the water (v11.17; world.js HAZE): the fog chunk's air branch and the dome integrate rho(y) = dens·exp(-y/h) +
// spray·exp(-y/sprayH) over the water level. The haze is everywhere (sea salt in the boundary layer: the horizon's white band) and
// thickens under a shower; the spray is the surf's, by the wave-exposure field at the camera — the same field that places the cones
// and stirs the sand — read from sample() and eased over a few seconds so a shore is a drift, not an event. The mist's colour is the
// horizon's lifted toward the light's (white by day, amber at dusk, blue-grey by moonlight, dark on a moonless night), and it glows
// toward the light by the beam's share of the sky's light (a Mie forward peak: the bright horizon under a low sun).
const hzS={h:0,f:new Float32Array(NF)},GALE_SPRAY=0.0035; // the spray a full gale carries over the open sea, /m at the water, in HAZE.sprayH (v11.383)
// v11.17.1: a calm kills the spray (whitecaps want a Beaufort 4) and the chop (SEA_CHOP: the short waves die to the swell); the vog is a
// Gaussian plume downwind of the fumarole sampled at the camera; the dawn mist is the lagoon field × a clear calm night × the hours
// round sunrise. Vog and dawn mist share the third layer (uMistW.yz); the vog also greys and warms the mist's colour.
let hazeSnap=true; // the next frame sets the haze's slow state at once: boot, a skip (main.js), a new game or a load (save.js), the run-on to a hatch (line.js)
function updateHaze(dt,above){const K=SKY,rk=K.rainA,wk=K.windK;
  const smp=above?sample(player.pos.x,player.pos.z,hzS):null;const sp=smp?smp.f[FI.expo]:K.spray,lg=smp?smp.f[FI.shel]:K.lag;
  K.spray+=(sp-K.spray)*(1-Math.exp(-0.7*dt));K.lag+=(lg-K.lag)*(1-Math.exp(-0.7*dt));
  SEA_CHOP=chopU.value=FOG_TC[1]=0.25+0.75*wk+K.sea*(0.25+0.75*wk);{const g=Math.max(SEA_CHOP-1,0);SEA_TOP=WAVE_AMP+g*GALE_AMP;surfaceU.uAmp.value=SEA_TOP;} // v11.383: the gale's sea on top of the trades'
  // the boundary layer (v11.185, world.js HAZE): the salt by the whitecaps — half in a calm, more in the windy season — followed over HAZE.slow game hours
  // (set at once by a boot or a skip); the humidity (weatherAt's hazeK); a shower's humidity; the air washed after one, fading over washH; and the rain
  // itself, uMistW.w, a term of its own (scene.js mistRay: below the shower's base, for at most HAZE.rainR of a ray)
  {const dh=dt*CLOCK_RATE,salt=lerp(HAZE.calm,1,wk)*(1+HAZE.season*Math.max(WX.season||0,0));K.salt=hazeSnap?salt:K.salt+(salt-K.salt)*(1-Math.exp(-dh/HAZE.slow));
    K.wash=hazeSnap?0:Math.max(rk,K.wash*Math.exp(-dh/HAZE.washH));hazeSnap=false;
    const s0=HAZE.dens*K.salt*(WX.hazeK||1)*(1+HAZE.wet*rk+K.storm)*(1-HAZE.wash*K.wash*(1-rk));MIST_P[0]=s0;MIST_P[1]=s0*HAZE.cl;MIST_W[3]=HAZE.rain*rk;K.vis=3.912/(s0+MIST_W[3]+AIR.ray[1])/1000;}
  MIST_P[2]=HAZE.spray*K.spray*K.spray*wk*wk*(1+0.8*rk)+GALE_SPRAY*K.sea*K.storm;MIST_P[3]=1/HAZE.sprayH;MIST_W[0]=TIDE;
  // the vog and the fumarole's plume (v11.17.1) are struck (v11.86: the cone is a cold tuff cone — world.js CONE); the third mist layer is the dawn mist's alone now
  // the dawn mist: clear, calm, sheltered water, the hours round sunrise (the sun's altitude in hours: 15 h of night, 360/30 = 12 deg an hour)
  {const hs=Math.asin(clamp(K.sunAlt,-1,1))*180/Math.PI/12,rising=K.sun.x>0;const win=rising?smooth(MIST_DAWN.from,MIST_DAWN.peak,hs)*smooth(MIST_DAWN.to,MIST_DAWN.peak,hs):0; // K.sun.x>0: the sun is east of the meridian (rising; east is +x)
    K.dawn=win*smooth(0.45,0.15,K.cover)*smooth(0.5,0.1,wk)*K.lag*K.lag;updateCloudFog(dt,hs,rising);} // v11.186: the cloud as fog (clouds.js), on the dawn mist's clock
  MIST_W[1]=MIST_DAWN.dens*K.dawn;MIST_W[2]=1/MIST_DAWN.h;
  const g=clamp(K.lumL/Math.max(K.skyL,0.02),0,1.2),sh=1-HAZE.shade*rk;for(let i=0;i<3;i++)MIST_C[i]=lerp(K.hor[i],0.96*K.tint[i]*K.skyL,HAZE.lift)*sh;MIST_C[3]=HAZE.glow*g;
    {const ll=0.2126*K.lumC[0]+0.7152*K.lumC[1]+0.0722*K.lumC[2],lm=0.2126*MIST_C[0]+0.7152*MIST_C[1]+0.0722*MIST_C[2];for(let i=0;i<3;i++)MIST_L[i]=ll>1e-4?lm*K.lumC[i]/ll:MIST_C[i];}} // v11.292: the glow toward the luminary is its light scattered forward by the haze, so it is the luminary's colour at the haze's brightness (to v11.291 the haze's own pale colour ×(1 + glow): the setting sun in a whitish aureole, the person's "weak" sunset) // sh (v11.185): the air under a shower's cell is in its shade and scatters less — the curtain's own darkening (shdC's 0.85 − 0.35·rain), now that the haze and the rain fill the view under it
// The shimmer sprite (v11.6–v11.42.4: an additive glow plane in the light's direction over the surface) is gone in v11.43: the window shows the
// sun itself, refracted through each facet (SURF_MAT, WATER.md B).
// Light shafts (v11.13, POLISH.md 3, the person: "as long as it's not forced and is believably based on appropriate water physics").
// SH_K² tall additive quads (3 × up to 30 m) hanging from SH_TOP under the surface along the refracted sun (SUN_W), on a fixed world
// grid of SH_S m cells round a centre 12 m ahead of the camera toward the sun's azimuth (where rays are seen): a shaft is a function of
// its cell — position, width and phase hashed from (ci, cj) — so when the camera moves the set of cells shifts and the shafts stay put,
// the ones at the edge faded by distance from the centre. Each is turned to face the camera about the vertical; the vertices are
// written on the CPU each frame (SH_N × 4, the snow's way). Alpha per shaft: none over water shallower than 4 m under its top, full at
// 16 (it never reaches the ground: the bottom stops 1.5 m over groundAt); fading within 5 m of the
// camera (so the near plane never slices one). In the shader: a soft width, a profile that rises over the top 14% and decays down
// the length, the fog's extinction only (an additive thing takes no veil, DESIGN). Blended as screen since v11.50.1, see shM.
// Strength: SH_A × the beam's share × the sky's light × wk (hidden the frame the camera is in air, faded in under it, like the shimmer).
// Believability: crepuscular rays through a wave surface, only from a sun that is up and clear, never under a shower.
const SH_K=Q.shafts,SH_N=SH_K*SH_K,SH_S=7.0,SH_L=30,SH_TOP=3,SH_A=0.16,SH_FOC=8; // SH_FOC (v11.39): the depth at which a shaft reads the surface's focusing (scene.js cauFocus) — its brightness is the same field the floor's net is drawn from; the two-sine flicker it had is gone
const shP=new Float32Array(SH_N*12),shA=new Float32Array(SH_N*4),shV=new Float32Array(SH_N*4),shPh=new Float32Array(SH_N*4),shUV=new Float32Array(SH_N*8);
for(let i=0;i<SH_N;i++){const b=i*4;shV[b]=0;shV[b+1]=0;shV[b+2]=1;shV[b+3]=1;shUV.set([0,0,1,0,1,1,0,1],i*8);}
const shI=new Uint16Array(SH_N*6);for(let i=0;i<SH_N;i++){const b=i*4,k=i*6;shI[k]=b;shI[k+1]=b+1;shI[k+2]=b+2;shI[k+3]=b;shI[k+4]=b+2;shI[k+5]=b+3;}
const shG=new THREE.BufferGeometry();shG.setAttribute('position',new THREE.BufferAttribute(shP,3));shG.setAttribute('uv',new THREE.BufferAttribute(shUV,2));shG.setAttribute('aA',new THREE.BufferAttribute(shA,1));shG.setAttribute('aV',new THREE.BufferAttribute(shV,1));shG.setAttribute('aPh',new THREE.BufferAttribute(shPh,1));shG.setIndex(new THREE.BufferAttribute(shI,1));
const shU={uTime:timeU,uCol:{value:new THREE.Color(0.55,0.72,0.8)},uK:{value:0},uFogP:{value:FOG_PS},uFogD:{value:SEA_FOG.dens}};
const shM=oneP(new THREE.ShaderMaterial({uniforms:shU,transparent:true,depthWrite:false,depthTest:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneMinusDstColorFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide, // screen, not additive (v11.50.2): dst+src*(1-dst) — what a shaft adds is scaled by the pixel's distance from white, so it can never clip. Kept as a bound; the person's white patch the shape of a shaft (15 Sep) was the draw order, see renderOrder below (v11.50.3)
  
  vertexShader:'attribute float aA;attribute float aV;attribute float aPh;varying float vA;varying float vV;varying float vPh;varying float vD;varying vec2 vU;\nvoid main(){vA=aA;vV=aV;vPh=aPh;vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.0);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uTime;uniform vec3 uCol;uniform float uK;uniform vec4 uFogP;uniform float uFogD;varying float vA;varying float vV;varying float vPh;varying float vD;varying vec2 vU;\n'+
    'void main(){float w=1.0-abs(vU.x*2.0-1.0);w*=w;float pr=smoothstep(0.0,0.14,vV)*exp(-vV*2.4);float fl=1.0;'+
    'float d=vD;float tn=exp(-uFogD*uFogD*d*d);float ex=mix(exp(-uFogP.x*d),tn,uFogP.y)'+FOG_CUT_GLSL+';gl_FragColor=vec4(uCol*(uK*vA*w*pr*fl*ex),1.0);}'}));
const shafts=new THREE.Mesh(shG,shM);shafts.frustumCulled=false;shafts.renderOrder=0;shafts.visible=false;scene.add(shafts); // renderOrder 0 (v11.50.3; was -3): after the surface, which is -1 under water and writes depth. Drawn before it, a shaft was erased wherever the surface was drawn over it — the whole far water above the horizon line — and survived only on the far kelp crowns and the floor, which sit in front of the surface: the person's white patch the shape of a shaft, made of crowns (15 Sep). After the surface its light lies over the water and the crowns alike; before the fume and the rain (2)
function updateShafts(above,wk){
  const K=SKY,on=!above&&SUN_W[3]>0.02&&wk>0.01&&K.skyL>0.01&&FX.shafts;shafts.visible=on;if(!on)return;
  const sx=SUN_W[0],sy=Math.max(SUN_W[1],0.2),sz=SUN_W[2],hl=Math.hypot(sx,sz),ax=hl>1e-4?sx/hl:0,az=hl>1e-4?sz/hl:0;
  const px=camera.position.x,pz=camera.position.z,cx=px+ax*12,cz=pz+az*12,top=TIDE-SH_TOP,ci0=Math.floor(cx/SH_S)-((SH_K-1)>>1),cj0=Math.floor(cz/SH_S)-((SH_K-1)>>1),R=SH_K*SH_S;
  let n=0;
  for(let jj=0;jj<SH_K;jj++)for(let ii=0;ii<SH_K;ii++){const ci=ci0+ii,cj=cj0+jj,x=(ci+0.15+0.7*shHash(ci,cj,1))*SH_S,z=(cj+0.15+0.7*shHash(ci,cj,2))*SH_S,w=2+2*shHash(ci,cj,3);
    const g=groundAt(x,z),avail=top-g-1.5,len=Math.min(SH_L,Math.max(avail,0.1));
    let a=clamp((avail-4)/12,0,1)*(1-smooth(R*0.32,R*0.5,Math.hypot(x-cx,z-cz)))*smooth(1.5,5,Math.hypot(x-px,z-pz));
    const bx=x-sx/sy*len,bz=z-sz/sy*len,vx=px-x,vz=pz-z,vl=Math.max(Math.hypot(vx,vz),1e-3),rx=-vz/vl*w*0.5,rz=vx/vl*w*0.5,b=n*4,k=n*12;
    const ox=ORIGIN.x,oz=ORIGIN.z; // v11.113: the quads local to the render origin, the mesh placed there
    shP[k]=x-rx-ox;shP[k+1]=top;shP[k+2]=z-rz-oz;shP[k+3]=x+rx-ox;shP[k+4]=top;shP[k+5]=z+rz-oz;shP[k+6]=bx+rx-ox;shP[k+7]=top-len;shP[k+8]=bz+rz-oz;shP[k+9]=bx-rx-ox;shP[k+10]=top-len;shP[k+11]=bz-rz-oz;
    if(a>0)a*=clamp(0.25+0.5*cauFocus(x,z,SH_FOC,t),0.2,1.6); // the surface's focusing over this shaft (v11.39)
    shA[b]=shA[b+1]=shA[b+2]=shA[b+3]=a;const ph=shHash(ci,cj,4)*TAU;shPh[b]=shPh[b+1]=shPh[b+2]=shPh[b+3]=ph;n++;}
  shafts.position.set(ORIGIN.x,0,ORIGIN.z);shG.attributes.position.needsUpdate=true;shG.attributes.aA.needsUpdate=true;shG.attributes.aPh.needsUpdate=true;
  shU.uK.value=SH_A*SUN_W[3]*K.skyL*K.eye*wk*(1-smooth(30,70,TIDE-camera.position.y)); // and gone for a camera deeper than ~50 m: rays are a thing of the top of the column
  shU.uCol.value.setRGB(0.55*K.lumC[0],0.72*K.lumC[1],0.8*K.lumC[2]); // the shafts take the lamp's colour (v11.31.4): warm at a low sun, silver under the moon
}
// Rain: streaks that fall round the camera, only drawn above the water while a shower is on, each a short line along its own velocity (the fall plus half
// the wind). The drops' crowns on the sea are in the surface shader (uRain); the ambience opens up with it (audio, updateAtmosphere). Each tapers from the
// drop to its tail and fades with distance, so nothing pops at the box's edge (v11.18).
// v11.382: the vertex shader moves them (to v11.381 a loop here and an upload a frame, 620 of them within 14 m, carried along with the camera). They hang in
// the world now, wrapped in two boxes round the eye: RAIND.share of them within R m, the rest, fainter, in one F times as wide, so the rain has a depth. A
// drop falls a whole number of its box's heights in RAIND.T s, so the clock can wrap. A light rain is fewer drops, not fainter ones.
const RAIND={n:Q.tier==='low'?2400:8000,R:14,F:3.4,H:18,low:6,share:0.4,v:[6.5,10],tail:[0.03,0.055],far:0.75,T:120},rainO=[new THREE.Vector3(),new THREE.Vector3()],rainW={x:0,z:0,t:0};
const rainG=new THREE.BufferGeometry();{const n=RAIND.n,p=new Float32Array(n*6),d=new Float32Array(n*8);
  for(let i=0;i<n;i++){const f=i%5<RAIND.share*5?0:1,x=rnd(0,1),y=rnd(0,1),z=rnd(0,1),k=Math.round(rnd(RAIND.v[0],RAIND.v[1])*RAIND.T/(RAIND.H*(f?RAIND.F:1))),L=rnd(RAIND.tail[0],RAIND.tail[1])*(f?1.4:1),a=rnd(0.45,1)*(f?RAIND.far:1);
    for(let e=0;e<2;e++){const q=i*6+e*3,r=i*8+e*4;p[q]=x;p[q+1]=y;p[q+2]=z;d[r]=f;d[r+1]=k;d[r+2]=e*L;d[r+3]=e?a*0.3:a;}} // the box, the heights fallen in T, how long ago the tail was at the drop (s), the alpha
  rainG.setAttribute('position',new THREE.BufferAttribute(p,3));rainG.setAttribute('aD',new THREE.BufferAttribute(d,4));}
const rainM=new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(0.8,0.85,0.9)},uOp:{value:0},uO:{value:rainO},uV:{value:new THREE.Vector3()}}, // uO: the eye less the wind's drift, within each box; uV: the drift x, z (m/s) and the clock's share of T
  vertexShader:'attribute vec4 aD;uniform vec3 uO[2];uniform vec3 uV;varying float vA;void main(){float F=aD.x>0.5?'+RAIND.F.toFixed(2)+':1.0;vec3 W=vec3('+(2*RAIND.R).toFixed(1)+','+RAIND.H.toFixed(1)+','+(2*RAIND.R).toFixed(1)+')*F,o=aD.x>0.5?uO[1]:uO[0];'+
    'vec3 p=mod(position*W-o-vec3(0.0,fract(aD.y*uV.z)*W.y,0.0),W)-vec3('+RAIND.R.toFixed(1)+','+RAIND.low.toFixed(1)+','+RAIND.R.toFixed(1)+')*F;float l=length(p);p-=vec3(uV.x,-aD.y*W.y/'+RAIND.T.toFixed(1)+',uV.y)*aD.z;'+
    'vA=aD.w*(1.0-smoothstep('+(0.45*RAIND.R).toFixed(1)+'*F,'+RAIND.R.toFixed(1)+'*F,l))*smoothstep(0.7,2.2,l);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){gl_FragColor=vec4(uCol,vA*uOp);}',transparent:true,depthWrite:false});
const rainL=new THREE.LineSegments(rainG,rainM);rainL.frustumCulled=false;rainL.visible=false;rainL.renderOrder=2;scene.add(rainL); // after the surface (renderOrder 1 from above): the streaks fall in front of the sea, not under it
function updateRain(dt,above){const K=SKY,on=above&&K.rainA>0.02&&FX.rain&&FX.clouds;rainL.visible=on;if(!on)return;
  const c=camera.position,vx=K.wind[0]*0.5,vz=K.wind[1]*0.5,U=rainM.uniforms;rainW.x+=vx*dt;rainW.z+=vz*dt;rainW.t=(rainW.t+dt/RAIND.T)%1;
  for(let i=0;i<2;i++){const F=i?RAIND.F:1,W=2*RAIND.R*F,H=RAIND.H*F;rainO[i].set((c.x-rainW.x)%W,c.y%H,(c.z-rainW.z)%W);}
  U.uV.value.set(vx,vz,rainW.t);rainG.setDrawRange(0,2*Math.ceil(RAIND.n*Math.min(1,0.08+0.92*K.rainA)));rainL.position.copy(c);
  const l=0.5+0.45*Math.min(1,K.skyL);U.uCol.value.setRGB(l*0.9,l*0.95,l);U.uOp.value=0.6*Math.min(1,3*K.rainA);} // lit by the sky: grey by day, dim by night
// Under water the "sky" is the fog itself: a black dome just inside the far plane, fogged like everything else, so the last
// of the water in every direction is the water's colour there (the map) at its daylight — dark toward the deep, sunlit
// toward the shallows and the surface — instead of one flat background colour with a visible edge against the surface.
// The dome is the water's far wall, on both sides of the water (v11.42.3): black, fogged by the chunk into the veil in every direction, drawn only
// below the water level (its fragments above it are discarded), while the sky sphere is drawn only above it (SKY_FS discards a direction whose
// point at its radius lies under the water). The two tile at the water plane at the far plane. Until v11.42.3 the sky was a whole sphere and the
// dome was hidden in air: from above, and from within SKY_NEAR of the surface (v11.42), the sky's lower half showed wherever the far terrain
// was clipped by the draw distance — a white band under the horizon just beneath the surface line, the "white nothingness" the far kelp stood
// against in the person's stills, gone the moment the camera went below SKY_NEAR.
// In air (v11.237) the dome is the water column under the surface's far end, and it is drawn only where it lies under the *drawn* sea at its own
// point, DOME_M lower: a ray that reaches it there has crossed the sea's face first, nearer than the dome and inside the far plane, so the dark
// veil is always seen through the surface and never alone. To v11.233 it was cut at the tide (uFogW.x), and the drawn far sea sits WAVE_MEAN
// under the tide (~0.23–0.30 m: a faded wave keeps its sharpened mean) with the 150 m swell's troughs still in it along the grid's diagonals; a
// ray dipping under the tide just short of the dome (FAR·0.95) met that sea only past the far plane, which in the middle of the view is a mere 5%
// further out — the dome bare, a dark line one pixel high on the sea line across the middle of the screen, coming and going as the eye rode the
// swell (the person: "horizon flickering black line above water", 25 Nov 2026). DOME_M covers the mesh's chords against the wave sum the fog
// chunk evaluates (fogWaveH2's x: the drawn sum, the same waves, fade, clock and chop as the surface's vertices). The test is a pixel's step above
// the fragment, not at it: with multisampling the dome's one fragment colours every sample of its pixel, and half a pixel at 1.5 km is ~1.3 m at
// 720 rows (0.85 at 1080) — the pixel on the sea line straddles the dome's water line, and the samples in its upper half pass over the sea to the
// far plane. Half a step reaches the pixel's top only where the position is linear on the screen; it is perspective's, and at the screen's edge a
// corner sample lay past it (seen: three pixels at 1277–1279 of 1280), so a whole step. A pixel the dome leaves falls through to the horizon
// pass, whose sea disc reaches in under it (horizon.js uHzIn) and whose sky is cut at the water a step down (uSkyStep). Under water, cut at the
// tide as before, and four pixels' steps over it (v11.390): the surface's far edge stops a pixel or two short of the sea line (a wave leaning there), and in clear open water the sky behind showed between them, a pale line a pixel high. The surface is drawn over the rest
// v11.358 (the person, 20 Dec 2026, at(-21953,271.7,1916,-0.21,-0.4,9.41,0.42), low: "a perfect blue circle surrounding the player"): and only where
// the ray reaches the water before it — where it crosses the tide the floor map (scene.js, the floor's depth under each 36 m texel) says sea. The map holds
// depths only, in 4 m steps, so all land reads 0: cut where the floor lies under 2 m down (half a step, the map's shoreline), or at low water under what the tide has fallen. Over land
// the dome lay behind the ground, and since v11.324 the ground fades out over 0.82–0.97 of FAR (HZ_FADE; by distance from the eye since v11.350)
// onto what is behind it — meant to be the horizon pass's land, but there the dome's sea colour: a ring of sea over the land, from 0.82 of FAR to
// the dome. The dome left there, the ground fades onto the horizon pass's land, as it does where no dome lies.
// v11.468 (the person's reports #464 and #465, 30 Dec 2026, looking through a wave): neither test for an eye in a trough, in air and under the tide's level. A ray down
// from there meets the tide's plane behind the eye, so the floor map was read somewhere at its back, and where that was shoal or land the dome was dropped and nothing
// lay under the wave but the clear colour: a pale slab with a flat top and torn stripes, in the water. Such a ray has come in by a wave's face, and what is past it is water.
const DOME_M=0.2; // m: how far under the drawn sea a pixel's step above a fragment of the dome must be for it to be drawn in air (the mesh's chords against the wave sum at FAR·0.95: 0.12 m at most, shoaled, on the diagonal; test/horizon.js)
const waterDome=(function(){const mat=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.BackSide,depthWrite:false});mat.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','\n#ifdef USE_FOG\n{float fy=vFogPos.y,fyT=fy+abs(dFdx(fy))+abs(dFdy(fy));if(fy>uFogW.x+(uFogC.y<uFogAC.w?4.0*(fyT-fy):0.0))discard;if(uFogC.y>=uFogAC.w&&uFogC.y>uFogW.x){vec3 rq=vFogPos-uFogC;vec2 pq=uFogC.xz+rq.xz*((uFogW.x-uFogC.y)/min(rq.y,-1e-3));if(texture2D(uFloorMap,(pq-uWmO)*'+WM_SCALE+'+0.5).r*'+FM_SCALE.toFixed(1)+'<max(-uFogW.x,2.0))discard;}if(uFogC.y>=uFogAC.w&&uFogC.y>uFogW.x+'+WAVE_MEAN.toFixed(4)+'&&fyT>uFogW.x-3.0-2.0*max(uFogTC.y-1.0,0.0)){vec2 dq=abs(vFogPos.xz-uFogC.xz);if(fyT>uFogW.x+fogWaveH2(vFogPos.xz,uFogTC.x,max(dq.x,dq.y),waveDep(vFogPos.xz,uFogW.x)).x-'+DOME_M.toFixed(2)+')discard;}}\n#endif\n#include <fog_fragment>');};mat.extensions={derivatives:true};mat.customProgramCacheKey=function(){return 'dome';};const m=new THREE.Mesh(new THREE.SphereGeometry(FAR*0.95,24,12),mat);m.frustumCulled=false;m.renderOrder=-11;scene.add(m);return m;})();

// ---------- marine snow (v11.24) ----------
// What is in the water, by what the column is doing (the person's ask, 10 Sep: the stuff at the bottom of the world is not the stuff
// at the top). Marine snow is not one thing evenly spread: it is five populations, each with a source, a sink and a size, and
// the column is layered by density, so it is sparse in the middle and piles up at the interfaces. Five kinds (SN_K):
//   live   — the lit layer's own life and its finest debris: tiny, all but weightless (0.5 cm/s), stirred by the wind's turbulence in
//            the mixed layer. Since v11.82 (PLANKTON.md §9, pass 2) its weight is the plankton field's crop at the point (world.js bloomC
//            off the maps' texel, far.js wmBloom: the ring, the lee, the fed flank, the deep maximum at 95 and the thermocline's pile
//            appear in the snow for free) and its colour is the mix of the three pigment kinds winning there — green on the shelf, gold on
//            the flank, plum in the deep maximum, pale where the water is poor. To v11.81 it was a smooth function of depth and `nut`.
//   chain  — v11.82: two or three points seeded adjacent and falling together — diatom-like chains, faecal strings, the discarded mucus
//            houses of filter-feeding drifters (the biggest single contributor to real marine snow); where the life is, a share of it.
//            An untextured point is always square, so this is the only way to a thing two pixels long without a texture fetch or a
//            discard. The followers ride the leader's eddy phase (snL) and are re-rolled when it changes kind or parks.
//   floc   — the snow proper: the aggregates (dead cells, mucus, pellets) that form under the lit layer and sink through the
//            dark. Fewer with depth as bacteria eat them (the Martin curve, flux ~ (d/90)^-0.86), bigger and browner as the
//            small ones go; a thin layer on the thermocline (-64) and the particle maximum at the chemocline (-450: iron and
//            manganese come out of solution at the redox edge — the Black Sea has this layer), rusty in the last 25 m above the
//            plate, milky in it. Gone below the chemocline. (The canopy's floc boost went with the canopy, v11.81.)
//   silt   — mineral: the bed lifted. Where waves reach the floor (`expo`: the top 30 m) the whole column carries sand; over any
//            mud or sand the current stirs a bottom nepheloid layer (7 m e-folding); the lagoon's still water holds its fines.
//            Nothing over bare rock (`sub` 1). The colour of the bed: olivine sand, grey-brown mud, dark at the vents.
//   bubble — from breakers and whitecaps in the top 2 m, and rain on the surface: white, rising (28 cm/s: mm bubbles).
//   black  — under a basin's chemocline (none round ours since v11.96: SN_CH) the water is ferrous and sulfidic and iron sulfide falls out: black flakes, big, sparse,
//            nearly still (the deep is stratified, no turbulence); and at a vent field the sulfide grains of the plume, dark with
//            a white share (anhydrite, bacterial floc), carried up by the field's convection near the floor and settling downwind.
// The column (per frame, cheap): settling slowed at the two density steps (particles pile up there — that is why thin layers
// exist); the wind's turbulence in the top ~60 m, the current's over the bed, the vent's convection, none below the chemocline;
// the swell's orbital motion in the top 20 m (the two longest waves, e^-kd: the snow circles under a passing crest — real,
// and the Stokes drift downwind falls out of it); the current everywhere; the flow round bodies (FLOW, physics.js) with a
// velocity per point that persists as a wake. Every point is one kind, chosen where it is from the kinds' weights there, or
// dormant (parked at the camera, clipped) when the water there is sparse — so the count is spent where the snow is: dense
// fines at the top, a few big flakes in the dark. A point re-rolls when it wraps the box, and at its refresh (one point in 64
// a frame: the fields and the floor re-read) when its kind has faded where it has sunk to, or it was dormant.
// Fall rates are a compromise with the eye: real aggregates do 50-200 m a day (2 mm/s, motionless to a swimmer); 8 cm/s (the
// old rate, 7 km a day) read as a snowfall. These are ~10× reality and read as slow.
// Drawn as one Points with a per-point colour (the particle's own), size and alpha (aSz), lit by the light the world has where the point is
// (ptsLit and snowLight, below: v11.236). The shader patch reads r128's points chunks; if a line isn't found it warns and the snow is lit by
// the ambient alone (the material colour) rather than not drawn.
const SN_SWN=6,SN_SW=Math.floor(Math.min(480,Q.snow*0.25)/SN_SWN)*SN_SWN, /* whole blocks (v11.497): the low tier's 250 over six was 41 and two thirds, and every block but the first and the fourth was written between the points */ SN_SWP=SN_SW/SN_SWN,SN_SWX=Q.tier==='low'?8:14,SN_SWB=SN_SWN+SN_SWX,PN_SN=Q.snow-SN_SW,PN=Q.snow+SN_SWX*SN_SWP, /* the last SN_SWX blocks (v11.497, straining.js) are for a cloud that is being fed in near you: small specks, many, in the same draw; with nobody feeding they are neither moved, sent nor drawn (PNL, how many are) */ SN_HW=30,pp=new Float64Array(PN*3),ppG=new Float32Array(PN*3),pv=new Float32Array(PN*3),pc=new Float32Array(PN*3),ps=new Float32Array(PN*2),pk=new Uint8Array(PN),pr=new Float32Array(PN),ph=new Float32Array(PN),pf=new Float32Array(PN*10),snL=new Uint16Array(PN); // pf (v11.82): the six fields, then the maps' texel (the two crops, X, the floor); snL: a chain follower's leader (its own index otherwise)
const SN_K=[{sz:0.5,fall:0.005},{sz:1.0,fall:0.02},{sz:0.6,fall:0.05},{sz:0.55,fall:-0.28},{sz:1.35,fall:0.006},{sz:0.5,fall:0.012}]; // size × the material's, m/s down; 5 the chain (v11.82)
const SN_PIG=[[0.70,0.86,0.62],[0.86,0.78,0.48],[0.78,0.62,0.68]],SN_PALE=[0.82,0.90,0.78],SN_CHAIN=[0.80,0.78,0.66],SN_CK=0.6,SN_CHW=0.12;
// The swarm block (v11.84, PLANKTON.md §10): the last SN_SW points of the snow's own buffer are the swarms' — SN_SWN swarms nearest the camera
// within SW_SEE get SN_SWP points each, drawn with the same material and the kinds' colours a shade warmer and bigger (SW_SZ), so what tells a
// swarm from the snow is motion and density: the points hold an offset in the cloud (swOff, a slowly turning jitter), relax back to it after the
// flow round a body scatters them (the same FLOW the snow reads), and the whole cloud rises and sinks with its record (creatures_ai.js updateSwarm).
// A swarm that leaves the reach or the world gives its block back; an unassigned block parks at the camera like a parked point.
const SW_SEE=160,SW_SZ=1.7,SW_FINE=0.38,swAt=new Array(SN_SWB).fill(null),swOff=new Float32Array(SN_SWB*SN_SWP*3),swSeed=new Float32Array(SN_SWB*SN_SWP);let swT=0,PNL=Q.snow;const SW_COL=[[0.78,0.90,0.66],[0.92,0.82,0.50],[0.84,0.66,0.72]]; // the cloud's radius is swarmR (creatures_ai.js SW_R, v11.85: the intake reads the same volume); SW_COL the kinds' colours for a swarm
function swAssign(){ // every half second: the nearest swarms take the blocks, the rest give theirs back
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,near=[];
  for(const c of creatures){if(c.def.role!=='swarm'||!c.alive)continue;const dd=len3(c.pos.x-cx,c.pos.y-cy,c.pos.z-cz);if(dd<SW_SEE)near.push([dd,c]);}
  near.sort((a,b)=>a[0]-b[0]);const keep=new Set(near.slice(0,SN_SWN).map(e=>e[1]));
  for(let k=0;k<SN_SWB;k++)if(swAt[k]&&!keep.has(swAt[k]))swAt[k]=null;
  for(const [,c] of near.slice(0,SN_SWN)){if(swAt.indexOf(c)>=0)continue;let k=-1;for(let q=0;q<SN_SWN&&k<0;q++)if(!swAt[q]&&swSeen[q]===0)k=q;if(k<0)break;swAt[k]=c;swBlock(k,c);} // v11.497: a block is taken when the last cloud's points have thinned out
  swarmLend(); // v11.497 (straining.js): more of it where it is being fed in
}
function swBlock(k,c){ // a block seeded for a swarm: offsets in a flattened cloud, the kind's colour, a bigger size; the points start at the cloud
  const R=swarmR(c),col=SW_COL[c.pig||0];
  for(let m=0;m<SN_SWP;m++){const i=PN_SN+k*SN_SWP+m,a=Math.random()*TAU,u=Math.random()*2-1,rr=R*Math.cbrt(Math.random()),s=Math.sqrt(1-u*u);
    swOff[(i-PN_SN)*3]=rr*s*Math.cos(a);swOff[(i-PN_SN)*3+1]=rr*u*0.45;swOff[(i-PN_SN)*3+2]=rr*s*Math.sin(a);swSeed[i-PN_SN]=Math.random()*TAU;
    pp[i*3]=c.pos.x+swOff[(i-PN_SN)*3];pp[i*3+1]=c.pos.y+swOff[(i-PN_SN)*3+1];pp[i*3+2]=c.pos.z+swOff[(i-PN_SN)*3+2];pv[i*3]=pv[i*3+1]=pv[i*3+2]=0;
    const j=(Math.random()-0.5)*0.08;pc[i*3]=col[0]+j;pc[i*3+1]=col[1]+j;pc[i*3+2]=col[2]+j;ps[i*2]=(k<SN_SWN?SW_SZ:SW_FINE)*(0.7+0.6*swSeed[i-PN_SN]/TAU);pk[i]=254;snL[i]=i;stS[i]=m<swarmShare(c)*SN_SWP?0:4;stT[i]=0;ps[i*2+1]=stS[i]?0:0.85;}
  snDirty=true;
} // the live kind's colour by pigment kind (green, gold, red) and in poor water; the chain's; the crop (mg/m³) at which the live kind is half its full weight; the chains' share of the live weight
const SN_TH=-64,SN_W0=0.9,SN_GAIN=3.0,SN_REF=63;let SN_CH=-1e5; // the thermocline (y); SN_CH the chemocline under the camera (world.js chemoAt, set each frame in updatePlankton; -1e5 where there is none — round ours since v11.96, DEEP §2: no plate, no black flakes; the -450 to v11.95); the weight that fills the count; weight → alpha; the refresh mask (one point in 64 a frame: a point re-rolls about once a second)
// v11.113 (GLOBE §10.1, the province): the snow's simulation is pp, in doubles at the world's numbers; what the GPU gets is ppG, against the
// render origin (chunks.js ORIGIN), the points placed there — a float32 point 300 km out holds 3 cm, and a flake drifting a millimetre a frame
// would not move at all
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(ppG,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));pg.setAttribute('aSz',new THREE.BufferAttribute(ps,2));
const plU={value:new THREE.Vector4(0,0,0,0)},plCU={value:new THREE.Color(0x6fbfe0)},snAU={value:new THREE.Vector4(0,1/2.5,0,0)}; // snAU (v11.82.1): the tide, 1/the depth the snow fades over seen from the air, 1 with the camera in air
// The light on a point (v11.236; the person, 25 Nov 2026: "Marine snow should be considered an effect that is part of the world and is only as
// bright as its surroundings"). Why it showed in pitch-black water to v11.233: its light was the material colour lerp((0.45,0.75,0.95), 1, df) —
// df the daylight at the player's depth × the sky's — so with no light at all (480 m by day, any moonless night) a flake was lit at 45–95% of
// noon, and drawn at 0.6·(0.45 + 0.55·df), 45% of noon's opacity; the fog's end multiplies every fragment by the eye's gain (×4 in the dark), so
// it was the brightest thing in black water: 12 levels of 255 over a veil of 1 at 480 m by day with the own light off, where the floor and the
// bodies take 0.8% of noon's light (hemi, sun by depth). Nothing else lit it: the blending is normal (not additive), there is no emissive term,
// the per-point colours are albedos (0.1–1), the fog is applied to points, the swarm block is drawn the same way, and the own light fell *faster*
// on a flake than on the ground (I·1.6/(0.5+r²): 3.2× the ground's at the lamp, a twentieth of it at 10 m) — the floor alone.
// Now a point takes the terms the ground takes where it is, × SN_ALB (a flake against a surface of its own colour facing every light), and nothing
// else: the ambient — the hemisphere's two colours averaged (a flake faces every way) × its intensity, the water's glow at the player's depth as
// the ground has it (updateAtmosphere), in the material colour, so a patch that fails is lit by the ambient alone; the sun — its colour × its
// surface value × the daylight at the point's own depth by channel (DL_GLSL × SPEC_DOWN, the ground's sun-by-depth); the own light — plight's
// colour × intensity × r128's falloff over its distance, (1 − r/40)², as on the ground; and the pool's lights (scene.js assignLights: the
// bacteria's, the pall's, the lures', a carcass's glow) by the same falloff over each one's distance. The opacity is the flake's own (SN_OP): it
// is no longer dimmed with the light, the colour carries the light. The debris (fx.js) and the blood (combat.js) are lit by the same patch.
// SN_ALB 0.74 keeps the lit shallows as they were (the weed forest at 8 m at noon: 0.957 of white to v11.233, the same luminance now).
const SN_ALB=0.74,SN_OP=0.6,SN_LN=Q.lights,snLP=new Float32Array(SN_LN*4),snLC=new Float32Array(SN_LN*3),snSunU={value:new THREE.Vector3()},snLPU={value:snLP},snLCU={value:snLC}; // the albedo; the opacity; the pool's lights as the snow reads them: position against the render origin and distance, colour × intensity × SN_ALB (typed arrays, never NaN: r128's flatten)
for(let i=0;i<SN_LN;i++){snLP[i*4+1]=-1e5;snLP[i*4+3]=1;}
const SN_LIT_GLSL=()=>'{vec3 L=vec3(0.0);\n#ifdef USE_FOG\nL+=uSnSun*'+DL_GLSL('transformed.y')+'*'+SPEC_DOWN('transformed.y')+';\n#else\nL+=uSnSun;\n#endif\n'+ // the sun by the point's depth (the object sits at y 0: transformed.y is the world's)
  'float pr=length(transformed-uPL.xyz),pf=clamp(1.0-pr/'+plight.distance.toFixed(1)+',0.0,1.0);L+=uPLc*(uPL.w*pf*pf);'+ // the own light, r128's falloff with decay 2 (scene.js plight; lightLegacy keeps it on r187)
  (SN_LN?'for(int i=0;i<'+SN_LN+';i++){vec4 lp=uSnLP[i];float lf=clamp(1.0-length(transformed-lp.xyz)/lp.w,0.0,1.0);L+=uSnLC[i]*(lf*lf);}':'')+'vL=L;}'; // the pool's lights, the same falloff
// the points' patch (the snow; fx.js the debris; combat.js the blood): a size and an alpha per point (aSz), faded from f0 to f1 m in front of the camera, capped at cap px,
// `air` the snow's fade from the air; lit by snowLight's uniforms. Returns how many of its five lines it found
function ptsLit(sh,cap,f0,f1,air){const U=sh.uniforms;U.uPL=plU;U.uPLc=plCU;U.uSnSun=snSunU;if(SN_LN){U.uSnLP=snLPU;U.uSnLC=snLCU;}if(air)U.uSnA=snAU;let n=0;
  sh.vertexShader=sh.vertexShader.replace('uniform float size;',()=>{n++;return 'attribute vec2 aSz;uniform vec4 uPL;uniform vec3 uPLc;uniform vec3 uSnSun;'+(SN_LN?'uniform vec4 uSnLP['+SN_LN+'];uniform vec3 uSnLC['+SN_LN+'];':'')+(air?'uniform vec4 uSnA;':'')+'varying float vA;varying vec3 vL;uniform float size;';})
    .replace('gl_PointSize = size;',()=>{n++;return 'gl_PointSize=size*aSz.x;vA=aSz.y*smoothstep('+f0.toFixed(2)+','+f1.toFixed(2)+',-mvPosition.z)'+(air?'*mix(1.0,exp(-max(uSnA.x-transformed.y,0.0)*uSnA.y),uSnA.z)':'')+';'+SN_LIT_GLSL()+'\n';})
    .replace('#include <logdepthbuf_vertex>',()=>{n++;return 'gl_PointSize=min(gl_PointSize,'+cap.toFixed(1)+');\n#include <logdepthbuf_vertex>';});
  sh.fragmentShader=sh.fragmentShader.replace('uniform vec3 diffuse;',()=>{n++;return 'varying float vA;varying vec3 vL;uniform vec3 diffuse;';})
    .replace('#include <color_fragment>',()=>{n++;return 'diffuseColor.rgb=vColor.rgb*(diffuse+vL);diffuseColor.a*=vA;';}); // diffuse: the ambient (snowLight); vL: the sun, the own light, the pool's
  return n;}
// the light's uniforms, once a frame from updateAtmosphere, after the hemisphere, the sun and the own light are set (the pool's lights are last frame's assignLights)
function snowLight(above,wk){const a=hemi.intensity/LI*SN_ALB*0.5,s=sun.intensity/LI*SN_ALB;
  pm.color.setRGB((hemi.color.r+hemi.groundColor.r)*a,(hemi.color.g+hemi.groundColor.g)*a,(hemi.color.b+hemi.groundColor.b)*a);pm.opacity=SN_OP*(above?1:wk);
  snSunU.value.set(sun.color.r*s,sun.color.g*s,sun.color.b*s);
  plU.value.set(plight.position.x-ORIGIN.x,plight.position.y,plight.position.z-ORIGIN.z,plight.intensity/LI*SN_ALB);plCU.value.copy(plight.color); // against the render origin (v11.113): the snow, the debris and the blood read it beside their points'
  for(let i=0;i<SN_LN;i++){const l=lightPool[i],j=i*4,c=i*3;if(l&&l.intensity>0){const e=l.intensity/LI*SN_ALB;snLP[j]=l.position.x-ORIGIN.x;snLP[j+1]=l.position.y;snLP[j+2]=l.position.z-ORIGIN.z;snLP[j+3]=l.distance>0?l.distance:1e4;snLC[c]=l.color.r*e;snLC[c+1]=l.color.g*e;snLC[c+2]=l.color.b*e;}else snLC[c]=snLC[c+1]=snLC[c+2]=0;}}
// square on purpose (the person, 13 Sep 2026): an untextured PointsMaterial writes the whole quad, and a round sprite would cost a
// texture fetch per fragment or a discard — squares are both the cheaper option and the one that suits the flat-shaded art
const pm=new THREE.PointsMaterial({color:0xcfe6ee,size:0.14,transparent:true,opacity:0.55,depthWrite:false,vertexColors:true});
pm.onBeforeCompile=function(sh){const n=ptsLit(sh,24,0.5,2.0,true);if(n!==5)console.warn('snow: points chunks not as expected ('+n+' of 5); the snow is lit by the ambient alone');};
pm.customProgramCacheKey=function(){return 'snow';};
const plankton=new THREE.Points(pg,pm);plankton.frustumCulled=false;scene.add(plankton);
const snF=new Float32Array(NF),snW=[0,0,0,0,0,0],snB=[0,0,0,0],snC=[0,0,0],snLast=V3(1e9,0,0);let snFrame=0,snCi=-1,snCy=0; // snB, snC: the maps' texel and the crops at the point being weighed (snCrop); snCi/snCy: which point and height they hold // snLast: the camera last frame — a jump (spawn, the zoo, a respawn) reseeds the whole cloud at once
function snGauss(u){return Math.exp(-u*u);}
// the crops at point i at height y (world.js bloomC off the texel cached at its seed), once per point and height: snC = [green, gold, red], returns their sum
function snCrop(i,y){if(i!==snCi||y!==snCy){const b=i*10;snB[0]=pf[b+6];snB[1]=pf[b+7];snB[2]=pf[b+8];bloomC(snB,pf[b+9],TIDE-y,snC);snCi=i;snCy=y;}return snC[0]+snC[1]+snC[2];}
// the kind's weight at a point: y and the point's cached conditions (pf: sub, flow, expo, nut, heat, shel, then the maps' texel; ph: the floor)
function snowW(k,i,y){const b=i*10,d=TIDE-y,hf=y-ph[i];if(d<0.3||hf<0)return 0;
  switch(k){
    case 0:{const C=snCrop(i,y);return 0.12*smooth(200,20,d)+0.9*C/(C+SN_CK)*(1+0.5*snGauss((y-SN_TH)/6));} // v11.82: the field's crop here (the vertical is bloomC's), a floor of the finest debris in lit water, the thermocline's pile
    case 5:return SN_CHW*snowW(0,i,y);
    case 1:{const form=smooth(4,45,d),martin=Math.pow(Math.max(d,90)/90,-0.86);
      return (0.4+0.6*pf[b+3])*(form*martin+0.9*snGauss((y-SN_TH)/6)+1.6*snGauss((y-SN_CH)/7))*0.9*smooth(SN_CH-15,SN_CH,y);}
    case 2:{const stir=pf[b+2]*(0.35+0.65*SEA_CHOP)*(0.3+0.7*Math.exp(-hf/12)),bed=(0.15+0.85*pf[b+1])*(1.2*Math.exp(-hf/6)+0.4*Math.exp(-hf/30)),lag=0.4*pf[b+5]*Math.exp(-hf/10); // the bed: a sharp layer in the bottom few metres inside the thicker bottom mixed layer
      return (1-pf[b])*(stir+bed+lag)*(1+0.5*pf[b+4]);}
    case 3:return Math.max(pf[b+2]*(0.3+0.7*SEA_CHOP),0.25*smooth(0.45,1,SEA_CHOP))*Math.exp(-d/2.2)+0.35*SKY.rainA*Math.exp(-d/1.2);
    case 4:return 0.45*smooth(SN_CH+2,SN_CH-14,y)+pf[b+4]*1.3*Math.exp(-hf/70);
  }return 0;}
// (re)seed point i at x,y,z: read the conditions there, pick a kind by the weights (or park it), colour and size it. y is
// moved into the water if it was in air or under the floor; if there is no water in the box's column there, the point parks.
// `keep`: a refresh of a live point — its velocity and look stay if it draws the same kind again (no pop).
let snDirty=true;
// a chain's followers (the next one or two points, snL === the leader) re-rolled where they are, when the leader changes
function snFree(i){for(let m=1;m<=2;m++){const j=i+m;if(j<PN&&snL[j]===i){snL[j]=j;snowSeed(j,pp[j*3],pp[j*3+1],pp[j*3+2]);}}}
function snowSeed(i,x,y,z,keep){
  const ch=chunkAt(x,z),b=i*10,k0=keep?pk[i]:255;let f,h;if(ch){f=ch.f(x,z);h=ch.h(x,z);}else{const s=sample(x,z,snF);f=s.f;h=s.h;}
  pf[b]=f[FI.sub];pf[b+1]=f[FI.flow];pf[b+2]=f[FI.expo];pf[b+3]=f[FI.nut];pf[b+4]=f[FI.heat];pf[b+5]=f[FI.shel];ph[i]=h;wmBloom(x,z,snB);pf[b+6]=snB[0];pf[b+7]=snB[1];pf[b+8]=snB[2];pf[b+9]=snB[3];snCi=-1; // the maps' texel for the crop (v11.82; the canopy's weight sat here to v11.80)
  if(snL[i]!==i)snL[i]=i;else if(!keep)snFree(i); // a re-rolled point is its own; a leader that leaves the box frees its followers (they re-roll where they are); a refresh frees them only if it changes kind (below)
  const cy=camera.position.y,lo=Math.max(cy-SN_HW,h+0.3),hi=Math.min(cy+SN_HW,TIDE-0.4);
  const park=()=>{pk[i]=255;pp[i*3]=camera.position.x;pp[i*3+1]=cy;pp[i*3+2]=camera.position.z;ps[i*2+1]=0;snFree(i);}; // parked at the camera: clipped by the near plane
  if(hi<=lo){park();return;}
  if(y<lo||y>hi)y=lo+Math.random()*(hi-lo);
  let W=0;for(let k=0;k<6;k++){snW[k]=snowW(k,i,y);W+=snW[k];}
  if(Math.random()*SN_W0>=W){park();return;} // parked: sparse water here
  let k=0,acc=snW[0];const pick=Math.random()*W;while(k<5&&pick>acc){k++;acc+=snW[k];}
  if(k0===5&&k!==5)snFree(i); // the chain's leader became something else: its followers re-roll
  pk[i]=k;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;ps[i*2+1]=Math.min(1,snW[k]*SN_GAIN);if(k===k0)return; // the alpha is set here, at the seed and the refresh, not every frame: it moves as slowly as the point sinks. A refresh that drew the same kind keeps the point's look
  pr[i]=Math.random();pv[i*3]=pv[i*3+1]=pv[i*3+2]=0;snDirty=true;
  const d=TIDE-y,q=pr[i],j=(q-0.5)*0.1;let cr,cg,cb;
  if(k===0||k===5){const C=snCrop(i,y),sat=C/(C+0.5)*(k===5?0.5:1),P=k===5?SN_CHAIN:SN_PALE;let mr=0,mg=0,mb=0;if(C>1e-6)for(let m=0;m<3;m++){const w=snC[m]/C,S=SN_PIG[m];mr+=w*S[0];mg+=w*S[1];mb+=w*S[2];}cr=lerp(P[0],mr,sat);cg=lerp(P[1],mg,sat);cb=lerp(P[2],mb,sat);} // v11.82: the mix of the kinds winning here, pale where the water is poor
  else if(k===1){const dk=smooth(60,260,d),ru=smooth(SN_CH+32,SN_CH+10,y),mk=snGauss((y-SN_CH)/7);
    cr=lerp(lerp(lerp(0.86,0.6,dk),0.72,ru),0.92,mk);cg=lerp(lerp(lerp(0.86,0.56,dk),0.44,ru),0.92,mk);cb=lerp(lerp(lerp(0.82,0.48,dk),0.26,ru),0.88,mk);}
  else if(k===2){const sd=smooth(0.05,0.33,pf[b]),ht=pf[b+4];cr=lerp(lerp(0.5,0.7,sd),0.25,ht);cg=lerp(lerp(0.47,0.68,sd),0.23,ht);cb=lerp(lerp(0.42,0.5,sd),0.22,ht);}
  else if(k===3){cr=cg=cb=1;}
  else{const ht=pf[b+4];if(ht>0.05&&q>0.7){cr=cg=0.85;cb=0.83;}else{cr=lerp(0.09,0.28,ht);cg=lerp(0.10,0.27,ht);cb=lerp(0.12,0.27,ht);}}
  pc[i*3]=cr+j;pc[i*3+1]=cg+j;pc[i*3+2]=cb+j;ps[i*2]=SN_K[k].sz*(0.7+0.6*q);
  if(k===5){const n=q<0.5?1:2,a=Math.random()*TAU,c=Math.random()*2-1,s=Math.sqrt(1-c*c),dx=s*Math.cos(a)*0.28,dy=c*0.28,dz=s*Math.sin(a)*0.28; // the chain (v11.82): one or two followers strung along a random direction, sharing the leader's look, fall and eddy
    for(let m=1;m<=n;m++){const j=i+m;if(j>=PN_SN||stS[j])break;if(snL[j]!==j&&snL[j]!==i)continue;pk[j]=5;snL[j]=i;pp[j*3]=x+dx*m;pp[j*3+1]=y+dy*m;pp[j*3+2]=z+dz*m;pv[j*3]=pv[j*3+1]=pv[j*3+2]=0;pr[j]=q;ph[j]=h;for(let c2=0;c2<10;c2++)pf[j*10+c2]=pf[b+c2];pc[j*3]=pc[i*3];pc[j*3+1]=pc[i*3+1];pc[j*3+2]=pc[i*3+2];ps[j*2]=ps[i*2];ps[j*2+1]=ps[i*2+1];}}
}
for(let i=0;i<PN;i++){pk[i]=255;snL[i]=i;pf.fill(0,i*10,i*10+10);} // all parked until the first frame under water seeds them where the camera is; the swarm block (i ≥ PN_SN) is assigned by swAssign
function updatePlankton(dt){
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,kd=Math.exp(-2.5*dt),kf=Math.min(1,8*dt),K=SKY;
  {const c=chemoAt(cx,cz);SN_CH=c===null?-1e5:c;} // the snow is the camera's column: its plate and its black flakes are this basin's, if any
  currentAt(cx,cz,cy,CURV);let cux=CURV.x*dt,cuz=CURV.z*dt,cuy=CURV.y*dt; // the snow drifts with the current
  {const w=WAVES[6],d=Math.max(TIDE-cy,0);if(d<ORB_D){const a=w.A*(1+w.g*Math.max(SEA_CHOP-1,0))*w.w*Math.exp(-w.k*d)*dt,p=(cx*w.dx+cz*w.dz+w.sw*swellWarp(cx,cz,SWELL_WARP))*w.k-w.w*t+w.ph;cux+=a*Math.sin(p)*w.dx;cuz+=a*Math.sin(p)*w.dz;cuy-=a*Math.cos(p);}} // v11.383: and with the longest wave, which moves the whole box as one (world.js orbitAt); the 46 m pair by the point, below
  const w0=WAVES[0],w1=WAVES[1],gk=Math.max(SEA_CHOP-1,0),e0=w0.A*w0.w*(1+w0.g*gk),e1=w1.A*w1.w*(1+w1.g*gk),t0=w0.w*t-w0.ph,t1=w1.w*t-w1.ph,wind=0.35+0.65*K.windK;
  snFrame++;const ref=snFrame&SN_REF;
  swT-=dt;if(swT<=0){swT=0.5;swAssign();}
  if(Math.abs(cx-snLast.x)+Math.abs(cy-snLast.y)+Math.abs(cz-snLast.z)>SN_HW){for(let i=0;i<PN_SN;i++)snowSeed(i,cx+(Math.random()-0.5)*2*SN_HW,cy+(Math.random()-0.5)*2*SN_HW,cz+(Math.random()-0.5)*2*SN_HW);}snLast.set(cx,cy,cz);
  strainFrame(dt);{let k=SN_SWB;while(k>SN_SWN&&!swAt[k-1]&&swSeen[k-1]===0)k--;PNL=PN_SN+k*SN_SWP;pg.setDrawRange(0,PNL);}const snowy=strN>0&&STRS.some(S=>S.o&&S.snow); // v11.497 (straining.js)
  for(let i=0;i<PNL;i++){
    const k=pk[i],b=i*10;
    if(i>=PN_SN){const sb=Math.floor((i-PN_SN)/SN_SWP),sw=swAt[sb];if(stS[i]===7||swarmPoint(i,sb,sw,dt,cx,cy,cz))continue; // the swarm block (v11.84): parked when its swarm is gone — or eaten (v11.85: a swarm draws the share of its points its flesh leaves, so a cloud thins as a filter feeder works through it; v11.497, straining.js: and the ones that go are seen to be eaten)
      let x=pp[i*3],y=pp[i*3+1],z=pp[i*3+2],vx=pv[i*3]*kd,vy=pv[i*3+1]*kd,vz=pv[i*3+2]*kd;
      for(let bb=0;bb<flowN;bb++){const f=FLOW[bb],rx=x-f.x;if(rx>f.a4||rx<-f.a4)continue;const ry=y-f.y,rz=z-f.z,r2=rx*rx+ry*ry+rz*rz;if(r2>f.a4*f.a4)continue;const a=f.a;let r=Math.sqrt(r2),fx=0,fy=0,fz=0;if(r<a*0.9){const q=(a*0.9-r)*8;r=Math.max(r,1e-3);fx+=rx/r*q;fy+=ry/r*q;fz+=rz/r*q;r=a*0.9;}const inv=a*a*a/(2*r*r*r),ur=(f.ux*rx+f.uy*ry+f.uz*rz)/(r*r),dr=Math.exp(-(r-a)/(0.35*a))*0.6;fx+=inv*(3*ur*rx-f.ux)+f.ux*dr;fy+=inv*(3*ur*ry-f.uy)+f.uy*dr;fz+=inv*(3*ur*rz-f.uz)+f.uz*dr;vx+=(fx-vx)*kf;vy+=(fy-vy)*kf;vz+=(fz-vz)*kf;} // scattered by a body, as the snow is
      const o=(i-PN_SN)*3,ph=swSeed[i-PN_SN]+t*0.6,tx=sw.pos.x+swOff[o]+0.6*Math.sin(ph),ty=sw.pos.y+swOff[o+1]+0.25*Math.cos(ph*1.3),tz=sw.pos.z+swOff[o+2]+0.6*Math.cos(ph*0.8); // its place in the cloud, jittering
      const kk=Math.min(1,1.5*dt);x+=(tx-x)*kk+vx*dt;y+=(ty-y)*kk+vy*dt;z+=(tz-z)*kk+vz*dt;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;ps[i*2+1]=y>TIDE-0.3||y<groundAt(x,z)?0:swarmAlpha(i);if(strN&&stS[i]===0)strainAt(i,x,y,z,sw,dt);continue;}
    if(stS[i]){if(stS[i]===7)continue;if(stS[i]===2||stS[i]===3){if(strainRide(i,dt)){stS[i]=0;snowSeed(i,cx+(Math.random()-0.5)*2*SN_HW,cy+(Math.random()-0.5)*2*SN_HW,cz+(Math.random()-0.5)*2*SN_HW);}continue;}stS[i]=0;} // v11.497: on a net, or picked
    if(k===255){if((i&SN_REF)===ref)snowSeed(i,cx+(Math.random()-0.5)*2*SN_HW,cy+(Math.random()-0.5)*2*SN_HW,cz+(Math.random()-0.5)*2*SN_HW);else{pp[i*3]=cx;pp[i*3+1]=cy;pp[i*3+2]=cz;}continue;} // parked: ride at the camera (clipped); one in 64 a frame tries the water at a random spot in the box
    let x=pp[i*3],y=pp[i*3+1],z=pp[i*3+2],vx=pv[i*3]*kd,vy=pv[i*3+1]*kd,vz=pv[i*3+2]*kd;
    for(let bb=0;bb<flowN;bb++){const f=FLOW[bb],rx=x-f.x;if(rx>f.a4||rx<-f.a4)continue;const ry=y-f.y,rz=z-f.z,r2=rx*rx+ry*ry+rz*rz;if(r2>f.a4*f.a4)continue; // physics.js flowAt, inlined: this is the hot loop
      const a=f.a;let r=Math.sqrt(r2),fx=0,fy=0,fz=0;if(r<a*0.9){const q=(a*0.9-r)*8;r=Math.max(r,1e-3);fx+=rx/r*q;fy+=ry/r*q;fz+=rz/r*q;r=a*0.9;}
      const inv=a*a*a/(2*r*r*r),ur=(f.ux*rx+f.uy*ry+f.uz*rz)/(r*r),dr=Math.exp(-(r-a)/(0.35*a))*0.6;
      fx+=inv*(3*ur*rx-f.ux)+f.ux*dr;fy+=inv*(3*ur*ry-f.uy)+f.uy*dr;fz+=inv*(3*ur*rz-f.uz)+f.uz*dr;
      vx+=(fx-vx)*kf;vy+=(fy-vy)*kf;vz+=(fz-vz)*kf;}
    const d=TIDE-y,hf=y-ph[i],heat=pf[b+4],q=pr[i];
    // settling, slowed at the two density steps; the vent field's convection lifts everything near its floor
    let fall=SN_K[k].fall*(k===1||k===3?0.6+0.8*q:1)*(1-0.75*snGauss((y-SN_TH)/5))*(1-0.8*snGauss((y-SN_CH)/6));
    if(heat>0.02)fall-=0.12*heat*Math.exp(-hf/45);
    // turbulence: the wind's in the mixed layer, the current's over the bed, the vent's; the deep and the anoxic water are still
    const amp=0.22*smooth(75,25,d)*wind+0.15*pf[b+1]*Math.exp(-hf/5)+0.2*heat*Math.exp(-hf/40);
    let ux=0,uz=0,uy=0;if(amp>0.004){const ang=snL[i]*0.37+t*(0.5+0.4*q),sa=Math.sin(ang),ca=Math.cos(ang);ux=amp*sa;uz=amp*ca*(q<0.5?1:-1);uy=0.4*amp*ca*(q<0.25||q>0.75?1:-1);} // an eddy per point at its own rate, two trig; none for the still water of the deep
    if(d<15){ // the swell's orbits: u along the wave in phase with the crest, w a quarter behind (deep-water linear theory); cut where they are under 13% (e^-kd)
      const p0=(x*w0.dx+z*w0.dz)*w0.k-t0,a0=e0*Math.exp(-w0.k*d),s0=Math.sin(p0),c0=Math.cos(p0);ux+=a0*s0*w0.dx;uz+=a0*s0*w0.dz;uy-=a0*c0;
      if(d<6){const p1=(x*w1.dx+z*w1.dz)*w1.k-t1,a1=e1*Math.exp(-w1.k*d),s1=Math.sin(p1),c1=Math.cos(p1);ux+=a1*s1*w1.dx;uz+=a1*s1*w1.dz;uy-=a1*c1;}}
    x+=(ux+vx)*dt+cux;y+=(uy-fall+vy)*dt+cuy;z+=(uz+vz)*dt+cuz;
    let wrap=false;
    if(x-cx>SN_HW){x-=2*SN_HW;wrap=true;}else if(x-cx<-SN_HW){x+=2*SN_HW;wrap=true;}
    if(y-cy>SN_HW){y-=2*SN_HW;wrap=true;}else if(y-cy<-SN_HW){y+=2*SN_HW;wrap=true;}
    if(z-cz>SN_HW){z-=2*SN_HW;wrap=true;}else if(z-cz<-SN_HW){z+=2*SN_HW;wrap=true;}
    if(wrap){snowSeed(i,x,y,z);continue;}
    pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;
    if((i&SN_REF)===ref&&snL[i]===i)snowSeed(i,x,y,z,true);else if(y>TIDE-0.3||y<ph[i])ps[i*2+1]=0;else if(snowy&&ps[i*2+1]>0.1)strainAt(i,x,y,z,null,dt); // a chain's follower is not refreshed on its own: it goes when its leader does (snFree) // out of the water or into the floor between refreshes: hidden // the refresh: every point re-rolls where it is (keeping its look if the kind holds), so the live share tracks the water's density and a point that has sunk out of its layer changes kind
  }
  pickGrain();pickFrame(dt);
  {const ox=ORIGIN.x,oz=ORIGIN.z;for(let i=0;i<PNL;i++){ppG[i*3]=pp[i*3]-ox;ppG[i*3+1]=pp[i*3+1];ppG[i*3+2]=pp[i*3+2]-oz;}plankton.position.set(ox,0,oz);}
  poolUp(pg.attributes.position,0,PNL,3);poolUp(pg.attributes.aSz,0,PNL,2);if(snDirty){poolUp(pg.attributes.color,0,PNL,3);snDirty=false;}
}

const fogTarget=new THREE.Color(),hemiSkyA=new THREE.Color(AIR.hemiSky),hemiSkyW=new THREE.Color(ABOVE.sky[0],ABOVE.sky[1],ABOVE.sky[2]),hemiGroundA=new THREE.Color(AIR.hemiGround),wmHere=[0,0,0,0],skyT=new THREE.Color(),skyT2=new THREE.Color(),WHITE=new THREE.Color(1,1,1);
let curDepth=-1,wasAbove=null,snapMed=true; // snapMed: the next medium change is instant (boot, respawn), not a crossfade
// One density per medium, both media in every shader (v11.42, the two-segment fog): the sea's sets (big-thing, small-thing, the surface's own —
// scene.js) and the air's (FOG_A) are written together; the ray decides per fragment. Called every frame in air (the haze thickens with rain), on
// a crossing, and by the readout's fog tuner (main.js). `above` only scales the air by the rain.
function applyFog(above){ // above: the camera's medium (v11.185: nothing here reads it now — the air's shower is the boundary layer's, updateHaze)
  FOG_P[0]=FOG_PS[0]=FOG_PSURF[0]=SEA_FOG.far;FOG_P[1]=FOG_PSURF[1]=SEA_FOG.share;FOG_PS[1]=SEA_FOG.shareS;FOG_P[2]=FOG_PS[2]=FOG_PSURF[2]=SEA_FOG.placeMix;FOG_P[3]=FOG_PS[3]=1;FOG_PSURF[3]=0;
  {const c=camera.position.y-FOG_CLDB[3]+VOL_DECK.blend,g=VOL_AIR.b*smooth(0,VOL_AIR.rise,c);for(let i=0;i<3;i++){FOG_A[i]=AIR.ray[i]+g*VOL_AIR.land;AIR_X[i]=AIR.ray[i]+g;}} // v11.367 (VOL_AIR.b): from the deck up, the free air's own grey haze, on the clouds whole (AIR_X, the march's uAirX) and on the land by its share
  FOG_A[3]=SEA_FOG.dens; // v11.185: the clear air's Rayleigh (world.js AIR); a shower thickens the boundary layer instead (updateHaze) — to v11.184 the radial fog ×(1+rain), its Gaussian ×(1+1.2·rain)
  FOG_W[1]=SEA_FOG.bright;FOG_W[2]=SEA_FOG.dlAt;FOG_W[3]=SEA_FOG.reach;LIGHT_K[0]=FX.caustics?SEA_FOG.cau*FX.cauK:0;LIGHT_K[1]=FX.shadows?SEA_FOG.shd:0; // the effects list (effects.js) can zero either
}
// The crossing (v11.7). The medium changes in one frame — the camera's side, the surface's look, the fog, the domes and the tint from
// above are the medium and switch with it — and the *light* crossfades over MED_T: the hemisphere, the sun, the audio. medK is the
// mix: 0 water, 1 air. The water's own things — the shimmer, the snow, the player's glow — fade *in* by medK when the camera goes
// under and are gone the frame it comes up (v11.7.2): they fade both ways until then, and the shimmer plane, 1.5 m over the surface
// and 90 m wide, sat a metre over a camera that had just surfaced — an additive ceiling over the whole sky for a quarter of a second,
// the sky three times too bright at the flip and dimming: the flash on every breach in the person's fifth video. (v11.7's first cut
// also mixed the fogs and the domes; the water's veil read into the air wrapped the shore in teal on every breach — seen, struck.)
// The eye's adaptation (v11.159; the person, 16 Nov 2026: "it can get really dark"). The renderer has no exposure, so every light curve here was
// squashed by hand for a fixed eye — and a moonless night sits on STARL alone: nine nights in a row of the 26-day month (the moon new or down all
// night) and most of four more, about half of all night time at 0.035 of noon against a clear full moon's 0.28. Under water that floor also darkens
// the veil, so past a few metres it was black (68% of a frame at the forest under 20 of 255, against 12% at full moon). An eye opens in the dark: the
// frame is multiplied by a gain that is 1 by day and at a full moon and rises as the sky's light falls, (ref/L)^k capped at max — the viewer, not the
// world, so nothing in PLANET moves. The moon's phase then shows as what moonlight does (the beam, the caustics, the shadows) more than as the level.
// L is the sky's light in the camera's medium (skyLw under water, skyL in air, blended over the crossing as the fog is), never the depth: whether the
// eye also adapts to the deep is the person's, for another time (16 Nov 2026). Applied where every fogged material ends (scene.js fog_fragment, uSkE.w),
// the dome (uEye) and the horizon pass; the HUD is HTML and untouched. The player's own light is divided by it, so its halo looks as it did (the person:
// keep it). The effects list's "night eyes" sets it to 1. The person chose the cap: 2.4 (a moonless night between a quarter and a full moon's level).
// (v11.162: the knobs moved to world.js NIGHT_EYE, read at load by the shaders; to v11.161 ref 0.26, k 0.5, max 2.4 — the person's cap — at once, no clock, no colour)
// ref: the sky's light at or above which the eye is at 1 (a clear full moon's skyLw, ~0.28; dusk passes it with dayK near 0.25); k: how much of a fall it makes up (0.5: the square root); max: the cap
// the eye's clock (v11.162): toward its target, opening over NIGHT_EYE.open s and closing over close — the retina's hour at dusk
function eyeStep(e,eT,dt){return e+(eT-e)*(1-Math.exp(-dt/(eT>e?NIGHT_EYE.open:NIGHT_EYE.close)));}
let eyeSnap=true; // the next frame sets the eye at once (boot, a load, a skip)
function eyeK(L){return clamp(Math.pow(NIGHT_EYE.ref/(L>1e-3?L:1e-3),NIGHT_EYE.k),1,NIGHT_EYE.max);} // L>1e-3, not Math.max: a NaN light gives the cap, never a NaN in every fragment
// What lights an underside in the air (v11.NNN, the colour audit): what lies below. To v11.498 it was sunlit soil everywhere (AIR.hemiGround), the roof of a cave with the sea for its floor too, which was olive. Over water it is
// the sea's own light from below (the water here, as UPWELL has it, × `own`) and the sky and the sun it mirrors up (`mir`), the two added as light is (these are the screen's numbers: `g` its curve). How much of the ground round the player
// is water: sixteen points within R m, one asked a frame, eased over `tau` s
const BELOW={R:40,tau:0.6,own:1.35,mir:[0.20,0.27,0.31],g:2.2},belowS=new Uint8Array(16),belowC=[0,0,0];let belowI=0,belowN=0,belowW=0;
function belowAsk(x,z){const i=belowI,a=i*2.39996,r=BELOW.R*Math.sqrt((i+0.5)/16),w=sampleH(x+Math.cos(a)*r,z+Math.sin(a)*r)<TIDE?1:0;belowN+=w-belowS[i];belowS[i]=w;belowI=(i+1)&15;}
function belowStep(x,z,dt,snap){if(snap)for(let i=0;i<16;i++)belowAsk(x,z);else belowAsk(x,z);belowW+=(belowN/16-belowW)*(snap?1:1-Math.exp(-dt/BELOW.tau));return belowW;}
const MED_T=0.25,SKY_NEAR=1.5;let medK=0; // SKY_NEAR (v11.42): how far under the wave the camera can be with the sky still drawn; deeper the surface's underside covers it (through its alpha the sky would tint the mirror — WATER.md B makes that the window)
const amC=[0,0,0],seaFogC=new THREE.Color(),airFogC=new THREE.Color(),hemiSea=new THREE.Color(),hemiSeaG=new THREE.Color(),hemiAir=new THREE.Color(),hemiAirG=new THREE.Color();
// v11.NNN (the person, 1 Jan 2027, of the picture beside the old one: "far better"): what a low sun does not reach is lit by the sky, and the sky is still bright. The fill went down with all the light (skyL), so at 4° a shade was a third of noon's and on the screen near black,
// under a sky half as bright as noon's. Now by what is left of the clear sky (day, twilight, moon and stars; no cloud in it: under cloud the fill falls as it did), to the power −ABOVE.shade.p: 3.1 times the old shade at 4°, which is noon's and a quarter more, 1 from 24° up, and 1 again with the sun 2° under, the dusk's and the night's own.
function airShade(K){const A=ABOVE.shade,d=K.dayK/(1-0.97*K.eclS);return Math.pow(Math.min(1,d+twilAt(K.sunAlt,d)+(1-d)*(K.moonL+STARL)),-A.p*smooth(A.lo,A.hi,K.sunAlt));} // the eclipse taken out of it: that dims the sky too
function updateAtmosphere(dt){
  updateSky(dt);const K=SKY,tint=K.tint;skyT.setRGB(K.tintV[0],K.tintV[1],K.tintV[2]); // v11.172: the water's light takes the veil's tint (the sky's and the beam's by the beam's share)
  const depth=TIDE-player.pos.y; // depth under the water level now
  const dfD=daylightAt(player.pos.y),df=dfD*K.skyLw; // daylight at the player's depth (world.js, one curve with the shader's since v11.32): by depth, then by the sky the water sees (v11; v11.23 skyLw)
  // the water here, read from the same blurred map the fog shader reads at the camera (so the background, the ambient
  // light and the fog agree, and a border is a drift over ~100 units of travel, not an event); the plankton's tint as the shader has it (v11.81)
  wmSample(player.pos.x,player.pos.z,wmHere);const bw=SEA_FOG.bright;
  {const fw=Math.exp(-smax(player.pos.y+wmFloor(player.pos.x,player.pos.z)-FLOOR_FREE,0,VEIL_K.floor)/FLOOR_H),oc=wopenAt(-player.pos.y);for(let i=0;i<3;i++)wmHere[i]=lerp(oc[i],wmHere[i],fw);} // v11.27: the floor's colour only within FLOOR_H of it, as the shader has it (world.js FLOOR_H)
  bloomTint(wmHere,bloomAt(player.pos.x,player.pos.y,player.pos.z,amC)); // v11.81: the crops at the player's own depth, from the bloom map (far.js), as fogVeil tints each of its samples
  const wr=wmHere[0]*bw,wg=wmHere[1]*bw,wb=wmHere[2]*bw,dl=daylightAt(player.pos.y);
  // the medium is the camera's: air above the surface, water below. Crossing it snaps fog and light; within it they drift.
  const above=mode==='play'?player.camAbove:camera.position.y>waveH(camera.position.x,camera.position.z); // in play the camera's side is decided with hysteresis and the camera is held clear of the wave (player.js finishPlayer); the raw test here flipped every frame the chop passed the camera (v11.6)
  const wlc=waveH(camera.position.x,camera.position.z),camUnder=camera.position.y<wlc; // the wave at the camera and the camera's true side, this frame (v11.42): the fog's split (uFogAC.w) and the surface's one camera-side branch read these, not the lagging flag
  surfaceU.uUnder.value=camUnder?1:0;surfaceU.uMirK.value=FX.mirror?1:0;surfaceU.uRim.value=FX.rim?RIM.k:0;surfaceU.uWinD.value=FX.winD?1/WIN_DET.L:0;surfaceU.uRain.value=FX.rain&&FX.clouds?K.rainA:0;FOG_AC[3]=wlc;
  // Where the surface sits in the transparent pass, by the medium, not by three's sort (v11.6). Three orders transparent objects by the
  // NDC depth of each object's *origin*; the surface's origin is the camera's snapped x,z at TIDE, so near the line it is within a metre
  // of the camera and hops a grid step at a time — in front of the camera plane one frame, behind it the next — and the surface swapped
  // places with the shimmer sprite (90 m, additive: blended down by the mirror when drawn under it, added on top when drawn over it),
  // the jellies and the snow every few frames: the glow on the surface flickering on approach. From below the surface is the farthest
  // transparent thing on any ray, so it draws first; from above everything transparent is beneath it, so it draws last.
  surface.renderOrder=above?1:-1;
  surfaceU.uWin.value.set(tint[0]*K.skyL,tint[1]*K.skyL,tint[2]*K.skyL);surfaceU.uGlint.value.set(K.lumC[0]*K.lumL*1.05,K.lumC[1]*K.lumL*1.05,K.lumC[2]*K.lumL*1.05);{const b=FX.crest?K.lumL*smooth(CREST.low[0],CREST.low[1],K.lum.y)*CREST.k*FX.crestK*(1-CLD_SHADE*K.cloudHere)*(1-0.7*K.rain):0;surfaceU.uSss.value.set(lerp(K.lumC[0],K.tintS[0],CREST.sky)*b,lerp(K.lumC[1],K.tintS[1],CREST.sky)*b,lerp(K.lumC[2],K.tintS[2],CREST.sky)*b);} // the crests' light (v11.165): the beam as the caustics have it — the cloud over the player, a shower
  const snap=above!==wasAbove;wasAbove=above;const dK=dt/MED_T;medK=above?Math.min(1,medK+dK):Math.max(0,medK-dK);const snapE=snapMed;if(snapMed){medK=above?1:0;snapMed=false;}
  const k=medK;
  K.eyeT=FX.eyes?eyeK(lerp(K.skyLw*daylightAt(camera.position.y),K.skyL,k)):1;K.eye=eyeSnap||snapE?K.eyeT:eyeStep(K.eye,K.eyeT,dt);eyeSnap=false;FOG_SKE[3]=K.eye; // v11.162: on its clock, set at once by a boot, a load or a skip // the eye (NIGHT_EYE, above): the gain every fogged material, the dome and the horizon multiply their colour by
  const shallow=smooth(-40,0,-depth); // the light's colour reaches the shallows only (red is gone by -15)
  airFogC.setRGB(K.hor[0],K.hor[1],K.hor[2]);FOG_AC[0]=airFogC.r;FOG_AC[1]=airFogC.g;FOG_AC[2]=airFogC.b; // the air segment's colour in every shader (v11.42)
  fogTarget.setRGB(wr,wg,wb).multiplyScalar(glowK(player.pos.y,dl)*K.skyLw).multiply(skyT2.copy(skyT).lerp(WHITE,1-shallow));
  FOG_T[0]=above?K.skyL:K.skyLw; // the veil and the shader-side daylight scale by the medium's sky (v11.23)
  // Under water scene.fog.color only drives the hemisphere light and the background behind the dome (the fog itself reads
  // the map in the shader); it follows the map with a short lag. In air it is the sky's horizon, which moves with the hour.
  seaFogC.lerp(fogTarget,1-Math.exp(-1.5*dt));scene.fog.color.copy(above?airFogC:seaFogC);if(snap||above)applyFog(above);
  waterDome.visible=true;waterDome.position.copy(camera.position); // both media since v11.42.3: the dome draws only under the water level, the sky only over it
  // the ambient. Air: the sky's — the approved noon pair scaled by the sky's light and coloured by it, the sun (or the moon) as the
  // key. Water: the water's — sky = the veil colour lifted, ground = the same colour dimmed (upwelling light — undersides seen from
  // below, the pads of the canopy above all, read as water-dark rather than black)
  const sH=airShade(K);hemiAir.copy(FX.warm?hemiSkyW:hemiSkyA).multiplyScalar(Math.pow(K.skyL,0.85)*sH).multiply(skyT2.setRGB(K.tintS[0],K.tintS[1],K.tintS[2]));hemiAirG.copy(hemiGroundA);if(above){const w=belowStep(player.pos.x,player.pos.z,dt,snap||snapE);if(w>0){const g=BELOW.g;for(let i=0;i<3;i++)belowC[i]=Math.pow(Math.pow(BELOW.mir[i],g)+Math.pow(wmHere[i]*bw*UPWELL[i]*BELOW.own,g),1/g);hemiAirG.lerp(skyT2.setRGB(belowC[0],belowC[1],belowC[2]),w);}}hemiAirG.multiplyScalar(K.skyL*sH).multiply(skyT2.setRGB(tint[0],tint[1],tint[2])); // v11.172: the air's fill is the sky's light (tintS), the ground's bounce the sun's and the sky's (tint)
  hemiSea.copy(seaFogC).multiplyScalar(1.8);hemiSeaG.copy(seaFogC).multiplyScalar(SEA_FOG.ground);
  hemi.intensity=lerp(glowK(player.pos.y,df),FX.warm?ABOVE.fill:0.85,k)*LI;hemi.color.copy(hemiSea).lerp(hemiAir,k);hemi.groundColor.copy(hemiSeaG).lerp(hemiAirG,k); // v11.175: the air's fill (ABOVE, `warm sun`); v11.219: the colours after it again — v11.175's comment had swallowed them, so the fill kept its first colours
  const sunSea=(0.9+0.2*Math.sin(t*2.3)+0.1*Math.sin(t*3.9))*1.2*K.lumLw; // the surface value: the shader scales it by the daylight at the lit point (scene.js, sun-by-depth)
  sun.intensity=lerp(sunSea,(FX.warm?ABOVE.key:1.35)*K.lumL,k)*LI; // v11.175: the air's key (ABOVE); ×LI (v11.218)
  const wk=above?0:1-k; // the water's things: fading in under the water (k falls from 1), gone the frame the camera is in air (v11.7.2)
  plight.intensity=(1.3*(1-dfD)*(1-dfD)+0.5*(1-K.skyL)*(1-K.skyL))*wk*(FX.plight?1:0)/K.eye*LI; // ÷ the eye (v11.159): the halo as it was before the eye adapted (the person: keep it); the player's own light: in the deep as before, and a little at night; `own light` on the effects list (v11.52, POLISH.md Raised 13 Sep: the person wants to see the world without it)
  updateShafts(above,wk);
  updateHaze(dt,above);sky.visible=true;sky.position.copy(camera.position);pushSky();updateClouds(dt); // the volume's atlas, once (clouds.js) // every frame since v11.43: the surface's window reads the sky's uniforms from under the water, where the sphere is hidden // the sky stays up within SKY_NEAR under the line (v11.42): a camera just under sees air through the near plane's gap above the water, and that is the sky, not the dome
  plankton.visible=FX.snow;snAU.value.set(TIDE,1/2.5,above?1:0,0);tintU.value.set(TIDE,above?1:0,K.skyL,0); // the snow from the air too (v11.82.1, the person: none showed below the surface): the top few metres, fading over 2.5 m, through the surface's body // x the water level (LIGHT_GLSL's depth); the through-water tint that read y and z went with v11.42 (scene.js)
  snowLight(above,wk); // the light on the snow, the debris and the blood: the world's where each point is (v11.236; to v11.233 lerp((0.45,0.75,0.95),1,df), the floor that lit it in black water)
  updateRain(dt,above);
  if(mode!=='play')return;
  // the depth, and nothing else: no place has a name (the person, Sep 2026). Shown under the water, in whole metres, faded at the surface
  const dm=Math.round(depth);if(dm!==curDepth){curDepth=dm;biomeEl.textContent=dm>0?dm+' m':'';}
  biomeEl.style.opacity=above?0:0.55*smooth(2,8,depth);
}
// Compass: a strip of cardinal letters under a hairline tick, fading in while you move or turn and out when you rest.
// North is -z. (To v11.279 a dot below the letters gave the bearing of the peak, ours: no place is home now, TETHYS.md.)
let compT=0,lastHdg=-1,compOn=false;
function updateCompass(dt){
  const P=player;
  if(mode!=='play'||P.dead){if(compOn){compassEl.style.opacity=0;compOn=false;}compT=0;return;}
  let hdg=(-P.byaw*180/Math.PI)%360; // the way the body faces (v11.77), not the heading asked forif(hdg<0)hdg+=360;
  let dh=Math.abs(hdg-lastHdg);if(dh>180)dh=360-dh;
  const turned=lastHdg<0||dh>0.1;
  if(turned||P.spd>0.6)compT=3.5;else compT-=dt;
  const on=compT>0;if(on!==compOn){compOn=on;compassEl.style.opacity=on?1:0;}
  if(turned){lastHdg=hdg;cstripEl.style.transform='translateX('+(130-(hdg+360)*2.4).toFixed(1)+'px)';}
  else if(P.spd<0.6)return;
}
