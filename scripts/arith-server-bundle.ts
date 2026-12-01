// Bundles the arithmetic chapter generators (src/lib/arithmetic + the Quant template generators they use) into ONE plain JS
// module the serverless API can import, because the API is JavaScript and cannot import the app's TypeScript sources directly.
// The server uses it to re-create a practice question before putting it in the shared bank, so a browser can never insert
// question text of its own. Shared by build-arith-server.ts (writes the file) and verify-arithmetic.ts (checks it is up to date).
// (esbuild is already in node_modules as part of tsx.)
import { build } from 'esbuild'
import { join } from 'node:path'

export const OUT_FILE = join(process.cwd(), 'api', '_lib', 'arithGen.generated.js')

const BANNER = `// GENERATED FILE: do not edit. Rebuild with \`npm run build:arith-server\` after changing anything in src/lib/arithmetic or
// src/lib/mocks/quant. It is the arithmetic chapter generators (src/lib/arithmetic/chapters.ts) bundled for the serverless API.
`

export async function bundleArithServer(): Promise<string> {
  const result = await build({
    entryPoints: [join(process.cwd(), 'src', 'lib', 'arithmetic', 'chapters.ts')],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    write: false,
    legalComments: 'none',
    logLevel: 'silent',
  })
  return BANNER + result.outputFiles[0].text
}
