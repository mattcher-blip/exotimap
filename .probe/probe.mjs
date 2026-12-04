import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { layoutTree } = await import('../lib/cladogram-layout.ts');
const { TAXA } = await import('../lib/cladogramData.ts');
const families = TAXA.filter(t=>t.rank==='family').map(f=>f.id);
for (const fid of families) {
  const m = layoutTree(new Set(), fid, { leaf:0.5, crown:1.38, time:1.22 });
  const fam = m.nodes.find(n=>n.id===fid);
  const nodes = m.nodes.length, tips = m.nodes.filter(n=>n.tip).length;
  const genera = m.nodes.filter(n=>n.rank==='genus').length;
  console.log(fid.padEnd(20), 'nodes='+String(nodes).padStart(4), 'tips='+String(tips).padStart(4), 'genera='+String(genera).padStart(3), 'leafGap='+m.leafGap, 'minY='+m.minY.toFixed(0),'maxY='+m.maxY.toFixed(0));
}
