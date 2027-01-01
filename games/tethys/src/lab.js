// lab.js — the creature lab (CREATOR.md, v11.10–11.11): a spec (creatures_spec.js) edited live, shown the way the bestiary shows a
// species — at the peak, in the game's own light and water, the arms simulated — with its derived numbers beside it. Open with #lab
// in the URL (#lab=<base64 spec> opens a saved creature), l on the menu, l in the bestiary on a species that has a spec, or l in
// play (the world waits beside you; l again puts you back).
// The panel: a nav that follows the scroll (click to jump); the species (a roster spec or a clade's blank), the core and its
// numbers, the parts (each a fold: click its name; the cursor on a part lights it on the creature; add and remove; only the
// styles the clade has), the coat (the roster's palettes, a coat drawn by chemistry — coatFor — or every key by hand), the readout
// (derive: a lock beside a stat holds a hand value over the derived one, the plausibility warnings, tris and draws) and the save
// row (the JSON to the clipboard, a paste box, the link, the export lines for creatures_defs.js). Keys as the zoo's: space for the
// action, s to cruise, r to spin or stop, drag turns (and stops the spin), wheel zooms; p places the creature in the world (a
// temporary species, DEFS.lab); l or escape back to where you came from.
// The creator (v11.47): the same panel opened from the menu's `creator` word (menu.js) with lab.player set — only the species, clades,
// cores and part styles the profile has seen are offered (save.js PROFILE.seen; labOk, labStyles) — and a `saved creatures` list in the
// save section (the profile's, with a file out and in), shown in every mode. Opening the lab at all grants the creator (grantCreator).
const labEl = document.getElementById('lab'),
  labPanel = document.getElementById('labpanel'),
  labCap = document.getElementById('labcap');
const lab = {
  spec: null,
  b: null,
  v: null,
  warn: [],
  d: null,
  yaw: 1.15, // v11.246: from the side, where the body's spine is drawn and dragged (0.6 to v11.245: from the front)
  pitch: 0.22,
  dist: 10,
  spin: false, // v11.246: still, as an editor is (r spins it)
  drag: null,
  act: -1,
  cruise: false,
  radius: 2,
  o: V3(0, 0, 0),
  floor: false,
  pend: false,
  placed: 0,
  from: 'menu',
  open: {},
  hi: -1,
  sec: 'species',
  at: 0, // the body's clock (v11.246): stops while the cursor is on a knot or a part
  still: false, // the creator's rest pose held (v11.255): nothing swims or acts
  conceive: null, // the editor at conception (v11.72, line.js conceiveOpen): {parent, gen, budget, at, price} while the window is open over a laying
  player: false // the creator (v11.47): opened from the menu's `creator` word; only the species, clades, cores and part styles the profile has seen are offered (save.js PROFILE.seen, labOk)
};
// The creator's gate (v11.47: only what the profile has seen) is off: the person, 28 Nov 2026, "all parts unlock by default … regardless of how the
// mechanics work in-game, I mostly want to just see the creator working functionally and fully." Every species, clade, core and part is offered;
// true puts round four's gate back (the founder's list on a new game keeps its own, menu.js founderList).
const LAB_GATE = false;
function labOk(k,v){return !lab.player||!LAB_GATE||seen(k,v);} // k: 'sp' | 'cl' | 'co' | 'pt'
function labStyles(kind,clade,cur,core){const st=stylesFor(kind,clade,core);return lab.player&&LAB_GATE?st.filter(s=>s===cur||seen('pt',kind+':'+s)):st;} // the styles offered for a part: all of the clade's that stand on the core (v11.70), or in the creator the seen ones (and the one it wears)
// The stage (v11.252; the person, 29 Nov 2026: "the current one is awesome. I would rather see one where you're out in open ocean for now. Just to
// see what it's like"): open, the lab and the creator stand in open water over the deep floor (test/benchpage.js's open water, the
// floor far below: the water, its snow and its light alone; 12 m down, where the sun still reaches it — at 20–30 the water closes in green); open false, at the peak as before. From play (the conception) it is where you are.
const LAB_STAGE = {open: true, x: 20000, y: -12, z: 40000, noon: true}; // noon (v11.253; the person: "do the pin"): the stage is lit at the day's noon
// the stage's light pinned to noon (v11.253): the world's clock and its tide run on underneath (a slot's world, the ledger's clocks), but what is
// drawn reads clockH, set to this day's local noon after the frame's steps (main.js) while the lab is on the stage
function labNoonH(h) {return h - (((h + SOLAR_H0) % DAY_H) + DAY_H) % DAY_H + DAY_H / 2;}
function labClock() {if (mode === 'lab' && lab.from !== 'play' && LAB_STAGE.open && LAB_STAGE.noon) clockH = labNoonH(clockH);}
const LAB_CLADES = ['ringmouths', 'slowbloods', 'hingeshells', 'drifters'],
  LAB_SECS = ['species', 'core', 'parts', 'coat', 'readout', 'save'];
const MAT_HI = addTint(new THREE.MeshLambertMaterial({vertexColors: true, emissive: new THREE.Color(0.55, 0.32, 0.08)}), 'lam', true, undefined, undefined, 'body'); // the part under the cursor
function labClone(o) {
  return JSON.parse(JSON.stringify(o));
}
// ---------- the creature ----------
function labBuild() {
  if (lab.b) {
    scene.remove(lab.b.g);
    lab.b.g.traverse(o => {
      if (o.geometry) o.geometry.dispose();
    });
    lab.b = null;
  }
  const v = validate(lab.spec);
  lab.v = v.spec;
  lab.warn = v.warnings;
  let b;
  try {
    b = compile(lab.v, undefined, undefined, {split: true});
  } catch (e) { // v11.70: a coat without a colour this core or part reads (a jetter's on a sac, a shell under it) throws in merge — once more with the coat filled from the clade's (coatFill); it is the spec's from there, every key a swatch
    for(const all of [false,true]){if(b)break;try{const coat=coatFill(lab.v.coat,lab.v.clade,all);b=compile(Object.assign({},lab.v,{coat:coat}),undefined,undefined,{split:true});lab.v.coat=coat;lab.spec.coat=labClone(coat);lab.note="the coat had no colour for that: filled from the clade's";}catch(e1){b=null;}}
    if(!b){labCap.innerHTML = '<i>the build failed: ' + String(e.message).replace(/</g, '&lt;') + '</i>';
    return;}
  }
  b.owner = {b: b, pos: b.g.position, grab: null, reach: 0, shapesW: null, armG: 0, armS: 0, armF: false};
  const size = lab.v.size || 2,
    floor = !!(lab.v.behaviour && lab.v.behaviour.floor), fd = DEFS[lab.v.id], clear = fd && fd.clear !== undefined ? fd.clear * size / fd.size : size * 0.35; // a kind's own height over the floor, as in the world (v11.478)
  lab.floor = floor;
  if (lab.from === 'play') {
    lab.o.y = Math.max(groundAt(lab.o.x, lab.o.z) + size * 0.4, Math.min(lab.o.y, TIDE - 1 - size * 0.4));
  } else if (LAB_STAGE.open) lab.o.set(LAB_STAGE.x, LAB_STAGE.y, LAB_STAGE.z); // v11.252: in open water, a floor animal too (nothing under it to stand on)
  else {
    lab.o.set(STAGE.x, floor ? floor0 + clear : clamp(floor0 + 4.5 + size * 0.5, floor0 + 3, TIDE - 2 - size * 0.4), STAGE.z);
  }
  b.g.position.copy(lab.o);
  castOn(b.g);
  scene.add(b.g);
  lab.b = b;
  lab.radius = Math.max(0.6, zooRadius(b.g));
  if (lab.pend) {
    lab.dist = Math.max(4, lab.radius * 2.0 + 1.5);
    lab.pend = false;
  }
  lab.d = derive(lab.v);
  let tris = 0,
    draws = 0;
  b.g.traverse(o => {
    if (o.isMesh && o.geometry.attributes.position) {
      tris += o.geometry.attributes.position.count / 3;
      draws++;
    }
  });
  lab.d.tris = Math.round(tris);
  lab.d.draws = draws;
  if (lab.hi >= 0) labHi(lab.hi, true);
  else labArmLight(true); // the arms lit drawn again on the new body
  labCaption();
  labReadout();
  labSpineDraw(); // the knots on the body (v11.246)
  crtUpdate(); // the creator's bars and budget (v11.248)
}
// light the part under the cursor: its meshes swap to the lit material (the arms' chains too)
let LAB_LIT = []; // the bundle's parts as last lit
// ---------- one arm lit (v11.267.1; the person, 1 Dec 2026: "you should be seeing outlines on the individual tentacles/mouth parts and not the entire
// one … it just needs the yellow outline when you're hovering over them") ----------
// A ring of arms is one mesh, so lighting the part lit every arm. An arm's triangles are those whose segment (rig.sg) is one of its chain's: lit, it is
// drawn again over itself — those triangles alone, an index on the ring's own buffers (so it bends as the ring does), in the lit material drawn a
// hair toward the eye. The arm under the hand, and the arms in the bundle — each with its mirror twin, which moves with it (v11.267.1).
const MAT_HI_ARM = addTint(new THREE.MeshLambertMaterial({vertexColors: true, emissive: new THREE.Color(0.55, 0.32, 0.08), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4}), 'lam', true, undefined, undefined, 'body');
const LAB_AHI = {key: '', hov: null, ov: []}; // hov: the arm under the hand {i, ci} or null; ov: the overlays drawn, [{mesh, g}]
function labArmOverlay(i, ci) {
  const r = lab.b && lab.b.built && lab.b.built[i], rig = r && r.rig, c = rig && rig.chains[ci];
  if (!c || !rig.mesh || !rig.sg) return null;
  const idx = [];
  for (let v = 0; v < rig.sg.length; v++) if (rig.sg[v] >= c.base && rig.sg[v] < c.base + c.n) idx.push(v);
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) if (rig.geo.attributes[k]) g.setAttribute(k, rig.geo.attributes[k]);
  g.setIndex(idx);
  const m = new THREE.Mesh(g, MAT_HI_ARM);
  m.frustumCulled = false;
  m.renderOrder = 1;
  rig.mesh.add(m);
  return {mesh: m, g: g};
}
// the arms lit now: the one under the hand and the bundle's; made again when the set changes or the body was rebuilt (force)
function labArmLight(force) {
  const list = [], add = (i, ci) => {if (ci >= 0 && !list.some(q => q.i === i && q.ci === ci)) list.push({i: i, ci: ci});};
  const twin = (i, ci) => {const pv = lab.v && lab.v.parts[i]; if (!pv || !labArmsOwn(pv)) return -1; const M = labArmsMap(labArmsEach(pv)), m = M[ci]; return m ? M.findIndex(q => q.j === m.j && q.s === -m.s) : -1;}; // the mirror twin, which moves with it (the person, 1 Dec 2026: "Yes")
  if (LAB_AHI.hov) {add(LAB_AHI.hov.i, LAB_AHI.hov.ci); add(LAB_AHI.hov.i, twin(LAB_AHI.hov.i, LAB_AHI.hov.ci));}
  for (const m of CRT.multi) if (m.arm >= 0) {add(m.i, m.arm); add(m.i, twin(m.i, m.arm));}
  const key = list.map(q => q.i + '|' + q.ci).join(' ');
  if (!force && key === LAB_AHI.key && LAB_AHI.ov.every(o => o.mesh.parent)) return;
  for (const o of LAB_AHI.ov) {if (o.mesh.parent) o.mesh.parent.remove(o.mesh); for (const k of ['position', 'normal', 'color']) delete o.g.attributes[k]; o.g.dispose();} // the ring's own buffers stay its: only the index goes
  LAB_AHI.ov = [];
  LAB_AHI.key = key;
  for (const q of list) {const o = labArmOverlay(q.i, q.ci); if (o) LAB_AHI.ov.push(o);}
}
function labHi(i, force) {
  if (!force && i === lab.hi) return;
  if (lab.b && lab.b.built) {
    const set = (j, m) => {
      const r = lab.b.built[j];
      if (!r || !r.meshes) return;
      for (const o of r.meshes)
        o.traverse(x => {
          if (x.isMesh && (x.material === MAT || x.material === MAT_HI)) x.material = m;
        });
    };
    if (lab.hi >= 0 && lab.hi !== i) set(lab.hi, MAT);
    {const was = LAB_LIT; LAB_LIT = CRT.multi.filter(m => m.arm < 0).map(m => m.i); for (const j of was) if (j !== i && LAB_LIT.indexOf(j) < 0) set(j, MAT); for (const j of LAB_LIT) set(j, MAT_HI);} // the bundle lit (v11.265)
    if (i >= 0) set(i, MAT_HI);
  }
  lab.hi = i;
  labArmLight(force); // the arms lit by themselves (v11.267.1)
}
function labCaption() {
  const s = lab.v,
    d = lab.d;
  if (!s || !d) return;
  labCap.innerHTML =
    '<div id="labname">' +
    (s.id || 'new') +
    '</div><div id="labline">' +
    s.clade +
    ' · ' +
    d.mode +
    ' · ' +
    d.length +
    ' m long · ' +
    d.mass +
    ' t' +
    '<br>speed ' +
    d.speed +
    ' · turn ' +
    d.turn +
    ' · ' +
    d.cost +
    ' points' +
    (d.form > 1 ? '<br>drag ×' + d.form.toFixed(2) + ' from its shape: ' + d.formWhy : '') + // v11.247: what the outline costs, and why
    (d.plausible.length ? '<br><i>' + d.plausible.join(' · ') + '</i>' : '') +
    (lab.note ? '<br><i>' + lab.note + '</i>' : '') + // what the lab did to the spec on its own (v11.70: a coat filled, parts a new core cannot carry removed); until the next load

    '</div>';
}
// ---------- the panel ----------
function labSel(path, opts, val, labels) {
  return (
    '<select data-path="' +
    path +
    '">' +
    opts.map((o, i) => '<option value="' + o + '"' + (o === val ? ' selected' : '') + '>' + (labels ? labels[i] : o) + '</option>').join('') +
    '</select>'
  );
}
function labNum(path, val, step, lo, hi) {
  return (
    '<input type="number" data-path="' +
    path +
    '" value="' +
    (+val).toFixed(step < 0.01 ? 3 : step < 1 ? 2 : 0) +
    '" step="' +
    step +
    '"' +
    (lo !== undefined ? ' min="' + lo + '"' : '') +
    (hi !== undefined ? ' max="' + hi + '"' : '') +
    '>'
  );
}
// A control's name, unit and range are the registry's (creatures_spec.js paramOf, v11.70): LAB_NAME, LAB_NAME_BY and LAB_UNIT lived here to
// v11.69, the name a file away from the range it named, so a control could have one without the other
function labSlider(path,owner,key,p,F){
  const q=paramOf(owner,key,p,F),label=q.label,val=q.val;
  if(q.k==='b')return '<label class="row"><span>'+label+'</span><input type="checkbox" data-path="'+path+'"'+(val?' checked':'')+'></label>';
  if(q.k==='s')return '<label class="row"><span>'+label+'</span>'+labSel(path,q.opts,val)+'</label>';
  if(q.k==='l')return '';
  const v=+val,step=q.k==='n'?1:(q.hi-q.lo)/200,out=v<q.b0||v>q.b1;
  return '<label class="row'+(out?' out':'')+'" title="'+(out?'past the believable band ':'believable ')+q.b0.toFixed(2)+' – '+q.b1.toFixed(2)+'"><span>'+label+'</span><input type="range" data-path="'+path+'" min="'+q.lo+'" max="'+q.hi+'" step="'+step+'" value="'+v+'"><b>'+(q.k==='n'?v:v.toFixed(2))+(q.unit?'<i>'+q.unit+'</i>':'')+'</b></label>';
}
function labProfile(path, prof) {
  let h = '<div class="prof">';
  prof.forEach((p, i) => {
    h +=
      '<div class="row pt"><span>' +
      i +
      '</span>r ' +
      labNum(path + '.' + i + '.0', p[0], 0.01, 0) +
      ' z ' +
      labNum(path + '.' + i + '.1', p[1], 0.01) +
      '<button data-act="delpt" data-path="' +
      path +
      '" data-i="' +
      i +
      '">×</button></div>';
  });
  return h + '<button data-act="addpt" data-path="' + path + '">+ point</button></div>';
}
// a snapped part's y (or z, for a mouth on the face) is the body's to give: the slider is hidden
function labHidden(p, k) {
  if (p.kind === 'mouth') return p.where === 'under' ? k === 'y' : k === 'z';
  if (p.kind === 'eyes') return k === 'y' && p.style !== 'crown';
  return k === 'y';
}
function labIsReq(p, gr, core) {
  const def = PARTS[p.kind];
  return !!(
    def.req ||
    gr.req.some(r => r.split(':')[0] === p.kind && (!r.split(':')[1] || r.split(':')[1] === p.style)) ||
    (core.req || []).indexOf(p.kind) >= 0
  );
}
function labPanelHTML() {
  const s = lab.v,
    d = lab.d,
    F = compileFrame(s),
    core = CORES[s.core.kind],
    gr = GRAMMAR[s.clade];
  let h =
    (lab.conceive ? conceiveHTML() : '') + // the conception's bill, over everything (line.js, v11.72); not a .sec — labReadout counts those
    '<div class="nav">' + LAB_SECS.map(k => '<a data-go="' + k + '"' + (k === lab.sec ? ' class="on"' : '') + '>' + k + '</a>').join('') + '</div>';
  h += '<div class="sec" id="lab-species"><div class="hd">species</div>';
  if (!lab.conceive) // at conception the body is the parent's: nothing else is loaded, and a child never changes clade (LINEAGE §12.8)
  h +=
    '<label class="row"><span>from</span><select data-act="load"><option value="">—</option>' +
    LAB_CLADES.filter(c => labOk('cl', c)).map(c => '<option value="new:' + c + '">new ' + c.replace(/s$/, '') + '</option>').join('') +
    Object.keys(SPECS).filter(k => labOk('sp', k))
      .map(k => '<option value="' + k + '">' + k + ' (' + SPECS[k].clade + ')</option>')
      .join('') +
    '</select></label>';
  h += '<label class="row"><span>name</span><input type="text" data-path="id" value="' + (s.id || '') + '"></label>';
  h += '<label class="row"><span>clade</span><span class="v">' + s.clade + '</span></label>';
  h += '<label class="row"><span>half-length</span>' + labNum('size', s.size, 0.1, 0.1, SPEC_SIZE_MAX) + '<b>m</b></label>';
  h += '<label class="row"><span>scale</span>' + labNum('s', s.s || 1, 0.05, 0.1, SPEC_SCALE_MAX) + '</label>';
  h += '<label class="row"><span>depth</span>' + labNum('depth', s.depth !== undefined ? s.depth : -30, 5, -800, 0) + '<b>m</b></label>';
  h +=
    '<label class="row"><span>on the floor</span><input type="checkbox" data-path="behaviour.floor"' +
    (s.behaviour && s.behaviour.floor ? ' checked' : '') +
    '></label>';
  h +=
    '<label class="row"><span>spin</span><input type="checkbox" data-act="spin"' +
    (lab.spin ? ' checked' : '') +
    '><i class="dim">r</i></label></div>';
  // the core
  h +=
    '<div class="sec" id="lab-core"><div class="hd">core</div><label class="row"><span>kind</span>' +
    labSel('core.kind', gr.cores.filter(c => c === s.core.kind || labOk('co', c)), s.core.kind) +
    '</label>';
  const over = spineOver(s.core); // v11.246: the numbers the spine's knots stand in for are its, not a slider's
  h += '<label class="row"><span>the spine</span><input type="checkbox" data-act="spine"' + (LAB_SP.on ? ' checked' : '') + '><i class="dim">on the body</i></label>';
  if (LAB_SP.on && SPINE[s.core.kind]) h += '<div class="note">the knots show with the cursor on the body · drag a knot to move it · wheel on it to fatten (shift: height, alt: width) · double-click the body to add a knot, a knot to take it out · drag or wheel a part · ctrl+z undoes</div>';
  const byHand = lab.player && !!SPINE[s.core.kind]; // v11.246.1 (the person: "hide the sliders"): the creator shapes the body by hand only; the dev lab keeps them
  if (!byHand) for (const k in core.params) if (over.indexOf(k) < 0) h += labSlider('core.' + k, s.core.kind, k, s.core, F);
  h +=
    '<label class="row"><span>beat</span>' +
    labNum('core.beat.0', (s.core.beat || [1.5, 0.9])[0], 0.1, 0.1, 12) +
    ' + ' +
    labNum('core.beat.1', (s.core.beat || [1.5, 0.9])[1], 0.05, 0, 4) +
    '<b>× spd</b></label>';
  if (!byHand && (s.core.kind === 'lathe' || (s.core.kind === 'sac' && s.core.shape === 'lathe' && s.core.prof)))
    h += '<div class="hd2">profile, tail to nose [r, z]</div>' + labProfile('core.prof', s.core.prof);
  h += '</div>';
  // the parts: a fold each; only the clade's styles
  h += '<div class="sec" id="lab-parts"><div class="hd">parts <span class="v">' + d.cost + ' points</span></div>';
  s.parts.forEach((p, i) => {
    const def = PARTS[p.kind];
    if (!def) return;
    const req = labIsReq(p, gr, core),
      styles = labStyles(p.kind, s.clade, p.style, s.core.kind),
      open = lab.open[i] !== false;
    h +=
      '<div class="part' +
      (open ? ' open' : '') +
      '" data-part="' +
      i +
      '"><div class="ph" data-act="fold" data-i="' +
      i +
      '"><span>' +
      (open ? '▾' : '▸') +
      ' ' +
      p.kind +
      '</span>' +
      (styles.length > 1 ? labSel('parts.' + i + '.style', styles, p.style) : '<i>' + p.style + '</i>') +
      (req ? '<i>required</i>' : '<button data-act="del" data-i="' + i + '" title="remove">×</button>') +
      '</div>';
    if (open) {
      h += '<div class="pb">';
      for (const k of paramsFor(p.kind, p.style)) {
        if (k === 'prof' || k === 'pairs' || k === 'rr') continue;
        if (p.snap && labHidden(p, k)) continue;
        h += labSlider('parts.' + i + '.' + k, p.kind, k, p, F);
      }
      if (p.prof) h += '<div class="hd2">profile</div>' + labProfile('parts.' + i + '.prof', p.prof);
      h += '</div>';
    }
    h += '</div>';
  });
  const kinds = Object.keys(PARTS).filter(k => labStyles(k, s.clade, undefined, s.core.kind).length > 0); // a kind is offered when one of its styles is the clade's and stands on this core (v11.70: every kind has a style since the registry, so the no-style branch went)
  h +=
    '<label class="row"><span>add</span><select data-act="add"><option value="">—</option>' +
    kinds.map(k => '<option value="' + k + '">' + k + ' (' + labStyles(k, s.clade, undefined, s.core.kind).join(', ') + ')</option>').join('') +
    '</select></label></div>';
  // the coat
  const pal = typeof s.coat === 'string' ? PAL[s.coat] : s.coat,
    palKeys = Object.keys(PAL).filter(k => Array.isArray(PAL[k].top || PAL[k].mantle || PAL[k].shell || PAL[k].bell || PAL[k].float));
  h +=
    '<div class="sec" id="lab-coat"><div class="hd">coat</div><label class="row"><span>palette</span><select data-act="coat"><option value="">by hand</option>' +
    palKeys.map(k => '<option value="' + k + '"' + (s.coat === k ? ' selected' : '') + '>' + k + '</option>').join('') +
    '</select></label>';
  h +=
    '<label class="row"><span>drawn at</span>' +
    labNum('_depth', lab.coatDepth !== undefined ? lab.coatDepth : s.depth !== undefined ? s.depth : -30, 10, -800, 0) +
    '<b>m</b></label>';
  h +=
    '<label class="row"><span>diet</span><select data-act="diet">' +
    Object.keys(COAT_DIET)
      .map(k => '<option value="' + k + '"' + (lab.diet === k ? ' selected' : '') + '>' + k + '</option>')
      .join('') +
    '</select><button data-act="draw">draw a coat</button></label>';
  { // the texel pattern (v11.41, PIXEL.md pass B): by clade unless the spec says; drawn in pixel mode only; custom (painted cell by cell) is pass D
    const pt=Object.assign({kind:PATTERN_BY_CLADE[s.clade]||'none'},PATTERN_DEF,s.pattern||{});
    h+='<label class="row"><span>pattern</span>'+labSel('pattern.kind',PATTERNS,pt.kind)+'</label><label class="row"><span>period</span>'+labNum('pattern.scale',pt.scale,1,1,12)+'<b>cells</b></label><label class="row"><span>tone</span>'+labNum('pattern.tone',pt.tone,0.02,0,0.5)+'</label>';
    if(!FX.texels)h+='<div class="note">the pattern draws with texels on (e)</div>';
  }
  if (pal && pal.note) h += '<div class="note">' + pal.note + '</div>';
  if (pal) {
    h += '<div class="swatches">';
    for (const k in pal) {
      const c = pal[k];
      if (!Array.isArray(c) || k === 'eye') continue; // every animal's eye is black (v11.480)
      const hex = '#' + [0, 1, 2].map(i => ('0' + Math.round(clamp(c[i], 0, 1) * 255).toString(16)).slice(-2)).join('');
      h += '<label class="sw"><input type="color" data-coat="' + k + '" value="' + hex + '"><span>' + k + '</span></label>';
    }
    h += '</div>';
  }
  h += '</div>';
  // the readout
  const st = s.stats || {};
  h += '<div class="sec" id="lab-readout"><div class="hd">readout</div>';
  for (const k of ['speed', 'accel', 'turn', 'mass'])
    h +=
      '<label class="row"><span>' +
      k +
      '</span><span class="v">' +
      d[k] +
      '</span>' +
      (lab.player // v11.71: a lock is the dev lab's tuning tool; the creator has none, and nothing in the world reads one (creatures_spec.js statsOf)
        ? ''
        : '<input type="checkbox" data-lock="' +
          k +
          '"' +
          (st[k] !== undefined && st[k] !== null ? ' checked' : '') +
          ' title="hold a hand value (the dev lab only: nothing in the world reads it)">' +
          (st[k] !== undefined && st[k] !== null ? labNum('stats.' + k, st[k], 0.1) : '')) +
      '</label>';
  h +=
    '<div class="note">' +
    d.mode +
    ', ' +
    d.buoyancy +
    ' · ' +
    d.length +
    ' m · reach ' +
    d.reach +
    ' · thrust ' +
    d.thrust +
    ' / drag ' +
    d.drag +
    '<br>' +
    d.tris +
    ' tris, ' +
    d.draws +
    ' draws</div>';
  if (d.plausible.length) h += '<div class="warn">' + d.plausible.join('<br>') + '</div>';
  if (lab.warn.length) h += '<div class="warn dim">' + lab.warn.join('<br>') + '</div>';
  h += '</div>';
  // save
  h +=
    '<div class="sec" id="lab-save"><div class="hd">save</div><div class="row btns"><button data-act="copy">copy json</button><button data-act="link">link</button><button data-act="export">export</button><button data-act="drop">place in the world</button></div>';
  // the saved creatures (v11.47): the profile's, by name (save.js PROFILE.creatures); a file out and in for keeping them off the browser
  const cr = Object.keys(PROFILE.creatures).sort();
  h += '<div class="hd2">saved creatures</div><div class="row btns"><button data-act="csave">save as ' + escH(s.id || 'new') + '</button><button data-act="cexport">export file</button><button data-act="cimport">import file</button></div>';
  h += cr.map(k => '<div class="row"><span class="v" data-act="cload" data-id="' + escH(k) + '" title="load">' + escH(k) + '</span><button data-act="cdel" data-id="' + escH(k) + '" title="delete">×</button></div>').join('');
  h += '<textarea data-act="paste" placeholder="paste a spec or export lines here"></textarea><div class="note" id="labmsg"></div></div>';
  return h;
}
function labRender() {
  const sc = labPanel.scrollTop || 0;
  labPanel.innerHTML = labPanelHTML();
  labPanel.scrollTop = sc;
  crtRender(); // the creator's overlay (v11.248; lab.player only)
}
function labReadout() {
  // the readout and the caption refresh without rebuilding the panel (a slider drag keeps its focus)
  const el = labPanel.querySelectorAll ? labPanel.querySelectorAll('.sec') : [];
  if (!el.length) return;
  const tmp = document.createElement('div');
  if (!tmp.querySelectorAll) return;
  tmp.innerHTML = labPanelHTML();
  const secs = tmp.querySelectorAll('.sec');
  if (secs[4] && el[4]) el[4].innerHTML = secs[4].innerHTML;
  const cv = lab.conceive && labPanel.querySelector ? labPanel.querySelector('#lab-cv') : null;
  if (cv) cv.outerHTML = conceiveHTML();
  const hd = el[2] && el[2].querySelector ? el[2].querySelector('.hd .v') : null;
  if (hd) hd.textContent = lab.d.cost + ' points';
}
// the nav follows the scroll
function labScroll() {
  if (!labPanel.querySelectorAll) return;
  const y = labPanel.scrollTop + 60;
  let cur = LAB_SECS[0];
  for (const k of LAB_SECS) {
    const el = document.getElementById('lab-' + k);
    if (el && el.offsetTop <= y) cur = k;
  }
  if (cur !== lab.sec) {
    lab.sec = cur;
    for (const a of labPanel.querySelectorAll('.nav a')) a.classList.toggle('on', a.dataset.go === cur);
  }
}
// set a value at a dotted path in the working spec
function labSet(path, val) {
  const ks = path.split('.');
  let o = lab.spec;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (o[k] === undefined) o[k] = isNaN(+ks[i + 1]) ? {} : [];
    o = o[k];
  }
  o[ks[ks.length - 1]] = val;
}
function labGet(path) {
  const ks = path.split('.');
  let o = lab.spec;
  for (const k of ks) {
    if (o === undefined) return undefined;
    o = o[k];
  }
  return o;
}
let labT = null;
function labRebuildSoon(rerender) {
  if (labT) return;
  labT = setTimeout(() => {
    labT = null;
    labBuild();
    if (rerender) labRender();
  }, 0);
}
function labMsg(m) {
  const el = document.getElementById('labmsg');
  if (el) el.textContent = m;
}
function labLoad(spec) {
  if (lab.conceive && spec && spec.clade !== lab.conceive.parent.clade) {
    labMsg('a child never changes clade');
    return;
  }
  CRT.sel = -1; // another body: no part picked
  lab.spec = labClone(spec);
  if (!lab.spec.core.beat) lab.spec.core.beat = [1.5, 0.9];
  lab.pend = true;
  lab.note = '';
  lab.open = {};
  lab.hi = -1;
  CRT.multi.length = 0; // the bundle is of the body that was (v11.265)
  LAB_SP.undo = [];
  LAB_SP.redo = [];
  LAB_SP.hov = -1;
  LAB_SP.part = -1;
  LAB_SP.drag = null;
  labBuild();
  labRender();
  if (lab.v)
    try {
      location.hash = labHash();
    } catch (e) {}
}
// The spec in the address bar, keeping the tier the person asked for (v11.31.4: `location.hash = specToHash(...)` ate a forced
// #low, so a reload or a shared link came back on high). scene.js reads the flags in any order, separated by &.
function labHash() {
  return '#' + (HASH_TIER ? HASH_TIER + '&' : '') + specToHash(lab.v).slice(1);
}
function labOnInput(e) {
  const t = e.target;
  if (!t) return;
  const path = t.dataset && t.dataset.path;
  if (t.dataset && t.dataset.coat) {
    // a colour by hand: the coat becomes inline
    let pal = lab.spec.coat;
    if (typeof pal === 'string' || !pal) pal = lab.spec.coat = labClone(PAL[pal] || PAL.softP);
    const hex = t.value;
    pal[t.dataset.coat] = [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
    labRebuildSoon(false);
    return;
  }
  if (t.dataset && t.dataset.act === 'spin') {
    lab.spin = t.checked;
    return;
  }
  if (t.dataset && t.dataset.act === 'spine') { // v11.246
    LAB_SP.on = t.checked;
    LAB_SP.hov = -1;
    labSpineDraw();
    return;
  }
  if (!path) return;
  let v;
  if (t.type === 'checkbox') v = t.checked;
  else if (t.type === 'range' || t.type === 'number') v = +t.value;
  else v = t.value;
  if (path === '_depth') {
    lab.coatDepth = v;
    return;
  }
  if (typeof v === 'number' && isNaN(v)) return; // a number field mid-edit ('-', '1e') is NaN: it would go into the spec, and a NaN in a build reaches the uniforms (v11.31.4; only stats.* was guarded)
  labSet(path, v);
  const b = t.parentNode && t.parentNode.querySelector ? t.parentNode.querySelector('b') : null;
  if (b && t.type === 'range') {
    const u = b.querySelector ? b.querySelector('i') : null;
    b.textContent = t.step === '1' ? v : (+v).toFixed(2);
    if (u) b.appendChild(u);
  }
  // a style or kind change reshapes the row set; a value change only rebuilds the creature
  const structural = path === 'core.kind' || /\.style$/.test(path) || t.tagName === 'SELECT' || /\.snap$/.test(path) || /\.where$/.test(path);
  if (path === 'core.kind') {
    const c = lab.spec.core;
    lab.spec.core = {kind: v, beat: c.beat};
    if (v === 'lathe') {
      lab.spec.core.prof = FIN_PROF.map(p => p.slice());
    }
    if (v === 'chain' || v === 'longback') lab.spec.core.beat = [2.2, 0.8];
    if (v === 'bell') lab.spec.core.beat = [1.6, 0];
    // v11.70: what the last core's parts leave behind — a part the new core is itself (a tail under a chain body: two tails) or that has no style standing on it goes; a style that cannot stand there (withdraw off the shelled body) becomes the first that can
    const cl=lab.spec.clade,n0=lab.spec.parts.length;lab.spec.parts=lab.spec.parts.filter(p=>!PARTS[p.kind]||stylesFor(p.kind,cl,v).length>0);
    for(const p of lab.spec.parts){if(!PARTS[p.kind])continue;const ok=stylesFor(p.kind,cl,v);if(ok.indexOf(p.style||PARTS[p.kind].styles[0])<0){for(const k in p)if(k!=='kind'&&k!=='mirror')delete p[k];p.style=ok[0];}}
    if(lab.spec.parts.length<n0){lab.open={};lab.hi=-1;lab.note=(n0-lab.spec.parts.length)+' part'+(n0-lab.spec.parts.length>1?'s':'')+' the '+v+' cannot carry: removed';}
  }
  if (path === 'core.shape' && v === 'lathe' && !lab.spec.core.prof) lab.spec.core.prof = SPECS.veil.core.prof.map(p => [p[0] * 0.3, p[1] * 0.3]); // a sac drawn as a lathe: start from the veil's profile at a third
  const ms = /^parts\.(\d+)\.(style|where)$/.exec(path);
  if (ms) {
    const p = lab.spec.parts[+ms[1]],
      keep = ms[2] === 'where' ? ['where', 'feed', 'fn', 'flen', 'snap'] : paramsFor(p.kind, v);
    for (const k in p) if (k !== 'kind' && k !== 'style' && k !== 'mirror' && keep.indexOf(k) < 0) delete p[k];
  }
  labRebuildSoon(structural);
}
function labOnChange(e) {
  const t = e.target;
  if (t.dataset && t.dataset.lock !== undefined) {
    const k = t.dataset.lock;
    if (!lab.spec.stats) lab.spec.stats = {};
    lab.spec.stats[k] = t.checked ? lab.d[k] : null;
    labRebuildSoon(true);
  }
}
function labOnClick(e) {
  let t = e.target;
  while (t && t !== labPanel && !(t.dataset && (t.dataset.act || t.dataset.go))) t = t.parentNode;
  if (!t || t === labPanel) return;
  const act = t.dataset.act;
  if (t.dataset.go) {
    const el = document.getElementById('lab-' + t.dataset.go);
    if (el && el.scrollIntoView) el.scrollIntoView({behavior: 'smooth', block: 'start'});
    return;
  }
  if (act === 'cv-lay' || act === 'cv-decline') {
    conceiveClose(act === 'cv-decline');
    return;
  }
  if (act === 'fold') {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') return;
    const i = +t.dataset.i;
    lab.open[i] = lab.open[i] === false;
    labRender();
  } else if (act === 'del') {
    const i = +t.dataset.i;
    lab.spec.parts.splice(i, 1);
    lab.hi = -1;
    CRT.multi.length = 0;
    const o = {};
    for (const k in lab.open) {
      const j = +k;
      if (j < i) o[j] = lab.open[k];
      else if (j > i) o[j - 1] = lab.open[k];
    }
    lab.open = o;
    labRebuildSoon(true);
  } else if (act === 'delpt') {
    const pr = labGet(t.dataset.path);
    if (pr.length > 3) pr.splice(+t.dataset.i, 1);
    labRebuildSoon(true);
  } else if (act === 'addpt') {
    const pr = labGet(t.dataset.path),
      a = pr[pr.length - 2],
      b = pr[pr.length - 1];
    pr.splice(pr.length - 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    labRebuildSoon(true);
  } else if (act === 'draw') {
    const depth = lab.coatDepth !== undefined ? lab.coatDepth : lab.spec.depth !== undefined ? lab.spec.depth : -30;
    lab.spec.coat = coatFor(lab.spec.clade, depth, lab.diet || 'hunter', mulberry(Math.floor(Math.random() * 1e6)));
    labRebuildSoon(true);
  } else if (act === 'copy') {
    const txt = specToJSON(lab.v);
    labClip(txt);
    labMsg('copied the spec (' + txt.length + ' chars)');
  } else if (act === 'link') {
    const h = labHash();
    location.hash = h;
    labClip(location.href.split('#')[0] + h);
    labMsg('the link is in the address bar and the clipboard');
  } else if (act === 'export') {
    const ta = labPanel.querySelector ? labPanel.querySelector('textarea') : null;
    const txt = specExport(lab.v);
    if (ta) ta.value = txt;
    labClip(txt);
    labMsg('the export lines are in the box and the clipboard');
  } else if (act === 'drop') labDrop();
  else if (act === 'csave') {
    const id = String(lab.v.id || 'new').trim().slice(0, 40) || 'new';
    PROFILE.creatures[id] = specToJSON(lab.v);
    profileSave();
    labRender();
    labMsg('saved ' + id);
  } else if (act === 'cload') {
    const j = PROFILE.creatures[t.dataset.id];
    if (!j) return;
    try {
      labLoad(specFromJSON(j));
      labMsg('loaded ' + t.dataset.id);
    } catch (err) {
      labMsg('not a spec: ' + err.message);
    }
  } else if (act === 'cdel') {
    delete PROFILE.creatures[t.dataset.id];
    profileSave();
    labRender();
  } else if (act === 'cexport') fileSave('creatures.tethys.json', JSON.stringify({kind: 'creatures', creatures: PROFILE.creatures}));
  else if (act === 'cimport')
    filePick(txt => {
      let n = 0;
      try {
        const o = JSON.parse(txt),
          cs = o && o.kind === 'creatures' && o.creatures && typeof o.creatures === 'object' ? o.creatures : null;
        if (!cs) throw new Error('not a creatures file');
        for (const k in cs) {
          if (typeof cs[k] !== 'string') continue;
          specFromJSON(cs[k]); // parses, or throws: nothing that is not a spec goes in
          PROFILE.creatures[String(k).slice(0, 40)] = cs[k];
          n++;
        }
        profileSave();
        labRender();
        labMsg('imported ' + n);
      } catch (err) {
        labMsg('not a creatures file: ' + err.message);
      }
    });
}
function labClip(txt) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt);
  } catch (e) {}
}
function labOnSelect(e) {
  const t = e.target;
  if (!t.dataset) return;
  if (t.dataset.act === 'load') {
    const v = t.value;
    if (!v) return;
    if (v.indexOf('new:') === 0) labLoad(SPEC_BLANK[v.slice(4)]);
    else labLoad(SPECS[v]);
  } else if (t.dataset.act === 'add') {
    const k = t.value;
    if (!k) return;
    const st = labStyles(k, lab.spec.clade, undefined, lab.spec.core.kind)[0];
    const p = {kind: k};
    if (st) p.style = st;
    lab.spec.parts.push(p);
    lab.open[lab.spec.parts.length - 1] = true;
    labRebuildSoon(true);
  } else if (t.dataset.act === 'coat') {
    if (t.value) lab.spec.coat = t.value;
    labRebuildSoon(true);
  } else if (t.dataset.act === 'diet') {
    lab.diet = t.value;
  }
}
function labOnPaste(e) {
  const t = e.target;
  if (!t.dataset || t.dataset.act !== 'paste') return;
  setTimeout(() => {
    const txt = t.value.trim();
    if (!txt) return;
    try {
      const m = /SPECS:\s*(\{[\s\S]*\})\s*$/.exec(txt);
      labLoad(specFromJSON(m ? m[1] : txt));
      labMsg('loaded');
      t.value = '';
    } catch (err) {
      labMsg('not a spec: ' + err.message);
    }
  }, 0);
}
function labOnOver(e) {
  let t = e.target;
  while (t && t !== labPanel && !(t.dataset && t.dataset.part !== undefined)) t = t.parentNode;
  labHi(t && t !== labPanel ? +t.dataset.part : -1);
}
// ---------- the body by hand (v11.246, CREATOR.md "Sixth round: the spine") ----------
// Spore's grammar (analysis_creators.md): the body's knots stand on it as beads on its spine, each with its section drawn round it; the cursor near
// one lights it. Drag moves it in the body's own middle plane (x 0 — or, seen end on, the plane facing the eye through it); the wheel over it
// fattens or thins it (shift: up only; alt: across only); a double-click on the body puts a knot in there, on a knot takes it out (Delete too);
// pulling the last plate of a trunk out grows plates. A part under the cursor lights up: drag slides it along the body (its z, and its y where the
// body does not place it), the wheel scales it. ctrl+z undoes a gesture. Every gesture is an edit of the spec (creatures_spec.js spineMove,
// spineSize, spineAdd, spineDel; a part's own numbers), so the panel, the link, the export and the conception's bill see the same body.
const LAB_SP = {
  on: true, // the spine drawn and in reach ('show the spine' in the core section)
  H: null, // the handles as drawn (spineOf(lab.v))
  ax: 'z',
  show: false, // v11.246.1 (the person: "only on hover, as in spore"): the knots are drawn while the cursor is on the body, a knot or a part, or a gesture is under way
  hov: -1, // the handle under the cursor
  part: -1, // the part under the cursor
  drag: null, // {kind: 'knot'|'part', i, off|p0, ...}
  g: null,
  undo: [],
  redo: [], // v11.248
  wheelT: 0,
  renderT: null,
  ball: new THREE.MeshBasicMaterial({color: 0xffd28a, transparent: true, opacity: 0.85, depthTest: false, fog: false}),
  piece: new THREE.MeshBasicMaterial({color: 0x8fd0ff, transparent: true, opacity: 0.8, depthTest: false, fog: false}),
  hot: new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 1, depthTest: false, fog: false}),
  line: new THREE.LineBasicMaterial({color: 0xffd28a, transparent: true, opacity: 0.5, depthTest: false, fog: false}),
  ring: new THREE.LineBasicMaterial({color: 0xffd28a, transparent: true, opacity: 0.22, depthTest: false, fog: false}),
  ringHot: new THREE.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false, fog: false})
};
// what a part's wheel scales: its main proportions (VARY_AUTO's, creatures_defs.js), those its style has
const LAB_SIZE = {fin: ['span', 'chord'], eyes: ['r'], mouth: ['R', 'r', 'len'], arms: ['len', 'w'], shell: ['R1', 'R0', 'L', 'r0', 'r1'], ridge: ['len', 'h', 'w'], skirt: ['len', 'h'], wings: ['span', 'chord'], chevrons: ['sz'], spines: ['h'],
  barbels: ['len'], plates: ['w'], fins: ['len', 'h'], tail: ['L', 'll', 'lh'], comb: ['len'], tailplate: ['w'], legs: ['len', 'll', 'wl'], keel: ['h'], valves: ['w', 'th'], flaps: ['len', 'w'], weapon: ['len', 'w'], head: ['sy'], limb: ['len', 'w']};
// where a handle is drawn in the body's frame: on its knot, a bell's on its ring's rim (its axis is upright: the rim is what the hand reads)
function labHandleAt(h) {return LAB_SP.ax === 'y' ? V3(0, h.y, h.w) : V3(0, h.y, h.z);}
function labSpineDraw() {
  if (LAB_SP.g && LAB_SP.g.parent) LAB_SP.g.parent.remove(LAB_SP.g);
  LAB_SP.g = null;
  const b = lab.b;
  let S = null;
  try {S = b ? spineOf(lab.v) : null;} catch (e) {S = null;}
  LAB_SP.H = S ? S.H : null;
  LAB_SP.ax = S ? spineAxis(S) : 'z';
  if (!S || !LAB_SP.on || !(LAB_SP.show || LAB_SP.drag)) return;
  const H = S.H, g = new THREE.Group(), ax = LAB_SP.ax;
  let lo = Infinity, hi = -Infinity;
  for (const h of H) {lo = Math.min(lo, h[ax]); hi = Math.max(hi, h[ax]);}
  const rb = clamp((hi - lo) * 0.035, 0.025, 0.8),
    C = H.filter(h => h.chain), sp = [], rg = [], rh = [], ring = (out, h) => {
      for (let k = 0; k < 20; k++) {
        const a0 = (k / 20) * TAU, a1 = ((k + 1) / 20) * TAU;
        if (ax === 'y') out.push(Math.cos(a0) * h.w, h.y, Math.sin(a0) * h.w, Math.cos(a1) * h.w, h.y, Math.sin(a1) * h.w);
        else out.push(Math.cos(a0) * h.w, h.y + Math.sin(a0) * h.h, h.z, Math.cos(a1) * h.w, h.y + Math.sin(a1) * h.h, h.z);
      }
    };
  for (let j = 1; j < C.length; j++) {const a = labHandleAt(C[j - 1]), c = labHandleAt(C[j]); sp.push(a.x, a.y, a.z, c.x, c.y, c.z);}
  H.forEach((h, i) => {
    const hot = i === LAB_SP.hov || (LAB_SP.drag && LAB_SP.drag.kind === 'knot' && LAB_SP.drag.i === i);
    if (h.size) ring(hot ? rh : rg, h);
    const m = new THREE.Mesh(G.sph(rb * (h.chain ? 1 : 0.85), 8, 6), hot ? LAB_SP.hot : h.chain ? LAB_SP.ball : LAB_SP.piece);
    m.position.copy(labHandleAt(h));
    m.renderOrder = 20;
    g.add(m);
  });
  const seg = (P, mat) => {
    if (!P.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const l = new THREE.LineSegments(geo, mat);
    l.renderOrder = 19;
    g.add(l);
  };
  seg(sp, LAB_SP.line);
  seg(rg, LAB_SP.ring);
  seg(rh, LAB_SP.ringHot);
  b.g.add(g);
  LAB_SP.g = g;
}
// the cursor's ray in the creature's frame (its metres at s 1: the group's scale undone)
function labRay(e) {
  const r = canvas.getBoundingClientRect(),
    nx = ((e.clientX - r.left) / r.width) * 2 - 1,
    ny = -(((e.clientY - r.top) / r.height) * 2 - 1),
    o = camera.position.clone(),
    p = V3(nx, ny, 0.5).unproject(camera);
  lab.b.g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(lab.b.g.matrixWorld).invert(),
    oL = o.clone().applyMatrix4(inv),
    pL = p.applyMatrix4(inv);
  return {o: oL, d: pL.sub(oL).normalize()};
}
// where the ray meets the body's middle plane (x 0); seen end on (the ray along that plane), the plane through q facing the eye
function labPlaneHit(e, q) {
  const R = labRay(e), o = R.o, d = R.d;
  if (Math.abs(d.x) > 0.25) return o.clone().addScaledVector(d, -o.x / d.x);
  const n = d.clone().negate(), dn = d.dot(n);
  return o.clone().addScaledVector(d, q.clone().sub(o).dot(n) / dn);
}
// the handle within 14 px of the cursor, nearest first
function labPick(e) {
  if (!LAB_SP.on || !LAB_SP.H || !lab.b) return -1; // drawn or not: the cursor near a knot is what shows it
  const r = canvas.getBoundingClientRect();
  lab.b.g.updateMatrixWorld(true);
  let best = -1, bd = 14 * 14;
  LAB_SP.H.forEach((h, i) => {
    const v = labHandleAt(h).applyMatrix4(lab.b.g.matrixWorld).project(camera);
    if (v.z > 1) return;
    const sx = ((v.x + 1) / 2) * r.width + r.left, sy = ((1 - v.y) / 2) * r.height + r.top, d2 = (sx - e.clientX) * (sx - e.clientX) + (sy - e.clientY) * (sy - e.clientY);
    if (d2 < bd) {bd = d2; best = i;}
  });
  return best;
}
// the part under the cursor (the split build's meshes: compile's opt.split), or -1
let LAB_RC = null; // made at the first use: the headless stub has no raycaster
function labPickPart(e) {
  if (!lab.b || !lab.b.built) return -1;
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const r = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1)}, camera);
  let best = -1, bd = Infinity;
  lab.b.built.forEach((p, i) => {
    if (!p || !p.meshes) return;
    for (const m of p.meshes) for (const h of LAB_RC.intersectObject(m, true)) if (h.distance < bd) {bd = h.distance; best = i;}
  });
  if (best >= 0) {
    const bh = LAB_RC.intersectObject(lab.b.body, false)[0]; // the body in front of the part hides it
    if (bh && bh.distance < bd - 1e-3) return -1;
  }
  return best;
}
function labUndoPush() {
  LAB_SP.redo.length = 0;
  LAB_SP.undo.push(JSON.stringify(lab.spec));
  if (LAB_SP.undo.length > 60) LAB_SP.undo.shift();
}
function labUndo() {
  const j = LAB_SP.undo.pop();
  if (!j) return;
  LAB_SP.redo.push(JSON.stringify(lab.spec));
  lab.spec = JSON.parse(j);
  labBuild();
  labRender();
}
function labRedo() { // v11.248: the creator's redo
  const j = LAB_SP.redo.pop();
  if (!j) return;
  LAB_SP.undo.push(JSON.stringify(lab.spec));
  lab.spec = JSON.parse(j);
  labBuild();
  labRender();
}
// the panel once a gesture rests (its sliders and readout follow the body)
function labRenderSoon() {
  if (LAB_SP.renderT) clearTimeout(LAB_SP.renderT);
  LAB_SP.renderT = setTimeout(() => {LAB_SP.renderT = null; labRender();}, 250);
}
// the cursor on the body itself (its core's mesh)
function labOnBody(e) {
  if (!lab.b || !lab.b.body) return false;
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const r = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1)}, camera);
  return LAB_RC.intersectObject(lab.b.body, false).length > 0;
}
function labHover(e) {
  const lh = labLimbPick(e); // an appendage's handle first (v11.256)
  if (lh !== LAB_LH.hov) {LAB_LH.hov = lh; labLimbFrame();}
  if (lh >= 0) {
    if (LAB_SP.hov >= 0 || LAB_SP.part >= 0 || LAB_SP.show) {LAB_SP.hov = -1; LAB_SP.part = -1; LAB_SP.show = false; labSpineDraw();}
    canvas.style.cursor = 'grab';
    return;
  }
  const i = labPick(e);
  let p = -1;
  if (i < 0) p = labPickPart(e);
  const show = i >= 0 || p >= 0 || labOnBody(e);
  if (i !== LAB_SP.hov || show !== LAB_SP.show) {LAB_SP.hov = i; LAB_SP.show = show; labSpineDraw();}
  const ai = p >= 0 && lab.v.parts[p] && labArmsOwn(lab.v.parts[p]) ? labArmAt(e, p) : -1, ah = ai >= 0 ? {i: p, ci: ai} : null; // a ring's arm under the hand lights alone (v11.267.1)
  if (p !== LAB_SP.part || (ah ? !LAB_AHI.hov || LAB_AHI.hov.ci !== ai || LAB_AHI.hov.i !== p : LAB_AHI.hov)) {LAB_SP.part = p; LAB_AHI.hov = ah; labHi(ah ? -1 : p); labArmLight(false);}
  canvas.style.cursor = i >= 0 || p >= 0 ? 'grab' : '';
}
// ---------- the appendage under the hand (v11.256) ----------
// The person, 30 Nov 2026: "It was quite hard getting them to drop on and place correctly, it felt like I was placing them strangely on an orb." An
// appendage's root was taken onto an ellipse round the body's axis and the hand moved only its y and z: it slid round a cylinder, not over the skin
// under the cursor. Now the root is the mesh's own point under the hand, and the aim turns with the surface's normal as it slides.
// the skin under a ray: the body's mesh hit, its point and outward normal in the body's frame (lab.b.g's, at s 1), or null
function labSkinRay(rc) {
  lab.b.g.updateMatrixWorld(true); // a body built this moment has not been drawn: its matrices first
  const h = rc.intersectObject(lab.b.body, false)[0];
  if (!h) return null;
  const inv = new THREE.Matrix4().copy(lab.b.g.matrixWorld).invert(), p = h.point.clone().applyMatrix4(inv);
  let n = null;
  if (h.face) {
    n = h.face.normal.clone().transformDirection(lab.b.body.matrixWorld).transformDirection(inv);
    if (n.dot(rc.ray.direction.clone().transformDirection(inv)) > 0) n.negate(); // the face seen from the ray's side is the outside
  }
  return {p: p, n: n};
}
function labSkinHit(e) {
  if (!lab.b || !lab.b.body) return null;
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const r = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1)}, camera);
  return labSkinRay(LAB_RC);
}
// the skin's normal at a point on it: a ray from outside, along the line to the body's axis (from ahead, past the nose)
function labSkinAt(q) {
  if (!lab.b || !lab.b.body) return null;
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const F = lab.b.F, cy = F.cy || 0, ux = q.x, uy = q.y - cy, l = Math.hypot(ux, uy), D = 2 * Math.max(F.Rmax || 0.5, 0.5), g = lab.b.g;
  const d = l > 1e-4 && q.z < (F.nose || 0) ? V3(-ux / l, -uy / l, 0) : V3(0, 0, -1), o = q.clone().addScaledVector(d, -D);
  g.updateMatrixWorld(true);
  LAB_RC.set(o.applyMatrix4(g.matrixWorld), d.transformDirection(g.matrixWorld));
  const s = labSkinRay(LAB_RC);
  return s && s.n ? s.n : null;
}
// an appendage's aim off a surface normal: out along it, leaned forward (along the skin toward the nose) by fw; yaw and pitch in degrees
function labAimFrom(n, fw) {
  const a = clamp(fw, -1, 1) * HPI, f = V3(0, 0, 1).addScaledVector(n, -n.z);
  if (f.lengthSq() < 1e-8) f.set(0, 1, 0).addScaledVector(n, -n.y);
  f.normalize();
  const d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(f, Math.sin(a)).normalize();
  return {yaw: +(Math.atan2(d.x, d.z) / DEG).toFixed(2), pitch: +(Math.asin(clamp(d.y, -1, 1)) / DEG).toFixed(2)};
}
function labAimVec(yaw, pitch) {const y = yaw * DEG, p = pitch * DEG; return V3(Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y));}
function labAimSet(sp, d) {sp.yaw = +(Math.atan2(d.x, d.z) / DEG).toFixed(5); sp.pitch = +(Math.asin(clamp(d.y, -1, 1)) / DEG).toFixed(5);} // five places: a ring split into its pieces keeps every point to a micrometre
// a drag of an appendage: its root where the hand meets the skin, its aim turned as the skin's normal turned from where it was taken up
// a fin let go within a whisker of the midline is on it (v11.263): one fin, upright there — not a pair of two a few millimetres apart
function labFinMid(sk) {const R = (lab.b && lab.b.F && lab.b.F.Rmax) || 0.5; if (Math.abs(sk.p.x) < 0.06 * R) {sk.p.x = 0; if (sk.n) sk.n.x = 0;}}
function labLimbSlide(D, e) {
  const sk = labSkinHit(e);
  if (!sk) return false;
  const p = lab.spec.parts[D.i];
  if (p.kind === 'fin') labFinMid(sk);
  p.x = +sk.p.x.toFixed(4);
  p.y = +sk.p.y.toFixed(4);
  p.z = +sk.p.z.toFixed(4);
  if (D.n0 && D.a0 && sk.n) labAimSet(p, D.a0.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(D.n0, sk.n.clone().normalize())));
  return true;
}
// ---------- the appendage's handles (v11.256; the person: "Handles on the part") ----------
// On the appendage picked (CRT.sel): a ball at each segment's middle, as wide as the segment — the wheel over it makes that segment thicker or
// thinner (ws), a drag curves the appendage (curl); and a ball at the tip — a drag aims it and sets its length (yaw, pitch, len), the wheel its
// length. Drawn over everything, in the body's frame, following the first chain's pose (the mirror and a ring's copies follow it).
const LAB_LH = {g: null, n: -1, i: -1, hov: -1, drag: null, ball: new THREE.MeshBasicMaterial({color: 0x9fe0c8, transparent: true, opacity: 0.5, depthTest: false, fog: false}), tip: new THREE.MeshBasicMaterial({color: 0xffd28a, transparent: true, opacity: 0.7, depthTest: false, fog: false}), hot: new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 1, depthTest: false, fog: false})};
function labLimbSel() { // the appendage picked, and its first chain as the lab built it: {i, p (as built), c} or null; an arm of a ring (v11.261): its chain, its numbers, arm
  const i = lab.player ? CRT.sel : -1, pv = i >= 0 && lab.v && lab.v.parts[i], r = pv && pv.kind === 'limb' && lab.b && lab.b.built && lab.b.built[i];
  if (pv && pv.kind === 'arms' && CRT.arm >= 0) return labArmSel(i, pv);
  if (pv && pv.kind === 'fin') return labFinSel(i, pv);
  return r && r.limb && r.limb[0] ? {i: i, p: pv, c: r.limb[0]} : null;
}
function labLimbWs(pv) {const n = Math.max(1, Math.round(pv.segs)), ws = []; for (let k = 0; k < n; k++) ws.push(+(Array.isArray(pv.ws) && isFinite(pv.ws[k]) ? pv.ws[k] : pv.w * Math.pow(pv.taper, k)).toFixed(4)); return ws;}
// the balls each frame: made again when the appendage or its count changes, else moved to the chain's points
function labLimbFrame() {
  const L = labLimbSel();
  if (!L) {if (LAB_LH.g) {if (LAB_LH.g.parent) LAB_LH.g.parent.remove(LAB_LH.g); LAB_LH.g = null; LAB_LH.hov = -1;} return;}
  const c = L.c, n = c.n, ws = labLimbWs(L.p), R = c.restL;
  if (!LAB_LH.g || LAB_LH.n !== n || LAB_LH.i !== L.i || LAB_LH.g.parent !== lab.b.g) {
    if (LAB_LH.g && LAB_LH.g.parent) LAB_LH.g.parent.remove(LAB_LH.g);
    const g = new THREE.Group();
    for (let k = 0; k <= n; k++) {const m = new THREE.Mesh(G.sph(1, 10, 8), k === n ? LAB_LH.tip : LAB_LH.ball); m.renderOrder = 21; g.add(m);}
    lab.b.g.add(g);
    LAB_LH.g = g; LAB_LH.n = n; LAB_LH.i = L.i;
  }
  const len = Math.max(1e-3, L.p.len);
  for (let k = 0; k <= n; k++) {
    const m = LAB_LH.g.children[k];
    if (k < n) {m.position.set((R[k * 3] + R[k * 3 + 3]) / 2, (R[k * 3 + 1] + R[k * 3 + 4]) / 2, (R[k * 3 + 2] + R[k * 3 + 5]) / 2); m.scale.setScalar(clamp(ws[k] * 0.4, len * 0.025, len * 0.09));} // as wide as the segment, but never hiding it
    else {m.position.set(R[n * 3], R[n * 3 + 1], R[n * 3 + 2]); m.scale.setScalar(clamp(len * 0.05, 0.012, 0.3));}
    m.material = k === LAB_LH.hov || (LAB_LH.drag && LAB_LH.drag.k === k) ? LAB_LH.hot : k === n ? LAB_LH.tip : LAB_LH.ball;
  }
}
// the ball within reach of the cursor (its drawn size, or 10 px), nearest first, or −1
function labLimbPick(e) {
  if (!LAB_LH.g || !lab.b) return -1;
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3(), v2 = new THREE.Vector3();
  LAB_LH.g.updateMatrixWorld(true);
  let best = -1, bd = Infinity;
  LAB_LH.g.children.forEach((m, k) => {
    v.setFromMatrixPosition(m.matrixWorld);
    v2.copy(v).add(camera.up.clone().multiplyScalar(m.scale.x * lab.b.g.scale.x)).project(camera);
    v.project(camera);
    if (v.z > 1) return;
    const sx = ((v.x + 1) / 2) * r.width + r.left, sy = ((1 - v.y) / 2) * r.height + r.top, rad = Math.max(10, Math.abs(v2.y - v.y) * r.height / 2 + 4), d = Math.hypot(sx - e.clientX, sy - e.clientY);
    if (d < rad && d < bd) {bd = d; best = k;}
  });
  return best;
}
// a point the hand holds at q's depth: the plane through q facing the eye, in the body's frame
function labEyeHit(e, q) {
  const R = labRay(e), n = R.d.clone().negate(), dn = R.d.dot(n);
  return R.o.clone().addScaledVector(R.d, q.clone().sub(R.o).dot(n) / dn);
}
function labLimbDown(e) {
  const L = labLimbSel(), k = LAB_LH.hov;
  if (!L || k < 0) return false;
  const R = L.c.restL, n = L.c.n, root = V3(R[0], R[1], R[2]), tip = V3(R[n * 3], R[n * 3 + 1], R[n * 3 + 2]);
  const p = lab.spec.parts[L.i];
  labUndoPush();
  if (L.fin) {const pv = lab.v.parts[L.i]; for (const key of ['x', 'y', 'z', 'yaw', 'pitch', 'span', 'chord', 'sweep']) if (typeof pv[key] === 'number') p[key] = +pv[key].toFixed(4);} // a fin's numbers as built, written down
  else if (!L.arm) for (const key of ['x', 'y', 'z', 'yaw', 'pitch', 'len', 'curl', 'segs']) if (typeof L.p[key] === 'number') p[key] = +L.p[key].toFixed(4); // the numbers as built, written down: an edit starts from what is seen
  const mid = k < n ? V3((R[k * 3] + R[k * 3 + 3]) / 2, (R[k * 3 + 1] + R[k * 3 + 4]) / 2, (R[k * 3 + 2] + R[k * 3 + 5]) / 2) : tip;
  const chord = tip.clone().sub(root), cl = chord.length() || 1e-6, cu = chord.clone().divideScalar(cl);
  let b = mid.clone().sub(root).addScaledVector(cu, -mid.clone().sub(root).dot(cu)); // the bend's way: the segment's middle off the chord
  if (b.lengthSq() < 1e-10) b.set(-L.c.up[0], -L.c.up[1], -L.c.up[2]).addScaledVector(cu, -(-L.c.up[0] * cu.x - L.c.up[1] * cu.y - L.c.up[2] * cu.z)); // straight: the side its back faces away from
  if (L.fin) b = V3(L.fin.c[0], L.fin.c[1], L.fin.c[2]); // a fin's middle is pulled back along its chord: its sweep
  if (L.arm) {b = L.c.kind === 1 ? V3(0, -1, 0) : V3(-mid.x, -mid.y, 0); b.addScaledVector(cu, -b.dot(cu)); if (b.lengthSq() < 1e-10) b.set(-L.c.up[0], -L.c.up[1], -L.c.up[2]);} // an arm bends toward the ring's axis (or the floor), whichever way it bends now
  b.normalize();
  const h = labEyeHit(e, mid);
  LAB_LH.drag = {k: k, n: n, root: root, chord: chord, cl: cl, a0: L.arm ? null : labAimVec(L.p.yaw, L.p.pitch), len0: L.p.len, curl0: L.p.curl, sweep0: L.fin ? lab.v.parts[L.i].sweep : 0, fin: !!L.fin, b: b, s0: h.clone().sub(root).dot(b), q: mid, moved: 0, arm: L.arm ? {i: L.i, ci: L.arm.ci, e0: JSON.parse(JSON.stringify(L.arm.e)), tip: tip, c: L.c} : null};
  canvas.style.cursor = 'grabbing';
  return true;
}
function labLimbMove(e) {
  const D = LAB_LH.drag, p = lab.spec.parts[LAB_LH.i];
  if (!D || !p) return;
  D.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  if (D.moved < 3) return;
  const h = labEyeHit(e, D.q);
  if (D.arm) {labArmMove(D, h); labRebuildSoon(false); return;}
  if (D.k === D.n) { // the tip: the chord turned onto the hand, the length grown as it grew
    const c2 = h.clone().sub(D.root), l2 = c2.length();
    if (l2 < 1e-4) return;
    labAimSet(p, D.a0.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(D.chord.clone().divideScalar(D.cl), c2.divideScalar(l2))));
    if (D.fin) p.span = +clamp(D.len0 * (l2 / D.cl), 0.01, 6).toFixed(4); // a fin: its span
    else p.len = +clamp(D.len0 * (l2 / D.cl), 0.02, 12).toFixed(4);
  } else if (D.fin) { // a fin's middle: swept back or forward by as far as the hand drew it along the chord, over the span
    const sag = h.clone().sub(D.root).dot(D.b) - D.s0;
    p.sweep = +clamp(D.sweep0 + (Math.atan2(2 * sag, Math.max(1e-3, D.len0)) / DEG), -75, 75).toFixed(2);
  } else { // a segment: the curve, as far as the hand pulled it off the chord (an arc's sagitta is its length × its angle / 8)
    const sag = h.clone().sub(D.root).dot(D.b) - D.s0;
    p.curl = +clamp(D.curl0 + (8 * sag) / Math.max(1e-3, D.len0), -3, 3).toFixed(3);
  }
  labRebuildSoon(false);
}
function labLimbUp() {
  const D = LAB_LH.drag;
  LAB_LH.drag = null;
  if (!D) return;
  if (D.moved < 3) LAB_SP.undo.pop();
  else labRenderSoon();
  canvas.style.cursor = LAB_LH.hov >= 0 ? 'grab' : '';
}
// the wheel over a ball: a segment thicker or thinner, the tip longer or shorter
function labLimbWheel(k, f) {
  const L = labLimbSel(), p = L && lab.spec.parts[L.i];
  if (!p) return false;
  if (L.arm) {
    const pv = lab.v.parts[L.i];
    labArmWrite(L, e => {if (k >= L.c.n) e.len = +clamp((e.len || 1) * f, 0.02 / pv.len, 12 / pv.len).toFixed(4); else {const ws = L.p.ws.slice(); ws[k] = +clamp(ws[k] * f, 0.002, 1).toFixed(4); e.ws = ws;}});
    return true;
  }
  if (L.fin) {const pv = lab.v.parts[L.i]; if (k >= L.c.n) p.span = +clamp(pv.span * f, 0.01, 6).toFixed(4); else p.chord = +clamp(pv.chord * f, 0.01, 6).toFixed(4); return true;} // a fin: the tip its span, the middle its chord
  if (k >= L.c.n) {p.len = +clamp(L.p.len * f, 0.02, 12).toFixed(4); return true;}
  const ws = labLimbWs(L.p);
  ws[k] = +clamp(ws[k] * f, 0.002, 1).toFixed(4);
  p.ws = ws;
  return true;
}
// the icon strip's acts (creator.js): the segments, the twist, the curve, the copies
function labLimbAct(a) {
  const L = labLimbSel(), p = L && lab.spec.parts[L.i];
  if (!p) return;
  if (L.arm) {labArmAct(a, L); return;}
  labUndoPush();
  if (L.fin) { // a fin's strip (v11.263): its twist, its mirror, its beat, its tip broader or narrower
    const pv = lab.v.parts[L.i];
    if (a === 'twl' || a === 'twr') p.twist = +(((((pv.twist || 0) + (a === 'twr' ? 15 : -15) + 180) % 360) + 360) % 360 - 180).toFixed(1);
    else if (a === 'mir') p.mirror = !pv.mirror;
    else if (a === 'beat') {if (pv.beat > 1e-4) {p.beatWas = pv.beat; p.beat = 0;} else p.beat = isFinite(p.beatWas) && p.beatWas > 1e-4 ? p.beatWas : 0.3;}
    else if (a === 'tipm' || a === 'tipp') p.tip = +clamp(pv.tip + (a === 'tipp' ? 0.15 : -0.15), 0.05, 1.5).toFixed(2);
    else {LAB_SP.undo.pop(); return;}
    labBuild();
    labRender();
    return;
  }
  const pv = L.p, n = Math.max(1, Math.round(pv.segs)), ws = labLimbWs(pv);
  if (a === 'segp' || a === 'segm') {
    const m = clamp(n + (a === 'segp' ? 1 : -1), 1, 12);
    if (m === n) {LAB_SP.undo.pop(); return;}
    while (ws.length < m) ws.push(+(ws[ws.length - 1] * (pv.taper || 0.8)).toFixed(4));
    ws.length = m;
    p.segs = m;
    p.ws = ws;
  } else if (a === 'twl' || a === 'twr') p.twist = +(((((pv.twist || 0) + (a === 'twr' ? 15 : -15) + 180) % 360) + 360) % 360 - 180).toFixed(1);
  else if (a === 'curve') {if (Math.abs(pv.curl) > 1e-3) {p.curlWas = pv.curl; p.curl = 0;} else p.curl = isFinite(pv.curlWas) && Math.abs(pv.curlWas) > 1e-3 ? pv.curlWas : LIMB_STYLE[pv.style].curl || 0.6;}
  else if (a === 'mir') {p.mirror = !pv.mirror; if (p.mirror) p.ring = 0;}
  else if (a === 'split') { // the copies made pieces of their own (v11.257; the person: "individual pieces"), each where its copy was: a ring's turned about its axis, a pair's mirrored
    const ring = pv.ring >= 2 ? Math.round(pv.ring) : 0, two = !ring && pv.mirror && Math.abs(pv.x) > 1e-3;
    if (!ring && !two) {LAB_SP.undo.pop(); return;}
    const keep = {}, cy = ring ? pv.ringY : 0;
    for (const k of Object.keys(PARTS.limb.params)) if (pv[k] !== undefined && pv[k] !== null) keep[k] = Array.isArray(pv[k]) ? pv[k].slice() : pv[k];
    const out = [];
    for (let j = 0; j < (ring || 2); j++) {
      const q = Object.assign({kind: 'limb', style: pv.style}, JSON.parse(JSON.stringify(keep)), {ring: 0, mirror: false});
      if (ring) {
        const th = (j * TAU) / ring, c = Math.cos(th), sn = Math.sin(th), y = pv.y - cy, d = labAimVec(pv.yaw, pv.pitch);
        q.x = +(pv.x * c - y * sn).toFixed(6); q.y = +(cy + pv.x * sn + y * c).toFixed(6);
        labAimSet(q, V3(d.x * c - d.y * sn, d.x * sn + d.y * c, d.z));
        q.bloom = true; q.ringY = cy;
      } else if (j === 1) {q.x = -pv.x; q.yaw = -pv.yaw; q.twist = -(pv.twist || 0);}
      out.push(q);
    }
    // v11.260 (the person, 30 Nov 2026: "separate appendages is the right call, but still inverted on each side"): a ring that is its own mirror —
    // every copy off the midline has one across it, the same but for the side — splits into mirrored pairs, the left one of each kept (the one on the
    // midline alone); a ring that is not (turned off its mirror, or twisted) into single pieces, as before
    if (ring) {
      const m = (a, b) => Math.abs(a.x + b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4 && Math.abs(a.yaw + b.yaw) < 1e-3 && Math.abs(a.pitch - b.pitch) < 1e-3 && Math.abs((a.twist || 0) + (b.twist || 0)) < 1e-3;
      if (out.every(q => Math.abs(q.x) < 1e-4 || out.some(r => r !== q && m(q, r)))) {
        const pr = out.filter(q => q.x < -1e-4 || (Math.abs(q.x) < 1e-4 && !(q.mirror = false)));
        for (const q of pr) if (q.x < -1e-4) q.mirror = true;
        out.length = 0;
        out.push(...pr);
      }
    }
    lab.spec.parts.splice(L.i, 1, ...out);
    CRT.multi.length = 0;
    CRT.sel = L.i;
  }
  else if (a === 'ringp') p.ring = pv.ring >= 2 ? Math.min(16, pv.ring + 1) : 3;
  else if (a === 'ringm') p.ring = pv.ring > 3 ? pv.ring - 1 : 0;
  labBuild();
  labRender();
}
// ---------- the arms as pieces (v11.261; CREATOR.md Seventeenth round) ----------
// The person, 30 Nov 2026: the ringmouths' mouth parts as "individual pieces", a pair "inverted on each side". The ring stays one ring — its pose, its
// grab and hold, autotomy and the regrowth read it whole — and each arm is an entry in its `each` (creatures_spec.js armsPlan): a click on an arm picks
// it (CRT.arm, its chain in the ring's order), and the appendage's handles and strip work on that entry, its twin following mirrored. A ring with no
// `each` has its plan written out at its first edit, a twin found anywhere at −phi.
function labArmsOwn(pv) {const R = pv && pv.kind === 'arms' && PARTS.arms.reg[pv.style]; return !!(R && R.params && R.params.indexOf('each') >= 0);}
function labAng(a) {return a - TAU * Math.round(a / TAU);}
function labArmsEach(pv) {
  if (Array.isArray(pv.each) && pv.each.length) return JSON.parse(JSON.stringify(pv.each));
  const n = Math.max(1, Math.round(pv.n)), pl = PLANS[pv.plan], ph = pv.phase !== 0.5 ? (pv.phase * TAU) / n : Math.PI / n, arms = [], out = [], used = [];
  for (let i = 0; i < n; i++) {const e = Object.assign({}, (pl && pl[i]) || {}); if (e.phi === undefined) e.phi = +labAng((i / n) * TAU + ph).toFixed(6); arms.push(e);}
  const same = (a, b) => Object.keys(a).concat(Object.keys(b)).every(k => k === 'phi' || JSON.stringify(a[k]) === JSON.stringify(b[k]));
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    used[i] = true;
    const e = arms[i];
    if (Math.abs(Math.sin(e.phi)) > 1e-3) for (let j = i + 1; j < n; j++) if (!used[j] && Math.abs(labAng(arms[j].phi + e.phi)) < 1e-6 && same(e, arms[j])) {used[j] = true; e.mirror = true; break;}
    out.push(e);
  }
  return out;
}
function labArmsMap(each) {const m = []; each.forEach((e, j) => {m.push({j: j, s: 1}); if (e.mirror && Math.abs(Math.sin(e.phi || 0)) > 1e-3) m.push({j: j, s: -1});}); return m;} // chain → entry: armsPlan's order
function labArmSel(i, pv) {
  const r = lab.b && lab.b.built && lab.b.built[i], c = r && r.rig && r.rig.chains[CRT.arm];
  if (!c || !labArmsOwn(pv)) return null;
  const each = labArmsEach(pv), m = labArmsMap(each)[CRT.arm];
  if (!m) return null;
  const e = each[m.j], n = c.n, ws = [];
  let ww = pv.w * (e.w || 1);
  for (let k = 0; k < n; k++) {ws.push(+(Array.isArray(e.ws) && isFinite(e.ws[k]) ? e.ws[k] : ww).toFixed(4)); ww *= pv.taper;}
  return {i: i, p: {len: pv.len * (e.len || 1), segs: n, ws: ws, w: pv.w * (e.w || 1), taper: pv.taper, curl: e.curl || 0, mirror: !!e.mirror}, c: c, arm: {ci: CRT.arm, j: m.j, s: m.s, e: e, each: each}};
}
// a fin picked (v11.263): its handles as an appendage's — a ball at its middle (wheel: its chord; drag: its sweep) and one at its tip's middle (drag:
// its aim and span; wheel: its span) — on a chain of one link from its root to its tip, as built (the first of a pair)
function labFinSel(i, pv) {
  const Fr = finFrame(pv.yaw * DEG, pv.pitch * DEG, pv.twist * DEG), tw = Math.tan(clamp(pv.sweep, -75, 75) * DEG) * pv.span, R = new Float32Array(6);
  R[0] = pv.x; R[1] = pv.y; R[2] = pv.z;
  for (let k = 0; k < 3; k++) R[3 + k] = R[k] + Fr.s[k] * pv.span + Fr.c[k] * tw;
  return {i: i, p: {len: pv.span, segs: 1, ws: [pv.chord * 0.5], w: pv.chord * 0.5, taper: 1, curl: 0, yaw: pv.yaw, pitch: pv.pitch, mirror: !!pv.mirror, beat: pv.beat, twist: pv.twist}, c: {n: 1, restL: R, up: [-Fr.n[0], -Fr.n[1], -Fr.n[2]]}, fin: Fr};
}
// an edit of the picked arm's entry (f(entry, side, each)): written to the spec with its count, the arm picked again where its entry now is
function labArmWrite(L, f) {
  const p = lab.spec.parts[L.i], each = JSON.parse(JSON.stringify(L.arm.each)), e = each[L.arm.j];
  const keep = f(e, L.arm.s, each);
  p.each = each;
  p.n = labArmsMap(each).length;
  const j = keep !== undefined ? keep : each.indexOf(e);
  CRT.arm = j >= 0 ? Math.max(0, labArmsMap(each).findIndex(m => m.j === j && m.s === (j === L.arm.j ? L.arm.s : 1))) : -1;
}
// the arm under the hand: the chain nearest the point the ray met the ring, −1 none
function labArmAt(e, i) {
  const r = lab.b && lab.b.built && lab.b.built[i];
  if (!r || !r.rig || !r.meshes) return -1;
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const cr = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - cr.left) / cr.width) * 2 - 1, y: -(((e.clientY - cr.top) / cr.height) * 2 - 1)}, camera);
  let h = null;
  for (const m of r.meshes) for (const q of LAB_RC.intersectObject(m, true)) if (!h || q.distance < h.distance) h = q;
  if (!h) return -1;
  lab.b.g.updateMatrixWorld(true);
  const p = lab.b.g.worldToLocal(h.point.clone()), a = V3(), b = V3();
  let best = -1, bd = Infinity;
  r.rig.chains.forEach((c, ci) => {
    const R = c.restL;
    for (let k = 0; k < c.n; k++) {
      a.set(R[k * 3], R[k * 3 + 1], R[k * 3 + 2]);
      b.set(R[k * 3 + 3], R[k * 3 + 4], R[k * 3 + 5]);
      const ab = b.clone().sub(a), t = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()), 0, 1), d = a.clone().addScaledVector(ab, t).distanceTo(p);
      if (d < bd) {bd = d; best = ci;}
    }
  });
  return best;
}
// the hand on an arm's handle: the tip turns it round the ring (phi), swings it out or in (sp) and sets its length; a segment bends it (curl)
function labArmMove(D, h) {
  const A = D.arm, c = A.c, pv = lab.v.parts[A.i], flat = c.kind === 1;
  const ang = q => (flat ? Math.atan2(q.x, q.z) : Math.atan2(-q.x, q.y)), spr = q => (flat ? Math.atan2(q.y - c.y0, Math.hypot(q.x, q.z)) : Math.atan2(Math.hypot(q.x, q.y), q.z - c.z));
  const L = {i: A.i, arm: null};
  const sel = labArmSel(A.i, pv);
  if (!sel) return;
  L.arm = sel.arm;
  labArmWrite(L, (e, s) => {
    const e0 = A.e0;
    if (D.k === D.n) {
      const l2 = h.distanceTo(D.root);
      if (l2 < 1e-4) return;
      e.phi = +labAng((e0.phi || 0) + s * labAng(ang(h) - ang(A.tip))).toFixed(4);
      e.sp = +clamp((e0.sp || 0) + (flat ? spr(h) - spr(A.tip) : spr(h) - spr(A.tip)), -1.2, 1.5).toFixed(4);
      e.len = +clamp((e0.len || 1) * (l2 / D.cl), 0.02 / pv.len, 12 / pv.len).toFixed(4);
    } else {
      const sag = h.clone().sub(D.root).dot(D.b) - D.s0;
      e.curl = +clamp((e0.curl || 0) + (8 * sag) / Math.max(1e-3, D.len0), -3, 3).toFixed(3);
    }
  });
}
// ---------- an arm moved round its mouth, and bundles (v11.265; CREATOR.md Twenty-first round) ----------
// The person, 1 Dec 2026: "I would prefer being able to manipulate all the limbs of a mouth 'set,' those are just a convenience as opposed to a
// bundle you must move together. Perhaps shift allows you to click and bundle items and move them together" — and, asked where an arm goes, "Around
// its mouth". An arm of a ring taken up by itself slides round the rim (its entry's phi; its twin mirrored), so it still feeds the mouth. A shift-click
// puts an appendage, a fin or an arm into the bundle (CRT.multi) or takes it out; dragging any member moves them all by the same turn about the body's
// axis and, for the pieces on the skin, the same step along it — each set down on the skin where it lands, its aim turned with it.
// the hand's angle round a ring's axis, on the plane of the arm's root (the ring's plane): atan2(−x, y) about the body's axis (a flat ring: atan2(x, z))
function labArmAng(e, i, ci) {
  const r = lab.b && lab.b.built && lab.b.built[i], c = r && r.rig && r.rig.chains[ci];
  if (!c) return 0;
  const R = labRay(e), flat = c.kind === 1, n = flat ? V3(0, 1, 0) : V3(0, 0, 1), q = V3(c.restL[0], c.restL[1], c.restL[2]), dn = R.d.dot(n);
  const h = Math.abs(dn) > 1e-3 ? R.o.clone().addScaledVector(R.d, q.clone().sub(R.o).dot(n) / dn) : labEyeHit(e, q);
  return flat ? Math.atan2(h.x, h.z) : Math.atan2(-h.x, h.y);
}
function labArmDrag(D, e) {
  const pv = lab.v.parts[D.i];
  if (!pv || !labArmsOwn(pv)) return false;
  CRT.arm = D.arm;
  const L = labArmSel(D.i, pv);
  if (!L) return false;
  if (!D.e0) D.e0 = {phi: L.arm.e.phi || 0, s: L.arm.s, j: L.arm.j};
  const dt = labAng(labArmAng(e, D.i, D.arm) - D.ang0);
  labArmWrite(L, (q, s) => {q.phi = +labAng(D.e0.phi + D.e0.s * dt).toFixed(4);});
  D.arm = CRT.arm;
  labBundleSet(D, dt, 0);
  return true;
}
// the bundle as it was when the drag began, if the piece taken up is in it: each member's part as it stood
function labBundleTake(i, ci) {
  if (!crtMultiOk().length || !CRT.multi.some(m => m.i === i && m.arm === ci)) return null;
  return CRT.multi.map(m => {
    const pv = lab.v.parts[m.i], e = m.arm >= 0 && pv ? labArmsEach(pv) : null, mm = e ? labArmsMap(e)[m.arm] : null;
    return {i: m.i, arm: m.arm, p: JSON.parse(JSON.stringify(lab.spec.parts[m.i])), e: e, j: mm ? mm.j : -1, s: mm ? mm.s : 1};
  });
}
// an appendage or fin dragged: the turn about the body's axis and the step along it its root has made, given to the rest of the bundle
function labBundleMove(D) {
  if (!D.bz) return;
  const me = D.bz.find(m => m.i === D.i && m.arm < 0), p = lab.spec.parts[D.i];
  if (!me) return;
  const cy = (lab.b && lab.b.F && lab.b.F.cy) || 0, a = q => Math.atan2(-q.x, q.y - cy);
  labBundleSet(D, labAng(a(p) - a(me.p)), p.z - me.p.z);
}
// every other member of the bundle turned by dt about the body's axis and moved dz along it from where it stood: an arm round its ring, a piece on
// the skin set down where it lands, its aim turned with it
function labBundleSet(D, dt, dz) {
  if (!D.bz) return;
  const cy = (lab.b && lab.b.F && lab.b.F.cy) || 0, c = Math.cos(dt), sn = Math.sin(dt), each = {}, dj = D.arm >= 0 && D.e0 ? D.e0.j : -1;
  for (const m of D.bz) {
    if (m.i === D.i && (D.arm < 0 ? m.arm < 0 : m.j === dj)) continue; // the piece in the hand
    const p = lab.spec.parts[m.i], pv = lab.v.parts[m.i];
    if (!p || !pv) continue;
    if (m.arm >= 0) { // an arm: its entry round its ring from where it stood, the ring's other entries as they are now
      if (!each[m.i]) each[m.i] = Array.isArray(p.each) && p.each.length ? JSON.parse(JSON.stringify(p.each)) : labArmsEach(pv);
      const q = each[m.i][m.j], q0 = m.e && m.e[m.j];
      if (q && q0) q.phi = +labAng((q0.phi || 0) + m.s * dt).toFixed(4);
      continue;
    }
    if (typeof m.p.x !== 'number') continue;
    const x = m.p.x * c - (m.p.y - cy) * sn, y = cy + (m.p.y - cy) * c + m.p.x * sn, z = m.p.z + dz, sk = labSkinPolar(Math.atan2(-x, y - cy), z);
    p.x = +(sk ? sk.p.x : x).toFixed(4);
    p.y = +(sk ? sk.p.y : y).toFixed(4);
    p.z = +(sk ? sk.p.z : z).toFixed(4);
    if (typeof m.p.yaw === 'number') {const v = labAimVec(m.p.yaw, m.p.pitch || 0); labAimSet(p, V3(v.x * c - v.y * sn, v.y * c + v.x * sn, v.z));}
  }
  for (const i in each) {lab.spec.parts[+i].each = each[i]; lab.spec.parts[+i].n = labArmsMap(each[i]).length;}
}
// the skin at an angle round the body's axis (atan2(−x, y − cy)) and a place along it: a ray from outside toward the axis, or null
function labSkinPolar(th, z) {
  if (!lab.b || !lab.b.body || !THREE.Raycaster) return null; // headless (the stub has none): where the turn put it
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const F = lab.b.F, cy = F.cy || 0, D = 3 * Math.max(F.Rmax || 0.5, 0.5), g = lab.b.g, d = V3(Math.sin(th), -Math.cos(th), 0), o = V3(0, cy, z).addScaledVector(d, -D);
  g.updateMatrixWorld(true);
  LAB_RC.set(o.applyMatrix4(g.matrixWorld), d.transformDirection(g.matrixWorld));
  return labSkinRay(LAB_RC);
}
// the strip on an arm: its segments, its bend, its twin, another beside it, off the ring
function labArmAct(a, L) {
  const pv = lab.v.parts[L.i], n = L.c.n, total = labArmsMap(L.arm.each).length;
  let ok = true;
  labUndoPush();
  labArmWrite(L, (e, s, each) => {
    const j = each.indexOf(e), twin = e.mirror && Math.abs(Math.sin(e.phi || 0)) > 1e-3;
    if (a === 'segp' || a === 'segm') {
      const m = clamp(n + (a === 'segp' ? 1 : -1), 1, 12), ws = L.p.ws.slice(), segsAll = labArmsMap(each).reduce((t, q) => t + (q.j === j ? m : Math.max(1, Math.round(each[q.j].segs || pv.segs))), 0);
      if (m === n || segsAll > 160) {ok = false; return;} // a rig's segments: at most 160 (physics.js rigSkin)
      while (ws.length < m) ws.push(+(ws[ws.length - 1] * (pv.taper || 0.8)).toFixed(4));
      ws.length = m;
      e.segs = m;
      e.ws = ws;
    } else if (a === 'curve') {
      if (Math.abs(e.curl || 0) > 1e-3) {e.curlWas = e.curl; e.curl = 0;} else e.curl = isFinite(e.curlWas) && Math.abs(e.curlWas) > 1e-3 ? e.curlWas : 0.6;
    } else if (a === 'mir') {
      if (twin) {e.mirror = false; each.splice(j + 1, 0, Object.assign({}, JSON.parse(JSON.stringify(e)), {phi: -(e.phi || 0)})); return s < 0 ? j + 1 : j;} // the pair made two arms of their own; the one picked stays picked
      const k = each.findIndex((q, x) => x !== j && Math.abs(labAng((q.phi || 0) + (e.phi || 0))) < 1e-3);
      if (Math.abs(Math.sin(e.phi || 0)) <= 1e-3) {ok = false; return;} // on the midline: its own mirror
      if (k >= 0) each.splice(k, 1);
      e.mirror = true;
      return each.indexOf(e);
    } else if (a === 'dup') {
      if (total + (twin ? 2 : 1) > 32) {ok = false; return;}
      const q = JSON.parse(JSON.stringify(e)), side = (e.phi || 0) < 0 ? -1 : 1;
      q.phi = +clamp(labAng((e.phi || 0) + side * 0.35), -Math.PI + 0.05, Math.PI - 0.05).toFixed(4); // beside it, toward the ring's bottom
      each.splice(j + 1, 0, q);
      return j + 1;
    } else if (a === 'del') {
      if (total - (twin ? 2 : 1) < 2) {ok = false; return;} // a ring keeps two arms
      each.splice(j, 1);
      return -1;
    }
  });
  if (!ok) {lab.spec = JSON.parse(LAB_SP.undo.pop() || JSON.stringify(lab.spec)); CRT.arm = L.arm.ci; return;} // nothing done: the spec as it was
  labBuild();
  labRender();
}
// the hand well clear of the body (v11.252): outside the body's box on the screen by LAB_FAR's px, or by its share of the box's larger side if more
const LAB_FAR = {px: 90, k: 0.35};
function labFar(e) {
  const b = lab.b && lab.b.body;
  if (!b || !b.geometry) return true;
  const g = b.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox, r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  b.updateMatrixWorld(true);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(b.matrixWorld).project(camera);
    const sx = ((v.x + 1) / 2) * r.width + r.left, sy = ((1 - v.y) / 2) * r.height + r.top;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  const m = Math.max(LAB_FAR.px, LAB_FAR.k * Math.max(x1 - x0, y1 - y0));
  return e.clientX < x0 - m || e.clientX > x1 + m || e.clientY < y0 - m || e.clientY > y1 + m;
}
// a part's numbers as the build read them (lab.v: defaults filled), written into the working spec
// where a part sits, in its own numbers (v11.254): fore–aft its z, or else every number of it that is a place along the body (a coiled shell's cz, a
// cone's z0, a row's z0 and z1: moved together); up its y, or else cy or y0. Only z and y were moved before, so a shell, a row of plates or a
// crawling crown stood still under the hand (the person, 29 Nov 2026: "it feels stuck when trying to drag it anywhere")
function labPlaceKeys(pv) {
  const ks = paramsFor(pv.kind, pv.style), q = PARTS[pv.kind].params;
  return {z: ks.indexOf('z') >= 0 ? ['z'] : ks.filter(k => q[k] && q[k].k === 'z'), y: pv.snap && labHidden(pv, 'y') ? [] : ['y', 'cy', 'y0'].filter(k => ks.indexOf(k) >= 0).slice(0, 1)};
}
function labPartAt(i) {const pv = lab.v.parts[i], at = {}; if (!pv) return at; const K = labPlaceKeys(pv); for (const k of K.z.concat(K.y)) if (typeof pv[k] === 'number') at[k] = pv[k]; return at;} // its place as the build read it (lab.v: defaults filled)
function labPartMove(i, dy, dz) {
  const d = LAB_SP.drag, p = lab.spec.parts[i], K = labPlaceKeys(lab.v.parts[i]);
  for (const k of K.z) if (typeof d.at[k] === 'number') p[k] = +(d.at[k] + dz).toFixed(4);
  for (const k of K.y) if (typeof d.at[k] === 'number') p[k] = +(d.at[k] + dy).toFixed(4);
}
function labPartSize(i, k) {
  const pv = lab.v.parts[i], ks = paramsFor(pv.kind, pv.style);
  let n = 0;
  for (const key of LAB_SIZE[pv.kind] || []) if (ks.indexOf(key) >= 0 && typeof pv[key] === 'number') {lab.spec.parts[i][key] = pv[key] * k; n++;}
  return n > 0;
}
// ---------- the world ----------
// p: the creature as a temporary species in DEFS (lab) with its derived stats, spawned near the peak — or, in play, ahead of the player.
function labDrop() {
  const s = lab.v;
  if (!s) return;
  const st = statsOf(s, !lab.player), // the locks: the dev lab's only (v11.71)
    b = s.behaviour || {},
    role = b.role === 'player' ? 'hunter' : b.role || 'wander';
  const spec = labClone(s),
    inPlay = mode === 'play' || lab.from === 'play';
  DEFS.lab = {
    build: () => compile(spec),
    size: s.size,
    speed: st.speed,
    top: st.speed, // v11.93.1: the committed lunge (creatures_ai.js, v11.92) runs at top × sprint — with neither on this row the placed creature's velocity went NaN in its first chase and the low tier's smoke test failed one run in three (a NaN cell)
    sprint: st.burst || 1,
    accel: st.accel,
    hp: 100, // a mortal (v11.55: hp is the forage/immortal flag only)
    role: role,
    turn: st.turn,
    turnYaw: st.turnYaw, // v11.264: its yaw and pitch rates (creatures_ai.js seekTurn)
    turnPitch: st.turnPitch,
    cruiseF: 0.45,
    home: 20 + s.size * 10,
    prey: ['darter', 'flicker'],
    detect: 10 + s.size * 5,
    reach: st.reach,
    dmg: Math.round(st.mass * 3) + 2,
    biteCD: 1.2,
    cool: 3,
    legs: st.legs,
    jetter: st.jet,
    floor: !!b.floor
  };
  const p = inPlay
    ? V3(0, 0, 1)
        .applyQuaternion(player.g.quaternion)
        .multiplyScalar(6 + s.size * 2)
        .add(player.pos)
    : LAB_STAGE.open ? V3(lab.o.x + 2, lab.o.y, lab.o.z - 6) : V3(STAGE.x + 2, floor0 + 4 + s.size * 0.5, STAGE.z - 6); // beside the stage (v11.252: the cells stream round it)
  p.y = Math.max(p.y, groundAt(p.x, p.z) + s.size * 0.4);
  const ch = chunkAt(p.x, p.z);
  if (!ch) {
    labMsg('no cell there yet');
    return;
  }
  const c = spawn(ch, 'lab', p, mulberry(lab.placed++));
  c.home.copy(p);
  labMsg(inPlay ? 'placed ahead of you' : LAB_STAGE.open ? 'placed beside the stage' : 'placed at the peak: pick a clade to meet it');
}
// ---------- enter, leave, frame ----------
function labEnter(spec, asPlayer) {
  if (mode !== 'menu' && mode !== 'zoo' && mode !== 'play') return;
  if (mode === 'zoo') zooLeave();
  lab.from = mode;
  mode = 'lab';
  lab.player = !!asPlayer; // the creator (menu.js): gated to what has been seen
  labEl.classList.toggle('player', lab.player); // v11.248: the creator's overlay (creator.js) in place of the panel
  if (document.body && document.body.classList) document.body.classList.toggle('creator', lab.player); // and the game's title out of its way
  grantCreator(); // the lab used once is the creator used (v11.47): the menu shows the word from here
  labEl.classList.add('on');
  lab.pend = true;
  if (lab.from === 'play') {
    try {
      if (document.exitPointerLock) document.exitPointerLock();
    } catch (e) {}
    const size = (spec || lab.spec || SPECS.arrow).size || 2;
    lab.o.copy(
      V3(0, 0, 1)
        .applyQuaternion(player.g.quaternion)
        .multiplyScalar(5 + size * 2.5)
        .add(player.pos)
    );
    lab.yaw = player.yaw + Math.PI * 0.75;
  } else {
    menuPage('none');
    if (LAB_STAGE.open) {player.pos.set(LAB_STAGE.x, LAB_STAGE.y, LAB_STAGE.z); eyeSnap = true; hazeSnap = true;} // the eye and the haze at the noon light at once
    else player.pos.set(STAGE.x, dispY, STAGE.z); // the cells stream round player.pos: the stage (player.js STAGE; the peak to v11.279), where the creature is shown (v11.47.2: the menu's camera may be anywhere)
  }
  hintEl.textContent = isTouch
    ? 'drag to turn'
    : 'drag a knot or a part, wheel on it to size it, double-click the body for a knot · drag the water to turn · space, s, r, p, l as ever';
  hintEl.style.opacity = lab.player ? 0 : 1; // the creator says nothing it can show (v11.248)
  labLoad(spec || lab.spec || SPECS.arrow);
}
function labLeave() {
  if (mode !== 'lab') return;
  mode = lab.from === 'play' ? 'play' : 'menu';
  labEl.classList.remove('on');
  hintEl.style.opacity = 0;
  if (lab.b) {
    scene.remove(lab.b.g);
    lab.b.g.traverse(o => {
      if (o.geometry) o.geometry.dispose();
    });
    lab.b = null;
  }
  lab.player = false;
  labEl.classList.remove('player');
  if (document.body && document.body.classList) document.body.classList.remove('creator');
  CRT.pick = false;
  lab.conceive = null;
  if (player.away) playerAway(false); // the parent back in the world (v11.72.1)
  if (mode === 'menu') {
    menuPage('main');
    layoutMenu();
  } else {
    hintEl.textContent = 'click to look again; l for the lab';
    hintEl.style.opacity = 1;
    setTimeout(() => {
      hintEl.style.opacity = 0;
    }, 4000);
  }
}
function updateLab(dt) {
  if (mode !== 'lab' || !lab.b) return;
  const b = lab.b;
  if (lab.act >= 0) {
    lab.act += dt;
    if (lab.act > 2.2) lab.act = -1;
  }
  const a = lab.act,
    st = {};
  if (a >= 0) {
    st.tell = a < 0.6 ? smooth(0, 0.6, a) : a < 1.4 ? 1 : 1 - smooth(1.4, 2.1, a);
    st.strike = a < 0.75 ? 0 : a < 0.9 ? smooth(0.75, 0.9, a) : a < 1.4 ? 1 : 1 - smooth(1.4, 2.1, a);
    st.jet = st.strike > 0.5;
    st.pulse = st.strike * 0.6;
    st.withdrawn = st.strike > 0.5;
  }
  // v11.255 (the person, 29 Nov 2026: "Yes, still while editing"): in the creator the body holds its rest pose — no breath, the arms at rest — and
  // moves only while it swims (the swim icon) or acts (the action); once that stops it is built again at rest, its clocks new (a clock keeps
  // its phase: the pose it stopped in is not the rest one). The arms swung and the flesh breathed under the hand, and the face could not be judged
  const still = lab.player && !lab.cruise && a < 0;
  if (still && !lab.still) {lab.still = true; lab.at = 0; labBuild(); return;}
  if (!still) lab.still = false;
  const spd = still ? 0 : (lab.cruise ? 1.2 : 0.3) + 2.5 * (st.strike || 0);
  if (!still && (!(LAB_SP.hov >= 0 || LAB_SP.part >= 0 || LAB_SP.drag) || lab.act >= 0)) lab.at += dt; // v11.246: the body holds still under the hand (a wagging tail would slip from under the cursor); its clock is the lab's
  b.anim(lab.at, spd, st);
  b.g.updateMatrix();
  worldShapes(b.owner);
  stepRigs(b.owner, null, dt);
  labLimbFrame(); // the picked appendage's handles follow its pose, its icons beside it (v11.256)
  crtLimbPlace();
  if (lab.spin && !lab.drag) lab.yaw += 0.18 * dt;
  const cp = Math.cos(lab.pitch),
    sp = Math.sin(lab.pitch),
    o = lab.o,
    cy = o.y + (lab.floor ? lab.radius * 0.25 : 0);
  let x = o.x + Math.sin(lab.yaw) * cp * lab.dist,
    y = cy + sp * lab.dist,
    z = o.z + Math.cos(lab.yaw) * cp * lab.dist;
  y = clamp(y, groundAt(x, z) + 1.2, TIDE - 1.0);
  camera.position.set(x, y, z);
  camera.lookAt(o.x, cy, o.z);
}
labPanel.addEventListener('input', labOnInput);
labPanel.addEventListener('change', e => {
  labOnChange(e);
  labOnSelect(e);
});
labPanel.addEventListener('click', labOnClick);
labPanel.addEventListener('paste', labOnPaste);
labPanel.addEventListener('mouseover', labOnOver);
labPanel.addEventListener('mouseleave', () => labHi(-1));
labPanel.addEventListener('focusin', labOnOver);
labPanel.addEventListener('scroll', labScroll, {passive: true});
labPanel.addEventListener('keydown', e => {
  e.stopPropagation();
});
labPanel.addEventListener('keyup', e => {
  e.stopPropagation();
});
labPanel.addEventListener(
  'wheel',
  e => {
    e.stopPropagation();
  },
  {passive: true}
);
addEventListener('keydown', e => {
  if (mode === 'menu' && e.code === 'KeyL') {
    labEnter();
    return;
  }
  if (mode === 'zoo' && e.code === 'KeyL') {
    const r = ROSTER[zoo.i];
    if (SPECS[r.id]) labEnter(SPECS[r.id]);
    return;
  }
  if (mode === 'play' && e.code === 'KeyL' && !player.dead) {
    labEnter();
    return;
  }
  if (mode === 'play' && e.code === 'KeyP' && lab.v && !lab.conceive) {
    labDrop();
    return;
  }
  if (mode !== 'lab') return;
  if ((e.code === 'KeyL' || e.code === 'Escape') && lab.conceive) conceiveClose(false); // closing the window is the laying (line.js, v11.72): refused over the budget
  else if (e.code === 'KeyL' || e.code === 'Escape') labLeave();
  else if (e.code === 'Space') {
    e.preventDefault();
    if (lab.b) lab.act = 0;
  } else if (e.code === 'KeyS') lab.cruise = !lab.cruise;
  else if (e.code === 'KeyR') {
    lab.spin = !lab.spin;
    const c = labPanel.querySelector ? labPanel.querySelector('[data-act=spin]') : null;
    if (c) c.checked = lab.spin;
  } else if (e.code === 'KeyP' && !lab.conceive) labDrop();
  else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { // v11.246
    e.preventDefault();
    labUndo();
  } else if ((e.code === 'Delete' || e.code === 'Backspace') && LAB_SP.hov >= 0) {
    e.preventDefault();
    labUndoPush();
    if (spineDel(lab.spec, LAB_SP.hov)) {LAB_SP.hov = -1; labBuild(); labRender();}
    else LAB_SP.undo.pop();
  } else if ((e.code === 'Delete' || e.code === 'Backspace') && lab.player && CRT.sel >= 0 && CRT.arm >= 0 && labLimbSel()) { // the arm picked taken off its ring (v11.261), its twin with it
    e.preventDefault();
    labLimbAct('del');
  } else if ((e.code === 'Delete' || e.code === 'Backspace') && lab.player && CRT.sel >= 0 && lab.v.parts[CRT.sel] && !labIsReq(lab.v.parts[CRT.sel], GRAMMAR[lab.v.clade], CORES[lab.v.core.kind])) { // the part picked taken out (v11.254), as dragging it off does
    e.preventDefault();
    labUndoPush();
    lab.spec.parts.splice(CRT.sel, 1);
    CRT.multi.length = 0;
    CRT.sel = -1;
    LAB_SP.part = -1;
    labBuild();
    labRender();
  }
});
// a double-click on the body puts a knot in where it was clicked; on a knot, takes it out (v11.246)
canvas.addEventListener('dblclick', e => {
  if (mode !== 'lab' || !lab.b || !LAB_SP.H || !LAB_SP.on) return;
  const i = labPick(e);
  labUndoPush();
  if (i >= 0) {
    if (spineDel(lab.spec, i)) {LAB_SP.hov = -1; labBuild(); labRender();}
    else LAB_SP.undo.pop();
    return;
  }
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const r = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1)}, camera);
  const hit = LAB_RC.intersectObject(lab.b.body, false)[0];
  const p = hit ? labPlaneHit(e, lab.b.g.worldToLocal(hit.point.clone())) : null;
  if (p && spineAdd(lab.spec, LAB_SP.ax === 'y' ? p.y : p.z)) {labBuild(); labRender();}
  else LAB_SP.undo.pop();
});
canvas.addEventListener('mousedown', e => {
  if (mode !== 'lab' || e.button !== 0) return;
  if (LAB_LH.hov >= 0 && labLimbDown(e)) return; // an appendage's handle taken up (v11.256)
  if (CRT.sel >= 0 && !(LAB_SP.part >= 0) && LAB_SP.hov >= 0) crtSelect(-1); // a knot taken up lets go of the part picked (v11.254); a click on the water lets go on its release, and a drag there (turning the view) keeps it (v11.265, the person: "When you rotate however, it immediately loses and you have to re-click. It should be more sticky")
  if (lab.b && LAB_SP.hov >= 0 && LAB_SP.H && LAB_SP.H[LAB_SP.hov]) { // a knot taken up (v11.246)
    const h = LAB_SP.H[LAB_SP.hov], q = labHandleAt(h);
    if (h.move) {labUndoPush(); LAB_SP.drag = {kind: 'knot', i: LAB_SP.hov, off: q.clone().sub(labPlaneHit(e, q)), gone: false, moved: 0, p0: null, at: null, n0: null, a0: null};}
    else LAB_SP.drag = {kind: 'none', i: LAB_SP.hov, off: null, gone: false, moved: 0, p0: null, at: null, n0: null, a0: null};
    canvas.style.cursor = 'grabbing';
    return;
  }
  if (lab.b && LAB_SP.part >= 0 && lab.v.parts[LAB_SP.part]) { // a part taken up
    const i = LAB_SP.part, pv = lab.v.parts[i], K = labPlaceKeys(pv), at = labPartAt(i), q = V3(0, K.y.length && isFinite(at[K.y[0]]) ? at[K.y[0]] : 0, K.z.length && isFinite(at[K.z[0]]) ? at[K.z[0]] : 0);
    labUndoPush();
    const lim = pv.kind === 'limb' || pv.kind === 'fin', n0 = lim ? labSkinAt(V3(pv.x, pv.y, pv.z)) : null; // an appendage slides over the skin (v11.256): the normal it was taken up at, and its aim
    const ci = labArmsOwn(pv) ? labArmAt(e, i) : -1; // an arm of a ring: it, not the ring (v11.265)
    LAB_SP.drag = {kind: 'part', i: i, off: null, gone: false, moved: 0, p0: labPlaneHit(e, q), at: at, n0: n0, a0: lim ? labAimVec(pv.yaw, pv.pitch) : null, arm: ci, ang0: ci >= 0 ? labArmAng(e, i, ci) : 0, e0: null, bz: labBundleTake(i, ci)};
    canvas.style.cursor = 'grabbing';
    return;
  }
  lab.drag = {moved: 0};
});
addEventListener('mousemove', e => {
  if (mode !== 'lab') return;
  if (LAB_LH.drag) {labLimbMove(e); return;}
  const D = LAB_SP.drag;
  if (D) {
    D.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
    if (!lab.b || D.moved < 3) return;
    if (D.kind === 'knot') {
      const h = LAB_SP.H && LAB_SP.H[D.i];
      if (!h) return;
      const p = labPlaneHit(e, labHandleAt(h)).add(D.off);
      if (spineMove(lab.spec, D.i, p.y, LAB_SP.ax === 'y' ? h.z : p.z)) labRebuildSoon(false);
    } else if (D.kind === 'part') {
      // v11.252 (the person: "make it so you have to drag it far enough away that it deletes, but otherwise snaps back"): pulled well clear of the
      // body (labFar) the part is gone from sight, and goes if let go there; anywhere nearer it follows the hand and stays on the body (the seat)
      if (D.arm >= 0) {if (labArmDrag(D, e)) labRebuildSoon(false); return;} // an arm round its mouth (v11.265), its bundle with it
      const far = D.moved > 12 && labFar(e) && !labIsReq(lab.v.parts[D.i], GRAMMAR[lab.v.clade], CORES[lab.v.core.kind]); // a part the clade must have never goes
      D.gone = far;
      {const r = lab.b.built[D.i]; if (r && r.meshes) for (const m of r.meshes) m.visible = !far;} // every move: a rebuild still on its way would show it again
      canvas.style.cursor = D.gone ? 'no-drop' : 'grabbing';
      if (!D.gone) {
        if (lab.v.parts[D.i] && (lab.v.parts[D.i].kind === 'limb' || lab.v.parts[D.i].kind === 'fin')) {if (labLimbSlide(D, e)) {labBundleMove(D); labRebuildSoon(false);}} // over the skin under the hand (v11.256); off the body it stays where it last was; its bundle with it (v11.265)
        else {
          const p = labPlaneHit(e, D.p0);
          labPartMove(D.i, p.y - D.p0.y, p.z - D.p0.z);
          labRebuildSoon(false);
        }
      }
    }
    return;
  }
  if (!lab.drag) {
    if (e.target === canvas && lab.b) labHover(e);
    else if (LAB_SP.hov >= 0 || LAB_SP.part >= 0 || LAB_SP.show || LAB_AHI.hov) {LAB_SP.hov = -1; LAB_SP.part = -1; LAB_SP.show = false; if (LAB_AHI.hov) {LAB_AHI.hov = null; labArmLight(false);} labSpineDraw(); canvas.style.cursor = '';} // off the water (the panel): nothing under the hand
    return;
  }
  const dx = e.movementX || 0,
    dy = e.movementY || 0;
  lab.drag.moved += Math.abs(dx) + Math.abs(dy);
  lab.yaw -= dx * 0.006;
  lab.pitch = clamp(lab.pitch + dy * 0.004, -0.3, 1.2);
  if (lab.drag.moved > 4) lab.spin = false;
});
addEventListener('mouseup', e => {
  if (mode !== 'lab') return;
  if (LAB_LH.drag) {labLimbUp(); return;}
  if (LAB_SP.drag) { // a gesture ends: nothing moved, nothing to undo; else the panel follows
    const D = LAB_SP.drag;
    LAB_SP.drag = null;
    if (D.kind === 'part' && D.gone) { // let go well clear of the body: the part is taken out (v11.248; v11.252 the distance, labFar)
      lab.spec.parts.splice(D.i, 1);
      CRT.multi.length = 0;
      CRT.sel = -1;
      LAB_SP.part = -1;
      lab.hi = -1;
      lab.open = {};
      canvas.style.cursor = '';
      labBuild();
      labRender();
      return;
    }
    if (D.kind !== 'none' && D.moved < 3) {LAB_SP.undo.pop(); if (D.kind === 'part' && lab.player) {const a = lab.v.parts[D.i] && labArmsOwn(lab.v.parts[D.i]) ? labArmAt(e, D.i) : -1; if (e.shiftKey) crtBundle(D.i, a); else crtSelect(D.i, a);}} // shift: into the bundle or out of it (v11.265) // an arm ring: the arm under the click (v11.261) // a click on a part, not a drag: picked, its tab open (v11.254; v11.253 its configs beside the column)
    else if (D.kind !== 'none') {labRenderSoon(); if (D.kind === 'part' && lab.player && lab.v.parts[D.i]) {if (!D.bz) CRT.multi.length = 0; CRT.sel = D.i; CRT.arm = D.arm >= 0 ? CRT.arm : -1; CRT.tab = lab.v.parts[D.i].kind;}} // a part dragged is the part picked (an arm dragged, that arm); dragged out of its bundle, the bundle let go
    canvas.style.cursor = LAB_SP.hov >= 0 || LAB_SP.part >= 0 ? 'grab' : '';
    labSpineDraw();
    return;
  }
  if (!lab.drag) return;
  if (lab.drag.moved < 4 && lab.b) {lab.act = 0; if (CRT.sel >= 0 && !e.shiftKey) crtSelect(-1);} // a click on the water, not a turn of the view: the part picked let go
  else {
    const c = labPanel.querySelector ? labPanel.querySelector('[data-act=spin]') : null;
    if (c) c.checked = lab.spin;
  }
  lab.drag = null;
});
addEventListener(
  'wheel',
  e => {
    if (mode !== 'lab') return;
    if (lab.b && e.target === canvas && LAB_LH.hov >= 0) { // v11.256: the wheel on an appendage's segment thickens it, on its tip lengthens it
      const dv = e.deltaY || e.deltaX, now = performance.now();
      if (!dv) return;
      if (now - LAB_SP.wheelT > 500) labUndoPush();
      LAB_SP.wheelT = now;
      if (labLimbWheel(LAB_LH.hov, dv < 0 ? 1.06 : 1 / 1.06)) labRebuildSoon(false);
      labRenderSoon();
      return;
    }
    if (lab.b && e.target === canvas && (LAB_SP.hov >= 0 || LAB_SP.part >= 0)) { // v11.246: the wheel on a knot fattens it, on a part sizes it
      const dv = e.deltaY || e.deltaX, k = dv < 0 ? 1.06 : 1 / 1.06, now = performance.now();
      if (!dv) return;
      if (now - LAB_SP.wheelT > 500) labUndoPush(); // a run of the wheel is one gesture
      LAB_SP.wheelT = now;
      if (LAB_SP.hov >= 0) {if (spineSize(lab.spec, LAB_SP.hov, e.shiftKey ? 1 : k, e.altKey ? 1 : k)) labRebuildSoon(false);}
      else if (labPartSize(LAB_SP.part, k)) labRebuildSoon(false);
      labRenderSoon();
      return;
    }
    lab.dist = clamp(lab.dist * (e.deltaY > 0 ? 1.1 : 0.9), Math.max(2, lab.radius * 0.6), Math.max(12, lab.radius * 6));
  },
  {passive: true}
);
if (HASH_FLAGS.some(f => f === 'lab' || f.indexOf('lab=') === 0)) {
  let sp = null;
  try {
    sp = specFromHash(location.hash);
  } catch (e) {}
  labEnter(sp || undefined);
}
