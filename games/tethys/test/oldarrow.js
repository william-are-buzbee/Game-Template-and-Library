// test/oldarrow.js — the arrow as it was to v11.497 (v11.506 gave it a body of cups and two jointed arms): a mantle and eight arms on a ring. Every save, line and
// body of the person's own made from it still holds this, and builds as it did; the tests that ask about such an arrow use it here.
'use strict';
module.exports={
  id:'arrow',clade:'ringmouths',size:1.0,s:1.1,coat:'arrow',
  core:{kind:'mantle',L:1.1,R:0.25,beat:[1.8,0.45]},
  parts:[
    {kind:'ridge'},{kind:'eyes',style:'collar',n:8,r:0.0145},{kind:'eyes',style:'cluster',n:3,r:0.034},{kind:'mouth',style:'beak'},{kind:'skirt'},
    {kind:'arms',style:'jet',each:[{phi:-0.55,len:1.35,w:0.95,mirror:true},{phi:-1.3,len:0.5,w:1.7,sp:0.7,mirror:true},{phi:-2.05,len:0.5,w:1.7,sp:0.7,mirror:true},{phi:-2.9,len:0.5,w:1.4,sp:-0.15,mirror:true}],n:8,len:0.8,w:0.08,segs:3,ks:80,damp:10}
  ],
  behaviour:{role:'hunter'}
};
