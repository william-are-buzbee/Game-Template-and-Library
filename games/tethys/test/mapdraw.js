// test/mapdraw.js — map.js's look as functions (v11.133, split out of map.js so test/earth.js draws Earth's archipelagos exactly as it draws
// the world): the colours by height, the north-west light, the contours. H is a (W+2)² grid of heights (a one-pixel ring for the shade), M metres
// a pixel; `oxy` (optional) the contour drawn red, the oxygen minimum's top in map.js
const BANDS=[[3000,[0.941,0.941,0.941]],[1200,[0.431,0.373,0.275]],[300,[0.471,0.588,0.314]],[0,[0.784,0.745,0.51]],[-0.01,[0.667,0.882,0.863]],[-60,[0.431,0.784,0.843]],[-200,[0.275,0.627,0.784]],[-600,[0.157,0.431,0.686]],[-1200,[0.098,0.275,0.549]],[-2000,[0.059,0.157,0.392]],[-4000,[0.031,0.078,0.235]]]; // the colour by height, highest first: sand to green lowland to brown to pale, the sea pale to dark blue (v11.287; src/worldmap.js WMAP_BANDS)
const SUN=[Math.sin(35*Math.PI/180),Math.cos(35*Math.PI/180)*Math.SQRT1_2]; // the light from the north-west, 35° up (src/worldmap.js WMAP_SUN)
function bandCol(h){if(h>=BANDS[0][0])return BANDS[0][1];for(let k=1;k<BANDS.length;k++){if(h>=BANDS[k][0]){const a=BANDS[k-1][1],b=BANDS[k][1],t=(BANDS[k-1][0]-h)/(BANDS[k-1][0]-BANDS[k][0]);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}}return BANDS[BANDS.length-1][1];}
function relief(H,W,M,CONT,oxy){const N=W+2,img=Buffer.alloc(W*W*3);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const k=(y+1)*N+(x+1),h=H[k];
    const dzdx=(H[k+1]-H[k-1])/(2*M),dzdz=(H[k+N]-H[k-N])/(2*M); // the shade: light from the north-west, 35° up (v11.287; a lower light to v11.286)
    const sh=0.35+0.75*Math.max(0,Math.min(1,(SUN[0]+SUN[1]*(dzdx+dzdz))/Math.sqrt(1+dzdx*dzdx+dzdz*dzdz)));
    let c=bandCol(h).map(v=>v*sh);
    // contours: a band crossed between this pixel and its right or lower neighbour
    const hr=H[k+1],hd=H[k+N];for(const cv of CONT){if((h-cv)*(hr-cv)<0||(h-cv)*(hd-cv)<0){const w=cv===oxy?0.35:cv===0?0.6:0.5;c=c.map(v=>v*(1-w)+(cv===oxy?0.6:0.95)*w);if(cv===oxy)c[0]+=0.15;}}
    const o=(y*W+x)*3;img[o]=Math.min(255,c[0]*255);img[o+1]=Math.min(255,c[1]*255);img[o+2]=Math.min(255,c[2]*255);}
  return img;}
module.exports={BANDS,bandCol,relief};
