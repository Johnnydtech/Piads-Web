import ts from 'typescript'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const root=resolve(dirname(new URL(import.meta.url).pathname),'..')
const cache=new Map()
export function loadTs(file) {
  const path=resolve(root,file)
  if(cache.has(path))return cache.get(path).exports
  const module={exports:{}};cache.set(path,module)
  const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText
  const localRequire=name=>name.startsWith('.')?loadTs(resolve(dirname(path),name.replace(/\.ts$/,'')+'.ts')):name.startsWith('@/')?loadTs(name.slice(2)+'.ts'):require(name)
  new Function('require','module','exports',code)(localRequire,module,module.exports)
  return module.exports
}
