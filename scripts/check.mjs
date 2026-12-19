import {build} from 'esbuild'
for(const [file,name] of [['tests/adapters.ts','check'],['engine/worker.ts','worker']]){
 if(name==='worker'&&!process.env.WORKER)continue
 await build({entryPoints:[file],bundle:true,format:'esm',outfile:'public/runtime/'+name+'.js'})
}
