import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { layoutTree, openingRide, streetRoute } = await import('../lib/cladogram-layout.ts');
for (const spacing of [undefined, { leaf:0.5, crown:1.38, time:1.22 }]) {
  const m = layoutTree(new Set(), 'myrtaceae', spacing);
  const fam = m.nodes.find(n=>n.id==='myrtaceae');
  console.log('--- spacing', JSON.stringify(spacing), 'family x,y=', fam.x.toFixed(0), fam.y.toFixed(0));
  const tips = m.nodes.filter(n=>n.tip && !n.remainder && n.y < fam.y - 80);
  tips.sort((a,b)=> a.y-b.y || Math.abs(a.x-fam.x)-Math.abs(b.x-fam.x));
  for (const t of tips.slice(0,5)) console.log('  cand:', t.id, t.name, 'x='+t.x.toFixed(0),'y='+t.y.toFixed(0),'distX='+Math.abs(t.x-fam.x).toFixed(0));
  const pts = openingRide(m,'myrtaceae');
  console.log('  ride pts', pts.length, 'first', pts[0]?.x.toFixed(0), pts[0]?.y.toFixed(0));
}
