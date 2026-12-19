import {test,expect} from '@playwright/test'
test('NASM to bounded x86-64 execution',async({page})=>{
 await page.goto('/nasm/nasm.js')
 for(const path of ['public/nasm/nasm.js','node_modules/@alexaltea/unicorn-js/dist/unicorn_x86.js','node_modules/@alexaltea/capstone-js/dist/capstone.js','tests/proof.js']) await page.addScriptTag({path})
 const result = await page.evaluate('prove()') as {bytes:number[],trace:[number,string][],decoded:string[],memory:number[]}
 expect(result.bytes.slice(0,2)).toEqual([72,184])
 expect(result.trace[1]).toEqual([0x40000d,'fedcba9876543211'])
 expect(result.trace[3]).toEqual(result.trace[2])
 expect(result.memory).toEqual([17,50,84,118,152,186,220,254])
 expect(result.decoded).toEqual(['movabs','inc','mov','jmp'])
})
