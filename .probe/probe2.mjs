import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { layoutTree, openingRide, streetRoute } = await import('../lib/cladogram-layout.ts');
const { taxonById } = await import('../lib/cladogramData.ts');
const m = layoutTree(new Set(), 'myrtaceae', { leaf:0.5, crown:1.38, time:1.22 });
const pts = openingRide(m, 'myrtaceae');
console.log('openingRide points:', pts.length);
if (pts.length) {
  console.log('first', pts[0], 'last', pts[pts.length-1]);
  // which node is nearest first point
  let best=null,bd=1e9;
  for (const n of m.nodes){const d=Math.hypot(n.x-pts[0].x,n.y-pts[0].y); if(d<bd){bd=d;best=n;}}
  console.log('tip node:', best?.id, best?.name, 'rank', best?.rank, 'tip', best?.tip, 'y', best?.y);
  best=null;bd=1e9;
  for (const n of m.nodes){const d=Math.hypot(n.x-pts[pts.length-1].x,n.y-pts[pts.length-1].y); if(d<bd){bd=d;best=n;}}
  console.log('end node:', best?.id, best?.name, 'rank', best?.rank, 'y', best?.y);
}
const fam = m.nodes.find(n=>n.id==='myrtaceae');
console.log('family y', fam?.y);
const tips = m.nodes.filter(n=>n.tip).sort((a,b)=>a.y-b.y).slice(0,8);
for (const t of tips) console.log('top tip:', t.id, t.name, 'y='+t.y.toFixed(0));
