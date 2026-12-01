// creator.js — the creator as the player sees it (v11.248): the lab with its words taken away. The person, 27 Nov 2026: "we should be able to
// remove 95% of the text on the left side of the screen and have a perfectly functional creature creator … a tasteful, minimalist thing my dad
// can use to make a creature." Spore's editor is the model (analysis_creators.md): parts as pictures in a column, dragged onto the body and off it
// again (v11.254: in tabs by kind, the variants under them); the body shaped on itself (lab.js, "the body by hand"); a row of colours; a few icons. The dev lab (#lab, l) keeps its panel; this
// overlay is lab.player's — the menu's creator and the conception's window. Words only where a picture cannot say it: the name, and a tooltip.
// The style and the stage are the person's next (images to come).
const crtEl = document.getElementById('crt');
const CRT = {
  icons: new Map(), // key → data URL: a part or a body drawn as a flat-shaded silhouette (crtIcon)
  queue: [], // icons still to draw, a few a frame
  key: '', // what the overlay was drawn for (clade, core, coat): drawn again when it moves (the panel's pictures are cached)
  ghost: null, // a variant on its way from the panel: {kind, j (its place in crtConfigs), el, moved (px)}
  dragged: false, // the last press on a variant was a drag, not a click
  tab: '', // the panel's open tab: a part kind (v11.254)
  sel: -1, // the part picked on the body (a click on it), −1 none
  arm: -1, // on an arm ring picked: the arm clicked, its chain in the ring's order (v11.261), −1 the whole ring
  paint: null, // the painter open (v11.267): {slot (its first key), pig (a pigment, or 'free'), t, r (along the pigment's ramp, its richness), h, l (the free colour's hue and light)}, or null
  padDown: false, // a hand on the painter's pad
  multi: [], // the bundle (v11.265): shift-clicked appendages, fins and arms {i, arm, kind}, moved together by a drag of any of them
  scroll: {}, // each tab's variants as scrolled
  pick: false // the species' pictures open
};
// ---------- the pictures: a body or one part drawn flat on a 2D canvas, in the game's own facets ----------
// Every mesh's triangles projected orthographically from the lab's side (the body's nose to the right, seen a little from above and in front),
// painted far to near, each facet its vertex colour lit by one light: the low-poly look without a second WebGL context or the scene's shaders.
const CRT_VIEW = {yaw: 1.15, pitch: 0.32, light: [0.35, 0.85, 0.4], px: 88};
function crtIcon(key, spec, which) {
  if (CRT.icons.has(key)) return CRT.icons.get(key);
  let url = null; // null: no canvas to draw on (the headless stub); '': drawn, and nothing there
  try {
    const cv = document.createElement('canvas'), cx = cv.getContext && cv.getContext('2d');
    if (cx && typeof cx.fill === 'function' && typeof cv.toDataURL === 'function') {
      url = '';
      cv.width = cv.height = CRT_VIEW.px;
      const b = compile(spec, 1, undefined, {split: true});
      b.anim(0, 0, {});
      if (b.rigs) for (const r of b.rigs) rigRest(r);
      b.g.updateMatrixWorld(true);
      const roots = which < 0 ? [b.g] : (b.built[which] && b.built[which].meshes) || [];
      const cy = Math.cos(CRT_VIEW.yaw), sy = Math.sin(CRT_VIEW.yaw), cp = Math.cos(CRT_VIEW.pitch), sp = Math.sin(CRT_VIEW.pitch);
      const ex = [sy * cp, sp, cy * cp], rx = [cy, 0, -sy], ux = [-sy * sp, cp, -cy * sp]; // toward the eye, the screen's right, its up
      const Lt = CRT_VIEW.light, ll = Math.hypot(Lt[0], Lt[1], Lt[2]), T = [], v = new THREE.Vector3();
      for (const root of roots)
        root.traverse(o0 => {
          const o = /** @type {import('three').Mesh} */ (o0);
          if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
          const g = o.geometry, pa = g.attributes.position, ca = g.attributes.color, ix = g.index, n = ix ? ix.count : pa.count, e = o.matrixWorld;
          const P = k => {v.fromBufferAttribute(pa, k).applyMatrix4(e); return [v.x, v.y, v.z];};
          for (let i = 0; i + 2 < n; i += 3) {
            const k0 = ix ? ix.getX(i) : i, k1 = ix ? ix.getX(i + 1) : i + 1, k2 = ix ? ix.getX(i + 2) : i + 2, a = P(k0), bb = P(k1), c = P(k2);
            const ux1 = bb[0] - a[0], uy1 = bb[1] - a[1], uz1 = bb[2] - a[2], vx1 = c[0] - a[0], vy1 = c[1] - a[1], vz1 = c[2] - a[2];
            let nx = uy1 * vz1 - uz1 * vy1, ny = uz1 * vx1 - ux1 * vz1, nz = ux1 * vy1 - uy1 * vx1;
            const nl = Math.hypot(nx, ny, nz);
            if (!(nl > 1e-12)) continue;
            nx /= nl; ny /= nl; nz /= nl;
            const facing = nx * ex[0] + ny * ex[1] + nz * ex[2];
            if (facing <= 0) continue; // the back of a facet: the front one covers it
            const lit = 0.42 + 0.58 * Math.max(0, (nx * Lt[0] + ny * Lt[1] + nz * Lt[2]) / ll),
              col = ca ? [ca.getX(k0), ca.getY(k0), ca.getZ(k0)] : [0.7, 0.7, 0.7],
              pr = q => [q[0] * rx[0] + q[1] * rx[1] + q[2] * rx[2], q[0] * ux[0] + q[1] * ux[1] + q[2] * ux[2], q[0] * ex[0] + q[1] * ex[1] + q[2] * ex[2]];
            const A = pr(a), B = pr(bb), C = pr(c);
            T.push({p: [A, B, C], z: (A[2] + B[2] + C[2]) / 3, c: col.map(x => Math.round(255 * Math.min(1, x * lit)))});
          }
        });
      if (T.length) {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const t of T) for (const q of t.p) {x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);}
        const W = CRT_VIEW.px, k = (W * 0.84) / Math.max(1e-6, x1 - x0, y1 - y0), ox = W / 2 - ((x0 + x1) / 2) * k, oy = W / 2 + ((y0 + y1) / 2) * k;
        T.sort((a, b) => a.z - b.z);
        cx.lineJoin = 'round';
        cx.lineWidth = 0.6;
        for (const t of T) {
          cx.beginPath();
          t.p.forEach((q, i) => (i ? cx.lineTo(ox + q[0] * k, oy - q[1] * k) : cx.moveTo(ox + q[0] * k, oy - q[1] * k)));
          cx.closePath();
          cx.fillStyle = cx.strokeStyle = 'rgb(' + t.c[0] + ',' + t.c[1] + ',' + t.c[2] + ')';
          cx.fill();
          cx.stroke();
        }
        url = cv.toDataURL();
      }
      b.g.traverse(o => {const m = /** @type {import('three').Mesh} */ (o); if (m.geometry) m.geometry.dispose();});
    }
  } catch (e) {url = '';}
  CRT.icons.set(key, url);
  return url;
}
// a few pictures a frame (each is a build): the palette and the picker fill in as they are drawn
function crtIconsStep() {
  const t0 = performance.now();
  while (CRT.queue.length && performance.now() - t0 < 12) {
    const q = CRT.queue.shift(), url = crtIcon(q.key, q.spec, q.which);
    if (crtEl.querySelectorAll) for (const im of /** @type {NodeListOf<HTMLImageElement>} */ (crtEl.querySelectorAll('img[data-key="' + q.key + '"]'))) {
      if (url) im.src = url;
      else if (url === '' && q.key.indexOf('v|') === 0) {const id = q.key.split('|')[1]; im.dataset.key = 'b|' + id; im.src = crtIconFor('b|' + id, SPECS[id], -1) || '';} // a variant with no mesh of its own (eyes on the valves): its species whole
    }
  }
  if (CRT.queue.length) setTimeout(crtIconsStep, 16);
}
function crtIconFor(key, spec, which) {
  if (CRT.icons.has(key)) return CRT.icons.get(key) || '';
  if (!CRT.queue.some(q => q.key === key)) {CRT.queue.push({key: key, spec: spec, which: which}); if (CRT.queue.length === 1) setTimeout(crtIconsStep, 0);}
  return '';
}
function crtEsc(s) {return String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);}
// ---------- the icons of the bar: strokes, no words ----------
const CRT_SVG = {
  undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-3" transform="translate(0 -6)"/>',
  redo: '<path d="m15 7 5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h3" transform="translate(0 -6)"/>',
  turn: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>',
  swim: '<path d="M3 12c3-4 6-4 9 0s6 4 9 0"/>',
  act: '<path d="M5 12h11"/><path d="m12 7 5 5-5 5"/>',
  paint: '<circle cx="12" cy="12" r="7"/><circle cx="9.5" cy="10" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/><circle cx="12" cy="15" r="1.2"/>',
  dice: '<rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="14.5" r="1"/>',
  new: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  keep: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  done: '<path d="m5 12 5 5 9-10"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  // the appendage's strip (v11.256): segments fewer and more, the twist either way, the curve on and off, the mirror, a ring smaller and larger
  segm: '<rect x="4" y="10" width="5" height="4" rx="1"/><rect x="10" y="10" width="5" height="4" rx="1"/><path d="M17 12h4"/>',
  segp: '<rect x="3" y="10" width="5" height="4" rx="1"/><rect x="9" y="10" width="5" height="4" rx="1"/><path d="M16 12h5M18.5 9.5v5"/>',
  twl: '<path d="M7 7a7 7 0 1 1-1 9"/><path d="M7 3v4h4"/>',
  twr: '<path d="M17 7a7 7 0 1 0 1 9"/><path d="M17 3v4h-4"/>',
  curve: '<path d="M5 19c0-8 6-14 14-14"/>',
  mir: '<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7 4 12l5 5zM15 7l5 5-5 5z"/>',
  ringm: '<circle cx="12" cy="12" r="7" stroke-dasharray="3 3"/><path d="M9 12h6"/>',
  ringp: '<circle cx="12" cy="12" r="7" stroke-dasharray="3 3"/><path d="M9 12h6M12 9v6"/>',
  dup: '<path d="M12 5v14M5 12h14"/>',
  beat: '<path d="M3 12c3-6 6 6 9 0s6 6 9 0"/>',
  tipm: '<path d="M5 7h14l-5 10h-4z"/>',
  tipp: '<path d="M8 7h8l3 10H5z"/>',
  del: '<path d="M5 12h14"/>',
  split: '<circle cx="12" cy="12" r="2"/><path d="M12 5V3M12 21v-2M5 12H3M21 12h-2M7 7 5.5 5.5M17 17l1.5 1.5M17 7l1.5-1.5M7 17l-1.5 1.5"/>'
};
function crtBtn(act, tip, on) {return '<button data-crt="' + act + '" title="' + tip + '"' + (on ? ' class="on"' : '') + '><svg viewBox="0 0 24 24">' + CRT_SVG[act] + '</svg></button>';}
// ---------- the overlay ----------
// The parts' panel (v11.254; the person, 29 Nov 2026, with a picture of Spore's: "there are tabs for the types of parts, then the variants below.
// That way you don't have to click"): a tab for each kind the clade has (v11.250: the same tabs for every body of a clade, "none of them go away
// or come back unless you pick an entirely new clade"), each its standard style's picture; under the open tab every variant of that kind (crtConfigs:
// each shape the clade's species wear, sizes aside, then each style none wears), dragged onto the body to add one, or clicked to give the part
// picked on the body that shape (a click on a part picks it and opens its tab; v11.253's list beside the column is gone into this).
const CRT_STD = {
  ringmouths: {eyes: 'collar', mouth: 'beak', arms: 'jet', limb: 'feeder', fin: 'fold', shell: 'coil', ridge: 'gladius', skirt: 'trio', head: 'turret'},
  slowbloods: {eyes: 'ring', mouth: 'tentacles', limb: 'petal', fin: 'ray', chevrons: 'rows', spines: 'row', barbels: 'cone', plates: 'rows', fins: 'trio', tail: 'lathe'},
  hingeshells: {eyes: 'stalks', mouth: 'plates', limb: 'mandible', fin: 'blade', spines: 'thorns', comb: 'rake', tailplate: 'spine', legs: 'walk', keel: 'ventral', valves: 'placed', flaps: 'sides', weapon: 'claws'},
  drifters: {arms: 'hang'}
};
// A part the clade has but this core carries itself (the eel's chain is its own tail and its own dorsal fin): the tab is there all the same,
// and any of its variants dropped turns the core's own on (CREATOR.md, Eighth round)
const CRT_ON_CORE = {chain: {fins: c => {c.fin = true;}, tail: c => {if (!(c.lobes >= 1)) c.lobes = CORES.chain.params.lobes.d;}}};
// the clade's parts, in the registry's order: every kind any of its cores takes (with the gate on, in the creator, a kind once any of its styles has been seen: LAB_GATE)
function crtKinds(clade) {return Object.keys(PARTS).filter(k => CRT_STD[clade] && CRT_STD[clade][k] && stylesFor(k, clade).length && stylesFor(k, clade).some(s => labOk('pt', k + ':' + s)));}
function crtSpecOf(kind, style, clade) { // a part alone on the clade's blank, in its coat (filled: a shell reads colours a soft body's lacks), for its picture: the same whichever body is open
  const b = SPEC_BLANK[clade];
  return {id: 'icon', clade: clade, size: b.size, s: 1, coat: coatFill(b.coat, clade, true), core: Object.assign({}, b.core), parts: [{kind: kind, style: style}]};
}
function crtTab() { // the open tab: the part picked's kind, else the last opened, else the clade's first
  const ks = crtKinds(lab.v.clade), p = CRT.sel >= 0 && lab.v.parts[CRT.sel];
  if (!p) CRT.sel = -1;
  if (ks.indexOf(CRT.tab) < 0) CRT.tab = ks[0] || '';
  return CRT.tab;
}
// a variant's picture: the part alone as the species that wears it has it (cached for the session), or a style none wears on the clade's blank
function crtVarImg(c, clade) {
  if (c.from && CRT.icons.get('v|' + c.from + '|' + c.k) === '') return '<img data-key="b|' + crtEsc(c.from) + '" src="' + crtIconFor('b|' + c.from, SPECS[c.from], -1) + '" draggable="false">'; // a part with no mesh of its own (eyes on the valves): its species whole
  const key = c.from ? 'v|' + c.from + '|' + c.k : 'p|' + clade + '|' + c.p.kind + '|' + c.style;
  return '<img data-key="' + crtEsc(key) + '" src="' + (c.from ? crtIconFor(key, SPECS[c.from], c.k) : crtIconFor(key, crtSpecOf(c.p.kind, c.style, clade), 0)) + '" draggable="false">';
}
function crtPanel() {
  const v = lab.v, cl = v.clade, tab = crtTab();
  let h = '<div id="crt-tabs">';
  for (const kind of crtKinds(cl)) {
    const style = CRT_STD[cl][kind], key = 'p|' + cl + '|' + kind + '|' + style;
    h += '<div class="tab' + (kind === tab ? ' on' : '') + '" data-tab="' + kind + '" title="' + kind + '"><img data-key="' + crtEsc(key) + '" src="' + crtIconFor(key, crtSpecOf(kind, style, cl), 0) + '" draggable="false"></div>';
  }
  h += '</div><div id="crt-vars">';
  if (tab) {
    const ring = tab === 'arms' ? crtRingOf(-1) : -1;
    if (ring >= 0) { // one arm pair, to put on the ring where it is let go (v11.261; the person: "2 when you drag and drop them")
      const st = v.parts[ring].style, sp = crtSpecOf('arms', st, cl);
      sp.parts[0].each = [{phi: -0.7, mirror: true}];
      sp.parts[0].n = 2;
      h += '<div class="tile" data-kind="arms" data-v="-1" title="one arm pair"><img data-key="arm|' + cl + '|' + st + '" src="' + crtIconFor('arm|' + cl + '|' + st, sp, 0) + '" draggable="false"></div>';
    }
    const all = crtConfigs(tab, cl, v.core.kind), ok = crtUsable(tab), sp = CRT.sel >= 0 && v.parts[CRT.sel].kind === tab && lab.spec.parts[CRT.sel] ? crtShape(lab.spec.parts[CRT.sel]) : null; // the part as written (lab.spec), as the species' are: the build's defaults would make every shape differ
    all.forEach((c, j) => {
      const use = ok.indexOf(j) >= 0;
      h += '<div class="tile' + (sp !== null && crtShape(c.p) === sp ? ' on' : '') + (use ? '' : ' off') + '"' + (use ? ' data-kind="' + tab + '" data-v="' + j + '"' : '') + ' title="' + crtEsc(c.from ? c.style + ': the ' + c.also.join(', the ') : c.style) + '">' + crtVarImg(c, cl) + '</div>';
    });
  }
  return h + '</div>';
}
function crtCoats() {
  const v = lab.v, keys = [];
  for (const id in SPECS) {const sp = SPECS[id]; if (sp.clade === v.clade && typeof sp.coat === 'string' && keys.indexOf(sp.coat) < 0 && labOk('sp', id)) keys.push(sp.coat);}
  const sw = k => {const p = PAL[k] || {}, c = a => 'rgb(' + (a || [0.5, 0.5, 0.5]).map(x => Math.round(x * 255)).join(',') + ')'; return 'linear-gradient(160deg,' + c(p.top || p.bell || p.float) + ' 50%,' + c(p.belly || p.top || p.core) + ' 50%)';};
  return keys.slice(0, 8).map(k => '<button class="sw' + (v.coat === k ? ' on' : '') + '" data-coat="' + k + '" title="a coat" style="background:' + sw(k) + '"></button>').join('') + crtBtn('paint', 'paint it, pigment by pigment', !!CRT.paint) + crtBtn('dice', 'a coat its chemistry would give it');
}
// the stat sheet (v11.266; CREATOR.md Twenty-first round — the person, 1 Dec 2026: "We need some way to communicate what the bars mean … like a stat
// sheet or something from a bestiary. but Tethys style"; asked, "Labelled bars"): a card in the upper right, a word and a bar a row, the number shown
// when the row is under the hand. Every number derive's
function crtStatRows(d) {
  const ty = d.turnYaw !== undefined ? d.turnYaw : d.turn, tp = d.turnPitch !== undefined ? d.turnPitch : d.turn, deg = r => Math.round(r / DEG) + '° a second', L = d.length || 0;
  return [
    ['speed', 'speed', d.speed / 12, d.speed + ' m/s'],
    ['yaw', 'turn left · right', Math.sqrt(ty / 8), deg(ty)],
    ['pitch', 'turn up · down', Math.sqrt(tp / 8), deg(tp)],
    ['accel', 'acceleration', d.accel / 4, d.accel > 0 ? 'to speed in ' + (3 / d.accel).toFixed(1) + ' s' : 'none'],
    ['mass', 'mass', Math.log10(1 + d.mass) / 2.5, d.mass >= 1 ? d.mass + ' t' : Math.round(d.mass * 1000) + ' kg'],
    ['length', 'length', Math.log10(1 + L) / Math.log10(31), L + ' m']
  ];
}
function crtBars() {
  const d = lab.d;
  if (!d) return '';
  return crtStatRows(d).map(r => '<div class="st" data-bar="' + r[0] + '"><span class="k">' + r[1] + '</span><span class="v">' + r[3] + '</span><div class="bar"><i style="width:' + Math.round(100 * clamp(r[2], 0.04, 1)) + '%"></i></div></div>').join('');
}
// ---------- the painter (v11.267; CREATOR.md Twenty-first round) ----------
// The person, 1 Dec 2026: more colour, believable first, then a nonsense colour on purpose; asked, by pigment, and the nonsense cosmetic and unmarked.
// Above the coats: the slots (each a swatch of its colour now), the pigments the slot may take on this clade (each its ramp; its chemistry on hover)
// and the free colour last (the whole wheel), and a pad: along a pigment's ramp across, its richness up — or, free, every hue across and light up.
const CRT_SLOT = {top: 'the body', mantle: 'the body', flesh: 'the body', belly: 'the belly', ridge: 'the ridge', arm: 'the arms', web: 'the web', shell: 'the shell', band: 'the shell\'s band', plate: 'the plates', fin: 'the fins', rust: 'the rust marks', jaw: 'the jaw', flap: 'the flaps', joint: 'the joints', leg: 'the legs', rim: 'the rim', comb: 'the comb', bell: 'the bell', core: 'the core', float: 'the float', crest: 'the crest', body: 'the body', line: 'the lines'};
const CRT_FREE = {s: 0.72}; // the free colour's saturation
function crtRgbCss(c) {return 'rgb(' + c.map(x => Math.round(clamp(x, 0, 1) * 255)).join(',') + ')';}
function crtPaintSlots() {return coatSlots(lab.v.clade, lab.v.coat);}
function crtPaintOpen() {
  const sl = crtPaintSlots(), pig = sl.length ? coatPigments(lab.v.clade, sl[0].k)[0] : 'free';
  CRT.paint = {slot: sl.length ? sl[0].k : '', pig: pig, t: 0.5, r: 0.6, h: 30, l: 0.5};
}
// the colour the painter holds now
function crtPaintRgb() {const P = CRT.paint; return P.pig === 'free' ? hsl2rgb(P.h, CRT_FREE.s, P.l) : pigmentRgb(P.pig, P.t, P.r, lab.v.clade);}
// a colour into a slot's keys: the coat made the body's own first (a copy of the one it wears, filled from the clade's)
function crtPaintSet(slot, rgb) {
  const s = crtPaintSlots().find(q => q.k === slot);
  if (!s) return false;
  if (!lab.spec.coat || typeof lab.spec.coat !== 'object') lab.spec.coat = coatFill(lab.v.coat, lab.v.clade);
  for (const k of s.keys) lab.spec.coat[k] = rgb.map(x => +clamp(x, 0, 1).toFixed(4));
  return true;
}
function crtPaint() {
  const P = CRT.paint;
  if (!P || !lab.v) return '';
  const pal = coatFill(lab.v.coat, lab.v.clade), sl = crtPaintSlots(), pigs = coatPigments(lab.v.clade, P.slot);
  let h = '<div id="crt-paint"><div class="slots">';
  for (const q of sl) h += '<button class="sl' + (q.k === P.slot ? ' on' : '') + '" data-slot="' + q.k + '" title="' + crtEsc(CRT_SLOT[q.k] || q.k) + '" style="background:' + crtRgbCss(pal[q.k]) + '"></button>';
  h += '</div><div class="pigs">';
  for (const id of pigs) h += '<button class="pg' + (P.pig === id ? ' on' : '') + '" data-pig="' + id + '" title="' + crtEsc(COAT_PIGMENTS[id].why) + '" style="background:linear-gradient(90deg,' + [0, 0.5, 1].map(t => crtRgbCss(pigmentRgb(id, t, 0.75, lab.v.clade))).join(',') + ')"></button>';
  h += '<button class="pg free' + (P.pig === 'free' ? ' on' : '') + '" data-pig="free" title="any colour: outside its chemistry, and nothing else changes" style="background:linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 360].map(x => crtRgbCss(hsl2rgb(x, CRT_FREE.s, 0.5))).join(',') + ')"></button>';
  return h + '</div><canvas id="crt-pad" width="232" height="72"></canvas></div>';
}
// the pad drawn: a pigment's ramp across and its richness up, or every hue across and light up; a ring where the painter holds
function crtPadDraw() {
  const P = CRT.paint, cv = P && crtEl.querySelector && /** @type {HTMLCanvasElement|null} */ (crtEl.querySelector('#crt-pad'));
  if (!cv || !cv.getContext) return;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, n = 4;
  if (!g) return;
  for (let x = 0; x < W; x += n) for (let y = 0; y < H; y += n) {
    const u = (x + n / 2) / W, v = 1 - (y + n / 2) / H;
    g.fillStyle = crtRgbCss(P.pig === 'free' ? hsl2rgb(u * 360, CRT_FREE.s, 0.06 + v * 0.88) : pigmentRgb(P.pig, u, v, lab.v.clade));
    g.fillRect(x, y, n, n);
  }
  const cx = P.pig === 'free' ? (P.h / 360) * W : P.t * W, cy = P.pig === 'free' ? (1 - (P.l - 0.06) / 0.88) * H : (1 - P.r) * H;
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, 5, 0, Math.PI * 2);
  g.stroke();
}
// the hand on the pad: the painter's place there, its colour into the slot, the body rebuilt
function crtPadAt(e) {
  const cv = /** @type {HTMLCanvasElement} */ (e.target && /** @type {HTMLElement} */ (e.target).id === 'crt-pad' ? e.target : crtEl.querySelector('#crt-pad'));
  if (!cv || !CRT.paint) return;
  const r = cv.getBoundingClientRect(), u = clamp((e.clientX - r.left) / r.width, 0, 1), v = clamp(1 - (e.clientY - r.top) / r.height, 0, 1), P = CRT.paint;
  if (P.pig === 'free') {P.h = +(u * 360).toFixed(1); P.l = +(0.06 + v * 0.88).toFixed(3);} else {P.t = +u.toFixed(3); P.r = +v.toFixed(3);}
  if (crtPaintSet(P.slot, crtPaintRgb())) {labRebuildSoon(false); const b = crtEl.querySelector('#crt-paint .sl.on'); if (b) /** @type {HTMLElement} */ (b).style.background = crtRgbCss(crtPaintRgb()); crtPadDraw();}
}
function crtBudget() {
  const cv = lab.conceive;
  if (!cv) return '';
  const pr = conceivePrice(cv.parent, lab.v || cv.parent), f = pr.total / Math.max(1e-6, cv.budget), over = pr.total > cv.budget + 1e-9;
  return '<div class="budget' + (over ? ' over' : '') + '" title="' + crtEsc(pr.items.map(i => i.what + ' ' + i.cost.toFixed(2)).join('\n') || 'unchanged') + '"><i style="width:' + Math.round(100 * Math.min(1, f)) + '%"></i></div>';
}
function crtPicker() {
  if (!CRT.pick) return '';
  let h = '<div id="crt-pick">';
  const add = (key, spec, val, tip) => {h += '<div class="tile big" data-load="' + crtEsc(val) + '" title="' + crtEsc(tip) + '"><img data-key="' + crtEsc(key) + '" src="' + crtIconFor(key, spec, -1) + '" draggable="false"></div>';};
  for (const k in PROFILE.creatures) {try {const sp = specFromJSON(PROFILE.creatures[k]); if (!lab.conceive || sp.clade === lab.conceive.parent.clade) add('s|' + k + '|' + PROFILE.creatures[k].length, sp, 'saved:' + k, k);} catch (e) {}} // at conception the parent's clade only (v11.253: a saved body of another was offered, and refused without a word)
  for (const id in SPECS) if (labOk('sp', id) && (!lab.conceive || SPECS[id].clade === lab.conceive.parent.clade)) add('b|' + id, SPECS[id], id, id);
  return h + '</div>';
}
// ---------- a part's variants (v11.253 its configs; v11.254 the panel's) ----------
// The configs the Eighth round set aside (the person: "I could make the ortho and the soft-arm mouth parts the same 'part' but have two separate
// configs"): the part as each species of the clade wears it, and each style no species does at its defaults — those that build on this body only
// (crtUsable). Taken onto a part, a variant brings its style and its numbers, the lengths scaled from that species' body to this one (by their
// girths, crtGirth), the part's place (x, y, z) kept; ctrl+z undoes it.
const CRT_CFG = {L: new Map(), ok: new Map()}; // each species' girth; the variants that build, by body
// a body's girth, its widest half width or height along it (frame's wAt, hAt from tail to nose): the scale its parts are made to (F.L is not one
// measure across cores: a coilbody's is its soft body, not its shell)
function crtGirth(F) {
  if (!F || !F.wAt) return 1;
  const a = isFinite(F.tail) ? F.tail : -1, b = isFinite(F.nose) ? F.nose : 1;
  let g = 0;
  for (let k = 0; k <= 24; k++) {const z = a + ((b - a) * k) / 24; g = Math.max(g, F.wAt(z) || 0, F.hAt ? F.hAt(z) || 0 : 0);}
  return g > 0 ? g : 1;
}
function crtLOf(id) { // a species' girth, its lengths' scale
  if (!CRT_CFG.L.has(id)) {let L = 1; try {L = crtGirth(compile(validate(SPECS[id]).spec, 1).F);} catch (e) {L = 1;} CRT_CFG.L.set(id, L);}
  return CRT_CFG.L.get(id);
}
// a part's shape: its style and the numbers that are not a size or a place (two shapes alike are one variant: a size is the wheel's)
function crtShape(p) { // v11.260: an appendage's aim is its place, as x, y, z are (the roster's petal pairs, three a finback, one variant)
  const q = PARTS[p.kind].params, shape = {style: p.style || PARTS[p.kind].styles[0]};
  for (const key of Object.keys(p).sort()) if (key !== 'kind' && key !== 'style' && key !== 'x' && key !== 'y' && key !== 'z' && !((p.kind === 'limb' || p.kind === 'fin') && (key === 'yaw' || key === 'pitch')) && !(q[key] && (q[key].k === 'len' || q[key].k === 'z'))) shape[key] = p[key];
  return JSON.stringify(shape);
}
// the variants of a kind on a core: one for each shape the clade's species wear — named for all who wear it, `k` its place in the first's parts —
// then each style no species does
function crtConfigs(kind, clade, coreKind) {
  const ok = stylesFor(kind, clade, coreKind), out = [], by = new Map(), styles = new Set();
  for (const id in SPECS) {
    const sp = SPECS[id];
    if (sp.clade !== clade) continue;
    sp.parts.forEach((p, k) => {
      if (p.kind !== kind) return;
      const style = p.style || PARTS[kind].styles[0];
      if (ok.indexOf(style) < 0) return;
      const key = crtShape(p);
      styles.add(style);
      if (by.has(key)) {by.get(key).also.push(id); return;}
      const c = {style: style, p: Object.assign({}, p, {style: style}), from: id, k: k, also: [id]};
      by.set(key, c);
      out.push(c);
    });
  }
  for (const st of ok) if (!styles.has(st)) out.push({style: st, p: {kind: kind, style: st}, from: null, k: 0, also: []});
  return out.sort((a, b) => ok.indexOf(a.style) - ok.indexOf(b.style));
}
// the variants of a kind that build on this body (a valve's eyes want the valves), each tried added to it in the clade's filled coat (as labBuild
// does when a coat lacks a colour): once a body's make-up (its core and its parts' kinds and styles, not their numbers, so a drag tries nothing)
function crtUsable(kind) {
  const v = lab.v, key = kind + '|' + v.core.kind + '|' + v.parts.map(p => p.kind + ':' + p.style).join(',');
  if (CRT_CFG.ok.has(key)) return CRT_CFG.ok.get(key);
  const out = [], coat = coatFill(v.coat, v.clade, true);
  crtConfigs(kind, v.clade, v.core.kind).forEach((c, j) => {
    const sp = JSON.parse(JSON.stringify(v));
    sp.coat = coat;
    sp.parts.push(Object.assign({}, c.p));
    try {const b = compile(validate(sp).spec, 1); if (b && b.g) out.push(j); b.g.traverse(o => {const m = /** @type {import('three').Mesh} */ (o); if (m.geometry) m.geometry.dispose();});} catch (e) {}
  });
  if (CRT_CFG.ok.size > 64) CRT_CFG.ok.clear();
  CRT_CFG.ok.set(key, out);
  return out;
}
// a variant's numbers for this body: its lengths and places scaled from its species' girth to this one's
function crtCfgPart(c) {
  const q = PARTS[c.p.kind].params, k = c.from ? crtGirth(lab.b && lab.b.F) / crtLOf(c.from) : 1, np = {kind: c.p.kind, style: c.style};
  for (const key in c.p) {
    if (key === 'kind' || key === 'style') continue;
    const v = c.p[key], d = q[key];
    np[key] = typeof v === 'number' && d && (d.k === 'len' || d.k === 'z') ? +(v * k).toFixed(4) : JSON.parse(JSON.stringify(v));
  }
  return np;
}
// part i takes variant c: its shape and size, its place kept
function crtCfgApply(i, c) {
  const pv = lab.v.parts[i], np = crtCfgPart(c), ks = paramsFor(c.p.kind, c.style);
  for (const key of ['x', 'y', 'z']) if (ks.indexOf(key) >= 0 && typeof pv[key] === 'number') np[key] = pv[key];
  labUndoPush();
  lab.spec.parts[i] = np;
  labBuild();
  labRender();
}
// a variant added to the body: a part of its own (the core's own turned on, CRT_ON_CORE), its numbers this body's; false when the body cannot take it
function crtAddCfg(spec, c) {
  if (stylesFor(c.p.kind, spec.clade, spec.core.kind).indexOf(c.style) < 0) {
    if (!(CRT_ON_CORE[spec.core.kind] && CRT_ON_CORE[spec.core.kind][c.p.kind])) return false;
    CRT_ON_CORE[spec.core.kind][c.p.kind](spec.core);
    return true;
  }
  spec.parts.push(crtCfgPart(c));
  return true;
}
// the part picked on the body (a click on it, v11.254): its tab opens, its variant is lit, a variant clicked becomes its shape; −1 none
function crtSelect(i, arm) {
  const a = i >= 0 && arm !== undefined ? arm : -1;
  if (CRT.multi.length) {CRT.multi.length = 0; labHi(lab.hi, true);} // a plain click lets the bundle go (v11.265)
  if (i === CRT.sel && a === CRT.arm && (i < 0 || (lab.v && lab.v.parts[i] && CRT.tab === lab.v.parts[i].kind))) return;
  CRT.sel = i;
  CRT.arm = a;
  if (i >= 0 && lab.v && lab.v.parts[i]) CRT.tab = lab.v.parts[i].kind;
  crtRender();
}
// a shift-click (v11.265): the piece into the bundle, or out of it; the one picked joins first. Only what slides on the skin or round a ring bundles
function crtBundle(i, arm) {
  const ok = j => {const pv = lab.v && lab.v.parts[j]; return !!pv && (pv.kind === 'limb' || pv.kind === 'fin' || labArmsOwn(pv));};
  crtMultiOk();
  if (!ok(i)) {crtSelect(i, arm); return;}
  const a = labArmsOwn(lab.v.parts[i]) ? arm : -1, has = m => m.i === i && m.arm === a;
  if (!CRT.multi.length && CRT.sel >= 0 && ok(CRT.sel) && !(CRT.sel === i && CRT.arm === a)) CRT.multi.push({i: CRT.sel, arm: labArmsOwn(lab.v.parts[CRT.sel]) ? CRT.arm : -1, kind: lab.v.parts[CRT.sel].kind});
  const k = CRT.multi.findIndex(has);
  if (k >= 0) CRT.multi.splice(k, 1); else CRT.multi.push({i: i, arm: a, kind: lab.v.parts[i].kind});
  const last = CRT.multi[CRT.multi.length - 1];
  CRT.sel = last ? last.i : -1;
  CRT.arm = last ? last.arm : -1;
  if (last) CRT.tab = lab.v.parts[last.i].kind;
  if (CRT.multi.length < 2) CRT.multi.length = 0; // one is a pick, not a bundle
  labHi(lab.hi, true);
  crtRender();
}
// the bundle's members still on the body as they were (an undo may have moved the parts under it)
function crtMultiOk() {const v = lab.v; CRT.multi = CRT.multi.filter(m => v && v.parts[m.i] && v.parts[m.i].kind === m.kind); if (CRT.multi.length < 2) CRT.multi.length = 0; return CRT.multi;}
function crtRender() {
  if (!lab.player || !lab.v) return;
  const key = lab.v.clade + '|' + lab.v.core.kind + '|' + (typeof lab.v.coat === 'string' ? lab.v.coat : 'own');
  crtEl.innerHTML =
    '<div id="crt-parts">' + crtPanel() + '</div>' +
    '<div id="crt-top"><input id="crt-name" value="' + crtEsc(lab.spec.id || '') + '" spellcheck="false" maxlength="40">' + crtBudget() + '</div>' + '<div id="crt-stats">' + crtBars() + '</div>' +
    '<div id="crt-tools">' + crtBtn('undo', 'undo (ctrl+z)') + crtBtn('redo', 'redo') + '<span class="gap"></span>' + crtBtn('turn', 'turn it', lab.spin) + crtBtn('swim', 'swim', lab.cruise) + crtBtn('act', 'the action (space)') + '<span class="gap"></span>' +
      (lab.conceive ? '' : crtBtn('new', 'start from another') + crtBtn('keep', 'keep it')) + crtBtn('done', lab.conceive ? 'lay the clutch' : 'done') + (lab.conceive ? crtBtn('close', 'decline: a copy of the parent') : '') + '</div>' +
    '<div id="crt-coat">' + crtCoats() + '</div>' + crtPaint() + crtPicker() + crtLimbStrip();
  const vs = crtEl.querySelector && crtEl.querySelector('#crt-vars');
  if (vs && CRT.scroll[CRT.tab]) vs.scrollTop = CRT.scroll[CRT.tab]; // the panel drawn again (after every edit) where it was scrolled
  CRT.key = key;
  crtPadDraw();
}
// the picked appendage's icons (v11.256; the person: "Handles on the part"): beside it on the screen, placed each frame (crtLimbPlace)
function crtLimbStrip() {
  const L = typeof labLimbSel === 'function' ? labLimbSel() : null;
  if (!L) return '';
  const p = L.p, on = (k, b) => crtBtn(k, b[0], b[1]).replace('data-crt="' + k + '"', 'data-lh="' + k + '"');
  if (L.fin) return '<div id="crt-limb">' + on('twl', ['twist']) + on('twr', ['twist']) + '<span class="gap"></span>' + on('tipm', ['a narrower tip']) + on('tipp', ['a broader tip']) + '<span class="gap"></span>' + on('mir', ['a mirrored pair', p.mirror]) + on('beat', ['it beats (or holds still)', p.beat > 1e-4]) + '</div>'; // a fin (v11.263)
  if (L.arm) return '<div id="crt-limb">' + on('segm', ['fewer segments']) + on('segp', ['more segments']) + '<span class="gap"></span>' + on('curve', ['curved or straight', Math.abs(p.curl) > 1e-3]) + '<span class="gap"></span>' + on('mir', ['a mirrored pair', p.mirror]) + on('dup', ['another arm beside it']) + on('del', ['this arm off the ring (delete)']) + '</div>'; // an arm of a ring (v11.261)
  return '<div id="crt-limb">' + on('segm', ['fewer segments']) + on('segp', ['more segments']) + '<span class="gap"></span>' + on('twl', ['twist']) + on('twr', ['twist']) + on('curve', ['curved or straight', Math.abs(p.curl) > 1e-3]) + '<span class="gap"></span>' +
    on('mir', ['a mirrored pair', p.mirror && !(p.ring >= 2)]) + on('ringm', ['a smaller ring (' + (p.ring >= 2 ? p.ring : 'none') + ')']) + on('ringp', ['a larger ring', p.ring >= 2]) + ((p.ring >= 2 || p.mirror) ? '<span class="gap"></span>' + on('split', [p.ring >= 2 ? 'the ring as pieces: mirrored pairs where it is its own mirror' : 'each copy a piece of its own']) : '') + '</div>';
}
function crtLimbPlace() {
  const el = crtEl.querySelector && /** @type {HTMLElement|null} */ (crtEl.querySelector('#crt-limb')), L = el && labLimbSel();
  if (!el || !L || !lab.b) return;
  const R = L.c.restL, n = L.c.n, v = V3((R[0] + R[n * 3]) / 2, Math.max(R[1], R[n * 3 + 1]), (R[2] + R[n * 3 + 2]) / 2), r = canvas.getBoundingClientRect();
  lab.b.g.updateMatrixWorld(true);
  v.applyMatrix4(lab.b.g.matrixWorld).project(camera);
  const x = ((v.x + 1) / 2) * r.width + r.left, y = ((1 - v.y) / 2) * r.height + r.top, w = el.offsetWidth || 300;
  el.style.left = Math.round(clamp(x - w / 2, 320, innerWidth - w - 12)) + 'px'; // off the panel, inside the window
  el.style.top = Math.round(clamp(y - 90, 70, innerHeight - 140)) + 'px'; // above the appendage
}
// the parts of the overlay that follow the body without a rebuild of the panel (its pictures are dear): the bars, the budget, the name
function crtUpdate() {
  if (!lab.player || !lab.v) return;
  const key = lab.v.clade + '|' + lab.v.core.kind + '|' + (typeof lab.v.coat === 'string' ? lab.v.coat : 'own');
  if (key !== CRT.key || !crtEl.querySelector) {crtRender(); return;}
  const b = crtEl.querySelector('#crt-stats');
  if (b) b.innerHTML = crtBars();
  const top = crtEl.querySelector('#crt-top'), old = top && top.querySelector('.budget');
  if (old) old.outerHTML = crtBudget();
}
// ---------- the hand: a variant from the panel onto the body ----------
// where the hand let go on the body: the skin under it, else the body's middle plane
function crtDropAt(e) {
  if (!LAB_RC) LAB_RC = new THREE.Raycaster();
  const r = canvas.getBoundingClientRect();
  LAB_RC.setFromCamera({x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1)}, camera);
  const hit = LAB_RC.intersectObject(lab.b.body, false)[0];
  return hit ? lab.b.g.worldToLocal(hit.point.clone()) : labPlaneHit(e, V3(0, 0, 0));
}
function crtDrop(e) {
  const g = CRT.ghost;
  CRT.ghost = null;
  if (g && g.el && g.el.parentNode) g.el.parentNode.removeChild(g.el);
  CRT.dragged = !!g && g.moved > 4;
  if (!g || !lab.b || mode !== 'lab' || !CRT.dragged) return;
  if (!labOnBody(e) && labPickPart(e) < 0) return; // dropped in the water: nothing
  if (g.j === -1) {crtArmAdd(e); return;} // one arm pair onto the ring (v11.261)
  const v = lab.v, c = crtConfigs(g.kind, v.clade, v.core.kind)[g.j], at = crtDropAt(e);
  if (!c) return;
  labUndoPush();
  const n = lab.spec.parts.length;
  if (!crtAddCfg(lab.spec, c)) {LAB_SP.undo.pop(); return;}
  // the new part put where it was let go (v11.254): by its own place's numbers (labPlaceKeys), which are where each part meets the body — an eye's
  // middle, an arm crown's ring, a tail's root, a cone's open front (so a long cone runs back from the hand, as the ortho wears it); the rest of its
  // place moved with them, and the seat holds it to the skin. Its numbers as built first, the defaults that place it filled.
  const i = lab.spec.parts.length - 1;
  if (i >= n) {
    labBuild();
    const pv = lab.v.parts[i], p = lab.spec.parts[i], K = pv ? labPlaceKeys(pv) : {z: [], y: []}, dz = K.z.length && typeof pv[K.z[0]] === 'number' ? at.z - pv[K.z[0]] : 0, dy = K.y.length && typeof pv[K.y[0]] === 'number' ? at.y - pv[K.y[0]] : 0;
    for (const k of K.z) if (typeof pv[k] === 'number') p[k] = +(pv[k] + dz).toFixed(4);
    for (const k of K.y) if (typeof pv[k] === 'number') p[k] = +(pv[k] + dy).toFixed(4);
    if (pv.kind === 'limb' || pv.kind === 'fin') { // an appendage (or a fin, v11.263) goes where it was let go, on the mesh (v11.256), aimed off the skin there and leaned by its style (a fin a quarter back)
      const sk = labSkinHit(e);
      if (sk && pv.kind === 'fin') labFinMid(sk);
      if (sk) {
        p.x = +sk.p.x.toFixed(4); p.y = +sk.p.y.toFixed(4); p.z = +sk.p.z.toFixed(4);
        if (sk.n) Object.assign(p, labAimFrom(sk.n.normalize(), pv.kind === 'fin' ? -0.25 : pv.fw));
      } else p.x = +at.x.toFixed(4);
    }
  }
  labBuild();
  CRT.sel = i >= n ? i : -1;
  labRender();
}
// the arm ring one pair is put on: the ring under the hand, else the body's first that takes pieces; −1 none
function crtRingOf(at) {
  const ps = lab.v ? lab.v.parts : [];
  if (at >= 0 && ps[at] && labArmsOwn(ps[at])) return at;
  return ps.findIndex(p => labArmsOwn(p));
}
// one arm pair onto the ring (v11.261): at the angle round the ring where the hand let go (a click: the side, below the grasp), a pair but on the
// midline, its numbers the ring's own; picked
function crtArmAdd(e) {
  const ai = crtRingOf(e ? labPickPart(e) : -1), pv = ai >= 0 && lab.v.parts[ai];
  if (!pv) return;
  const each = labArmsEach(pv), n = labArmsMap(each).length, flat = pv.style === 'crawl' || pv.style === 'raise';
  let phi = -1.0;
  if (e) {const at = crtDropAt(e); phi = flat ? Math.atan2(at.x, at.z) : Math.atan2(-at.x, at.y);} // a ring's angle from its top toward −x round the body's axis; a flat ring's from forward toward +x
  const pair = Math.abs(Math.sin(phi)) > 0.12;
  if (n + (pair ? 2 : 1) > 32) return;
  labUndoPush();
  each.push(pair ? {phi: +phi.toFixed(4), mirror: true} : {phi: +(Math.abs(phi) < HPI ? 0 : Math.PI).toFixed(4)});
  const p = lab.spec.parts[ai];
  p.each = each;
  p.n = labArmsMap(each).length;
  labBuild();
  CRT.sel = ai;
  CRT.tab = 'arms';
  CRT.arm = n;
  labRender();
}
crtEl.addEventListener('mousedown', e => {
  if (e.target && /** @type {HTMLElement} */ (e.target).id === 'crt-pad') {labUndoPush(); CRT.padDown = true; crtPadAt(e); e.preventDefault(); return;} // the painter's pad (v11.267)
  let t = /** @type {HTMLElement} */ (e.target);
  while (t && t !== crtEl && !(t.dataset && (t.dataset.v || t.dataset.crt || t.dataset.coat || t.dataset.load || t.dataset.tab))) t = /** @type {HTMLElement} */ (t.parentNode);
  if (!t || t === crtEl || t.dataset.v === undefined) return;
  e.preventDefault();
  const im = document.createElement('img');
  const ti = /** @type {HTMLImageElement|null} */ (t.querySelector ? t.querySelector('img') : null);
  im.src = (ti && ti.src) || '';
  im.className = 'crt-ghost';
  im.style.left = e.clientX + 'px';
  im.style.top = e.clientY + 'px';
  im.style.display = 'none'; // shown once the hand moves: a click is not a drag
  document.body.appendChild(im);
  CRT.ghost = {kind: t.dataset.kind, j: +t.dataset.v, el: im, moved: 0};
});
addEventListener('mousemove', e => {
  if (CRT.padDown) {crtPadAt(e); return;}
  if (!CRT.ghost) return;
  CRT.ghost.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  if (CRT.ghost.moved > 4) CRT.ghost.el.style.display = '';
  CRT.ghost.el.style.left = e.clientX + 'px';
  CRT.ghost.el.style.top = e.clientY + 'px';
});
addEventListener('mouseup', e => {if (CRT.padDown) {CRT.padDown = false; crtRender(); return;} if (CRT.ghost) crtDrop(e);});
crtEl.addEventListener('click', e => {
  let t = /** @type {HTMLElement} */ (e.target);
  while (t && t !== crtEl && !(t.dataset && (t.dataset.crt || t.dataset.coat || t.dataset.load || t.dataset.v || t.dataset.tab || t.dataset.lh || t.dataset.slot || t.dataset.pig))) t = /** @type {HTMLElement} */ (t.parentNode);
  if (!t || t === crtEl) return;
  if (t.dataset.lh) {labLimbAct(t.dataset.lh); return;} // the appendage's strip (v11.256)
  if (t.dataset.tab) {CRT.tab = t.dataset.tab; crtRender(); return;}
  if (t.dataset.v !== undefined) { // a variant clicked, not dragged: the part picked takes its shape; with none of that kind picked, it is added where it sits on its species
    if (CRT.dragged) {CRT.dragged = false; return;}
    if (t.dataset.v === '-1') {crtArmAdd(null); return;} // one arm pair clicked: on the ring's side, below the grasp
    const v = lab.v, c = crtConfigs(t.dataset.kind, v.clade, v.core.kind)[+t.dataset.v];
    if (!c) return;
    if (CRT.sel >= 0 && v.parts[CRT.sel] && v.parts[CRT.sel].kind === c.p.kind) {crtCfgApply(CRT.sel, c); return;}
    labUndoPush();
    if (!crtAddCfg(lab.spec, c)) {LAB_SP.undo.pop(); return;}
    CRT.sel = lab.spec.parts.length > v.parts.length ? lab.spec.parts.length - 1 : -1;
    labBuild();
    labRender();
    return;
  }
  const a = t.dataset.crt;
  if (t.dataset.coat) {labUndoPush(); lab.spec.coat = t.dataset.coat; labBuild(); crtRender(); return;}
  if (t.dataset.slot && CRT.paint) {CRT.paint.slot = t.dataset.slot; const ps = coatPigments(lab.v.clade, t.dataset.slot); if (CRT.paint.pig !== 'free' && ps.indexOf(CRT.paint.pig) < 0) CRT.paint.pig = ps[0]; crtRender(); return;} // a slot picked; its pigments (a shell takes only minerals)
  if (t.dataset.pig && CRT.paint) {CRT.paint.pig = t.dataset.pig; labUndoPush(); crtPaintSet(CRT.paint.slot, crtPaintRgb()); labBuild(); crtRender(); return;} // a pigment picked: the slot takes it where the pad holds
  if (t.dataset.load) {
    const v = t.dataset.load;
    CRT.pick = false;
    if (v.indexOf('saved:') === 0) {try {labLoad(specFromJSON(PROFILE.creatures[v.slice(6)]));} catch (err) {}}
    else if (SPECS[v]) labLoad(SPECS[v]);
    crtRender();
    return;
  }
  if (a === 'undo') labUndo();
  else if (a === 'redo') labRedo();
  else if (a === 'turn') lab.spin = !lab.spin;
  else if (a === 'swim') lab.cruise = !lab.cruise;
  else if (a === 'act') {if (lab.b) lab.act = 0;}
  else if (a === 'paint') {if (CRT.paint) CRT.paint = null; else crtPaintOpen();}
  else if (a === 'dice') {labUndoPush(); lab.spec.coat = coatFor(lab.spec.clade, lab.spec.depth !== undefined ? lab.spec.depth : -30, 'hunter', mulberry(Math.floor(Math.random() * 1e6))); labBuild();}
  else if (a === 'new') CRT.pick = !CRT.pick;
  else if (a === 'keep') {const id = String(lab.v.id || 'new').trim().slice(0, 40) || 'new'; PROFILE.creatures[id] = specToJSON(lab.v); profileSave(); CRT.icons.forEach((u, k) => {if (k.indexOf('s|' + id + '|') === 0) CRT.icons.delete(k);}); t.classList.add('on');}
  else if (a === 'done') {if (lab.conceive) conceiveClose(false); else labLeave();}
  else if (a === 'close') {if (lab.conceive) conceiveClose(true);}
  if (a !== 'keep') crtRender();
});
crtEl.addEventListener('input', e => {
  const t = /** @type {HTMLInputElement} */ (e.target);
  if (t && t.id === 'crt-name') {lab.spec.id = t.value; if (lab.v) lab.v.id = t.value;}
});
crtEl.addEventListener('scroll', e => {const t = /** @type {HTMLElement} */ (e.target); if (t && t.id === 'crt-vars') CRT.scroll[CRT.tab] = t.scrollTop;}, true);
crtEl.addEventListener('keydown', e => {e.stopPropagation();});
addEventListener('keydown', e => {if (e.key === 'Escape' && CRT.sel >= 0 && mode === 'lab') {crtSelect(-1); e.stopPropagation();}}, true); // Esc lets go of the part picked first
crtEl.addEventListener('wheel', e => {e.stopPropagation();}, {passive: true});
