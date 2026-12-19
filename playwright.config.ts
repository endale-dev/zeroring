import {defineConfig} from '@playwright/test'
const proof = process.env.PROOF === '1'
export default defineConfig({
 testDir:'tests', testMatch:proof?['proof.spec.ts','adapters.spec.ts','worker.spec.ts','flags.spec.ts','memory.spec.ts','io.spec.ts','debug.spec.ts','examples.spec.ts','safety.spec.ts']:'browser.spec.ts',
 workers:1, timeout:60000,
 use:{baseURL:'http://127.0.0.1:4173',channel:process.env.CHROME || undefined},
 webServer:{command:'sirv '+(proof?'public':'.output/public')+' --port 4173 --host 127.0.0.1',port:4173}
})
