// Writes api/_lib/arithGen.generated.js (see arith-server-bundle.ts).  Run:  npm run build:arith-server
import { writeFileSync } from 'node:fs'
import { bundleArithServer, OUT_FILE } from './arith-server-bundle'

const code = await bundleArithServer()
writeFileSync(OUT_FILE, code)
console.log(`wrote ${OUT_FILE} (${Math.round(code.length / 1024)} KB)`)
