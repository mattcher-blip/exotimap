import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { layoutTree, openingRide } = await import('../lib/cladogram-layout.ts');
const { taxonById } = await import('../lib/cladogramData.ts');
// globe mode: layoutTree(collapsed, focusId, undefined)
const m = layoutTree(new Set(), 'myrtaceae');
const pts = openingRide(m, 'myrtaceae');
console.log('globe-model openingRide points:', pts.length);
if (pts.length) {
  let best=null,bd=1e9;
  for (const n of m.nodes){const d=Math.hypot(n.x-pts[0].x,n.y-pts[0].y); if(d<bd){bd=d;best=n;}}
  console.log('start node:', best?.id, best?.name, 'rank', best?.rank, 'y', best?.y?.toFixed(0));
  best=null;bd=1e9;
  const lp = pts[pts.length-1];
  for (const n of m.nodes){const d=Math.hypot(n.x-lp.x,n.y-lp.y); if(d<bd){bd=d;best=n;}}
  console.log('end node:', best?.id, best?.name, 'rank', best?.rank);
}
// top 10 tips by y
const tips = m.nodes.filter(n=>n.tip&&!n.remainder&&n.y < (m.nodes.find(n=>n.id==='myrtaceae')?.y ?? 0)-80).sort((a,b)=>a.y-b.y).slice(0,10);
for (const t of tips) console.log('tip:', t.name, 'y='+t.y.toFixed(0));
