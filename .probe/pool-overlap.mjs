import { readFileSync } from 'node:fs'
const data = readFileSync('lib/cladogramData.ts', 'utf8') + readFileSync('lib/familyFans.ts', 'utf8')
const files = readFileSync('lib/fruitMemoryPool.ts', 'utf8')
const names = [...files.matchAll(/"([^"]+)":\s*"/g)]
  .map((m) => m[1])
  .filter((n) => n.includes(' ') && /^[A-Z]/.test(n))
const hit = names.filter((n) => data.includes(`"${n}"`) || data.includes(n))
console.log('commons species', names.length)
console.log('present in cladogram sources', hit.length)
console.log(hit.join('\n'))
