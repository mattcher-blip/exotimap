import { register } from 'node:module'
register('./alias-loader.mjs', import.meta.url)
const { fruitMemoryPool } = await import('../lib/fruitMemoryPool.ts')
const pool = fruitMemoryPool()
console.log('pool', pool.length)
console.log(pool.map((p) => p.scientificName).join('\n'))
