import { readFileSync } from 'fs'
import { parsePuzzle } from '../../src/lib/puzzleSolver/parse'
import { Ctx } from '../../src/lib/puzzleSolver/core'
import { enumerate } from '../../src/lib/puzzleSolver/engine'
const r: any = parsePuzzle(readFileSync(process.argv[2], 'utf8'))
console.log(JSON.stringify(r.errors), JSON.stringify(r.warnings), JSON.stringify(r.unparsed))
if (r.puzzle) { const cx = new Ctx(r.puzzle); console.log(r.puzzle.axis, r.puzzle.n, 'dirCat', r.puzzle.dirCat, JSON.stringify(r.puzzle.people)); r.puzzle.clues.forEach((c: any, i: number) => console.log(i + 1, c.text.slice(0,70), '=>', c.atoms.map((a: any) => cx.describeAtom(a)).join(' ; ')))
 const e = enumerate(r.puzzle, 50); console.log('sols', e.sols.length, e.complete)
 for (const s of e.sols.slice(0, 3)) console.log(r.puzzle.people.map((n: string, i: number) => ({ n, p: s.pos[i], d: s.val[r.puzzle.dirCat][i] })).sort((a: any, b: any) => a.p - b.p).map((o: any) => `${o.n}${o.d === 0 ? '↑' : '↓'}`).join(' ')) }
