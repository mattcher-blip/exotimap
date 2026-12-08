import { register } from 'node:module';
register('./alias-loader.mjs', import.meta.url);
const { TAXA } = await import('../lib/cladogramData.ts');
const species = TAXA.filter(t=>t.rank==='species' && !t.remainder);
const genera = TAXA.filter(t=>t.rank==='genus');
const tipGenera = genera.filter(g=>!TAXA.some(t=>t.parentId===g.id && t.rank!=='clade'));
console.log('total taxa', TAXA.length, 'species', species.length, 'genera', genera.length);
const ranks={}; for(const t of TAXA) ranks[t.rank]=(ranks[t.rank]||0)+1;
console.log(ranks);
