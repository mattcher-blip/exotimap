import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { layoutTree, openingRide, streetRoute, lineageOf } = await import('../lib/cladogram-layout.ts');
const { taxonById } = await import('../lib/cladogramData.ts');
// Simulate EXACT app initial state for both modes
for (const [label, spacing] of [['globe', undefined], ['tree', {leaf:0.5,crown:1.38,time:1.22}]]) {
  const m = layoutTree(new Set(), 'myrtaceae', spacing);
  const fam = m.nodes.find(n=>n.id==='myrtaceae');
  const tips = m.nodes.filter(n=>n.tip && !n.remainder && n.y < fam.y - 80);
  tips.sort((a,b)=> a.y-b.y || Math.abs(a.x-fam.x)-Math.abs(b.x-fam.x));
  console.log(label, 'minY=', tips[0]?.y.toFixed(1), 'pick=', tips[0]?.id, tips[0]?.name);
  const sameY = tips.filter(t=>Math.abs(t.y-tips[0].y)<0.01);
  console.log('  tips at minY:', sameY.length, 'x range', Math.min(...sameY.map(t=>t.x)).toFixed(0), '-', Math.max(...sameY.map(t=>t.x)).toFixed(0), 'famX', fam.x.toFixed(0));
  // nearest-x tip overall
  const near = [...tips].sort((a,b)=>Math.abs(a.x-fam.x)-Math.abs(b.x-fam.x))[0];
  console.log('  nearest-x tip:', near.id, near.name, 'x='+near.x.toFixed(0),'y='+near.y.toFixed(0));
}
// where is syzygium-cumini in myrtaceae layout?
const m = layoutTree(new Set(), 'myrtaceae');
const cum = m.nodes.find(n=>n.id==='syzygium-cumini');
console.log('cumini node:', cum ? `x=${cum.x.toFixed(0)} y=${cum.y.toFixed(0)} tip=${cum.tip}` : 'ABSENT');
const tips = m.nodes.filter(n=>n.tip&&!n.remainder&&n.y<m.nodes.find(n=>n.id==='myrtaceae').y-80);
console.log('cumini is tip?', cum?.tip, 'in tips?', tips.some(t=>t.id==='syzygium-cumini'));
