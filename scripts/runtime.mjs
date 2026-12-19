import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
const out='public/runtime/'
mkdirSync(out,{recursive:true})
for(const [name, path, factory] of [
  ['nasm','public/nasm/nasm.js','createNasm'],
  ['unicorn','node_modules/@alexaltea/unicorn-js/dist/unicorn_x86.js','MUnicorn'],
  ['capstone','node_modules/@alexaltea/capstone-js/dist/capstone.js','MCapstone']
]){
 // Emscripten emits classic scripts. Expose the factory to a module worker.
 writeFileSync(out+name+'.js',readFileSync(path,'utf8')+'\nexport default '+factory+';\n')
 if(name!=='nasm')copyFileSync('node_modules/@alexaltea/'+name+'-js/LICENSE',out+name+'-LICENSE.txt')
}
copyFileSync('node_modules/@alexaltea/capstone-js/dist/capstone.wasm',out+'capstone.wasm')
