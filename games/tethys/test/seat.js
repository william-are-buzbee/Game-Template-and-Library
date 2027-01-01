// test/seat.js — every piece on its body (v11.251, creatures_spec.js `seatParts`; CREATOR.md Ninth round). Through test/gaps.js's own arithmetic
// (not the seat's): every species of SPECS at rest has no cluster of a part's primitives off its body by more than BOUND of its length (v11.250's
// bodies had 70 clusters past 1%: the hose's tail fan 30%, the flicker's eye stalks 25%, the arrow's beak 21%); no species has most of its eyes sunk whole
// in its head (the darter's, the hoop's and the glim's were); and parts thrown far off — up, aside, past the nose, for every part of a body of
// every core that takes the number — come back onto it. With the seat off the roster's gaps are back (the measure sees them).
//   node test/seat.js
const {load,measure}=require('./gaps.js');
const X=load(),bad=[],fail=(...a)=>bad.push(a.join(' '));
const BOUND=0.03,MOUTH=0.06; // a mouth thrown off: a beak's two jaws, open, are one piece to the seat's rays and two to the measure's
let n=0,moved=0;
// the roster at rest
for(const id in X.SPECS){const m=measure(X,X.SPECS[id]);n++;
  for(const o of m.off)if(o.gap>BOUND){const p=m.spec.parts[o.part];fail(id,p.kind+':'+(p.style||''),'off its body by '+(100*o.gap).toFixed(1)+'%');}
  m.spec.parts.forEach((p,i)=>{if(p.kind==='eyes'&&m.sunk[i]&&m.sunk[i]*2>m.n[i])fail(id,'eyes:'+(p.style||''),m.sunk[i]+' of '+m.n[i]+' sunk whole in the body');});}
// thrown off: a body of each core, each part's numbers pushed far out — y up by the body's length, x out by half of it, z past the nose — and built
// v11.309: the presets as v11.308 had them first (test/presets308.json) — the soft-arm, the finback and the coilshell were their cores' bodies here, and
// the arrow, the mantle's now, reseats its collar eyes pushed past the nose 3.8% off (CHANGELOG v11.309, Unseen)
const OLD=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'presets308.json'),'utf8'));
const cores={};for(const id in OLD){const k=OLD[id].core.kind;if(!cores[k])cores[k]=OLD[id];}for(const id in X.SPECS){const k=X.SPECS[id].core.kind;if(!cores[k])cores[k]=id;}
for(const k in X.SPEC_BLANK){const b=X.SPEC_BLANK[k];if(!cores['blank:'+b.core.kind])cores['blank:'+b.core.kind]=b;}
for(const k in cores){const base=typeof cores[k]==='string'?X.SPECS[cores[k]]:cores[k],m0=measure(X,base),L=m0.L;
  m0.spec.parts.forEach((p,i)=>{const ks=X.paramsFor(p.kind,p.style);
    for(const [key,by] of [['y',L],['x',L*0.5],['z',L*0.8]]){if(ks.indexOf(key)<0||typeof p[key]!=='number')continue;
      const sp=JSON.parse(JSON.stringify(base));sp.parts[i]=Object.assign({},m0.spec.parts[i],{[key]:p[key]+by});
      let m;try{m=measure(X,sp);}catch(e){fail(base.id,p.kind,key+'+'+by.toFixed(2),'threw: '+e.message);continue;}
      moved++;for(const o of m.off)if(o.gap>(m.spec.parts[o.part].kind==='mouth'?MOUTH:BOUND)){const q=m.spec.parts[o.part];fail(base.id+' ('+k+')',q.kind+':'+(q.style||''),'with '+p.kind+'.'+key+' +'+by.toFixed(2)+' m, off by '+(100*o.gap).toFixed(1)+'%');}}});}
// the measure sees what the seat mends
X.SEAT.on=false;{const m=measure(X,X.SPECS.stone);if(!m.off.some(o=>o.gap>0.1))fail('stone','without the seat its eyes should be off its body'); /* the hose's tail fan to v11.NNN: the plated hose's is set on its last plate, and is on the body without the seat */
  const d=measure(X,X.SPECS.darter),i=d.spec.parts.findIndex(p=>p.kind==='eyes');if(!(d.sunk[i]*2>d.n[i]))fail('darter','without the seat its eyes should be sunk');}X.SEAT.on=true;
console.log('seat: '+n+' species at rest, every cluster within '+(100*BOUND)+'% of its body and no species\' eyes mostly sunk; '+moved+' parts thrown off a body of each core and back on it');
if(bad.length){console.log('SEAT FAILED '+bad.length+'\n  '+bad.slice(0,40).join('\n  '));process.exit(1);}
console.log('OK');
