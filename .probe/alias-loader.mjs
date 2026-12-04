import { pathToFileURL } from 'node:url';
const root = pathToFileURL(process.cwd() + '/');
export async function resolve(specifier, context, next) {
  if (specifier.startsWith('@/')) {
    const rest = specifier.slice(2);
    const rel = rest.startsWith('lib/') ? rest.slice(4) : rest;
    return next(new URL('lib/' + rel + '.ts', root).href, context);
  }
  return next(specifier, context);
}
