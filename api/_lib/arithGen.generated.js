// GENERATED FILE: do not edit. Rebuild with `npm run build:arith-server` after changing anything in src/lib/arithmetic or
// src/lib/mocks/quant. It is the arithmetic chapter generators (src/lib/arithmetic/chapters.ts) bundled for the serverless API.
// src/lib/mocks/rng.ts
function createRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const shuffle = (arr2) => {
    const out = arr2.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return {
    next,
    int,
    pick: (arr2) => arr2[int(0, arr2.length - 1)],
    shuffle,
    sample: (arr2, n) => shuffle(arr2).slice(0, n),
    chance: (p) => next() < p
  };
}

// src/lib/mocks/options.ts
var NONE_OF_THESE = "None of these";
function numericValue(s) {
  const cleaned = s.replace(/[,%₹\s]|Rs\.?/g, "").replace("\u2212", "-");
  if (cleaned === "" || !/^-?\d*\.?\d+$/.test(cleaned)) return null;
  return Number(cleaned);
}
function buildOptions(rng, correct, distractors, init = {}) {
  const correctKey = correct.trim();
  const seen = /* @__PURE__ */ new Set([correctKey, NONE_OF_THESE]);
  const pool = [];
  for (const d of distractors) {
    const k = d.trim();
    if (k === "" || seen.has(k)) continue;
    seen.add(k);
    pool.push(k);
  }
  if (pool.length < 4) throw new Error(`buildOptions: need at least 4 distinct distractors, got ${pool.length} for "${correct}"`);
  const useNone = init.noneProb !== void 0 && rng.chance(init.noneProb);
  const noneIsCorrect = useNone && rng.chance(0.5);
  const shuffled = rng.shuffle(pool);
  let body;
  if (!useNone) body = [correctKey, ...shuffled.slice(0, 4)];
  else if (noneIsCorrect) body = shuffled.slice(0, 4);
  else body = [correctKey, ...shuffled.slice(0, 3)];
  const values = body.map(numericValue);
  if (init.sort && values.every((v) => v !== null)) {
    const dir = init.sort === "asc" ? 1 : -1;
    body = body.map((text, i) => ({ text, v: values[i] })).sort((a, b) => (a.v - b.v) * dir).map((x) => x.text);
  } else {
    body = rng.shuffle(body);
  }
  const options = useNone ? [...body, NONE_OF_THESE] : body;
  const answer = noneIsCorrect ? 4 : options.indexOf(correctKey);
  return { options, answer, answerIsNone: noneIsCorrect };
}
function answerLine(built, correct) {
  const letter = "ABCDE"[built.answer];
  if (built.answerIsNone) return `Correct answer: (${letter}) ${NONE_OF_THESE} \u2014 the correct value, ${correct}, is not among the options.`;
  return `Correct answer: (${letter}) ${correct}`;
}
function fmtNum(n, decimals = 2) {
  const r = Number(n.toFixed(decimals));
  return Object.is(r, -0) ? "0" : String(r);
}

// src/lib/mocks/quant/util.ts
var Reject = class extends Error {
};
function need(cond, why = "rejected") {
  if (!cond) throw new Reject(why);
}
function ensure(cond, msg) {
  if (!cond) throw new Error(`SELF-CHECK FAILED: ${msg}`);
}
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
function lcm(a, b) {
  return a / gcd(a, b) * b;
}
function F(n, d = 1) {
  if (d === 0 || !Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new Reject("bad fraction");
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}
var fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
var fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
var fmul = (a, b) => F(a.n * b.n, a.d * b.d);
var fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
var feq = (a, b) => a.n === b.n && a.d === b.d;
var fval = (a) => a.n / a.d;
var fint = (a) => a.d === 1;
function terminating(f2, maxDec) {
  return 10 ** maxDec % f2.d === 0;
}
function decStr(f2, maxDec = 2) {
  need(terminating(f2, maxDec), "non-terminating");
  const scaled = f2.n * 10 ** maxDec / f2.d;
  return fmtNum(scaled / 10 ** maxDec, maxDec);
}
function decOf(f2) {
  return f2.d === 1 ? 0 : 10 % f2.d === 0 ? 1 : 2;
}
function fracStr(f2) {
  return f2.d === 1 ? String(f2.n) : `${f2.n}/${f2.d}`;
}
function ratioStr(...xs) {
  const g = xs.reduce((a, b) => gcd(a, b), 0) || 1;
  return xs.map((x) => x / g).join(" : ");
}
var NAMES = ["Ramesh", "Suresh", "Mahesh", "Anil", "Sunil", "Rohit", "Amit", "Vikas", "Deepak", "Kiran", "Rahul", "Manoj", "Sanjay", "Ajay", "Vijay", "Nitin", "Arun", "Pooja", "Neha", "Priya", "Anita", "Sunita", "Meena", "Rekha", "Kavita", "Divya", "Sneha", "Ritu", "Seema", "Geeta", "Varun", "Tarun", "Harish", "Gopal", "Naveen", "Mohan", "Sohan", "Lalit", "Ashok", "Dinesh"];
function pickNames(rng, n) {
  return rng.sample(NAMES, n);
}
var MEN = ["Ramesh", "Suresh", "Mahesh", "Anil", "Sunil", "Rohit", "Amit", "Vikas", "Deepak", "Kiran", "Rahul", "Manoj", "Sanjay", "Ajay", "Vijay", "Nitin", "Arun", "Varun", "Tarun", "Harish", "Gopal", "Naveen", "Mohan", "Sohan", "Lalit", "Ashok", "Dinesh"];
function pickMen(rng, n) {
  return rng.sample(MEN, n);
}
function rstep(rng, min, max, step) {
  const lo = Math.ceil(min / step);
  const hi = Math.floor(max / step);
  need(hi >= lo, "empty range");
  return rng.int(lo, hi) * step;
}
var inr = (n) => `\u20B9${n}`;
function roundTo(x, dec) {
  return Number(x.toFixed(dec));
}
var disp = (s) => s.replace(/^-/, "\u2212");
function fact(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
function choose(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
  return Math.round(r);
}
function stepify(why, answerText) {
  if (/^Step 1:/.test(why)) return why;
  const lines = why.split("\n").map((l) => l.trim().replace(/([^.])\.$/, "$1")).filter(Boolean);
  if (lines.length === 1) lines.splice(0, 1, ...splitChain(lines[0]));
  return [...lines.map((l, i) => `Step ${i + 1}: ${l}`), `Step ${lines.length + 1}: Answer = ${answerText}`].join("\n");
}
function splitChain(line) {
  if (/[;\n]/.test(line)) return [line];
  const p = line.split(" = ");
  if (p.length < 3) return [line];
  const out = [`${p[0]} = ${p[1]}`];
  const formulaFirst = /[A-Za-zπ]{2,}/.test(p[1].replace(/\b(mod|of)\b/g, ""));
  let from = 2;
  if (formulaFirst && p.length === 3) {
    out.push(`Hence ${p[0]} = ${p[2]}`);
    return out;
  }
  if (formulaFirst) {
    out.push(`Putting in the values: ${p[0]} = ${p[2]}`);
    from = 3;
  }
  for (let i = from; i < p.length; i++) out.push(`Simplifying: ${p[i - 1]} = ${p[i]}`);
  return out;
}
function niceStep(x) {
  const p = 10 ** Math.floor(Math.log10(x));
  const m = x / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
function exactNumStr(x, dec) {
  if (typeof x !== "number") return decStr(x, dec);
  const scaled = x * 10 ** dec;
  need(Number.isFinite(x) && Math.abs(scaled - Math.round(scaled)) < 1e-6, "answer not representable");
  return fmtNum(x, dec);
}
function numQ(rng, o) {
  const dec = o.dec ?? 0;
  const pre = o.pre ?? "";
  const post = o.post ?? "";
  const ansS = exactNumStr(o.ans, dec);
  const ansV = typeof o.ans === "number" ? o.ans : fval(o.ans);
  const seen = /* @__PURE__ */ new Set([ansS]);
  const step = 10 ** -dec;
  const below = [];
  const above = [];
  const push = (x) => {
    if (!Number.isFinite(x)) return;
    const v = roundTo(x, dec);
    if (ansV > 0 && v <= 0 && !o.allowNeg) return;
    if (Math.abs(v) > 1e9) return;
    const s = fmtNum(v, dec);
    if (seen.has(s)) return;
    seen.add(s);
    (v < ansV ? below : above).push({ v, s });
  };
  for (const w of rng.shuffle(o.wrong ?? [])) push(typeof w === "number" ? w : fval(w));
  const mistakeBelow = below.length;
  const mistakeAbove = above.length;
  let guard = 0;
  const rels = [0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5];
  const unit = Math.max(step, niceStep(Math.max(step, Math.abs(ansV) * 0.06)));
  while ((below.length < 8 || above.length < 8) && guard++ < 600) {
    const sgn2 = below.length < 8 && (above.length >= 8 || rng.chance(0.5)) ? -1 : 1;
    const mag2 = Math.max(step, Math.abs(ansV) * rng.pick(rels));
    const bump = rng.chance(0.55) ? unit * rng.int(1, 5) : mag2;
    push(ansV + sgn2 * bump);
  }
  need(below.length + above.length >= 4, "not enough distractors");
  const useNone = o.none !== void 0 && rng.chance(o.none);
  const noneCorrect = useNone && rng.chance(0.5);
  const slots = useNone ? 4 : 5;
  const layoutAsc = (o.sort ?? (rng.chance(0.55) ? "asc" : "none")) === "asc";
  const sep = Math.max(step, Math.abs(ansV) * 0.02);
  const pickSide = (arr2, nMist, k, taken) => {
    const ordered = [...rng.shuffle(arr2.slice(0, nMist)), ...rng.shuffle(arr2.slice(nMist))];
    const out = [];
    for (const c of ordered) {
      if (out.length === k) break;
      if (taken.every((t) => Math.abs(t - c.v) >= sep - 1e-9)) {
        out.push(c.s);
        taken.push(c.v);
      }
    }
    return out.length === k ? out : null;
  };
  let body = [];
  if (noneCorrect) {
    const t = rng.int(Math.max(0, 4 - above.length), Math.min(4, below.length));
    const taken = [];
    const lo = pickSide(below, mistakeBelow, t, taken);
    const hi = pickSide(above, mistakeAbove, 4 - t, taken);
    need(lo !== null && hi !== null, "options too close together");
    body = [...lo, ...hi];
    body = layoutAsc ? body.sort((x, y) => Number(x) - Number(y)) : rng.shuffle(body);
  } else {
    const lo = Math.max(0, slots - 1 - above.length);
    const hi = Math.min(slots - 1, below.length);
    need(lo <= hi, "cannot place distractors");
    const t = rng.int(lo, hi);
    const taken = [ansV];
    const lows = pickSide(below, mistakeBelow, t, taken);
    const highs = pickSide(above, mistakeAbove, slots - 1 - t, taken);
    need(lows !== null && highs !== null, "options too close together");
    const items = [ansS, ...lows, ...highs];
    body = layoutAsc ? items.sort((x, y) => Number(x) - Number(y)) : rng.shuffle(items);
  }
  need(new Set(body).size === body.length, "duplicate options");
  const dispOpt = (s) => pre + disp(s) + (s === "1" && /^ [a-z]+s$/.test(post) ? post.slice(0, -1) : post);
  const options = [...body.map(dispOpt), ...useNone ? [NONE_OF_THESE] : []];
  const answer = noneCorrect ? 4 : body.indexOf(ansS);
  need(answer >= 0, "answer lost");
  const line = answerLine({ options, answer, answerIsNone: noneCorrect }, dispOpt(ansS));
  return { topic: o.topic, stem: o.stem, options, answer, explanation: `${stepify(o.why, dispOpt(ansS))}
${line}` };
}
function nq(rng, topic, stem, ans, wrong, why, o = {}) {
  const a = typeof ans === "number" ? F(Math.round(ans * 1e3), 1e3) : ans;
  need(terminating(a, 2), "answer not a clean decimal");
  return numQ(rng, { topic, stem, ans: a, dec: decOf(a), wrong, why, pre: o.pre, post: o.post, none: o.none === null ? void 0 : o.none ?? 0.15, sort: o.sort, allowNeg: o.allowNeg });
}
function strQ(rng, o) {
  need(new Set(o.wrong.filter((w) => w !== o.correct)).size >= 4, "not enough distinct text distractors");
  const built = buildOptions(rng, o.correct, o.wrong, { noneProb: o.none });
  return { topic: o.topic, stem: o.stem, options: built.options, answer: built.answer, explanation: `${stepify(o.why, o.correct)}
${answerLine(built, o.correct)}` };
}
function fixedQ(topic, stem, options, answer, why) {
  return { topic, stem, options, answer, explanation: `${why}
${answerLine({ options, answer, answerIsNone: false }, options[answer])}` };
}

// src/lib/mocks/quant/arith1.ts
var P = (n) => F(n);
var cx = (n) => n === 1 ? "x" : `${n}x`;
var pc = (n) => typeof n === "number" ? String(n) : decStr(n, 2);
var CHANGES = [10, 20, 25, 30, 40, 50];
function pctChain(rng, d) {
  const x = rng.pick(CHANGES);
  const y = rng.pick(CHANGES);
  const N = rstep(rng, d === "hard" ? 400 : 200, d === "hard" ? 3e3 : 1500, 100);
  const step1 = fdiv(fmul(P(N), P(100 + x)), P(100));
  const fin = fdiv(fmul(step1, P(100 - y)), P(100));
  ensure(feq(fin, fdiv(P(N * (100 + x) * (100 - y)), P(1e4))), "percentage chain mismatch");
  need(fint(step1) && fint(fin), "unclean chain");
  const form = rng.int(0, 2);
  if (form === 0) {
    return nq(rng, "percentage", `A number is first increased by ${x}% and then decreased by ${y}%. If the original number is ${N}, what is the resulting number?`, fin, [step1, N, fdiv(fmul(P(N), P(100 + x - y)), P(100))], `After ${x}% increase: ${N} \xD7 ${100 + x}/100 = ${pc(step1)}.
After ${y}% decrease: ${pc(step1)} \xD7 ${100 - y}/100 = ${pc(fin)}.`);
  }
  if (form === 1) {
    const net = fsub(fdiv(P((100 + x) * (100 - y)), P(100)), P(100));
    need(terminating(net, 2) && net.n !== 0, "net change unclean");
    const inc = net.n > 0;
    const mag2 = F(Math.abs(net.n), net.d);
    return nq(rng, "percentage", `The price of an article is first increased by ${x}% and then decreased by ${y}%. What is the net percentage ${inc ? "increase" : "decrease"} in the price?`, mag2, [x - y, Math.abs(x - y) + 1, fval(mag2) + 2, x + y], `Net change = ${x} \u2212 ${y} + (${x} \xD7 (\u2212${y}))/100 = ${decStr(net, 2).replace("-", "\u2212")}%.
Overall factor = ${100 + x}/100 \xD7 ${100 - y}/100 = ${pc(fdiv(P((100 + x) * (100 - y)), P(1e4)))}.`, { post: "%" });
  }
  return nq(rng, "percentage", `A number is increased by ${x}% and the result is then decreased by ${y}%. If the final number is ${pc(fin)}, what was the original number?`, N, [fin, fdiv(P(N), P(2)), fmul(P(N), P(2)), fdiv(fmul(fin, P(100)), P(100 + x))], `Original \xD7 ${100 + x}/100 \xD7 ${100 - y}/100 = ${pc(fin)}.
Original = ${pc(fin)} \xD7 100/${100 + x} \xD7 100/${100 - y} = ${N}.`);
}
function pctElection(rng, d) {
  const p = rng.pick([55, 60, 65, 70, 75]);
  const invalid = d === "hard" || rng.chance(0.5) ? rng.pick([5, 8, 10, 12, 15, 20, 25]) : 0;
  const T2 = rstep(rng, 2e3, 2e4, 500);
  const V = T2 * (100 - invalid) / 100;
  need(Number.isInteger(V) && V * p % 100 === 0, "votes not integral");
  const win = V * p / 100;
  const lose = V - win;
  const W = win - lose;
  ensure(W === V * (2 * p - 100) / 100, "election margin mismatch");
  const form = rng.int(0, 2);
  const nm = pickNames(rng, 2);
  if (invalid === 0) {
    if (form === 2) return nq(rng, "percentage", `In an election between ${nm[0]} and ${nm[1]}, ${nm[0]} secured ${p}% of the total votes and won by ${W} votes. How many votes did ${nm[1]} get?`, lose, [win, W, V - lose + 100, fdiv(P(W), P(2))], `Margin = (${p} \u2212 ${100 - p})% of total = ${2 * p - 100}% of total = ${W}.
Total = ${W} \xD7 100/${2 * p - 100} = ${V}.
${nm[1]}'s votes = ${100 - p}% of ${V} = ${lose}.`);
    return nq(rng, "percentage", `In an election between two candidates, the winner got ${p}% of the total votes and won by ${W} votes. What was the total number of votes polled?`, V, [win, lose, W * 2, fdiv(P(W * 100), P(p))], `Margin = (${p} \u2212 ${100 - p})% = ${2 * p - 100}% of total votes = ${W}.
Total votes = ${W} \xD7 100/${2 * p - 100} = ${V}.`);
  }
  if (form === 2) return nq(rng, "percentage", `In an election between two candidates, ${invalid}% of the votes polled were invalid. The winner got ${p}% of the valid votes and won by ${W} votes. How many votes did the loser get?`, lose, [
    win,
    W,
    T2 - win,
    fdiv(P(W * 100), P(2 * p - 100))
    /* valid votes */
  ], `Margin = ${2 * p - 100}% of valid votes = ${W}, so valid votes = ${V}.
Loser's votes = ${100 - p}% of ${V} = ${lose}.`);
  return nq(rng, "percentage", `In an election between two candidates, ${invalid}% of the votes polled were invalid. The winning candidate got ${p}% of the valid votes and won by ${W} votes. What was the total number of votes polled?`, T2, [V, W * 4, fdiv(P(V * 100), P(100 + invalid)), win], `Margin = ${2 * p - 100}% of valid votes = ${W}, so valid votes = ${V}.
Valid votes are ${100 - invalid}% of the votes polled, so votes polled = ${V} \xD7 100/${100 - invalid} = ${T2}.`);
}
function pctPopulation(rng, d) {
  const r = rng.pick([5, 10, 20, 25]);
  const base = { 5: 400, 10: 100, 20: 25, 25: 16 };
  const P0 = rstep(rng, d === "hard" ? 8e3 : 4e3, d === "hard" ? 8e4 : 4e4, base[r] * (r === 25 ? 250 : r === 20 ? 40 : r === 5 ? 25 : 100));
  const city = rng.pick(["A town", "A village", "A city"]);
  const P1 = fdiv(fmul(P(P0), P(100 + r)), P(100));
  const P22 = fdiv(fmul(P1, P(100 + r)), P(100));
  need(fint(P1) && fint(P22), "population not integral");
  ensure(P22.n === P0 * (100 + r) * (100 + r) / 1e4, "population mismatch");
  if (rng.chance(0.5)) return nq(rng, "percentage", `The population of ${city.toLowerCase()} increases by ${r}% every year. If its present population is ${P0}, what will it be after two years?`, P22, [fadd(P(P0), fdiv(fmul(P(P0), P(2 * r)), P(100))), P1, fdiv(fmul(P(P0), P(100 - r)), P(100))], `After 1 year: ${P0} \xD7 ${100 + r}/100 = ${pc(P1)}.
After 2 years: ${pc(P1)} \xD7 ${100 + r}/100 = ${pc(P22)}.`);
  const dec = rng.pick([10, 20, 25]);
  const P32 = fdiv(fmul(P(P22.n), P(100 - dec)), P(100));
  if (!fint(P32)) return nq(rng, "percentage", `The population of ${city.toLowerCase()} increases by ${r}% every year. Its population two years ago was ${P0}. What is its present population?`, P22, [P1, fadd(P(P0), fdiv(fmul(P(P0), P(2 * r)), P(100)))], `After 1 year: ${P0} \xD7 ${100 + r}/100 = ${pc(P1)}
After 2 years: ${pc(P1)} \xD7 ${100 + r}/100 = ${pc(P22)}`);
  return nq(rng, "percentage", `${city} has a population of ${P0}. It increased by ${r}% in the first year and again by ${r}% in the second year. In the third year it decreased by ${dec}%. What is the population at the end of the third year?`, P32, [P22, fdiv(fmul(P(P0), P(100 - dec)), P(100)), P1], `Year 1: ${P0} \xD7 ${100 + r}/100 = ${pc(P1)}
Year 2: ${pc(P1)} \xD7 ${100 + r}/100 = ${pc(P22)}
Year 3: ${pc(P22)} \xD7 ${100 - dec}/100 = ${pc(P32)}`);
}
function pctMarks(rng, d) {
  const M = rstep(rng, 200, 1e3, 50);
  const x = rstep(rng, 25, 45, 5);
  const y = rstep(rng, x + 10, 60, 5);
  const pass = rstep(rng, M * (x + 5) / 100, M * (y - 5) / 100, 1);
  need(M * x % 100 === 0 && M * y % 100 === 0 && pass > M * x / 100 && pass < M * y / 100, "marks unsuitable");
  const f2 = pass - M * x / 100;
  const g = M * y / 100 - pass;
  const nm = pickNames(rng, 2);
  const form = rng.int(0, d === "hard" ? 2 : 1);
  const maxM = fdiv(P((f2 + g) * 100), P(y - x));
  ensure(maxM.n === M, "marks maximum mismatch");
  const stem = `In an examination, ${nm[0]} scored ${x}% marks and failed by ${f2} marks, while ${nm[1]} scored ${y}% marks and got ${g} marks more than the pass marks.`;
  if (form === 0) return nq(rng, "percentage", `${stem} What are the maximum marks of the examination?`, M, [pass, fdiv(P((f2 + g) * 100), P(y + x)), M + 100, M - 50], `(${y} \u2212 ${x})% of maximum = ${f2} + ${g} = ${f2 + g}.
Maximum = ${f2 + g} \xD7 100/${y - x} = ${M}.`);
  if (form === 1) return nq(rng, "percentage", `${stem} What are the pass marks?`, pass, [M, f2 + g, M * x / 100, M * y / 100], `(${y} \u2212 ${x})% of maximum = ${f2 + g}, so maximum = ${M}.
Pass marks = ${x}% of ${M} + ${f2} = ${M * x / 100} + ${f2} = ${pass}.`);
  return nq(rng, "percentage", `${stem} What is the pass percentage?`, F(pass * 100, M), [x, y, fval(F(pass * 100, M)) + 5, (x + y) / 2], `Maximum = ${f2 + g} \xD7 100/${y - x} = ${M}; pass marks = ${pass}.
Pass percentage = (${pass} \xF7 ${M}) \xD7 100 = ${decStr(F(pass * 100, M), 2)}%.`, { post: "%" });
}
function pctSalary(rng, d) {
  const a = rng.pick([10, 20, 25, 30, 40]);
  const b = rng.pick([10, 20, 25, 40, 50]);
  const c = rng.pick([10, 20, 25, 50]);
  const W = rstep(rng, 1e4, 8e4, 1e3);
  const w1 = fdiv(fmul(P(W), P(100 - a)), P(100));
  const w2 = fdiv(fmul(w1, P(100 - b)), P(100));
  const w3 = fdiv(fmul(w2, P(100 - c)), P(100));
  need(fint(w1) && fint(w2) && fint(w3), "salary chain unclean");
  const left = w3.n;
  ensure(feq(w3, fdiv(P(W * (100 - a) * (100 - b) * (100 - c)), P(1e6))), "salary chain mismatch");
  const nm = pickMen(rng, 1)[0];
  const three2 = d === "hard" || rng.chance(0.4);
  if (!three2) {
    return nq(rng, "percentage", `${nm} spends ${a}% of his monthly salary on rent and ${b}% of the remaining on food. If he is left with ${inr(w2.n)}, what is his monthly salary?`, W, [w1, w2.n * 2, fdiv(P(w2.n * 100), P(100 - a - b))], `Remaining after rent = ${100 - a}%; after food = ${100 - a}% \xD7 ${100 - b}% = ${pc(fdiv(P((100 - a) * (100 - b)), P(100)))}% of salary.
Salary = ${w2.n} \xF7 ${pc(fdiv(P((100 - a) * (100 - b)), P(1e4)))} = ${W}.`, { pre: "\u20B9" });
  }
  if (rng.chance(0.5)) return nq(rng, "percentage", `${nm} spends ${a}% of his monthly salary on rent, ${b}% of the remaining on food and ${c}% of the remaining on travel. If he is left with ${inr(left)}, what is his monthly salary?`, W, [w3.n * 2, w1, fdiv(P(left * 100), P(100 - a - b - c)), fdiv(P(left * 100), P(100 - c))], `Salary \xD7 ${100 - a}/100 \xD7 ${100 - b}/100 \xD7 ${100 - c}/100 = ${left}.
Salary = ${left} \xF7 ${pc(fdiv(P((100 - a) * (100 - b) * (100 - c)), P(1e6)))} = ${W}.`, { pre: "\u20B9" });
  const food = fdiv(fmul(w1, P(b)), P(100));
  return nq(rng, "percentage", `${nm} spends ${a}% of his monthly salary on rent, ${b}% of the remaining on food and ${c}% of the remaining on travel. If his monthly salary is ${inr(W)}, how much does he spend on food?`, food, [fmul(P(W), fdiv(P(b), P(100))), w1, fdiv(fmul(w2, P(c)), P(100))], `Salary after rent = ${inr(pc(w1))}.
Food = ${b}% of ${pc(w1)} = ${inr(pc(food))}.`, { pre: "\u20B9" });
}
function pctConsumption(rng) {
  if (rng.chance(0.5)) {
    const x = rng.pick([25, 60, 100, 150, 300, 400]);
    const ans2 = fdiv(P(100 * x), P(100 + x));
    need(terminating(ans2, 1), "unclean");
    const item2 = rng.pick(["sugar", "rice", "wheat", "cooking oil"]);
    ensure(feq(ans2, fsub(P(100), fdiv(P(1e4), P(100 + x)))), "consumption mismatch");
    return nq(rng, "percentage", `If the price of ${item2} increases by ${x}%, by what percent must a family reduce its consumption of ${item2} so that the expenditure remains unchanged?`, ans2, [x, fdiv(P(x), P(2)), 100 - x > 0 ? 100 - x : x + 10, fdiv(P(100 * x), P(100 - x > 0 ? 100 - x : x + 100))], `Reduction % = x/(100 + x) \xD7 100 = ${x}/${100 + x} \xD7 100 = ${decStr(ans2, 2)}%.`, { post: "%" });
  }
  const y = rng.pick([20, 50, 60, 75, 80, 37.5]);
  const yf = F(Math.round(y * 10), 10);
  const ans = fdiv(fmul(P(100), yf), fsub(P(100), yf));
  need(terminating(ans, 2), "unclean");
  const item = rng.pick(["petrol", "milk", "sugar", "tea"]);
  return nq(rng, "percentage", `The price of ${item} falls by ${pc(yf)}%. By what percent should a person increase its consumption so that the total expenditure remains the same?`, ans, [y, 100 - y, fdiv(fmul(P(100), yf), P(100)), fval(ans) + 10], `Increase % = y/(100 \u2212 y) \xD7 100 = ${pc(yf)}/${pc(fsub(P(100), yf))} \xD7 100 = ${decStr(ans, 2)}%.`, { post: "%" });
}
function pctMoreLess(rng) {
  const [a, b] = rng.pick([[25, 20], [60, 37.5], [100, 50], [150, 60], [300, 75], [400, 80]]);
  const nm = pickNames(rng, 2);
  const what = rng.pick(["income", "salary", "marks", "weight"]);
  if (rng.chance(0.5)) {
    return nq(rng, "percentage", `${nm[0]}'s ${what} is ${a}% more than ${nm[1]}'s ${what}. By what percent is ${nm[1]}'s ${what} less than ${nm[0]}'s ${what}?`, F(Math.round(b * 10), 10), [a, a / 2, 100 - a > 0 ? 100 - a : a - 50, b + 5], `Let ${nm[1]} = 100, then ${nm[0]} = ${100 + a}.
Less % = ${a}/${100 + a} \xD7 100 = ${b}%.`, { post: "%" });
  }
  return nq(rng, "percentage", `${nm[0]}'s ${what} is ${b}% less than ${nm[1]}'s ${what}. By what percent is ${nm[1]}'s ${what} more than ${nm[0]}'s ${what}?`, a, [b, 100 - b, b + 10, a / 2], `Let ${nm[1]} = 100, then ${nm[0]} = ${100 - b}.
More % = ${b}/${100 - b} \xD7 100 = ${a}%.`, { post: "%" });
}
function pctUnknown(rng, d) {
  const N = rstep(rng, 100, d === "hard" ? 1500 : 800, 50);
  const x = rng.pick([40, 45, 50, 55, 60, 65, 70, 75, 80]);
  const z = rng.pick([10, 15, 20, 25, 30, 35]);
  need(x > z && (x - z) * N % 100 === 0, "unsuitable");
  const y = (x - z) * N / 100;
  ensure(fdiv(P(y * 100), P(x - z)).n === N, "unknown number mismatch");
  const w = rng.pick([20, 25, 40, 60, 75]);
  need(w * N % 100 === 0, "unclean target");
  if (rng.chance(0.5)) return nq(rng, "percentage", `${x}% of a number is ${y} more than ${z}% of the same number. What is the number?`, N, [y * 10, fdiv(P(y * 100), P(x + z)), N + 100, fdiv(P(y * 100), P(x))], `(${x} \u2212 ${z})% of the number = ${y}.
Number = ${y} \xD7 100/${x - z} = ${N}.`);
  return nq(rng, "percentage", `${x}% of a number is ${y} more than ${z}% of the same number. What is ${w}% of the number?`, w * N / 100, [N, w * N / 100 + 20, y, w * N / 100 - 15], `(${x} \u2212 ${z})% of the number = ${y}, so the number = ${N}.
${w}% of ${N} = ${w * N / 100}.`);
}
function pctArea(rng, d) {
  const form = rng.int(0, d === "hard" ? 2 : 1);
  if (form === 0) {
    const x2 = rng.pick([10, 20, 30, 40, 50, 60]);
    const net2 = fsub(fdiv(P((100 + x2) * (100 + x2)), P(100)), P(100));
    ensure(feq(net2, F(2 * x2 * 100 + x2 * x2, 100)), "square area mismatch");
    return nq(rng, "percentage", `If the side of a square is increased by ${x2}%, by what percent does its area increase?`, net2, [2 * x2, x2 * x2 / 100, 2 * x2 + 1, x2 + 10], `New area = (${100 + x2}/100)\xB2 = ${decStr(fdiv(P((100 + x2) * (100 + x2)), P(1e4)), 4)} of the old area.
Increase = ${decStr(net2, 2).replace("-", "\u2212")}%.`, { post: "%" });
  }
  const x = rng.pick([10, 20, 25, 30, 40, 50]);
  const y = rng.pick([10, 20, 25, 30, 40, 50]);
  const net = fsub(fdiv(P((100 + x) * (100 - y)), P(100)), P(100));
  need(terminating(net, 2) && net.n !== 0, "unclean");
  const inc = net.n > 0;
  const mag2 = F(Math.abs(net.n), net.d);
  if (form === 1) return nq(rng, "percentage", `The length of a rectangle is increased by ${x}% and its breadth is decreased by ${y}%. What is the percentage ${inc ? "increase" : "decrease"} in its area?`, mag2, [Math.abs(x - y), x + y, fval(mag2) + 3, Math.abs(x - y) + 2], `Net change = ${x} \u2212 ${y} \u2212 (${x} \xD7 ${y})/100 = ${decStr(net, 2).replace("-", "\u2212")}%.`, { post: "%" });
  const L = rstep(rng, 20, 60, 5);
  const B = rstep(rng, 10, 40, 5);
  const old = L * B;
  const nu = fdiv(P(L * (100 + x) * B * (100 - y)), P(1e4));
  need(fint(nu), "area not integral");
  return nq(rng, "percentage", `The length and breadth of a rectangle are ${L} m and ${B} m respectively. If the length is increased by ${x}% and the breadth is decreased by ${y}%, what is the new area (in m\xB2)?`, nu, [old, fdiv(P(old * (100 + x - y)), P(100)), fdiv(P(old * (100 + x)), P(100))], `New length = ${decStr(fdiv(P(L * (100 + x)), P(100)), 2)} m; new breadth = ${decStr(fdiv(P(B * (100 - y)), P(100)), 2)} m.
New area = ${pc(nu)} m\xB2.`);
}
function pctMixed(rng) {
  const N = rstep(rng, 400, 2400, 200);
  const girlsP = rng.pick([40, 45, 50, 55, 60]);
  const bp = rng.pick([40, 50, 60, 70, 80]);
  const gp = rng.pick([50, 60, 70, 75, 80, 90]);
  const boys = N * (100 - girlsP) / 100;
  const girls = N * girlsP / 100;
  const pb = boys * bp / 100;
  const pg = girls * gp / 100;
  need(Number.isInteger(boys) && Number.isInteger(girls) && Number.isInteger(pb) && Number.isInteger(pg), "not integral");
  const passed = pb + pg;
  ensure(F(passed * 100, N).n * 1 > 0, "bad pass");
  const tot = rng.chance(0.5);
  if (tot) return nq(rng, "percentage", `In a school, ${girlsP}% of the students are girls. If ${bp}% of the boys and ${gp}% of the girls passed an examination, and the total number of students is ${N}, how many students passed?`, passed, [pb, pg, fdiv(P(N * (bp + gp)), P(200)), N - passed], `Girls = ${girls}, boys = ${boys}.
Passed boys = ${bp}% of ${boys} = ${pb}; passed girls = ${gp}% of ${girls} = ${pg}.
Total passed = ${passed}.`);
  const ans = F(passed * 100, N);
  need(terminating(ans, 2), "unclean");
  return nq(rng, "percentage", `In a school, ${girlsP}% of the students are girls. If ${bp}% of the boys and ${gp}% of the girls passed an examination, what percent of the total students passed?`, ans, [(bp + gp) / 2, bp, gp, fval(ans) + 4], `Take ${N} students: girls = ${girls}, boys = ${boys}.
Passed = ${bp}% of ${boys} + ${gp}% of ${girls} = ${pb} + ${pg} = ${passed}.
Percent passed = ${passed}/${N} \xD7 100 = ${decStr(ans, 2)}%.`, { post: "%" });
}
var PERCENTAGE_TPLS = [
  { name: "pct-chain", gen: pctChain },
  { name: "pct-election", gen: pctElection },
  { name: "pct-population", gen: pctPopulation },
  { name: "pct-marks", gen: pctMarks },
  { name: "pct-salary", gen: pctSalary },
  { name: "pct-consumption", gen: (r) => pctConsumption(r) },
  { name: "pct-morelessthan", gen: (r) => pctMoreLess(r) },
  { name: "pct-unknown", gen: pctUnknown },
  { name: "pct-area", gen: pctArea },
  { name: "pct-mixed", d: "hard", gen: (r) => pctMixed(r) }
];
var PCTS = [5, 10, 12.5, 15, 20, 25, 30, 40];
var fp = (p) => F(Math.round(p * 10), 10);
function plSimple(rng, d) {
  const C = rstep(rng, 200, d === "hard" ? 8e3 : 4e3, 40);
  const p = rng.pick(PCTS);
  const loss = rng.chance(0.4);
  const sgn2 = loss ? -1 : 1;
  const factor = fdiv(fadd(P(100), fmul(P(sgn2), fp(p))), P(100));
  const sp = fmul(P(C), factor);
  need(fint(sp), "SP not integral");
  const item = rng.pick(["a bag", "a watch", "a mobile phone", "a table", "a shirt"]);
  const kind = rng.int(0, 2);
  const word2 = loss ? "loss" : "profit";
  if (kind === 0) return nq(rng, "profit-loss", `A shopkeeper bought ${item} for ${inr(C)} and sold it at a ${pc(fp(p))}% ${word2}. At what price did he sell it?`, sp, [fdiv(fmul(P(C), fadd(P(100), fmul(P(-sgn2), fp(p)))), P(100)), C, fadd(P(C), fp(p))], `SP = ${C} \xD7 (100 ${loss ? "\u2212" : "+"} ${pc(fp(p))})/100 = ${inr(pc(sp))}.`, { pre: "\u20B9" });
  if (kind === 1) return nq(rng, "profit-loss", `${item[0].toUpperCase() + item.slice(1)} is sold for ${inr(sp.n)} at a ${pc(fp(p))}% ${word2}. What is its cost price?`, C, [fdiv(fmul(P(sp.n), fadd(P(100), fmul(P(sgn2), fp(p)))), P(100)), sp.n, fdiv(fmul(P(sp.n), fp(p)), P(100))], `SP = ${loss ? 100 - p : 100 + p}% of CP.
CP = ${sp.n} \xD7 100/${pc(fadd(P(100), fmul(P(sgn2), fp(p))))} = ${inr(C)}.`, { pre: "\u20B9" });
  const amt = fdiv(fmul(P(C), fp(p)), P(100));
  need(fint(amt), "amount not integral");
  return nq(rng, "profit-loss", `A trader buys ${item} for ${inr(C)} and sells it for ${inr(sp.n)}. What is his ${word2} percentage?`, fp(p), [fdiv(fmul(amt, P(100)), P(sp.n)), p + 5, p / 2], `${loss ? "Loss" : "Profit"} = ${inr(Math.abs(sp.n - C))}.
${word2[0].toUpperCase() + word2.slice(1)} % = ${Math.abs(sp.n - C)}/${C} \xD7 100 = ${pc(fp(p))}%.`, { post: "%" });
}
function plMarked(rng, d) {
  const m = rng.pick([20, 25, 30, 40, 50, 60]);
  const dsc = rng.pick([10, 15, 20, 25]);
  const C = rstep(rng, 400, d === "hard" ? 6e3 : 3e3, 100);
  const mp = fdiv(fmul(P(C), P(100 + m)), P(100));
  const sp = fdiv(fmul(mp, P(100 - dsc)), P(100));
  need(fint(mp) && fint(sp), "unclean");
  const pr = fsub(sp, P(C));
  const profitPct = fdiv(fmul(pr, P(100)), P(C));
  need(terminating(profitPct, 2) && pr.n !== 0, "unclean pct");
  ensure(feq(profitPct, fsub(fdiv(P((100 + m) * (100 - dsc)), P(100)), P(100))), "markup/discount mismatch");
  const isProfit = pr.n > 0;
  const mag2 = F(Math.abs(profitPct.n), profitPct.d);
  const form = rng.int(0, 2);
  if (form === 0) return nq(rng, "profit-loss", `A shopkeeper marks an article ${m}% above its cost price and allows a discount of ${dsc}%. What is his ${isProfit ? "profit" : "loss"} percentage?`, mag2, [m - dsc, m + dsc, Math.abs(fval(mag2)) + 2], `Let CP = 100; MP = ${100 + m}; SP = ${100 + m} \xD7 ${100 - dsc}% = ${decStr(fdiv(P((100 + m) * (100 - dsc)), P(100)), 2)}.
${isProfit ? "Profit" : "Loss"} % = ${decStr(mag2, 2)}%.`, { post: "%" });
  if (form === 1) return nq(rng, "profit-loss", `The marked price of an article is ${inr(mp.n)}. It is sold at a discount of ${dsc}%. What is the selling price?`, sp, [fadd(mp, fdiv(fmul(mp, P(dsc)), P(100))), fdiv(fmul(mp, P(dsc)), P(100)), C], `SP = ${mp.n} \xD7 (100 \u2212 ${dsc})/100 = ${inr(pc(sp))}.`, { pre: "\u20B9" });
  return nq(rng, "profit-loss", `A trader marks his goods at ${inr(mp.n)} and gives a discount of ${dsc}%. If the cost price is ${inr(C)}, what is the ${isProfit ? "profit" : "loss"} (in \u20B9)?`, F(Math.abs(pr.n), pr.d), [mp.n - C, fsub(mp, sp), sp.n], `SP = ${mp.n} \xD7 ${100 - dsc}/100 = ${pc(sp)}.
${isProfit ? "Profit" : "Loss"} = ${Math.abs(sp.n - C)}.`, { pre: "\u20B9" });
}
function plMarkedFind(rng) {
  const p = rng.pick([10, 20, 25, 30, 40]);
  const dsc = rng.pick([10, 20, 25]);
  const C = rstep(rng, 400, 4e3, 100);
  const sp = fdiv(fmul(P(C), P(100 + p)), P(100));
  const mp = fdiv(fmul(sp, P(100)), P(100 - dsc));
  need(fint(sp) && fint(mp), "unclean");
  ensure(feq(fdiv(fmul(mp, P(100 - dsc)), P(100)), sp), "marked price mismatch");
  return nq(rng, "profit-loss", `A shopkeeper wants to earn a profit of ${p}% after allowing a discount of ${dsc}% on the marked price. If the cost price of the article is ${inr(C)}, what should be its marked price?`, mp, [sp, fdiv(fmul(P(C), P(100 + p + dsc)), P(100)), fdiv(fmul(sp, P(100 - dsc)), P(100))], `SP = ${C} \xD7 ${100 + p}/100 = ${sp.n}.
MP = SP \xD7 100/(100 \u2212 ${dsc}) = ${sp.n} \xD7 100/${100 - dsc} = ${inr(mp.n)}.`, { pre: "\u20B9" });
}
function plSuccDiscount(rng, d) {
  const ds = d === "hard" && rng.chance(0.4) ? [rng.pick([10, 20, 25, 50]), rng.pick([10, 20, 25, 40]), rng.pick([10, 20, 50])] : [rng.pick([10, 15, 20, 25, 30, 40, 50]), rng.pick([10, 20, 25, 30, 50])];
  let f2 = F(1);
  for (const x of ds) f2 = fmul(f2, fdiv(P(100 - x), P(100)));
  const single = fmul(fsub(F(1), f2), P(100));
  need(terminating(single, 2), "unclean");
  const sumD = ds.reduce((a, b) => a + b, 0);
  const list2 = ds.map((x) => `${x}%`).join(", ").replace(/, ([^,]*)$/, " and $1");
  if (rng.chance(0.55)) return nq(rng, "profit-loss", `Two shops offer successive discounts: a single discount equivalent to successive discounts of ${list2} is`, single, [sumD, sumD - 2, fval(single) + 3, fval(single) - 3], `Net factor = ${ds.map((x) => `${100 - x}/100`).join(" \xD7 ")} = ${decStr(f2, 4)}.
Equivalent discount = (1 \u2212 ${decStr(f2, 4)}) \xD7 100 = ${decStr(single, 2)}%.`, { post: "%" });
  const M = rstep(rng, 1e3, 8e3, 500);
  const sp = fmul(P(M), f2);
  need(fint(sp), "SP not integral");
  return nq(rng, "profit-loss", `The marked price of a television is ${inr(M)}. A customer gets successive discounts of ${list2}. What price does he pay?`, sp, [fdiv(fmul(P(M), P(100 - sumD)), P(100)), M - sumD, fdiv(fmul(P(M), P(100 - ds[0])), P(100))], `Price paid = ${M} \xD7 ${ds.map((x) => `${100 - x}/100`).join(" \xD7 ")} = ${inr(pc(sp))}.`, { pre: "\u20B9" });
}
function plSameSP(rng) {
  const x = rng.pick([10, 20, 25, 30, 40]);
  const g = gcd(100 - x, 100 + x);
  for (let tries = 0; tries < 100; tries++) {
    const k = rng.int(1, 60) * 10;
    const c1 = k * (100 - x) / g;
    const c2 = k * (100 + x) / g;
    const S = c1 * (100 + x) / 100;
    if (!Number.isInteger(c1) || !Number.isInteger(c2) || !Number.isInteger(S) || c1 < 400 || c2 > 12e3 || c1 === c2) continue;
    ensure(Math.abs(S - c2 * (100 - x) / 100) < 1e-9, "same SP mismatch");
    const loss = c1 + c2 - 2 * S;
    const lossPct = F(x * x, 100);
    ensure(feq(fdiv(P(loss * 100), P(c1 + c2)), lossPct), "net loss percent mismatch");
    if (rng.chance(0.5)) return nq(rng, "profit-loss", `A shopkeeper sells two articles at ${inr(S)} each. On one he gains ${x}% and on the other he loses ${x}%. What is his overall loss percentage?`, lossPct, [x, fdiv(P(x), P(2)), 0, F(x * x, 50)].filter((v) => v !== 0), `When two articles are sold at the same price with x% profit and x% loss, there is always a loss of x\xB2/100 %.
Loss % = ${x}\xB2/100 = ${decStr(lossPct, 2)}%.`, { post: "%" });
    return nq(rng, "profit-loss", `A dealer sells two articles for ${inr(S)} each. He makes a profit of ${x}% on one and a loss of ${x}% on the other. What is his overall loss (in \u20B9)?`, loss, [loss * 2, fdiv(P(S * x * 2), P(100)), c2 - c1], `CP of the first = ${S} \xD7 100/${100 + x} = ${c1}; CP of the second = ${S} \xD7 100/${100 - x} = ${c2}.
Total CP = ${c1 + c2}; total SP = ${2 * S}.
Loss = ${loss}.`, { pre: "\u20B9" });
  }
  throw new Reject("same-SP: no parameters");
}
function plArticles(rng) {
  const n = rng.int(6, 60);
  const m = n + rng.int(1, Math.max(2, Math.floor(n / 2)));
  need(m > n && terminating(fdiv(P((m - n) * 100), P(n)), 1) && terminating(fdiv(P((m - n) * 100), P(m)), 1), "unclean article pair");
  const item = rng.pick(["articles", "pens", "books", "bulbs", "toys", "shirts", "mangoes"]);
  const loss = rng.chance(0.4);
  const pct = fdiv(P(Math.abs(m - n) * 100), P(loss ? m : n));
  need(terminating(pct, 2), "unclean");
  const alt = loss ? fmul(fsub(P(1), fdiv(P(n), P(m))), P(100)) : fmul(fsub(fdiv(P(m), P(n)), P(1)), P(100));
  ensure(feq(pct, alt), "article ratio mismatch");
  if (!loss) return nq(rng, "profit-loss", `If the cost price of ${m} ${item} is equal to the selling price of ${n} ${item}, what is the profit percentage?`, pct, [fdiv(P((m - n) * 100), P(m)), m - n, fval(pct) + 5], `Let CP of 1 ${item.replace(/s$/, "")} = 1; CP of ${m} = SP of ${n} = ${m}.
SP of 1 = ${m}/${n}; profit % = (${m} \u2212 ${n})/${n} \xD7 100 = ${decStr(pct, 2)}%.`, { post: "%" });
  return nq(rng, "profit-loss", `If the selling price of ${m} ${item} is equal to the cost price of ${n} ${item}, what is the loss percentage?`, pct, [fdiv(P((m - n) * 100), P(n)), m - n, fval(pct) + 5], `Let SP of ${m} = CP of ${n} = ${n}; CP of ${m} = ${m}.
Loss % = (${m} \u2212 ${n})/${m} \xD7 100 = ${decStr(pct, 2)}%.`, { post: "%" });
}
function plChain(rng) {
  const p1 = rng.pick([10, 20, 25, 30, 40, 50]);
  const p2 = rng.pick([10, 20, 25, 30, 40]);
  const C = rstep(rng, 400, 6e3, 100);
  const b = fdiv(fmul(P(C), P(100 + p1)), P(100));
  const c = fdiv(fmul(b, P(100 + p2)), P(100));
  need(fint(b) && fint(c), "unclean");
  ensure(feq(c, fdiv(P(C * (100 + p1) * (100 + p2)), P(1e4))), "chain profit mismatch");
  const nm = pickNames(rng, 3);
  if (rng.chance(0.5)) return nq(rng, "profit-loss", `${nm[0]} sells an article to ${nm[1]} at a profit of ${p1}% and ${nm[1]} sells it to ${nm[2]} at a profit of ${p2}%. If ${nm[2]} pays ${inr(c.n)}, what is the cost price for ${nm[0]}?`, C, [b, fdiv(fmul(c, P(100 - p1 - p2)), P(100)), fdiv(P(c.n * 100), P(100 + p1 + p2))], `${nm[0]}'s CP \xD7 ${100 + p1}/100 \xD7 ${100 + p2}/100 = ${c.n}.
CP = ${c.n} \xD7 100/${100 + p1} \xD7 100/${100 + p2} = ${inr(C)}.`, { pre: "\u20B9" });
  return nq(rng, "profit-loss", `${nm[0]} sold an article to ${nm[1]} at ${p1}% profit and ${nm[1]} sold it to ${nm[2]} at ${p2}% profit. If ${nm[0]} bought it for ${inr(C)}, how much did ${nm[2]} pay?`, c, [b, fadd(P(C), fdiv(fmul(P(C), P(p1 + p2)), P(100))), C], `${nm[1]} paid ${C} \xD7 ${100 + p1}/100 = ${b.n}.
${nm[2]} paid ${b.n} \xD7 ${100 + p2}/100 = ${inr(c.n)}.`, { pre: "\u20B9" });
}
function plDiffGain(rng) {
  const x = rng.pick([5, 8, 10, 12, 15, 20]);
  const y = rng.pick([5, 10, 15, 20, 25]);
  const C = rstep(rng, 400, 5e3, 50);
  const D = C * (x + y) / 100;
  need(Number.isInteger(D) && D >= 50, "unclean");
  ensure(C * (100 + y) / 100 - C * (100 - x) / 100 === D, "difference gain mismatch");
  const item = rng.pick(["a camera", "a cycle", "a fan", "a jacket"]);
  return nq(rng, "profit-loss", `${item[0].toUpperCase() + item.slice(1)} is sold at a loss of ${x}%. Had it been sold for ${inr(D)} more, there would have been a gain of ${y}%. What is the cost price of the article?`, C, [fdiv(P(D * 100), P(y)), D * 4, fdiv(P(D * 100), P(Math.abs(y - x) || 5)), D * 5], `Difference in SP = (${x} + ${y})% of CP = ${D}.
CP = ${D} \xD7 100/${x + y} = ${inr(C)}.`, { pre: "\u20B9" });
}
function plTwoArticles(rng) {
  const c1 = rstep(rng, 400, 3e3, 100);
  const c2 = rstep(rng, 400, 3e3, 100);
  const p = rng.pick([10, 20, 25, 30, 40]);
  const q = rng.pick([10, 20, 25, 30]);
  need(c1 !== c2, "same");
  const s1 = fdiv(fmul(P(c1), P(100 + p)), P(100));
  const s2 = fdiv(fmul(P(c2), P(100 - q)), P(100));
  need(fint(s1) && fint(s2), "unclean");
  const net = s1.n + s2.n - c1 - c2;
  need(net !== 0, "no net result");
  const profit = net > 0;
  ensure(net === c1 * p / 100 - c2 * q / 100, "two-article net mismatch");
  const right = `${profit ? "Profit" : "Loss"} of ${inr(Math.abs(net))}`;
  const wrongs = [`${profit ? "Loss" : "Profit"} of ${inr(Math.abs(net))}`, `${profit ? "Profit" : "Loss"} of ${inr(Math.abs(net) + 50)}`, `${profit ? "Profit" : "Loss"} of ${inr(Math.abs(net) + 100)}`, `${profit ? "Loss" : "Profit"} of ${inr(Math.abs(net) + 150)}`, `${profit ? "Profit" : "Loss"} of ${inr(Math.abs(net) + 250)}`, `${profit ? "Profit" : "Loss"} of ${inr(Math.max(10, Math.abs(net) - 50))}`];
  return strQ(rng, { topic: "profit-loss", stem: `A shopkeeper buys two articles for ${inr(c1)} and ${inr(c2)}. He sells the first at ${p}% profit and the second at ${q}% loss. What is his overall profit or loss?`, correct: right, wrong: wrongs, why: `SP of first = ${s1.n}; SP of second = ${s2.n}.
Total CP = ${c1 + c2}; total SP = ${s1.n + s2.n}.
${right}.` });
}
function plFalseWeight(rng) {
  const [w, pct] = rng.pick([[800, 25], [500, 100], [625, 60], [400, 150], [200, 400], [640, 56.25]]);
  const item = rng.pick(["sugar", "rice", "wheat", "pulses", "tea leaves", "dry fruits", "flour"]);
  const extra = rng.chance(0.5) ? 0 : rng.pick([5, 10, 12, 20, 25, 30, 40]);
  const factor = fmul(fdiv(P(1e3), P(w)), F(100 + extra, 100));
  const ans = fmul(fsub(factor, P(1)), P(100));
  ensure(extra !== 0 || feq(ans, F(Math.round(pct * 100), 100)), "false weight mismatch");
  need(terminating(ans, 2), "unclean");
  const nm = rng.pick(["A dishonest shopkeeper", "A dishonest trader", "A grocer", "A wholesaler"]);
  const base = extra === 0 ? `${nm} sells ${item} at cost price but uses a weight of ${w} g in place of 1 kg.` : `${nm} uses a weight of ${w} g in place of 1 kg for selling ${item} and also marks up the price by ${extra}% over the cost price.`;
  const f4 = decStr(F(1e3 * (100 + extra), w * 100), 4);
  return nq(rng, "profit-loss", `${base} What is his profit percentage?`, ans, [fdiv(P((1e3 - w) * 100), P(1e3)), fval(ans) / 2, fval(ans) + 10, extra], `He gives ${w} g but charges for 1000 g${extra ? `, at ${100 + extra}% of cost` : ""}.
Selling price of ${w} g = ${f4} \xD7 its cost.
Profit % = (${f4} \u2212 1) \xD7 100 = ${decStr(ans, 2)}%.`, { post: "%" });
}
function plRatio(rng) {
  const a = rng.int(3, 24);
  const b = rng.int(3, 28);
  need(a !== b && gcd(a, b) === 1 && Math.abs(a - b) <= Math.max(a, b) / 2, "ratio pair unsuitable");
  const profit = b > a;
  const pct = fdiv(P(Math.abs(b - a) * 100), P(a));
  need(terminating(pct, 1), "unclean");
  const k = rstep(rng, 50, 500, 10);
  need(terminating(pct, 1), "unclean pct");
  if (rng.chance(0.5)) return nq(rng, "profit-loss", `The ratio of the cost price to the selling price of an article is ${a} : ${b}. What is the ${profit ? "profit" : "loss"} percentage?`, profit ? pct : fdiv(P(Math.abs(b - a) * 100), P(a)), [fdiv(P(Math.abs(b - a) * 100), P(b)), a, b, Math.abs(b - a)], `Let CP = ${a}, SP = ${b}.
${profit ? "Profit" : "Loss"} % = ${Math.abs(b - a)}/${a} \xD7 100 = ${decStr(pct, 2)}%.`, { post: "%" });
  const C = a * k;
  const S = b * k;
  return nq(rng, "profit-loss", `The cost price and the selling price of an article are in the ratio ${a} : ${b}. If the ${profit ? "profit" : "loss"} on the article is ${inr(Math.abs(S - C))}, what is its cost price?`, C, [S, Math.abs(S - C), S + C], `Difference of ratio parts = ${Math.abs(b - a)} = ${inr(Math.abs(S - C))}, so 1 part = ${k}.
CP = ${a} \xD7 ${k} = ${inr(C)}.`, { pre: "\u20B9" });
}
var PROFIT_TPLS = [
  { name: "pl-simple", gen: plSimple },
  { name: "pl-marked", gen: plMarked },
  { name: "pl-markedfind", gen: (r) => plMarkedFind(r) },
  { name: "pl-succdiscount", gen: plSuccDiscount },
  { name: "pl-samesp", gen: (r) => plSameSP(r) },
  { name: "pl-articles", gen: (r) => plArticles(r) },
  { name: "pl-chain", gen: (r) => plChain(r) },
  { name: "pl-diffgain", gen: (r) => plDiffGain(r) },
  { name: "pl-twoarticles", d: "hard", gen: (r) => plTwoArticles(r) },
  { name: "pl-falseweight", gen: (r) => plFalseWeight(r) },
  { name: "pl-ratio", gen: (r) => plRatio(r) }
];
function rtDivide(rng, d) {
  const parts = d === "hard" ? 3 : rng.int(2, 3);
  const r = Array.from({ length: parts }, () => rng.int(1, 9));
  need(new Set(r).size === parts && r.reduce((a, b) => gcd(a, b), 0) === 1, "ratio not clean");
  const total2 = r.reduce((a, b) => a + b, 0);
  const k = rng.int(2, d === "hard" ? 120 : 60) * 10;
  const X = total2 * k;
  const nm = pickNames(rng, parts);
  const i = rng.int(0, parts - 1);
  const j = (i + 1) % parts;
  const form = rng.int(0, 2);
  const ratioTxt = r.join(" : ");
  const names = nm.slice(0, parts);
  const who = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;
  if (form === 0) return nq(rng, "ratio-partnership", `${inr(X)} is divided among ${who} in the ratio ${ratioTxt}. What is the share of ${names[i]}?`, r[i] * k, [r[j] * k, X / parts, r[i] * k + 100, X * r[i] / (total2 + 1)], `Sum of ratio terms = ${total2}; 1 part = ${X}/${total2} = ${k}.
${names[i]}'s share = ${r[i]} \xD7 ${k} = ${inr(r[i] * k)}.`, { pre: "\u20B9" });
  if (form === 1) {
    const diff = Math.abs(r[i] - r[j]) * k;
    return nq(rng, "ratio-partnership", `A sum of money is divided among ${who} in the ratio ${ratioTxt}. If ${names[i]} gets ${inr(Math.abs(r[i] - r[j]) * k)} ${r[i] > r[j] ? "more" : "less"} than ${names[j]}, what is the total sum?`, X, [diff, X - k, X + k * 2, diff * total2 / Math.max(1, r[i] + r[j])], `Difference of ratio terms = ${Math.abs(r[i] - r[j])} = ${inr(diff)}, so 1 part = ${k}.
Total = ${total2} \xD7 ${k} = ${inr(X)}.`, { pre: "\u20B9" });
  }
  return nq(rng, "ratio-partnership", `The ratio of the amounts with ${who} is ${ratioTxt}. If the total amount is ${inr(X)}, how much more (or less) does ${names[i]} have than ${names[j]}? Give the difference.`, Math.abs(r[i] - r[j]) * k, [r[i] * k, r[j] * k, (r[i] + r[j]) * k, X / total2], `1 part = ${X}/${total2} = ${k}.
Difference = |${r[i]} \u2212 ${r[j]}| \xD7 ${k} = ${inr(Math.abs(r[i] - r[j]) * k)}.`, { pre: "\u20B9" });
}
function rtIncomeExpense(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const p = rng.int(3, 9);
    const q = rng.int(2, p - 1);
    const r = rng.int(2, 8);
    const s = rng.int(1, r - 1);
    if (gcd(p, q) !== 1 || gcd(r, s) !== 1 || r * q - p * s <= 0) continue;
    const t = rng.int(5, 40) * 10;
    const a = (r - s) * t;
    const b = (p - q) * t;
    const save = p * a - r * b;
    if (save <= 0) continue;
    ensure(save === q * a - s * b && save === (r * q - p * s) * t, "income/expense savings differ");
    const nm = pickNames(rng, 2);
    return nq(rng, "ratio-partnership", `The incomes of ${nm[0]} and ${nm[1]} are in the ratio ${p} : ${q} and their expenditures are in the ratio ${r} : ${s}. If each saves ${inr(save)}, what is the income of ${nm[0]}?`, p * a, [q * a, r * b, p * b, save * p], `Let incomes be ${p}x and ${q}x, expenditures ${r}y and ${s}y.
${p}x \u2212 ${r}y = ${q}x \u2212 ${s}y \u21D2 ${p - q}x = ${r - s}y, so x = ${r - s}k and y = ${p - q}k.
Savings = ${p}(${r - s})k \u2212 ${r}(${p - q})k = ${cx(r * q - p * s).replace("x", "k")} = ${save} \u21D2 k = ${t}.
Income of ${nm[0]} = ${p} \xD7 ${r - s} \xD7 ${t} = ${inr(p * a)}.`, { pre: "\u20B9" });
  }
  throw new Reject("income/expense: no parameters");
}
function rtPartnership(rng, d) {
  const n = d === "hard" ? 3 : 2;
  const nm = pickNames(rng, n);
  const inv = Array.from({ length: n }, () => rstep(rng, 2e3, 15e3, 500));
  const months = Array.from({ length: n }, () => d === "hard" ? rng.int(3, 12) : rng.pick([6, 8, 12, 12]));
  months[0] = 12;
  const prod = inv.map((x, i2) => x / 500 * months[i2]);
  const g = prod.reduce((a, b) => gcd(a, b), 0);
  const ratio2 = prod.map((x) => x / g);
  const sum2 = ratio2.reduce((a, b) => a + b, 0);
  need(sum2 <= 40, "ratio too big");
  const k = rng.int(2, 40) * 50;
  const T2 = sum2 * k;
  const i = rng.int(0, n - 1);
  const share = ratio2[i] * k;
  const phr = inv.map((x, j) => `${nm[j]} invested ${inr(x)} ${months[j] === 12 ? "for the whole year" : `for ${months[j]} months`}`);
  const text = n === 2 ? `${phr[0]} and ${phr[1]}.` : `${phr[0]}, ${phr[1]} and ${phr[2]}.`;
  const alt = nm.map((_, j) => T2 * inv[j] / inv.reduce((a, b) => a + b, 0));
  if (rng.chance(0.5)) return nq(rng, "ratio-partnership", `${n === 2 ? "Two" : "Three"} partners started a business: ${text} If the total profit at the end of the year is ${inr(T2)}, what is ${nm[i]}'s share?`, share, [alt[i], T2 / n, share + k, ratio2[(i + 1) % n] * k], `Profit ratio = ${nm.map((_, j) => `${inr(inv[j])} \xD7 ${months[j]}`).join(" : ")} = ${prod.join(" : ")} = ${ratio2.join(" : ")}.
Total parts = ${sum2}; 1 part = ${T2}/${sum2} = ${k}.
${nm[i]}'s share = ${ratio2[i]} \xD7 ${k} = ${inr(share)}.`, { pre: "\u20B9" });
  return nq(rng, "ratio-partnership", `${n === 2 ? "Two" : "Three"} partners started a business: ${text} If ${nm[i]}'s share in the profit is ${inr(share)}, what is the total profit?`, T2, [share * n, share * inv.reduce((a, b) => a + b, 0) / inv[i], T2 + k, sum2 * k - k], `Profit ratio = ${prod.join(" : ")} = ${ratio2.join(" : ")}.
${nm[i]}'s ${ratio2[i]} parts = ${inr(share)}, so 1 part = ${k}.
Total profit = ${sum2} \xD7 ${k} = ${inr(T2)}.`, { pre: "\u20B9" });
}
function rtRatioChange(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    if (a === b || gcd(a, b) !== 1) continue;
    const k = rng.int(5, 30) * 2;
    const out = rng.int(2, 6) * 5;
    const c = rng.int(1, 4);
    const dd = rng.int(1, 4);
    const left = a * k - out;
    const mNum = left * dd - b * k * c;
    if (mNum <= 0 || mNum % c !== 0 || gcd(c, dd) !== 1 || c === dd) continue;
    const m = mNum / c;
    if (m < 5 || m > 80 || left <= 0) continue;
    ensure(left * dd === c * (b * k + m), "ratio change mismatch");
    const A = a * k;
    const B = b * k;
    return nq(rng, "ratio-partnership", `The ratio of boys to girls in a school is ${a} : ${b}. If ${out} boys leave the school and ${m} more girls join, the ratio becomes ${c} : ${dd}. What was the original number of students in the school?`, A + B, [A, B, A + B + out, A + B - m], `Let boys = ${a}x and girls = ${b}x.
(${a}x \u2212 ${out}) : (${b}x + ${m}) = ${c} : ${dd} \u21D2 ${dd}(${a}x \u2212 ${out}) = ${c}(${b}x + ${m}).
${cx(a * dd - b * c)} = ${m * c + out * dd} \u21D2 x = ${k}.
Total = ${a + b} \xD7 ${k} = ${A + B}.`);
  }
  throw new Reject("ratio change: no parameters");
}
function rtCompound(rng) {
  const a = rng.int(1, 7);
  const b = rng.int(2, 9);
  const c = rng.int(1, 7);
  const dd = rng.int(2, 9);
  need(gcd(a, b) === 1 && gcd(c, dd) === 1 && b !== c, "ratios not coprime");
  const x = a * c;
  const y = b * c;
  const z = b * dd;
  const g = gcd(gcd(x, y), z);
  const rx = x / g;
  const ry = y / g;
  const rz = z / g;
  need(rx <= 60 && rz <= 80 && (/* @__PURE__ */ new Set([rx, ry, rz])).size === 3, "ratio ugly");
  const nm = ["A", "B", "C"];
  const correct = `${rx} : ${ry} : ${rz}`;
  const rd = (p1, p2, p3) => ratioStr(p1, p2, p3);
  const wr = [rd(a, b, dd), rd(a * dd, b * dd, b * c), rd(a * c, b, dd), rd(a, b * c, dd), `${rx} : ${ry} : ${rz + 1}`, `${rx + 1} : ${ry} : ${rz}`, `${ry} : ${rx} : ${rz}`, `${rx} : ${rz} : ${ry}`].filter((w) => w !== correct);
  if (rng.chance(0.5)) return strQ(rng, { topic: "ratio-partnership", stem: `If ${nm[0]} : ${nm[1]} = ${a} : ${b} and ${nm[1]} : ${nm[2]} = ${c} : ${dd}, then ${nm[0]} : ${nm[1]} : ${nm[2]} is`, correct, wrong: wr, why: `Make B equal in both: A : B = ${a * c} : ${b * c} and B : C = ${b * c} : ${b * dd}.
A : B : C = ${x} : ${y} : ${z} = ${correct}.`, none: 0.12 });
  return nq(rng, "ratio-partnership", `If A : B = ${a} : ${b} and B : C = ${c} : ${dd}, and the sum of A, B and C is ${(rx + ry + rz) * 10}, what is the value of B?`, ry * 10, [rx * 10, rz * 10, ry * 10 * 3 / 2], `A : B : C = ${correct}; sum of parts = ${rx + ry + rz}.
1 part = ${(rx + ry + rz) * 10}/${rx + ry + rz} = 10.
B = ${ry} \xD7 10 = ${ry * 10}.`);
}
function rtProportion(rng) {
  const form = rng.int(0, 2);
  if (form === 0) {
    const a2 = rng.int(2, 9);
    const k = rng.int(2, 8);
    const b2 = a2 * rng.int(2, 6);
    const c = rng.int(3, 15);
    const x = b2 * c / a2;
    need(Number.isInteger(x) && k > 0, "unclean");
    ensure(a2 * x === b2 * c, "fourth proportional mismatch");
    return nq(rng, "ratio-partnership", `Find the fourth proportional to ${a2}, ${b2} and ${c}.`, x, [a2 * b2 * c / (a2 + 1), b2 + c - a2, c * a2, x + 4], `Fourth proportional x satisfies ${a2} : ${b2} = ${c} : x.
x = ${b2} \xD7 ${c}/${a2} = ${x}.`);
  }
  if (form === 1) {
    const m = rng.int(2, 12);
    const n = rng.int(2, 12);
    need(m !== n, "same");
    const a2 = m * m * rng.int(1, 3);
    const b2 = n * n * (a2 / (m * m));
    const root = m * n * (a2 / (m * m));
    ensure(root * root === a2 * b2, "mean proportional mismatch");
    return nq(rng, "ratio-partnership", `What is the mean proportional between ${a2} and ${b2}?`, root, [(a2 + b2) / 2, root + 2, root - 2, a2 * b2 / (a2 + b2)], `Mean proportional = \u221A(${a2} \xD7 ${b2}) = \u221A${a2 * b2} = ${root}.`);
  }
  const a = rng.int(2, 9);
  const b = a * rng.int(2, 5);
  const third = b * b / a;
  need(Number.isInteger(third), "unclean");
  return nq(rng, "ratio-partnership", `What is the third proportional to ${a} and ${b}?`, third, [a * b, b + a, (a + b) / 2 + 20, third + 6], `Third proportional x satisfies ${a} : ${b} = ${b} : x.
x = ${b}\xB2/${a} = ${third}.`);
}
function rtAddSame(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    if (a >= b || gcd(a, b) !== 1) continue;
    const k = rng.int(4, 40);
    const m = rng.int(3, 20);
    const x = a * k + m;
    const y = b * k + m;
    const g = gcd(x, y);
    const c = x / g;
    const dd = y / g;
    if (c > 12 || dd > 12 || c === dd) continue;
    const small = a * k;
    const big2 = b * k;
    return nq(rng, "ratio-partnership", `Two numbers are in the ratio ${a} : ${b}. If ${m} is added to each of them, the ratio becomes ${c} : ${dd}. What is the larger number?`, big2, [small, small + big2, big2 + m, (big2 + small) / 2], `Let the numbers be ${a}x and ${b}x.
(${a}x + ${m}) : (${b}x + ${m}) = ${c} : ${dd} \u21D2 ${dd}(${a}x + ${m}) = ${c}(${b}x + ${m}).
${cx(c * b - dd * a)} = ${m * (dd - c)} \u21D2 x = ${k}.
Larger number = ${b} \xD7 ${k} = ${big2}.`);
  }
  throw new Reject("add-same: no parameters");
}
function rtCoins(rng) {
  const r = rng.pick([[5, 6, 8], [2, 3, 4], [3, 4, 8], [4, 5, 8], [3, 6, 8], [5, 4, 8], [6, 7, 12]]);
  const [n1, n2, n3] = r;
  const k = rng.int(2, 25);
  const total2 = fadd(fadd(P(n1 * k), F(n2 * k, 2)), F(n3 * k, 4));
  need(fint(total2), "total not integral");
  const T2 = total2.n;
  const second = n2 * k;
  return nq(rng, "ratio-partnership", `A bag contains \u20B91, 50 paise and 25 paise coins in the ratio ${n1} : ${n2} : ${n3}. If the total value of the coins is ${inr(T2)}, how many 50 paise coins are there?`, second, [n1 * k, n3 * k, T2, second + 10], `Let the numbers of coins be ${n1}x, ${n2}x and ${n3}x.
Value = ${n1}x + ${n2}x \xD7 0.50 + ${n3}x \xD7 0.25 = ${decStr(fdiv(total2, P(k)), 2)}x = ${T2} \u21D2 x = ${k}.
50 paise coins = ${n2} \xD7 ${k} = ${second}.`);
}
var RATIO_TPLS = [
  { name: "rt-divide", gen: rtDivide },
  { name: "rt-incomeexpense", d: "hard", gen: (r) => rtIncomeExpense(r) },
  { name: "rt-partnership", gen: rtPartnership },
  { name: "rt-ratiochange", gen: (r) => rtRatioChange(r) },
  { name: "rt-compound", gen: (r) => rtCompound(r) },
  { name: "rt-proportion", d: "medium", gen: (r) => rtProportion(r) },
  { name: "rt-addsame", gen: (r) => rtAddSame(r) },
  { name: "rt-coins", gen: (r) => rtCoins(r) }
];
function agRatioAges(rng, d) {
  for (let tries = 0; tries < 400; tries++) {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    if (a === b || gcd(a, b) !== 1) continue;
    const k = rng.int(2, d === "hard" ? 12 : 8) * (d === "hard" ? 1 : 1);
    const n = rng.int(3, 12);
    const x = a * k + n;
    const y = b * k + n;
    const g = gcd(x, y);
    const c = x / g;
    const dd = y / g;
    if (c > 12 || dd > 12 || c === dd || c === a && dd === b) continue;
    const nm = pickNames(rng, 2);
    const A = a * k;
    const B = b * k;
    ensure(dd * (A + n) === c * (B + n), "ages ratio mismatch");
    const form = rng.int(0, 2);
    const stem = `The present ages of ${nm[0]} and ${nm[1]} are in the ratio ${a} : ${b}. After ${n} years, the ratio of their ages will be ${c} : ${dd}.`;
    const why = `Let present ages be ${a}x and ${b}x.
(${a}x + ${n}) : (${b}x + ${n}) = ${c} : ${dd} \u21D2 ${dd}(${a}x + ${n}) = ${c}(${b}x + ${n}).
${cx(Math.abs(c * b - dd * a))} = ${Math.abs(n * (dd - c))} \u21D2 x = ${k}.`;
    if (form === 0) return nq(rng, "ages-averages", `${stem} What is the present age of ${nm[0]}?`, A, [B, A + n, A - n, a * n], `${why}
${nm[0]}'s age = ${a} \xD7 ${k} = ${A} years.`, { post: " years" });
    if (form === 1) return nq(rng, "ages-averages", `${stem} What is the sum of their present ages?`, A + B, [A + B + 2 * n, A + B - 2 * n, B - A, A * 2], `${why}
Sum = (${a} + ${b}) \xD7 ${k} = ${A + B} years.`, { post: " years" });
    return nq(rng, "ages-averages", `${stem} What will be the age of ${nm[1]} after ${n} years?`, B + n, [B, A + n, B - n, B + 2 * n], `${why}
${nm[1]}'s present age = ${B}; after ${n} years = ${B + n} years.`, { post: " years" });
  }
  throw new Reject("ratio ages: no parameters");
}
function agAgoRatio(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const A = rng.int(20, 60);
    const B = rng.int(10, A - 2);
    const n = rng.int(3, 10);
    if (B - n < 3) continue;
    const x = A - n;
    const y = B - n;
    const g = gcd(x, y);
    if (x / g > 12 || y / g > 12 || x === y) continue;
    const nm = pickNames(rng, 2);
    const c = x / g;
    const dd = y / g;
    ensure(dd * (A - n) === c * (B - n), "ago ratio mismatch");
    return nq(rng, "ages-averages", `The sum of the present ages of ${nm[0]} and ${nm[1]} is ${A + B} years. ${n} years ago the ratio of their ages was ${c} : ${dd}. What is the present age of ${nm[0]}?`, A, [B, A - n, A + n, (A + B) / 2 + 3], `${n} years ago the sum of their ages = ${A + B} \u2212 ${2 * n} = ${A + B - 2 * n}.
Their ages then = ${c}/${c + dd} and ${dd}/${c + dd} of ${A + B - 2 * n} = ${A - n} and ${B - n}.
${nm[0]}'s present age = ${A - n} + ${n} = ${A} years.`, { post: " years" });
  }
  throw new Reject("ago ratio: no parameters");
}
function agMultiple(rng) {
  const B = rng.int(10, 40);
  const m = rng.int(2, 4);
  const n = rng.int(3, B - 5);
  const diff = (m - 1) * (B - n);
  const A = B + diff;
  need(A <= 80 && diff >= 5, "age unsuitable");
  ensure(A - n === m * (B - n), "age multiple mismatch");
  const nm = pickNames(rng, 2);
  return nq(rng, "ages-averages", `${nm[0]} is ${diff} years older than ${nm[1]}. ${n} years ago, ${nm[0]}'s age was ${m} times ${nm[1]}'s age. What is ${nm[0]}'s present age?`, A, [B, A - n, A + n, diff * m], `Let ${nm[1]}'s present age be x; ${nm[0]}'s = x + ${diff}.
(x + ${diff} \u2212 ${n}) = ${m}(x \u2212 ${n}) \u21D2 ${m - 1}x = ${diff} + ${(m - 1) * n} \u21D2 x = ${B}.
${nm[0]}'s age = ${B} + ${diff} = ${A} years.`, { post: " years" });
}
function agReplace(rng) {
  const n = rng.int(4, 10);
  const avg = rng.int(20, 45);
  const out = rng.int(avg - 10, avg + 10);
  const delta = rng.int(1, 4);
  const inn = out + n * delta;
  const down = rng.chance(0.3);
  const nm = down ? out - n * delta : inn;
  need(nm > 5, "age too small");
  const newAvg = avg + (down ? -delta : delta);
  ensure(avg * n - out + nm === newAvg * n, "replacement mismatch");
  if (rng.chance(0.5)) return nq(rng, "ages-averages", `The average age of ${n} members of a team is ${avg} years. When a member aged ${out} years is replaced by a new member, the average age ${down ? "decreases" : "increases"} by ${delta} year${delta > 1 ? "s" : ""}. What is the age of the new member?`, nm, [out, out + delta, out - n * (down ? -delta : delta), nm + n], `Change in total age = ${n} \xD7 ${delta} = ${n * delta} years (${down ? "decrease" : "increase"}).
New member's age = ${out} ${down ? "\u2212" : "+"} ${n * delta} = ${nm} years.`, { post: " years" });
  return nq(rng, "ages-averages", `The average age of ${n} persons is ${avg} years. If a person aged ${out} years leaves and a new person aged ${nm} years joins, what is the new average age?`, newAvg, [avg, avg + (nm - out) / 2, avg + (nm - out), newAvg + 1], `Total age = ${n} \xD7 ${avg} = ${avg * n}.
New total = ${avg * n} \u2212 ${out} + ${nm} = ${avg * n - out + nm}.
New average = ${avg * n - out + nm}/${n} = ${newAvg} years.`, { post: " years" });
}
function agAddOne(rng) {
  const n = rng.int(5, 15);
  const x = rng.int(20, 80);
  const delta = rng.int(1, 6);
  const sign = rng.chance(0.75) ? 1 : -1;
  const y = x + sign * delta;
  const newItem = (n + 1) * y - n * x;
  need(newItem > 5, "unsuitable");
  ensure((n * x + newItem) / (n + 1) === y, "add-one mismatch");
  const c = rng.pick([
    { metric: "weight (in kg)", group: "players", one: "player" },
    { metric: "age (in years)", group: "members", one: "member" },
    { metric: "marks", group: "students", one: "student" },
    { metric: "monthly salary (in \u20B9 thousand)", group: "employees", one: "employee" }
  ]);
  return nq(rng, "ages-averages", `The average ${c.metric} of ${n} ${c.group} is ${x}. When another ${c.one} joins the group, the average becomes ${y}. What is the ${c.metric.replace(/ (.*)/, "")} of the new ${c.one}?`, newItem, [y, x, newItem + delta * 2, newItem + 10, Math.max(1, newItem - delta * 3)], `Total of ${n} = ${n} \xD7 ${x} = ${n * x}.
Total of ${n + 1} = ${n + 1} \xD7 ${y} = ${(n + 1) * y}.
New entry = ${(n + 1) * y} \u2212 ${n * x} = ${newItem}.`);
}
function agSubsets(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const mid = rng.int(10, 60);
    const nums = [rng.int(10, 60), rng.int(10, 60), mid, rng.int(10, 60), rng.int(10, 60)];
    const total2 = nums.reduce((a, b) => a + b, 0);
    const f3 = nums[0] + nums[1] + nums[2];
    const l3 = nums[2] + nums[3] + nums[4];
    if (total2 % 5 !== 0 || f3 % 3 !== 0 || l3 % 3 !== 0) continue;
    const avg = total2 / 5;
    const a1 = f3 / 3;
    const a2 = l3 / 3;
    const res = 3 * a1 + 3 * a2 - 5 * avg;
    ensure(res === mid, "subset averages mismatch");
    return nq(rng, "ages-averages", `The average of five numbers is ${avg}. The average of the first three numbers is ${a1} and the average of the last three numbers is ${a2}. What is the third number?`, mid, [a1 + a2 - avg, avg, (a1 + a2) / 2, mid + 5], `Sum of all five = ${5 * avg}; sum of first three = ${3 * a1}; sum of last three = ${3 * a2}.
Third number = ${3 * a1} + ${3 * a2} \u2212 ${5 * avg} = ${mid}.`);
  }
  throw new Reject("subsets: no parameters");
}
function agWeighted(rng, d) {
  const n1 = rng.int(2, 8) * 5;
  const n2 = rng.int(2, 8) * 5;
  const x = rng.int(40, 80);
  const y = rng.int(40, 80);
  need(x !== y, "same");
  const avg = fdiv(P(n1 * x + n2 * y), P(n1 + n2));
  need(terminating(avg, 2), "unclean");
  ensure(feq(avg, fadd(P(x), fdiv(P(n2 * (y - x)), P(n1 + n2)))), "weighted average mismatch");
  const ctx = rng.pick([["boys", "girls", "marks"], ["men", "women", "age (in years)"], ["junior", "senior", "salary (in \u20B9 thousand)"]]);
  if (d === "hard" && rng.chance(0.5)) {
    const ans = n1;
    return nq(rng, "ages-averages", `In a class, the average ${ctx[2]} of ${ctx[0]} is ${x} and that of ${ctx[1]} is ${y}. If there are ${n2} ${ctx[1]} and the average of the whole class is ${decStr(avg, 2)}, how many ${ctx[0]} are there?`, ans, [n2, n1 + n2, (n1 + n2) / 2, n1 + 5], `Let ${ctx[0]} = n: ${x}n + ${y} \xD7 ${n2} = ${decStr(avg, 2)}(n + ${n2}).
(${decStr(avg, 2)} \u2212 ${x})n = (${y} \u2212 ${decStr(avg, 2)}) \xD7 ${n2} \u21D2 n = ${n1}.`);
  }
  return nq(rng, "ages-averages", `The average ${ctx[2]} of ${n1} ${ctx[0]} is ${x} and the average ${ctx[2]} of ${n2} ${ctx[1]} is ${y}. What is the average ${ctx[2]} of all of them together?`, avg, [(x + y) / 2, fval(avg) + 2, fval(avg) - 2], `Total = ${n1} \xD7 ${x} + ${n2} \xD7 ${y} = ${n1 * x} + ${n2 * y} = ${n1 * x + n2 * y}.
Average = ${n1 * x + n2 * y}/${n1 + n2} = ${decStr(avg, 2)}.`);
}
function agConsecutive(rng) {
  const n = rng.pick([5, 7, 9]);
  const kind = rng.pick(["even", "odd", "natural"]);
  const mid = kind === "natural" ? rng.int(12, 60) : kind === "even" ? rng.int(8, 40) * 2 : rng.int(8, 40) * 2 + 1;
  const step = kind === "natural" ? 1 : 2;
  const half = (n - 1) / 2;
  const seq2 = Array.from({ length: n }, (_, i) => mid + (i - half) * step);
  ensure(seq2.reduce((a, b) => a + b, 0) === n * mid, "consecutive sum mismatch");
  const sumTxt = `${n * mid}`;
  const largest = seq2[n - 1];
  const smallest = seq2[0];
  if (rng.chance(0.5)) return nq(rng, "ages-averages", `The sum of ${n} consecutive ${kind === "natural" ? "" : kind + " "}numbers is ${sumTxt}. What is the largest of these numbers?`, largest, [smallest, mid, largest + step, largest - step], `Middle number = ${sumTxt}/${n} = ${mid}.
Largest = ${mid} + ${half} \xD7 ${step} = ${largest}.`);
  return nq(rng, "ages-averages", `The average of ${n} consecutive ${kind === "natural" ? "" : kind + " "}numbers is ${mid}. What is the smallest of these numbers?`, smallest, [largest, mid - step, smallest + step, mid - half], `The numbers are ${seq2.join(", ")}.
Smallest = ${mid} \u2212 ${half} \xD7 ${step} = ${smallest}.`);
}
function agBatsman(rng) {
  const n = rng.int(10, 20);
  const a = rng.int(25, 55);
  const delta = rng.int(2, 5);
  const runs = a + n * delta;
  ensure(((n - 1) * a + runs) / n === a + delta, "batsman mismatch");
  return nq(rng, "ages-averages", `A batsman's average after ${n} innings is ${a + delta}. His average increased by ${delta} after the ${n}th innings. How many runs did he score in the ${n}th innings?`, runs, [a + delta, a * n, (a + delta) * n, runs - n], `Total after ${n} innings = ${n} \xD7 ${a + delta} = ${n * (a + delta)}.
Total after ${n - 1} innings = ${n - 1} \xD7 ${a} = ${(n - 1) * a}.
Runs in ${n}th innings = ${n * (a + delta)} \u2212 ${(n - 1) * a} = ${runs}.`);
}
function agClassTeacher(rng) {
  const n = rng.int(20, 40);
  const a = rng.int(12, 17);
  const up = rng.int(1, 2);
  const t = (a + up) * (n + 1) - a * n;
  ensure((a * n + t) / (n + 1) === a + up, "teacher mismatch");
  return nq(rng, "ages-averages", `The average age of a class of ${n} students is ${a} years. If the teacher's age is also included, the average age increases by ${up} year${up > 1 ? "s" : ""}. What is the age of the teacher?`, t, [a + up, t + up * 5, t - up * 5, t - 7], `Total age of students = ${n} \xD7 ${a} = ${n * a}.
Total with teacher = ${n + 1} \xD7 ${a + up} = ${(n + 1) * (a + up)}.
Teacher's age = ${(n + 1) * (a + up)} \u2212 ${n * a} = ${t} years.`, { post: " years" });
}
function agSumMult(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const B = rng.int(12, 40);
    const n = rng.int(3, 10);
    const m = rng.int(2, 4);
    if (B - n < 4) continue;
    const A = m * (B - n) + n;
    if (A <= B || A > 90) continue;
    const S = A + B;
    ensure(A - n === m * (B - n), "age sum-multiple mismatch");
    const nm = pickNames(rng, 2);
    return nq(rng, "ages-averages", `The sum of the present ages of ${nm[0]} and ${nm[1]} is ${S} years. ${n} years ago, ${nm[0]}'s age was ${m} times ${nm[1]}'s age. What is ${nm[1]}'s present age?`, B, [A, B - n, B + n, S - m * n], `Let ${nm[1]}'s present age be x; ${nm[0]}'s = ${S} \u2212 x.
(${S} \u2212 x \u2212 ${n}) = ${m}(x \u2212 ${n}) \u21D2 ${S - n + m * n} = ${m + 1}x \u21D2 x = ${B}.`, { post: " years" });
  }
  throw new Reject("sum-multiple: no parameters");
}
function agThreeAvg(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const [A, B, C] = [rng.int(15, 60), rng.int(15, 60), rng.int(15, 60)];
    if ((A + B + C) % 3 !== 0 || (A + B) % 2 !== 0 || (B + C) % 2 !== 0 || (/* @__PURE__ */ new Set([A, B, C])).size < 3) continue;
    const x = (A + B + C) / 3;
    const y = (A + B) / 2;
    const z = (B + C) / 2;
    ensure(2 * y + 2 * z - 3 * x === B, "three-average mismatch");
    return nq(rng, "ages-averages", `The average weight of A, B and C is ${x} kg. The average weight of A and B is ${y} kg and that of B and C is ${z} kg. What is the weight of B (in kg)?`, B, [y, z, x, B + 3], `A + B + C = ${3 * x}; A + B = ${2 * y}; B + C = ${2 * z}.
B = (A + B) + (B + C) \u2212 (A + B + C) = ${2 * y} + ${2 * z} \u2212 ${3 * x} = ${B} kg.`);
  }
  throw new Reject("three-average: no parameters");
}
var AGES_TPLS = [
  { name: "ag-summult", d: "hard", gen: (r) => agSumMult(r) },
  { name: "ag-threeavg", d: "hard", gen: (r) => agThreeAvg(r) },
  { name: "ag-ratioages", gen: agRatioAges },
  { name: "ag-agoratio", gen: (r) => agAgoRatio(r) },
  { name: "ag-multiple", gen: (r) => agMultiple(r) },
  { name: "ag-replace", gen: (r) => agReplace(r) },
  { name: "ag-addone", gen: (r) => agAddOne(r) },
  { name: "ag-subsets", gen: (r) => agSubsets(r) },
  { name: "ag-weighted", gen: agWeighted },
  { name: "ag-consecutive", gen: (r) => agConsecutive(r) },
  { name: "ag-batsman", gen: (r) => agBatsman(r) },
  { name: "ag-teacher", d: "medium", gen: (r) => agClassTeacher(r) }
];

// src/lib/mocks/quant/arith2.ts
var P2 = (n) => F(n);
var pc2 = (n) => typeof n === "number" ? String(n) : decStr(n, 2);
var lcmAll = (xs) => xs.reduce((a, b) => lcm(a, b), 1);
var RATES = [4, 5, 6, 8, 10, 12, 15, 20];
function siBasic(rng, d) {
  const Pn = rstep(rng, 1e3, d === "hard" ? 4e4 : 2e4, 500);
  const r = rng.pick(RATES);
  const t = rng.int(2, d === "hard" ? 9 : 6);
  const si = Pn * r * t / 100;
  need(Number.isInteger(si), "unclean");
  const nm = pickMen(rng, 1)[0];
  const form = rng.int(0, 3);
  let si2 = 0;
  for (let y = 0; y < t; y++) si2 += Pn * r / 100;
  ensure(si2 === si, "simple interest mismatch");
  if (form === 0) return nq(rng, "interest", `${nm} invested ${inr(Pn)} at ${r}% per annum simple interest for ${t} years. What is the total amount he gets at the end of ${t} years?`, Pn + si, [si, Pn + si / t, Pn + Pn * r * (t + 1) / 100], `SI = ${Pn} \xD7 ${r} \xD7 ${t}/100 = ${si}.
Amount = ${Pn} + ${si} = ${inr(Pn + si)}.`, { pre: "\u20B9" });
  if (form === 1) return nq(rng, "interest", `A sum of ${inr(Pn)} becomes ${inr(Pn + si)} in ${t} years at simple interest. What is the rate of interest per annum?`, r, [r + 2, r - 1 > 0 ? r - 1 : r + 3, si * 100 / (Pn + si) / t, r * 2], `SI = ${Pn + si} \u2212 ${Pn} = ${si}.
Rate = ${si} \xD7 100/(${Pn} \xD7 ${t}) = ${r}%.`, { post: "%" });
  if (form === 2) return nq(rng, "interest", `At what rate of simple interest per annum will ${inr(Pn)} earn ${inr(si)} in ${t} years?`, r, [r + 1, r + 3, r * 2, si / Pn], `Rate = ${si} \xD7 100/(${Pn} \xD7 ${t}) = ${r}%.`, { post: "%" });
  return nq(rng, "interest", `In how many years will ${inr(Pn)} earn a simple interest of ${inr(si)} at ${r}% per annum?`, t, [t + 1, t - 1 > 0 ? t - 1 : t + 2, t * 2, si / Pn], `Time = ${si} \xD7 100/(${Pn} \xD7 ${r}) = ${t} years.`, { post: " years" });
}
function ciAmount(Pn, r, n) {
  const g = F(100 + r, 100);
  let cur = P2(Pn);
  const years2 = [];
  for (let i = 0; i < n; i++) {
    cur = fmul(cur, g);
    years2.push(cur);
  }
  return { amt: cur, years: years2 };
}
function ciPrincipal(rng, r, n, lo, hi) {
  const reduced = F(100 + r, 100);
  const step = lcm(reduced.d ** n, 100);
  return rstep(rng, lo, hi, step);
}
function ciBasic(rng, d) {
  const r = rng.pick(d === "hard" ? [5, 10, 20, 25] : [5, 10, 20]);
  const n = d === "hard" ? rng.int(2, 3) : 2;
  const Pn = ciPrincipal(rng, r, n, 800, d === "hard" ? 6e4 : 3e4);
  const { amt, years: years2 } = ciAmount(Pn, r, n);
  need(fint(amt), "amount not integral");
  ensure(feq(amt, fdiv(fmul(P2(Pn), P2((100 + r) ** n)), P2(100 ** n))), "compound interest mismatch");
  const ci = amt.n - Pn;
  const si = Pn * r * n / 100;
  const form = rng.int(0, 1);
  const why = `Amount after ${n} years = ${Pn} \xD7 (${100 + r}/100)^${n} = ${years2.map((y) => pc2(y)).join(" \u2192 ")}.
CI = ${amt.n} \u2212 ${Pn} = ${ci}.`;
  if (form === 0) return nq(rng, "interest", `What is the compound interest on ${inr(Pn)} at ${r}% per annum for ${n} years?`, ci, [si, amt.n, Pn * r * (n + 1) / 100, ci + 100], why, { pre: "\u20B9" });
  return nq(rng, "interest", `What amount will ${inr(Pn)} become in ${n} years at ${r}% per annum compounded annually?`, amt, [Pn + si, ci, Pn + si + 100], why, { pre: "\u20B9" });
}
function ciSiDiff(rng, d) {
  const r = rng.pick([5, 10, 15, 20, 25]);
  const three2 = d === "hard" && rng.chance(0.5);
  const n = three2 ? 3 : 2;
  const step = three2 ? lcm(100 ** 3 / gcd(100 ** 3, r * r * (300 + r)), 100) : 1e4 / gcd(1e4, r * r);
  const Pn = rstep(rng, 2e3, 4e4, Math.max(100, step));
  const ci = fsub(ciAmount(Pn, r, n).amt, P2(Pn));
  const si = P2(Pn * r * n / 100);
  const diff = fsub(ci, si);
  need(fint(diff) && diff.n > 0, "difference not integral");
  const formula = three2 ? fdiv(P2(Pn * r * r * (300 + r)), P2(1e6)) : fdiv(P2(Pn * r * r), P2(1e4));
  ensure(feq(diff, formula), "CI-SI difference mismatch");
  const form = rng.int(0, three2 ? 0 : 2);
  if (form === 0) return nq(rng, "interest", `What is the difference between the compound interest and the simple interest on ${inr(Pn)} at ${r}% per annum for ${n} years?`, diff, [si, ci, fdiv(P2(Pn * r), P2(100)), fadd(diff, P2(Pn / 100))], three2 ? `CI \u2212 SI (3 years) = P(r/100)\xB2(3 + r/100) = ${Pn} \xD7 (${r}/100)\xB2 \xD7 (3 + ${r}/100) = ${inr(diff.n)}.` : `CI \u2212 SI (2 years) = P(r/100)\xB2 = ${Pn} \xD7 (${r}/100)\xB2 = ${inr(diff.n)}.`, { pre: "\u20B9" });
  if (form === 1) return nq(rng, "interest", `The difference between the compound interest and the simple interest on a certain sum at ${r}% per annum for 2 years is ${inr(diff.n)}. What is the sum?`, Pn, [fdiv(P2(diff.n * 100), P2(r)), diff.n * 100, fdiv(P2(diff.n * 1e4), P2(r * r * 2)), Pn + 1e3], `CI \u2212 SI = P(r/100)\xB2 \u21D2 ${diff.n} = P \xD7 (${r}/100)\xB2.
P = ${diff.n} \xD7 10000/${r * r} = ${inr(Pn)}.`, { pre: "\u20B9" });
  return nq(rng, "interest", `The difference between the compound interest and the simple interest on ${inr(Pn)} for 2 years is ${inr(diff.n)}. What is the rate of interest per annum?`, r, [r * 2, r / 2, r + 5, fdiv(P2(diff.n * 100), P2(Pn)).n], `CI \u2212 SI = P(r/100)\xB2 \u21D2 ${diff.n} = ${Pn} \xD7 r\xB2/10000.
r\xB2 = ${diff.n * 1e4 / Pn} \u21D2 r = ${r}%.`, { post: "%" });
}
function siTwoAmounts(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const Pn = rstep(rng, 2e3, 3e4, 500);
    const r = rng.pick(RATES);
    const t1 = rng.int(2, 4);
    const t2 = t1 + rng.int(1, 3);
    const yearly = Pn * r / 100;
    if (!Number.isInteger(yearly)) continue;
    const a1 = Pn + yearly * t1;
    const a2 = Pn + yearly * t2;
    ensure((a2 - a1) / (t2 - t1) === yearly && a1 - t1 * yearly === Pn, "two-amount SI mismatch");
    const ask = rng.int(0, 1);
    if (ask === 0) return nq(rng, "interest", `A sum of money amounts to ${inr(a1)} in ${t1} years and to ${inr(a2)} in ${t2} years at simple interest. What is the sum?`, Pn, [yearly, a1 - yearly, a1 - t2 * yearly + 500, a1], `SI for ${t2 - t1} year${t2 - t1 > 1 ? "s" : ""} = ${a2} \u2212 ${a1} = ${a2 - a1}, so SI for 1 year = ${yearly}.
Sum = ${a1} \u2212 ${t1} \xD7 ${yearly} = ${inr(Pn)}.`, { pre: "\u20B9" });
    return nq(rng, "interest", `A sum of money amounts to ${inr(a1)} in ${t1} years and to ${inr(a2)} in ${t2} years at simple interest. What is the rate of interest per annum?`, r, [r + 2, r - 1, yearly * 100 / a1, r * 2], `SI for 1 year = (${a2} \u2212 ${a1})/${t2 - t1} = ${yearly}.
Sum = ${a1} \u2212 ${t1} \xD7 ${yearly} = ${Pn}.
Rate = ${yearly} \xD7 100/${Pn} = ${r}%.`, { post: "%" });
  }
  throw new Reject("si two amounts");
}
function ciHalfYearly(rng) {
  const r = rng.pick([8, 10, 20, 12, 16]);
  const years2 = rng.pick([1, 1.5]);
  const periods = years2 * 2;
  const reduced = F(200 + r, 200);
  const Pn = rstep(rng, 2e3, 4e4, lcm(reduced.d ** periods, 100));
  let cur = P2(Pn);
  for (let i = 0; i < periods; i++) cur = fmul(cur, reduced);
  need(fint(cur), "not integral");
  ensure(feq(cur, fdiv(fmul(P2(Pn), P2((200 + r) ** periods)), P2(200 ** periods))), "half-yearly mismatch");
  const ci = cur.n - Pn;
  const annual = ciAmount(Pn, r, Math.ceil(years2)).amt;
  const form = rng.int(0, 1);
  const why = `Rate per half-year = ${r / 2}%, number of half-years = ${periods}.
Amount = ${Pn} \xD7 (${200 + r}/200)^${periods} = ${inr(cur.n)}.
CI = ${cur.n} \u2212 ${Pn} = ${ci}.`;
  if (form === 0) return nq(rng, "interest", `What is the compound interest on ${inr(Pn)} at ${r}% per annum for ${years2} ${years2 === 1 ? "year" : "years"}, interest being compounded half-yearly?`, ci, [cur.n, Pn * r * years2 / 100, annual.n - Pn, ci + 100], why, { pre: "\u20B9" });
  return nq(rng, "interest", `What amount will ${inr(Pn)} become in ${years2} ${years2 === 1 ? "year" : "years"} at ${r}% per annum compounded half-yearly?`, cur, [fadd(P2(Pn), P2(Pn * r * years2 / 100)), annual, P2(ci)], why, { pre: "\u20B9" });
}
function siDoubling(rng) {
  const x = rng.pick([4, 5, 8, 10, 20, 25]);
  const m = rng.pick([2, 3, 4]);
  const form = rng.int(0, 2);
  if (form === 0) return nq(rng, "interest", `At what rate of simple interest per annum will a sum of money become ${m} times itself in ${x} years?`, F((m - 1) * 100, x), [100 / x, (m - 1) * 10, m * 100 / x, (m - 1) * 100 / (x + 1)], `Interest = ${m - 1} \xD7 principal in ${x} years.
Rate = ${(m - 1) * 100}/${x} = ${pc2(F((m - 1) * 100, x))}%.`, { post: "%" });
  if (form === 1) return nq(rng, "interest", `A sum of money doubles itself in ${x} years at simple interest. In how many years will it become ${m + 1} times itself?`, m * x, [(m + 1) * x, x * 2, m * x + x, x + m], `Doubles in ${x} years \u21D2 interest = principal in ${x} years.
To become ${m + 1} times, interest = ${m} \xD7 principal \u21D2 ${m} \xD7 ${x} = ${m * x} years.`, { post: " years" });
  const rr = F(100, x);
  return nq(rng, "interest", `In how many years will a sum of money become ${m} times itself at ${pc2(rr)}% per annum simple interest?`, F((m - 1) * x, 1), [x, m * x, (m - 1) * x + 2, (m + 1) * x], `Interest needed = ${m - 1} \xD7 principal.
Time = ${(m - 1) * 100}/${pc2(rr)} = ${(m - 1) * x} years.`, { post: " years" });
}
function siSplit(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const p1 = rstep(rng, 2e3, 2e4, 500);
    const p2 = rstep(rng, 2e3, 2e4, 500);
    const r1 = rng.pick([4, 5, 6, 8, 10]);
    const r2 = rng.pick([8, 10, 12, 15]);
    if (r1 === r2 || p1 === p2) continue;
    const X = p1 + p2;
    const I = (p1 * r1 + p2 * r2) / 100;
    if (!Number.isInteger(I)) continue;
    ensure((I * 100 - X * r2) / (r1 - r2) === p1, "split interest mismatch");
    const nm = pickNames(rng, 1)[0];
    return nq(rng, "interest", `${nm} lent ${inr(X)} in two parts, one at ${r1}% and the other at ${r2}% per annum simple interest. If the total interest after 1 year is ${inr(I)}, what is the amount lent at ${r1}%?`, p1, [p2, X / 2, p1 + 1e3, fdiv(P2(I * 100), P2(r1)).n], `Let the part at ${r1}% be x: ${r1}x/100 + ${r2}(${X} \u2212 x)/100 = ${I}.
${r1}x + ${r2 * X} \u2212 ${r2}x = ${I * 100} \u21D2 ${r2 - r1}x = ${r2 * X - I * 100}.
x = ${inr(p1)}.`, { pre: "\u20B9" });
  }
  throw new Reject("si split");
}
function ciInstalments(rng) {
  const r = rng.pick([5, 10, 20, 25]);
  const q = F(100, 100 + r);
  for (let tries = 0; tries < 200; tries++) {
    const I = rstep(rng, 500, 2e4, 100) * 1;
    const L = fmul(P2(I), fadd(q, fmul(q, q)));
    if (!fint(L)) continue;
    let bal = L;
    bal = fsub(fmul(bal, F(100 + r, 100)), P2(I));
    bal = fsub(fmul(bal, F(100 + r, 100)), P2(I));
    ensure(bal.n === 0, "instalment schedule does not clear the loan");
    const nm = pickMen(rng, 1)[0];
    return nq(rng, "interest", `${nm} borrowed ${inr(L.n)} at ${r}% per annum compound interest and agreed to repay it in two equal annual instalments. What is the amount of each instalment?`, I, [fdiv(P2(L.n), P2(2)), fdiv(fmul(P2(L.n), F(100 + r, 100)), P2(2)), I + 100, fadd(fdiv(P2(L.n), P2(2)), P2(L.n * r / 100)).n], `Let each instalment be x: x/(1 + ${r}/100) + x/(1 + ${r}/100)\xB2 = ${L.n}.
x \xD7 (${pc2(q)} + ${pc2(fmul(q, q))}) = ${L.n} \u21D2 x = ${inr(I)}.`, { pre: "\u20B9" });
  }
  throw new Reject("instalments");
}
function ciRateFromAmounts(rng) {
  const r = rng.pick([5, 10, 20, 25]);
  const n = 2;
  const Pn = ciPrincipal(rng, r, 3, 800, 4e4);
  const a2 = ciAmount(Pn, r, n).amt;
  const a3 = ciAmount(Pn, r, n + 1).amt;
  need(fint(a2) && fint(a3), "unclean");
  const rate = fdiv(fmul(fsub(a3, a2), P2(100)), a2);
  ensure(feq(rate, P2(r)), "rate from amounts mismatch");
  return nq(rng, "interest", `A sum of money amounts to ${inr(a2.n)} in 2 years and to ${inr(a3.n)} in 3 years at compound interest (compounded annually). What is the rate of interest per annum?`, r, [r + 5, r - 2 > 0 ? r - 2 : r + 2, fdiv(P2(100 * (a3.n - a2.n)), P2(a3.n)).n, r * 2], `Interest for the 3rd year = ${a3.n} \u2212 ${a2.n} = ${a3.n - a2.n}, earned on ${a2.n}.
Rate = ${a3.n - a2.n}/${a2.n} \xD7 100 = ${r}%.`, { post: "%" });
}
function ciSiRate(rng) {
  const r = rng.pick([5, 10, 15, 20, 25]);
  const Pn = rstep(rng, 2e3, 4e4, 1e4 / gcd(1e4, r * r));
  const si2 = Pn * r * 2 / 100;
  const diff = Pn * r * r / 1e4;
  need(Number.isInteger(diff), "unclean");
  ensure(200 * diff / si2 === r, "ci-si rate mismatch");
  return nq(rng, "interest", `The simple interest on a sum for 2 years is ${inr(si2)} and the difference between the compound interest and the simple interest for 2 years is ${inr(diff)}. What is the rate of interest per annum?`, r, [r * 2, r / 2, diff * 100 / si2, r + 5], `CI \u2212 SI = P(r/100)\xB2 and SI = 2Pr/100.
Ratio (CI \u2212 SI)/SI = r/200 \u21D2 r = 200 \xD7 ${diff}/${si2} = ${r}%.`, { post: "%" });
}
var INTEREST_TPLS = [
  { name: "si-basic", d: "medium", gen: siBasic },
  { name: "ci-basic", gen: ciBasic },
  { name: "ci-si-diff", gen: ciSiDiff },
  { name: "si-twoamounts", gen: (r) => siTwoAmounts(r) },
  { name: "ci-halfyearly", gen: (r) => ciHalfYearly(r) },
  { name: "si-doubling", d: "medium", gen: (r) => siDoubling(r) },
  { name: "si-split", d: "hard", gen: (r) => siSplit(r) },
  { name: "ci-instalments", d: "hard", gen: (r) => ciInstalments(r) },
  { name: "ci-rate-from-amounts", gen: (r) => ciRateFromAmounts(r) },
  { name: "ci-si-rate", d: "hard", gen: (r) => ciSiRate(r) }
];
function daysTogether(rng, d) {
  const n = d === "hard" || rng.chance(0.4) ? 3 : 2;
  for (let tries = 0; tries < 300; tries++) {
    const e = Array.from({ length: n }, () => rng.int(1, 12));
    const s = e.reduce((a, b) => a + b, 0);
    const W = lcmAll([...e, s]) * rng.int(1, 4);
    const days2 = e.map((x) => W / x);
    const tog = W / s;
    if (days2.some((x) => x < 5 || x > 90) || tog < 2 || tog > 40 || new Set(days2).size < n) continue;
    const inv = days2.reduce((acc, x) => fadd(acc, F(1, x)), F(0));
    ensure(feq(fdiv(P2(1), inv), F(tog)), "time-work mismatch between LCM and fraction methods");
    const nm = rng.chance(0.5) ? ["A", "B", "C"].slice(0, n) : pickNames(rng, n);
    const who = n === 2 ? `${nm[0]} and ${nm[1]}` : `${nm[0]}, ${nm[1]} and ${nm[2]}`;
    const form = rng.int(0, 1);
    const why = `Take total work = LCM = ${W} units.
Efficiencies: ${nm.map((x, i) => `${x} = ${W}/${days2[i]} = ${e[i]}`).join(", ")}.
Together = ${s} units/day \u21D2 ${W}/${s} = ${tog} days.`;
    if (form === 0) return nq(rng, "time-work", `${who} can complete a piece of work ${n === 2 ? "alone " : ""}in ${days2.join(", ").replace(/, ([^,]*)$/, " and $1")} days respectively. In how many days will they complete it working together?`, tog, [days2[0], fval(F(days2.reduce((a, b) => a + b, 0), n)), tog + 1, tog * 2], why, { post: " days" });
    return nq(rng, "time-work", `${nm[0]} can do a work in ${days2[0]} days and ${nm[1]} in ${days2[1]} days${n === 3 ? `, while ${nm[2]} can do it in ${days2[2]} days` : ""}. If all of them work together, in how many days will the work be finished?`, tog, [fval(F(days2.reduce((a, b) => a + b, 0), n)), Math.max(...days2) - Math.min(...days2), tog + 2, tog * 2], why, { post: " days" });
  }
  throw new Reject("days together");
}
function leaves(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const eA = rng.int(1, 9);
    const eB = rng.int(1, 9);
    if (eA === eB) continue;
    const W = lcmAll([eA, eB, eA + eB]) * rng.int(1, 4);
    const a = W / eA;
    const b = W / eB;
    const k = rng.int(2, 8);
    if ((W + eA * k) % (eA + eB) !== 0) continue;
    const T2 = (W + eA * k) / (eA + eB);
    if (T2 <= k || T2 > 40 || a > 60 || b > 60 || a < 6 || b < 6) continue;
    const lhs = fadd(fmul(F(T2 - k), F(1, a)), fmul(F(T2), F(1, b)));
    ensure(feq(lhs, F(1)), "leaving-midway: schedule does not complete the work");
    const [pa, pb] = rng.chance(0.5) ? ["A", "B"] : pickNames(rng, 2);
    return nq(rng, "time-work", `${pa} and ${pb} can complete a work in ${a} days and ${b} days respectively. They start working together, but ${pa} leaves ${k} days before the work is completed. In how many days is the whole work completed?`, T2, [Math.round(a * b / (a + b)), T2 - 1, T2 + 2, a - k], `Total work = ${W} units; ${pa} = ${eA}/day, ${pb} = ${eB}/day.
${pb} works all T days, ${pa} works (T \u2212 ${k}) days: ${eA}(T \u2212 ${k}) + ${eB}T = ${W}.
${eA + eB}T = ${W + eA * k} \u21D2 T = ${T2} days.`, { post: " days" });
  }
  throw new Reject("leaves");
}
function pipes(rng, d) {
  for (let tries = 0; tries < 400; tries++) {
    const eA = rng.int(2, 9);
    const eB = rng.int(1, 8);
    const eC = rng.int(1, eA + eB - 1);
    const net = eA + eB - eC;
    const W = lcmAll([eA, eB, eC, net]) * rng.int(1, 2);
    const a = W / eA;
    const b = W / eB;
    const c = W / eC;
    const T2 = W / net;
    if (a > 60 || b > 60 || c > 80 || T2 > 60 || T2 < 3 || a < 3 || b < 3 || c < 3) continue;
    const inv = fsub(fadd(F(1, a), F(1, b)), F(1, c));
    ensure(feq(fdiv(P2(1), inv), F(T2)), "pipes mismatch between methods");
    const form = rng.int(0, d === "hard" ? 2 : 1);
    const why = `Tank capacity = LCM = ${W} units.
A fills ${eA}/h, B fills ${eB}/h, C empties ${eC}/h.
Net = ${eA} + ${eB} \u2212 ${eC} = ${net}/h.`;
    if (form === 0) return nq(rng, "time-work", `Pipe A can fill a tank in ${a} hours and pipe B in ${b} hours, while pipe C can empty the full tank in ${c} hours. If all three pipes are opened together, in how many hours will the tank be completely filled?`, T2, [fval(F(a * b, a + b)), T2 + 1, T2 * 2, fval(F(a + b - c, 1))], `${why}
Time = ${W}/${net} = ${T2} hours.`, { post: " hours" });
    if (form === 1) return nq(rng, "time-work", `Pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, while pipe C, fitted at the bottom, can empty the full tank in ${c} hours. If all three pipes are open, how long will it take to fill the empty tank?`, T2, [fval(F(a * b, a + b)), T2 - 1 > 0 ? T2 - 1 : T2 + 3, T2 + 3, c - a], `${why}
Time = ${W}/${net} = ${T2} hours.`, { post: " hours" });
    const eL = eC;
    const withLeak = W / (eA - eL > 0 ? eA - eL : 1);
    if (eA - eL <= 0 || withLeak > 90) continue;
    ensure(feq(fdiv(P2(1), fsub(F(1, a), F(1, c))), F(withLeak)), "leak mismatch");
    return nq(rng, "time-work", `A tank is filled by a pipe in ${a} hours. Because of a leak in the bottom, it takes ${withLeak} hours to fill. In how many hours will the leak alone empty the full tank?`, c, [withLeak - a, withLeak, a + withLeak, fval(F(a * withLeak, a + withLeak))], `Capacity = ${W} units; pipe = ${eA}/h; with leak = ${W}/${withLeak} = ${eA - eL}/h.
Leak = ${eA} \u2212 ${eA - eL} = ${eL}/h \u21D2 ${W}/${eL} = ${c} hours.`, { post: " hours" });
  }
  throw new Reject("pipes");
}
function efficiency(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const p = rng.pick([20, 25, 50, 60, 75, 100, 150, 40]);
    const ratio2 = F(100 + p, 100);
    const u = ratio2.n;
    const v = ratio2.d;
    const T2 = rng.int(2, 14) * u;
    const alone = (u + v) * T2 / u;
    const other = (u + v) * T2 / v;
    if (!Number.isInteger(alone) || !Number.isInteger(other) || alone > 80 || other > 120) continue;
    ensure(feq(fadd(F(1, alone), F(1, other)), F(1, T2)), "efficiency mismatch");
    const nm = pickNames(rng, 2);
    if (rng.chance(0.5)) return nq(rng, "time-work", `${nm[0]} is ${p}% more efficient than ${nm[1]}. Working together they can finish a job in ${T2} days. In how many days can ${nm[0]} alone finish the job?`, alone, [other, T2 * 2, fval(F(T2 * (100 + p), 100)), T2 + p / 10], `Efficiency ratio ${nm[0]} : ${nm[1]} = ${100 + p} : 100 = ${u} : ${v}.
Total work = (${u} + ${v}) \xD7 ${T2} = ${(u + v) * T2} units.
${nm[0]} alone = ${(u + v) * T2}/${u} = ${alone} days.`, { post: " days" });
    return nq(rng, "time-work", `${nm[0]} is ${p}% more efficient than ${nm[1]}. Working together they can finish a job in ${T2} days. In how many days can ${nm[1]} alone finish the job?`, other, [alone, T2 * 2, T2 + 10, fval(F(T2 * 100, 100 + p))], `Efficiency ratio ${nm[0]} : ${nm[1]} = ${u} : ${v}.
Total work = (${u} + ${v}) \xD7 ${T2} = ${(u + v) * T2} units.
${nm[1]} alone = ${(u + v) * T2}/${v} = ${other} days.`, { post: " days" });
  }
  throw new Reject("efficiency");
}
function wages(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const e = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
    const g = e.reduce((a, b) => gcd(a, b), 0);
    if (g !== 1 || new Set(e).size < 3) continue;
    const s = e.reduce((a, b) => a + b, 0);
    const W = lcmAll(e);
    const days2 = e.map((x) => W / x);
    if (days2.some((x) => x > 60 || x < 4)) continue;
    const unit = rng.int(2, 25) * 20;
    const total2 = s * unit;
    const nm = pickNames(rng, 3);
    const i = rng.int(0, 2);
    ensure(Math.abs(total2 * e[i] / s - e[i] * unit) < 1e-9, "wages share mismatch");
    return nq(rng, "time-work", `${nm[0]}, ${nm[1]} and ${nm[2]} can complete a work in ${days2[0]}, ${days2[1]} and ${days2[2]} days respectively. They work together on it and are paid ${inr(total2)} in all. What is the share of ${nm[i]}?`, e[i] * unit, [total2 * (s - e[i]) / (2 * s), total2 / 3, e[i] * unit + 100, total2 * e[(i + 1) % 3] / s], `Efficiencies (LCM = ${W}): ${e.join(" : ")}.
Wages are shared in the ratio of work done = ${e.join(" : ")}.
${nm[i]}'s share = ${total2} \xD7 ${e[i]}/${s} = ${inr(e[i] * unit)}.`, { pre: "\u20B9" });
  }
  throw new Reject("wages");
}
function alternate(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const eA = rng.int(2, 9);
    const eB = rng.int(1, 8);
    if (eA === eB) continue;
    const s = eA + eB;
    const W = lcmAll([eA, eB, s]) * rng.int(1, 3);
    const a = W / eA;
    const b = W / eB;
    if (a > 60 || b > 60 || a < 4 || b < 4 || W / s > 30) continue;
    const days2 = 2 * W / s;
    let done = 0;
    let t = 0;
    while (done < W) {
      done += t % 2 === 0 ? eA : eB;
      t++;
    }
    ensure(done === W && t === days2, "alternate-day simulation disagrees");
    return nq(rng, "time-work", `A can do a piece of work in ${a} days and B can do it in ${b} days. They work on alternate days, starting with A. In how many days will the work be completed?`, days2, [Math.round(a * b / (a + b)), days2 + 1, days2 - 1 > 0 ? days2 - 1 : days2 + 2, a + b], `Total work = ${W} units; A = ${eA}/day, B = ${eB}/day.
In 2 days they do ${s} units; ${W}/${s} = ${W / s} such cycles = ${days2} days.`, { post: " days" });
  }
  throw new Reject("alternate");
}
function partial(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.pick([10, 12, 15, 16, 20, 24, 25, 30, 40]);
    const b = rng.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60]);
    const x = rng.int(2, a - 2);
    const rest = fmul(fsub(F(1), F(x, a)), P2(b));
    if (!fint(rest) || a === b) continue;
    const nm = pickNames(rng, 2);
    return nq(rng, "time-work", `${nm[0]} alone can complete a work in ${a} days and ${nm[1]} alone in ${b} days. ${nm[0]} works for ${x} days and then leaves. In how many more days can ${nm[1]} finish the remaining work?`, rest, [x, fval(fmul(F(x, a), P2(b))), fval(rest) + 2, a - x], `Work done by ${nm[0]} = ${x}/${a}; remaining = ${a - x}/${a}.
${nm[1]} takes ${b} \xD7 ${a - x}/${a} = ${pc2(rest)} days.`, { post: " days" });
  }
  throw new Reject("partial");
}
function manDays(rng, d) {
  if (d === "hard" && rng.chance(0.5)) {
    for (let tries = 0; tries < 300; tries++) {
      const em = rng.int(2, 5);
      const ew = rng.int(1, em - 1);
      if (gcd(em, ew) !== 1) continue;
      const m1 = ew * rng.int(1, 3);
      const w1 = em * rng.int(1, 3);
      const D = rng.int(6, 24);
      if (m1 * em !== w1 * ew) continue;
      const m2 = rng.int(2, 8);
      const w2 = rng.int(2, 8);
      const W = m1 * em * D;
      const rate = m2 * em + w2 * ew;
      if (W % rate !== 0) continue;
      const D2 = W / rate;
      if (D2 < 2 || D2 > 40) continue;
      ensure(F(W, rate).n === D2, "men/women work mismatch");
      return nq(rng, "time-work", `${m1} men or ${w1} women can complete a work in ${D} days. In how many days can ${m2} men and ${w2} women together complete the same work?`, D2, [Math.round(m1 * D / (m2 + w2)), D2 + 2, D2 - 1 > 0 ? D2 - 1 : D2 + 3, D], `${m1} men = ${w1} women \u21D2 1 man = ${w1}/${m1} women = ${pc2(F(w1, m1))} women.
${m2} men + ${w2} women = ${pc2(fadd(fmul(P2(m2), F(w1, m1)), P2(w2)))} women.
Work = ${w1} \xD7 ${D} woman-days \u21D2 days = ${w1 * D}/${pc2(fadd(fmul(P2(m2), F(w1, m1)), P2(w2)))} = ${D2}.`, { post: " days" });
    }
    throw new Reject("men women");
  }
  for (let tries = 0; tries < 300; tries++) {
    const M = rng.int(2, 20) * 2;
    const D = rng.int(4, 30);
    const h = rng.int(5, 9);
    const M2 = rng.int(2, 20) * 2;
    const h2 = rng.int(5, 10);
    if (M === M2 && h === h2) continue;
    const num = M * D * h;
    if (num % (M2 * h2) !== 0) continue;
    const D2 = num / (M2 * h2);
    if (D2 < 2 || D2 > 60) continue;
    ensure(M * D * h === M2 * D2 * h2, "man-days mismatch");
    return nq(rng, "time-work", `${M} men can complete a work in ${D} days working ${h} hours a day. In how many days can ${M2} men complete the same work working ${h2} hours a day?`, D2, [Math.round(M * D / M2), D2 + 2, D2 * 2, D], `Men \xD7 days \xD7 hours = constant.
${M} \xD7 ${D} \xD7 ${h} = ${M2} \xD7 x \xD7 ${h2} \u21D2 x = ${num}/${M2 * h2} = ${D2} days.`, { post: " days" });
  }
  throw new Reject("man days");
}
function threePairs(rng) {
  for (let tries = 0; tries < 500; tries++) {
    const eA = rng.int(1, 9);
    const eB = rng.int(1, 9);
    const eC = rng.int(1, 9);
    if ((/* @__PURE__ */ new Set([eA, eB, eC])).size < 3) continue;
    const s1 = eA + eB;
    const s2 = eB + eC;
    const s3 = eC + eA;
    const S = eA + eB + eC;
    const W = lcmAll([s1, s2, s3, S, eA, eB, eC]);
    const dab = W / s1;
    const dbc = W / s2;
    const dca = W / s3;
    const tog = W / S;
    if (W > 400 || [dab, dbc, dca, tog].some((x) => x > 60 || x < 3)) continue;
    const aAlone = W / eA;
    if (aAlone > 130) continue;
    const half = fdiv(fadd(fadd(F(1, dab), F(1, dbc)), F(1, dca)), P2(2));
    ensure(feq(half, F(S, W)), "pair-work total rate mismatch");
    ensure(feq(fsub(half, F(1, dbc)), F(eA, W)), "pair-work A rate mismatch");
    if (rng.chance(0.5)) return nq(rng, "time-work", `A and B together can do a work in ${dab} days, B and C together in ${dbc} days, and C and A together in ${dca} days. In how many days can A, B and C together do the work?`, tog, [fval(F(dab * dbc * dca, dab * dbc + dbc * dca + dca * dab)), Math.round((dab + dbc + dca) / 3), tog + 2, tog * 2], `Total work = ${W} units.
(A+B) = ${s1}, (B+C) = ${s2}, (C+A) = ${s3} units/day.
2(A+B+C) = ${s1 + s2 + s3} \u21D2 A+B+C = ${S} units/day.
Days = ${W}/${S} = ${tog}.`, { post: " days" });
    return nq(rng, "time-work", `A and B together can do a work in ${dab} days, B and C together in ${dbc} days, and C and A together in ${dca} days. In how many days can A alone do the work?`, aAlone, [tog, dab, dca * 2, W / eB], `Total work = ${W} units.
(A+B) = ${s1}, (B+C) = ${s2}, (C+A) = ${s3} units/day.
A+B+C = ${S}; A = ${S} \u2212 ${s2} = ${eA} units/day.
Days = ${W}/${eA} = ${aAlone}.`, { post: " days" });
  }
  throw new Reject("three pairs");
}
var TIMEWORK_TPLS = [
  { name: "tw-together", gen: daysTogether },
  { name: "tw-leaves", gen: (r) => leaves(r) },
  { name: "tw-pipes", gen: pipes },
  { name: "tw-efficiency", gen: (r) => efficiency(r) },
  { name: "tw-wages", gen: (r) => wages(r) },
  { name: "tw-alternate", gen: (r) => alternate(r) },
  { name: "tw-partial", gen: (r) => partial(r) },
  { name: "tw-mandays", gen: manDays },
  { name: "tw-threepairs", d: "hard", gen: (r) => threePairs(r) }
];
function trainPlatform(rng) {
  const vms = rng.pick([10, 15, 20, 25, 30]);
  const kmph = vms * 18 / 5;
  const t1 = rng.int(6, 20);
  const L = vms * t1;
  const t2 = rng.int(t1 + 4, t1 + 25);
  const Pl = vms * t2 - L;
  need(L >= 60 && L <= 600 && Pl >= 80 && Pl <= 900 && L % 10 === 0 && Pl % 10 === 0, "lengths unsuitable");
  ensure((L + Pl) * 18 / (5 * t2) === kmph, "train speed mismatch");
  const form = rng.int(0, 2);
  if (form === 0) return nq(rng, "speed-distance", `A ${L} m long train crosses a ${Pl} m long platform in ${t2} seconds. What is the speed of the train in km/h?`, kmph, [(L + Pl) / t2, L / t2 * 3.6, kmph + 9, (L + Pl) * 18 / (5 * t1)], `Distance covered = ${L} + ${Pl} = ${L + Pl} m in ${t2} s.
Speed = ${L + Pl}/${t2} = ${vms} m/s = ${vms} \xD7 18/5 = ${kmph} km/h.`, { post: " km/h" });
  if (form === 1) return nq(rng, "speed-distance", `A train crosses a pole in ${t1} seconds and a ${Pl} m long platform in ${t2} seconds. What is the length of the train (in metres)?`, L, [Pl, L + 20, Pl * t1 / t2, L - 20], `Let speed = v. Length = ${t1}v and Length + ${Pl} = ${t2}v.
(${t2} \u2212 ${t1})v = ${Pl} \u21D2 v = ${vms} m/s.
Length = ${t1} \xD7 ${vms} = ${L} m.`, { post: " m" });
  return nq(rng, "speed-distance", `A ${L} m long train running at ${kmph} km/h crosses a platform in ${t2} seconds. What is the length of the platform (in metres)?`, Pl, [L, kmph * t2 / 3.6 + 20, Pl + 50, vms * t2], `Speed = ${kmph} km/h = ${kmph} \xD7 5/18 = ${vms} m/s.
Distance covered in ${t2} s = ${vms * t2} m = train + platform.
Platform = ${vms * t2} \u2212 ${L} = ${Pl} m.`, { post: " m" });
}
function trainsTwo(rng, d) {
  for (let tries = 0; tries < 300; tries++) {
    const opposite = d === "hard" ? rng.chance(0.5) : rng.chance(0.65);
    const u = rng.pick([5, 10, 15, 20, 25, 30, 35, 40]);
    const rel = u * 18 / 5;
    let v1;
    let v2;
    if (opposite) {
      v1 = rng.int(Math.ceil(rel * 0.3), Math.floor(rel * 0.7));
      v2 = rel - v1;
    } else {
      v2 = rng.int(20, 80);
      v1 = v2 + rel;
    }
    if (v1 < 10 || v2 < 10 || v1 > 120 || v2 > 120 || v1 === v2) continue;
    const t = rng.int(6, 30);
    const total2 = u * t;
    if (total2 % 10 !== 0 || total2 < 150 || total2 > 900) continue;
    const L1 = rstep(rng, 50, total2 - 50, 10);
    const L2 = total2 - L1;
    if (L2 < 50) continue;
    const relSpeed = opposite ? v1 + v2 : v1 - v2;
    ensure((L1 + L2) * 18 / (5 * relSpeed) === t, "two-train crossing mismatch");
    const form = rng.int(0, 1);
    const dir = opposite ? "in opposite directions" : "in the same direction";
    if (form === 0) return nq(rng, "speed-distance", `Two trains of lengths ${L1} m and ${L2} m run on parallel tracks ${dir} at ${v1} km/h and ${v2} km/h respectively. In how many seconds will they cross each other completely?`, t, [(L1 + L2) * 18 / (5 * (opposite ? Math.abs(v1 - v2) : v1 + v2)), t + 2, t - 1, t * 2], `Relative speed = ${opposite ? `${v1} + ${v2}` : `${v1} \u2212 ${v2}`} = ${relSpeed} km/h = ${relSpeed} \xD7 5/18 = ${u} m/s.
Time = (${L1} + ${L2})/${u} = ${t} s.`, { post: " seconds" });
    return nq(rng, "speed-distance", `Two trains running ${dir} at ${v1} km/h and ${v2} km/h cross each other in ${t} seconds. If the length of the first train is ${L1} m, what is the length of the second train (in metres)?`, L2, [L1 + L2, L2 + 20, L2 - 20, u * t - 2 * L1 > 0 ? u * t - 2 * L1 : L2 + 50], `Relative speed = ${relSpeed} km/h = ${u} m/s.
Total length = ${u} \xD7 ${t} = ${total2} m.
Second train = ${total2} \u2212 ${L1} = ${L2} m.`, { post: " m" });
  }
  throw new Reject("two trains");
}
function boat(rng, d) {
  for (let tries = 0; tries < 300; tries++) {
    const s = rng.int(2, 6);
    const b = rng.int(s + 3, 20);
    const down = b + s;
    const up = b - s;
    if (up < 2) continue;
    const D = lcm(down, up) * rng.int(1, 2);
    const t1 = D / down;
    const t2 = D / up;
    if (D > 240 || t1 < 2 || t2 > 24) continue;
    ensure((D / t1 + D / t2) / 2 === b && (D / t1 - D / t2) / 2 === s, "boat mismatch");
    const form = rng.int(0, d === "hard" ? 3 : 2);
    if (form === 0) return nq(rng, "speed-distance", `A boat covers ${D} km downstream in ${t1} hours and the same distance upstream in ${t2} hours. What is the speed of the boat in still water (in km/h)?`, b, [s, down, up, (down + up) / 2 + 2], `Downstream speed = ${D}/${t1} = ${down} km/h; upstream speed = ${D}/${t2} = ${up} km/h.
Still water = (${down} + ${up})/2 = ${b} km/h.`, { post: " km/h" });
    if (form === 1) return nq(rng, "speed-distance", `The downstream speed of a boat is ${down} km/h and its upstream speed is ${up} km/h. What is the speed of the stream (in km/h)?`, s, [b, down - up, (down + up) / 2 - 1, s + 1], `Stream = (${down} \u2212 ${up})/2 = ${s} km/h.`, { post: " km/h" });
    if (form === 2) return nq(rng, "speed-distance", `A boat goes ${D} km upstream in ${t2} hours. If the speed of the stream is ${s} km/h, how long will it take to cover ${D} km downstream?`, t1, [t2, t1 + 1, D / b, t2 - t1], `Upstream speed = ${D}/${t2} = ${up} km/h \u21D2 still water = ${up} + ${s} = ${b} km/h.
Downstream speed = ${b} + ${s} = ${down} km/h.
Time = ${D}/${down} = ${t1} hours.`, { post: " hours" });
    return nq(rng, "speed-distance", `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h. A man rows ${D} km upstream and returns to the starting point. What is the total time taken (in hours)?`, t1 + t2, [2 * D / b, t2, t1 + t2 + 2, D / s], `Upstream time = ${D}/${up} = ${t2} h; downstream time = ${D}/${down} = ${t1} h.
Total = ${t2} + ${t1} = ${t1 + t2} hours.`, { post: " hours" });
  }
  throw new Reject("boat");
}
function avgSpeed(rng, d) {
  const veh = rng.pick(["A car", "A bus", "A truck", "A motorbike", "A taxi"]);
  for (let tries = 0; tries < 300; tries++) {
    const v1 = rng.int(3, 24) * 5;
    const v2 = rng.int(3, 24) * 5;
    if (v1 === v2) continue;
    if (d === "medium" || rng.chance(0.5)) {
      const avg2 = fdiv(P2(2 * v1 * v2), P2(v1 + v2));
      if (!terminating(avg2, 1)) continue;
      const D = lcm(v1, v2) * rng.int(1, 2);
      const tot = fadd(F(D, v1), F(D, v2));
      ensure(feq(fdiv(P2(2 * D), tot), avg2), "average speed mismatch");
      if (D > 600) continue;
      return nq(rng, "speed-distance", `${veh} covers ${D} km at ${v1} km/h and returns the same ${D} km at ${v2} km/h. What is its average speed for the whole journey (in km/h)?`, avg2, [(v1 + v2) / 2, v1, v2, fval(avg2) + 3], `Total distance = ${2 * D} km.
Time = ${D}/${v1} + ${D}/${v2} = ${pc2(tot)} h.
Average speed = ${2 * D}/${pc2(tot)} = ${pc2(avg2)} km/h.`, { post: " km/h" });
    }
    const d1 = lcm(v1, v2) * rng.int(1, 3);
    const d2 = lcm(v1, v2) * rng.int(1, 3);
    if (d1 === d2 || d1 + d2 > 900) continue;
    const avg = fdiv(P2(d1 + d2), fadd(F(d1, v1), F(d2, v2)));
    if (!terminating(avg, 1)) continue;
    return nq(rng, "speed-distance", `A person travels ${d1} km at ${v1} km/h and then another ${d2} km at ${v2} km/h. What is his average speed for the entire journey (in km/h)?`, avg, [(v1 + v2) / 2, (v1 * d1 + v2 * d2) / (d1 + d2), fval(avg) + 2, fval(avg) - 2], `Time = ${d1}/${v1} + ${d2}/${v2} = ${pc2(fadd(F(d1, v1), F(d2, v2)))} h.
Average speed = ${d1 + d2}/${pc2(fadd(F(d1, v1), F(d2, v2)))} = ${pc2(avg)} km/h.`, { post: " km/h" });
  }
  throw new Reject("avg speed");
}
function meeting(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const va = rng.int(3, 14) * 5;
    const vb = rng.int(3, 14) * 5;
    if (va === vb) continue;
    const t = rng.int(2, 9);
    const D = (va + vb) * t;
    if (D > 900) continue;
    const nm = pickNames(rng, 2);
    ensure(va * t + vb * t === D, "meeting mismatch");
    if (rng.chance(0.5)) return nq(rng, "speed-distance", `Two cities are ${D} km apart. ${nm[0]} starts from city P towards city Q at ${va} km/h and at the same time ${nm[1]} starts from Q towards P at ${vb} km/h. After how many hours will they meet?`, t, [D / Math.abs(va - vb), t + 1, t - 1 > 0 ? t - 1 : t + 2, D / Math.max(va, vb)], `Relative speed = ${va} + ${vb} = ${va + vb} km/h.
Time = ${D}/${va + vb} = ${t} hours.`, { post: " hours" });
    return nq(rng, "speed-distance", `Two cities P and Q are ${D} km apart. ${nm[0]} starts from P towards Q at ${va} km/h and at the same time ${nm[1]} starts from Q towards P at ${vb} km/h. At what distance from P will they meet (in km)?`, va * t, [vb * t, D / 2, va * t + 20, D / (va + vb)], `Time to meet = ${D}/${va + vb} = ${t} hours.
Distance from P = ${va} \xD7 ${t} = ${va * t} km.`, { post: " km" });
  }
  throw new Reject("meeting");
}
var cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function chase(rng) {
  const [slow, fast] = rng.pick([["bus", "car"], ["truck", "jeep"], ["cyclist", "motorbike"], ["goods train", "express train"], ["cart", "tractor"], ["lorry", "taxi"]]);
  const an = (w) => /^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`;
  for (let tries = 0; tries < 300; tries++) {
    const v1 = rng.int(4, 20) * 5;
    const v2 = v1 + rng.int(1, 6) * 5;
    const gap = rng.int(1, 6);
    const lead = v1 * gap;
    if (lead % (v2 - v1) !== 0) continue;
    const t = lead / (v2 - v1);
    if (t > 12 || t < 1) continue;
    const dist = v2 * t;
    ensure(v1 * (t + gap) === v2 * t, "chase mismatch");
    if (rng.chance(0.5)) return nq(rng, "speed-distance", `${cap1(an(slow))} leaves a station at ${v1} km/h. ${gap} hour${gap > 1 ? "s" : ""} later, ${an(fast)} leaves the same station in the same direction at ${v2} km/h. After how many hours of the ${fast}'s start will it overtake the ${slow}?`, t, [lead / v2, t + 1, lead / v1, gap * 2], `Head start of the ${slow} = ${v1} \xD7 ${gap} = ${lead} km.
Relative speed = ${v2} \u2212 ${v1} = ${v2 - v1} km/h.
Time = ${lead}/${v2 - v1} = ${t} hours.`, { post: " hours" });
    return nq(rng, "speed-distance", `${cap1(an(slow))} leaves a station at ${v1} km/h. ${gap} hour${gap > 1 ? "s" : ""} later, ${an(fast)} leaves the same station in the same direction at ${v2} km/h. At what distance from the station will the ${fast} overtake the ${slow} (in km)?`, dist, [lead, v1 * t, dist + v1, dist - 10], `Head start of the ${slow} = ${v1} \xD7 ${gap} = ${lead} km; relative speed = ${v2 - v1} km/h.
Time = ${lead}/${v2 - v1} = ${t} hours.
Distance = ${v2} \xD7 ${t} = ${dist} km.`, { post: " km" });
  }
  throw new Reject("chase");
}
function lateEarly(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const v1 = rng.pick([3, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40, 45, 50, 60]);
    const v2 = v1 + rng.pick([1, 2, 3, 4, 5, 10, 15, 20]);
    const D = rng.int(2, 30) * 2;
    const num = 60 * D * (v2 - v1);
    if (num % (v1 * v2) !== 0) continue;
    const tot = num / (v1 * v2);
    if (tot < 6 || tot > 60) continue;
    const late = rng.int(2, tot - 2);
    const early = tot - late;
    ensure(feq(fmul(fsub(F(D, v1), F(D, v2)), P2(60)), P2(tot)), "late/early mismatch");
    const nm = pickMen(rng, 1)[0];
    return nq(rng, "speed-distance", `${nm} walking at ${v1} km/h reaches his destination ${late} minutes late. Walking at ${v2} km/h he reaches ${early} minutes early. What is the distance to the destination (in km)?`, D, [D / 2, (v1 + v2) / 2, D + 2, tot], `Time difference = ${late} + ${early} = ${tot} min = ${tot}/60 h.
D/${v1} \u2212 D/${v2} = ${tot}/60 \u21D2 D \xD7 ${v2 - v1}/${v1 * v2} = ${tot}/60.
D = ${D} km.`, { post: " km" });
  }
  throw new Reject("late early");
}
function speedRatio(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const [a, b] = rng.pick([[4, 5], [3, 4], [2, 3], [5, 6], [3, 5], [5, 8], [7, 9]]);
    const T2 = rng.int(2, 12) * a;
    const extra = T2 * (b - a) / a;
    if (!Number.isInteger(extra)) continue;
    ensure(T2 * b / a - T2 === extra, "speed ratio mismatch");
    const nm = pickMen(rng, 1)[0];
    return nq(rng, "speed-distance", `${nm} walks at ${a}/${b} of his usual speed and reaches his office ${extra} minutes late. What is his usual time to reach the office (in minutes)?`, T2, [T2 + extra, extra * 2, extra * b / a, T2 - extra], `New speed = ${a}/${b} of usual \u21D2 new time = ${b}/${a} of usual time.
Extra time = (${b}/${a} \u2212 1) \xD7 usual = ${b - a}/${a} \xD7 usual = ${extra}.
Usual time = ${extra} \xD7 ${a}/${b - a} = ${T2} minutes.`, { post: " minutes" });
  }
  throw new Reject("speed ratio");
}
function race(rng) {
  const nm = pickNames(rng, 2);
  for (let tries = 0; tries < 200; tries++) {
    const vb = rng.pick([4, 5, 8, 10, 20, 25]);
    const gap = rng.int(2, 20);
    const lead = vb * gap;
    if (lead >= 400 || lead < 10) continue;
    const tb = 1e3 / vb;
    const ta = tb - gap;
    if (ta <= 0 || !Number.isInteger(ta)) continue;
    ensure(1e3 - lead === vb * ta, "race mismatch");
    return nq(rng, "speed-distance", `In a 1 km race, ${nm[0]} beats ${nm[1]} by ${lead} metres or by ${gap} seconds. What is the time taken by ${nm[0]} to finish the race (in seconds)?`, ta, [tb, gap, ta + gap * 2, (1e3 - lead) / vb + 5], `${nm[1]} covers ${lead} m in ${gap} s \u21D2 ${nm[1]}'s speed = ${lead}/${gap} = ${vb} m/s.
${nm[1]}'s time = 1000/${vb} = ${tb} s.
${nm[0]}'s time = ${tb} \u2212 ${gap} = ${ta} s.`, { post: " seconds" });
  }
  throw new Reject("race");
}
var SPEED_TPLS = [
  { name: "sd-trainplatform", gen: (r) => trainPlatform(r) },
  { name: "sd-trains", gen: trainsTwo },
  { name: "sd-boat", gen: boat },
  { name: "sd-avgspeed", gen: avgSpeed },
  { name: "sd-meeting", gen: (r) => meeting(r) },
  { name: "sd-chase", gen: (r) => chase(r) },
  { name: "sd-lateearly", d: "hard", gen: (r) => lateEarly(r) },
  { name: "sd-speedratio", gen: (r) => speedRatio(r) },
  { name: "sd-race", d: "hard", gen: (r) => race(r) }
];
function alligation(rng, d) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.int(2, 12) * 10;
    const b = a + rng.int(2, 8) * 5;
    const c = rng.int(a / 5 + 1, b / 5 - 1) * 5;
    if (c <= a || c >= b) continue;
    const x = b - c;
    const y = c - a;
    const g = gcd(x, y);
    if (x / g > 12 || y / g > 12) continue;
    const nmA = rng.pick(["tea", "rice", "sugar", "wheat", "coffee"]);
    const form = d === "hard" ? rng.int(0, 1) : 0;
    ensure(x * a + y * b === c * (x + y), "alligation mismatch");
    if (form === 0) return strQ(rng, { topic: "mixture-alligation", stem: `In what ratio must ${nmA} costing ${inr(a)} per kg be mixed with ${nmA} costing ${inr(b)} per kg so that the mixture is worth ${inr(c)} per kg?`, correct: ratioStr(x, y), wrong: [ratioStr(y, x), ratioStr(c - a + 1, b - c), ratioStr(b, a), ratioStr(x + 1, y + 1), ratioStr(x, y + 2), ratioStr(x + 2, y)], why: `Alligation: cheaper : dearer = (${b} \u2212 ${c}) : (${c} \u2212 ${a}) = ${x} : ${y} = ${ratioStr(x, y)}.`, none: 0.12 });
    const qty = (x / g + y / g) * rng.int(2, 8);
    const cheap = qty * x / (x + y);
    if (!Number.isInteger(cheap)) continue;
    return nq(rng, "mixture-alligation", `${nmA[0].toUpperCase() + nmA.slice(1)} costing ${inr(a)} per kg is mixed with ${nmA} costing ${inr(b)} per kg to make ${qty} kg of mixture worth ${inr(c)} per kg. How many kg of the cheaper variety is used?`, cheap, [qty - cheap, qty / 2, cheap + 2, qty * y / (x + y) + 1], `Cheaper : dearer = ${b} \u2212 ${c} : ${c} \u2212 ${a} = ${x} : ${y}.
Cheaper = ${qty} \xD7 ${x}/${x + y} = ${cheap} kg.`, { post: " kg" });
  }
  throw new Reject("alligation");
}
function milkWaterAdd(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const [a, b] = rng.pick([[3, 2], [4, 1], [5, 3], [3, 1], [7, 3], [2, 1], [5, 2], [4, 3]]);
    const k = rng.int(2, 12) * 2;
    const milk = a * k;
    const water = b * k;
    const [p, q] = rng.pick([[3, 4], [2, 3], [1, 1], [3, 5], [1, 2], [2, 5], [4, 5], [3, 2]]);
    if (milk * q % p !== 0) continue;
    const addWater = milk * q / p - water;
    if (addWater <= 0 || addWater > 120) continue;
    const total2 = milk + water;
    ensure(milk * q === p * (water + addWater), "milk-water ratio mismatch");
    return nq(rng, "mixture-alligation", `A ${total2} litre mixture contains milk and water in the ratio ${a} : ${b}. How many litres of water must be added to make the ratio of milk to water ${p} : ${q}?`, addWater, [Math.abs(milk - water), addWater + 5, water, milk * q / p], `Milk = ${total2} \xD7 ${a}/${a + b} = ${milk} L; water = ${water} L.
Milk stays ${milk} L: ${milk} : (${water} + x) = ${p} : ${q} \u21D2 ${water} + x = ${milk * q / p}.
x = ${addWater} litres.`, { post: " litres" });
  }
  throw new Reject("milk water");
}
function replacement(rng, d) {
  for (let tries = 0; tries < 400; tries++) {
    const x = rng.int(6, 40) * 5;
    const y = rng.int(1, Math.floor(x / 10)) * 5;
    const times = d === "hard" ? rng.int(2, 3) : 2;
    let left = F(x);
    for (let i = 0; i < times; i++) left = fmul(left, F(x - y, x));
    if (!fint(left)) continue;
    ensure(feq(left, fdiv(P2((x - y) ** times), P2(x ** (times - 1)))), "replacement mismatch");
    const water = x - left.n;
    const form = rng.int(0, 1);
    const word2 = times === 2 ? "twice" : "three times";
    const stem = `A vessel contains ${x} litres of pure milk. ${y} litres of milk is taken out and replaced with water. This process is repeated ${word2 === "twice" ? "once more" : "twice more"}.`;
    const why = `Milk left = ${x} \xD7 (1 \u2212 ${y}/${x})^${times} = ${x} \xD7 (${x - y}/${x})^${times} = ${left.n} litres.
Water = ${x} \u2212 ${left.n} = ${water} litres.`;
    if (form === 0) return nq(rng, "mixture-alligation", `${stem} How many litres of milk are there in the vessel finally?`, left, [water, x - y, x - times * y, left.n + 5], why, { post: " litres" });
    return strQ(rng, { topic: "mixture-alligation", stem: `${stem} What is the final ratio of milk to water in the vessel?`, correct: ratioStr(left.n, water), wrong: [ratioStr(water, left.n), ratioStr(x - y, y), ratioStr(left.n + 5, water), ratioStr(left.n, water + 5), ratioStr(x, left.n), ratioStr(left.n + 1, water + 1)], why: `${why}
Ratio = ${left.n} : ${water} = ${ratioStr(left.n, water)}.`, none: 0.12 });
  }
  throw new Reject("replacement");
}
function concentration(rng, d) {
  for (let tries = 0; tries < 400; tries++) {
    const p = rng.pick([10, 15, 20, 25, 30, 40]);
    const q = p + rng.pick([10, 15, 20, 25, 30, 40]);
    const r = rng.int(p / 5 + 1, q / 5 - 1) * 5;
    if (r <= p || r >= q || q > 100) continue;
    const x = rng.int(2, 12) * 5;
    const y = fdiv(P2(x * (r - p)), P2(q - r));
    if (!fint(y) || y.n > 150) continue;
    ensure((x * p + y.n * q) * 1 === r * (x + y.n), "concentration mismatch");
    if (d === "hard" || rng.chance(0.5)) return nq(rng, "mixture-alligation", `How many litres of a ${q}% acid solution must be added to ${x} litres of a ${p}% acid solution to obtain a ${r}% acid solution?`, y, [x, y.n + 5, fdiv(P2(x * (q - r)), P2(r - p)), fval(y) / 2], `Alligation: (${q} \u2212 ${r}) : (${r} \u2212 ${p}) = ${q - r} : ${r - p} for ${p}% : ${q}% solutions.
${x} L of ${p}% needs ${x} \xD7 ${r - p}/${q - r} = ${y.n} L of ${q}%.`, { post: " litres" });
    const y2 = rng.int(2, 10) * 5;
    const conc = fdiv(P2(x * p + y2 * q), P2(x + y2));
    if (!terminating(conc, 1)) continue;
    return nq(rng, "mixture-alligation", `${x} litres of a ${p}% acid solution is mixed with ${y2} litres of a ${q}% acid solution. What is the percentage of acid in the mixture?`, conc, [(p + q) / 2, fval(conc) + 3, fval(conc) - 3, (x * p + y2 * q) / 100], `Acid = ${x} \xD7 ${p}% + ${y2} \xD7 ${q}% = ${x * p / 100} + ${y2 * q / 100} = ${(x * p + y2 * q) / 100} litres.
Volume = ${x + y2} litres.
Concentration = ${pc2(conc)}%.`, { post: "%" });
  }
  throw new Reject("concentration");
}
function profitMix(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const a = rng.int(6, 16) * 5;
    const b = a + rng.int(2, 8) * 5;
    const m = rng.int(1, 6);
    const n = rng.int(1, 6);
    if (m === n || gcd(m, n) !== 1) continue;
    const cost = fdiv(P2(m * a + n * b), P2(m + n));
    const pct = rng.pick([10, 20, 25, 12.5, 40, 50]);
    const sp = fmul(cost, F(Math.round((100 + pct) * 10), 1e3));
    if (!fint(cost) || !fint(sp) || sp.n <= cost.n) continue;
    ensure(feq(fdiv(fsub(sp, cost), cost), F(Math.round(pct * 10), 1e3)), "mix profit mismatch");
    if (rng.chance(0.5)) return nq(rng, "mixture-alligation", `A trader mixes two varieties of rice costing ${inr(a)} per kg and ${inr(b)} per kg in the ratio ${m} : ${n}. At what price per kg should he sell the mixture to earn a profit of ${pct}%?`, sp, [cost, fadd(cost, P2(pct)), (a + b) / 2, sp.n + 2], `Cost of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${inr(cost.n)} per kg.
SP = ${cost.n} \xD7 (100 + ${pct})/100 = ${inr(sp.n)} per kg.`, { pre: "\u20B9" });
    return nq(rng, "mixture-alligation", `Two varieties of rice costing ${inr(a)} per kg and ${inr(b)} per kg are mixed in the ratio ${m} : ${n}. If the mixture is sold at ${inr(sp.n)} per kg, what is the profit percentage?`, F(Math.round(pct * 10), 10), [pct / 2, pct + 5, (sp.n - (a + b) / 2) * 100 / ((a + b) / 2), pct + 10], `Cost price of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${inr(cost.n)} per kg.
Profit % = (${sp.n} \u2212 ${cost.n})/${cost.n} \xD7 100 = ${pc2(F(Math.round(pct * 10), 10))}%.`, { post: "%" });
  }
  throw new Reject("profit mix");
}
function twoVessels(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const [a1, b1] = rng.pick([[3, 1], [2, 1], [3, 2], [4, 1], [5, 3], [7, 3]]);
    const [a2, b2] = rng.pick([[2, 3], [1, 3], [1, 4], [2, 5], [4, 5], [1, 1]]);
    const v1 = rng.int(2, 12) * (a1 + b1);
    const v2 = rng.int(2, 12) * (a2 + b2);
    if (v1 === v2 || v1 > 120 || v2 > 120) continue;
    const milk = v1 * a1 / (a1 + b1) + v2 * a2 / (a2 + b2);
    const water = v1 + v2 - milk;
    if (!Number.isInteger(milk) || !Number.isInteger(water)) continue;
    const g = gcd(milk, water);
    if (milk / g > 40 || water / g > 40 || milk === water) continue;
    if (rng.chance(0.5)) return strQ(rng, { topic: "mixture-alligation", stem: `Vessel A contains ${v1} litres of a milk and water mixture in the ratio ${a1} : ${b1} and vessel B contains ${v2} litres of a mixture in the ratio ${a2} : ${b2}. If the two mixtures are poured together, what is the ratio of milk to water in the new mixture?`, correct: ratioStr(milk, water), wrong: [ratioStr(water, milk), ratioStr(a1 + a2, b1 + b2), ratioStr(milk + 2, water), ratioStr(milk, water + 4), ratioStr(milk + 5, water + 3), ratioStr(v1, v2)], why: `Milk in A = ${v1 * a1 / (a1 + b1)} L, water in A = ${v1 * b1 / (a1 + b1)} L.
Milk in B = ${v2 * a2 / (a2 + b2)} L, water in B = ${v2 * b2 / (a2 + b2)} L.
Total milk = ${milk} L, water = ${water} L \u21D2 ${ratioStr(milk, water)}.`, none: 0.12 });
    return nq(rng, "mixture-alligation", `Vessel A contains ${v1} litres of a milk and water mixture in the ratio ${a1} : ${b1} and vessel B contains ${v2} litres of a mixture in the ratio ${a2} : ${b2}. If both are mixed together, how many litres of water are there in the mixture?`, water, [milk, (v1 + v2) / 2, water + 5, v1 * b1 / (a1 + b1)], `Water in A = ${v1 * b1 / (a1 + b1)} L; water in B = ${v2 * b2 / (a2 + b2)} L.
Total water = ${water} litres.`, { post: " litres" });
  }
  throw new Reject("two vessels");
}
function removeAdd(rng) {
  for (let tries = 0; tries < 600; tries++) {
    const V = rng.int(4, 16) * 10;
    const milkPct = rng.pick([40, 50, 60, 75, 80]);
    const out = rng.int(1, 4) * 10;
    const addW = rng.pick([0, 10, 20]);
    const addM = rng.pick([0, 5, 10, 15, 20]);
    if (addW === 0 && addM === 0) continue;
    const milk0 = V * milkPct / 100;
    if (!Number.isInteger(milk0)) continue;
    const milkAfter = fmul(P2(milk0), F(V - out, V));
    const milk = fadd(milkAfter, P2(addM));
    const vol = V - out + addW + addM;
    const pct = fdiv(fmul(milk, P2(100)), P2(vol));
    if (!fint(milkAfter) || !terminating(pct, 1) || vol <= 0 || out >= V) continue;
    const water = fsub(P2(vol), milk);
    ensure(fint(water) && water.n > 0, "removeAdd water");
    return nq(rng, "mixture-alligation", `A mixture of ${V} litres contains ${milkPct}% milk and the rest water. ${out} litres of the mixture is removed and then ${addW ? `${addW} litres of water` : ""}${addW && addM ? " and " : ""}${addM ? `${addM} litres of milk` : ""} ${addW && addM ? "are" : "is"} added. What is the percentage of milk in the final mixture?`, pct, [milkPct, fval(pct) + 5, fval(pct) - 5, fval(fdiv(fmul(P2(milk0), P2(100)), P2(vol)))], `Milk initially = ${milkPct}% of ${V} = ${milk0} L.
After removing ${out} L, milk = ${milk0} \xD7 ${V - out}/${V} = ${pc2(milkAfter)} L.
Milk now = ${pc2(milkAfter)} + ${addM} = ${pc2(milk)} L; total volume = ${V} \u2212 ${out} + ${addW} + ${addM} = ${vol} L.
Milk % = ${pc2(milk)}/${vol} \xD7 100 = ${pc2(pct)}%.`, { post: "%" });
  }
  throw new Reject("remove add");
}
function weightedPrice(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.int(6, 16) * 5;
    const b = rng.int(6, 16) * 5;
    if (a === b) continue;
    const m = rng.int(1, 7);
    const n = rng.int(1, 7);
    if (m === n || gcd(m, n) !== 1) continue;
    const mean = fdiv(P2(m * a + n * b), P2(m + n));
    if (!terminating(mean, 1)) continue;
    return nq(rng, "mixture-alligation", `Two types of wheat costing ${inr(a)} per kg and ${inr(b)} per kg are mixed in the ratio ${m} : ${n}. What is the cost of the mixture per kg?`, mean, [(a + b) / 2, fval(mean) + 2, fval(mean) - 2, (m * a + n * b) / (m * n)], `Cost per kg = (${m} \xD7 ${a} + ${n} \xD7 ${b})/(${m} + ${n}) = ${m * a + n * b}/${m + n} = ${inr(pc2(mean))}.`, { pre: "\u20B9" });
  }
  throw new Reject("weighted price");
}
function alloys(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const [c1, z1] = rng.pick([[3, 2], [2, 3], [1, 4], [4, 1], [3, 5], [5, 3], [7, 3]]);
    const [c2, z2] = rng.pick([[1, 1], [2, 1], [1, 2], [3, 1], [3, 2], [2, 3]]);
    const m = rng.int(1, 4) * (c1 + z1);
    const n = rng.int(1, 4) * (c2 + z2);
    if (m === n) continue;
    const cu = fadd(fmul(P2(m), F(c1, c1 + z1)), fmul(P2(n), F(c2, c2 + z2)));
    const zn = fsub(P2(m + n), cu);
    if (!fint(cu) || !fint(zn) || cu.n === zn.n) continue;
    const g = gcd(cu.n, zn.n);
    if (cu.n / g > 40 || zn.n / g > 40) continue;
    return strQ(rng, { topic: "mixture-alligation", stem: `Two alloys contain copper and zinc in the ratios ${c1} : ${z1} and ${c2} : ${z2}. ${m} kg of the first alloy and ${n} kg of the second alloy are melted together. What is the ratio of copper to zinc in the new alloy?`, correct: ratioStr(cu.n, zn.n), wrong: [ratioStr(zn.n, cu.n), ratioStr(c1 + c2, z1 + z2), ratioStr(cu.n + 2, zn.n), ratioStr(cu.n, zn.n + 3), ratioStr(m, n), ratioStr(cu.n + 4, zn.n - 1 > 0 ? zn.n - 1 : zn.n + 2)], why: `Copper in first = ${m} \xD7 ${c1}/${c1 + z1} = ${pc2(fmul(P2(m), F(c1, c1 + z1)))} kg; in second = ${n} \xD7 ${c2}/${c2 + z2} = ${pc2(fmul(P2(n), F(c2, c2 + z2)))} kg.
Total copper = ${cu.n} kg; zinc = ${m + n} \u2212 ${cu.n} = ${zn.n} kg.
Ratio = ${ratioStr(cu.n, zn.n)}.`, none: 0.12 });
  }
  throw new Reject("alloys");
}
var MIXTURE_TPLS = [
  { name: "mx-alligation", gen: alligation },
  { name: "mx-milkwater", gen: (r) => milkWaterAdd(r) },
  { name: "mx-replacement", gen: replacement },
  { name: "mx-concentration", gen: concentration },
  { name: "mx-profitmix", gen: (r) => profitMix(r) },
  { name: "mx-twovessels", gen: (r) => twoVessels(r) },
  { name: "mx-removeadd", d: "hard", gen: (r) => removeAdd(r) },
  { name: "mx-weightedprice", d: "medium", gen: (r) => weightedPrice(r) },
  { name: "mx-alloys", d: "hard", gen: (r) => alloys(r) }
];

// src/lib/mocks/quant/arith3.ts
var P3 = (n) => F(n);
var PI = F(22, 7);
var pc3 = (n) => typeof n === "number" ? String(n) : decStr(n, 2);
var PI_NOTE = "(Take \u03C0 = 22/7.)";
var sqf = (n) => fmul(n, n);
function radius(rng, hard) {
  const pool = hard ? [7, 14, 21, 35, 3.5, 10.5, 28, 42, 49, 56, 63, 70, 17.5, 24.5, 31.5] : [7, 14, 21, 28, 35, 42, 49, 56, 63, 70];
  const r = rng.pick(pool);
  return F(Math.round(r * 2), 2);
}
function meRectSquare(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const L = rng.int(12, 60);
    const B = rng.int(6, 40);
    if ((L + B) % 2 !== 0 || L <= B) continue;
    const s = (L + B) / 2;
    const area = s * s;
    ensure(4 * s === 2 * (L + B), "perimeter mismatch");
    const form = rng.int(0, d === "hard" ? 2 : 1);
    if (form === 0) return nq(rng, "mensuration", `The perimeter of a square is equal to the perimeter of a rectangle of length ${L} cm and breadth ${B} cm. What is the area of the square (in cm\xB2)?`, area, [L * B, s * 4, (L * B + area) / 2, s * s + 25], `Perimeter of rectangle = 2(${L} + ${B}) = ${2 * (L + B)} cm.
Side of square = ${2 * (L + B)}/4 = ${s} cm.
Area = ${s}\xB2 = ${area} cm\xB2.`, { post: " cm\xB2" });
    if (form === 1) return nq(rng, "mensuration", `The area of a rectangle is ${L * B} cm\xB2 and its length is ${L} cm. What is the perimeter of the rectangle (in cm)?`, 2 * (L + B), [L + B, L * B / 2, 2 * L, 2 * (L + B) + 4], `Breadth = ${L * B}/${L} = ${B} cm.
Perimeter = 2(${L} + ${B}) = ${2 * (L + B)} cm.`, { post: " cm" });
    const a = rng.pick([3, 4, 5, 2]);
    const bq = rng.pick([4, 5, 6, 3].filter((x) => x > a));
    const side = rng.int(3, 12) * bq * 2;
    const len = side * a / bq;
    const y = rng.pick([20, 25, 40, 50]);
    const br = len * (100 - y) / 100;
    if (!Number.isInteger(len) || !Number.isInteger(br) || br < 2) continue;
    return nq(rng, "mensuration", `The length of a rectangle is ${a}/${bq} of the side of a square whose area is ${side * side} cm\xB2. The breadth of the rectangle is ${y}% less than its length. What is the area of the rectangle (in cm\xB2)?`, len * br, [side * side, len * len, len * (len - y), len * br + side], `Side of square = \u221A${side * side} = ${side} cm.
Length = ${a}/${bq} \xD7 ${side} = ${len} cm.
Breadth = ${len} \xD7 ${100 - y}/100 = ${br} cm.
Area = ${len} \xD7 ${br} = ${len * br} cm\xB2.`, { post: " cm\xB2" });
  }
  throw new Reject("rect square");
}
function meCircle(rng, d) {
  const r = radius(rng, d === "hard");
  const area = fmul(PI, sqf(r));
  const circ = fmul(fmul(P3(2), PI), r);
  const semi = fadd(fmul(PI, r), fmul(P3(2), r));
  need(terminating(area, 2) && terminating(circ, 2) && terminating(semi, 2), "unclean");
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0) {
    const rBack = fdiv(fmul(circ, P3(7)), P3(44));
    ensure(feq(rBack, r) && feq(fdiv(sqf(circ), fmul(P3(4), PI)), area), "circle area from circumference mismatch");
    return nq(rng, "mensuration", `${rng.pick([`The circumference of a circle is ${pc3(circ)} cm. What is its area (in cm\xB2)?`, `A circular plate has a circumference of ${pc3(circ)} cm. Find the area of the plate (in cm\xB2).`, `Find the area (in cm\xB2) of a circle whose perimeter is ${pc3(circ)} cm.`])} ${PI_NOTE}`, area, [fmul(PI, r), fmul(sqf(r), P3(2)), fmul(P3(2), circ), fadd(area, P3(22))], `2\u03C0r = ${pc3(circ)} \u21D2 r = ${pc3(circ)} \xD7 7/44 = ${pc3(r)} cm.
Area = \u03C0r\xB2 = 22/7 \xD7 ${pc3(r)}\xB2 = ${pc3(area)} cm\xB2.`, { post: " cm\xB2" });
  }
  if (form === 1) return nq(rng, "mensuration", `${rng.pick([`What is the perimeter of a semicircle of radius ${pc3(r)} cm?`, `A semicircular plate has a radius of ${pc3(r)} cm. What is its perimeter (in cm)?`, `Find the perimeter (in cm) of a semicircular sheet of radius ${pc3(r)} cm.`])} ${PI_NOTE}`, semi, [fmul(PI, r), circ, fadd(circ, fmul(P3(2), r)), fmul(PI, fmul(P3(2), r))], `Perimeter = \u03C0r + 2r = 22/7 \xD7 ${pc3(r)} + 2 \xD7 ${pc3(r)} = ${pc3(fmul(PI, r))} + ${pc3(fmul(P3(2), r))} = ${pc3(semi)} cm.`, { post: " cm" });
  if (form === 2) {
    const cost = rng.pick([5, 10, 12, 15, 20, 25]);
    return nq(rng, "mensuration", `A circular park has a radius of ${pc3(r)} m. What is the cost of fencing it at \u20B9${cost} per metre? ${PI_NOTE}`, fmul(circ, P3(cost)), [fmul(area, P3(cost)), fmul(fmul(PI, r), P3(cost)), fmul(circ, P3(cost + 5)).n], `Circumference = 2\u03C0r = 2 \xD7 22/7 \xD7 ${pc3(r)} = ${pc3(circ)} m.
Cost = ${pc3(circ)} \xD7 ${cost} = ${inr(pc3(fmul(circ, P3(cost))))}.`, { pre: "\u20B9" });
  }
  const w = rng.int(2, 5);
  const ring = fsub(fmul(PI, sqf(fadd(r, P3(w)))), area);
  need(terminating(ring, 2), "unclean");
  return nq(rng, "mensuration", `A circular garden of radius ${pc3(r)} m is surrounded by a path ${w} m wide. What is the area of the path (in m\xB2)? ${PI_NOTE}`, ring, [fmul(PI, sqf(P3(w))), fmul(fmul(PI, P3(w)), fmul(P3(2), r)), area, fadd(ring, P3(22))], `Outer radius = ${pc3(r)} + ${w} = ${pc3(fadd(r, P3(w)))} m.
Area of path = \u03C0(R\xB2 \u2212 r\xB2) = 22/7 \xD7 (${pc3(sqf(fadd(r, P3(w))))} \u2212 ${pc3(sqf(r))}) = ${pc3(ring)} m\xB2.`, { post: " m\xB2" });
}
function meCylinder(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const r = radius(rng, d === "hard");
    const h = rng.int(4, 30);
    const vol = fmul(fmul(PI, sqf(r)), P3(h));
    const csa = fmul(fmul(fmul(P3(2), PI), r), P3(h));
    const tsa = fmul(fmul(fmul(P3(2), PI), r), fadd(P3(h), r));
    if (!fint(vol) || !fint(csa) || !fint(tsa)) continue;
    const form = rng.int(0, d === "hard" ? 3 : 2);
    if (form === 0) return nq(rng, "mensuration", `What is the volume of a cylinder of radius ${pc3(r)} cm and height ${h} cm? ${PI_NOTE}`, vol, [csa, fmul(vol, P3(3)), fdiv(vol, P3(3)), fadd(vol, P3(h * 11))], `Volume = \u03C0r\xB2h = 22/7 \xD7 ${pc3(r)}\xB2 \xD7 ${h} = ${pc3(vol)} cm\xB3.`, { post: " cm\xB3" });
    if (form === 1) return nq(rng, "mensuration", `What is the curved surface area of a cylinder of radius ${pc3(r)} cm and height ${h} cm? ${PI_NOTE}`, csa, [vol, tsa, fmul(PI, fmul(r, P3(h))), fadd(csa, P3(44))], `CSA = 2\u03C0rh = 2 \xD7 22/7 \xD7 ${pc3(r)} \xD7 ${h} = ${pc3(csa)} cm\xB2.`, { post: " cm\xB2" });
    if (form === 2) {
      const hBack = fdiv(vol, fmul(PI, sqf(r)));
      ensure(feq(hBack, P3(h)), "cylinder height mismatch");
      return nq(rng, "mensuration", `The volume of a cylinder is ${pc3(vol)} cm\xB3 and its base radius is ${pc3(r)} cm. What is its height (in cm)? ${PI_NOTE}`, h, [h + 2, h * 2, fdiv(vol, fmul(P3(2), fmul(PI, r))), h - 1], `Height = V/(\u03C0r\xB2) = ${pc3(vol)}/(22/7 \xD7 ${pc3(r)}\xB2) = ${h} cm.`, { post: " cm" });
    }
    return nq(rng, "mensuration", `What is the total surface area of a closed cylinder of radius ${pc3(r)} cm and height ${h} cm? ${PI_NOTE}`, tsa, [csa, fmul(fmul(PI, r), fadd(P3(h), r)), fadd(csa, fmul(PI, sqf(r))), vol], `TSA = 2\u03C0r(h + r) = 2 \xD7 22/7 \xD7 ${pc3(r)} \xD7 (${h} + ${pc3(r)}) = ${pc3(tsa)} cm\xB2.`, { post: " cm\xB2" });
  }
  throw new Reject("cylinder");
}
var TRIPLES = (() => {
  const base = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  const out = [];
  for (const [x, y, z] of base)
    for (let k = 1; k <= 14; k++)
      for (const [r, h] of [[x * k, y * k], [y * k, x * k]])
        if (r % 7 === 0 && r <= 98 && h <= 120 && z * k <= 150 && h >= 4) out.push([r, h, z * k]);
  return out;
})();
function meCone(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const [r, h, l] = rng.pick(TRIPLES);
    ensure(r * r + h * h === l * l, "bad triple");
    const csa = fmul(fmul(PI, P3(r)), P3(l));
    const vol = fdiv(fmul(fmul(PI, sqf(P3(r))), P3(h)), P3(3));
    if (!fint(csa) || !fint(vol)) continue;
    const form = rng.int(0, d === "hard" ? 2 : 1);
    if (form === 0) return nq(rng, "mensuration", `${rng.pick([`The base radius of a cone is ${r} cm and its height is ${h} cm. What is its curved surface area (in cm\xB2)?`, `A cone has a height of ${h} cm and a base radius of ${r} cm. Find its curved surface area (in cm\xB2).`, `Find the curved surface area (in cm\xB2) of a conical cap of base radius ${r} cm and vertical height ${h} cm.`])} ${PI_NOTE}`, csa, [fmul(fmul(PI, P3(r)), P3(h)), vol, fmul(csa, P3(2)), fadd(csa, P3(22))], `Slant height = \u221A(${r}\xB2 + ${h}\xB2) = ${l} cm.
CSA = \u03C0rl = 22/7 \xD7 ${r} \xD7 ${l} = ${pc3(csa)} cm\xB2.`, { post: " cm\xB2" });
    if (form === 1) return nq(rng, "mensuration", `${rng.pick([`The base radius of a cone is ${r} cm and its height is ${h} cm. What is its volume (in cm\xB3)?`, `A conical vessel has a height of ${h} cm and a base radius of ${r} cm. How much water can it hold (in cm\xB3)?`, `Find the volume (in cm\xB3) of a cone whose base radius is ${r} cm and height is ${h} cm.`])} ${PI_NOTE}`, vol, [fmul(fmul(PI, sqf(P3(r))), P3(h)), csa, fdiv(vol, P3(2)), fadd(vol, P3(154))], `Volume = (1/3)\u03C0r\xB2h = (1/3) \xD7 22/7 \xD7 ${r}\xB2 \xD7 ${h} = ${pc3(vol)} cm\xB3.`, { post: " cm\xB3" });
    const cost = rng.pick([2, 3, 4, 5]);
    return nq(rng, "mensuration", `A conical tent has a base radius of ${r} m and a height of ${h} m. What is the cost of the canvas required to make it at \u20B9${cost} per m\xB2? ${PI_NOTE}`, fmul(csa, P3(cost)), [fmul(fmul(PI, P3(r)), P3(h * cost)), fmul(vol, P3(cost)), fmul(csa, P3(cost + 1))], `Slant height = ${l} m; curved area = \u03C0rl = 22/7 \xD7 ${r} \xD7 ${l} = ${pc3(csa)} m\xB2.
Cost = ${pc3(csa)} \xD7 ${cost} = ${inr(pc3(fmul(csa, P3(cost))))}.`, { pre: "\u20B9" });
  }
  throw new Reject("cone");
}
function meSphere(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const r = radius(rng, true);
    const sa = fmul(fmul(P3(4), PI), sqf(r));
    const vol = fmul(fmul(F(4, 3), PI), fmul(sqf(r), r));
    const hemiCurved = fmul(fmul(P3(2), PI), sqf(r));
    const hemiTotal = fmul(fmul(P3(3), PI), sqf(r));
    if (!terminating(sa, 2)) continue;
    const form = rng.int(0, d === "hard" ? 3 : 1);
    if (form === 0) return nq(rng, "mensuration", `${rng.pick([`What is the surface area of a sphere of radius ${pc3(r)} cm?`, `The radius of a metal ball is ${pc3(r)} cm. What is its total surface area (in cm\xB2)?`, `Find the surface area of a sphere whose radius is ${pc3(r)} cm.`])} ${PI_NOTE}`, sa, [vol, hemiCurved, fmul(PI, sqf(r)), fadd(sa, P3(44))], `Surface area = 4\u03C0r\xB2 = 4 \xD7 22/7 \xD7 ${pc3(r)}\xB2 = ${pc3(sa)} cm\xB2.`, { post: " cm\xB2" });
    if (form === 1) {
      if (!terminating(hemiTotal, 2)) continue;
      return nq(rng, "mensuration", `${rng.pick([`What is the total surface area of a solid hemisphere of radius ${pc3(r)} cm?`, `A solid dome is in the shape of a hemisphere of radius ${pc3(r)} cm. What is its total surface area (in cm\xB2)?`, `Find the total surface area of a solid hemisphere whose radius is ${pc3(r)} cm.`])} ${PI_NOTE}`, hemiTotal, [hemiCurved, sa, fmul(PI, sqf(r)), fadd(hemiTotal, P3(22))], `TSA = 3\u03C0r\xB2 = 3 \xD7 22/7 \xD7 ${pc3(r)}\xB2 = ${pc3(hemiTotal)} cm\xB2.`, { post: " cm\xB2" });
    }
    if (!fint(vol)) continue;
    if (form === 2) return nq(rng, "mensuration", `What is the volume of a sphere of radius ${pc3(r)} cm? ${PI_NOTE}`, vol, [sa, fdiv(vol, P3(2)), fmul(fmul(PI, sqf(r)), r), fadd(vol, P3(154))], `Volume = (4/3)\u03C0r\xB3 = (4/3) \xD7 22/7 \xD7 ${pc3(r)}\xB3 = ${pc3(vol)} cm\xB3.`, { post: " cm\xB3" });
    return nq(rng, "mensuration", `The volume of a sphere is ${pc3(vol)} cm\xB3. What is its surface area (in cm\xB2)? ${PI_NOTE}`, sa, [vol, hemiCurved, fmul(fmul(P3(4), PI), r), fadd(sa, P3(22))], `(4/3)\u03C0r\xB3 = ${pc3(vol)} \u21D2 r\xB3 = ${pc3(fdiv(fmul(vol, P3(21)), P3(88)))} \u21D2 r = ${pc3(r)} cm.
Surface area = 4\u03C0r\xB2 = ${pc3(sa)} cm\xB2.`, { post: " cm\xB2" });
  }
  throw new Reject("sphere");
}
function mePath(rng, d) {
  const l = rng.int(10, 50);
  const b = rng.int(8, l - 2);
  const w = rng.int(1, 4);
  const outside = rng.chance(0.5);
  need(b > 2 * w + 2, "path too wide");
  const path = outside ? (l + 2 * w) * (b + 2 * w) - l * b : l * b - (l - 2 * w) * (b - 2 * w);
  const path2 = outside ? 2 * w * (l + b) + 4 * w * w : 2 * w * (l + b) - 4 * w * w;
  ensure(path === path2, "path area mismatch");
  const rate = rng.pick([20, 25, 30, 40, 50]);
  const where = outside ? "around the outside of" : "inside along the boundary of";
  if (rng.chance(0.5) || d === "medium") return nq(rng, "mensuration", `A rectangular lawn is ${l} m long and ${b} m wide. A path ${w} m wide is built ${where} the lawn. What is the area of the path (in m\xB2)?`, path, [2 * w * (l + b), l * b, path + w * w, path - 2 * w], `${outside ? `Outer rectangle = ${l + 2 * w} \xD7 ${b + 2 * w}` : `Inner rectangle = ${l - 2 * w} \xD7 ${b - 2 * w}`} = ${outside ? (l + 2 * w) * (b + 2 * w) : (l - 2 * w) * (b - 2 * w)} m\xB2.
Area of path = ${outside ? `${(l + 2 * w) * (b + 2 * w)} \u2212 ${l * b}` : `${l * b} \u2212 ${(l - 2 * w) * (b - 2 * w)}`} = ${path} m\xB2.`, { post: " m\xB2" });
  return nq(rng, "mensuration", `A rectangular lawn is ${l} m long and ${b} m wide. A path ${w} m wide is built ${where} the lawn. What is the cost of paving the path at \u20B9${rate} per m\xB2?`, path * rate, [2 * w * (l + b) * rate, l * b * rate, (path + w * w) * rate, path * (rate + 5)], `Area of path = ${path} m\xB2 (outer \u2212 inner rectangle).
Cost = ${path} \xD7 ${rate} = ${inr(path * rate)}.`, { pre: "\u20B9" });
}
function meRecast(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const rs2 = rng.pick([3, 6, 1.5]);
    const N = rng.int(4, 64);
    const R = rng.int(3, 24);
    const volSphereNum = fmul(F(4, 3), fmul(F(Math.round(rs2 * 2), 2), fmul(F(Math.round(rs2 * 2), 2), F(Math.round(rs2 * 2), 2))));
    const H = fdiv(fmul(P3(N), volSphereNum), P3(R * R));
    if (!fint(H) || H.n < 4 || H.n > 90) continue;
    ensure(feq(fmul(P3(R * R), H), fmul(P3(N), volSphereNum)), "recast volume mismatch");
    return nq(rng, "mensuration", `A solid metal cylinder of radius ${R} cm and height ${H.n} cm is melted and recast into small spheres of radius ${pc3(F(Math.round(rs2 * 2), 2))} cm. How many spheres are obtained?`, N, [N * 2, Math.round(N / 2), N + 4, N + 8], `Volume of cylinder = \u03C0R\xB2H = \u03C0 \xD7 ${R}\xB2 \xD7 ${H.n}.
Volume of one sphere = (4/3)\u03C0 \xD7 ${pc3(F(Math.round(rs2 * 2), 2))}\xB3 = \u03C0 \xD7 ${pc3(volSphereNum)}.
Number of spheres = ${R * R * H.n}/${pc3(volSphereNum)} = ${N}.`);
  }
  throw new Reject("recast");
}
function meTriangle(rng) {
  const [a, b, c] = rng.pick([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [20, 21, 29], [10, 24, 26], [18, 24, 30], [9, 40, 41]]);
  ensure(a * a + b * b === c * c, "bad triple");
  const form = rng.int(0, 2);
  if (form === 0) return nq(rng, "mensuration", `The two shorter sides of a right-angled triangle are ${a} cm and ${b} cm. What is its perimeter (in cm)?`, a + b + c, [a + b, a * b / 2, a + b + c + 2, a + b + c - 2], `Hypotenuse = \u221A(${a}\xB2 + ${b}\xB2) = ${c} cm.
Perimeter = ${a} + ${b} + ${c} = ${a + b + c} cm.`, { post: " cm" });
  if (form === 1) return nq(rng, "mensuration", `The hypotenuse of a right-angled triangle is ${c} cm and one of the other sides is ${a} cm. What is the area of the triangle (in cm\xB2)?`, a * b / 2, [a * b, a * c / 2, b, b * c / 2], `Other side = \u221A(${c}\xB2 \u2212 ${a}\xB2) = ${b} cm.
Area = \xBD \xD7 ${a} \xD7 ${b} = ${a * b / 2} cm\xB2.`, { post: " cm\xB2" });
  return nq(rng, "mensuration", `The diagonals of a rhombus are ${2 * a} cm and ${2 * b} cm. What is its perimeter (in cm)?`, 4 * c, [2 * (a + b), 4 * (a + b), 4 * c / 2, 4 * c + 4], `Half-diagonals are ${a} cm and ${b} cm, so side = \u221A(${a}\xB2 + ${b}\xB2) = ${c} cm.
Perimeter = 4 \xD7 ${c} = ${4 * c} cm.`, { post: " cm" });
}
function meCuboid(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const s = rng.pick([2, 3, 4, 5]);
    const l = s * rng.int(2, 8);
    const b = s * rng.int(2, 6);
    const h = s * rng.int(2, 6);
    const count = l * b * h / (s * s * s);
    if (!Number.isInteger(count)) continue;
    const tsa = 2 * (l * b + b * h + h * l);
    const form = rng.int(0, 1);
    if (form === 0) return nq(rng, "mensuration", `How many cubes of side ${s} cm can be cut from a cuboid of dimensions ${l} cm \xD7 ${b} cm \xD7 ${h} cm?`, count, [Math.round(l * b * h / (s * s)), count + 10, l * b * h / s, Math.round(count / 2)], `Volume of cuboid = ${l} \xD7 ${b} \xD7 ${h} = ${l * b * h} cm\xB3.
Volume of one cube = ${s}\xB3 = ${s ** 3} cm\xB3.
Number of cubes = ${l * b * h}/${s ** 3} = ${count}.`);
    return nq(rng, "mensuration", `What is the total surface area of a cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm (in cm\xB2)?`, tsa, [l * b * h, tsa / 2, l * b + b * h + h * l, tsa + 2 * l], `TSA = 2(lb + bh + hl) = 2(${l * b} + ${b * h} + ${h * l}) = ${tsa} cm\xB2.`, { post: " cm\xB2" });
  }
  throw new Reject("cuboid");
}
function meTrapezium(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const a = rng.int(8, 40);
    const b = rng.int(a + 2, a + 25);
    const h = rng.int(4, 24);
    if ((a + b) * h % 2 !== 0) continue;
    const area = (a + b) * h / 2;
    const cost = rng.pick([10, 12, 15, 20]);
    if (rng.chance(0.5)) return nq(rng, "mensuration", `The parallel sides of a trapezium are ${a} cm and ${b} cm and the distance between them is ${h} cm. What is its area (in cm\xB2)?`, area, [(a + b) * h, a * b, (a + b) / 2, area + h], `Area = \xBD \xD7 (${a} + ${b}) \xD7 ${h} = ${area} cm\xB2.`, { post: " cm\xB2" });
    return nq(rng, "mensuration", `A field is in the shape of a trapezium with parallel sides ${a} m and ${b} m, the distance between them being ${h} m. What is the cost of levelling it at \u20B9${cost} per m\xB2?`, area * cost, [(a + b) * h * cost, a * b * cost, area * (cost + 2), area + cost], `Area = \xBD \xD7 (${a} + ${b}) \xD7 ${h} = ${area} m\xB2.
Cost = ${area} \xD7 ${cost} = ${inr(area * cost)}.`, { pre: "\u20B9" });
  }
  throw new Reject("trapezium");
}
function meTrack(rng) {
  for (let tries = 0; tries < 100; tries++) {
    const dd = rng.pick([14, 28, 21, 35]);
    const r = F(dd, 2);
    const l = rng.int(20, 90);
    const perim = fadd(P3(2 * l), fmul(PI, P3(dd)));
    const area = fadd(P3(l * dd), fmul(PI, sqf(r)));
    if (!fint(perim) || !fint(area)) continue;
    if (rng.chance(0.5)) return nq(rng, "mensuration", `A running track consists of a rectangle of length ${l} m and width ${dd} m with a semicircle attached to each of its two shorter sides. What is the total length of the track (its perimeter) in metres? ${PI_NOTE}`, perim, [fadd(P3(2 * l), P3(2 * dd)), fadd(P3(2 * l), fmul(PI, r)), fmul(P3(l), P3(dd)), fadd(perim, P3(14))], `The two semicircles make one full circle of diameter ${dd} m: circumference = \u03C0 \xD7 ${dd} = ${pc3(fmul(PI, P3(dd)))} m.
Perimeter = 2 \xD7 ${l} + ${pc3(fmul(PI, P3(dd)))} = ${pc3(perim)} m.`, { post: " m" });
    return nq(rng, "mensuration", `A playground consists of a rectangle of length ${l} m and width ${dd} m with a semicircle attached to each of its two shorter sides. What is the total area of the playground in m\xB2? ${PI_NOTE}`, area, [P3(l * dd), fmul(PI, sqf(r)), fadd(P3(l * dd), fmul(PI, r)), fadd(area, P3(77))], `Rectangle = ${l} \xD7 ${dd} = ${l * dd} m\xB2.
Two semicircles = one circle of radius ${pc3(r)} m = 22/7 \xD7 ${pc3(r)}\xB2 = ${pc3(fmul(PI, sqf(r)))} m\xB2.
Total area = ${pc3(area)} m\xB2.`, { post: " m\xB2" });
  }
  throw new Reject("track");
}
var MENSURATION_TPLS = [
  { name: "me-rectsquare", gen: meRectSquare },
  { name: "me-circle", gen: meCircle },
  { name: "me-cylinder", gen: meCylinder },
  { name: "me-cone", gen: meCone },
  { name: "me-sphere", gen: meSphere },
  { name: "me-path", gen: mePath },
  { name: "me-recast", d: "hard", gen: (r) => meRecast(r) },
  { name: "me-triangle", d: "medium", gen: (r) => meTriangle(r) },
  { name: "me-cuboid", d: "medium", gen: (r) => meCuboid(r) },
  { name: "me-trapezium", d: "medium", gen: (r) => meTrapezium(r) },
  { name: "me-track", d: "hard", gen: (r) => meTrack(r) }
];
function probQ(rng, stem, num, den, extra, why) {
  const p = F(num, den);
  need(p.n > 0 && p.n < p.d, "degenerate probability");
  const correct = fracStr(p);
  const w = /* @__PURE__ */ new Set();
  const add = (f2) => {
    if (f2.n > 0 && f2.n < f2.d && !feq(f2, p)) w.add(fracStr(f2));
  };
  extra.forEach(add);
  add(fsub(F(1), p));
  for (const dlt of [1, 2, -1, 3, -2]) add(F(num + dlt, den));
  add(fmul(p, F(2)));
  need(w.size >= 4, "not enough fraction distractors");
  return strQ(rng, { topic: "probability-pnc", stem, correct, wrong: [...w], why: `${why}
Probability = ${num}/${den}${p.d !== den ? ` = ${correct}` : ""}.`, none: 0.1 });
}
function ppBalls(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const r = rng.int(2, 7);
    const b = rng.int(2, 7);
    const g = rng.int(0, 6);
    const n = r + b + g;
    const k = d === "hard" ? rng.int(2, 3) : 2;
    if (n < k + 2 || n > 16) continue;
    const ev = rng.int(0, d === "hard" ? 4 : 2);
    const colour = [...Array(r).fill("R"), ...Array(b).fill("B"), ...Array(g).fill("G")];
    let fav = 0;
    let total2 = 0;
    const idx = [];
    const rec = (start) => {
      if (idx.length === k) {
        total2++;
        const cs = idx.map((i) => colour[i]);
        const nr = cs.filter((c) => c === "R").length;
        const nb = cs.filter((c) => c === "B").length;
        const same = new Set(cs).size === 1;
        const ok = ev === 0 ? nr === k : ev === 1 ? same : ev === 2 ? nr === 1 && k === 2 : ev === 3 ? nb >= 1 : nr === 0;
        if (ok) fav++;
        return;
      }
      for (let i = start; i < n; i++) {
        idx.push(i);
        rec(i + 1);
        idx.pop();
      }
    };
    rec(0);
    let formula;
    if (ev === 0) formula = choose(r, k);
    else if (ev === 1) formula = choose(r, k) + choose(b, k) + choose(g, k);
    else if (ev === 2) formula = r * (n - r);
    else if (ev === 3) formula = choose(n, k) - choose(n - b, k);
    else formula = choose(n - r, k);
    if (ev === 2 && k !== 2) continue;
    ensure(total2 === choose(n, k) && fav === formula, "balls: enumeration and formula disagree");
    if (fav === 0 || fav === total2) continue;
    const desc = ["are all red", "are all of the same colour", "include exactly one red ball", "include at least one blue ball", "include no red ball"][ev];
    const contents = `${r} red, ${b} blue${g ? ` and ${g} green` : ""} balls`;
    const wrongRepl = ev === 0 ? F(r ** k, n ** k) : ev === 1 ? fadd(fadd(F(r ** k, n ** k), F(b ** k, n ** k)), F(g ** k, n ** k)) : F(fav + 1, total2);
    return probQ(rng, `A bag contains ${contents}. ${k === 2 ? "Two" : "Three"} balls are drawn at random without replacement. What is the probability that the ${k} balls drawn ${desc}?`, fav, total2, [wrongRepl, F(fav, total2 * k)], `Total ways = ${n}C${k} = ${total2}.
Favourable ways = ${fav}.`);
  }
  throw new Reject("balls");
}
var SUITS = ["S", "H", "D", "C"];
var RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
function ppCards(rng, d) {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ s, r });
  const single = d === "medium" ? rng.chance(0.75) : rng.chance(0.35);
  if (single) {
    const ev2 = rng.int(0, 4);
    const tests2 = [
      ["a king or a heart", (c) => c.r === "K" || c.s === "H", 16],
      ["a face card (king, queen or jack)", (c) => ["K", "Q", "J"].includes(c.r), 12],
      ["a red queen", (c) => c.r === "Q" && (c.s === "H" || c.s === "D"), 2],
      ["neither a spade nor an ace", (c) => c.s !== "S" && c.r !== "A", 36],
      ["a red card or a king", (c) => c.s === "H" || c.s === "D" || c.r === "K", 28]
    ];
    const [desc2, f3, formula2] = tests2[ev2];
    const fav2 = deck.filter(f3).length;
    ensure(fav2 === formula2, "cards: enumeration and formula disagree");
    return probQ(rng, `One card is drawn at random from a well-shuffled pack of 52 cards. What is the probability that it is ${desc2}?`, fav2, 52, [F(fav2 + 4, 52)], `Favourable cards = ${fav2}; total = 52.`);
  }
  const ev = rng.int(0, 3);
  const tests = [
    ["are both kings", (a, b) => a.r === "K" && b.r === "K", choose(4, 2)],
    ["are both hearts", (a, b) => a.s === "H" && b.s === "H", choose(13, 2)],
    ["are both red cards", (a, b) => (a.s === "H" || a.s === "D") && (b.s === "H" || b.s === "D"), choose(26, 2)],
    ["are of the same suit", (a, b) => a.s === b.s, 4 * choose(13, 2)]
  ];
  const [desc, f2, formula] = tests[ev];
  let fav = 0;
  for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) if (f2(deck[i], deck[j])) fav++;
  ensure(fav === formula, "cards: pair enumeration and formula disagree");
  return probQ(rng, `Two cards are drawn at random from a well-shuffled pack of 52 cards. What is the probability that the two cards ${desc}?`, fav, choose(52, 2), [F(formula, 52 * 52)], `Total ways = 52C2 = ${choose(52, 2)}.
Favourable ways = ${fav}.`);
}
function ppDice(rng, d) {
  const isPrime = (n) => [2, 3, 5, 7, 11].includes(n);
  if (d === "hard" && rng.chance(0.4)) {
    const t = rng.int(7, 14);
    let fav2 = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === t) fav2++;
    let f3 = 0;
    for (let k = 0; k <= 3; k++) {
      const rest = t - 3 - 6 * k;
      if (rest >= 0) f3 += (k % 2 === 0 ? 1 : -1) * choose(3, k) * choose(rest + 2, 2);
    }
    ensure(f3 === fav2, "three dice: enumeration and inclusion-exclusion disagree");
    return probQ(rng, `Three fair dice are thrown simultaneously. What is the probability that the sum of the numbers on the top faces is ${t}?`, fav2, 216, [F(fav2, 36)], `Total outcomes = 6\xB3 = 216.
Number of ways to get a sum of ${t} = ${fav2}.`);
  }
  const ev = rng.int(0, 6);
  const tests = [
    [`the sum of the numbers on the two dice is ${rng.int(3, 11)}`, () => false],
    ["the sum of the numbers is a prime number", (a, b) => isPrime(a + b)],
    ["the product of the numbers is even", (a, b) => a * b % 2 === 0],
    ["both dice show the same number", (a, b) => a === b],
    ["the sum of the numbers is a multiple of 4", (a, b) => (a + b) % 4 === 0],
    ["the number on the first die is greater than the number on the second", (a, b) => a > b],
    ["the numbers on the two dice differ by exactly 2", (a, b) => Math.abs(a - b) === 2]
  ];
  let [desc, f2] = tests[ev];
  if (ev === 0) {
    const t = Number(desc.match(/\d+/)?.[0]);
    f2 = (a, b) => a + b === t;
    const ways = 6 - Math.abs(t - 7);
    let fav0 = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === t) fav0++;
    ensure(fav0 === ways, "dice: sum formula disagrees with enumeration");
  }
  let fav = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f2(a, b)) fav++;
  const expected = [-1, 15, 27, 6, 9, 15, 8][ev];
  if (ev > 0) ensure(fav === expected, `dice: enumeration ${fav} != hand count ${expected}`);
  return probQ(rng, `Two fair dice are thrown together. What is the probability that ${desc}?`, fav, 36, [F(fav, 6), F(fav + 1, 36)], `Total outcomes = 36.
Favourable outcomes = ${fav}.`);
}
var WORDS = ["LEADER", "BANANA", "APPLE", "LETTER", "TOMATO", "SUCCESS", "ORANGE", "GARDEN", "DOCTOR", "BALLOON", "MOTHER", "PARROT", "ALMOND"];
function permsOf(word2) {
  const out = /* @__PURE__ */ new Set();
  const used = new Array(word2.length).fill(false);
  const cur = [];
  const rec = () => {
    if (cur.length === word2.length) {
      out.add(cur.join(""));
      return;
    }
    for (let i = 0; i < word2.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(word2[i]);
      rec();
      cur.pop();
      used[i] = false;
    }
  };
  rec();
  return out;
}
function ppLetters(rng, d) {
  const word2 = rng.pick(WORDS);
  const n = word2.length;
  const counts = {};
  for (const ch of word2) counts[ch] = (counts[ch] ?? 0) + 1;
  let formula = fact(n);
  for (const c of Object.values(counts)) formula /= fact(c);
  const all = permsOf(word2);
  ensure(all.size === formula, "letters: distinct arrangement count mismatch");
  const vowels = /* @__PURE__ */ new Set(["A", "E", "I", "O", "U"]);
  const hasV = [...word2].some((c) => vowels.has(c));
  const ev = rng.int(0, d === "hard" ? 3 : 1);
  if (ev === 0 || !hasV) return nq(rng, "probability-pnc", `In how many different ways can the letters of the word '${word2}' be arranged?`, formula, [fact(n), formula / 2, fact(n - 1), formula + n], `Letters = ${n}${Object.entries(counts).filter(([, c]) => c > 1).map(([l, c]) => `; ${l} repeats ${c} times`).join("")}.
Arrangements = ${n}!${Object.values(counts).filter((c) => c > 1).map((c) => `/${c}!`).join("")} = ${formula}.`);
  const tests = [
    ["begin with a vowel", (s) => vowels.has(s[0])],
    ["have all the vowels together", (s) => {
      const pos = [...s].map((c, i) => vowels.has(c) ? i : -1).filter((i) => i >= 0);
      return pos[pos.length - 1] - pos[0] === pos.length - 1;
    }],
    ["begin with a consonant and end with a vowel", (s) => !vowels.has(s[0]) && vowels.has(s[n - 1])]
  ];
  const test = tests[ev === 1 ? 0 : ev === 2 ? 1 : 2];
  const cnt = [...all].filter(test[1]).length;
  if (test[0].startsWith("have all")) {
    const vs = [...word2].filter((c) => vowels.has(c));
    let vf = fact(vs.length);
    const vc = {};
    for (const c of vs) vc[c] = (vc[c] ?? 0) + 1;
    for (const c of Object.values(vc)) vf /= fact(c);
    const cons = [...word2].filter((c) => !vowels.has(c));
    let cf = fact(cons.length + 1);
    const cc = {};
    for (const c of cons) cc[c] = (cc[c] ?? 0) + 1;
    for (const c of Object.values(cc)) cf /= fact(c);
    ensure(vf * cf === cnt, "letters: vowels-together formula disagrees with enumeration");
  }
  need(cnt > 0 && cnt !== formula, "degenerate count");
  return nq(rng, "probability-pnc", `In how many ways can the letters of the word '${word2}' be arranged so that the arrangements ${test[0]}?`, cnt, [formula, cnt + 24, Math.round(cnt / 2), formula - cnt], `Total distinct arrangements of '${word2}' = ${formula}.
Counting the arrangements that ${test[0]} (checked by listing all of them) gives ${cnt}.`);
}
function ppCommittee(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const m = rng.int(3, 7);
    const w = rng.int(3, 6);
    const k = rng.int(3, Math.min(5, m + w - 2));
    const n = m + w;
    const ev = rng.int(0, d === "hard" ? 3 : 1);
    const people = [...Array(m).fill("M"), ...Array(w).fill("W")];
    let cnt = 0;
    let formula = 0;
    const test = [
      ["the committee has at least 2 women", (_a, b) => b >= 2],
      ["the committee has exactly 2 men", (a) => a === 2],
      ["a particular man is always included in the committee", (_a, _b, idx2) => idx2.includes(0)],
      ["the committee has at least one man and at least one woman", (a, b) => a >= 1 && b >= 1]
    ];
    if (ev === 0) for (let x = 2; x <= k; x++) formula += choose(w, x) * choose(m, k - x);
    else if (ev === 1) formula = choose(m, 2) * choose(w, k - 2);
    else if (ev === 2) formula = choose(n - 1, k - 1);
    else formula = choose(n, k) - choose(m, k) - choose(w, k);
    const idx = [];
    const rec = (start) => {
      if (idx.length === k) {
        const men = idx.filter((i) => people[i] === "M").length;
        if (test[ev][1](men, k - men, idx)) cnt++;
        return;
      }
      for (let i = start; i < n; i++) {
        idx.push(i);
        rec(i + 1);
        idx.pop();
      }
    };
    rec(0);
    ensure(cnt === formula, "committee: enumeration and formula disagree");
    if (cnt < 2) continue;
    return nq(rng, "probability-pnc", `A committee of ${k} members is to be formed from ${m} men and ${w} women. In how many ways can it be formed if ${test[ev][0]}?`, cnt, [choose(n, k), cnt + choose(m, 2), cnt - 5 > 0 ? cnt - 5 : cnt + 7, formula + m], `Total ways without restriction = ${n}C${k} = ${choose(n, k)}.
Number of ways when ${test[ev][0]} = ${cnt}.`);
  }
  throw new Reject("committee");
}
function ppDigits(rng) {
  const pool = rng.pick([[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6, 7], [2, 3, 4, 5, 6, 7], [1, 3, 4, 5, 6, 8]]);
  const k = rng.pick([3, 3, 4]);
  const n = pool.length;
  const ev = rng.int(0, 2);
  let cnt = 0;
  const used = new Array(n).fill(false);
  const cur = [];
  const rec = () => {
    if (cur.length === k) {
      const last = cur[k - 1];
      if (ev === 0 || ev === 1 && last % 2 === 0 || ev === 2 && last === 5) cnt++;
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(pool[i]);
      rec();
      cur.pop();
      used[i] = false;
    }
  };
  rec();
  const perm = (a, b) => fact(a) / fact(a - b);
  const evens = pool.filter((x) => x % 2 === 0).length;
  const formula = ev === 0 ? perm(n, k) : ev === 1 ? evens * perm(n - 1, k - 1) : pool.includes(5) ? perm(n - 1, k - 1) : 0;
  ensure(cnt === formula, "digits: enumeration and formula disagree");
  need(cnt > 0, "no such numbers");
  const desc = ev === 0 ? "" : ev === 1 ? " even" : " divisible by 5";
  return nq(rng, "probability-pnc", `How many${desc} ${k}-digit numbers can be formed using the digits ${pool.join(", ")} if no digit is repeated?`, cnt, [perm(n, k) + (ev === 0 ? 10 : 0), cnt * 2, Math.round(cnt / 2), cnt + n], `Number of digits = ${n}; digits to be used = ${k}.
${ev === 0 ? `${n}P${k}` : ev === 1 ? `Units place can be filled in ${evens} ways, remaining places in ${n - 1}P${k - 1} ways` : `Units place is 5, remaining places in ${n - 1}P${k - 1} ways`} = ${cnt}.`);
}
function ppCounting(rng) {
  const form = rng.int(0, 3);
  const n = rng.int(6, 16);
  if (form === 0) {
    let hs = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) hs++;
    ensure(hs === choose(n, 2), "handshakes mismatch");
    return nq(rng, "probability-pnc", `At a meeting, each of the ${n} participants shakes hands with every other participant exactly once. What is the total number of handshakes?`, hs, [n * (n - 1), n * n, hs + n, hs - 1], `Handshakes = ${n}C2 = ${n} \xD7 ${n - 1}/2 = ${hs}.`);
  }
  if (form === 1) {
    const diag = n * (n - 3) / 2;
    let cnt2 = 0;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) cnt2++;
    ensure(cnt2 === diag, "diagonals mismatch");
    return nq(rng, "probability-pnc", `How many diagonals does a polygon with ${n} sides have?`, diag, [choose(n, 2), n * (n - 3), diag + n, diag - n > 0 ? diag - n : diag + 2], `Diagonals = ${n}C2 \u2212 ${n} = ${choose(n, 2)} \u2212 ${n} = ${diag}.`);
  }
  const m = rng.int(4, 7);
  const names = ["A", "B", "C", "D", "E", "F", "G"].slice(0, m);
  if (form === 2) {
    let cnt2 = 0;
    const used2 = new Array(m).fill(false);
    const cur2 = [];
    const rec2 = () => {
      if (cur2.length === m) {
        const a = cur2.indexOf("A");
        const b = cur2.indexOf("B");
        if (Math.abs(a - b) === 1) cnt2++;
        return;
      }
      for (let i = 0; i < m; i++) {
        if (used2[i]) continue;
        used2[i] = true;
        cur2.push(names[i]);
        rec2();
        cur2.pop();
        used2[i] = false;
      }
    };
    rec2();
    ensure(cnt2 === 2 * fact(m - 1), "together arrangement mismatch");
    return nq(rng, "probability-pnc", `In how many ways can ${m} persons ${names.join(", ")} be seated in a row so that A and B always sit together?`, cnt2, [fact(m), fact(m - 1), cnt2 + fact(m - 2), fact(m) - cnt2], `Treat A and B as one unit: (${m} \u2212 1)! = ${fact(m - 1)} arrangements, and A, B can swap in 2 ways.
Total = 2 \xD7 ${fact(m - 1)} = ${cnt2}.`);
  }
  let cnt = 0;
  const seen = /* @__PURE__ */ new Set();
  const used = new Array(m).fill(false);
  const cur = [];
  const rec = () => {
    if (cur.length === m) {
      const canon = (() => {
        const rots = [];
        for (let s = 0; s < m; s++) rots.push([...cur.slice(s), ...cur.slice(0, s)].join(""));
        return rots.sort()[0];
      })();
      if (seen.has(canon)) return;
      seen.add(canon);
      const a = cur.indexOf("A");
      const b = cur.indexOf("B");
      const dd = Math.abs(a - b);
      if (dd === 1 || dd === m - 1) cnt++;
      return;
    }
    for (let i = 0; i < m; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(names[i]);
      rec();
      cur.pop();
      used[i] = false;
    }
  };
  rec();
  ensure(cnt === 2 * fact(m - 2), "circular adjacent mismatch");
  return nq(rng, "probability-pnc", `In how many ways can ${m} persons be seated around a circular table so that two particular persons always sit next to each other?`, cnt, [fact(m - 1), 2 * fact(m - 1), fact(m - 2), cnt + fact(m - 3)], `Treat the two persons as one unit: (${m - 1} \u2212 1)! = ${fact(m - 2)} circular arrangements, and they can swap in 2 ways.
Total = 2 \xD7 ${fact(m - 2)} = ${cnt}.`);
}
function ppNumberPick(rng) {
  const N = rng.pick([20, 25, 30, 40, 50, 60, 100]);
  const a = rng.pick([2, 3, 4, 5, 6]);
  const b = rng.pick([3, 5, 7, 4, 6].filter((x) => x !== a));
  let cnt = 0;
  for (let i = 1; i <= N; i++) if (i % a === 0 || i % b === 0) cnt++;
  const formula = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / lcm(a, b));
  ensure(cnt === formula, "multiples: enumeration and inclusion-exclusion disagree");
  need(cnt > 1 && cnt < N, "degenerate");
  return probQ(rng, `A number is selected at random from the numbers 1 to ${N}. What is the probability that it is a multiple of ${a} or ${b}?`, cnt, N, [F(Math.floor(N / a) + Math.floor(N / b), N)], `Multiples of ${a} = ${Math.floor(N / a)}; multiples of ${b} = ${Math.floor(N / b)}; multiples of both (LCM ${lcm(a, b)}) = ${Math.floor(N / lcm(a, b))}.
Favourable = ${Math.floor(N / a)} + ${Math.floor(N / b)} \u2212 ${Math.floor(N / lcm(a, b))} = ${cnt}.`);
}
function ppReplacement(rng) {
  for (let tries = 0; tries < 100; tries++) {
    const r = rng.int(2, 8);
    const b = rng.int(2, 8);
    const n = r + b;
    const ev = rng.int(0, 2);
    let fav = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const ci = i < r ? "R" : "B";
      const cj = j < r ? "R" : "B";
      if (ev === 0 ? ci === "R" && cj === "R" : ev === 1 ? ci !== cj : ci === cj) fav++;
    }
    const formula = ev === 0 ? r * r : ev === 1 ? 2 * r * b : r * r + b * b;
    ensure(fav === formula, "replacement: enumeration and formula disagree");
    const desc = ["both are red", "are of different colours", "are of the same colour"][ev];
    return probQ(rng, `A bag contains ${r} red and ${b} blue balls. Two balls are drawn one after the other, with replacement. What is the probability that the two balls drawn ${desc}?`, fav, n * n, [F(r * (r - 1), n * (n - 1)), F(2 * r * b, n * (n - 1))], `Each draw has ${n} equally likely outcomes, so ${n * n} ordered pairs in all.
Favourable pairs = ${fav}.`);
  }
  throw new Reject("replacement");
}
var PROB_TPLS = [
  { name: "pp-balls", gen: ppBalls },
  { name: "pp-cards", gen: ppCards },
  { name: "pp-dice", gen: ppDice },
  { name: "pp-letters", gen: ppLetters },
  { name: "pp-committee", gen: ppCommittee },
  { name: "pp-digits", gen: (r) => ppDigits(r) },
  { name: "pp-counting", gen: (r) => ppCounting(r) },
  { name: "pp-multiples", gen: (r) => ppNumberPick(r) },
  { name: "pp-replacement", d: "hard", gen: (r) => ppReplacement(r) }
];
function nsHcfRemainder(rng, d) {
  for (let tries = 0; tries < 300; tries++) {
    const g = rng.int(6, d === "hard" ? 48 : 30);
    const r1 = rng.int(1, 5);
    const same = d === "medium" || rng.chance(0.5);
    const r2 = same ? r1 : rng.int(1, 5);
    if (g <= Math.max(r1, r2)) continue;
    const k1 = rng.int(6, 40);
    const k2 = rng.int(6, 40);
    if (gcd(k1, k2) !== 1) continue;
    const x = g * k1 + r1;
    const y = g * k2 + r2;
    const h = gcd(x - r1, y - r2);
    if (h !== g) continue;
    let best = 0;
    for (let c = Math.max(r1, r2) + 1; c <= Math.min(x, y); c++) if (x % c === r1 && y % c === r2) best = c;
    ensure(best === g, "HCF-remainder: brute force disagrees");
    if (same) return nq(rng, "number-system", `What is the largest number that divides ${x} and ${y} leaving a remainder of ${r1} in each case?`, g, [gcd(x, y), g * 2, g + 2, g - 2 > r1 ? g - 2 : g + 3], `Required number = HCF of (${x} \u2212 ${r1}) and (${y} \u2212 ${r1}) = HCF(${x - r1}, ${y - r1}) = ${g}.`);
    return nq(rng, "number-system", `What is the largest number that divides ${x} and ${y} leaving remainders ${r1} and ${r2} respectively?`, g, [gcd(x, y), g * 2, g + 3, g - 2 > Math.max(r1, r2) ? g - 2 : g + 5], `Required number = HCF of (${x} \u2212 ${r1}) and (${y} \u2212 ${r2}) = HCF(${x - r1}, ${y - r2}) = ${g}.`);
  }
  throw new Reject("hcf remainder");
}
function nsLcmRemainder(rng, d) {
  for (let tries = 0; tries < 300; tries++) {
    const k = d === "hard" ? 3 : rng.int(2, 3);
    const nums = Array.from({ length: k }, () => rng.pick([4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30]));
    if (new Set(nums).size < k) continue;
    const L = nums.reduce((a, b) => lcm(a, b), 1);
    if (L > 600) continue;
    const r = rng.int(1, Math.min(...nums) - 1);
    const form = rng.int(0, 2);
    if (form === 0) {
      let n = 100;
      while (!nums.every((x) => n % x === r)) n++;
      const first = Math.ceil((100 - r) / L) * L + r;
      ensure(n === first, "LCM remainder: brute force disagrees");
      if (n > 999) continue;
      return nq(rng, "number-system", `What is the smallest 3-digit number which, when divided by ${nums.join(", ").replace(/, ([^,]*)$/, " and $1")}, leaves a remainder of ${r} in each case?`, n, [n + L, n - L > 99 ? n - L : n + 2 * L, L + r, Math.ceil(100 / L) * L], `LCM of ${nums.join(", ")} = ${L}.
Numbers of the form ${L}k + ${r}: the first one that is at least 100 is ${L} \xD7 ${(n - r) / L} + ${r} = ${n}.`);
    }
    if (form === 1) {
      const cnt = rng.pick([2, 3, 4]);
      const base = rng.int(1, 6) * L + 0;
      const x = base - cnt;
      if (x < 100) continue;
      let add = 0;
      while (!nums.every((q) => (x + add) % q === 0)) add++;
      ensure(add === cnt, "least-to-add: brute force disagrees");
      return nq(rng, "number-system", `What is the least number that must be added to ${x} so that the sum is exactly divisible by ${nums.join(", ").replace(/, ([^,]*)$/, " and $1")}?`, cnt, [L - cnt, cnt + 1, cnt * 2, L], `LCM = ${L}. ${x} \xF7 ${L} leaves a remainder of ${x % L}.
Number to be added = ${L} \u2212 ${x % L} = ${cnt}.`);
    }
    const dgt = rng.pick([3, 4]);
    const lo = 10 ** (dgt - 1);
    const hi = 10 ** dgt - 1;
    let small = lo;
    while (small % L !== 0) small++;
    ensure(small === Math.ceil(lo / L) * L, "smallest multiple mismatch");
    if (small > hi) continue;
    return nq(rng, "number-system", `What is the smallest ${dgt}-digit number that is exactly divisible by ${nums.join(", ").replace(/, ([^,]*)$/, " and $1")}?`, small, [small + L, small - L, lo, Math.floor(hi / L) * L], `LCM = ${L}. Smallest ${dgt}-digit number = ${lo}; ${lo} \xF7 ${L} leaves remainder ${lo % L}.
${lo % L === 0 ? `${lo} is already divisible by ${L}, so the required number is ${small}` : `Required number = ${lo} + (${L} \u2212 ${lo % L}) = ${small}`}`);
  }
  throw new Reject("lcm remainder");
}
function nsBells(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const iv = Array.from({ length: 3 }, () => rng.pick([6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60]));
    if (new Set(iv).size < 3) continue;
    const L = iv.reduce((a, b) => lcm(a, b), 1);
    if (L > 180) continue;
    const hours = rng.int(2, 6);
    const total2 = hours * 60;
    let times = 0;
    for (let t = 0; t <= total2; t++) if (iv.every((q) => t % q === 0)) times++;
    ensure(times === Math.floor(total2 / L) + 1, "bells: simulation and formula disagree");
    if (rng.chance(0.5)) return nq(rng, "number-system", `Three bells toll at intervals of ${iv[0]}, ${iv[1]} and ${iv[2]} minutes. If they toll together at 9:00 AM, after how many minutes will they next toll together?`, L, [iv[0] + iv[1] + iv[2], Math.max(...iv), L / 2, L * 2], `Next time together = LCM(${iv.join(", ")}) = ${L} minutes.`, { post: " minutes" });
    if (times < 2) continue;
    return nq(rng, "number-system", `Three bells toll at intervals of ${iv[0]}, ${iv[1]} and ${iv[2]} minutes. They toll together at the start. How many times will they toll together in ${hours} hours, including the one at the start?`, times, [times - 1, times + 1, Math.floor(total2 / L) + 2, Math.floor(total2 / L) - 1 > 0 ? Math.floor(total2 / L) - 1 : times + 3], `LCM = ${L} minutes; ${hours} hours = ${total2} minutes.
Tolling together at 0, ${L}, ${2 * L}, \u2026 up to ${total2}: ${Math.floor(total2 / L)} + 1 = ${times} times.`);
  }
  throw new Reject("bells");
}
function nsConsecutive(rng) {
  const n = rng.pick([3, 4, 5, 6]);
  const step = rng.pick([1, 2, 5, 7, 3]);
  const first = rng.int(3, 40);
  const kind = step === 1 ? "consecutive numbers" : step === 2 ? first % 2 === 0 ? "consecutive even numbers" : "consecutive odd numbers" : `consecutive multiples of ${step}`;
  const start = step === 1 || step === 2 ? first : step * first;
  const seq2 = Array.from({ length: n }, (_, i) => start + i * step);
  const S = seq2.reduce((a2, b) => a2 + b, 0);
  const which = rng.pick(["largest", "smallest"]);
  const a = (S - step * n * (n - 1) / 2) / n;
  ensure(a === start, "consecutive: algebra disagrees");
  const ans = which === "largest" ? seq2[n - 1] : seq2[0];
  return nq(rng, "number-system", `The sum of ${n} ${kind} is ${S}. What is the ${which} of these numbers?`, ans, [which === "largest" ? seq2[0] : seq2[n - 1], S / n, ans + step, ans - step], `Let the first number be a: ${n}a + ${step * n * (n - 1) / 2} = ${S} \u21D2 a = ${start}.
The numbers are ${seq2.join(", ")}.
${which[0].toUpperCase() + which.slice(1)} = ${ans}.`);
}
function nsDigits(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.int(2, 9);
    const b = rng.int(1, a - 1);
    const num = 10 * a + b;
    const S = a + b;
    const diff = num - (10 * b + a);
    if (diff !== 9 * (a - b)) continue;
    const form = rng.int(0, 1);
    const cand = [];
    for (let x = 10; x <= 99; x++) {
      const t = Math.floor(x / 10);
      const u = x % 10;
      if (t + u === S && x - (10 * u + t) === diff) cand.push(x);
    }
    ensure(cand.length === 1 && cand[0] === num, "digits: brute force disagrees");
    if (form === 0) return nq(rng, "number-system", `The sum of the digits of a two-digit number is ${S}. If the number obtained by reversing its digits is ${diff} less than the original number, what is the original number?`, num, [10 * b + a, S * 9, num + 9, num - 9 > 10 ? num - 9 : num + 18], `Let the digits be x and y: x + y = ${S}; (10x + y) \u2212 (10y + x) = 9(x \u2212 y) = ${diff} \u21D2 x \u2212 y = ${a - b}.
x = ${a}, y = ${b}; number = ${num}.`);
    return nq(rng, "number-system", `In a two-digit number the sum of the digits is ${S} and the difference of the digits is ${a - b} (tens digit larger). What is the product of the digits?`, a * b, [num, S, a - b, a * b + a], `x + y = ${S}, x \u2212 y = ${a - b} \u21D2 x = ${a}, y = ${b}.
Product = ${a} \xD7 ${b} = ${a * b}.`);
  }
  throw new Reject("digits");
}
function nsRemainders(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const form = rng.int(0, 2);
    if (form === 0) {
      const small = rng.pick([4, 5, 6, 7, 8, 9, 12]);
      const mult = rng.int(2, 9);
      const big2 = small * mult;
      const rem = rng.int(small, big2 - 1);
      const ans = rem % small;
      const k = rng.int(2, 30);
      const number = big2 * k + rem;
      ensure(number % big2 === rem && number % small === ans, "remainder: constructed number disagrees");
      return nq(rng, "number-system", `When a number is divided by ${big2}, the remainder is ${rem}. What will be the remainder when the same number is divided by ${small}?`, ans, [rem, rem - small, small - 1, ans + 1], `Number = ${big2}q + ${rem}. Since ${small} divides ${big2}, the remainder is the remainder of ${rem} \xF7 ${small} = ${ans}.`);
    }
    const m = rng.pick([7, 9, 11, 13, 15, 17, 19]);
    const r1 = rng.int(2, m - 1);
    const r2 = rng.int(2, m - 1);
    const k1 = rng.int(3, 25);
    const k2 = rng.int(3, 25);
    const x = m * k1 + r1;
    const y = m * k2 + r2;
    if (form === 1) {
      ensure((x + y) % m === (r1 + r2) % m, "sum remainder mismatch");
      return nq(rng, "number-system", `Two numbers when divided by ${m} leave remainders ${r1} and ${r2} respectively. What is the remainder when their sum is divided by ${m}?`, (r1 + r2) % m, [r1 + r2, r1 * r2 % m, r1 - r2 > 0 ? r1 - r2 : r2 - r1, (r1 + r2) % m + 1], `Remainder = (${r1} + ${r2}) mod ${m} = ${(r1 + r2) % m}.`);
    }
    ensure(x * y % m === r1 * r2 % m, "product remainder mismatch");
    return nq(rng, "number-system", `Two numbers when divided by ${m} leave remainders ${r1} and ${r2} respectively. What is the remainder when their product is divided by ${m}?`, r1 * r2 % m, [r1 * r2, (r1 + r2) % m, r1 * r2 % m + 1, r1], `Remainder = (${r1} \xD7 ${r2}) mod ${m} = ${r1 * r2} mod ${m} = ${r1 * r2 % m}.`);
  }
  throw new Reject("remainders");
}
function countSteps(lo, hi, a, b, form, cnt) {
  const up = (k) => `\u230A${hi - 1}/${k}\u230B \u2212 \u230A${lo}/${k}\u230B = ${Math.floor((hi - 1) / k)} \u2212 ${Math.floor(lo / k)} = ${Math.floor((hi - 1) / k) - Math.floor(lo / k)}`;
  const k1 = form === 0 ? a : form === 1 ? lcm(a, b) : a;
  const first = `Multiples of ${form === 1 ? `both ${a} and ${b} (LCM ${k1})` : String(a)} between ${lo} and ${hi}: ${up(k1)}`;
  if (form !== 2) return `${first}
Required count = ${cnt}`;
  const L = lcm(a, b);
  return `${first}
Multiples of ${a} and ${b} both (LCM ${L}): ${up(L)}
Required count = ${C2(a)} \u2212 ${C2(L)} = ${cnt}`;
  function C2(k) {
    return Math.floor((hi - 1) / k) - Math.floor(lo / k);
  }
}
function nsCount(rng, d) {
  for (let tries = 0; tries < 200; tries++) {
    const lo = rng.int(1, 20) * 10;
    const hi = lo + rng.int(10, 80) * 10;
    const a = rng.pick([6, 7, 8, 9, 11, 12, 13]);
    const b = rng.pick([4, 5, 6, 9, 10, 12].filter((x) => x !== a));
    const form = d === "hard" ? rng.int(0, 2) : rng.int(0, 1);
    const f2 = (n) => form === 0 ? n % a === 0 ? 1 : 0 : form === 1 ? n % a === 0 && n % b === 0 ? 1 : 0 : n % a === 0 && n % b !== 0 ? 1 : 0;
    let cnt = 0;
    for (let n = lo + 1; n < hi; n++) cnt += f2(n);
    const C = (k) => Math.floor((hi - 1) / k) - Math.floor(lo / k);
    const formula = form === 0 ? C(a) : form === 1 ? C(lcm(a, b)) : C(a) - C(lcm(a, b));
    ensure(cnt === formula, "count divisible: loop and formula disagree");
    need(cnt >= 3, "too few");
    const desc = form === 0 ? `divisible by ${a}` : form === 1 ? `divisible by both ${a} and ${b}` : `divisible by ${a} but not by ${b}`;
    return nq(rng, "number-system", `How many numbers between ${lo} and ${hi} are ${desc}?`, cnt, [cnt + 1, cnt - 1, Math.floor((hi - lo) / a), Math.floor((hi - lo) / a) + 2], countSteps(lo, hi, a, b, form, cnt));
  }
  throw new Reject("count divisible");
}
function nsHcfLcm(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const h = rng.int(2, 15);
    const p = rng.int(2, 12);
    const q = rng.int(2, 12);
    if (gcd(p, q) !== 1 || p === q) continue;
    const x = h * p;
    const y = h * q;
    const L = h * p * q;
    ensure(gcd(x, y) === h && lcm(x, y) === L && x * y === h * L, "hcf-lcm identities");
    const form = rng.int(0, 2);
    if (form === 0) return nq(rng, "number-system", `The HCF and LCM of two numbers are ${h} and ${L} respectively. If one of the numbers is ${x}, what is the other number?`, y, [L / h, h * L / (x + 1), x + y, L - x], `Product of two numbers = HCF \xD7 LCM = ${h} \xD7 ${L} = ${h * L}.
Other number = ${h * L}/${x} = ${y}.`);
    if (form === 1) return nq(rng, "number-system", `The product of two numbers is ${x * y} and their HCF is ${h}. What is their LCM?`, L, [x * y * h, x + y, L / h, x * y / (h + 1)], `LCM = Product/HCF = ${x * y}/${h} = ${L}.`);
    return nq(rng, "number-system", `The LCM of two numbers is ${L} and their HCF is ${h}. If the numbers are in the ratio ${p} : ${q}, what is the larger number?`, h * Math.max(p, q), [h * Math.min(p, q), L, h * (p + q), h * Math.max(p, q) + h], `Let the numbers be ${p}k and ${q}k; HCF = k = ${h}.
Check: LCM = ${h} \xD7 ${p} \xD7 ${q} = ${L}.
Larger number = ${Math.max(p, q)} \xD7 ${h} = ${h * Math.max(p, q)}.`);
  }
  throw new Reject("hcf lcm");
}
function nsPerfectSquare(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const n = rng.int(800, 9e3);
    const root = Math.floor(Math.sqrt(n));
    if (root * root === n) continue;
    const add = (root + 1) ** 2 - n;
    const sub = n - root * root;
    let a2 = 0;
    while (Math.sqrt(n + a2) % 1 !== 0) a2++;
    let s2 = 0;
    while (Math.sqrt(n - s2) % 1 !== 0) s2++;
    ensure(a2 === add && s2 === sub, "perfect square: brute force disagrees");
    if (add === sub) continue;
    if (rng.chance(0.5)) return nq(rng, "number-system", `What is the least number that must be added to ${n} to make it a perfect square?`, add, [sub, add + 1, Math.abs(add - sub), add * 2], `\u221A${n} lies between ${root} and ${root + 1}.
${root + 1}\xB2 = ${(root + 1) ** 2}.
Number to be added = ${(root + 1) ** 2} \u2212 ${n} = ${add}.`);
    return nq(rng, "number-system", `What is the least number that must be subtracted from ${n} to make it a perfect square?`, sub, [add, sub + 1, Math.abs(add - sub), sub * 2], `${root}\xB2 = ${root * root} is the largest perfect square not exceeding ${n}.
Number to be subtracted = ${n} \u2212 ${root * root} = ${sub}.`);
  }
  throw new Reject("perfect square");
}
function nsFactors(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const ps = [2, 3, 5, 7];
    const exps = ps.map((_, i) => i < 3 ? rng.int(0, 4) : rng.int(0, 1));
    const n = ps.reduce((acc, p, i) => acc * p ** exps[i], 1);
    if (n < 24 || n > 3e3 || exps.filter((e) => e > 0).length < 2) continue;
    const formula = exps.reduce((acc, e) => acc * (e + 1), 1);
    let cnt = 0;
    let odd = 0;
    for (let i = 1; i <= n; i++) if (n % i === 0) {
      cnt++;
      if (i % 2 === 1) odd++;
    }
    ensure(cnt === formula, "factor count: loop and formula disagree");
    const oddFormula = exps.slice(1).reduce((acc, e) => acc * (e + 1), 1);
    ensure(odd === oddFormula, "odd factor count mismatch");
    const form = rng.int(0, 1);
    const fx = ps.map((p, i) => exps[i] ? `${p}${exps[i] > 1 ? `^${exps[i]}` : ""}` : "").filter(Boolean).join(" \xD7 ");
    if (form === 0 || odd === cnt) return nq(rng, "number-system", `How many factors (divisors) does ${n} have?`, cnt, [cnt + 2, cnt - 2, cnt * 2, exps.reduce((a, b) => a + b, 0)], `${n} = ${fx}.
Number of factors = ${exps.filter((e) => e > 0).map((e) => `(${e} + 1)`).join(" \xD7 ")} = ${cnt}.`);
    return nq(rng, "number-system", `How many odd factors does ${n} have?`, odd, [cnt, odd + 1, cnt - odd, odd * 2], `${n} = ${fx}.
Odd factors come only from the odd prime powers: ${exps.slice(1).filter((e) => e > 0).map((e) => `(${e} + 1)`).join(" \xD7 ") || "1"} = ${odd}.`);
  }
  throw new Reject("factors");
}
function modpow(b, e, m) {
  let r = 1n;
  let x = b % m;
  let k = e;
  while (k > 0n) {
    if (k & 1n) r = r * x % m;
    x = x * x % m;
    k >>= 1n;
  }
  return r;
}
function powerSteps(base, e, m, rem) {
  const cycle = [];
  let cur = 1;
  do {
    cur = cur * base % m;
    cycle.push(cur);
  } while (cur !== 1 && cycle.length <= m);
  ensure(cur === 1, "power remainder: base is not coprime to the modulus");
  const k = cycle.length;
  const r = e % k === 0 ? k : e % k;
  ensure(cycle[r - 1] === rem, "power remainder: cycle disagrees with modular exponentiation");
  return `Powers of ${base} modulo ${m}: ${cycle.join(", ")}; the pattern repeats every ${k} powers
${e} \xF7 ${k} leaves remainder ${e % k}, so ${base}^${e} behaves like ${base}^${r}
${base}^${r} gives remainder ${rem} when divided by ${m}`;
}
function nsUnitDigit(rng) {
  const b = rng.int(2, 19);
  const e = rng.int(20, 250);
  const form = rng.int(0, 1);
  if (form === 0) {
    const ud = Number(modpow(BigInt(b), BigInt(e), 10n));
    const cyc = [];
    let cur = b % 10;
    for (let i = 0; i < 4; i++) {
      cyc.push(cur);
      cur = cur * b % 10;
    }
    const ud2 = cyc[(e - 1) % 4];
    ensure(ud === ud2, "unit digit: modpow and cyclicity disagree");
    return nq(rng, "number-system", `What is the unit digit of ${b}^${e}?`, ud, [(ud + 1) % 10, (ud + 2) % 10, (ud + 5) % 10, b % 10].filter((x) => x !== ud), `Unit digits of ${b}^n repeat every 4 powers: ${cyc.join(", ")}.
${e} \xF7 4 leaves remainder ${e % 4}, so the unit digit is ${ud}.`, { sort: "asc" });
  }
  const m = rng.pick([5, 7, 9, 11, 13]);
  const base = rng.int(2, 6);
  const rem = Number(modpow(BigInt(base), BigInt(e), BigInt(m)));
  let r = 1;
  const seen = [];
  for (let i = 0; i < e; i++) {
    r = r * base % m;
    seen.push(r);
  }
  ensure(r === rem, "power remainder: modpow and iteration disagree");
  need(rem > 0, "zero remainder");
  return nq(rng, "number-system", `What is the remainder when ${base}^${e} is divided by ${m}?`, rem, [(rem + 1) % m, (rem + 2) % m, m - rem, base % m].filter((x) => x !== rem), powerSteps(base, e, m, rem), { sort: "asc" });
}
function nsTrailingZeros(rng) {
  const n = rng.int(30, 100);
  let f2 = 1n;
  for (let i = 2; i <= n; i++) f2 *= BigInt(i);
  const s = f2.toString();
  const zeros = s.length - s.replace(/0+$/, "").length;
  let formula = 0;
  for (let p = 5; p <= n; p *= 5) formula += Math.floor(n / p);
  ensure(zeros === formula, "trailing zeros: big-integer factorial and formula disagree");
  return nq(rng, "number-system", `How many zeros are there at the end of ${n}! (factorial of ${n})?`, zeros, [Math.floor(n / 5), Math.floor(n / 10), zeros + 1, zeros - 1 > 0 ? zeros - 1 : zeros + 3], `Number of 5s in ${n}! = ${[...Array(3).keys()].map((i) => 5 ** (i + 1)).filter((p) => p <= n).map((p) => `\u230A${n}/${p}\u230B`).join(" + ")} = ${zeros}.
Each 5 pairs with a 2, so there are ${zeros} trailing zeros.`);
}
function nsSumDiffSquares(rng) {
  for (let tries = 0; tries < 200; tries++) {
    const x = rng.int(15, 80);
    const y = rng.int(5, x - 3);
    const S = x + y;
    const D = x * x - y * y;
    ensure(D / S === x - y, "sum-difference squares mismatch");
    if (rng.chance(0.5)) return nq(rng, "number-system", `The sum of two numbers is ${S} and the difference of their squares is ${D}. What is the larger number?`, x, [y, D / S, S / 2, x + 2], `x\xB2 \u2212 y\xB2 = (x + y)(x \u2212 y) \u21D2 ${D} = ${S} \xD7 (x \u2212 y) \u21D2 x \u2212 y = ${x - y}.
x = (${S} + ${x - y})/2 = ${x}.`);
    return nq(rng, "number-system", `The sum of two numbers is ${S} and their difference is ${x - y}. What is the difference of their squares?`, D, [S * S - (x - y) ** 2, S + x - y, x * y, D + S], `x\xB2 \u2212 y\xB2 = (x + y)(x \u2212 y) = ${S} \xD7 ${x - y} = ${D}.`);
  }
  throw new Reject("sum diff squares");
}
var NUMBER_TPLS = [
  { name: "ns-hcfremainder", gen: nsHcfRemainder },
  { name: "ns-lcmremainder", gen: nsLcmRemainder },
  { name: "ns-bells", gen: (r) => nsBells(r) },
  { name: "ns-consecutive", gen: (r) => nsConsecutive(r) },
  { name: "ns-digits", gen: (r) => nsDigits(r) },
  { name: "ns-remainders", gen: (r) => nsRemainders(r) },
  { name: "ns-count", gen: nsCount },
  { name: "ns-hcflcm", gen: (r) => nsHcfLcm(r) },
  { name: "ns-perfectsquare", d: "medium", gen: (r) => nsPerfectSquare(r) },
  { name: "ns-factors", d: "hard", gen: (r) => nsFactors(r) },
  { name: "ns-unitdigit", d: "hard", gen: (r) => nsUnitDigit(r) },
  { name: "ns-trailingzeros", d: "hard", gen: (r) => nsTrailingZeros(r) },
  { name: "ns-sumdiffsq", d: "hard", gen: (r) => nsSumDiffSquares(r) }
];

// src/lib/arithmetic/shortcutKit.ts
var gcd2 = (a, b) => b === 0 ? Math.abs(a) : gcd2(b, a % b);
var lcm2 = (a, b) => a / gcd2(a, b) * b;
var lcmAll2 = (xs) => xs.reduce(lcm2, 1);
var f = (x) => {
  const r = Math.round(x * 100) / 100;
  return r.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};
var rs = (x) => `\u20B9${f(x)}`;
var ratio = (...xs) => {
  const g = xs.reduce(gcd2, 0) || 1;
  return xs.map((x) => f(x / g)).join(" : ");
};
function numbersIn(stem) {
  return (stem.replace(/(?<=\d),(?=\d)/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
}
var sc = (value, ...lines) => ({ lines, value });
function chain(start, factors) {
  const out = [start];
  for (const k of factors) out.push(out[out.length - 1] * k);
  return out;
}

// src/lib/arithmetic/boats.ts
var TOPIC = "speed-distance";
var withShortcut = (q, value, ...lines) => ({ ...q, shortcut: { value, lines } });
function direct(rng) {
  const s = rng.int(1, 8);
  const b = rng.int(s + 3, 25);
  const dn = b + s;
  const up = b - s;
  const form = rng.int(0, 2);
  const head = `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h.`;
  if (form === 0) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the downstream speed of the boat (in km/h)?`, dn, [up, b, b * s, dn + s], `Downstream = ${b} + ${s} = ${dn} km/h.`, { post: " km/h" }), dn, `Downstream: the stream helps, so add: ${b} + ${s} = ${dn} km/h.`);
  }
  if (form === 1) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the upstream speed of the boat (in km/h)?`, up, [dn, b, b + 2 * s, b - 2 * s > 0 ? b - 2 * s : up + 3], `Upstream = ${b} \u2212 ${s} = ${up} km/h.`, { post: " km/h" }), up, `Upstream: the stream opposes, so subtract: ${b} \u2212 ${s} = ${up} km/h.`);
  }
  const t = rng.int(2, 6);
  const D = dn * t;
  ensure(D / dn === t, "direct time mismatch");
  return withShortcut(nq(rng, TOPIC, `${head} How long will the boat take to go ${D} km downstream (in hours)?`, t, [D / b, D / up, t + 1, t * 2], `Downstream speed = ${b} + ${s} = ${dn} km/h.
Time = ${D}/${dn} = ${t} hours.`, { post: " hours" }), t, `Downstream speed = ${b} + ${s} = ${dn} km/h.`, `Time = ${D} \xF7 ${dn} = ${t} hours.`);
}
function timeRatio(rng) {
  const s = rng.int(1, 8);
  const b = rng.int(s + 2, 20);
  const up = b - s;
  const dn = b + s;
  const answer = ratioStr(dn, up);
  const q = strQ(rng, {
    topic: TOPIC,
    stem: `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h. What is the ratio of the time taken to go a certain distance upstream to the time taken to cover the same distance downstream?`,
    correct: answer,
    wrong: [ratioStr(up, dn), ratioStr(b, s), ratioStr(dn, b), ratioStr(up, b), ratioStr(b + s, s), ratioStr(b, up)],
    why: `Upstream speed = ${b} \u2212 ${s} = ${up} km/h; downstream speed = ${b} + ${s} = ${dn} km/h.
For the same distance time is inversely proportional to speed, so time up : time down = ${dn} : ${up} = ${answer}.`,
    none: 0
  });
  return withShortcut(q, answer, `Same distance: time is inversely proportional to speed.`, `Up = ${b} \u2212 ${s} = ${up}, down = ${b} + ${s} = ${dn} km/h.`, `Time up : time down = down speed : up speed = ${dn} : ${up} = ${answer}.`);
}
function twoJourneys(rng) {
  const s = rng.int(1, 7);
  const b = rng.int(s + 3, 18);
  const dn = b + s;
  const up = b - s;
  const t1 = rng.int(2, 6);
  const t2 = rng.int(2, 6);
  const D1 = dn * t1;
  const D2 = up * t2;
  need(D1 <= 300 && D2 <= 300 && D1 !== D2, "distances unsuitable");
  ensure(D1 / t1 === dn && D2 / t2 === up && (dn - up) / 2 === s && (dn + up) / 2 === b, "two journeys mismatch");
  const head = `A boat goes ${D1} km downstream in ${t1} hours and ${D2} km upstream in ${t2} hours.`;
  const dnLine = `Downstream speed = ${D1}/${t1} = ${dn} km/h; upstream speed = ${D2}/${t2} = ${up} km/h.`;
  if (rng.chance(0.5)) {
    return withShortcut(nq(rng, TOPIC, `${head} What is the speed of the stream (in km/h)?`, s, [b, dn, up, s + 1], `${dnLine}
Stream = (${dn} \u2212 ${up})/2 = ${s} km/h.`, { post: " km/h" }), s, dnLine, `Stream = half the difference = (${dn} \u2212 ${up})/2 = ${s} km/h.`);
  }
  return withShortcut(nq(rng, TOPIC, `${head} What is the speed of the boat in still water (in km/h)?`, b, [s, dn, up, b + 1], `${dnLine}
Still water = (${dn} + ${up})/2 = ${b} km/h.`, { post: " km/h" }), b, dnLine, `Still water = half the sum = (${dn} + ${up})/2 = ${b} km/h.`);
}
function upFromDown(rng) {
  const s = rng.int(1, 7);
  const b = rng.int(s + 2, 20);
  const dn = b + s;
  const up = b - s;
  const t = rng.int(2, 8);
  const D = dn * t;
  need(D % up === 0 && D <= 400, "upstream time not whole");
  const T2 = D / up;
  ensure(T2 * up === D, "upstream time mismatch");
  const q = nq(rng, TOPIC, `The speed of a boat in still water is ${b} km/h. It takes ${t} hours to cover ${D} km downstream. How long will it take to cover the same ${D} km upstream (in hours)?`, T2, [t, D / b, T2 + 1, T2 - 1 > 0 ? T2 - 1 : T2 + 2], `Downstream speed = ${D}/${t} = ${dn} km/h, so stream = ${dn} \u2212 ${b} = ${s} km/h.
Upstream speed = ${b} \u2212 ${s} = ${up} km/h.
Time = ${D}/${up} = ${T2} hours.`, { post: " hours" });
  return withShortcut(q, T2, `Downstream speed = ${D}/${t} = ${dn} km/h.`, `Stream = ${dn} \u2212 ${b} = ${s} km/h, so upstream speed = ${b} \u2212 ${s} = ${up} km/h.`, `Time = ${D} \xF7 ${up} = ${T2} hours.`);
}
function nTimesAsLong(rng) {
  const n = rng.pick([2, 3, 4]);
  const k = rng.int(1, 6);
  const b = k * (n + 1);
  const s = k * (n - 1);
  ensure(b + s === n * (b - s), "n times mismatch");
  const q = nq(rng, TOPIC, `A boat takes ${n} times as long to go a certain distance upstream as it takes to come back downstream. If the speed of the boat in still water is ${b} km/h, what is the speed of the stream (in km/h)?`, s, [k, b / 2, b - k, s + k], `Time up = ${n} \xD7 time down, so speed up : speed down = 1 : ${n}.
Up = ${b} \u2212 s, down = ${b} + s: ${b} + s = ${n}(${b} \u2212 s) \u21D2 ${n + 1}s = ${(n - 1) * b} \u21D2 s = ${s} km/h.`, { post: " km/h" });
  return withShortcut(q, s, `${n} times the time means 1/${n} of the speed: up : down = 1 : ${n}.`, `Still water = half the sum = (1 + ${n})/2 = ${(n + 1) / 2} parts; stream = half the difference = (${n} \u2212 1)/2 = ${(n - 1) / 2} parts.`, `Stream = ${b} \xD7 (${n} \u2212 1)/(${n} + 1) = ${b} \xD7 ${n - 1}/${n + 1} = ${s} km/h.`);
}
function roundTripAverage(rng) {
  const s = rng.int(1, 9);
  const b = rng.int(s + 2, 25);
  const up = b - s;
  const dn = b + s;
  need((b * b - s * s) * 100 % b === 0, "average not a clean decimal");
  const avg = (b * b - s * s) / b;
  const D = up * dn;
  ensure(2 * D / (D / up + D / dn) === avg, "round-trip average mismatch");
  const q = nq(rng, TOPIC, `The speed of a boat in still water is ${b} km/h and the speed of the stream is ${s} km/h. What is the average speed of the boat for a journey to a place and back to the starting point (in km/h)?`, avg, [b, (up + dn) / 2 - s, up, dn], `Upstream = ${up} km/h, downstream = ${dn} km/h.
Same distance each way: average = 2 \xD7 ${up} \xD7 ${dn}/(${up} + ${dn}) = ${avg} km/h.`, { post: " km/h" });
  return withShortcut(q, avg, `Up = ${up}, down = ${dn} km/h, same distance each way.`, `Average speed = 2xy/(x + y) = 2 \xD7 ${up} \xD7 ${dn}/${up + dn} = ${f(avg)} km/h.`, `Quick check: it equals (still\xB2 \u2212 stream\xB2)/still = (${b * b} \u2212 ${s * s})/${b} = ${f(avg)}.`);
}
function speedRatio2(rng) {
  const [u, d] = rng.pick([[2, 3], [1, 2], [3, 5], [2, 5], [3, 4], [4, 5], [1, 3], [3, 7]]);
  const s = rng.int(1, 12);
  const partsNum = 2 * s;
  need(partsNum % (d - u) === 0, "parts not whole");
  const part = partsNum / (d - u);
  need((u + d) * part % 2 === 0, "still water not whole");
  const b = (u + d) * part / 2;
  ensure(part * d - part * u === 2 * s && (part * u + part * d) / 2 === b, "ratio-of-speeds mismatch");
  const q = nq(rng, TOPIC, `A man rows upstream and downstream at speeds in the ratio ${u} : ${d}. If the speed of the stream is ${s} km/h, what is the speed of the man in still water (in km/h)?`, b, [s * (u + d), part, b + s, d * part], `Upstream : downstream = ${u} : ${d}. Their difference is 2 \xD7 stream = ${2 * s} km/h = ${d - u} parts, so 1 part = ${part} km/h.
Still water = half the sum = (${u} + ${d})/2 parts = ${b} km/h.`, { post: " km/h" });
  return withShortcut(q, b, `Difference of the two speeds = 2 \xD7 stream: ${d} \u2212 ${u} = ${d - u} part${d - u > 1 ? "s" : ""} = ${2 * s} km/h, so 1 part = ${f(part)} km/h.`, `Still water = half the sum = (${u} + ${d})/2 parts = ${f((u + d) / 2)} \xD7 ${f(part)} = ${f(b)} km/h.`);
}
var BOAT_TEMPLATES = [
  { name: "bs-direct", gen: (r) => direct(r) },
  { name: "bs-timeratio", gen: (r) => timeRatio(r) },
  { name: "bs-twojourneys", gen: (r) => twoJourneys(r) },
  { name: "bs-upfromdown", gen: (r) => upFromDown(r) },
  { name: "bs-ntimes", gen: (r) => nTimesAsLong(r) },
  { name: "bs-roundtrip-average", gen: (r) => roundTripAverage(r) },
  { name: "bs-speedratio", gen: (r) => speedRatio2(r) }
];

// src/lib/arithmetic/groups/percentProfit.ts
var r6 = (x) => Math.round(x * 1e6) / 1e6;
var asF = (n, d = 1) => {
  const N = Math.round(n * 100);
  const D = Math.round(d * 100);
  const g = gcd2(N, D) || 1;
  return [N / g, D / g];
};
var fstr = (n, d = 1) => {
  const [a, b] = asF(n, d);
  return b === 1 ? `${a}` : `${a}/${b}`;
};
var eqf = (p) => {
  const [u, v] = asF(p, 100);
  return v <= 20 && u < v ? ` (= ${u}/${v})` : "";
};
var sg = (x) => f(x).replace("-", "\u2212");
var mag = (x) => Math.abs(r6(x));
function steps(start, changes) {
  let cur = start;
  const lines = [];
  for (const c of changes) {
    const next = r6(cur * (100 + c) / 100);
    lines.push(`${c > 0 ? "+" : "\u2212"}${f(Math.abs(c))}% = \xD7${fstr(100 + c, 100)}: ${f(cur)} \u2192 ${f(next)}.`);
    cur = next;
  }
  return { lines, end: cur };
}
var FALL_WORDS = /loss/;
var word = (stem) => FALL_WORDS.test(stem) ? "loss" : "profit";
var PCT_CHAIN = [
  {
    re: /^A number is first increased by .*% and then decreased by .*%\. If the original number is/,
    make: ([x, y, N]) => {
      const s = steps(N, [x, -y]);
      return sc(s.end, ...s.lines, `Result = ${f(s.end)}.`);
    }
  },
  {
    re: /^The price of an article is first increased by .*% and then decreased by .*%\. What is the net percentage/,
    make: ([x, y]) => {
      const cross = x * y / 100;
      const net = x - y - cross;
      return sc(mag(net), `Net = x \u2212 y \u2212 xy/100 for a rise of x then a fall of y: ${f(x)} \u2212 ${f(y)} \u2212 (${f(x)} \xD7 ${f(y)})/100.`, `${f(x)} \xD7 ${f(y)}/100 = ${f(cross)}, so net = ${sg(x - y)} \u2212 ${f(cross)} = ${sg(net)}%.`, `Answer: a ${net >= 0 ? "rise" : "fall"} of ${f(mag(net))}%.`);
    }
  },
  {
    re: /^A number is increased by .*% and the result is then decreased by .*%\. If the final number is/,
    make: ([x, y, fin]) => {
      const before = r6(fin * 100 / (100 - y));
      const orig = r6(before * 100 / (100 + x));
      return sc(orig, `Work backwards. The last step was \u2212${f(y)}% = \xD7${fstr(100 - y, 100)}, so undo it: ${f(fin)} \xF7 ${fstr(100 - y, 100)} = ${f(before)}.`, `The first step was +${f(x)}% = \xD7${fstr(100 + x, 100)}, so undo it: ${f(before)} \xF7 ${fstr(100 + x, 100)} = ${f(orig)}.`, `Original number = ${f(orig)}.`);
    }
  }
];
var PCT_ELECTION = [
  {
    re: /^In an election between two candidates, the winner got .*% of the total votes and won by .* votes\. What was the total/,
    make: ([p, W]) => {
      const m = 2 * p - 100;
      const T2 = r6(W * 100 / m);
      return sc(T2, `Winner ${f(p)}%, loser ${f(100 - p)}%: the margin is ${f(p)} \u2212 ${f(100 - p)} = ${f(m)}% of the votes.`, `${f(m)}% of the total = ${f(W)}, so 1% = ${f(W / m)}.`, `Total = 100 \xD7 ${f(W / m)} = ${f(T2)} votes.`);
    }
  },
  {
    re: /^In an election between \S+ and \S+, \S+ secured .*% of the total votes and won by .* votes\. How many votes did/,
    make: ([p, W]) => {
      const m = 2 * p - 100;
      const lose = r6(W * (100 - p) / m);
      return sc(lose, `Winner ${f(p)}%, loser ${f(100 - p)}%: margin = ${f(p)} \u2212 ${f(100 - p)} = ${f(m)}% of the votes = ${f(W)}.`, `So 1% = ${f(W)}/${f(m)} = ${f(W / m)} votes.`, `Loser's ${f(100 - p)}% = ${f(100 - p)} \xD7 ${f(W / m)} = ${f(lose)} votes.`);
    }
  },
  {
    re: /^In an election between two candidates, .*% of the votes polled were invalid\. The winning candidate got .*% of the valid votes and won by .* votes\. What was the total number of votes polled/,
    make: ([inv, p, W]) => {
      const m = 2 * p - 100;
      const V = r6(W * 100 / m);
      const T2 = r6(V * 100 / (100 - inv));
      return sc(T2, `Margin = ${f(p)} \u2212 ${f(100 - p)} = ${f(m)}% of the VALID votes = ${f(W)}, so valid votes = ${f(W)} \xD7 100/${f(m)} = ${f(V)}.`, `Valid votes are ${f(100 - inv)}% of the votes polled, so 1% = ${f(V / (100 - inv))}.`, `Votes polled = 100 \xD7 ${f(V / (100 - inv))} = ${f(T2)}.`);
    }
  },
  {
    re: /^In an election between two candidates, .*% of the votes polled were invalid\. The winner got .*% of the valid votes and won by .* votes\. How many votes did the loser get/,
    make: ([, p, W]) => {
      const m = 2 * p - 100;
      const lose = r6(W * (100 - p) / m);
      return sc(lose, `Invalid votes do not matter here: the margin ${f(p)} \u2212 ${f(100 - p)} = ${f(m)}% of the valid votes = ${f(W)}.`, `1% of valid votes = ${f(W)}/${f(m)} = ${f(W / m)}.`, `Loser's ${f(100 - p)}% = ${f(100 - p)} \xD7 ${f(W / m)} = ${f(lose)} votes.`);
    }
  }
];
var PCT_POPULATION = [
  {
    re: /increases by .*% every year\. If its present population is/,
    make: ([r, P0]) => {
      const s = steps(P0, [r, r]);
      return sc(s.end, `Two years of +${f(r)}%: multiply by ${fstr(100 + r, 100)} twice.`, ...s.lines, `Population = ${f(s.end)}.`);
    }
  },
  {
    re: /increases by .*% every year\. Its population two years ago was/,
    make: ([r, P0]) => {
      const s = steps(P0, [r, r]);
      return sc(s.end, `Two years of growth from the old figure: multiply by ${fstr(100 + r, 100)} twice.`, ...s.lines, `Present population = ${f(s.end)}.`);
    }
  },
  {
    re: /increased by .*% in the first year and again by .*% in the second year\. In the third year it decreased by/,
    make: ([P0, r, r2, dec]) => {
      const s = steps(P0, [r, r2, -dec]);
      return sc(s.end, ...s.lines, `Population at the end of year 3 = ${f(s.end)}.`);
    }
  }
];
var PCT_MARKS = [
  {
    re: /What are the maximum marks of the examination\?$/,
    make: ([x, fl, y, g]) => {
      const M = r6((fl + g) * 100 / (y - x));
      return sc(M, `Same exam, two scores: the gap ${f(y)}% \u2212 ${f(x)}% = ${f(y - x)}% of the maximum is ${f(fl)} + ${f(g)} = ${f(fl + g)} marks.`, `1% = ${f(fl + g)}/${f(y - x)} = ${f((fl + g) / (y - x))} marks.`, `Maximum = 100 \xD7 ${f((fl + g) / (y - x))} = ${f(M)}.`);
    }
  },
  {
    re: /What are the pass marks\?$/,
    make: ([x, fl, y, g]) => {
      const one2 = (fl + g) / (y - x);
      const M = r6(one2 * 100);
      const pass = r6(M * x / 100 + fl);
      return sc(pass, `The gap ${f(y)}% \u2212 ${f(x)}% = ${f(y - x)}% of the maximum = ${f(fl)} + ${f(g)} = ${f(fl + g)}, so 1% = ${f(one2)} marks.`, `First student: ${f(x)}% = ${f(x * one2)} marks, and still ${f(fl)} short of the pass mark.`, `Pass marks = ${f(x * one2)} + ${f(fl)} = ${f(pass)}.`);
    }
  },
  {
    re: /What is the pass percentage\?$/,
    make: ([x, fl, y, g]) => {
      const one2 = (fl + g) / (y - x);
      const M = r6(one2 * 100);
      const pass = r6(one2 * x + fl);
      const p = r6(pass * 100 / M);
      return sc(p, `The gap ${f(y)}% \u2212 ${f(x)}% = ${f(y - x)}% of the maximum = ${f(fl + g)} marks, so 1% = ${f(one2)} marks and the maximum is ${f(M)}.`, `Pass marks = ${f(x * one2)} + ${f(fl)} = ${f(pass)}.`, `Pass % = ${f(pass)}/${f(M)} \xD7 100 = ${f(p)}%.`);
    }
  }
];
var PCT_SALARY = [
  {
    re: /on rent and .*% of the remaining on food\. If he is left with/,
    make: ([a, b, X]) => {
      const left = r6((100 - a) * (100 - b) / 100);
      const S = r6(X * 100 / left);
      return sc(S, `Rent leaves ${f(100 - a)}% (${fstr(100 - a, 100)}); food takes ${f(b)}% of that, leaving ${f(100 - b)}% of it.`, `Left = ${f(100 - a)}% \xD7 ${f(100 - b)}% = ${f(left)}% of the salary = ${f(X)}.`, `1% = ${f(X / left)}, so salary = 100 \xD7 ${f(X / left)} = ${rs(S)}.`);
    }
  },
  {
    re: /on rent, .*% of the remaining on food and .*% of the remaining on travel\. If he is left with/,
    make: ([a, b, c, X]) => {
      const left = r6((100 - a) * (100 - b) * (100 - c) / 1e4);
      const S = r6(X * 100 / left);
      return sc(S, `Each time he keeps a fraction: ${fstr(100 - a, 100)}, then ${fstr(100 - b, 100)}, then ${fstr(100 - c, 100)} of what is left.`, `Left = ${f(100 - a)}% \xD7 ${f(100 - b)}% \xD7 ${f(100 - c)}% = ${f(left)}% of the salary = ${f(X)}.`, `Salary = ${f(X)} \xF7 ${f(left)} \xD7 100 = ${rs(S)}.`);
    }
  },
  {
    re: /how much does he spend on food\?$/,
    make: ([a, b, , W]) => {
      const afterRent = r6(W * (100 - a) / 100);
      const food = r6(afterRent * b / 100);
      return sc(food, `After rent he has ${f(100 - a)}% (${fstr(100 - a, 100)}) of ${f(W)} = ${f(afterRent)}.`, `Food is ${f(b)}%${eqf(b)} of that remaining ${f(afterRent)}, not of the salary: ${f(afterRent)} \xD7 ${f(b)}/100 = ${rs(food)}.`);
    }
  }
];
var PCT_CONSUMPTION = [
  {
    re: /^If the price of .* increases by .*%, by what percent must a family reduce/,
    make: ([x]) => {
      const [u, v] = asF(x, 100);
      const ans = r6(100 * u / (u + v));
      return sc(ans, `${f(x)}% = ${u}/${v}: the price goes from ${v} to ${u + v} (a rise of ${u} on ${v}).`, `Expenditure fixed, so consumption goes from ${u + v} down to ${v} parts: a cut of ${u} out of ${u + v}.`, `Reduction = ${u}/${u + v} \xD7 100 = ${f(ans)}%.`);
    }
  },
  {
    re: /^The price of .* falls by .*%\. By what percent should a person increase/,
    make: ([y]) => {
      const [u, v] = asF(y, 100);
      const ans = r6(100 * u / (v - u));
      return sc(ans, `${f(y)}% = ${u}/${v}: the price falls from ${v} to ${v - u}.`, `Expenditure fixed, so consumption must go from ${v - u} up to ${v} parts: a rise of ${u} on ${v - u}.`, `Increase = ${u}/${v - u} \xD7 100 = ${f(ans)}%.`);
    }
  }
];
var PCT_MORELESS = [
  {
    re: /% more than .*\. By what percent is .* less than/,
    make: ([a]) => {
      const [u, v] = asF(a, 100);
      const ans = r6(100 * u / (u + v));
      return sc(ans, `${f(a)}% more = ${u}/${v} more: if the second is ${v} parts, the first is ${u + v} parts.`, `The second is less by ${u} out of the first's ${u + v}: a fall is always on the BIGGER one.`, `Less % = ${u}/${u + v} \xD7 100 = ${f(ans)}%.`);
    }
  },
  {
    re: /% less than .*\. By what percent is .* more than/,
    make: ([b]) => {
      const [u, v] = asF(b, 100);
      const ans = r6(100 * u / (v - u));
      return sc(ans, `${f(b)}% less = ${u}/${v} less: if the second is ${v} parts, the first is ${v - u} parts.`, `The second is more by ${u} on the first's ${v - u}: a rise is always on the SMALLER one.`, `More % = ${u}/${v - u} \xD7 100 = ${f(ans)}%.`);
    }
  }
];
var PCT_UNKNOWN = [
  {
    re: /of a number is .* more than .*% of the same number\. What is the number\?$/,
    make: ([x, y, z]) => {
      const N = r6(y * 100 / (x - z));
      return sc(N, `Take the percentages together: ${f(x)}% \u2212 ${f(z)}% = ${f(x - z)}% of the number is ${f(y)}.`, `1% = ${f(y)}/${f(x - z)} = ${f(y / (x - z))}.`, `Number = 100 \xD7 ${f(y / (x - z))} = ${f(N)}.`);
    }
  },
  {
    re: /of a number is .* more than .*% of the same number\. What is .*% of the number\?$/,
    make: ([x, y, z, w]) => {
      const one2 = y / (x - z);
      const ans = r6(one2 * w);
      return sc(ans, `${f(x)}% \u2212 ${f(z)}% = ${f(x - z)}% of the number is ${f(y)}, so 1% = ${f(y)}/${f(x - z)} = ${f(one2)}.`, `The number is 100 \xD7 ${f(one2)} = ${f(one2 * 100)}.`, `${f(w)}% of it = ${f(w)} \xD7 ${f(one2)} = ${f(ans)}.`);
    }
  }
];
var PCT_AREA = [
  {
    re: /^If the side of a square is increased by .*%, by what percent does its area increase/,
    make: ([x]) => {
      const ans = r6(2 * x + x * x / 100);
      return sc(ans, `Area = side \xD7 side, so the rise is applied twice: x + x + x\xB7x/100 = ${f(x)} + ${f(x)} + (${f(x)} \xD7 ${f(x)})/100.`, `(${f(x)} \xD7 ${f(x)})/100 = ${f(r6(x * x / 100))}.`, `Area increase = ${f(2 * x)} + ${f(r6(x * x / 100))} = ${f(ans)}%.`);
    }
  },
  {
    re: /^The length of a rectangle is increased by .*% and its breadth is decreased by .*%\. What is the percentage/,
    make: ([x, y]) => {
      const cross = x * y / 100;
      const net = x - y - cross;
      return sc(mag(net), `Area = length \xD7 breadth: net = x \u2212 y \u2212 xy/100 = ${f(x)} \u2212 ${f(y)} \u2212 (${f(x)} \xD7 ${f(y)})/100.`, `${f(x)} \xD7 ${f(y)}/100 = ${f(cross)}, so net = ${sg(x - y)} \u2212 ${f(cross)} = ${sg(net)}%.`, `Answer: a ${net >= 0 ? "rise" : "fall"} of ${f(mag(net))}% in the area.`);
    }
  },
  {
    re: /^The length and breadth of a rectangle are .* m and .* m respectively\. If the length is increased by/,
    make: ([L, B, x, y]) => {
      const nl = r6(L * (100 + x) / 100);
      const nb = r6(B * (100 - y) / 100);
      const area = r6(nl * nb);
      return sc(area, `New length = ${f(L)} \xD7 ${fstr(100 + x, 100)} = ${f(nl)} m.`, `New breadth = ${f(B)} \xD7 ${fstr(100 - y, 100)} = ${f(nb)} m.`, `New area = ${f(nl)} \xD7 ${f(nb)} = ${f(area)} m\xB2.`);
    }
  }
];
var PCT_MIXED = [
  {
    re: /^In a school, .*% of the students are girls\. If .*% of the boys and .*% of the girls passed an examination, and the total number of students is/,
    make: ([g, bp, gp, N]) => {
      const bo = (100 - g) * bp;
      const gi = g * gp;
      const pct = (bo + gi) / 100;
      const passed = r6(N * pct / 100);
      return sc(passed, `Take 100 students: ${f(g)} girls and ${f(100 - g)} boys.`, `Passed: ${f(100 - g)} \xD7 ${f(bp)}% = ${f(bo / 100)} boys and ${f(g)} \xD7 ${f(gp)}% = ${f(gi / 100)} girls, so ${f(pct)} in every 100.`, `Passed = ${f(pct)}% of ${f(N)} = ${f(passed)}.`);
    }
  },
  {
    re: /^In a school, .*% of the students are girls\. If .*% of the boys and .*% of the girls passed an examination, what percent/,
    make: ([g, bp, gp]) => {
      const bo = (100 - g) * bp;
      const gi = g * gp;
      const pct = r6((bo + gi) / 100);
      return sc(pct, `Take 100 students: ${f(g)} girls and ${f(100 - g)} boys.`, `Boys passed: ${f(100 - g)} \xD7 ${f(bp)}% = ${f(bo / 100)}. Girls passed: ${f(g)} \xD7 ${f(gp)}% = ${f(gi / 100)}.`, `Out of 100, ${f(bo / 100)} + ${f(gi / 100)} = ${f(pct)} passed, so ${f(pct)}%.`);
    }
  }
];
var PL_SIMPLE = [
  {
    re: /^A shopkeeper bought .* and sold it at a .*% (profit|loss)\. At what price did he sell it\?$/,
    make: ([C, p], stem) => {
      const loss = word(stem) === "loss";
      const amt = r6(C * p / 100);
      const sp = r6(loss ? C - amt : C + amt);
      return sc(sp, `${f(p)}%${eqf(p)} of ${rs(C)} = ${rs(amt)}.`, `${loss ? "Loss" : "Profit"}: SP = ${rs(C)} ${loss ? "\u2212" : "+"} ${rs(amt)} = ${rs(sp)}.`);
    }
  },
  {
    re: /^.* is sold for .* at a .*% (profit|loss)\. What is its cost price\?$/,
    make: ([S, p], stem) => {
      const loss = word(stem) === "loss";
      const pr = loss ? 100 - p : 100 + p;
      const C = r6(S * 100 / pr);
      return sc(C, `A ${f(p)}% ${loss ? "loss" : "profit"} means SP = ${f(pr)}% of CP = ${fstr(pr, 100)} of CP.`, `CP = SP \xF7 ${fstr(pr, 100)} = ${f(S)} \xD7 ${fstr(100, pr)} = ${rs(C)}.`);
    }
  },
  {
    re: /^A trader buys .* and sells it for .*\. What is his (profit|loss) percentage\?$/,
    make: ([C, S]) => {
      const d = Math.abs(S - C);
      const pct = r6(d * 100 / C);
      return sc(pct, `${S > C ? "Profit" : "Loss"} = ${f(Math.max(S, C))} \u2212 ${f(Math.min(S, C))} = ${f(d)}.`, `${S > C ? "Profit" : "Loss"} is always on the cost: ${f(d)}/${f(C)} = ${fstr(d, C)}.`, `${fstr(d, C)} \xD7 100 = ${f(pct)}%.`);
    }
  }
];
var PL_MARKED = [
  {
    re: /^A shopkeeper marks an article .*% above its cost price and allows a discount of .*%\. What is his (profit|loss) percentage\?$/,
    make: ([m, d]) => {
      const cross = m * d / 100;
      const net = m - d - cross;
      return sc(mag(net), `Mark-up ${f(m)}% then discount ${f(d)}%: net = m \u2212 d \u2212 md/100 = ${f(m)} \u2212 ${f(d)} \u2212 (${f(m)} \xD7 ${f(d)})/100.`, `${f(m)} \xD7 ${f(d)}/100 = ${f(cross)}, so net = ${sg(m - d)} \u2212 ${f(cross)} = ${sg(net)}%.`, `${net >= 0 ? "Profit" : "Loss"} = ${f(mag(net))}%.`);
    }
  },
  {
    re: /^The marked price of an article is .* It is sold at a discount of .*%\. What is the selling price\?$/,
    make: ([M, d]) => {
      const cut = r6(M * d / 100);
      const sp = r6(M - cut);
      return sc(sp, `${f(d)}%${eqf(d)} of ${rs(M)} = ${rs(cut)}.`, `SP = ${rs(M)} \u2212 ${rs(cut)} = ${rs(sp)}.`);
    }
  },
  {
    re: /^A trader marks his goods at .* and gives a discount of .*%\. If the cost price is .*, what is the (profit|loss) \(in ₹\)\?$/,
    make: ([M, d, C]) => {
      const sp = r6(M - M * d / 100);
      const pr = r6(Math.abs(sp - C));
      return sc(pr, `Discount = ${f(d)}%${eqf(d)} of ${rs(M)} = ${rs(r6(M * d / 100))}, so SP = ${rs(sp)}.`, `${sp > C ? "Profit" : "Loss"} = SP vs cost: |${f(sp)} \u2212 ${f(C)}| = ${rs(pr)}.`);
    }
  }
];
var PL_MARKEDFIND = [
  {
    re: /^A shopkeeper wants to earn a profit of .*% after allowing a discount of .*% on the marked price\./,
    make: ([p, d, C]) => {
      const sp = r6(C * (100 + p) / 100);
      const mp = r6(sp * 100 / (100 - d));
      return sc(mp, `Selling price for ${f(p)}% profit = ${f(C)} \xD7 ${fstr(100 + p, 100)} = ${f(sp)}.`, `That SP is ${f(100 - d)}% (${fstr(100 - d, 100)}) of the marked price, so MP = ${f(sp)} \xD7 ${fstr(100, 100 - d)} = ${rs(mp)}.`);
    }
  }
];
var PL_SUCCDISC = [
  {
    re: /^Two shops offer successive discounts: a single discount equivalent to successive discounts of/,
    make: (ds) => {
      const s = steps(100, ds.map((x) => -x));
      const single = r6(100 - s.end);
      const tip = ds.length === 2 ? [`Check: a + b \u2212 ab/100 = ${f(ds[0])} + ${f(ds[1])} \u2212 ${f(ds[0] * ds[1] / 100)} = ${f(single)}.`] : [];
      return sc(single, `Start with 100 and take off each discount in turn:`, ...s.lines, `Single discount = 100 \u2212 ${f(s.end)} = ${f(single)}%.`, ...tip);
    }
  },
  {
    re: /^The marked price of a television is .* A customer gets successive discounts of/,
    make: ([M, ...ds]) => {
      const s = steps(M, ds.map((x) => -x));
      return sc(s.end, ...s.lines, `Price paid = ${rs(s.end)}.`);
    }
  }
];
var PL_SAMESP = [
  {
    re: /^A shopkeeper sells two articles at .* each\. On one he gains .*% and on the other he loses .*%\. What is his overall loss percentage/,
    make: ([, x]) => {
      const L = r6(x * x / 100);
      return sc(L, `Same SP, one gain x% and one loss x%: there is ALWAYS a loss of x\xB2/100 %.`, `Loss % = ${f(x)} \xD7 ${f(x)}/100 = ${f(L)}%.`);
    }
  },
  {
    re: /^A dealer sells two articles for .* each\. He makes a profit of .*% on one and a loss of .*% on the other\. What is his overall loss \(in ₹\)/,
    make: ([S, x]) => {
      const c1 = S * 100 / (100 + x);
      const c2 = S * 100 / (100 - x);
      const lossPct = x * x / 100;
      const loss = r6((c1 + c2) * lossPct / 100);
      return sc(loss, `CP of the one sold at a ${f(x)}% gain = ${f(S)} \xD7 ${fstr(100, 100 + x)} = ${f(c1)}; CP of the other = ${f(S)} \xD7 ${fstr(100, 100 - x)} = ${f(c2)}.`, `Total CP = ${f(r6(c1 + c2))}; the overall loss is x\xB2/100 = ${f(lossPct)}% of it.`, `Loss = ${f(lossPct)}% of ${f(r6(c1 + c2))} = ${rs(loss)}.`);
    }
  }
];
var PL_ARTICLES = [
  {
    re: /^If the cost price of \d+ .* is equal to the selling price of \d+ .*, what is the profit percentage\?$/,
    make: ([m, n]) => {
      const pct = r6((m - n) * 100 / n);
      return sc(pct, `CP of ${f(m)} = SP of ${f(n)}. Say that amount is ${f(m)}: then CP of 1 = 1 and SP of ${f(n)} = ${f(m)}.`, `The ${f(n)} articles cost ${f(n)} and fetch ${f(m)}: gain ${f(m - n)} on ${f(n)}.`, `Profit % = ${f(m - n)}/${f(n)} \xD7 100 = ${f(pct)}%.`);
    }
  },
  {
    re: /^If the selling price of \d+ .* is equal to the cost price of \d+ .*, what is the loss percentage\?$/,
    make: ([m, n]) => {
      const pct = r6((m - n) * 100 / m);
      return sc(pct, `SP of ${f(m)} = CP of ${f(n)}. Say that amount is ${f(n)}: then CP of 1 = 1, CP of ${f(m)} = ${f(m)}.`, `The ${f(m)} articles cost ${f(m)} but fetch only ${f(n)}: loss ${f(m - n)} on ${f(m)}.`, `Loss % = ${f(m - n)}/${f(m)} \xD7 100 = ${f(pct)}%.`);
    }
  }
];
var PL_CHAIN = [
  {
    re: /^.* sells an article to .* at a profit of .*% and .* sells it to .* at a profit of .*%\. If .* pays/,
    make: ([p1, p2, c]) => {
      const mid = r6(c * 100 / (100 + p2));
      const C = r6(mid * 100 / (100 + p1));
      return sc(C, `Work backwards: the last buyer's price is CP \xD7 ${fstr(100 + p1, 100)} \xD7 ${fstr(100 + p2, 100)}.`, `Undo +${f(p2)}%: ${f(c)} \xF7 ${fstr(100 + p2, 100)} = ${f(mid)}.`, `Undo +${f(p1)}%: ${f(mid)} \xF7 ${fstr(100 + p1, 100)} = ${rs(C)}.`);
    }
  },
  {
    re: /^.* sold an article to .* at \d+% profit and .* sold it to .* at .*% profit\. If .* bought it for/,
    make: ([p1, p2, C]) => {
      const s = steps(C, [p1, p2]);
      return sc(s.end, ...s.lines, `The last buyer paid ${rs(s.end)}.`);
    }
  }
];
var PL_DIFFGAIN = [
  {
    re: /is sold at a loss of .*%\. Had it been sold for .* more, there would have been a gain of/,
    make: ([x, D, y]) => {
      const C = r6(D * 100 / (x + y));
      return sc(C, `From a ${f(x)}% loss to a ${f(y)}% gain the SP moves by ${f(x)} + ${f(y)} = ${f(x + y)}% of the cost.`, `${f(x + y)}% of CP = ${f(D)}, so 1% = ${f(D / (x + y))}.`, `CP = 100 \xD7 ${f(D / (x + y))} = ${rs(C)}.`);
    }
  }
];
var PL_TWOARTICLES = [
  {
    re: /^A shopkeeper buys two articles for .* and .*\. He sells the first at .*% profit and the second at .*% loss/,
    make: ([c1, c2, p, q]) => {
      const gain = r6(c1 * p / 100);
      const lose = r6(c2 * q / 100);
      const net = r6(gain - lose);
      return sc(`${net > 0 ? "Profit" : "Loss"} of \u20B9${Math.abs(net)}`, `Do not find the selling prices: just the gain and the loss on each.`, `Gain on first = ${f(p)}% of ${f(c1)} = ${rs(gain)}. Loss on second = ${f(q)}% of ${f(c2)} = ${rs(lose)}.`, `Net = ${f(gain)} \u2212 ${f(lose)} = ${sg(net)}: ${net > 0 ? "profit" : "loss"} of ${rs(Math.abs(net))}.`);
    }
  }
];
var PL_FALSEWEIGHT = [
  {
    re: /but uses a weight of .* g in place of 1 kg\. What is his profit percentage\?$/,
    make: ([w]) => {
      const gain = 1e3 - w;
      const pct = r6(gain * 100 / w);
      return sc(pct, `He gives ${f(w)} g but charges for 1000 g, so he keeps ${f(gain)} g free.`, `Profit % = (error) / (true weight given) \xD7 100 = ${f(gain)}/${f(w)} \xD7 100.`, `${f(gain)}/${f(w)} = ${fstr(gain, w)}, so profit = ${f(pct)}%.`);
    }
  },
  {
    re: /uses a weight of .* g in place of 1 kg for selling .* and also marks up the price by/,
    make: ([w, , extra]) => {
      const factor = 1e3 / w * ((100 + extra) / 100);
      const pct = r6((factor - 1) * 100);
      return sc(pct, `The short weight alone: he charges for 1000 g but gives ${f(w)} g, a factor of 1000/${f(w)} = ${fstr(1e3, w)}.`, `The mark-up of ${f(extra)}% is a further factor of ${fstr(100 + extra, 100)}.`, `Total factor = ${fstr(1e3, w)} \xD7 ${fstr(100 + extra, 100)} = ${f(r6(factor))}, so profit = (${f(r6(factor))} \u2212 1) \xD7 100 = ${f(pct)}%.`);
    }
  }
];
var PL_RATIO = [
  {
    re: /^The ratio of the cost price to the selling price of an article is .* : .*\. What is the (profit|loss) percentage\?$/,
    make: ([a, b]) => {
      const d = Math.abs(b - a);
      const pct = r6(d * 100 / a);
      return sc(pct, `Take CP = ${f(a)} parts and SP = ${f(b)} parts: the ${b > a ? "profit" : "loss"} is ${f(d)} parts.`, `Always divide by the cost: ${f(d)}/${f(a)} \xD7 100 = ${f(pct)}%.`);
    }
  },
  {
    re: /^The cost price and the selling price of an article are in the ratio .* : .*\. If the (profit|loss) on the article is/,
    make: ([a, b, D]) => {
      const d = Math.abs(b - a);
      const C = r6(D * a / d);
      return sc(C, `${f(a)} : ${f(b)} differ by ${f(d)} parts, and that difference is the ${b > a ? "profit" : "loss"} = ${f(D)}.`, `1 part = ${f(D)}/${f(d)} = ${f(D / d)}.`, `CP = ${f(a)} parts = ${f(a)} \xD7 ${f(D / d)} = ${rs(C)}.`);
    }
  }
];
var withShortcut2 = (q, s) => ({ ...q, shortcut: s });
var ITEMS = ["bag", "watch", "jacket", "fan", "camera", "table", "cycle", "shirt"];
var EASY_PCTS = [5, 12.5, 15, 20, 25, 35, 37.5, 45, 60, 62.5, 75, 80, 87.5];
function pct2Basic(rng) {
  const form = rng.int(0, 3);
  const x = rng.pick(EASY_PCTS);
  const [u, v] = asF(x, 100);
  if (form === 0) {
    const N2 = rstep(rng, 80, 2400, 40);
    const ans = N2 * x / 100;
    const q2 = nq(rng, "percentage", rng.chance(0.5) ? `What is ${f(x)}% of ${N2}?` : `Find ${f(x)}% of ${N2}.`, ans, [N2 * x / 10, N2 - ans, N2 * x / 1e3 + N2 / 10, ans + N2 / 20], `${f(x)}% of ${N2} = ${N2} \xD7 ${f(x)}/100 = ${f(ans)}.`);
    const part2 = N2 / v;
    const val2 = r6(part2 * u);
    ensure(Math.abs(val2 - ans) < 1e-6, "pct2-basic of: fraction method mismatch");
    return withShortcut2(q2, sc(val2, `${f(x)}% = ${u}/${v}.`, `${f(N2)} \xF7 ${v} = ${f(part2)}.`, `${u} \xD7 ${f(part2)} = ${f(val2)}.`));
  }
  if (form === 1) {
    const B = rstep(rng, 80, 2e3, 40);
    const A = B * x / 100;
    need(Number.isInteger(A), "part not whole");
    const q2 = nq(rng, "percentage", rng.chance(0.5) ? `${A} is what percent of ${B}?` : `What percent of ${B} is ${A}?`, x, [A * 100 / (B + A), 100 - x, B * 100 / A / 10, x + 5], `Percent = ${A}/${B} \xD7 100 = ${f(x)}%.`, { post: "%" });
    const [a, b] = asF(A, B);
    const val2 = r6(a / b * 100);
    ensure(Math.abs(val2 - x) < 1e-6, "pct2-basic what-percent: mismatch");
    return withShortcut2(q2, sc(val2, `Ratio = ${f(A)}/${f(B)} = ${a}/${b}.`, `${a}/${b} \xD7 100 = ${f(val2)}%.`));
  }
  if (form === 2) {
    const a = rstep(rng, 80, 2e3, 40);
    const rose = rng.chance(0.5);
    const b = a * (rose ? 100 + x : 100 - x) / 100;
    need(Number.isInteger(b) && b > 0, "not whole");
    const item = rng.pick(ITEMS);
    const q2 = nq(rng, "percentage", `The price of a ${item} ${rose ? "rose" : "fell"} from \u20B9${a} to \u20B9${b}. What is the percentage ${rose ? "increase" : "decrease"}?`, x, [Math.abs(b - a) * 100 / b, 100 - x, x / 2, x + 5], `Change = ${Math.abs(b - a)}; percentage = ${Math.abs(b - a)}/${a} \xD7 100 = ${f(x)}%.`, { post: "%" });
    const d = Math.abs(b - a);
    const [dn, dd] = asF(d, a);
    const val2 = r6(dn / dd * 100);
    ensure(Math.abs(val2 - x) < 1e-6, "pct2-basic change: mismatch");
    return withShortcut2(q2, sc(val2, `Change = |${f(b)} \u2212 ${f(a)}| = ${f(d)}.`, `Always divide by the ORIGINAL price: ${f(d)}/${f(a)} = ${dn}/${dd}.`, `${dn}/${dd} \xD7 100 = ${f(val2)}% ${rose ? "increase" : "decrease"}.`));
  }
  const N = rstep(rng, 80, 2e3, 40);
  const part = N * x / 100;
  const q = nq(rng, "percentage", `If ${f(x)}% of a number is ${part}, what is the number?`, N, [part * x / 100, part * 10, part + x, part * (100 - x) / 100], `Number = ${part} \xD7 100/${f(x)} = ${f(N)}.`);
  const one2 = part * (v / u);
  const val = r6(one2);
  ensure(Math.abs(val - N) < 1e-6, "pct2-basic number: mismatch");
  return withShortcut2(q, sc(val, `${f(x)}% = ${u}/${v}, so ${u}/${v} of the number = ${f(part)}.`, `Number = ${f(part)} \xD7 ${v}/${u} = ${f(val)}.`));
}
function pl2Discount(rng) {
  const d = rng.pick([10, 12.5, 15, 20, 25, 30, 35, 40]);
  const M = rstep(rng, 200, 5e3, 40);
  const S = M * (100 - d) / 100;
  need(Number.isInteger(S), "SP not whole");
  const item = rng.pick(ITEMS);
  if (rng.chance(0.5)) {
    const q2 = nq(rng, "profit-loss", `A ${item} marked at \u20B9${M} is sold for \u20B9${S}. What is the rate of discount?`, d, [S * 100 / M, d + 5, 100 * (M - S) / S, d / 2], `Discount = ${M} \u2212 ${S} = ${M - S}; rate = ${M - S}/${M} \xD7 100 = ${f(d)}%.`, { post: "%" });
    const cut = M - S;
    const [a, b] = asF(cut, M);
    const val2 = r6(a / b * 100);
    ensure(Math.abs(val2 - d) < 1e-6, "pl2-discount rate: mismatch");
    return withShortcut2(q2, sc(val2, `Discount = ${f(M)} \u2212 ${f(S)} = ${f(cut)}.`, `Discount is always on the MARKED price: ${f(cut)}/${f(M)} = ${a}/${b}.`, `${a}/${b} \xD7 100 = ${f(val2)}%.`));
  }
  const [u, v] = asF(100 - d, 100);
  const q = nq(rng, "profit-loss", `After a discount of ${f(d)}%, a ${item} is sold for \u20B9${S}. What is its marked price?`, M, [S * (100 + d) / 100, S + d, S * 100 / (100 + d), M - 100], `SP = ${f(100 - d)}% of MP, so MP = ${S} \xD7 100/${f(100 - d)} = ${f(M)}.`, { pre: "\u20B9" });
  const val = r6(S * v / u);
  ensure(Math.abs(val - M) < 1e-6, "pl2-discount marked: mismatch");
  return withShortcut2(q, sc(val, `After ${f(d)}% off, the customer pays ${f(100 - d)}% = ${u}/${v} of the marked price.`, `MP = SP \xF7 ${u}/${v} = ${f(S)} \xD7 ${v}/${u} = ${rs(val)}.`));
}
function pl2Markup(rng) {
  for (let tries = 0; tries < 200; tries++) {
    if (rng.chance(0.5)) {
      const d = rng.pick([10, 20, 25, 30, 40, 50]);
      const p2 = rng.pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50]);
      const v2 = ((100 + p2) / (100 - d) - 1) * 100;
      if (v2 <= 0 || Math.abs(v2 * 100 - Math.round(v2 * 100)) > 1e-6) continue;
      const q2 = nq(rng, "profit-loss", `A shopkeeper allows a discount of ${d}% on the marked price and still earns a profit of ${p2}%. By what percent is the marked price above the cost price?`, v2, [p2 + d, v2 / 2, d + p2 / 2, v2 + 5], `Let CP = 100; SP = ${100 + p2}; MP = ${100 + p2} \xD7 100/${100 - d} = ${f(100 + v2)}.
Marked price is ${f(v2)}% above cost.`, { post: "%" });
      const mp = r6((100 + p2) * 100 / (100 - d));
      return withShortcut2(q2, sc(r6(mp - 100), `Take CP = 100. For ${p2}% profit, SP = ${100 + p2}.`, `That SP is ${100 - d}% of MP, so MP = ${100 + p2} \xD7 ${fstr(100, 100 - d)} = ${f(mp)}.`, `MP is ${f(mp)} against CP 100: ${f(mp - 100)}% above cost.`));
    }
    const m = rng.pick([20, 25, 30, 40, 50, 60, 75]);
    const p = rng.pick([5, 8, 10, 12, 15, 20, 25, 30]);
    if (p >= m) continue;
    const v = (1 - (100 + p) / (100 + m)) * 100;
    if (v <= 0 || Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) continue;
    const q = nq(rng, "profit-loss", `A trader marks his goods ${m}% above the cost price. What discount percent can he allow so as to still earn a profit of ${p}%?`, v, [m - p, p, v + 5, v / 2], `Let CP = 100; MP = ${100 + m}; SP = ${100 + p}.
Discount = ${m - p}/${100 + m} \xD7 100 = ${f(v)}%.`, { post: "%" });
    const val = r6((m - p) / (100 + m) * 100);
    return withShortcut2(q, sc(val, `Take CP = 100: MP = ${100 + m} and SP = ${100 + p}.`, `Discount = MP \u2212 SP = ${m - p}, and a discount is on the MARKED price: ${m - p}/${100 + m} = ${fstr(m - p, 100 + m)}.`, `${fstr(m - p, 100 + m)} \xD7 100 = ${f(val)}%.`));
  }
  throw new Error("pl2-markup: no parameters");
}
function pl2TwoSP(rng) {
  const p = rng.pick([5, 10, 15, 20, 25]);
  const qq = rng.pick([5, 10, 15, 20, 25, 30]);
  const r = rng.pick([10, 20, 25, 30, 40]);
  const C = rstep(rng, 400, 6e3, 100);
  const S1 = C * (100 - p) / 100;
  const S2 = C * (100 + qq) / 100;
  const SP = C * (100 + r) / 100;
  need(Number.isInteger(S1) && Number.isInteger(S2) && Number.isInteger(SP), "not whole");
  const head = `If an article is sold for \u20B9${S1} there is a loss of ${p}%; if it is sold for \u20B9${S2} there is a gain of ${qq}%.`;
  const diff = S2 - S1;
  const one2 = diff / (p + qq);
  const cp = r6(one2 * 100);
  ensure(Math.abs(cp - C) < 1e-6, "pl2-twosp: cost mismatch");
  const lines = [`The SPs differ by ${f(p)}% + ${f(qq)}% = ${p + qq}% of the cost: ${f(S2)} \u2212 ${f(S1)} = ${f(diff)}.`, `1% = ${f(diff)}/${p + qq} = ${f(one2)}, so CP = 100 \xD7 ${f(one2)} = ${rs(cp)}.`];
  if (rng.chance(0.5)) return withShortcut2(nq(rng, "profit-loss", `${head} What is the cost price of the article?`, C, [S2 - S1, diff * 100 / qq, diff * 100 / Math.abs(qq - p || 5), S1 + S2], `Difference in SP = (${p} + ${qq})% of CP = ${diff}.
CP = ${diff} \xD7 100/${p + qq} = ${f(C)}.`, { pre: "\u20B9" }), sc(cp, ...lines));
  const sp = r6(cp * (100 + r) / 100);
  return withShortcut2(nq(rng, "profit-loss", `${head} At what price should it be sold to earn a profit of ${r}%?`, SP, [C, S2, C * (100 + r + p) / 100, S1 * (100 + r) / 100], `CP = ${diff} \xD7 100/${p + qq} = ${f(C)}.
SP = ${f(C)} \xD7 ${100 + r}/100 = ${f(SP)}.`, { pre: "\u20B9" }), sc(sp, ...lines, `For ${r}% profit, SP = ${f(cp)} \xD7 ${fstr(100 + r, 100)} = ${rs(sp)}.`));
}
var GROUP = {
  chapters: [
    {
      id: "percentage",
      title: "Percentage",
      blurb: "Successive change, percent more and less, price and consumption, population, marks, elections, salary chains and areas.",
      icon: "\uFF05",
      topic: "percentage",
      levels: {
        easy: ["pct2-basic", "pct-chain", "pct-morelessthan", "pct-consumption", "pct-unknown", "pct-area"],
        medium: ["pct2-basic", "pct-chain", "pct-election", "pct-population", "pct-marks", "pct-salary", "pct-consumption", "pct-morelessthan", "pct-unknown", "pct-area"],
        hard: ["pct-chain", "pct-election", "pct-population", "pct-marks", "pct-salary", "pct-consumption", "pct-morelessthan", "pct-unknown", "pct-area", "pct-mixed"]
      }
    },
    {
      id: "profit-loss",
      title: "Profit & Loss",
      blurb: "Profit and loss percent, marked price and discount, successive discounts, same-price gains and losses, false weights.",
      icon: "\u{1F3F7}",
      topic: "profit-loss",
      levels: {
        easy: ["pl-simple", "pl-marked", "pl-succdiscount", "pl-articles", "pl-ratio", "pl2-discount"],
        medium: ["pl-simple", "pl-marked", "pl-markedfind", "pl-succdiscount", "pl-samesp", "pl-articles", "pl-chain", "pl-diffgain", "pl-falseweight", "pl-ratio", "pl2-discount", "pl2-markup", "pl2-twosp"],
        hard: ["pl-marked", "pl-markedfind", "pl-succdiscount", "pl-samesp", "pl-articles", "pl-chain", "pl-diffgain", "pl-twoarticles", "pl-falseweight", "pl-ratio", "pl2-markup", "pl2-twosp"]
      }
    }
  ],
  templates: [
    { name: "pct2-basic", gen: pct2Basic },
    { name: "pl2-discount", gen: pl2Discount },
    { name: "pl2-markup", gen: pl2Markup },
    { name: "pl2-twosp", gen: pl2TwoSP }
  ],
  rules: {
    "pct-chain": PCT_CHAIN,
    "pct-election": PCT_ELECTION,
    "pct-population": PCT_POPULATION,
    "pct-marks": PCT_MARKS,
    "pct-salary": PCT_SALARY,
    "pct-consumption": PCT_CONSUMPTION,
    "pct-morelessthan": PCT_MORELESS,
    "pct-unknown": PCT_UNKNOWN,
    "pct-area": PCT_AREA,
    "pct-mixed": PCT_MIXED,
    "pl-simple": PL_SIMPLE,
    "pl-marked": PL_MARKED,
    "pl-markedfind": PL_MARKEDFIND,
    "pl-succdiscount": PL_SUCCDISC,
    "pl-samesp": PL_SAMESP,
    "pl-articles": PL_ARTICLES,
    "pl-chain": PL_CHAIN,
    "pl-diffgain": PL_DIFFGAIN,
    "pl-twoarticles": PL_TWOARTICLES,
    "pl-falseweight": PL_FALSEWEIGHT,
    "pl-ratio": PL_RATIO
  }
};

// src/lib/arithmetic/groups/ratioAgesKit.ts
var withShortcut3 = (q, value, ...lines) => ({ ...q, shortcut: { value, lines } });
var sum = (xs) => xs.reduce((a, b) => a + b, 0);
function composition(rng, total2, parts) {
  const out = Array(parts).fill(1);
  for (let left = total2 - parts; left > 0; left--) out[rng.int(0, parts - 1)]++;
  return out;
}
function squareSplit(n) {
  let s = n;
  let q = 1;
  for (let k = 2; k * k <= s; k++) {
    while (s % (k * k) === 0) {
      s /= k * k;
      q *= k;
    }
  }
  return [s, q];
}

// src/lib/arithmetic/groups/ratioAgesAges.ts
var TOPIC2 = "ages-averages";
var YEARS = { post: " years" };
function ratioDiff(rng) {
  const a = rng.int(1, 8);
  const b = rng.int(a + 1, 9);
  need(gcd(a, b) === 1, "ratio not coprime");
  const u = rng.int(2, 12);
  const diff = (b - a) * u;
  const [A, B] = [a * u, b * u];
  need(B <= 78, "ages too large");
  const [N1, N2] = pickNames(rng, 2);
  ensure(B - A === diff && A / a === B / b, "ratio-difference mismatch");
  const gap = rng.chance(0.5) ? `${N2} is ${diff} years older than ${N1}.` : `The difference between their ages is ${diff} years.`;
  const head = `The present ages of ${N1} and ${N2} are in the ratio ${a} : ${b}. ${gap}`;
  const l1 = `The age gap is ${b} \u2212 ${a} = ${b - a} part${b - a > 1 ? "s" : ""} = ${diff} years, so 1 part = ${diff} \xF7 ${b - a} = ${u} years.`;
  const form = rng.int(0, 3);
  if (form === 0) {
    const q2 = nq(rng, TOPIC2, `${head} What is ${N1}'s present age?`, A, [B, A + u, diff, A + B, a * diff], `1 part = ${diff}/${b - a} = ${u}.
${N1}'s age = ${a} \xD7 ${u} = ${A} years.`, YEARS);
    return withShortcut3(q2, a * (diff / (b - a)), l1, `${N1} = ${a} \xD7 ${u} = ${A} years.`);
  }
  if (form === 1) {
    const q2 = nq(rng, TOPIC2, `${head} What is the sum of their present ages?`, A + B, [B - A, A, B, A + B + u, (a + b) * diff], `1 part = ${diff}/${b - a} = ${u}.
Sum = (${a} + ${b}) \xD7 ${u} = ${A + B} years.`, YEARS);
    return withShortcut3(q2, (a + b) * (diff / (b - a)), l1, `Sum = ${a} + ${b} = ${a + b} parts = ${a + b} \xD7 ${u} = ${A + B} years.`);
  }
  if (form === 2) {
    const n2 = rng.int(3, 12);
    const q2 = nq(rng, TOPIC2, `${head} What will be ${N2}'s age after ${n2} years?`, B + n2, [B, A + n2, B - n2, B + 2 * n2, A], `1 part = ${diff}/${b - a} = ${u}.
${N2}'s present age = ${b} \xD7 ${u} = ${B}; after ${n2} years = ${B + n2} years.`, YEARS);
    return withShortcut3(q2, b * (diff / (b - a)) + n2, l1, `${N2} now = ${b} \xD7 ${u} = ${B}; after ${n2} years = ${B} + ${n2} = ${B + n2} years.`);
  }
  const n = rng.int(2, Math.min(12, A - 1));
  const q = nq(rng, TOPIC2, `${head} What was ${N1}'s age ${n} years ago?`, A - n, [A, B - n, A + n, A - 2 * n > 0 ? A - 2 * n : A + 2 * n, B], `1 part = ${diff}/${b - a} = ${u}.
${N1}'s present age = ${a} \xD7 ${u} = ${A}; ${n} years ago = ${A - n} years.`, YEARS);
  return withShortcut3(q, a * (diff / (b - a)) - n, l1, `${N1} now = ${a} \xD7 ${u} = ${A}; ${n} years ago = ${A} \u2212 ${n} = ${A - n} years.`);
}
function fatherSon(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 1);
  if (form === 0) {
    const m2 = rng.int(3, 6);
    const s2 = rng.int(6, 16);
    const S2 = (m2 + 1) * s2;
    const father = rng.chance(0.5);
    const q2 = nq(rng, TOPIC2, `A father is ${m2} times as old as his son. The sum of their present ages is ${S2} years. What is the ${father ? "father's" : "son's"} present age?`, father ? m2 * s2 : s2, [father ? s2 : m2 * s2, S2 / 2, father ? m2 * s2 + m2 : s2 + 2, S2 - 2 * m2], `Father : son = ${m2} : 1, total ${m2 + 1} parts = ${S2}.
1 part = ${S2}/${m2 + 1} = ${s2}.
${father ? `Father = ${m2} \xD7 ${s2} = ${m2 * s2}` : `Son = ${s2}`} years.`, YEARS);
    return withShortcut3(q2, father ? m2 * (S2 / (m2 + 1)) : S2 / (m2 + 1), `Ages are ${m2} : 1, so together ${m2} + 1 = ${m2 + 1} parts = ${S2} years, and 1 part = ${S2} \xF7 ${m2 + 1} = ${f(S2 / (m2 + 1))}.`, father ? `Father = ${m2} \xD7 ${f(S2 / (m2 + 1))} = ${f(m2 * (S2 / (m2 + 1)))} years.` : `Son = 1 part = ${f(S2 / (m2 + 1))} years.`);
  }
  if (form === 1) {
    const m2 = rng.int(3, 7);
    const p = rng.int(2, m2 - 1);
    const s2 = rng.int(4, 20);
    const n2 = s2 * (m2 - p) / (p - 1);
    need(Number.isInteger(n2) && n2 >= 2 && n2 <= 20 && m2 * s2 <= 80, "years unsuitable");
    ensure(m2 * s2 + n2 === p * (s2 + n2), "father-son multiple mismatch");
    const father = rng.chance(0.5);
    const q2 = nq(rng, TOPIC2, `A father is ${m2} times as old as his son. After ${n2} years, the father will be ${p} times as old as his son. What is the ${father ? "father's" : "son's"} present age?`, father ? m2 * s2 : s2, [father ? s2 : m2 * s2, father ? m2 * s2 + n2 : s2 + n2, s2 - n2 > 0 ? s2 - n2 : s2 + 2, (m2 * s2 + s2) / 2], `Let son = x, father = ${m2}x.
${m2}x + ${n2} = ${p}(x + ${n2}) \u21D2 ${m2 - p}x = ${(p - 1) * n2} \u21D2 x = ${s2}.
${father ? `Father = ${m2} \xD7 ${s2} = ${m2 * s2}` : `Son = ${s2}`} years.`, YEARS);
    const x = (p - 1) * n2 / (m2 - p);
    return withShortcut3(q2, father ? m2 * x : x, `The age gap never changes. Now: father \u2212 son = ${m2} s \u2212 s = ${m2 - 1}s. After ${n2} years: ${p}(s + ${n2}) \u2212 (s + ${n2}) = ${p - 1}(s + ${n2}).`, `So ${m2 - 1}s = ${p - 1}s + ${(p - 1) * n2}, i.e. ${m2 - p}s = ${(p - 1) * n2}.`, `Son s = ${(p - 1) * n2} \xF7 ${m2 - p} = ${f(x)}${father ? `; father = ${m2} \xD7 ${f(x)} = ${f(m2 * x)}` : ""} years.`);
  }
  if (form === 2) {
    const m2 = rng.int(2, 5);
    const qq = rng.int(m2 + 1, 9);
    const s2 = rng.int(8, 20);
    const n2 = s2 * (qq - m2) / (qq - 1);
    need(Number.isInteger(n2) && n2 >= 2 && n2 < s2 && m2 * s2 <= 80, "years unsuitable");
    ensure(m2 * s2 - n2 === qq * (s2 - n2), "father-son ago mismatch");
    const q2 = nq(rng, TOPIC2, `A father is ${m2} times as old as his son. ${n2} years ago, he was ${qq} times as old as his son. What is the father's present age?`, m2 * s2, [s2, m2 * s2 - n2, m2 * s2 + n2, (m2 + 1) * s2], `Let son = x, father = ${m2}x.
${m2}x \u2212 ${n2} = ${qq}(x \u2212 ${n2}) \u21D2 ${qq - m2}x = ${(qq - 1) * n2} \u21D2 x = ${s2}.
Father = ${m2} \xD7 ${s2} = ${m2 * s2} years.`, YEARS);
    const x = (qq - 1) * n2 / (qq - m2);
    return withShortcut3(q2, m2 * x, `The gap never changes. Now: ${m2}s \u2212 s = ${m2 - 1}s. ${n2} years ago: ${qq}(s \u2212 ${n2}) \u2212 (s \u2212 ${n2}) = ${qq - 1}(s \u2212 ${n2}).`, `So ${m2 - 1}s = ${qq - 1}s \u2212 ${(qq - 1) * n2}, i.e. ${qq - m2}s = ${(qq - 1) * n2}, and s = ${(qq - 1) * n2} \xF7 ${qq - m2} = ${f(x)}.`, `Father = ${m2} \xD7 ${f(x)} = ${f(m2 * x)} years.`);
  }
  const m = rng.int(3, 6);
  const s = rng.int(6, 16);
  const n = rng.int(2, 10);
  const S = (m + 1) * s + 2 * n;
  const q = nq(rng, TOPIC2, `A father is ${m} times as old as his son. After ${n} years, the sum of their ages will be ${S} years. What is the father's present age?`, m * s, [s, m * s + n, S / 2, (S - n) / (m + 1) * m], `Sum of present ages = ${S} \u2212 2 \xD7 ${n} = ${S - 2 * n}.
Son = ${S - 2 * n}/${m + 1} = ${s}.
Father = ${m} \xD7 ${s} = ${m * s} years.`, YEARS);
  const now = S - 2 * n;
  return withShortcut3(q, m * (now / (m + 1)), `After ${n} years each is ${n} older, so the sum now = ${S} \u2212 2\xD7${n} = ${now}.`, `Ages are ${m} : 1 (${m + 1} parts): 1 part = ${now} \xF7 ${m + 1} = ${f(now / (m + 1))}.`, `Father = ${m} \xD7 ${f(now / (m + 1))} = ${f(m * (now / (m + 1)))} years.`);
}
function birth(rng) {
  const n = rng.int(3, 8);
  const j = rng.int(1, 6);
  const y = rng.int(3, 12);
  const x = y + (n - 1) * j;
  need(x >= 18 && x <= 48, "average out of range");
  const z = n * j;
  ensure((n * x - y - (n - 1) * y) / (n - 1) === z && x - z * (n - 1) / n === y, "birth mismatch");
  const T2 = n * x;
  if (rng.chance(0.5)) {
    const q2 = nq(rng, TOPIC2, `The average age of a family of ${n} members is ${x} years. If the youngest member is ${y} years old, what was the average age of the rest of the family at the birth of the youngest member?`, z, [x - y, x, (n * x - y) / (n - 1) - y, n * x / n - y + 1, z + 1], `Total age now = ${n} \xD7 ${x} = ${T2}.
At the youngest's birth (${y} years ago) the other ${n - 1} were each ${y} years younger.
Their total then = ${T2} \u2212 ${y} \u2212 ${n - 1} \xD7 ${y} = ${T2 - n * y}; average = ${T2 - n * y}/${n - 1} = ${z}.`, YEARS);
    return withShortcut3(q2, (T2 - n * y) / (n - 1), `Total now = ${n} \xD7 ${x} = ${T2}. Take away the youngest (${y}): the others total ${T2 - y}.`, `${y} years ago each of those ${n - 1} was ${y} younger: total then = ${T2 - y} \u2212 ${n - 1}\xD7${y} = ${T2 - n * y}.`, `Average then = ${T2 - n * y} \xF7 ${n - 1} = ${f((T2 - n * y) / (n - 1))} years.`);
  }
  const q = nq(rng, TOPIC2, `The average age of a family of ${n} members is ${x} years. At the birth of the youngest member, the average age of the rest of the family was ${z} years. How old is the youngest member now?`, y, [x - z, z, x - j, y + j, x - y], `Total age now = ${n} \xD7 ${x} = ${T2}.
Total of the others at the birth = ${n - 1} \xD7 ${z} = ${(n - 1) * z}.
Now: ${T2} = ${(n - 1) * z} + ${n - 1}y + y = ${(n - 1) * z} + ${n}y \u21D2 y = ${(T2 - (n - 1) * z) / n}.`, YEARS);
  return withShortcut3(q, (T2 - (n - 1) * z) / n, `Total now = ${n} \xD7 ${x} = ${T2}. At the birth the others totalled ${n - 1} \xD7 ${z} = ${(n - 1) * z}.`, `Since then each of the ${n - 1} gained y years and the youngest is y: ${T2} = ${(n - 1) * z} + ${n - 1}y + y = ${(n - 1) * z} + ${n}y.`, `y = (${T2} \u2212 ${(n - 1) * z}) \xF7 ${n} = ${f((T2 - (n - 1) * z) / n)} years.`);
}
function three(rng, d) {
  const a = rng.int(1, 6);
  const b = rng.int(a + 1, 8);
  const c = rng.int(b + 1, 9);
  need(gcd(gcd(a, b), c) === 1 && a + b + c <= 24, "ratio unsuitable");
  const u = rng.int(2, 9);
  need(c * u <= 75, "ages too large");
  const nm = pickNames(rng, 3);
  const parts = a + b + c;
  const S = parts * u;
  const ratioTxt = `The ages of ${nm[0]}, ${nm[1]} and ${nm[2]} are in the ratio ${a} : ${b} : ${c}.`;
  const form = rng.int(0, d === "hard" ? 2 : 1);
  const oldest = rng.chance(0.5);
  const who = oldest ? "oldest" : "youngest";
  const mine = oldest ? c : a;
  if (form === 0) {
    const q2 = nq(rng, TOPIC2, `${ratioTxt} The sum of their ages is ${S} years. What is the age of the ${who} of the three?`, mine * u, [(oldest ? a : c) * u, b * u, S / 3, mine * u + u], `Total parts = ${a} + ${b} + ${c} = ${parts}; 1 part = ${S}/${parts} = ${u}.
The ${who} = ${mine} \xD7 ${u} = ${mine * u} years.`, YEARS);
    return withShortcut3(q2, mine * (S / parts), `Total parts = ${a} + ${b} + ${c} = ${parts}, so 1 part = ${S} \xF7 ${parts} = ${f(S / parts)}.`, `The ${who} has ${mine} parts = ${mine} \xD7 ${f(S / parts)} = ${f(mine * (S / parts))} years.`);
  }
  const n = rng.int(2, 10);
  if (form === 1) {
    const S2 = S + 3 * n;
    const q2 = nq(rng, TOPIC2, `${ratioTxt} After ${n} years the sum of their ages will be ${S2} years. What is the present age of the ${who} of the three?`, mine * u, [(oldest ? a : c) * u, mine * u + n, mine * u - n > 0 ? mine * u - n : mine * u + 2 * n, S2 / 3], `Sum of present ages = ${S2} \u2212 3 \xD7 ${n} = ${S}.
1 part = ${S}/${parts} = ${u}.
The ${who} = ${mine} \xD7 ${u} = ${mine * u} years.`, YEARS);
    const now2 = S2 - 3 * n;
    return withShortcut3(q2, mine * (now2 / parts), `Each of the three gains ${n} years, so the present sum = ${S2} \u2212 3\xD7${n} = ${now2}.`, `Total parts = ${parts}, 1 part = ${now2} \xF7 ${parts} = ${f(now2 / parts)}; the ${who} = ${mine} \xD7 ${f(now2 / parts)} = ${f(mine * (now2 / parts))} years.`);
  }
  need(a * u > n, "youngest not born yet");
  const m = rng.int(2, 10);
  const S0 = S - 3 * n;
  const q = nq(rng, TOPIC2, `${ratioTxt} ${n} years ago the sum of their ages was ${S0} years. What will be the age of the oldest after ${m} years?`, c * u + m, [c * u, c * u - n, c * u + m + n, S0 / parts * c + m], `Sum of present ages = ${S0} + 3 \xD7 ${n} = ${S}.
1 part = ${S}/${parts} = ${u}.
Oldest now = ${c} \xD7 ${u} = ${c * u}; after ${m} years = ${c * u + m} years.`, YEARS);
  const now = S0 + 3 * n;
  return withShortcut3(q, c * (now / parts) + m, `Each of the three was ${n} younger, so the present sum = ${S0} + 3\xD7${n} = ${now}.`, `Total parts = ${parts}, 1 part = ${now} \xF7 ${parts} = ${f(now / parts)}; oldest now = ${c} \xD7 ${f(now / parts)} = ${f(c * (now / parts))}.`, `After ${m} years the oldest = ${f(c * (now / parts))} + ${m} = ${f(c * (now / parts) + m)} years.`);
}
function twoRatios(rng) {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  need(a !== b && gcd(a, b) === 1, "ratio not coprime");
  const k = rng.int(5, 15);
  const n = rng.int(2, 12);
  const x = a * k - n;
  const y = b * k - n;
  need(x > 0 && y > 0, "age not born");
  const g = gcd(x, y);
  const [p, qq] = [x / g, y / g];
  need(p !== qq && p <= 15 && qq <= 15 && !(p === a && qq === b), "past ratio unsuitable");
  const L = qq * a - p * b;
  const R = n * (qq - p);
  need(L !== 0 && R / L === k, "ratio equation unsuitable");
  const [N1, N2] = pickNames(rng, 2);
  const head = `${n} years ago, the ages of ${N1} and ${N2} were in the ratio ${p} : ${qq}. At present their ages are in the ratio ${a} : ${b}.`;
  const line1 = `Present ages = ${a}k and ${b}k. ${n} years ago: (${a}k \u2212 ${n}) : (${b}k \u2212 ${n}) = ${p} : ${qq}.`;
  const line2 = `Cross-multiply: ${qq}(${a}k \u2212 ${n}) = ${p}(${b}k \u2212 ${n}), so ${L > 0 ? `${qq * a}k \u2212 ${p * b}k = ${qq * n} \u2212 ${p * n}` : `${p * b}k \u2212 ${qq * a}k = ${p * n} \u2212 ${qq * n}`}, i.e. ${Math.abs(L) === 1 ? "" : Math.abs(L)}k = ${Math.abs(R)}.`;
  const kk = R / L;
  const form = rng.int(0, 2);
  if (form === 0) {
    const q2 = nq(rng, TOPIC2, `${head} What is the sum of their present ages?`, (a + b) * k, [a * k, b * k, (a + b) * k - 2 * n, (a + b) * k + 2 * n, x + y], `Let present ages be ${a}k and ${b}k.
${qq}(${a}k \u2212 ${n}) = ${p}(${b}k \u2212 ${n}) \u21D2 ${Math.abs(L)}k = ${Math.abs(R)} \u21D2 k = ${k}.
Sum = (${a} + ${b}) \xD7 ${k} = ${(a + b) * k} years.`, YEARS);
    return withShortcut3(q2, (a + b) * kk, line1, line2, `k = ${Math.abs(R)} \xF7 ${Math.abs(L)} = ${f(kk)}, so the sum = (${a} + ${b}) \xD7 ${f(kk)} = ${f((a + b) * kk)} years.`);
  }
  if (form === 1) {
    const q2 = nq(rng, TOPIC2, `${head} What is ${N1}'s present age?`, a * k, [b * k, a * k - n, a * k + n, x, (a + b) * k], `Let present ages be ${a}k and ${b}k.
${qq}(${a}k \u2212 ${n}) = ${p}(${b}k \u2212 ${n}) \u21D2 ${Math.abs(L)}k = ${Math.abs(R)} \u21D2 k = ${k}.
${N1} = ${a} \xD7 ${k} = ${a * k} years.`, YEARS);
    return withShortcut3(q2, a * kk, line1, line2, `k = ${Math.abs(R)} \xF7 ${Math.abs(L)} = ${f(kk)}, so ${N1} = ${a} \xD7 ${f(kk)} = ${f(a * kk)} years.`);
  }
  const m = rng.int(3, 12);
  const q = nq(rng, TOPIC2, `${head} What will be ${N2}'s age after ${m} years?`, b * k + m, [b * k, a * k + m, b * k - m > 0 ? b * k - m : b * k + 2 * m, y + m, b * k + n], `Let present ages be ${a}k and ${b}k.
${qq}(${a}k \u2212 ${n}) = ${p}(${b}k \u2212 ${n}) \u21D2 ${Math.abs(L)}k = ${Math.abs(R)} \u21D2 k = ${k}.
${N2} now = ${b} \xD7 ${k} = ${b * k}; after ${m} years = ${b * k + m} years.`, YEARS);
  return withShortcut3(q, b * kk + m, line1, line2, `k = ${Math.abs(R)} \xF7 ${Math.abs(L)} = ${f(kk)}; ${N2} now = ${b} \xD7 ${f(kk)} = ${f(b * kk)}, after ${m} years = ${f(b * kk + m)} years.`);
}
function relative(rng) {
  const nm = pickNames(rng, 3);
  const form = rng.int(0, 2);
  if (form === 0) {
    const p2 = rng.int(2, 9);
    const q = rng.int(2, 9);
    const A2 = rng.int(20, 45);
    need(A2 - p2 >= 3 && p2 !== q, "ages unsuitable");
    const [B2, C] = [A2 - p2, A2 + q];
    const S2 = A2 + B2 + C;
    const who = rng.int(0, 2);
    const ans = [A2, B2, C][who];
    ensure(3 * A2 - p2 + q === S2, "relative sum mismatch");
    const stem = `${nm[0]} is ${p2} years older than ${nm[1]} and ${q} years younger than ${nm[2]}. If the sum of their ages is ${S2} years, what is ${nm[who]}'s age?`;
    const qn2 = nq(rng, TOPIC2, stem, ans, [A2, B2, C, S2 / 3, ans + 2].filter((v) => v !== ans), `Let ${nm[0]} = x, so ${nm[1]} = x \u2212 ${p2} and ${nm[2]} = x + ${q}.
3x \u2212 ${p2} + ${q} = ${S2} \u21D2 3x = ${S2 + p2 - q} \u21D2 x = ${A2}.
${nm[1]} = ${B2}, ${nm[2]} = ${C}.`, YEARS);
    const x2 = (S2 + p2 - q) / 3;
    return withShortcut3(qn2, [x2, x2 - p2, x2 + q][who], `Put everything in terms of ${nm[0]} = x: ${nm[1]} = x \u2212 ${p2}, ${nm[2]} = x + ${q}.`, `Sum = 3x \u2212 ${p2} + ${q} = 3x ${q - p2 < 0 ? "\u2212" : "+"} ${Math.abs(q - p2)} = ${S2}, so 3x = ${S2 + p2 - q} and x = ${f(x2)}.`, who === 0 ? `${nm[0]}'s age = ${f(x2)} years.` : who === 1 ? `${nm[1]} = ${f(x2)} \u2212 ${p2} = ${f(x2 - p2)} years.` : `${nm[2]} = ${f(x2)} + ${q} = ${f(x2 + q)} years.`);
  }
  if (form === 1) {
    const c = rng.int(12, 40);
    const p2 = rng.int(2, 9);
    const q = rng.int(2, 9);
    need((2 * q + p2) % 3 === 0, "average not whole");
    const [B2, A2] = [c + q, c + q + p2];
    const x2 = (c + B2 + A2) / 3;
    ensure(Number.isInteger(x2) && 3 * x2 === 3 * c + 2 * q + p2, "relative average mismatch");
    const qn2 = nq(rng, TOPIC2, `The average age of ${nm[0]}, ${nm[1]} and ${nm[2]} is ${x2} years. ${nm[0]} is ${p2} years older than ${nm[1]}, and ${nm[1]} is ${q} years older than ${nm[2]}. What is ${nm[0]}'s age?`, A2, [B2, c, x2, A2 + p2, x2 + p2], `Let ${nm[2]} = y, ${nm[1]} = y + ${q}, ${nm[0]} = y + ${q + p2}.
3y + ${2 * q + p2} = ${3 * x2} \u21D2 y = ${c}.
${nm[0]} = ${c} + ${q + p2} = ${A2} years.`, YEARS);
    const y = (3 * x2 - 2 * q - p2) / 3;
    return withShortcut3(qn2, y + q + p2, `Youngest ${nm[2]} = y, ${nm[1]} = y + ${q}, ${nm[0]} = y + ${q + p2}. Total = 3 \xD7 ${x2} = ${3 * x2}.`, `3y + ${q} + ${q + p2} = ${3 * x2}, so 3y = ${3 * x2} \u2212 ${2 * q + p2} = ${3 * x2 - 2 * q - p2} and y = ${f(y)}.`, `${nm[0]}'s age = ${f(y)} + ${q + p2} = ${f(y + q + p2)} years.`);
  }
  const p = rng.int(2, 12);
  const B = rng.int(10, 45);
  const A = B + p;
  const S = A + B;
  const younger = rng.chance(0.5);
  const qn = nq(rng, TOPIC2, `The sum of the present ages of ${nm[0]} and ${nm[1]} is ${S} years. ${nm[0]} is ${p} years older than ${nm[1]}. What is ${younger ? `${nm[1]}'s` : `${nm[0]}'s`} present age?`, younger ? B : A, [younger ? A : B, S / 2, younger ? B + p : A - p * 2 > 0 ? A - p * 2 : A + p, S - p], `Let ${nm[1]} = x, ${nm[0]} = x + ${p}.
2x + ${p} = ${S} \u21D2 x = ${B}.
${nm[0]} = ${A} years.`, YEARS);
  const x = (S - p) / 2;
  return withShortcut3(qn, younger ? x : x + p, `Take out the gap: ${S} \u2212 ${p} = ${S - p}, which is twice the younger's age.`, `Younger = ${S - p} \xF7 2 = ${f(x)}; elder = ${f(x)} + ${p} = ${f(x + p)} years.`, younger ? `${nm[1]} (younger) = ${f(x)} years.` : `${nm[0]} (elder) = ${f(x + p)} years.`);
}
var AGES_NEW = [
  { name: "ra2-ag-ratiodiff", gen: (r) => ratioDiff(r) },
  { name: "ra2-ag-fatherson", gen: fatherSon },
  { name: "ra2-ag-birth", gen: (r) => birth(r) },
  { name: "ra2-ag-three", gen: three },
  { name: "ra2-ag-tworatios", gen: (r) => twoRatios(r) },
  { name: "ra2-ag-relative", gen: (r) => relative(r) }
];

// src/lib/arithmetic/groups/ratioAgesAverages.ts
var TOPIC3 = "ages-averages";
var sgn = (v) => v < 0 ? "\u2212" : "+";
function wrongReading(rng, d) {
  const n = rng.pick([5, 8, 10, 12, 15, 20, 25, 40]);
  const x = rng.int(20, 80);
  const ctx = rng.pick([
    { head: (c) => `The average of ${n} numbers is ${x}. It was later found that one number was wrongly read as ${c}.`, ask: "What is the correct average?", u: "" },
    { head: (c) => `The average marks of ${n} students were calculated as ${x}. Later it was found that the marks of one student were wrongly taken as ${c}.`, ask: "What is the correct average marks?", u: "" },
    { head: (c) => `The average weight of ${n} boys was calculated as ${x} kg. Later it was found that the weight of one boy was wrongly recorded as ${c} kg.`, ask: "What is the correct average weight (in kg)?", u: "" }
  ]);
  const two = d === "hard" && rng.chance(0.5);
  const form = two ? 1 : rng.chance(0.25) ? 2 : 0;
  const p = rng.int(10, 90);
  const q = rng.int(10, 90);
  need(p !== q, "no error");
  if (form === 2) {
    const e = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const y = x + e;
    const right = p + n * e;
    need(right >= 5 && right <= 150, "value out of range");
    ensure((n * x - p + right) / n === y, "corrected value mismatch");
    const qn2 = nq(rng, TOPIC3, `The average of ${n} numbers is ${x}. It was found that one number was wrongly copied as ${p}. After it was corrected, the average became ${y}. What is the correct value of that number?`, right, [p, p + e, p - n * e > 0 ? p - n * e : p + 2 * e, right + n, n * y - p], `Corrected average \u2212 old average = ${y} \u2212 ${x} = ${e}.
Total changes by ${n} \xD7 ${e} = ${n * e}.
Correct number = ${p} ${sgn(n * e)} ${Math.abs(n * e)} = ${right}.`);
    return withShortcut3(qn2, p + n * (y - x), `The average moved from ${x} to ${y}: a change of ${e < 0 ? "\u2212" : "+"}${Math.abs(e)} per number.`, `Total change = ${n} \xD7 ${e < 0 ? "\u2212" : "+"}${Math.abs(e)} = ${e < 0 ? "\u2212" : "+"}${Math.abs(n * e)}, so the correct number = ${p} ${sgn(n * e)} ${Math.abs(n * e)} = ${f(p + n * e)}.`);
  }
  if (form === 1) {
    const p2 = rng.int(10, 90);
    const q2 = rng.int(10, 90);
    const change = q - p + (q2 - p2);
    need(change !== 0 && q !== q2, "errors cancel");
    const ans2 = x + change / n;
    const qn2 = nq(rng, TOPIC3, `The average of ${n} numbers is ${x}. Two of the numbers, ${q} and ${q2}, were wrongly read as ${p} and ${p2}. What is the correct average?`, ans2, [x, x + (q - p) / n, x + (q2 - p2) / n, x - change / n, x + change], `Total error = (${q} \u2212 ${p}) + (${q2} \u2212 ${p2}) = ${change}.
Correct total = ${n * x} ${sgn(change)} ${Math.abs(change)} = ${n * x + change}.
Correct average = ${n * x + change}/${n} = ${f(ans2)}.`);
    return withShortcut3(qn2, x + change / n, `Error in the total = (${q} \u2212 ${p}) + (${q2} \u2212 ${p2}) = ${sgn(q - p)}${Math.abs(q - p)} ${sgn(q2 - p2)} ${Math.abs(q2 - p2)} = ${change < 0 ? "\u2212" : "+"}${Math.abs(change)}.`, `The average changes by ${change < 0 ? "\u2212" : "+"}${Math.abs(change)} \xF7 ${n} = ${change < 0 ? "\u2212" : "+"}${f(Math.abs(change) / n)}.`, `Correct average = ${x} ${sgn(change)} ${f(Math.abs(change) / n)} = ${f(x + change / n)}.`);
  }
  const ans = x + (q - p) / n;
  const qn = nq(rng, TOPIC3, `${ctx.head(`${p} instead of ${q}`)} ${ctx.ask}`, ans, [x, x - (q - p) / n, x + (q - p), x + (p - q) / 2, x + (q - p) / (n - 1)], `Error in the total = ${q} \u2212 ${p} = ${q - p}.
Correct total = ${n * x} ${sgn(q - p)} ${Math.abs(q - p)} = ${n * x + q - p}.
Correct average = ${n * x + q - p}/${n} = ${f(ans)}.`);
  return withShortcut3(qn, x + (q - p) / n, `The total was ${q > p ? "too small" : "too big"} by ${Math.abs(q - p)} (the right value ${q} against ${p} used).`, `The average changes by ${q > p ? "+" : "\u2212"}${Math.abs(q - p)} \xF7 ${n} = ${q > p ? "+" : "\u2212"}${f(Math.abs(q - p) / n)}.`, `Correct average = ${x} ${sgn(q - p)} ${f(Math.abs(q - p) / n)} = ${f(x + (q - p) / n)}.`);
}
function series(rng, d) {
  const kind = rng.int(0, d === "hard" ? 6 : 5);
  let spec;
  if (kind === 0) {
    const n = rng.int(8, 60);
    spec = { first: 1, last: n, step: 1, stem: `What is the average of the first ${n} natural numbers?`, how: `The numbers 1, 2, \u2026, ${n} are in AP.` };
  } else if (kind === 1) {
    const n = rng.int(6, 40);
    spec = { first: 2, last: 2 * n, step: 2, stem: `What is the average of the first ${n} even natural numbers?`, how: `The first ${n} even numbers run from 2 to ${2 * n} (the ${n}th is 2\xD7${n}).` };
  } else if (kind === 2) {
    const n = rng.int(6, 40);
    spec = { first: 1, last: 2 * n - 1, step: 2, stem: `What is the average of the first ${n} odd natural numbers?`, how: `The first ${n} odd numbers run from 1 to ${2 * n - 1} (the ${n}th is 2\xD7${n} \u2212 1).` };
  } else if (kind === 3) {
    const k = rng.int(3, 15);
    const n = rng.int(5, 30);
    spec = { first: k, last: k * n, step: k, stem: `What is the average of the first ${n} multiples of ${k}?`, how: `The first ${n} multiples of ${k} run from ${k} to ${k}\xD7${n} = ${k * n}.` };
  } else if (kind === 4) {
    const a = rng.int(5, 40) * 2;
    const b = a + rng.int(5, 30) * 2;
    spec = { first: a, last: b, step: 2, stem: `What is the average of all the even numbers from ${a} to ${b}?`, how: `The even numbers from ${a} to ${b} are in AP.` };
  } else if (kind === 5) {
    const k = rng.int(3, 12);
    const a = k * rng.int(1, 10);
    const b = a + k * rng.int(4, 20);
    spec = { first: a, last: b, step: k, stem: `What is the average of all the multiples of ${k} from ${a} to ${b}?`, how: `The multiples of ${k} from ${a} to ${b} are in AP.` };
  } else {
    const a = rng.int(3, 30) * 2 + 1;
    const b = a + rng.int(5, 25) * 2;
    spec = { first: a, last: b, step: 2, stem: `What is the average of all the odd numbers between ${a - 1} and ${b + 1}?`, how: `The odd numbers just inside ${a - 1} and ${b + 1} run from ${a} to ${b}.` };
  }
  const { first, last, step, stem, how } = spec;
  const count = (last - first) / step + 1;
  ensure(Number.isInteger(count), "series not whole");
  const listSum = count * (first + last) / 2;
  const ans = (first + last) / 2;
  ensure(Math.abs(listSum / count - ans) < 1e-9, "series average mismatch");
  const qn = nq(rng, TOPIC3, stem, ans, [first, last, count, (last - first) / 2, ans + step, ans - step], `${how}
Average of an AP = (first term + last term)/2 = (${first} + ${last})/2 = ${f(ans)}.`);
  return withShortcut3(qn, (first + last) / 2, how, `In an AP the average is the middle term = (first + last) \xF7 2 = (${f(first)} + ${f(last)}) \xF7 2 = ${f((first + last) / 2)}.`);
}
function target(rng) {
  const n = rng.int(4, 15);
  const m = rng.int(2, 6);
  const x = rng.int(20, 70);
  const e = rng.int(1, 7) * rng.pick([-1, 1]);
  const y = x + e;
  const r = y + n * (y - x) / m;
  need(Number.isInteger(r) && r > 4 && r < 200, "needed average not whole");
  ensure(n * x + m * r === y * (n + m), "target mismatch");
  const form = rng.int(0, 2);
  const stem = form === 0 ? `A batsman has an average of ${x} runs in ${n} innings. What average must he score in the next ${m} innings so that his overall average becomes ${y}?` : form === 1 ? `A student's average mark in ${n} tests is ${x}. What average mark must he get in the next ${m} tests to have an overall average of ${y}?` : `The average daily sale of a shop in the first ${n} days of a month is \u20B9${x} hundred. What must be the average daily sale (in \u20B9 hundred) over the next ${m} days so that the average for all ${n + m} days is \u20B9${y} hundred?`;
  const qn = nq(rng, TOPIC3, stem, r, [y, x, (y * (n + m) - n * x) / (m + 1), r + m, r - e], `Total needed = ${n + m} \xD7 ${y} = ${y * (n + m)}; total so far = ${n} \xD7 ${x} = ${n * x}.
Needed in the next ${m} = ${y * (n + m) - n * x}.
Average needed = ${y * (n + m) - n * x}/${m} = ${r}.`);
  const dev = n * (y - x);
  return withShortcut3(qn, y + dev / m, `Deviation method: the first ${n} are ${Math.abs(e)} ${e < 0 ? "above" : "below"} the target ${y} each, ${n} \xD7 ${Math.abs(e)} = ${Math.abs(dev)} ${e < 0 ? "surplus" : "short"} in all.`, `The next ${m} must ${e < 0 ? "give back" : "make up"} ${Math.abs(dev)}: ${f(Math.abs(dev) / m)} ${e < 0 ? "below" : "above"} the target each.`, `Needed average = ${y} ${sgn(dev)} ${f(Math.abs(dev) / m)} = ${f(y + dev / m)}.`);
}
function leaves2(rng) {
  const n = rng.int(5, 14);
  const x = rng.int(25, 60);
  const e = rng.int(1, 4) * rng.pick([-1, 1]);
  const y = x - e;
  const w = y + n * (x - y);
  need(w >= 8 && w <= 95 && y > 5, "leaver value out of range");
  ensure(n * x - w === (n - 1) * y, "leaver mismatch");
  const ctx = rng.pick([
    { who: "members of a family", a: "a", one: "member", metric: "age", unit: "years" },
    { who: "players of a team", a: "a", one: "player", metric: "weight", unit: "kg" },
    { who: "employees", a: "an", one: "employee", metric: "age", unit: "years" }
  ]);
  const form = rng.int(0, 2);
  const up = e < 0;
  if (form === 0) {
    const qn2 = nq(rng, TOPIC3, `The average ${ctx.metric} of ${n} ${ctx.who} is ${x} ${ctx.unit}. When ${ctx.a} ${ctx.one} whose ${ctx.metric} is ${w} ${ctx.unit} leaves, what is the average ${ctx.metric} of the remaining ${n - 1}?`, y, [x, x + (x - w), (n * x - w) / n, y + 1, y - 1], `Total = ${n} \xD7 ${x} = ${n * x}.
Remaining total = ${n * x} \u2212 ${w} = ${n * x - w}.
New average = ${n * x - w}/${n - 1} = ${y}.`, { post: ` ${ctx.unit}` });
    return withShortcut3(qn2, x - (w - x) / (n - 1), `The one who leaves is ${Math.abs(w - x)} ${w > x ? "above" : "below"} the old average ${x}.`, `That is shared over the other ${n - 1}: the average ${w > x ? "falls" : "rises"} by ${Math.abs(w - x)} \xF7 ${n - 1} = ${f(Math.abs(w - x) / (n - 1))}.`, `New average = ${x} ${w > x ? "\u2212" : "+"} ${f(Math.abs(w - x) / (n - 1))} = ${f(x - (w - x) / (n - 1))}.`);
  }
  if (form === 1) {
    const qn2 = nq(rng, TOPIC3, `The average ${ctx.metric} of ${n} ${ctx.who} is ${x} ${ctx.unit}. After one ${ctx.one} leaves, the average of the remaining ${n - 1} becomes ${y} ${ctx.unit}. What is the ${ctx.metric} of the ${ctx.one} who left?`, w, [x, y, w + n, n * e, w - (n - 1) * e, y + n], `Original total = ${n} \xD7 ${x} = ${n * x}.
Remaining total = ${n - 1} \xD7 ${y} = ${(n - 1) * y}.
Who left = ${n * x} \u2212 ${(n - 1) * y} = ${w}.`, { post: ` ${ctx.unit}` });
    return withShortcut3(qn2, y + n * (x - y), `The average ${up ? "rose" : "fell"} from ${x} to ${y}: ${Math.abs(e)} for each of the ${n} members counted at the start.`, `The one who left = new average ${up ? "\u2212" : "+"} ${n} \xD7 ${Math.abs(e)} = ${y} ${up ? "\u2212" : "+"} ${n * Math.abs(e)} = ${f(y + n * (x - y))} ${ctx.unit}.`);
  }
  const qn = nq(rng, TOPIC3, `The average ${ctx.metric} of a group of ${ctx.who} is ${x} ${ctx.unit}. When ${ctx.a} ${ctx.one} whose ${ctx.metric} is ${w} ${ctx.unit} leaves, the average of the rest becomes ${y} ${ctx.unit}. How many ${ctx.who} were there originally?`, n, [n - 1, n + 1, w - y, Math.abs(w - x), n + 2], `Original total = ${x}n; remaining total = ${y}(n \u2212 1).
${x}n \u2212 ${w} = ${y}n \u2212 ${y} \u21D2 ${Math.abs(x - y)}n = ${Math.abs(w - y)} \u21D2 n = ${n}.`);
  return withShortcut3(qn, (w - y) / (x - y), `The one who leaves sits ${Math.abs(w - y)} ${w > y ? "above" : "below"} the new average ${y}.`, `The rest average exactly ${y}, so the whole group's gap from ${y} (${Math.abs(x - y)} each, for n members) is the leaver's: ${Math.abs(x - y)} \xD7 n = ${Math.abs(w - y)}.`, `n = ${Math.abs(w - y)} \xF7 ${Math.abs(x - y)} = ${f((w - y) / (x - y))}.`);
}
function split(rng) {
  const k = rng.int(4, 7);
  const n = 2 * k - 1;
  const a = rng.int(20, 60);
  const b = rng.int(20, 60);
  const m = rng.int(15, 70);
  const total2 = k * a + k * b - m;
  need(total2 % n === 0, "overall average not whole");
  const x = total2 / n;
  const left = composition(rng, k * a - m, k - 1);
  const right = composition(rng, k * b - m, k - 1);
  const nums = [...left, m, ...right];
  ensure(sum(nums) === n * x && sum(nums.slice(0, k)) === k * a && sum(nums.slice(k - 1)) === k * b, "split numbers do not give the averages");
  const ord = ["", "", "", "", "4th", "5th", "6th", "7th"][k];
  const qn = nq(rng, TOPIC3, `The average of ${n} numbers is ${x}. The average of the first ${k} numbers is ${a} and the average of the last ${k} numbers is ${b}. What is the ${ord} number?`, m, [a, b, (a + b) / 2, x, m + k, k * a + k * b - n * x + 1].filter((v) => v !== m), `Sum of all ${n} = ${n} \xD7 ${x} = ${n * x}; first ${k} = ${k} \xD7 ${a} = ${k * a}; last ${k} = ${k} \xD7 ${b} = ${k * b}.
The ${ord} number is in both groups: ${k * a} + ${k * b} \u2212 ${n * x} = ${m}.`);
  return withShortcut3(qn, k * a + k * b - n * x, `Sums: first ${k} = ${k}\xD7${a} = ${k * a}; last ${k} = ${k}\xD7${b} = ${k * b}; all ${n} = ${n}\xD7${x} = ${n * x}.`, `The ${ord} number is counted in both groups (${k} + ${k} = ${2 * k} places for ${n} numbers), so it is the extra: ${k * a} + ${k * b} \u2212 ${n * x} = ${f(k * a + k * b - n * x)}.`);
}
var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function days(rng) {
  const s = rng.int(0, 3);
  const [d1, d4] = [DAYS[s], DAYS[s + 3]];
  const [mid1, mid2] = [DAYS[s + 1], DAYS[s + 2]];
  const ctx = rng.pick([
    { what: "temperature (in \xB0C)", short: "temperature" },
    { what: "sales (in \u20B9 thousand)", short: "sales" },
    { what: "rainfall (in mm)", short: "rainfall" }
  ]);
  const x = rng.int(18, 60);
  const e = rng.int(1, 5) * rng.pick([-1, 1]);
  const y = x + e;
  const first = rng.int(15, 60);
  const last = first + 3 * e;
  need(last > 5, "value too small");
  ensure(first + 3 * x - 3 * y === first - 3 * e && 3 * x - first === 3 * y - last, "days mismatch");
  const find4 = rng.chance(0.5);
  const stem = `The average ${ctx.what} on ${d1}, ${mid1} and ${mid2} was ${x}. The average on ${mid1}, ${mid2} and ${d4} was ${y}. If the ${ctx.short} on ${find4 ? d1 : d4} was ${find4 ? first : last}, what was it on ${find4 ? d4 : d1}?`;
  const gap = `${d4} \u2212 ${d1} = 3 \xD7 (${y} \u2212 ${x}) = ${3 * e < 0 ? "\u2212" : ""}${Math.abs(3 * e)}`;
  const lines = [`The two sums share ${mid1} and ${mid2}: (${mid1} + ${mid2} + ${d4}) \u2212 (${d1} + ${mid1} + ${mid2}) = 3\xD7${y} \u2212 3\xD7${x}, so ${gap}.`];
  if (find4) {
    const qn2 = nq(rng, TOPIC3, stem, last, [first, x, y, last + e, first - 3 * e > 0 ? first - 3 * e : last + 4], `${d1} + ${mid1} + ${mid2} = ${3 * x}; ${mid1} + ${mid2} + ${d4} = ${3 * y}.
${d4} \u2212 ${d1} = ${3 * y} \u2212 ${3 * x} = ${3 * e}.
${d4} = ${first} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${last}.`);
    return withShortcut3(qn2, first + 3 * (y - x), ...lines, `${d4} = ${d1} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${first} ${sgn(3 * e)} ${Math.abs(3 * e)} = ${f(first + 3 * (y - x))}.`);
  }
  const qn = nq(rng, TOPIC3, stem, first, [last, x, y, first + e, last + 3 * e], `${d1} + ${mid1} + ${mid2} = ${3 * x}; ${mid1} + ${mid2} + ${d4} = ${3 * y}.
${d4} \u2212 ${d1} = ${3 * y} \u2212 ${3 * x} = ${3 * e}.
${d1} = ${last} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${first}.`);
  return withShortcut3(qn, last - 3 * (y - x), ...lines, `${d1} = ${d4} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${last} ${sgn(-3 * e)} ${Math.abs(3 * e)} = ${f(last - 3 * (y - x))}.`);
}
var AVERAGES_NEW = [
  { name: "ra2-av-wrong", gen: wrongReading },
  { name: "ra2-av-series", gen: series },
  { name: "ra2-av-target", gen: (r) => target(r) },
  { name: "ra2-av-leave", gen: (r) => leaves2(r) },
  { name: "ra2-av-split", gen: (r) => split(r) },
  { name: "ra2-av-days", gen: (r) => days(r) }
];

// src/lib/arithmetic/groups/ratioAgesPartnership.ts
var TOPIC4 = "ratio-partnership";
var list = (xs) => xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
var when = (m) => m === 12 ? "for the whole year" : `for ${m} months`;
function finish(rng, s) {
  const n = s.nm.length;
  const g = s.prods.reduce(gcd, 0);
  const parts = s.prods.map((x) => x / g);
  const tot = sum(parts);
  need(tot <= 40 && new Set(parts).size > 1, "profit ratio unsuitable");
  const k = rng.int(2, 40) * 50;
  const T2 = tot * k;
  const i = rng.int(0, n - 1);
  const j = (i + 1 + (n === 3 ? rng.int(0, 1) : 0)) % n;
  const form = rng.pick(s.forms ?? ["share", "total", "ratio", "diff"]);
  need(form !== "diff" || parts[i] !== parts[j], "equal shares");
  const first = s.ratioLine(parts, g);
  const rawShare = T2 * s.prods[i] / sum(s.prods);
  ensure(Math.abs(rawShare - parts[i] * k) < 1e-6, "partnership share mismatch");
  if (form === "ratio") {
    const correct = ratioStr(...s.prods);
    const rev = [...parts].reverse();
    const rot = [...parts.slice(1), parts[0]];
    const wrong = [ratioStr(...rev), ratioStr(...rot), ratioStr(parts[0] + 1, ...parts.slice(1)), ratioStr(...parts.slice(0, -1), parts[n - 1] + 1), ratioStr(parts[0] + 2, ...parts.slice(1)), ...(s.alt ?? []).map((a) => ratioStr(...a))];
    const q2 = strQ(rng, { topic: TOPIC4, stem: `${s.head} In what ratio will the profit be divided among ${list(s.nm)}?`, correct, wrong, why: `${first}
Profit ratio = ${correct}.`, none: 0 });
    return withShortcut3(q2, correct, first, `So the profit is divided ${ratio(...parts)}.`);
  }
  const mistakes = [T2 / n, parts[j] * k, parts[i] * k + k, Math.max(1, parts[i] * k - k), T2 * parts[i] / (tot + 1)];
  if (form === "share") {
    const ans = parts[i] * k;
    const q2 = nq(rng, TOPIC4, `${s.head} If the total profit is ${inr(T2)}, what is ${s.nm[i]}'s share?`, ans, mistakes, `${first}
Total parts = ${tot}; 1 part = ${T2}/${tot} = ${k}.
${s.nm[i]}'s share = ${parts[i]} \xD7 ${k} = ${inr(ans)}.`, { pre: "\u20B9" });
    return withShortcut3(q2, T2 / tot * parts[i], first, `Total parts = ${parts.join(" + ")} = ${tot}, so 1 part = ${inr(f(T2))} \xF7 ${tot} = ${inr(f(T2 / tot))}.`, `${s.nm[i]}'s share = ${parts[i]} part${parts[i] > 1 ? "s" : ""} = ${parts[i]} \xD7 ${f(T2 / tot)} = ${inr(f(T2 / tot * parts[i]))}.`);
  }
  if (form === "total") {
    const S = parts[i] * k;
    const q2 = nq(rng, TOPIC4, `${s.head} If ${s.nm[i]}'s share in the profit is ${inr(S)}, what is the total profit?`, T2, [S * n, S * tot / (parts[i] + 1), T2 + k, T2 - k, S * parts[i]], `${first}
${s.nm[i]}'s ${parts[i]} parts = ${S}, so 1 part = ${k}.
Total profit = ${tot} \xD7 ${k} = ${inr(T2)}.`, { pre: "\u20B9" });
    return withShortcut3(q2, S / parts[i] * tot, first, parts[i] === 1 ? `${s.nm[i]}'s 1 part = ${inr(f(S))}.` : `${s.nm[i]}'s ${parts[i]} parts = ${inr(f(S))}, so 1 part = ${inr(f(S))} \xF7 ${parts[i]} = ${inr(f(S / parts[i]))}.`, `Total profit = ${parts.join(" + ")} = ${tot} parts = ${tot} \xD7 ${f(S / parts[i])} = ${inr(f(S / parts[i] * tot))}.`);
  }
  const d = Math.abs(parts[i] - parts[j]);
  const q = nq(rng, TOPIC4, `${s.head} If the total profit is ${inr(T2)}, what is the difference between the shares of ${s.nm[i]} and ${s.nm[j]}?`, d * k, [parts[i] * k, parts[j] * k, (parts[i] + parts[j]) * k, d * k + k, T2 / n], `${first}
1 part = ${T2}/${tot} = ${k}.
Difference = |${parts[i]} \u2212 ${parts[j]}| \xD7 ${k} = ${inr(d * k)}.`, { pre: "\u20B9" });
  return withShortcut3(q, d * (T2 / tot), first, `Total parts = ${tot}, so 1 part = ${inr(f(T2))} \xF7 ${tot} = ${inr(f(T2 / tot))}.`, `Difference = |${parts[i]} \u2212 ${parts[j]}| = ${d} part${d > 1 ? "s" : ""} = ${d} \xD7 ${f(T2 / tot)} = ${inr(f(d * (T2 / tot)))}.`);
}
var capital = (rng) => rstep(rng, 2e3, 2e4, 500);
function simple(rng, d) {
  const n = d === "hard" ? 3 : rng.int(2, 3);
  const nm = pickNames(rng, n);
  const inv = Array.from({ length: n }, () => capital(rng));
  need(new Set(inv).size > 1, "same capitals");
  return finish(rng, {
    nm,
    prods: inv,
    head: `${list(nm)} invested ${list(inv.map((x) => inr(x)))} respectively in a business for one year.`,
    ratioLine: (parts, g) => `Same time for all, so profit ratio = investment ratio = ${inv.map((x) => f(x)).join(" : ")} = ${parts.join(" : ")} (\xF7 ${f(g)}).`,
    alt: [inv.map((x) => x / 500)]
  });
}
function timed(rng) {
  const nm = pickNames(rng, 2);
  const inv = [capital(rng), capital(rng)];
  const mo = [rng.int(3, 12), rng.int(3, 12)];
  need(mo[0] !== mo[1], "same time");
  return finish(rng, {
    nm,
    prods: [inv[0] * mo[0], inv[1] * mo[1]],
    head: `${nm[0]} invested ${inr(inv[0])} ${when(mo[0])} and ${nm[1]} invested ${inr(inv[1])} ${when(mo[1])} in a business.`,
    ratioLine: (parts) => `Profit \u221D capital \xD7 time: ${f(inv[0])}\xD7${mo[0]} : ${f(inv[1])}\xD7${mo[1]} = ${f(inv[0] * mo[0])} : ${f(inv[1] * mo[1])} = ${parts.join(" : ")}.`,
    alt: [[inv[0], inv[1]], [mo[0], mo[1]]]
  });
}
function joins(rng) {
  const nm = pickNames(rng, 2);
  const x = capital(rng);
  const y = capital(rng);
  const k = rng.int(2, 8);
  const stay = 12 - k;
  if (rng.chance(0.3)) {
    const g = gcd(x * 12, y * stay);
    const p = x * 12 / g;
    const q = y * stay / g;
    need(p !== q && p <= 40 && q <= 40, "ratio unsuitable");
    ensure(x * 12 / (y * stay) === p / q, "joining ratio mismatch");
    const joinMonth = 12 - x * 12 * q / (y * p);
    ensure(joinMonth === k, "joining month mismatch");
    const qn = nq(rng, TOPIC4, `${nm[0]} started a business with ${inr(x)}. Some months later ${nm[1]} joined him with ${inr(y)}. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. After how many months did ${nm[1]} join?`, k, [stay, 12 - k + 1, k + 2, Math.max(1, k - 2), p], `${nm[0]}'s money stayed 12 months; let ${nm[1]}'s stay t months.
${x} \xD7 12 : ${y} \xD7 t = ${p} : ${q} \u21D2 t = ${x} \xD7 12 \xD7 ${q}/(${y} \xD7 ${p}) = ${stay}.
${nm[1]} joined after 12 \u2212 ${stay} = ${k} months.`, { post: " months" });
    return withShortcut3(qn, 12 - x * 12 * q / (y * p), `${nm[0]} : ${nm[1]} = ${f(x)}\xD712 : ${f(y)}\xD7t = ${p} : ${q}, where t = months ${nm[1]} stayed.`, `t = ${f(x)} \xD7 12 \xD7 ${q} \xF7 (${f(y)} \xD7 ${p}) = ${f(x * 12 * q / (y * p))} months.`, `${nm[1]} joined after 12 \u2212 ${f(x * 12 * q / (y * p))} = ${f(12 - x * 12 * q / (y * p))} months.`);
  }
  return finish(rng, {
    nm,
    prods: [x * 12, y * stay],
    head: `${nm[0]} started a business with ${inr(x)}. After ${k} months, ${nm[1]} joined him with ${inr(y)}.`,
    ratioLine: (parts) => `${nm[0]}'s money works 12 months, ${nm[1]}'s only 12 \u2212 ${k} = ${stay}: ${f(x)}\xD712 : ${f(y)}\xD7${stay} = ${f(x * 12)} : ${f(y * stay)} = ${parts.join(" : ")}.`,
    alt: [[x, y]]
  });
}
function leaves3(rng) {
  const nm = pickNames(rng, 2);
  const x = capital(rng);
  const y = capital(rng);
  const m = rng.int(2, 10);
  if (rng.chance(0.5)) {
    return finish(rng, {
      nm,
      prods: [x * m, y * 12],
      head: `${nm[0]} and ${nm[1]} started a business with ${inr(x)} and ${inr(y)}. After ${m} months ${nm[0]} left, taking his capital with him, and ${nm[1]} ran the business to the end of the year.`,
      ratioLine: (parts) => `${nm[0]}'s money works ${m} months, ${nm[1]}'s all 12: ${f(x)}\xD7${m} : ${f(y)}\xD712 = ${f(x * m)} : ${f(y * 12)} = ${parts.join(" : ")}.`,
      alt: [[x, y], [x * 12, y * m]]
    });
  }
  const w = rstep(rng, 500, x - 500, 500);
  return finish(rng, {
    nm,
    prods: [x * m + (x - w) * (12 - m), y * 12],
    head: `${nm[0]} and ${nm[1]} started a business with ${inr(x)} and ${inr(y)}. After ${m} months ${nm[0]} withdrew ${inr(w)} from his capital.`,
    ratioLine: (parts) => `${nm[0]}: ${f(x)}\xD7${m} + ${f(x - w)}\xD7${12 - m} = ${f(x * m + (x - w) * (12 - m))}; ${nm[1]}: ${f(y)}\xD712 = ${f(y * 12)}. Ratio = ${parts.join(" : ")}.`,
    alt: [[x, y], [x * m, y * 12]]
  });
}
function increases(rng) {
  const nm = pickNames(rng, 2);
  const inv = [capital(rng), capital(rng)];
  const m = rng.int(3, 9);
  const w = rstep(rng, 1e3, 1e4, 500);
  const who = rng.int(0, 1);
  const prods = [inv[0] * 12, inv[1] * 12];
  prods[who] = inv[who] * m + (inv[who] + w) * (12 - m);
  return finish(rng, {
    nm,
    prods,
    head: `${nm[0]} and ${nm[1]} started a business with ${inr(inv[0])} and ${inr(inv[1])}. After ${m} months ${nm[who]} added ${inr(w)} more to his capital.`,
    ratioLine: (parts) => `${nm[who]}: ${f(inv[who])}\xD7${m} + ${f(inv[who] + w)}\xD7${12 - m} = ${f(prods[who])}; ${nm[1 - who]}: ${f(inv[1 - who])}\xD712 = ${f(prods[1 - who])}. Ratio = ${parts.join(" : ")}.`,
    alt: [[inv[0], inv[1]]]
  });
}
function sleeping(rng) {
  const [A, B] = pickNames(rng, 2);
  const x = capital(rng);
  const y = capital(rng);
  need(x !== y, "same capitals");
  const g = gcd(x, y);
  const px = x / g;
  const py = y / g;
  const c = rng.pick([10, 15, 20, 25, 30]);
  need(px + py <= 20, "ratio too big");
  const T2 = rstep(rng, 2e3, 8e4, 500);
  const fee = T2 * c / 100;
  const rest = T2 - fee;
  need(Number.isInteger(fee) && rest % (px + py) === 0, "balance not divisible");
  const k = rest / (px + py);
  const aTotal = fee + px * k;
  const bShare = py * k;
  ensure(Math.abs(aTotal - (fee + rest * x / (x + y))) < 1e-6 && aTotal + bShare === T2, "sleeping partner mismatch");
  const head = `${A}, a working partner, and ${B}, a sleeping partner, invested ${inr(x)} and ${inr(y)} respectively in a business. ${A} receives ${c}% of the profit for managing it and the rest is divided in the ratio of their investments.`;
  const l1 = `Fee = ${c}% of ${inr(f(T2))} = ${inr(f(fee))}; balance = ${inr(f(T2))} \u2212 ${inr(f(fee))} = ${inr(f(rest))}, shared ${f(x)} : ${f(y)} = ${px} : ${py}.`;
  const form = rng.int(0, 2);
  if (form === 0) {
    const q2 = nq(rng, TOPIC4, `${head} If the total profit is ${inr(T2)}, how much does ${A} receive in all?`, aTotal, [fee + rest * py / (px + py), T2 * px / (px + py), fee, aTotal - k, bShare], `Management fee = ${c}% of ${T2} = ${fee}.
Balance = ${rest}, divided ${px} : ${py}, so 1 part = ${k}.
${A} gets ${fee} + ${px} \xD7 ${k} = ${inr(aTotal)}.`, { pre: "\u20B9" });
    return withShortcut3(q2, fee + px * (rest / (px + py)), l1, `1 part = ${inr(f(rest))} \xF7 ${px + py} = ${inr(f(k))}.`, `${A} gets the fee plus ${px} part${px > 1 ? "s" : ""} = ${inr(f(fee))} + ${px} \xD7 ${f(k)} = ${inr(f(fee + px * (rest / (px + py))))}.`);
  }
  if (form === 1) {
    const q2 = nq(rng, TOPIC4, `${head} If the total profit is ${inr(T2)}, how much does ${B} receive?`, bShare, [aTotal, px * k, T2 * py / (px + py), bShare + fee, k], `Management fee = ${c}% of ${T2} = ${fee}; balance = ${rest}.
1 part = ${rest}/${px + py} = ${k}.
${B} gets ${py} \xD7 ${k} = ${inr(bShare)} (no fee).`, { pre: "\u20B9" });
    return withShortcut3(q2, py * (rest / (px + py)), l1, `${B} is only a sleeping partner, so he gets just his ${py} parts of the balance: 1 part = ${inr(f(rest))} \xF7 ${px + py} = ${inr(f(k))}.`, `${B}'s share = ${py} \xD7 ${f(k)} = ${inr(f(py * (rest / (px + py))))}.`);
  }
  const q = nq(rng, TOPIC4, `${head} If ${B}'s share of the profit is ${inr(bShare)}, what is the total profit?`, T2, [bShare * (px + py) / py, bShare * (px + py) / py + fee, T2 - fee, bShare * 2, T2 + k], `${B} gets ${py} of the ${px + py} parts of the balance, so the balance = ${bShare} \xD7 ${px + py}/${py} = ${rest}.
The balance is ${100 - c}% of the profit, so the profit = ${rest} \xD7 100/${100 - c} = ${inr(T2)}.`, { pre: "\u20B9" });
  const bal = bShare * (px + py) / py;
  return withShortcut3(q, bal * 100 / (100 - c), `${B} (sleeping) gets ${py}/${px + py} of the balance, ratio ${f(x)} : ${f(y)} = ${px} : ${py}. Balance = ${inr(f(bShare))} \xD7 ${px + py}/${py} = ${inr(f(bal))}.`, `The balance is 100 \u2212 ${c} = ${100 - c}% of the profit (${A}'s fee is ${c}%).`, `Profit = ${inr(f(bal))} \xD7 100/${100 - c} = ${inr(f(bal * 100 / (100 - c)))}.`);
}
function findInvest(rng) {
  const [A, B] = pickNames(rng, 2);
  const x = capital(rng);
  const y = capital(rng);
  const m = rng.int(3, 11);
  const g = gcd(x * 12, y * m);
  const p = x * 12 / g;
  const q = y * m / g;
  need(p !== q && p <= 40 && q <= 40, "ratio unsuitable");
  if (rng.chance(0.5)) {
    const yy = x * 12 * q / (m * p);
    ensure(yy === y, "missing capital mismatch");
    const qn2 = nq(rng, TOPIC4, `${A} invested ${inr(x)} for the whole year and ${B} invested some money for ${m} months. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. How much did ${B} invest?`, y, [x * q / p, x * 12 * p / (m * q), y + 500, x, Math.max(500, y - 500)], `${x} \xD7 12 : y \xD7 ${m} = ${p} : ${q}.
y = ${x} \xD7 12 \xD7 ${q}/(${m} \xD7 ${p}) = ${inr(y)}.`, { pre: "\u20B9" });
    return withShortcut3(qn2, x * 12 * q / (m * p), `Profit ratio = capital \xD7 time: ${f(x)}\xD712 : y\xD7${m} = ${p} : ${q}.`, `y = ${f(x)} \xD7 12 \xD7 ${q} \xF7 (${m} \xD7 ${p}) = ${f(x * 12 * q)} \xF7 ${f(m * p)}.`, `${B}'s capital = ${inr(f(x * 12 * q / (m * p)))}.`);
  }
  const t = x * 12 * q / (y * p);
  ensure(t === m, "missing time mismatch");
  const qn = nq(rng, TOPIC4, `${A} invested ${inr(x)} for the whole year and ${B} invested ${inr(y)} for some months. At the end of the year the profit was divided between them in the ratio ${p} : ${q}. For how many months was ${B}'s money invested?`, m, [12 - m, m + 1, Math.max(1, m - 1), 12 * p / q, 12], `${x} \xD7 12 : ${y} \xD7 t = ${p} : ${q}.
t = ${x} \xD7 12 \xD7 ${q}/(${y} \xD7 ${p}) = ${m}.`, { post: " months" });
  return withShortcut3(qn, x * 12 * q / (y * p), `Profit ratio = capital \xD7 time: ${f(x)}\xD712 : ${f(y)}\xD7t = ${p} : ${q}.`, `t = ${f(x)} \xD7 12 \xD7 ${q} \xF7 (${f(y)} \xD7 ${p}) = ${f(x * 12 * q)} \xF7 ${f(y * p)}.`, `${B}'s money was invested for ${f(x * 12 * q / (y * p))} months.`);
}
function ratios(rng, d) {
  const n = d === "hard" ? 3 : rng.int(2, 3);
  const nm = pickNames(rng, n);
  const cap = Array.from({ length: n }, () => rng.int(1, 9));
  const tim = Array.from({ length: n }, () => rng.int(1, 9));
  need(new Set(cap).size > 1 && new Set(tim).size > 1 && cap.reduce(gcd, 0) === 1 && tim.reduce(gcd, 0) === 1, "ratios unsuitable");
  const prods = cap.map((c, i) => c * tim[i]);
  return finish(rng, {
    nm,
    prods,
    forms: ["share", "total", "ratio", "diff"],
    head: `${list(nm)} invested money in the ratio ${cap.join(" : ")} and kept it in the business for periods in the ratio ${tim.join(" : ")}.`,
    ratioLine: (parts) => `Profit \u221D capital \xD7 time: ${cap.map((c, i) => `${c}\xD7${tim[i]}`).join(" : ")} = ${prods.join(" : ")}${prods.every((v, i) => v === parts[i]) ? "" : ` = ${parts.join(" : ")}`}.`,
    alt: [cap, tim]
  });
}
function threeJoin(rng) {
  const nm = pickNames(rng, 3);
  const inv = [capital(rng), capital(rng), capital(rng)];
  const m1 = rng.int(2, 6);
  const m2 = rng.int(m1 + 1, 9);
  const mo = [12, 12 - m1, 12 - m2];
  return finish(rng, {
    nm,
    prods: inv.map((v, i) => v * mo[i]),
    head: `${nm[0]} started a business with ${inr(inv[0])}. After ${m1} months ${nm[1]} joined with ${inr(inv[1])}, and after ${m2} months from the start ${nm[2]} joined with ${inr(inv[2])}.`,
    ratioLine: (parts) => `Months in business: 12, ${12 - m1}, ${12 - m2}. Profit \u221D ${inv.map((v, i) => `${f(v)}\xD7${mo[i]}`).join(" : ")} = ${inv.map((v, i) => f(v * mo[i])).join(" : ")} = ${parts.join(" : ")}.`,
    alt: [inv, inv.map((v, i) => v * (i === 0 ? 12 : i === 1 ? m1 : m2))]
  });
}
var PARTNERSHIP_NEW = [
  { name: "ra2-pt-simple", gen: simple },
  { name: "ra2-pt-time", gen: (r) => timed(r) },
  { name: "ra2-pt-join", gen: (r) => joins(r) },
  { name: "ra2-pt-leave", gen: (r) => leaves3(r) },
  { name: "ra2-pt-increase", gen: (r) => increases(r) },
  { name: "ra2-pt-sleeping", gen: (r) => sleeping(r) },
  { name: "ra2-pt-findinvest", gen: (r) => findInvest(r) },
  { name: "ra2-pt-ratios", gen: ratios },
  { name: "ra2-pt-threejoin", gen: (r) => threeJoin(r) }
];

// src/lib/arithmetic/groups/ratioAgesRatio.ts
var TOPIC5 = "ratio-partnership";
function fractions(rng) {
  const x = rng.int(2, 11);
  const y = rng.int(2, 11);
  need(x !== y && gcd(x, y) === 1, "ratio not coprime");
  const p = rng.int(1, 5);
  const q = rng.int(p + 1, 9);
  need(gcd(p, q) === 1, "fraction not reduced");
  const g = gcd(p * x, q * y);
  const r = p * x / g;
  const s = q * y / g;
  need(r < s && r <= 9 && s <= 15 && !(r === p && s === q), "second fraction unsuitable");
  ensure(feq(fmul(F(p, q), F(x)), fmul(F(r, s), F(y))), "fractions of A and B differ");
  const [A, B] = pickNames(rng, 2);
  const correct = ratioStr(x, y);
  const head = `If ${p}/${q} of ${A}'s money is equal to ${r}/${s} of ${B}'s money`;
  const step1 = `${p}/${q} of ${A} = ${r}/${s} of ${B}, so ${A} : ${B} = ${r}/${s} \xF7 ${p}/${q} = ${r}\xD7${q} : ${s}\xD7${p} = ${r * q} : ${s * p}.`;
  const value = ratio(r * q, s * p);
  ensure(value === ratio(x, y), "fractions shortcut ratio differs");
  if (rng.chance(0.5)) {
    const wrong = [ratioStr(y, x), ratioStr(p * s, q * r), ratioStr(p, r), ratioStr(q, s), ratioStr(p * q, r * s), ratioStr(x + 1, y), ratioStr(x, y + 1)];
    const qn2 = strQ(rng, { topic: TOPIC5, stem: `${head}, what is the ratio of ${A}'s money to ${B}'s money?`, correct, wrong, why: `${p}/${q} of A = ${r}/${s} of B.
A : B = (${r}/${s}) \xF7 (${p}/${q}) = ${r * q} : ${s * p} = ${correct}.`, none: 0 });
    return withShortcut3(qn2, correct, `Equal values: the person with the smaller fraction has more, so the fractions flip over.`, step1, `Cancel the common factor: ${r * q} : ${s * p} = ${value}.`);
  }
  const k = rng.int(2, 60) * 5;
  const T2 = (x + y) * k;
  const qn = nq(rng, TOPIC5, `${head}, and together they have ${inr(T2)}, how much money does ${A} have?`, x * k, [y * k, T2 / 2, x * k + k, T2 * r / (r + s)], `A : B = ${r * q} : ${s * p} = ${x} : ${y}.
1 part = ${T2}/${x + y} = ${k}.
${A} has ${x} \xD7 ${k} = ${inr(x * k)}.`, { pre: "\u20B9" });
  return withShortcut3(qn, x * k, step1, `${r * q} : ${s * p} = ${value}: ${x + y} parts in all, 1 part = ${inr(f(T2))} \xF7 ${x + y} = ${inr(f(k))}.`, `${A} = ${x} \xD7 ${f(k)} = ${inr(f(x * k))}.`);
}
var term = (c, v, first) => `${first ? "" : c < 0 ? " \u2212 " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}`;
function expression(rng, d) {
  const a = rng.int(1, 9);
  const b = rng.int(1, 9);
  need(a !== b && gcd(a, b) === 1, "ratio not coprime");
  const hard = d === "hard" && rng.chance(0.5);
  const [x, y, z, w] = [rng.int(1, 5), (hard && rng.chance(0.6) ? -1 : 1) * rng.int(1, 5), rng.int(1, 5), (hard && rng.chance(0.6) ? -1 : 1) * rng.int(1, 5)];
  const P4 = x * a + y * b;
  const Q = z * a + w * b;
  need(P4 > 0 && Q > 0 && P4 !== Q, "expression ratio unsuitable");
  const correct = ratioStr(P4, Q);
  ensure(P4 * (z * 7 * a + w * 7 * b) === Q * (x * 7 * a + y * 7 * b), "expression ratio changes with scale");
  const wrong = [ratioStr(Q, P4), ratioStr(x + y, z + w), ratioStr(x * a + y, z * a + w), ratioStr(x * b + y * a, z * b + w * a), ratioStr(P4 + 1, Q), ratioStr(P4, Q + 1), ratioStr(Math.abs(x - y), Math.abs(z - w) || 1)];
  const e1 = `(${term(x, "A", true)}${term(y, "B", false)})`;
  const e2 = `(${term(z, "A", true)}${term(w, "B", false)})`;
  const q = strQ(rng, { topic: TOPIC5, stem: `If A : B = ${a} : ${b}, what is the ratio ${e1} : ${e2}?`, correct, wrong, why: `Take A = ${a}k and B = ${b}k.
${e1} = ${P4}k and ${e2} = ${Q}k.
Ratio = ${P4} : ${Q} = ${correct}.`, none: 0 });
  return withShortcut3(q, correct, `A : B = ${a} : ${b}, so just put A = ${a} and B = ${b} (the common multiplier cancels).`, `${e1} = ${x}\xD7${a} ${y < 0 ? "\u2212" : "+"} ${Math.abs(y)}\xD7${b} = ${P4}; ${e2} = ${z}\xD7${a} ${w < 0 ? "\u2212" : "+"} ${Math.abs(w)}\xD7${b} = ${Q}.`, `Ratio = ${P4} : ${Q} = ${ratio(P4, Q)}.`);
}
function percent(rng, d) {
  const [A, B, C] = pickNames(rng, 3);
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form <= 1) {
    const more = form === 0;
    const p = rng.pick(more ? [10, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150] : [10, 20, 25, 30, 40, 50, 60, 70, 75, 80]);
    const top = more ? 100 + p : 100 - p;
    const correct2 = ratioStr(top, 100);
    const wrong2 = [ratioStr(100, top), ratioStr(p, 100), ratioStr(100 + p, 100 - p), ratioStr(100 - p, 100 + p), ratioStr(top + 5, 100), ratioStr(top, 100 + 5), ratioStr(100, p)];
    const item = rng.pick(["salary", "income", "marks", "weight"]);
    const q2 = strQ(rng, { topic: TOPIC5, stem: `${A}'s ${item} is ${p}% ${more ? "more" : "less"} than ${B}'s ${item}. What is the ratio of ${A}'s ${item} to ${B}'s ${item}?`, correct: correct2, wrong: wrong2, why: `Take ${B}'s ${item} = 100.
${A}'s ${item} = 100 ${more ? "+" : "\u2212"} ${p} = ${top}.
Ratio = ${top} : 100 = ${correct2}.`, none: 0 });
    return withShortcut3(q2, correct2, `Take ${B} as 100; ${p}% ${more ? "more" : "less"} means ${A} = 100 ${more ? "+" : "\u2212"} ${p} = ${top}.`, `${A} : ${B} = ${top} : 100 = ${ratio(top, 100)}.`);
  }
  if (form === 2) {
    const pool2 = [5, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 45, 50, 60, 75];
    const [u2, v2] = rng.sample(pool2, 2);
    const correct2 = ratioStr(v2, u2);
    const wrong2 = [ratioStr(u2, v2), ratioStr(u2 + v2, v2), ratioStr(100 - u2, 100 - v2), ratioStr(u2, 100), ratioStr(v2 * 2, u2), ratioStr(v2, u2 + 5), ratioStr(100 + u2, 100 + v2)];
    const q2 = strQ(rng, { topic: TOPIC5, stem: `${u2}% of ${A}'s money is equal to ${v2}% of ${B}'s money. What is the ratio of ${A}'s money to ${B}'s money?`, correct: correct2, wrong: wrong2, why: `${u2}% of A = ${v2}% of B \u21D2 ${u2}A = ${v2}B.
A : B = ${v2} : ${u2} = ${correct2}.`, none: 0 });
    return withShortcut3(q2, correct2, `Equal amounts: ${u2}% of ${A} = ${v2}% of ${B}, so the percentages swap sides.`, `${A} : ${B} = ${v2} : ${u2} = ${ratio(v2, u2)}.`);
  }
  const pool = [10, 12, 15, 20, 25, 30, 40, 50, 60];
  const [u, v, w] = rng.sample(pool, 3);
  const L = lcmAll2([u, v, w]);
  const nums = [L / u, L / v, L / w];
  need(Math.max(...nums) <= 60, "ratio too large");
  const correct = ratioStr(...nums);
  ensure(nums[0] * u === nums[1] * v && nums[1] * v === nums[2] * w, "three equal percentages mismatch");
  const wrong = [ratioStr(u, v, w), ratioStr(nums[2], nums[1], nums[0]), ratioStr(nums[1], nums[0], nums[2]), ratioStr(nums[0], nums[2], nums[1]), ratioStr(u * v, v * w, w * u), ratioStr(nums[0] + 1, nums[1], nums[2])];
  const q = strQ(rng, { topic: TOPIC5, stem: `${u}% of ${A}'s money = ${v}% of ${B}'s money = ${w}% of ${C}'s money. What is the ratio ${A} : ${B} : ${C}?`, correct, wrong, why: `${u}A = ${v}B = ${w}C = common value L.
A : B : C = 1/${u} : 1/${v} : 1/${w}. Multiply by the LCM ${L}: ${nums.join(" : ")}.`, none: 0 });
  return withShortcut3(q, correct, `Equal values: ${A}\xD7${u} = ${B}\xD7${v} = ${C}\xD7${w}, so A : B : C = 1/${u} : 1/${v} : 1/${w}.`, `Multiply through by the LCM of ${u}, ${v}, ${w} = ${L}: ${L}/${u} : ${L}/${v} : ${L}/${w} = ${nums.join(" : ")}.`, `Ratio = ${ratio(...nums)}.`);
}
function numbers(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0) {
    const s = rng.int(3, 14);
    const t = rng.int(1, s - 1);
    const big3 = ratioStr(s + t, s - t);
    const wrong = [ratioStr(s, t), ratioStr(s - t, s + t), ratioStr(s + t, t), ratioStr(s, s - t), ratioStr(s + 1, t), ratioStr(s * 2, t + 1)];
    const q2 = strQ(rng, { topic: TOPIC5, stem: `The sum and the difference of two numbers are in the ratio ${s} : ${t}. What is the ratio of the larger number to the smaller number?`, correct: big3, wrong, why: `Let the numbers be a and b: (a + b) : (a \u2212 b) = ${s} : ${t}.
By componendo and dividendo, a : b = (${s} + ${t}) : (${s} \u2212 ${t}) = ${s + t} : ${s - t} = ${big3}.`, none: 0 });
    return withShortcut3(q2, big3, `Sum : difference = ${s} : ${t}. Add and subtract the terms: larger = ${s} + ${t} = ${s + t}, smaller = ${s} \u2212 ${t} = ${s - t}.`, `Larger : smaller = ${s + t} : ${s - t} = ${ratio(s + t, s - t)}.`);
  }
  if (form === 1) {
    const a2 = rng.int(2, 9);
    const b2 = rng.int(2, 9);
    need(a2 !== b2 && gcd(a2, b2) === 1, "ratio not coprime");
    const h = rng.int(2, 15);
    const lcm3 = a2 * b2 * h;
    ensure(lcm3 === a2 * h * (b2 * h) / h, "LCM mismatch");
    const q2 = nq(rng, TOPIC5, `The ratio of two numbers is ${a2} : ${b2} and their HCF is ${h}. What is their LCM?`, lcm3, [a2 * b2, h * (a2 + b2), lcm3 * h, lcm3 + h], `The numbers are ${a2}h and ${b2}h = ${a2 * h} and ${b2 * h}.
LCM = h \xD7 a \xD7 b = ${h} \xD7 ${a2} \xD7 ${b2} = ${lcm3}.`);
    return withShortcut3(q2, lcm3, `Numbers = ${a2} \xD7 HCF and ${b2} \xD7 HCF = ${a2 * h} and ${b2 * h}.`, `LCM = HCF \xD7 ${a2} \xD7 ${b2} (the ratio terms have no common factor) = ${h} \xD7 ${a2 * b2} = ${f(h * a2 * b2)}.`);
  }
  if (form === 2) {
    const a2 = rng.int(1, 9);
    const b2 = rng.int(2, 11);
    need(a2 < b2 && gcd(a2, b2) === 1, "ratio unsuitable");
    const k2 = rng.int(2, 40) * (rng.chance(0.5) ? 5 : 1);
    const S = (a2 + b2) * k2;
    const diff = (b2 - a2) * k2;
    const q2 = nq(rng, TOPIC5, `The sum of two numbers is ${S} and they are in the ratio ${a2} : ${b2}. What is the difference between the two numbers?`, diff, [S / 2, (a2 + b2) * k2 - k2, b2 * k2, S - diff], `Parts = ${a2} + ${b2} = ${a2 + b2}; 1 part = ${S}/${a2 + b2} = ${k2}.
Difference = (${b2} \u2212 ${a2}) \xD7 ${k2} = ${diff}.`);
    return withShortcut3(q2, diff, `${a2 + b2} parts = ${f(S)}, so 1 part = ${f(S)} \xF7 ${a2 + b2} = ${f(k2)}.`, `Difference = (${b2} \u2212 ${a2}) parts = ${b2 - a2} \xD7 ${f(k2)} = ${f(diff)}.`);
  }
  const a = rng.int(2, 8);
  const b = rng.int(2, 9);
  need(a < b && gcd(a, b) === 1, "ratio unsuitable");
  const k = rng.int(2, 14);
  const P4 = a * b * k * k;
  const big2 = b * k;
  ensure(a * k * big2 === P4, "product mismatch");
  const q = nq(rng, TOPIC5, `The product of two numbers is ${P4} and their ratio is ${a} : ${b}. What is the larger number?`, big2, [a * k, (a + b) * k, big2 + k, k * k], `Numbers = ${a}k and ${b}k, so ${a}k \xD7 ${b}k = ${P4}.
k\xB2 = ${P4}/${a * b} = ${k * k}, k = ${k}.
Larger = ${b} \xD7 ${k} = ${big2}.`);
  return withShortcut3(q, big2, `Numbers = ${a}k and ${b}k, so the product = ${a}\xD7${b} \xD7 k\xB2 = ${a * b}k\xB2 = ${f(P4)}.`, `k\xB2 = ${f(P4)} \xF7 ${a * b} = ${f(P4 / (a * b))}, so k = ${Math.round(Math.sqrt(P4 / (a * b)))}.`, `Larger = ${b} \xD7 ${Math.round(Math.sqrt(P4 / (a * b)))} = ${b * Math.round(Math.sqrt(P4 / (a * b)))}.`);
}
function growth(rng) {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  need(a !== b && gcd(a, b) === 1, "ratio not coprime");
  const [A, B] = pickNames(rng, 2);
  const p = rng.pick([10, 20, 25, 30, 40, 50]);
  const q = rng.pick([10, 20, 25, 30, 40, 50]);
  const upA = rng.chance(0.7);
  const upB = rng.chance(0.5);
  const fa = upA ? 100 + p : 100 - p;
  const fb = upB ? 100 + q : 100 - q;
  need(fa !== fb && (p !== q || upA !== upB), "same factors");
  const x = a * fa;
  const y = b * fb;
  need(Math.max(x, y) / gcd(x, y) <= 60, "ratio too large");
  const correct = ratioStr(x, y);
  const [word2, one2] = rng.pick([["salaries", "salary"], ["incomes", "income"], ["savings", "saving"]]);
  const ch = (up, k) => `${up ? "increased" : "decreased"} by ${k}%`;
  const wrong = [ratioStr(a, b), ratioStr(a * (100 + p), b * (100 + q)), ratioStr(a * (100 - p), b * (100 - q)), ratioStr(a * p, b * q), ratioStr(a + p, b + q), ratioStr(fa, fb), ratioStr(b * fa, a * fb)];
  const qn = strQ(rng, { topic: TOPIC5, stem: `The ${word2} of ${A} and ${B} are in the ratio ${a} : ${b}. If ${A}'s ${one2} is ${ch(upA, p)} and ${B}'s is ${ch(upB, q)}, what is the new ratio of their ${word2}?`, correct, wrong, why: `Take the old values as ${a}k and ${b}k.
New = ${a}k \xD7 ${fa}/100 and ${b}k \xD7 ${fb}/100.
New ratio = ${a}\xD7${fa} : ${b}\xD7${fb} = ${x} : ${y} = ${correct}.`, none: 0 });
  return withShortcut3(qn, correct, `New value = old \xD7 ${fa}% for ${A} (${upA ? "100 + " : "100 \u2212 "}${p}) and old \xD7 ${fb}% for ${B} (${upB ? "100 + " : "100 \u2212 "}${q}).`, `New ratio = ${a}\xD7${fa} : ${b}\xD7${fb} = ${f(x)} : ${f(y)} = ${ratio(x, y)}.`);
}
var RATIO_NEW = [
  { name: "ra2-r-fractions", gen: (r) => fractions(r) },
  { name: "ra2-r-expr", gen: expression },
  { name: "ra2-r-percent", gen: percent },
  { name: "ra2-r-numbers", gen: numbers },
  { name: "ra2-r-growth", gen: (r) => growth(r) }
];

// src/lib/arithmetic/groups/ratioAgesRules.ts
var ratioIn = (stem) => (/\d+(?: : \d+)+/.exec(stem)?.[0] ?? "").split(" : ").map(Number);
var namesIn = (txt) => txt.split(/, | and /);
var pl = (n, w = "part") => `${f(n)} ${w}${n === 1 ? "" : "s"}`;
var cx2 = (n) => n === 1 ? "" : f(n);
var RT_DIVIDE = [
  {
    re: /is divided among .* in the ratio [\d : ]+\. What is the share of/,
    make: (n, stem) => {
      const X = n[0];
      const r = ratioIn(stem);
      const names = namesIn(/among (.+?) in the ratio/.exec(stem)?.[1] ?? "");
      const who = /share of (\w+)\?/.exec(stem)?.[1] ?? "";
      const i = names.indexOf(who);
      const tot = sum(r);
      const part = X / tot;
      return sc(part * r[i], `Total parts = ${r.join(" + ")} = ${tot}.`, `1 part = ${rs(X)} \xF7 ${tot} = ${rs(part)}.`, `${who}'s share = ${pl(r[i])} = ${r[i]} \xD7 ${f(part)} = ${rs(part * r[i])}.`);
    }
  },
  {
    re: /A sum of money is divided among .* If \w+ gets ₹\d+ (more|less) than \w+, what is the total sum/,
    make: (n, stem) => {
      const m = /among (.+?) in the ratio [\d : ]+\. If (\w+) gets ₹\d+ (?:more|less) than (\w+),/.exec(stem);
      const names = namesIn(m?.[1] ?? "");
      const r = ratioIn(stem);
      const D = n[n.length - 1];
      const gap = Math.abs(r[names.indexOf(m?.[2] ?? "")] - r[names.indexOf(m?.[3] ?? "")]);
      const part = D / gap;
      return sc(part * sum(r), `${m?.[2]} has ${r[names.indexOf(m?.[2] ?? "")]} parts and ${m?.[3]} has ${r[names.indexOf(m?.[3] ?? "")]}: the gap is ${gap} part${gap > 1 ? "s" : ""} = ${rs(D)}.`, `1 part = ${rs(D)} \xF7 ${gap} = ${rs(part)}.`, `Total = ${r.join(" + ")} = ${sum(r)} parts = ${sum(r)} \xD7 ${f(part)} = ${rs(part * sum(r))}.`);
    }
  },
  {
    re: /The ratio of the amounts with .* how much more \(or less\) does \w+ have than \w+\?/,
    make: (n, stem) => {
      const m = /amounts with (.+?) is [\d : ]+\. If the total amount is ₹\d+, how much more \(or less\) does (\w+) have than (\w+)\?/.exec(stem);
      const names = namesIn(m?.[1] ?? "");
      const r = ratioIn(stem);
      const X = n[n.length - 1];
      const ri = r[names.indexOf(m?.[2] ?? "")];
      const rj = r[names.indexOf(m?.[3] ?? "")];
      const part = X / sum(r);
      return sc(Math.abs(ri - rj) * part, `Total parts = ${r.join(" + ")} = ${sum(r)}, so 1 part = ${rs(X)} \xF7 ${sum(r)} = ${rs(part)}.`, `Difference = |${ri} \u2212 ${rj}| = ${Math.abs(ri - rj)} parts = ${Math.abs(ri - rj)} \xD7 ${f(part)} = ${rs(Math.abs(ri - rj) * part)}.`);
    }
  }
];
var RT_INCOME = [
  {
    re: /incomes of \w+ and \w+ are in the ratio \d+ : \d+ and their expenditures/,
    make: ([p, q, r, s, S], stem) => {
      const who = /incomes of (\w+) and/.exec(stem)?.[1] ?? "the first person";
      const a = r - s;
      const b = p - q;
      const units = p * a - r * b;
      const u = S / units;
      return sc(p * a * u, `Equal savings \u21D2 income gap = expenditure gap: ${pl(p - q, "income part")} = ${pl(r - s, "expenditure part")}, so 1 income part : 1 expenditure part = ${a} : ${b}.`, `Take income part = ${a}, expenditure part = ${b}: saving = ${p}\xD7${a} \u2212 ${r}\xD7${b} = ${units} units.`, `${units} units = ${rs(S)}, so 1 unit = ${rs(u)}.`, `${who}'s income = ${p} \xD7 ${a} = ${p * a} units = ${rs(p * a * u)}.`);
    }
  }
];
var invested = (stem) => [...stem.matchAll(/(\w+) invested ₹(\d+) (?:for the whole year|for (\d+) months)/g)].map((m) => ({ name: m[1], inv: Number(m[2]), mo: m[3] ? Number(m[3]) : 12 }));
var RT_PARTNER = [
  {
    re: /partners started a business: .* what is \w+'s share\?/,
    make: (n, stem) => {
      const ps = invested(stem);
      const T2 = n[n.length - 1];
      const who = /what is (\w+)'s share/.exec(stem)?.[1] ?? "";
      const prods = ps.map((p) => p.inv * p.mo);
      const g = prods.reduce(gcd2, 0);
      const parts = prods.map((x) => x / g);
      const tot = sum(parts);
      const i = ps.findIndex((p) => p.name === who);
      const same = ps.every((p) => p.mo === ps[0].mo);
      return sc(T2 * parts[i] / tot, same ? `Same time for all, so profit ratio = investment ratio = ${ps.map((p) => f(p.inv)).join(" : ")} = ${parts.join(" : ")}.` : `Profit \u221D investment \xD7 months: ${ps.map((p) => `${f(p.inv)}\xD7${p.mo}`).join(" : ")} = ${prods.map(f).join(" : ")} = ${parts.join(" : ")}.`, `Total parts = ${parts.join(" + ")} = ${tot}, so 1 part = ${rs(T2)} \xF7 ${tot} = ${rs(T2 / tot)}.`, `${who}'s share = ${parts[i]} \xD7 ${f(T2 / tot)} = ${rs(T2 * parts[i] / tot)}.`);
    }
  },
  {
    re: /partners started a business: .* share in the profit is ₹\d+, what is the total profit\?/,
    make: (n, stem) => {
      const ps = invested(stem);
      const S = n[n.length - 1];
      const who = /If (\w+)'s share in the profit/.exec(stem)?.[1] ?? "";
      const prods = ps.map((p) => p.inv * p.mo);
      const g = prods.reduce(gcd2, 0);
      const parts = prods.map((x) => x / g);
      const tot = sum(parts);
      const i = ps.findIndex((p) => p.name === who);
      const same = ps.every((p) => p.mo === ps[0].mo);
      return sc(S * tot / parts[i], same ? `Same time for all, so profit ratio = investment ratio = ${ps.map((p) => f(p.inv)).join(" : ")} = ${parts.join(" : ")}.` : `Profit \u221D investment \xD7 months: ${ps.map((p) => `${f(p.inv)}\xD7${p.mo}`).join(" : ")} = ${prods.map(f).join(" : ")} = ${parts.join(" : ")}.`, `${who}'s ${parts[i]} part${parts[i] > 1 ? "s" : ""} = ${rs(S)}, so 1 part = ${rs(S / parts[i])}.`, `Total profit = ${tot} parts = ${tot} \xD7 ${f(S / parts[i])} = ${rs(S * tot / parts[i])}.`);
    }
  }
];
var RT_CHANGE = [
  {
    re: /ratio of boys to girls in a school is \d+ : \d+\. If \d+ boys leave/,
    make: ([a, b, out, m, c, d]) => {
      const lhs = a * d - b * c;
      const rhs = out * d + m * c;
      const x = rhs / lhs;
      return sc((a + b) * x, `Boys = ${a}x, girls = ${b}x. After the change: (${a}x \u2212 ${out}) : (${b}x + ${m}) = ${c} : ${d}.`, `Cross-multiply: ${d}(${a}x \u2212 ${out}) = ${c}(${b}x + ${m}), so (${a}\xD7${d} \u2212 ${b}\xD7${c})x = ${out}\xD7${d} + ${m}\xD7${c}.`, `${cx2(lhs)}x = ${rhs}, so x = ${f(x)}.`, `Original students = (${a} + ${b}) \xD7 ${f(x)} = ${f((a + b) * x)}.`);
    }
  }
];
var RT_COMPOUND = [
  {
    re: /^If A : B = \d+ : \d+ and B : C = \d+ : \d+, then A : B : C is/,
    make: ([a, b, c, d]) => {
      const L = lcm2(b, c);
      const [x, y, z] = [a * (L / b), L, d * (L / c)];
      return sc(ratio(x, y, z), `Make the common term B equal: LCM of ${b} and ${c} = ${L}.`, `A : B = ${a}\xD7${f(L / b)} : ${b}\xD7${f(L / b)} = ${f(x)} : ${L}; B : C = ${c}\xD7${f(L / c)} : ${d}\xD7${f(L / c)} = ${L} : ${f(z)}.`, `A : B : C = ${f(x)} : ${L} : ${f(z)}${ratio(x, y, z) === `${f(x)} : ${L} : ${f(z)}` ? "" : ` = ${ratio(x, y, z)}`}.`);
    }
  },
  {
    re: /and the sum of A, B and C is \d+, what is the value of B\?/,
    make: ([a, b, c, d, S]) => {
      const L = lcm2(b, c);
      const [x, y, z] = [a * (L / b), L, d * (L / c)];
      const g = gcd2(gcd2(x, y), z);
      const [p, q, r] = [x / g, y / g, z / g];
      const part = S / (p + q + r);
      return sc(q * part, `Make B equal: LCM of ${b} and ${c} = ${L}, so A : B : C = ${f(x)} : ${L} : ${f(z)} = ${p} : ${q} : ${r}.`, `Total parts = ${p} + ${q} + ${r} = ${p + q + r}, so 1 part = ${f(S)} \xF7 ${p + q + r} = ${f(part)}.`, `B = ${q} \xD7 ${f(part)} = ${f(q * part)}.`);
    }
  }
];
var RT_PROPORTION = [
  {
    re: /Find the fourth proportional to/,
    make: ([a, b, c]) => {
      const x = b * c / a;
      return sc(x, `Fourth proportional x: ${a} : ${b} = ${c} : x.`, b % a === 0 ? `${b} \xF7 ${a} = ${b / a}, so the second term is ${b / a} times the first: x = ${c} \xD7 ${b / a} = ${f(x)}.` : `x = (${b} \xD7 ${c}) \xF7 ${a} = ${b * c} \xF7 ${a} = ${f(x)}.`);
    }
  },
  {
    re: /What is the mean proportional between/,
    make: ([a, b]) => {
      const [sa, qa] = squareSplit(a);
      const [sb, qb] = squareSplit(b);
      if (sa === sb) {
        const root2 = sa * qa * qb;
        return sc(root2, `Mean proportional = \u221A(${f(a)} \xD7 ${f(b)}).`, sa === 1 ? `${f(a)} = ${qa}\xB2 and ${f(b)} = ${qb}\xB2, so the root = ${qa} \xD7 ${qb} = ${f(root2)}.` : `${f(a)} = ${sa}\xD7${qa}\xB2 and ${f(b)} = ${sa}\xD7${qb}\xB2, so \u221A(${sa}\xB2 \xD7 ${qa}\xB2 \xD7 ${qb}\xB2) = ${sa} \xD7 ${qa} \xD7 ${qb} = ${f(root2)}.`);
      }
      const root = Math.sqrt(a * b);
      return sc(root, `Mean proportional = \u221A(${f(a)} \xD7 ${f(b)}) = \u221A${f(a * b)} = ${f(root)}.`);
    }
  },
  {
    re: /What is the third proportional to/,
    make: ([a, b]) => {
      const x = b * b / a;
      return sc(x, `Third proportional x: ${a} : ${b} = ${b} : x.`, b % a === 0 ? `${b} \xF7 ${a} = ${b / a}, so x = ${b} \xD7 ${b / a} = ${f(x)}.` : `x = ${b}\xB2 \xF7 ${a} = ${b * b} \xF7 ${a} = ${f(x)}.`);
    }
  }
];
var RT_ADDSAME = [
  {
    re: /Two numbers are in the ratio \d+ : \d+\. If \d+ is added to each of them, the ratio becomes/,
    make: ([a, b, m, c, d]) => {
      const x = m * (d - c) / (c * b - a * d);
      return sc(b * x, `Numbers = ${a}x and ${b}x. Cross-multiply: ${d}(${a}x + ${m}) = ${c}(${b}x + ${m}).`, `So (${c}\xD7${b} \u2212 ${a}\xD7${d})x = ${m} \xD7 (${d} \u2212 ${c}), i.e. ${cx2(c * b - a * d)}x = ${m * (d - c)}, so x = ${f(x)}.`, `Larger number = ${b} \xD7 ${f(x)} = ${f(b * x)}.`);
    }
  }
];
var RT_COINS = [
  {
    re: /A bag contains ₹1, 50 paise and 25 paise coins in the ratio/,
    make: ([, , , n1, n2, n3, T2]) => {
      const V = 4 * n1 + 2 * n2 + n3;
      const x = 4 * T2 / V;
      return sc(n2 * x, `Count in 25-paise units: \u20B91 = 4 units, 50 paise = 2 units, 25 paise = 1 unit.`, `One set of ${n1} : ${n2} : ${n3} coins = ${n1}\xD74 + ${n2}\xD72 + ${n3}\xD71 = ${V} units.`, `Total ${rs(T2)} = ${4 * T2} units, so the number of sets = ${4 * T2} \xF7 ${V} = ${f(x)}.`, `50 paise coins = ${n2} \xD7 ${f(x)} = ${f(n2 * x)}.`);
    }
  }
];
var AGE_NAMES = /ages of (\w+) and (\w+)/;
var AG_SUMMULT = [
  {
    re: /The sum of the present ages of \w+ and \w+ is \d+ years\. \d+ years ago, \w+'s age was \d+ times \w+'s age\. What is \w+'s present age\?/,
    make: ([S, n, m], stem) => {
      const [A, B] = AGE_NAMES.exec(stem)?.slice(1, 3) ?? ["A", "B"];
      const then = S - 2 * n;
      const y = then / (m + 1);
      return sc(y + n, `${n} years ago the sum of their ages was ${S} \u2212 2\xD7${n} = ${then}.`, `Then ${A} : ${B} = ${m} : 1, so ${B} was ${then} \xF7 ${m + 1} = ${f(y)}.`, `${B}'s present age = ${f(y)} + ${n} = ${f(y + n)} years.`);
    }
  }
];
var AG_THREEAVG = [
  {
    re: /The average weight of A, B and C is \d+ kg\. The average weight of A and B/,
    make: ([x, y, z]) => {
      const B = 2 * y + 2 * z - 3 * x;
      return sc(B, `Totals: A + B + C = 3\xD7${x} = ${3 * x}; A + B = 2\xD7${y} = ${2 * y}; B + C = 2\xD7${z} = ${2 * z}.`, `Adding the last two counts B twice and A, C once; take away the first total once: B = ${2 * y} + ${2 * z} \u2212 ${3 * x} = ${B} kg.`);
    }
  }
];
var AG_RATIOAGES = ["What is the present age of", "What is the sum of their present ages", "What will be the age of"].map((q, form) => ({
  re: new RegExp(String.raw`The present ages of \w+ and \w+ are in the ratio \d+ : \d+\. After \d+ years, the ratio of their ages will be \d+ : \d+\. ` + q),
  make: ([a, b, n, c, d], stem) => {
    const [A, B] = AGE_NAMES.exec(stem)?.slice(1, 3) ?? ["A", "B"];
    const x = n * (d - c) / (c * b - a * d);
    const L = c * b - a * d;
    const cross = L > 0 ? `(${c}\xD7${b} \u2212 ${a}\xD7${d})x = ${n} \xD7 (${d} \u2212 ${c})` : `(${a}\xD7${d} \u2212 ${c}\xD7${b})x = ${n} \xD7 (${c} \u2212 ${d})`;
    const lines = [`Present ages = ${a}x and ${b}x. After ${n} years: (${a}x + ${n}) : (${b}x + ${n}) = ${c} : ${d}.`, `Cross-multiply: ${d}(${a}x + ${n}) = ${c}(${b}x + ${n}), so ${cross}, i.e. ${cx2(Math.abs(L))}x = ${Math.abs(n * (d - c))}, so x = ${f(x)}.`];
    if (form === 0) return sc(a * x, ...lines, `${A}'s age = ${a} \xD7 ${f(x)} = ${f(a * x)} years.`);
    if (form === 1) return sc((a + b) * x, ...lines, `Sum of present ages = (${a} + ${b}) \xD7 ${f(x)} = ${f((a + b) * x)} years.`);
    return sc(b * x + n, ...lines, `${B}: present age ${b} \xD7 ${f(x)} = ${f(b * x)}, after ${n} years = ${f(b * x + n)} years.`);
  }
}));
var AG_AGORATIO = [
  {
    re: /The sum of the present ages of \w+ and \w+ is \d+ years\. \d+ years ago the ratio of their ages was \d+ : \d+\. What is the present age of/,
    make: ([S, n, c, d], stem) => {
      const A = AGE_NAMES.exec(stem)?.[1] ?? "The first person";
      const then = S - 2 * n;
      const part = then / (c + d);
      return sc(c * part + n, `${n} years ago the sum of their ages was ${S} \u2212 2\xD7${n} = ${then}.`, `Split in ${c} : ${d} (${c + d} parts): 1 part = ${then} \xF7 ${c + d} = ${f(part)}.`, `${A} then = ${c} \xD7 ${f(part)} = ${f(c * part)}, so now = ${f(c * part)} + ${n} = ${f(c * part + n)} years.`);
    }
  }
];
var AG_MULTIPLE = [
  {
    re: /is \d+ years older than \w+\. \d+ years ago, \w+'s age was \d+ times \w+'s age\. What is \w+'s present age\?/,
    make: ([diff, n, m], stem) => {
      const [E, Y] = /^(\w+) is \d+ years older than (\w+)\./.exec(stem)?.slice(1, 3) ?? ["The elder", "the younger"];
      const y = diff / (m - 1);
      return sc(m * y + n, `The age gap never changes: ${diff} years. ${n} years ago ${E} was ${m} times ${Y}, so the gap = ${m} \u2212 1 = ${m - 1} part${m > 2 ? "s" : ""}.`, `1 part = ${diff} \xF7 ${m - 1} = ${f(y)} (${Y} then); ${E} then = ${m} \xD7 ${f(y)} = ${f(m * y)}.`, `${E}'s present age = ${f(m * y)} + ${n} = ${f(m * y + n)} years.`);
    }
  }
];
var AG_REPLACE = [
  {
    re: /When a member aged \d+ years is replaced by a new member, the average age (increases|decreases) by/,
    make: ([n, , out, delta], stem) => {
      const up = /increases/.test(stem);
      const nm = out + (up ? 1 : -1) * n * delta;
      return sc(nm, `The average of ${n} members ${up ? "rises" : "falls"} by ${delta}, so the total ${up ? "rises" : "falls"} by ${n} \xD7 ${delta} = ${n * delta}.`, `New member = ${out} ${up ? "+" : "\u2212"} ${n * delta} = ${nm} years.`);
    }
  },
  {
    re: /If a person aged \d+ years leaves and a new person aged \d+ years joins, what is the new average age\?/,
    make: ([n, avg, out, nm]) => {
      const ch = nm - out;
      return sc(avg + ch / n, `Total changes by ${nm} \u2212 ${out} = ${ch >= 0 ? "+" : "\u2212"}${Math.abs(ch)}.`, `Average changes by ${ch >= 0 ? "+" : "\u2212"}${Math.abs(ch)} \xF7 ${n} = ${ch >= 0 ? "+" : "\u2212"}${f(Math.abs(ch) / n)}.`, `New average = ${avg} ${ch >= 0 ? "+" : "\u2212"} ${f(Math.abs(ch) / n)} = ${f(avg + ch / n)} years.`);
    }
  }
];
var AG_ADDONE = [
  {
    re: /When another \w+ joins the group, the average becomes \d+\./,
    make: ([n, x, y]) => {
      const d = y - x;
      const v = y + n * d;
      return sc(v, `Average ${d >= 0 ? "rises" : "falls"} from ${x} to ${y}: ${d >= 0 ? "+" : "\u2212"}${Math.abs(d)} for each of the ${n} old members = ${d >= 0 ? "+" : "\u2212"}${Math.abs(n * d)} in all.`, `The newcomer must make up that change and also stand at the new average: ${y} ${d >= 0 ? "+" : "\u2212"} ${Math.abs(n * d)} = ${v}.`);
    }
  }
];
var AG_SUBSETS = [
  {
    re: /The average of five numbers is \d+\. The average of the first three numbers/,
    make: ([avg, a1, a2]) => {
      const mid = 3 * a1 + 3 * a2 - 5 * avg;
      return sc(mid, `Sums: first three = 3\xD7${a1} = ${3 * a1}; last three = 3\xD7${a2} = ${3 * a2}; all five = 5\xD7${avg} = ${5 * avg}.`, `The third number is counted in both groups, so it is the overlap: ${3 * a1} + ${3 * a2} \u2212 ${5 * avg} = ${mid}.`);
    }
  }
];
var AG_WEIGHTED = [
  {
    re: /^In a class, the average .* how many .* are there\?/,
    make: ([x, y, n2, avg]) => {
      const p = Math.abs(y - avg);
      const q = Math.abs(avg - x);
      return sc(n2 * p / q, `Alligation on the averages ${f(x)} and ${f(y)} with mean ${f(avg)}: (first group) : (second group) = (${f(y)} \u2212 ${f(avg)}) : (${f(avg)} \u2212 ${f(x)}) = ${f(p)} : ${f(q)}.`, `The second group has ${n2}, which is ${f(q)} parts, so 1 part = ${f(n2 / q)}.`, `First group = ${f(p)} \xD7 ${f(n2 / q)} = ${f(n2 * p / q)}.`);
    }
  },
  {
    re: /^The average .* of \d+ .* is \d+ and the average .* of \d+ .* is \d+\. What is the average/,
    make: ([n1, x, n2, y]) => {
      const avg = x + n2 * (y - x) / (n1 + n2);
      return sc(avg, `The two averages are ${x} and ${y}, a gap of ${Math.abs(y - x)}; the groups are ${n1} : ${n2} = ${f(n1 / gcd2(n1, n2))} : ${f(n2 / gcd2(n1, n2))}.`, `The combined average sits closer to the bigger group: it moves ${y >= x ? "up" : "down"} from ${x} by ${f(Math.abs(y - x))} \xD7 ${f(n2)}/${f(n1 + n2)} = ${f(Math.abs(n2 * (y - x) / (n1 + n2)))}.`, `Average = ${x} ${y >= x ? "+" : "\u2212"} ${f(Math.abs(n2 * (y - x) / (n1 + n2)))} = ${f(avg)}.`);
    }
  }
];
var AG_CONSECUTIVE = [
  {
    re: /The sum of \d+ consecutive (even |odd )?numbers is \d+\. What is the largest/,
    make: ([n, S], stem) => {
      const step = /consecutive (?:even|odd) /.test(stem) ? 2 : 1;
      const half = (n - 1) / 2;
      const mid = S / n;
      return sc(mid + half * step, `Middle number = average = ${f(S)} \xF7 ${n} = ${f(mid)}.`, `The numbers spread ${half} step${half > 1 ? "s" : ""} of ${step} on each side of it: largest = ${f(mid)} + ${half} \xD7 ${step} = ${f(mid + half * step)}.`);
    }
  },
  {
    re: /The average of \d+ consecutive (even |odd )?numbers is \d+\. What is the smallest/,
    make: ([n, mid], stem) => {
      const step = /consecutive (?:even|odd) /.test(stem) ? 2 : 1;
      const half = (n - 1) / 2;
      return sc(mid - half * step, `The average of consecutive numbers is the middle number: ${f(mid)}.`, `Smallest = middle \u2212 ${half} steps of ${step} = ${f(mid)} \u2212 ${half} \xD7 ${step} = ${f(mid - half * step)}.`);
    }
  }
];
var AG_BATSMAN = [
  {
    re: /A batsman's average after \d+ innings is \d+\. His average increased by \d+ after/,
    make: ([n, A, delta]) => {
      const runs = A + (n - 1) * delta;
      return sc(runs, `The average rose by ${delta}: each of the earlier ${n - 1} innings is now ${delta} below the average, so he must cover ${n - 1} \xD7 ${delta} = ${(n - 1) * delta} extra runs.`, `Runs = new average + that extra = ${A} + ${(n - 1) * delta} = ${runs}.`);
    }
  }
];
var AG_TEACHER = [
  {
    re: /The average age of a class of \d+ students is \d+ years\. If the teacher's age is also included/,
    make: ([n, a, up]) => {
      const t = a + up + n * up;
      return sc(t, `Average rises by ${up}: each of the ${n} students is lifted by ${up}, so the teacher is ${n} \xD7 ${up} = ${n * up} years above the new average.`, `New average = ${a} + ${up} = ${a + up}, so teacher = ${a + up} + ${n * up} = ${t} years.`);
    }
  }
];
var RULES = {
  "rt-divide": RT_DIVIDE,
  "rt-incomeexpense": RT_INCOME,
  "rt-partnership": RT_PARTNER,
  "rt-ratiochange": RT_CHANGE,
  "rt-compound": RT_COMPOUND,
  "rt-proportion": RT_PROPORTION,
  "rt-addsame": RT_ADDSAME,
  "rt-coins": RT_COINS,
  "ag-summult": AG_SUMMULT,
  "ag-threeavg": AG_THREEAVG,
  "ag-ratioages": AG_RATIOAGES,
  "ag-agoratio": AG_AGORATIO,
  "ag-multiple": AG_MULTIPLE,
  "ag-replace": AG_REPLACE,
  "ag-addone": AG_ADDONE,
  "ag-subsets": AG_SUBSETS,
  "ag-weighted": AG_WEIGHTED,
  "ag-consecutive": AG_CONSECUTIVE,
  "ag-batsman": AG_BATSMAN,
  "ag-teacher": AG_TEACHER
};

// src/lib/arithmetic/groups/ratioAges.ts
var GROUP2 = {
  chapters: [
    {
      id: "ratio-proportion",
      title: "Ratio & Proportion",
      blurb: "Dividing in a ratio, compounding ratios, adding to both terms, proportionals, percent and ratio, income and expenditure.",
      icon: "\u2696\uFE0F",
      topic: "ratio-partnership",
      levels: {
        easy: ["rt-divide", "rt-proportion", "rt-compound", "ra2-r-percent", "ra2-r-expr", "ra2-r-numbers"],
        medium: ["rt-divide", "rt-compound", "rt-proportion", "rt-addsame", "rt-coins", "ra2-r-fractions", "ra2-r-percent", "ra2-r-numbers", "ra2-r-growth", "ra2-r-expr"],
        hard: ["rt-divide", "rt-compound", "rt-addsame", "rt-coins", "rt-ratiochange", "rt-incomeexpense", "ra2-r-fractions", "ra2-r-percent", "ra2-r-numbers", "ra2-r-growth"]
      }
    },
    {
      id: "partnership",
      title: "Partnership",
      blurb: "Profit sharing by capital and time, partners joining or leaving, sleeping partners, added capital, missing investments.",
      icon: "\u{1F91D}",
      topic: "ratio-partnership",
      levels: {
        easy: ["ra2-pt-simple", "ra2-pt-time", "rt-partnership", "ra2-pt-ratios"],
        medium: ["ra2-pt-simple", "ra2-pt-time", "rt-partnership", "ra2-pt-join", "ra2-pt-leave", "ra2-pt-sleeping", "ra2-pt-findinvest", "ra2-pt-ratios"],
        hard: ["ra2-pt-time", "rt-partnership", "ra2-pt-join", "ra2-pt-leave", "ra2-pt-increase", "ra2-pt-sleeping", "ra2-pt-findinvest", "ra2-pt-ratios", "ra2-pt-threejoin"]
      }
    },
    {
      id: "averages",
      title: "Averages",
      blurb: "Adding or replacing one value, weighted averages, wrong readings, series, targets, overlapping groups.",
      icon: "\u{1F4CA}",
      topic: "ages-averages",
      levels: {
        easy: ["ag-teacher", "ag-addone", "ag-batsman", "ag-weighted", "ag-consecutive", "ra2-av-series", "ra2-av-wrong"],
        medium: ["ag-teacher", "ag-addone", "ag-batsman", "ag-weighted", "ag-consecutive", "ag-replace", "ag-subsets", "ra2-av-series", "ra2-av-wrong", "ra2-av-target", "ra2-av-leave", "ra2-av-days"],
        hard: ["ag-addone", "ag-batsman", "ag-weighted", "ag-consecutive", "ag-replace", "ag-subsets", "ag-threeavg", "ra2-av-wrong", "ra2-av-series", "ra2-av-target", "ra2-av-leave", "ra2-av-split", "ra2-av-days"]
      }
    },
    {
      id: "ages",
      title: "Ages",
      blurb: "Age gaps and ratios, ages in the past and future, father and son, family averages, ratios now and years ago.",
      icon: "\u{1F382}",
      topic: "ages-averages",
      levels: {
        easy: ["ra2-ag-relative", "ra2-ag-ratiodiff", "ra2-ag-fatherson", "ag-multiple", "ag-agoratio", "ag-summult"],
        medium: ["ra2-ag-relative", "ra2-ag-ratiodiff", "ra2-ag-fatherson", "ag-multiple", "ag-agoratio", "ag-summult", "ag-ratioages", "ra2-ag-three", "ra2-ag-birth"],
        hard: ["ag-multiple", "ag-agoratio", "ag-summult", "ag-ratioages", "ra2-ag-fatherson", "ra2-ag-three", "ra2-ag-birth", "ra2-ag-tworatios", "ra2-ag-ratiodiff"]
      }
    }
  ],
  templates: [...RATIO_NEW, ...PARTNERSHIP_NEW, ...AVERAGES_NEW, ...AGES_NEW],
  rules: RULES
};

// src/lib/arithmetic/groups/mensNumberKit.ts
var withSc = (q, value, ...lines) => ({ ...q, shortcut: { value, lines } });
var SUP = "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079";
var sup = (n) => String(n).split("").map((c) => SUP[Number(c)] ?? c).join("");
function factorize(n) {
  const out = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}
var factorText = (n) => factorize(n).map(([p, e]) => e > 1 ? `${p}${sup(e)}` : String(p)).join(" \xD7 ");
function pi(x) {
  const v = 22 * x / 7;
  const q = x / 7;
  const clean = Math.abs(q * 100 - Math.round(q * 100)) < 1e-9;
  return { v, t: clean ? `22 \xD7 ${f(q)} = ${f(v)}` : `22/7 \xD7 ${f(x)} = ${f(v)}` };
}
function sqText(n) {
  if (!Number.isInteger(n) || n < 15) return `${f(n)}\xB2 = ${f(n * n)}`;
  const m = Math.round(n / 10) * 10;
  const e = n - m;
  if (e === 0) return `${n}\xB2 = ${f(n * n)}`;
  return `${n}\xB2 = ${m} \xD7 ${n + e} + ${Math.abs(e)}\xB2 = ${f(m * (n + e))} + ${e * e} = ${f(n * n)}`;
}
var BASE_TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]];
function tripleText(a, b, c) {
  const g = gcd2(gcd2(a, b), c);
  const base = [a / g, b / g, c / g];
  const known = BASE_TRIPLES.some(([x, y, z]) => x === base[0] && y === base[1] && z === base[2] || x === base[1] && y === base[0] && z === base[2]);
  if (g === 1) return `(${a}, ${b}, ${c}) is a Pythagorean triple`;
  return known ? `(${a}, ${b}, ${c}) = ${g} \xD7 (${base.join(", ")}), a Pythagorean triple` : `(${a}, ${b}, ${c}) = ${g} \xD7 (${base.join(", ")})`;
}
var hyp = (a, b) => Math.round(Math.sqrt(a * a + b * b));
function euclid(a, b) {
  let x = Math.max(a, b);
  let y = Math.min(a, b);
  const steps2 = [];
  while (y) {
    const q = Math.floor(x / y);
    const r = x - q * y;
    steps2.push(`${f(x)} = ${q} \xD7 ${f(y)} + ${r}`);
    x = y;
    y = r;
  }
  return { hcf: x, text: steps2.join("; ") };
}
var factorLine = (n) => factorize(n).length === 1 && factorize(n)[0][1] === 1 ? `${n} (prime)` : `${n} = ${factorText(n) || "1"}`;
function lcmFactors(nums) {
  const best = /* @__PURE__ */ new Map();
  for (const n of nums) for (const [p, e] of factorize(n)) best.set(p, Math.max(best.get(p) ?? 0, e));
  const ps = [...best.entries()].sort((x, y) => x[0] - y[0]);
  const L = ps.reduce((a, [p, e]) => a * p ** e, 1);
  const each = nums.map(factorLine).join("; ");
  const expr = ps.map(([p, e]) => e > 1 ? `${p}${sup(e)}` : String(p)).join(" \xD7 ");
  return { L, text: `${each} \u2192 LCM = ${expr}${expr === String(L) ? "" : ` = ${f(L)}`}` };
}
function hcfFactors(nums) {
  const [first, ...rest] = nums.map((n) => new Map(factorize(n)));
  const common = [];
  for (const [p, e] of first) {
    const lo = Math.min(e, ...rest.map((m) => m.get(p) ?? 0));
    if (lo > 0) common.push([p, lo]);
  }
  const H = common.reduce((a, [p, e]) => a * p ** e, 1);
  const each = nums.map(factorLine).join("; ");
  const expr = common.length ? common.map(([p, e]) => e > 1 ? `${p}${sup(e)}` : String(p)).join(" \xD7 ") : "1";
  return { H, text: `${each} \u2192 HCF = ${expr}${expr === String(H) ? "" : ` = ${f(H)}`}` };
}
function multiplesBetween(lo, hi, k) {
  const first = (Math.floor(lo / k) + 1) * k;
  const last = Math.floor((hi - 1) / k) * k;
  return { first, last, count: last >= first ? (last - first) / k + 1 : 0 };
}
var digitsOf = (n) => String(n).split("").map(Number);

// src/lib/arithmetic/groups/mensNumberMensRules.ts
var MENS_RULES = {
  "me-rectsquare": [
    {
      re: /perimeter of a square is equal to the perimeter of a rectangle/,
      make: ([L, B]) => {
        const s = (L + B) / 2;
        return sc(s * s, `Same perimeter means the square's side = (length + breadth)/2 = (${L} + ${B})/2 = ${s} cm.`, `Area = ${sqText(s)} cm\xB2.`);
      }
    },
    {
      re: /area of a rectangle is .* cm² and its length is/,
      make: ([A, L]) => {
        const B = A / L;
        return sc(2 * (L + B), `Breadth = area \xF7 length = ${f(A)} \xF7 ${L} = ${f(B)} cm.`, `Perimeter = 2 \xD7 (${L} + ${f(B)}) = 2 \xD7 ${f(L + B)} = ${f(2 * (L + B))} cm.`);
      }
    },
    {
      re: /of the side of a square whose area is/,
      make: ([a, q, A, y]) => {
        const side = Math.sqrt(A);
        const len = side * a / q;
        const br = len * (100 - y) / 100;
        return sc(len * br, `Side of the square = \u221A${f(A)} = ${f(side)} cm.`, `Length = ${a}/${q} \xD7 ${f(side)} = ${f(len)} cm.`, `${y}% less means ${100 - y}% of the length: breadth = ${f(len)} \xD7 ${100 - y}/100 = ${f(br)} cm.`, `Area = ${f(len)} \xD7 ${f(br)} = ${f(len * br)} cm\xB2.`);
      }
    }
  ],
  "me-circle": [
    {
      re: /circumference of a circle is|has a circumference of|circle whose perimeter is/,
      make: ([C]) => {
        const r = C * 7 / 44;
        const a = pi(r * r);
        return sc(22 * r * r / 7, `2\u03C0r = ${f(C)}, so r = ${f(C)} \xD7 7/44 = ${f(C / 44)} \xD7 7 = ${f(r)} cm.`, `Area = \u03C0r\xB2 = 22/7 \xD7 ${f(r)} \xD7 ${f(r)}; cancel the 7: ${a.t} cm\xB2.`);
      }
    },
    {
      re: /semicircle|semicircular/,
      make: ([r]) => sc(r * 36 / 7, `Semicircle perimeter = \u03C0r + 2r = r(\u03C0 + 2) = r \xD7 36/7.`, `${f(r)} \xD7 36/7 = ${f(r / 7)} \xD7 36 = ${f(r * 36 / 7)} cm.`)
    },
    {
      re: /circular park/,
      make: ([r, cost]) => {
        const c = 44 * r / 7;
        return sc(c * cost, `Fencing = circumference = 2\u03C0r = 44/7 \xD7 ${f(r)} = 44 \xD7 ${f(r / 7)} = ${f(c)} m.`, `Cost = ${f(c)} \xD7 \u20B9${cost} = ${rs(c * cost)}.`);
      }
    },
    {
      re: /circular garden/,
      make: ([r, w]) => {
        const v = 22 * w * (2 * r + w) / 7;
        return sc(v, `Path = \u03C0(R\xB2 \u2212 r\xB2) = \u03C0 \xD7 w \xD7 (2r + w) = \u03C0 \xD7 ${w} \xD7 (${f(2 * r)} + ${w}) = \u03C0 \xD7 ${f(w * (2 * r + w))}.`, `22/7 \xD7 ${f(w * (2 * r + w))} = ${f(v)} m\xB2.`);
      }
    }
  ],
  "me-cylinder": [
    {
      re: /volume of a cylinder of radius/,
      make: ([r, h]) => {
        const v = 22 * r * r * h / 7;
        return sc(v, `Volume = \u03C0r\xB2h = 22/7 \xD7 ${f(r)} \xD7 ${f(r)} \xD7 ${h}; cancel the 7 with the radius.`, `= 22 \xD7 ${f(r / 7)} \xD7 ${f(r)} \xD7 ${h} = ${f(v)} cm\xB3.`);
      }
    },
    {
      re: /curved surface area of a cylinder/,
      make: ([r, h]) => {
        const v = 44 * r * h / 7;
        return sc(v, `CSA = 2\u03C0rh = 44/7 \xD7 ${f(r)} \xD7 ${h}.`, `= 44 \xD7 ${f(r / 7)} \xD7 ${h} = ${f(44 * (r / 7))} \xD7 ${h} = ${f(v)} cm\xB2.`);
      }
    },
    {
      re: /volume of a cylinder is .* its base radius is/,
      make: ([V, r]) => {
        const base = 22 * r * r / 7;
        return sc(V / base, `Base area = \u03C0r\xB2 = 22/7 \xD7 ${f(r)} \xD7 ${f(r)} = ${f(base)} cm\xB2.`, `Height = volume \xF7 base area = ${f(V)} \xF7 ${f(base)} = ${f(V / base)} cm.`);
      }
    },
    {
      re: /total surface area of a closed cylinder/,
      make: ([r, h]) => {
        const v = 44 * r * (h + r) / 7;
        return sc(v, `TSA = 2\u03C0r(h + r), and h + r = ${h} + ${f(r)} = ${f(h + r)}.`, `2\u03C0r = 44 \xD7 ${f(r / 7)} = ${f(44 * r / 7)}; \xD7 ${f(h + r)} = ${f(v)} cm\xB2.`);
      }
    }
  ],
  "me-cone": [
    {
      re: /conical tent/,
      make: ([r, h, cost]) => {
        const l = hyp(r, h);
        const csa = 22 * r * l / 7;
        return sc(csa * cost, `Slant height: ${tripleText(r, h, l)}, so l = ${l} m.`, `Canvas = \u03C0rl = 22 \xD7 ${f(r / 7)} \xD7 ${l} = ${f(csa)} m\xB2.`, `Cost = ${f(csa)} \xD7 \u20B9${cost} = ${rs(csa * cost)}.`);
      }
    },
    {
      re: /curved surface area/,
      make: (n, stem) => {
        const [r, h] = /has a height of/.test(stem) ? [n[1], n[0]] : [n[0], n[1]];
        const l = hyp(r, h);
        const v = 22 * r * l / 7;
        return sc(v, `Slant height: ${tripleText(r, h, l)}, so l = ${l} cm.`, `CSA = \u03C0rl = 22/7 \xD7 ${r} \xD7 ${l} = 22 \xD7 ${f(r / 7)} \xD7 ${l} = ${f(v)} cm\xB2.`);
      }
    },
    {
      re: /volume|hold/,
      make: (n, stem) => {
        const [r, h] = /has a height of/.test(stem) ? [n[1], n[0]] : [n[0], n[1]];
        const v = 22 * r * r * h / 21;
        return sc(v, `Volume = \u2153 \u03C0r\xB2h = 22/7 \xD7 ${r} \xD7 ${r} \xD7 ${h} \xF7 3.`, `Cancel the 7 with the radius: 22 \xD7 ${f(r / 7)} \xD7 ${r} \xD7 ${h} = ${f(22 * (r / 7) * r * h)}.`, `Divide by 3: ${f(v)} cm\xB3.`);
      }
    }
  ],
  "me-sphere": [
    {
      re: /hemisphere/,
      make: ([r]) => {
        const v = 66 * r * r / 7;
        return sc(v, `Solid hemisphere: curved part 2\u03C0r\xB2 plus flat base \u03C0r\xB2 = 3\u03C0r\xB2.`, `3 \xD7 22/7 \xD7 ${f(r)} \xD7 ${f(r)} = 66 \xD7 ${f(r / 7)} \xD7 ${f(r)} = ${f(v)} cm\xB2.`);
      }
    },
    {
      re: /^The volume of a sphere is/,
      make: ([V]) => {
        const r3 = V * 21 / 88;
        const r = Math.round(Math.cbrt(r3) * 2) / 2;
        const sa = 88 * r * r / 7;
        return sc(sa, `(4/3)\u03C0r\xB3 = ${f(V)}, so r\xB3 = ${f(V)} \xD7 21/88 = ${f(r3)}.`, `Cube root: r = ${f(r)} cm (${f(r)} \xD7 ${f(r)} \xD7 ${f(r)} = ${f(r * r * r)}).`, `Surface area = 4\u03C0r\xB2 = 88/7 \xD7 ${f(r)} \xD7 ${f(r)} = ${f(sa)} cm\xB2.`);
      }
    },
    {
      re: /volume of a sphere of radius/,
      make: ([r]) => {
        const v = 88 * r * r * r / 21;
        return sc(v, `Volume = (4/3)\u03C0r\xB3 = 4 \xD7 22 \xD7 r\xB3 \xF7 (3 \xD7 7) = 88/21 \xD7 ${f(r)}\xB3.`, `r\xB3 = ${f(r * r * r)}; ${f(r * r * r)} \xF7 21 \xD7 88 = ${f(v)} cm\xB3.`);
      }
    },
    {
      re: /sphere|metal ball/,
      make: ([r]) => {
        const v = 88 * r * r / 7;
        return sc(v, `Surface area = 4\u03C0r\xB2 = 88/7 \xD7 r\xB2.`, `88 \xD7 ${f(r / 7)} \xD7 ${f(r)} = ${f(88 * (r / 7))} \xD7 ${f(r)} = ${f(v)} cm\xB2.`);
      }
    }
  ],
  "me-path": [
    {
      re: /rectangular lawn/,
      make: ([l, b, w, rate], stem) => {
        const outside = /around the outside/.test(stem);
        const area = outside ? 2 * w * (l + b) + 4 * w * w : 2 * w * (l + b) - 4 * w * w;
        const base = `Path = strip along the perimeter (2 \xD7 ${w} \xD7 (${l} + ${b}) = ${2 * w * (l + b)}) ${outside ? "plus" : "minus"} the 4 corner squares (4 \xD7 ${w}\xB2 = ${4 * w * w}).`;
        const line2 = `Area of path = ${f(2 * w * (l + b))} ${outside ? "+" : "\u2212"} ${4 * w * w} = ${f(area)} m\xB2.`;
        if (rate !== void 0) return sc(area * rate, base, line2, `Cost = ${f(area)} \xD7 \u20B9${rate} = ${rs(area * rate)}.`);
        return sc(area, base, line2);
      }
    }
  ],
  "me-recast": [
    {
      re: /melted and recast into small spheres/,
      make: ([R, H, rs_]) => {
        const sphere = 4 * rs_ ** 3 / 3;
        const n = R * R * H / sphere;
        return sc(Math.round(n * 1e6) / 1e6, `\u03C0 cancels: count = R\xB2H \xF7 (4/3 \xD7 r\xB3) = ${R}\xB2 \xD7 ${H} \xF7 (4/3 \xD7 ${f(rs_)}\xB3).`, `Cylinder = ${f(R * R)} \xD7 ${H} = ${f(R * R * H)}; one sphere = 4/3 \xD7 ${f(rs_ ** 3)} = ${f(sphere)}.`, `Number of spheres = ${f(R * R * H)} \xF7 ${f(sphere)} = ${f(n)}.`);
      }
    }
  ],
  "me-triangle": [
    {
      re: /two shorter sides of a right-angled triangle/,
      make: ([a, b]) => {
        const c = hyp(a, b);
        return sc(a + b + c, `Hypotenuse: ${tripleText(a, b, c)}, so c = ${c} cm.`, `Perimeter = ${a} + ${b} + ${c} = ${a + b + c} cm.`);
      }
    },
    {
      re: /hypotenuse of a right-angled triangle is/,
      make: ([c, a]) => {
        const b = Math.round(Math.sqrt(c * c - a * a));
        return sc(a * b / 2, `Other side: ${tripleText(a, b, c)}, so it is ${b} cm.`, `Area = \xBD \xD7 ${a} \xD7 ${b} = ${f(a * b / 2)} cm\xB2.`);
      }
    },
    {
      re: /diagonals of a rhombus/,
      make: ([d1, d2]) => {
        const a = d1 / 2;
        const b = d2 / 2;
        const s = hyp(a, b);
        return sc(4 * s, `Diagonals bisect at right angles: half-diagonals ${a} and ${b}; side: ${tripleText(a, b, s)}, so side = ${s} cm.`, `Perimeter = 4 \xD7 ${s} = ${4 * s} cm.`);
      }
    }
  ],
  "me-cuboid": [
    {
      re: /How many cubes of side/,
      make: ([s, l, b, h]) => {
        const n = l / s * (b / s) * (h / s);
        return sc(n, `Count the cubes along each edge: ${l}/${s} = ${l / s}, ${b}/${s} = ${b / s}, ${h}/${s} = ${h / s}.`, `Number of cubes = ${l / s} \xD7 ${b / s} \xD7 ${h / s} = ${n}.`);
      }
    },
    {
      re: /total surface area of a cuboid/,
      make: ([l, b, h]) => {
        const v = 2 * (l * b + b * h + h * l);
        return sc(v, `TSA = 2(lb + bh + hl) with the three face areas ${l * b}, ${b * h}, ${h * l}.`, `2 \xD7 (${l * b} + ${b * h} + ${h * l}) = 2 \xD7 ${l * b + b * h + h * l} = ${v} cm\xB2.`);
      }
    }
  ],
  "me-trapezium": [
    {
      re: /parallel sides of a trapezium are/,
      make: ([a, b, h]) => sc((a + b) * h / 2, `Area = \xBD \xD7 (sum of parallel sides) \xD7 distance = \xBD \xD7 (${a} + ${b}) \xD7 ${h}.`, `Half of ${a + b} is ${(a + b) / 2}: ${f((a + b) / 2)} \xD7 ${h} = ${f((a + b) * h / 2)} cm\xB2.`)
    },
    {
      re: /shape of a trapezium/,
      make: ([a, b, h, cost]) => {
        const area = (a + b) * h / 2;
        return sc(area * cost, `Area = \xBD \xD7 (${a} + ${b}) \xD7 ${h} = ${f((a + b) / 2)} \xD7 ${h} = ${f(area)} m\xB2.`, `Cost = ${f(area)} \xD7 \u20B9${cost} = ${rs(area * cost)}.`);
      }
    }
  ],
  "me-track": [
    {
      re: /total length of the track/,
      make: ([l, d]) => {
        const v = 2 * l + 22 * d / 7;
        return sc(v, `Two semicircles make one circle of diameter ${d}: \u03C0 \xD7 ${d} = 22 \xD7 ${f(d / 7)} = ${f(22 * d / 7)} m.`, `Perimeter = 2 \xD7 ${l} + ${f(22 * d / 7)} = ${f(v)} m.`);
      }
    },
    {
      re: /total area of the playground/,
      make: ([l, d]) => {
        const r = d / 2;
        const circle = 22 * r * r / 7;
        return sc(l * d + circle, `Rectangle = ${l} \xD7 ${d} = ${f(l * d)} m\xB2.`, `Two semicircles = one circle of radius ${f(r)}: 22 \xD7 ${f(r / 7)} \xD7 ${f(r)} = ${f(circle)} m\xB2.`, `Total = ${f(l * d)} + ${f(circle)} = ${f(l * d + circle)} m\xB2.`);
      }
    }
  ]
};

// src/lib/arithmetic/groups/mensNumberMensTemplates.ts
var TOPIC6 = "mensuration";
var PI_NOTE2 = "(Take \u03C0 = 22/7.)";
var isSquare = (n) => Number.isInteger(Math.sqrt(n));
function cube(rng) {
  const form = rng.int(0, 3);
  if (form === 0) {
    const s = rng.int(3, 20);
    const V = s ** 3;
    ensure(Math.round(Math.cbrt(V)) === s, "cube root mismatch");
    const T2 = 6 * s * s;
    const q = nq(rng, TOPIC6, `The volume of a cube is ${V} cm\xB3. What is its total surface area (in cm\xB2)?`, T2, [4 * s * s, s * s, 6 * s, V * 6 / s], `Side = \u221B${V} = ${s} cm.
Total surface area = 6 \xD7 ${s}\xB2 = ${T2} cm\xB2.`, { post: " cm\xB2" });
    return withSc(q, T2, `Cube root of ${f(V)}: ${s} \xD7 ${s} \xD7 ${s} = ${f(V)}, so side = ${s} cm.`, `Side\xB2 = ${sqText(s)}; TSA = 6 \xD7 ${f(s * s)} = ${f(T2)} cm\xB2.`);
  }
  if (form === 1) {
    const s = rng.int(3, 20);
    const T2 = 6 * s * s;
    need(T2 % 6 === 0, "tsa");
    const V = s ** 3;
    const q = nq(rng, TOPIC6, `The total surface area of a cube is ${T2} cm\xB2. What is its volume (in cm\xB3)?`, V, [s * s, T2 * s, 4 * s ** 3, s ** 3 + s], `Side\xB2 = ${T2}/6 = ${s * s}, so side = ${s} cm.
Volume = ${s}\xB3 = ${V} cm\xB3.`, { post: " cm\xB3" });
    return withSc(q, V, `TSA = 6 \xD7 side\xB2, so side\xB2 = ${f(T2)} \xF7 6 = ${s * s} and side = ${s} cm.`, `Volume = ${s}\xB3 = ${s * s} \xD7 ${s} = ${f(V)} cm\xB3.`);
  }
  if (form === 2) {
    const [a, b, c, k] = rng.pick([[3, 4, 5, 6], [1, 6, 8, 9]].flatMap(([x, y, z, w]) => [1, 2, 3, 4].map((m2) => [x * m2, y * m2, z * m2, w * m2])));
    ensure(a ** 3 + b ** 3 + c ** 3 === k ** 3, "melted cubes mismatch");
    const q = nq(rng, TOPIC6, `Three cubes of sides ${a} cm, ${b} cm and ${c} cm are melted to form a single cube. What is the side of the new cube (in cm)?`, k, [a + b + c, c + 1, k + 1, Math.round((a + b + c) / 2)], `Total volume = ${a}\xB3 + ${b}\xB3 + ${c}\xB3 = ${a ** 3} + ${b ** 3} + ${c ** 3} = ${k ** 3} cm\xB3.
Side = \u221B${k ** 3} = ${k} cm.`, { post: " cm" });
    const sum2 = a ** 3 + b ** 3 + c ** 3;
    const side = Math.round(Math.cbrt(sum2));
    const m = gcd2(a, gcd2(b, c));
    const base = [a / m, b / m, c / m];
    const kb = Math.round(Math.cbrt(base[0] ** 3 + base[1] ** 3 + base[2] ** 3));
    return withSc(q, side, `Melting keeps the volume: ${a}\xB3 + ${b}\xB3 + ${c}\xB3 = ${f(a ** 3)} + ${f(b ** 3)} + ${f(c ** 3)} = ${f(sum2)}.`, `\u221B${f(sum2)} = ${side} cm (${side} \xD7 ${side} \xD7 ${side} = ${f(side ** 3)}).`, `Memory aid: ${base.join(", ")}${m > 1 ? ` (the sides are ${m} \xD7 these)` : ""} satisfy ${base[0]}\xB3 + ${base[1]}\xB3 + ${base[2]}\xB3 = ${kb}\xB3${m > 1 ? `, so the side is ${m} \xD7 ${kb} = ${m * kb}` : ""}.`);
  }
  for (let tries = 0; tries < 100; tries++) {
    const s = rng.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24]);
    const m = rng.pick([1, 2, 3, 4]);
    const n = rng.pick([1, 2, 3, 4]);
    if (s % (m * n) !== 0) continue;
    const dims = [s * m, s * n, s / (m * n)].sort((x, y) => y - x);
    if (new Set(dims).size < 2 && m === 1 && n === 1) continue;
    const V = dims[0] * dims[1] * dims[2];
    ensure(V === s ** 3, "cuboid-to-cube volume");
    const q = nq(rng, TOPIC6, `A cuboid of dimensions ${dims[0]} cm \xD7 ${dims[1]} cm \xD7 ${dims[2]} cm is melted and recast into a cube. What is the side of the cube (in cm)?`, s, [Math.round((dims[0] + dims[1] + dims[2]) / 3), s + 2, s - 1, dims[0]], `Volume = ${dims[0]} \xD7 ${dims[1]} \xD7 ${dims[2]} = ${V} cm\xB3.
Side = \u221B${V} = ${s} cm.`, { post: " cm" });
    const fa = factorize(V);
    const side = fa.reduce((acc, [p, e]) => acc * p ** (e / 3), 1);
    return withSc(q, side, `Volume = ${dims.join(" \xD7 ")} = ${f(V)}; in prime factors ${factorText(V)}.`, `Take one of every three equal factors for the cube root: side = ${side} cm.`);
  }
  throw new Error("cube: no cuboid found");
}
var ROD_TRIPLES = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 4, 4, 6], [4, 4, 7, 9], [2, 6, 9, 11], [3, 4, 12, 13], [4, 8, 8, 12], [6, 6, 7, 11], [1, 4, 8, 9], [2, 10, 11, 15], [6, 10, 15, 19]];
function room(rng) {
  const form = rng.int(0, 3);
  const l = rng.int(5, 16);
  const b = rng.int(4, 12);
  const h = rng.int(3, 5);
  const rate = rng.pick([10, 12, 15, 18, 20, 25]);
  const walls = 2 * h * (l + b);
  ensure(walls === 2 * l * h + 2 * b * h, "walls mismatch");
  if (form === 0) {
    const q2 = nq(rng, TOPIC6, `A room is ${l} m long, ${b} m wide and ${h} m high. What is the cost of painting its four walls at \u20B9${rate} per m\xB2?`, walls * rate, [l * b * rate, (walls + l * b) * rate, walls, 2 * (l + b) * rate], `Area of four walls = 2h(l + b) = 2 \xD7 ${h} \xD7 (${l} + ${b}) = ${walls} m\xB2.
Cost = ${walls} \xD7 ${rate} = \u20B9${walls * rate}.`, { pre: "\u20B9" });
    return withSc(q2, walls * rate, `Four walls = perimeter of the floor \xD7 height = 2 \xD7 (${l} + ${b}) \xD7 ${h} = ${2 * (l + b)} \xD7 ${h} = ${walls} m\xB2.`, `Cost = ${f(walls)} \xD7 \u20B9${rate} = ${rs(walls * rate)}.`);
  }
  if (form === 1) {
    const [dw, dh] = rng.pick([[2, 1], [3, 1], [2, 2], [1, 2]]);
    const [ww, wh] = rng.pick([[1, 1], [2, 1], [1, 2]]);
    const cut = dw * dh + 2 * ww * wh;
    need(walls > cut + 20, "walls too small");
    const paint = walls - cut;
    const q2 = nq(rng, TOPIC6, `A room is ${l} m long, ${b} m wide and ${h} m high. It has one door of ${dw} m \xD7 ${dh} m and two windows of ${ww} m \xD7 ${wh} m each. What is the cost of painting its four walls at \u20B9${rate} per m\xB2, leaving out the door and windows?`, paint * rate, [walls * rate, (walls - dw * dh) * rate, (walls - ww * wh) * rate, (walls + cut) * rate], `Four walls = 2 \xD7 ${h} \xD7 (${l} + ${b}) = ${walls} m\xB2.
Door and windows = ${dw * dh} + 2 \xD7 ${ww * wh} = ${cut} m\xB2.
Paintable area = ${walls} \u2212 ${cut} = ${paint} m\xB2.
Cost = ${paint} \xD7 ${rate} = \u20B9${paint * rate}.`, { pre: "\u20B9" });
    return withSc(q2, paint * rate, `Four walls = 2 \xD7 (${l} + ${b}) \xD7 ${h} = ${walls} m\xB2.`, `Take away the door (${dw} \xD7 ${dh} = ${dw * dh}) and two windows (2 \xD7 ${ww} \xD7 ${wh} = ${2 * ww * wh}): ${walls} \u2212 ${cut} = ${paint} m\xB2.`, `Cost = ${paint} \xD7 \u20B9${rate} = ${rs(paint * rate)}.`);
  }
  if (form === 2) {
    for (let tries = 0; tries < 50; tries++) {
      const t = rng.pick([20, 25, 40, 50, 10]);
      const L = rng.int(4, 16);
      const B = rng.int(3, 12);
      if (100 * L % t !== 0 || 100 * B % t !== 0) continue;
      const count = 100 * L / t * (100 * B / t);
      ensure(count === L * B * 1e4 / (t * t), "tile count mismatch");
      const q2 = nq(rng, TOPIC6, `How many square tiles of side ${t} cm are needed to cover the floor of a room ${L} m long and ${B} m wide?`, count, [Math.round(L * B * 100 / t), count + 20, count - 10 > 0 ? count - 10 : count + 30, L * B * 100 / (t * t) + 50], `Along the length: ${L * 100}/${t} = ${100 * L / t} tiles; along the width: ${B * 100}/${t} = ${100 * B / t} tiles.
Number of tiles = ${100 * L / t} \xD7 ${100 * B / t} = ${count}.`);
      return withSc(q2, count, `Count along each side in cm: ${L} m = ${L * 100} cm \u2192 ${L * 100} \xF7 ${t} = ${100 * L / t}; ${B} m = ${B * 100} cm \u2192 ${B * 100} \xF7 ${t} = ${100 * B / t}.`, `Tiles = ${100 * L / t} \xD7 ${100 * B / t} = ${f(count)}.`);
    }
    throw new Error("room: no tile size found");
  }
  const [x, y, z, d] = rng.pick(ROD_TRIPLES);
  ensure(x * x + y * y + z * z === d * d, "rod triple");
  const [rl, rb, rh] = rng.shuffle([x, y, z]);
  const q = nq(rng, TOPIC6, `What is the length of the longest rod (in metres) that can be placed in a room ${rl} m long, ${rb} m wide and ${rh} m high?`, d, [rl + rb + rh, hyp(rl, rb), d + 1, d - 1 > 0 ? d - 1 : d + 3], `Longest rod = diagonal = \u221A(${rl}\xB2 + ${rb}\xB2 + ${rh}\xB2) = \u221A${rl * rl + rb * rb + rh * rh} = ${d} m.`, { post: " m" });
  const sumSq = rl * rl + rb * rb + rh * rh;
  return withSc(q, Math.round(Math.sqrt(sumSq)), `The longest rod is the room's diagonal = \u221A(l\xB2 + b\xB2 + h\xB2).`, `${rl}\xB2 + ${rb}\xB2 + ${rh}\xB2 = ${rl * rl} + ${rb * rb} + ${rh * rh} = ${sumSq}, and \u221A${sumSq} = ${Math.round(Math.sqrt(sumSq))} m.`);
}
function wheel(rng) {
  const form = rng.int(0, 2);
  if (form === 0) {
    for (let tries = 0; tries < 100; tries++) {
      const d = rng.pick([14, 21, 28, 35, 42, 49, 56, 70, 84, 98]);
      const circ = 22 * d / 7;
      const N = rng.int(2, 40) * 25;
      const D = N * circ / 100;
      if (!Number.isInteger(D) || D > 2e4) continue;
      ensure(D * 100 === N * circ, "wheel distance mismatch");
      const q = nq(rng, TOPIC6, `The diameter of a wheel is ${d} cm. How many revolutions will it make to cover ${D} m? ${PI_NOTE2}`, N, [D * 100 / d, N * 2, Math.round(N / 2), N + 50], `Circumference = \u03C0d = 22/7 \xD7 ${d} = ${circ} cm.
Distance = ${D} m = ${D * 100} cm.
Revolutions = ${D * 100}/${circ} = ${N}.`);
      const c2 = pi(d);
      return withSc(q, D * 100 / c2.v, `One turn covers the circumference: \u03C0 \xD7 ${d} = ${c2.t} cm.`, `${D} m = ${f(D * 100)} cm.`, `Revolutions = ${f(D * 100)} \xF7 ${f(c2.v)} = ${f(D * 100 / c2.v)}.`);
    }
    throw new Error("wheel: no distance found");
  }
  if (form === 1) {
    for (let tries = 0; tries < 100; tries++) {
      const r = rng.pick([3.5, 7, 10.5, 14, 17.5, 21, 28, 35, 42, 49, 56, 70]);
      const N = rng.pick([50, 100, 125, 150, 200, 250, 300, 400, 500]);
      const D = N * 2 * 22 * r / 700;
      if (!Number.isInteger(D)) continue;
      const rBack = D * 100 * 7 / (2 * 22 * N);
      ensure(Math.abs(rBack - r) < 1e-9, "wheel radius mismatch");
      const q = nq(rng, TOPIC6, `A wheel makes ${N} revolutions to cover a distance of ${D} m. What is the radius of the wheel (in cm)? ${PI_NOTE2}`, r, [r * 2, r / 2, r + 7, D * 100 / N], `Distance in one turn = ${D * 100}/${N} = ${D * 100 / N} cm = circumference.
2\u03C0r = ${D * 100 / N} \u21D2 r = ${D * 100 / N} \xD7 7/44 = ${r} cm.`, { post: " cm" });
      const circ = D * 100 / N;
      const rad = circ * 7 / 44;
      return withSc(q, rad, `Circumference = distance \xF7 revolutions = ${f(D * 100)} \xF7 ${N} = ${f(circ)} cm.`, `2\u03C0r = ${f(circ)}, so r = ${f(circ)} \xD7 7/44 = ${f(circ / 44)} \xD7 7 = ${f(rad)} cm.`);
    }
    throw new Error("wheel: no radius found");
  }
  for (let tries = 0; tries < 100; tries++) {
    const r = rng.pick([7, 14, 21, 28, 35, 42, 49, 56, 70]);
    const n = rng.pick([50, 75, 100, 120, 125, 150, 200, 250, 300]);
    const circ = 44 * r / 7;
    const kmph = circ * n * 60 / 1e5;
    if (Math.abs(kmph * 100 - Math.round(kmph * 100)) > 1e-9) continue;
    const q = nq(rng, TOPIC6, `A wheel of radius ${r} cm makes ${n} revolutions per minute. What is the speed of the vehicle in km/h? ${PI_NOTE2}`, Math.round(kmph * 100) / 100, [kmph * 10, kmph / 2, circ * n / 100, kmph + 1.2], `Circumference = 2\u03C0r = ${circ} cm.
In one minute: ${circ} \xD7 ${n} = ${circ * n} cm = ${circ * n / 100} m.
In one hour: ${circ * n / 100} \xD7 60 = ${circ * n / 100 * 60} m = ${kmph} km.
Speed = ${kmph} km/h.`, { post: " km/h" });
    const m = circ * n / 100;
    return withSc(q, m * 0.06, `Circumference = 2\u03C0r = 44 \xD7 ${f(r / 7)} = ${f(circ)} cm.`, `Distance per minute = ${f(circ)} \xD7 ${n} cm = ${f(m)} m.`, `Per hour \xD7 60: ${f(m)} \xD7 60 = ${f(m * 60)} m = ${f(m * 0.06)} km, so ${f(m * 0.06)} km/h.`);
  }
  throw new Error("wheel: no speed found");
}
function percentChange(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  const xs = [5, 10, 15, 20, 25, 30, 40, 50];
  if (form === 0) {
    const x2 = rng.pick(xs);
    const y = rng.pick(xs);
    const net2 = ((100 + x2) * (100 + y) - 1e4) / 100;
    ensure(Math.abs(net2 - (x2 + y + x2 * y / 100)) < 1e-9, "rectangle increase mismatch");
    const q2 = nq(rng, TOPIC6, `The length of a rectangle is increased by ${x2}% and its breadth is increased by ${y}%. By what percent does its area increase?`, net2, [x2 + y, x2 * y / 100, net2 + 5, x2 + y + x2], `Take length = breadth = 100, so area = 10000.
New area = ${100 + x2} \xD7 ${100 + y} = ${(100 + x2) * (100 + y)}.
Increase = ${(100 + x2) * (100 + y) - 1e4} out of 10000 = ${net2}%.`, { post: "%" });
    return withSc(q2, x2 + y + x2 * y / 100, `Net change = x + y + xy/100 for two increases.`, `${x2} + ${y} + ${x2} \xD7 ${y}/100 = ${x2 + y} + ${f(x2 * y / 100)} = ${f(x2 + y + x2 * y / 100)}%.`);
  }
  if (form === 1) {
    for (let tries = 0; tries < 50; tries++) {
      const x2 = rng.pick(xs);
      const y = rng.pick(xs);
      const net2 = ((100 + x2) * (100 - y) - 1e4) / 100;
      if (net2 <= 0) continue;
      const formula = x2 - y - x2 * y / 100;
      ensure(Math.abs(net2 - formula) < 1e-9, "rectangle inc/dec mismatch");
      const q2 = nq(rng, TOPIC6, `The length of a rectangle is increased by ${x2}% and its breadth is decreased by ${y}%. By what percent does its area increase?`, net2, [x2 - y, x2 + y, x2 * y / 100, net2 + 2], `Take length = breadth = 100, so area = 10000.
New area = ${100 + x2} \xD7 ${100 - y} = ${(100 + x2) * (100 - y)}.
Increase = ${(100 + x2) * (100 - y) - 1e4} out of 10000 = ${net2}%.`, { post: "%" });
      return withSc(q2, x2 - y - x2 * y / 100, `Net change = x \u2212 y \u2212 xy/100 for one increase and one decrease.`, `${x2} \u2212 ${y} \u2212 ${x2} \xD7 ${y}/100 = ${x2 - y} \u2212 ${f(x2 * y / 100)} = ${f(x2 - y - x2 * y / 100)}%.`);
    }
    throw new Error("percent change: no case");
  }
  if (form === 2) {
    const x2 = rng.pick(xs);
    const net2 = ((100 + x2) ** 2 - 1e4) / 100;
    ensure(Math.abs(net2 - (2 * x2 + x2 * x2 / 100)) < 1e-9, "circle increase mismatch");
    const q2 = nq(rng, TOPIC6, `The radius of a circle is increased by ${x2}%. By what percent does its area increase?`, net2, [2 * x2, x2 * x2 / 100, x2, net2 + 5], `Area \u221D r\xB2. New radius = ${100 + x2}% of the old.
New area = (${100 + x2}/100)\xB2 = ${f((100 + x2) ** 2 / 1e4)} times the old.
Increase = ${net2}%.`, { post: "%" });
    return withSc(q2, 2 * x2 + x2 * x2 / 100, `Area depends on r\xB2, so a ${x2}% rise in r is a "two equal increases" case: x + x + x\xB2/100.`, `${x2} + ${x2} + ${x2} \xD7 ${x2}/100 = ${2 * x2} + ${f(x2 * x2 / 100)} = ${f(2 * x2 + x2 * x2 / 100)}%.`);
  }
  if (form === 3) {
    const y = rng.pick([10, 20, 30, 40, 50, 25]);
    const net2 = (1e4 - (100 - y) ** 2) / 100;
    ensure(Math.abs(net2 - (2 * y - y * y / 100)) < 1e-9, "square decrease mismatch");
    const q2 = nq(rng, TOPIC6, `The side of a square is decreased by ${y}%. By what percent does its area decrease?`, net2, [2 * y, y, y * y / 100, net2 - 5 > 0 ? net2 - 5 : net2 + 5], `Take the side = 100, area = 10000.
New side = ${100 - y}, new area = ${(100 - y) ** 2}.
Decrease = ${1e4 - (100 - y) ** 2} out of 10000 = ${net2}%.`, { post: "%" });
    return withSc(q2, 2 * y - y * y / 100, `Two equal decreases (length and breadth both fall by ${y}%): net fall = 2y \u2212 y\xB2/100.`, `${2 * y} \u2212 ${y} \xD7 ${y}/100 = ${2 * y} \u2212 ${f(y * y / 100)} = ${f(2 * y - y * y / 100)}%.`);
  }
  const x = rng.pick([10, 20, 30, 40, 50]);
  const net = Math.round(((100 + x) ** 3 - 1e6) / 100) / 100;
  const exact = ((100 + x) ** 3 - 1e6) / 1e4;
  ensure(Math.abs(exact - net) < 1e-9, "cube volume mismatch");
  const q = nq(rng, TOPIC6, `If each edge of a cube is increased by ${x}%, by what percent does its volume increase?`, net, [3 * x, 2 * x + x * x / 100, x, net + 3], `Take the edge = 100, volume = 100\xB3 = 1000000.
New edge = ${100 + x}, new volume = ${(100 + x) ** 3}.
Increase = ${(100 + x) ** 3 - 1e6} out of 1000000 = ${net}%.`, { post: "%" });
  const m = 1 + x / 100;
  const d3 = (v) => String(Number(v.toFixed(4)));
  return withSc(q, (m ** 3 - 1) * 100, `Volume scales as the cube of the edge: ${d3(m)} \xD7 ${d3(m)} \xD7 ${d3(m)}.`, `${d3(m)}\xB2 = ${d3(m * m)}; \xD7 ${d3(m)} = ${d3(m ** 3)}.`, `Increase = ${d3(m ** 3)} \u2212 1 = ${d3(m ** 3 - 1)} = ${d3((m ** 3 - 1) * 100)}%.`);
}
var HERON = (() => {
  const out = [];
  for (let a = 5; a <= 40; a++)
    for (let b = a; b <= 40; b++)
      for (let c = b; c <= 40 && c < a + b; c++) {
        const p = (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c);
        const r = Math.round(Math.sqrt(p));
        if (r * r === p && r % 4 === 0 && a * a + b * b !== c * c) out.push([a, b, c]);
      }
  return out;
})();
function heronArea(a, b, c) {
  const s = (a + b + c) / 2;
  return Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c)));
}
function altitudeArea(a, b, c) {
  const x = (a * a + c * c - b * b) / (2 * c);
  const h = Math.sqrt(a * a - x * x);
  return c * h / 2;
}
function heronLines(a, b, c, unit) {
  const s = (a + b + c) / 2;
  const prod = s * (s - a) * (s - b) * (s - c);
  const area = heronArea(a, b, c);
  return [`s = (${a} + ${b} + ${c})/2 = ${f(s)}; then s \u2212 a = ${f(s - a)}, s \u2212 b = ${f(s - b)}, s \u2212 c = ${f(s - c)}.`, `Area = \u221A(s(s \u2212 a)(s \u2212 b)(s \u2212 c)) = \u221A(${f(s)} \xD7 ${f(s - a)} \xD7 ${f(s - b)} \xD7 ${f(s - c)}) = \u221A${f(prod)} = ${f(area)} ${unit}.`];
}
function heron(rng) {
  const form = rng.int(0, 3);
  const [a, b, c] = rng.pick(HERON);
  const area = heronArea(a, b, c);
  ensure(Math.abs(altitudeArea(a, b, c) - area) < 1e-6, "heron: altitude method disagrees");
  if (form === 0) {
    const q2 = nq(rng, TOPIC6, `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. What is its area (in cm\xB2)?`, area, [a + b + c, a * b / 2, area + a, area - 2 > 0 ? area - 2 : area + 5], `s = (${a} + ${b} + ${c})/2 = ${(a + b + c) / 2}.
Area = \u221A(s(s \u2212 a)(s \u2212 b)(s \u2212 c)) = ${area} cm\xB2.`, { post: " cm\xB2" });
    return withSc(q2, area, ...heronLines(a, b, c, "cm\xB2"));
  }
  if (form === 1) {
    const rate = rng.pick([5, 8, 10, 12, 15, 20]);
    const q2 = nq(rng, TOPIC6, `A triangular field has sides ${a} m, ${b} m and ${c} m. What is the cost of ploughing it at \u20B9${rate} per m\xB2?`, area * rate, [(a + b + c) * rate, area * (rate + 2), a * b * rate / 2, area + rate], `Area = \u221A(s(s \u2212 a)(s \u2212 b)(s \u2212 c)) with s = ${(a + b + c) / 2}: ${area} m\xB2.
Cost = ${area} \xD7 ${rate} = \u20B9${area * rate}.`, { pre: "\u20B9" });
    return withSc(q2, area * rate, ...heronLines(a, b, c, "m\xB2"), `Cost = ${f(area)} \xD7 \u20B9${rate} = ${rs(area * rate)}.`);
  }
  if (form === 2) {
    const P4 = a + b + c;
    const r = rng.int(2, 9);
    const A2 = r * P4 / 2;
    const q2 = nq(rng, TOPIC6, `The perimeter of a triangle is ${P4} cm and its inradius is ${r} cm. What is its area (in cm\xB2)?`, A2, [r * P4, P4 / 2, A2 + r, A2 - 2 > 0 ? A2 - 2 : A2 + 4], `Area = inradius \xD7 semi-perimeter = ${r} \xD7 ${P4}/2 = ${A2} cm\xB2.`, { post: " cm\xB2" });
    return withSc(q2, r * P4 / 2, `Area of a triangle = inradius \xD7 semi-perimeter (s = P/2).`, `s = ${P4}/2 = ${f(P4 / 2)}, so area = ${r} \xD7 ${f(P4 / 2)} = ${f(r * P4 / 2)} cm\xB2.`);
  }
  const iso = HERON.filter(([x, y, z]) => x === y || y === z);
  need(iso.length > 0, "no isosceles");
  const [i1, i2, i3] = rng.pick(iso);
  const eq = i1 === i2 ? i1 : i2;
  const base = i1 === i2 ? i3 : i1;
  const hgt = Math.sqrt(eq * eq - (base / 2) ** 2);
  ensure(Math.abs(base * hgt / 2 - heronArea(i1, i2, i3)) < 1e-6, "isosceles area mismatch");
  const A = base * hgt / 2;
  const q = nq(rng, TOPIC6, `The equal sides of an isosceles triangle are ${eq} cm each and its base is ${base} cm. What is its area (in cm\xB2)?`, A, [base * eq / 2, eq * base, A + base, eq + eq + base], `Height = \u221A(${eq}\xB2 \u2212 (${base}/2)\xB2) = ${f(hgt)} cm.
Area = \xBD \xD7 ${base} \xD7 ${f(hgt)} = ${f(A)} cm\xB2.`, { post: " cm\xB2" });
  return withSc(q, A, `The altitude bisects the base: half-base = ${f(base / 2)}, so height = \u221A(${eq}\xB2 \u2212 ${f(base / 2)}\xB2) = \u221A${f(eq * eq - (base / 2) ** 2)} = ${f(hgt)} cm.`, `Area = \xBD \xD7 ${base} \xD7 ${f(hgt)} = ${f(A)} cm\xB2.`);
}
var RIGHT = BASE_TRIPLES.flatMap(([x, y, z]) => [1, 2, 3, 4, 5, 6].map((k) => [x * k, y * k, z * k])).filter(([, , z]) => z <= 100);
function diagonals(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0) {
    const D = rng.int(6, 40);
    const area2 = D * D / 2;
    ensure(Math.abs(area2 - D * D * 0.5) < 1e-9, "square diagonal area");
    const q2 = nq(rng, TOPIC6, `The diagonal of a square is ${D} cm. What is its area (in cm\xB2)?`, area2, [D * D, D, D * D / 4, 2 * D], `Area of a square = d\xB2/2 = ${D}\xB2/2 = ${D * D}/2 = ${area2} cm\xB2.`, { post: " cm\xB2" });
    return withSc(q2, D * D / 2, `Area of a square = (diagonal)\xB2/2.`, `${sqText(D)}, half of it = ${f(D * D / 2)} cm\xB2.`);
  }
  if (form === 1) {
    const [x2, y2, z2] = rng.pick(RIGHT);
    const [a, b] = rng.chance(0.5) ? [x2, y2] : [y2, x2];
    ensure(a * a + b * b === z2 * z2, "rectangle diagonal triple");
    const q2 = nq(rng, TOPIC6, `The diagonal of a rectangle is ${z2} cm and one of its sides is ${a} cm. What is its area (in cm\xB2)?`, a * b, [a * z2, a * b / 2, b * z2, a * b + a], `Other side = \u221A(${z2}\xB2 \u2212 ${a}\xB2) = ${b} cm.
Area = ${a} \xD7 ${b} = ${a * b} cm\xB2.`, { post: " cm\xB2" });
    const other = Math.round(Math.sqrt(z2 * z2 - a * a));
    return withSc(q2, a * other, `Other side from the right triangle: ${tripleText(a, other, z2)}, so it is ${other} cm.`, `Area = ${a} \xD7 ${other} = ${f(a * other)} cm\xB2.`);
  }
  if (form === 2) {
    for (let tries = 0; tries < 100; tries++) {
      const s = rng.int(6, 40);
      const divs = [];
      for (let i = 2; i < s * s; i++) if (s * s % i === 0 && i !== s && i <= 120 && s * s / i <= 120) divs.push(i);
      if (!divs.length) continue;
      const L = rng.pick(divs);
      const B = s * s / L;
      if (L < B) continue;
      ensure(isSquare(L * B) && Math.sqrt(L * B) === s, "equal-area mismatch");
      const q2 = nq(rng, TOPIC6, `The area of a square is equal to the area of a rectangle of length ${L} cm and breadth ${B} cm. What is the perimeter of the square (in cm)?`, 4 * s, [2 * (L + B), s, 4 * s + 4, L + B], `Area of rectangle = ${L} \xD7 ${B} = ${L * B} cm\xB2.
Side of square = \u221A${L * B} = ${s} cm.
Perimeter = 4 \xD7 ${s} = ${4 * s} cm.`, { post: " cm" });
      const side = Math.round(Math.sqrt(L * B));
      return withSc(q2, 4 * side, `Area = ${L} \xD7 ${B} = ${f(L * B)}.`, `Side = \u221A${f(L * B)} = ${side} cm (${sqText(side)}).`, `Perimeter = 4 \xD7 ${side} = ${4 * side} cm.`);
    }
    throw new Error("diagonals: no equal-area pair");
  }
  const [x, y, z] = rng.pick(RIGHT);
  const P4 = 2 * (x + y);
  ensure(x * y === ((P4 / 2) ** 2 - z * z) / 2, "perimeter-diagonal mismatch");
  const q = nq(rng, TOPIC6, `The perimeter of a rectangle is ${P4} cm and its diagonal is ${z} cm. What is its area (in cm\xB2)?`, x * y, [(P4 / 2) ** 2 - z * z, x + y, x * y / 2, x * y + x], `l + b = ${P4}/2 = ${P4 / 2}; l\xB2 + b\xB2 = ${z}\xB2 = ${z * z}.
2lb = (l + b)\xB2 \u2212 (l\xB2 + b\xB2) = ${(P4 / 2) ** 2} \u2212 ${z * z} = ${(P4 / 2) ** 2 - z * z}.
Area = lb = ${x * y} cm\xB2.`, { post: " cm\xB2" });
  const semi = P4 / 2;
  const area = (semi * semi - z * z) / 2;
  return withSc(q, area, `l + b = ${P4}/2 = ${semi} and l\xB2 + b\xB2 = diagonal\xB2 = ${z}\xB2 = ${z * z}.`, `2lb = (l + b)\xB2 \u2212 (l\xB2 + b\xB2) = ${f(semi * semi)} \u2212 ${f(z * z)} = ${f(semi * semi - z * z)}.`, `Area = lb = ${f(semi * semi - z * z)}/2 = ${f(area)} cm\xB2.`);
}
function circleMore(rng, d) {
  const form = rng.int(0, d === "hard" ? 5 : 3);
  if (form === 0) {
    for (let tries = 0; tries < 100; tries++) {
      const p = rng.int(1, 8);
      const qn = rng.int(2, 9);
      if (p >= qn || gcd2(p, qn) !== 1) continue;
      const noun = rng.pick(["radii", "diameters", "circumferences"]);
      const correct = `${p * p} : ${qn * qn}`;
      const q2 = strQ(rng, { topic: TOPIC6, stem: `The ${noun} of two circles are in the ratio ${p} : ${qn}. What is the ratio of their areas?`, correct, wrong: [`${p} : ${qn}`, `${qn * qn} : ${p * p}`, `${p * p} : ${qn}`, `${p} : ${qn * qn}`, `${p ** 3} : ${qn ** 3}`, ratioStr(p * 2, qn * 3)], why: `Area \u221D (radius)\xB2, and diameters and circumferences are in the same ratio as radii.
Areas = ${p}\xB2 : ${qn}\xB2 = ${correct}.`, none: 0 });
      return withSc(q2, correct, `Area depends on the radius squared; radii, diameters and circumferences all share the same ratio ${p} : ${qn}.`, `Ratio of areas = ${p}\xB2 : ${qn}\xB2 = ${p * p} : ${qn * qn}.`);
    }
    throw new Error("circle ratio: no pair");
  }
  if (form === 1) {
    const s = rng.pick([7, 14, 28, 42, 56, 70, 21, 35]);
    const area2 = 11 * s * s / 14;
    ensure(Math.abs(area2 - 22 / 7 * (s / 2) ** 2) < 1e-9, "inscribed circle mismatch");
    const q2 = nq(rng, TOPIC6, `A circle is inscribed in a square of side ${s} cm. What is the area of the circle (in cm\xB2)? ${PI_NOTE2}`, area2, [s * s, 22 / 7 * s * s, area2 * 2, 44 / 7 * (s / 2)], `Diameter of the circle = side of the square = ${s} cm, so r = ${s / 2} cm.
Area = \u03C0r\xB2 = 22/7 \xD7 ${s / 2}\xB2 = ${area2} cm\xB2.`, { post: " cm\xB2" });
    const r2 = s / 2;
    const a = pi(r2 * r2);
    return withSc(q2, a.v, `The circle touches all four sides: diameter = side = ${s}, so r = ${f(r2)} cm.`, `Area = \u03C0r\xB2 = 22/7 \xD7 ${f(r2)} \xD7 ${f(r2)} = ${a.t} cm\xB2.`);
  }
  if (form === 2) {
    const s = rng.pick([7, 14, 28, 42, 56, 21, 35]);
    const left = 3 * s * s / 14;
    ensure(Math.abs(left - (s * s - 22 / 7 * (s / 2) ** 2)) < 1e-9, "sheet left over mismatch");
    const q2 = nq(rng, TOPIC6, `A circle of the largest possible size is cut out of a square sheet of side ${s} cm. What is the area of the sheet left over (in cm\xB2)? ${PI_NOTE2}`, left, [11 * s * s / 14, s * s, left * 2, s * s - 22 / 7 * s], `Largest circle has diameter ${s} cm, r = ${s / 2} cm.
Circle = 22/7 \xD7 ${s / 2}\xB2 = ${11 * s * s / 14} cm\xB2.
Left over = ${s * s} \u2212 ${11 * s * s / 14} = ${left} cm\xB2.`, { post: " cm\xB2" });
    const r2 = s / 2;
    const circle = 22 * r2 * r2 / 7;
    return withSc(q2, s * s - circle, `Sheet = ${s}\xB2 = ${f(s * s)}. The largest circle has radius ${f(r2)}: 22 \xD7 ${f(r2 / 7)} \xD7 ${f(r2)} = ${f(circle)}.`, `Left over = ${f(s * s)} \u2212 ${f(circle)} = ${f(s * s - circle)} cm\xB2.`, `Shortcut: left over = (1 \u2212 11/14) of the square = 3/14 \xD7 ${f(s * s)} = ${f(3 * s * s / 14)}.`);
  }
  if (form === 3) {
    const r2 = rng.pick([3.5, 7, 10.5, 14, 17.5, 21, 28, 35, 42]);
    const A = 22 * r2 * r2 / 7;
    const C = 44 * r2 / 7;
    ensure(Math.abs(C - 2 * (22 / 7) * r2) < 1e-9, "circumference mismatch");
    const q2 = nq(rng, TOPIC6, `The area of a circle is ${f(A).replace(/,/g, "")} cm\xB2. What is its circumference (in cm)? ${PI_NOTE2}`, C, [A / 2, 2 * A / 7, r2 * 2, C + 22], `\u03C0r\xB2 = ${A} \u21D2 r\xB2 = ${A} \xD7 7/22 = ${r2 * r2} \u21D2 r = ${r2} cm.
Circumference = 2\u03C0r = 44/7 \xD7 ${r2} = ${C} cm.`, { post: " cm" });
    const r22 = A * 7 / 22;
    const rad2 = Math.sqrt(r22);
    return withSc(q2, 44 * rad2 / 7, `\u03C0r\xB2 = ${f(A)}, so r\xB2 = ${f(A)} \xD7 7/22 = ${f(r22)}.`, `r = \u221A${f(r22)} = ${f(rad2)} cm.`, `Circumference = 2\u03C0r = 44 \xD7 ${f(rad2 / 7)} = ${f(44 * rad2 / 7)} cm.`);
  }
  if (form === 4) {
    const k2 = rng.int(1, 8);
    const r2 = 7 * k2;
    const side2 = 11 * k2;
    ensure(4 * side2 === 44 * r2 / 7, "wire mismatch");
    const q2 = nq(rng, TOPIC6, `A wire in the shape of a circle of radius ${r2} cm is bent into a square. What is the side of the square (in cm)? ${PI_NOTE2}`, side2, [r2 * 2, 22 * r2 / 7, 44 * r2 / 7, side2 + 4], `Length of wire = 2\u03C0r = 44/7 \xD7 ${r2} = ${44 * r2 / 7} cm.
Side of square = ${44 * r2 / 7}/4 = ${side2} cm.`, { post: " cm" });
    const wire2 = 44 * r2 / 7;
    return withSc(q2, wire2 / 4, `The wire's length is the circle's circumference: 2\u03C0r = 44 \xD7 ${r2 / 7} = ${f(wire2)} cm.`, `Square's perimeter is the same, so side = ${f(wire2)} \xF7 4 = ${f(wire2 / 4)} cm.`);
  }
  const k = rng.int(1, 8);
  const side = 11 * k;
  const r = 7 * k;
  const area = 22 * r * r / 7;
  ensure(Math.abs(2 * (22 / 7) * r - 4 * side) < 1e-9, "wire to circle mismatch");
  const q = nq(rng, TOPIC6, `A wire in the shape of a square of side ${side} cm is bent into a circle. What is the area of the circle (in cm\xB2)? ${PI_NOTE2}`, area, [side * side, r * r, 154 * k, area + 22], `Wire length = 4 \xD7 ${side} = ${4 * side} cm = 2\u03C0r \u21D2 r = ${4 * side} \xD7 7/44 = ${r} cm.
Area = 22/7 \xD7 ${r}\xB2 = ${area} cm\xB2.`, { post: " cm\xB2" });
  const wire = 4 * side;
  const rad = wire * 7 / 44;
  return withSc(q, 22 * rad * rad / 7, `Wire = 4 \xD7 ${side} = ${wire} cm = circumference, so 2\u03C0r = ${wire}.`, `r = ${wire} \xD7 7/44 = ${f(wire / 44)} \xD7 7 = ${f(rad)} cm.`, `Area = \u03C0r\xB2 = 22 \xD7 ${f(rad / 7)} \xD7 ${f(rad)} = ${f(22 * rad * rad / 7)} cm\xB2.`);
}
var MENS_TEMPLATES = [
  { name: "mn2-cube", gen: (r) => cube(r) },
  { name: "mn2-room", gen: (r) => room(r) },
  { name: "mn2-wheel", gen: (r) => wheel(r) },
  { name: "mn2-percentchange", gen: percentChange },
  { name: "mn2-heron", gen: (r) => heron(r) },
  { name: "mn2-diagonals", gen: diagonals },
  { name: "mn2-circlemore", gen: circleMore }
];

// src/lib/arithmetic/groups/mensNumberNumRules.ts
function powerCycle(base, m) {
  const seq2 = [];
  const seen = /* @__PURE__ */ new Map();
  let cur = 1;
  for (let k = 1; k <= m + 2; k++) {
    cur = cur * base % m;
    const at = seen.get(cur);
    if (at !== void 0) return { seq: seq2, start: at, len: k - at };
    seen.set(cur, k);
    seq2.push(cur);
  }
  return { seq: seq2, start: 1, len: seq2.length };
}
function cycleValue(base, e, m) {
  const cyc = powerCycle(base, m);
  const pos = e <= cyc.seq.length && e < cyc.start + cyc.len ? e : cyc.start + (e - cyc.start) % cyc.len;
  return { v: cyc.seq[pos - 1], cyc, pos };
}
var joinLcm = (nums) => lcmFactors(nums);
var NUM_RULES = {
  "ns-consecutive": [
    {
      re: /consecutive/,
      make: (n, stem) => {
        const multiples = /multiples of/.test(stem);
        const cnt = n[0];
        const step = multiples ? n[1] : /even|odd/.test(stem) ? 2 : 1;
        const S = n[multiples ? 2 : 1];
        const largest = /largest/.test(stem);
        const avg = S / cnt;
        const half = step * (cnt - 1) / 2;
        const v = largest ? avg + half : avg - half;
        return sc(v, `Average = ${f(S)} \xF7 ${cnt} = ${f(avg)}${cnt % 2 === 1 ? ", the middle number" : ", halfway between the two middle numbers"}.`, `The numbers are ${step} apart: ${cnt - 1} gaps \xD7 ${step}, half of that = ${f(half)} from the average to each end.`, `${largest ? "Largest" : "Smallest"} = ${f(avg)} ${largest ? "+" : "\u2212"} ${f(half)} = ${f(v)}.`);
      }
    }
  ],
  "ns-digits": [
    {
      re: /reversing its digits/,
      make: ([S, diff]) => {
        const d = diff / 9;
        const x = (S + d) / 2;
        const y = (S - d) / 2;
        return sc(10 * x + y, `Original \u2212 reversed = 9 \xD7 (tens \u2212 units) = ${diff}, so tens \u2212 units = ${diff}/9 = ${d}.`, `Tens + units = ${S}, tens \u2212 units = ${d}: tens = (${S} + ${d})/2 = ${x}, units = ${y}.`, `Number = ${x}${y}.`);
      }
    },
    {
      re: /product of the digits/,
      make: ([S, d]) => {
        const x = (S + d) / 2;
        const y = (S - d) / 2;
        return sc(x * y, `Sum ${S} and difference ${d}: larger digit = (${S} + ${d})/2 = ${x}, smaller = (${S} \u2212 ${d})/2 = ${y}.`, `Product = ${x} \xD7 ${y} = ${x * y}.`);
      }
    }
  ],
  "ns-remainders": [
    {
      re: /When a number is divided by .* the remainder is/,
      make: ([big2, rem, small]) => sc(rem % small, `${small} divides ${big2}, so the remainder ${rem} can be reduced further by ${small}.`, `${rem} = ${Math.floor(rem / small)} \xD7 ${small} + ${rem % small}, so the remainder is ${rem % small}.`)
    },
    {
      re: /when their sum is divided/,
      make: ([m, r1, r2]) => sc((r1 + r2) % m, `Remainder of a sum = remainder of (sum of the remainders): ${r1} + ${r2} = ${r1 + r2}.`, `${r1 + r2} \xF7 ${m} leaves ${(r1 + r2) % m}.`)
    },
    {
      re: /when their product is divided/,
      make: ([m, r1, r2]) => sc(r1 * r2 % m, `Remainder of a product = remainder of (product of the remainders): ${r1} \xD7 ${r2} = ${r1 * r2}.`, `${r1 * r2} \xF7 ${m} leaves ${r1 * r2 % m}.`)
    }
  ],
  "ns-count": [
    {
      re: /divisible by both/,
      make: ([lo, hi, a, b]) => {
        const L = lcm2(a, b);
        const m = multiplesBetween(lo, hi, L);
        return sc(m.count, `Divisible by both ${a} and ${b} means divisible by their LCM = ${L}.`, `First multiple of ${L} above ${lo} is ${m.first}; last below ${hi} is ${m.last}.`, `Count = (${m.last} \u2212 ${m.first}) \xF7 ${L} + 1 = ${m.count}.`);
      }
    },
    {
      re: /but not by/,
      make: ([lo, hi, a, b]) => {
        const L = lcm2(a, b);
        const ma = multiplesBetween(lo, hi, a);
        const ml = multiplesBetween(lo, hi, L);
        return sc(ma.count - ml.count, `Multiples of ${a} between ${lo} and ${hi}: from ${ma.first} to ${ma.last}, (${ma.last} \u2212 ${ma.first}) \xF7 ${a} + 1 = ${ma.count}.`, `Those that are also multiples of ${b} are multiples of LCM = ${L}: ${ml.count ? `${ml.first} to ${ml.last}, so ${ml.count}` : "none"}.`, `Required = ${ma.count} \u2212 ${ml.count} = ${ma.count - ml.count}.`);
      }
    },
    {
      re: /divisible by \d+\?$/,
      make: ([lo, hi, a]) => {
        const m = multiplesBetween(lo, hi, a);
        return sc(m.count, `First multiple of ${a} above ${lo} is ${m.first}; last below ${hi} is ${m.last}.`, `Count = (${m.last} \u2212 ${m.first}) \xF7 ${a} + 1 = ${m.count}.`);
      }
    }
  ],
  "ns-hcflcm": [
    {
      re: /The HCF and LCM of two numbers are/,
      make: ([h, L, x]) => sc(h * L / x, `Product of the two numbers = HCF \xD7 LCM = ${h} \xD7 ${f(L)} = ${f(h * L)}.`, `Other number = ${f(h * L)} \xF7 ${x} = ${f(h * L / x)}.`)
    },
    {
      re: /If the numbers are in the ratio/,
      make: ([L, h, p, q]) => sc(h * Math.max(p, q), `Numbers = ${p}k and ${q}k with k = HCF = ${h}.`, `Check with the LCM: ${h} \xD7 ${p} \xD7 ${q} = ${f(h * p * q)} = ${f(L)}.`, `Larger number = ${Math.max(p, q)} \xD7 ${h} = ${h * Math.max(p, q)}.`)
    },
    {
      re: /The product of two numbers is/,
      make: ([P4, h]) => sc(P4 / h, `HCF \xD7 LCM = product of the two numbers.`, `LCM = ${f(P4)} \xF7 ${h} = ${f(P4 / h)}.`)
    }
  ],
  "ns-hcfremainder": [
    {
      re: /leaving a remainder of/,
      make: ([x, y, r]) => {
        const e = euclid(x - r, y - r);
        return sc(e.hcf, `Take the remainder away first: ${x} \u2212 ${r} = ${x - r} and ${y} \u2212 ${r} = ${y - r}.`, `The required number is their HCF. Division steps: ${e.text}.`, `HCF = ${e.hcf} (bigger than the remainder ${r}, as it must be).`);
      }
    },
    {
      re: /leaving remainders/,
      make: ([x, y, r1, r2]) => {
        const e = euclid(x - r1, y - r2);
        return sc(e.hcf, `Remove each remainder: ${x} \u2212 ${r1} = ${x - r1} and ${y} \u2212 ${r2} = ${y - r2}.`, `The required number is their HCF. Division steps: ${e.text}.`, `HCF = ${e.hcf}.`);
      }
    }
  ],
  "ns-lcmremainder": [
    {
      re: /must be added to/,
      make: ([x, ...nums]) => {
        const l = joinLcm(nums);
        const rem = x % l.L;
        return sc((l.L - rem) % l.L, l.text + ".", `${f(x)} \xF7 ${l.L} leaves ${rem}.`, `Number to add = ${l.L} \u2212 ${rem} = ${l.L - rem}.`);
      }
    },
    {
      re: /leaves a remainder of/,
      make: (n) => {
        const nums = n.slice(1, -1);
        const r = n[n.length - 1];
        const l = joinLcm(nums);
        const lo = 100;
        const k = Math.ceil((lo - r) / l.L);
        return sc(l.L * k + r, l.text + ".", `The numbers are LCM \xD7 k + ${r} = ${l.L}k + ${r}. Smallest 3-digit one: ${l.L} \xD7 ${k} + ${r}.`, `${l.L * k} + ${r} = ${l.L * k + r}.`);
      }
    },
    {
      re: /exactly divisible by/,
      make: (n) => {
        const dgt = n[0];
        const nums = n.slice(1);
        const l = joinLcm(nums);
        const lo = 10 ** (dgt - 1);
        const rem = lo % l.L;
        const v = Math.ceil(lo / l.L) * l.L;
        return sc(v, l.text + ".", `Smallest ${dgt}-digit number is ${f(lo)}; ${f(lo)} \xF7 ${l.L} leaves ${rem}.`, rem === 0 ? `${f(lo)} is already a multiple, so the answer is ${f(v)}.` : `Add the shortfall: ${f(lo)} + (${l.L} \u2212 ${rem}) = ${f(v)}.`);
      }
    }
  ],
  "ns-bells": [
    {
      re: /after how many minutes/,
      make: (n) => {
        const nums = n.slice(0, 3);
        const l = joinLcm(nums);
        return sc(l.L, `They toll together again after the LCM of the intervals.`, l.text + " minutes.");
      }
    },
    {
      re: /How many times will they toll together/,
      make: (n) => {
        const nums = n.slice(0, 3);
        const hours = n[3];
        const l = joinLcm(nums);
        const total2 = hours * 60;
        const times = Math.floor(total2 / l.L) + 1;
        return sc(times, l.text + " minutes.", `${hours} hours = ${total2} minutes; ${total2} \xF7 ${l.L} = ${Math.floor(total2 / l.L)} full gaps (remainder ${total2 % l.L}).`, `Add the toll at the start: ${Math.floor(total2 / l.L)} + 1 = ${times}.`);
      }
    }
  ],
  "ns-perfectsquare": [
    {
      re: /must be added to/,
      make: ([n]) => {
        const root = Math.floor(Math.sqrt(n));
        const next = (root + 1) ** 2;
        return sc(next - n, `${n} lies between ${root}\xB2 = ${f(root * root)} and ${root + 1}\xB2 = ${f(next)}.`, `To reach the next square: ${f(next)} \u2212 ${n} = ${next - n}.`);
      }
    },
    {
      re: /must be subtracted from/,
      make: ([n]) => {
        const root = Math.floor(Math.sqrt(n));
        return sc(n - root * root, `${n} lies between ${root}\xB2 = ${f(root * root)} and ${root + 1}\xB2 = ${f((root + 1) ** 2)}.`, `Drop back to the square below: ${n} \u2212 ${f(root * root)} = ${n - root * root}.`);
      }
    }
  ],
  "ns-factors": [
    {
      re: /How many factors/,
      make: ([n]) => {
        const fa = factorize(n);
        const cnt = fa.reduce((a, [, e]) => a * (e + 1), 1);
        return sc(cnt, `Prime factors: ${n} = ${factorText(n)}.`, `Add 1 to each power and multiply: ${fa.map(([, e]) => `(${e} + 1)`).join(" \xD7 ")} = ${cnt}.`);
      }
    },
    {
      re: /How many odd factors/,
      make: ([n]) => {
        const fa = factorize(n);
        const odd = fa.filter(([p]) => p !== 2);
        const cnt = odd.reduce((a, [, e]) => a * (e + 1), 1);
        return sc(cnt, `Prime factors: ${n} = ${factorText(n)}.`, `Odd factors use no 2s, so ignore the power of 2.`, `Odd factors = ${odd.length ? odd.map(([p, e]) => `(${e} + 1) for ${p}${e > 1 ? sup(e) : ""}`).join(" \xD7 ") : "1"} = ${cnt}.`);
      }
    }
  ],
  "ns-unitdigit": [
    {
      re: /unit digit of/,
      make: ([b, e]) => {
        const d = b % 10;
        const c = cycleValue(d, e, 10);
        const cycle = c.cyc.seq.slice(c.cyc.start - 1);
        const lead = c.cyc.seq.slice(0, c.cyc.start - 1);
        const all = [...lead, ...cycle];
        return sc(c.v, `Only the last digit ${d} of ${b} matters. Its powers end in ${all.join(", ")}${c.cyc.len > 1 ? `, repeating every ${c.cyc.len}` : " forever"}.`, c.cyc.len > 1 ? `${e} \xF7 ${c.cyc.len} leaves remainder ${e % c.cyc.len}, so take the ${e % c.cyc.len === 0 ? `last (${c.cyc.len}th)` : `${e % c.cyc.len}${["th", "st", "nd", "rd"][e % c.cyc.len] ?? "th"}`} in the cycle.` : `The cycle has length 1, so every power ends in ${c.v}.`, `Unit digit = ${c.v}.`);
      }
    },
    {
      re: /remainder when .*\^.* is divided by/,
      make: ([b, e, m]) => {
        const c = cycleValue(b, e, m);
        return sc(c.v, `Powers of ${b} leave remainders ${c.cyc.seq.join(", ")} when divided by ${m}, then repeat (cycle of ${c.cyc.len}).`, `${e} \xF7 ${c.cyc.len} leaves remainder ${e % c.cyc.len}, so use the ${e % c.cyc.len === 0 ? "last" : `${e % c.cyc.len}${["th", "st", "nd", "rd"][e % c.cyc.len] ?? "th"}`} one in the cycle.`, `Remainder = ${c.v}.`);
      }
    }
  ],
  "ns-trailingzeros": [
    {
      re: /zeros are there at the end of/,
      make: ([n]) => {
        const terms = [];
        for (let p = 5; p <= n; p *= 5) terms.push(Math.floor(n / p));
        const v = terms.reduce((a, b) => a + b, 0);
        return sc(v, `Each trailing zero needs a 2 and a 5; there are plenty of 2s, so count the 5s in ${n}!.`, `${[...terms.keys()].map((i) => `${n} \xF7 ${5 ** (i + 1)} = ${terms[i]}`).join(", ")} (ignore remainders).`, `Zeros = ${terms.join(" + ")} = ${v}.`);
      }
    }
  ],
  "ns-sumdiffsq": [
    {
      re: /difference of their squares is .* What is the larger/,
      make: ([S, D]) => {
        const d = D / S;
        return sc((S + d) / 2, `x\xB2 \u2212 y\xB2 = (x + y)(x \u2212 y), so x \u2212 y = ${f(D)} \xF7 ${S} = ${f(d)}.`, `Larger = (sum + difference)/2 = (${S} + ${f(d)})/2 = ${f((S + d) / 2)}.`);
      }
    },
    {
      re: /and their difference is/,
      make: ([S, d]) => sc(S * d, `x\xB2 \u2212 y\xB2 = (x + y)(x \u2212 y) = sum \xD7 difference.`, `${S} \xD7 ${d} = ${f(S * d)}.`)
    }
  ]
};

// src/lib/arithmetic/groups/mensNumberNumTemplates.ts
var NS = "number-system";
var gcdAll = (xs) => xs.reduce(gcd2, 0);
var lcmAll3 = (xs) => xs.reduce(lcm2, 1);
var fr = (n, d) => {
  const g = gcd2(n, d);
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
function missingDigit(rng) {
  const form = rng.int(0, 4);
  const len = rng.int(4, 6);
  const ds = Array.from({ length: len }, (_, i) => rng.int(i === 0 ? 1 : 0, 9));
  if (form <= 2) {
    const p = rng.int(1, len - 1);
    const rest = ds.map((d, i) => i === p ? -1 : d);
    const text = rest.map((d) => d < 0 ? "*" : String(d)).join("");
    const known = rest.filter((d) => d >= 0);
    const S = known.reduce((a, b) => a + b, 0);
    const withDigit = (d) => Number(rest.map((x) => x < 0 ? d : x).join(""));
    if (form === 0) {
      const m = S % 3;
      need(m !== 0, "digit sum already a multiple of 3");
      const smallest = rng.chance(0.5);
      const works = [...Array(10).keys()].filter((d) => withDigit(d) % 3 === 0);
      ensure(JSON.stringify(works) === JSON.stringify([...Array(10).keys()].filter((d) => (S + d) % 3 === 0)), "missing digit (3): digit-sum rule disagrees with brute force");
      const ans = smallest ? works[0] : works[works.length - 1];
      const q3 = nq(rng, NS, `What is the ${smallest ? "smallest" : "largest"} digit that can replace * in the number ${text} so that it is divisible by 3?`, ans, [(ans + 1) % 10, (ans + 3) % 10, 9 - ans, S % 3].filter((x) => x > 0 && x !== ans), `Digit sum = ${S} + * must be a multiple of 3.
Digits that work: ${[...Array(10).keys()].filter((d) => (S + d) % 3 === 0).join(", ")}; the ${smallest ? "smallest" : "largest"} is ${ans}.`, { sort: "asc" });
      const worksDigits = [...Array(10).keys()].filter((d) => (S + d) % 3 === 0);
      return withSc(q3, smallest ? worksDigits[0] : worksDigits[worksDigits.length - 1], `Divisible by 3 means the digit sum is a multiple of 3. Known digits add to ${known.join(" + ")} = ${S}.`, `${S} + * must be in the 3 table: * can be ${worksDigits.join(", ")}.`, `The ${smallest ? "smallest" : "largest"} digit is ${smallest ? worksDigits[0] : worksDigits[worksDigits.length - 1]}.`);
    }
    if (form === 1) {
      need(S % 9 !== 0, "digit sum already a multiple of 9");
      const ans = 9 - S % 9;
      ensure(withDigit(ans) % 9 === 0 && [...Array(10).keys()].filter((d) => withDigit(d) % 9 === 0).length === 1, "missing digit (9) mismatch");
      const q3 = nq(rng, NS, `What digit should replace * in the number ${text} so that it is divisible by 9?`, ans, [S % 9, (ans + 1) % 10, (ans + 3) % 10, 9 - ans].filter((x) => x > 0 && x !== ans), `Digit sum = ${S} + * must be a multiple of 9.
${S} leaves ${S % 9} when divided by 9, so * = 9 \u2212 ${S % 9} = ${ans}.`, { sort: "asc" });
      const next = Math.ceil(S / 9) * 9;
      return withSc(q3, next - S, `Divisible by 9 means the digit sum is a multiple of 9. Known digits add to ${known.join(" + ")} = ${S}.`, `The next multiple of 9 is ${next}, so * = ${next} \u2212 ${S} = ${next - S}.`);
    }
    const fromRight2 = [...rest].reverse();
    const star = fromRight2.indexOf(-1);
    const A2 = fromRight2.filter((d, i) => i % 2 === 0 && d >= 0).reduce((a, b) => a + b, 0);
    const B2 = fromRight2.filter((d, i) => i % 2 === 1 && d >= 0).reduce((a, b) => a + b, 0);
    const starOdd = star % 2 === 0;
    const need11 = starOdd ? ((B2 - A2) % 11 + 11) % 11 : ((A2 - B2) % 11 + 11) % 11;
    need(need11 > 0 && need11 <= 9, "no single digit for 11");
    const ok = [...Array(10).keys()].filter((d) => withDigit(d) % 11 === 0);
    ensure(ok.length === 1 && ok[0] === need11, "missing digit (11) mismatch");
    const q2 = nq(rng, NS, `What digit should replace * in the number ${text} so that it is divisible by 11?`, need11, [(need11 + 1) % 10, (need11 + 2) % 10, 11 - need11 > 0 && 11 - need11 < 10 ? 11 - need11 : need11 + 3, A2 % 10].filter((x) => x > 0 && x !== need11), `Sum of digits at odd places (from the right) \u2212 sum at even places must be 0 or a multiple of 11.
Odd places = ${A2}${starOdd ? " + *" : ""}, even places = ${B2}${starOdd ? "" : " + *"}.
* = ${need11}.`, { sort: "asc" });
    const sumOdd = `${A2}${starOdd ? " + *" : ""}`;
    const sumEven = `${B2}${starOdd ? "" : " + *"}`;
    return withSc(q2, need11, `Divisible by 11: (sum of digits at odd places) \u2212 (sum at even places) = 0 or \xB111. Count places from the right.`, `Odd places (1st, 3rd, 5th): ${sumOdd}. Even places (2nd, 4th, 6th): ${sumEven}.`, starOdd ? `${A2} + * \u2212 ${B2} must be 0 or 11: * = ${B2} \u2212 ${A2} = ${B2 - A2}${B2 - A2 < 0 ? `, add 11 = ${need11}` : ""}.` : `${A2} \u2212 (${B2} + *) must be 0 or 11: * = ${A2} \u2212 ${B2} = ${A2 - B2}${A2 - B2 < 0 ? `, add 11 = ${need11}` : ""}.`);
  }
  const N = Number(ds.join(""));
  if (form === 3) {
    const S = digitsOf(N).reduce((a, b) => a + b, 0);
    need(S % 9 !== 0, "already a multiple of 9");
    const ans = 9 - N % 9;
    ensure((N + ans) % 9 === 0 && N % 9 === S % 9, "add-to-9 mismatch");
    const q2 = nq(rng, NS, `What is the smallest number that can be added to ${N} to make it a multiple of 9?`, ans, [N % 9, ans + 1, ans + 9 > 0 ? 9 - ans : ans + 2, ans + 2].filter((x) => x > 0 && x !== ans), `A number leaves the same remainder as its digit sum when divided by 9.
Digit sum = ${S}, remainder = ${S % 9}.
Number to add = 9 \u2212 ${S % 9} = ${ans}.`);
    return withSc(q2, 9 - S % 9, `A number and its digit sum leave the same remainder on division by 9: ${digitsOf(N).join(" + ")} = ${S}.`, `${S} \xF7 9 leaves ${S % 9}, so add 9 \u2212 ${S % 9} = ${9 - S % 9}.`);
  }
  const fromRight = digitsOf(N).reverse();
  const A = fromRight.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);
  const B = fromRight.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0);
  const rem = N % 11;
  need(rem > 0, "already a multiple of 11");
  ensure(((A - B) % 11 + 11) % 11 === rem, "alternating-sum remainder mismatch");
  const q = nq(rng, NS, `What is the smallest number that must be subtracted from ${N} to leave a multiple of 11?`, rem, [11 - rem, rem + 1, A - B > 0 ? A - B : B - A, rem + 11].filter((x) => x > 0 && x !== rem), `Alternate-digit sum from the right: odd places ${A}, even places ${B}.
${A} \u2212 ${B} = ${A - B}, which leaves remainder ${rem} on division by 11.
Number to subtract = ${rem}.`);
  const diff = A - B;
  const r = (diff % 11 + 11) % 11;
  return withSc(q, r, `Remainder on division by 11 = (odd-place digit sum \u2212 even-place digit sum) mod 11. Places from the right.`, `Odd places: ${fromRight.filter((_, i) => i % 2 === 0).join(" + ")} = ${A}; even places: ${fromRight.filter((_, i) => i % 2 === 1).join(" + ")} = ${B}.`, `${A} \u2212 ${B} = ${diff}${diff < 0 ? `; add 11 = ${diff + 11}` : diff >= 11 ? `; remove 11s = ${r}` : ""}, so the remainder, and the number to subtract, is ${r}.`);
}
function sumSeries(rng, d) {
  const form = rng.int(0, d === "hard" ? 5 : 3);
  if (form === 0) {
    const n2 = rng.int(20, 150);
    const S2 = n2 * (n2 + 1) / 2;
    let loop2 = 0;
    for (let i = 1; i <= n2; i++) loop2 += i;
    ensure(loop2 === S2, "natural sum mismatch");
    const q2 = nq(rng, NS, `What is the sum of the first ${n2} natural numbers?`, S2, [n2 * n2, S2 + n2, n2 * (n2 + 1), S2 - n2], `Sum = n(n + 1)/2 = ${n2} \xD7 ${n2 + 1}/2 = ${S2}.`);
    return withSc(q2, S2, `Sum of the first n natural numbers = n(n + 1)/2.`, `${n2} \xD7 ${n2 + 1} \xF7 2 = ${n2 % 2 === 0 ? `${n2 / 2} \xD7 ${n2 + 1}` : `${n2} \xD7 ${(n2 + 1) / 2}`} = ${f(S2)}.`);
  }
  if (form === 1) {
    const n2 = rng.int(12, 45);
    let loop2 = 0;
    for (let i = 0; i < n2; i++) loop2 += 2 * i + 1;
    ensure(loop2 === n2 * n2, "odd sum mismatch");
    const q2 = nq(rng, NS, `What is the sum of the first ${n2} odd numbers?`, n2 * n2, [n2 * (n2 + 1), n2 * n2 - n2, n2 * n2 + n2, n2 * (n2 + 1) / 2], `The sum of the first n odd numbers is n\xB2 = ${n2}\xB2 = ${n2 * n2}.`);
    return withSc(q2, n2 * n2, `The sum of the first n odd numbers is simply n\xB2.`, `${sqText(n2)}.`);
  }
  if (form === 2) {
    const n2 = rng.int(12, 60);
    let loop2 = 0;
    for (let i = 1; i <= n2; i++) loop2 += 2 * i;
    ensure(loop2 === n2 * (n2 + 1), "even sum mismatch");
    const q2 = nq(rng, NS, `What is the sum of the first ${n2} even numbers?`, n2 * (n2 + 1), [n2 * n2, n2 * (n2 + 1) / 2, n2 * (n2 - 1), n2 * (n2 + 2)], `The sum of the first n even numbers is n(n + 1) = ${n2} \xD7 ${n2 + 1} = ${n2 * (n2 + 1)}.`);
    return withSc(q2, n2 * (n2 + 1), `The sum of the first n even numbers is n(n + 1), twice the sum of 1 to n.`, `${n2} \xD7 ${n2 + 1} = ${f(n2 * (n2 + 1))}.`);
  }
  if (form === 3) {
    const k = rng.int(3, 13);
    const N = rng.int(60, 220);
    let loop2 = 0;
    for (let i = k; i <= N; i += k) loop2 += i;
    const cnt = Math.floor(N / k);
    ensure(loop2 === k * cnt * (cnt + 1) / 2, "multiples sum mismatch");
    const q2 = nq(rng, NS, `What is the sum of all the multiples of ${k} from 1 to ${N}?`, loop2, [N * (N + 1) / 2, loop2 + k, loop2 - k, k * cnt * cnt], `Number of multiples = \u230A${N}/${k}\u230B = ${cnt}.
Sum = ${k} \xD7 (1 + 2 + \u2026 + ${cnt}) = ${k} \xD7 ${cnt} \xD7 ${cnt + 1}/2 = ${loop2}.`);
    const last = cnt * k;
    return withSc(q2, (k + last) * cnt / 2, `Multiples of ${k} up to ${N}: ${k}, ${2 * k}, \u2026, ${last} \u2014 that is \u230A${N} \xF7 ${k}\u230B = ${cnt} terms.`, `Sum = number of terms \xD7 (first + last)/2 = ${cnt} \xD7 (${k} + ${last})/2 = ${cnt} \xD7 ${f((k + last) / 2)} = ${f((k + last) * cnt / 2)}.`);
  }
  if (form === 4) {
    const n2 = rng.int(5, 20);
    let loop2 = 0;
    for (let i = 1; i <= n2; i++) loop2 += i * i;
    const S2 = n2 * (n2 + 1) * (2 * n2 + 1) / 6;
    ensure(loop2 === S2, "squares sum mismatch");
    const q2 = nq(rng, NS, `What is the sum of the squares of the first ${n2} natural numbers?`, S2, [n2 * (n2 + 1) / 2, S2 + n2 * n2, n2 * (n2 + 1) * (2 * n2 + 1) / 3, S2 - n2], `Sum = n(n + 1)(2n + 1)/6 = ${n2} \xD7 ${n2 + 1} \xD7 ${2 * n2 + 1}/6 = ${S2}.`);
    return withSc(q2, S2, `Sum of squares 1\xB2 + \u2026 + n\xB2 = n(n + 1)(2n + 1)/6.`, `${n2} \xD7 ${n2 + 1} \xD7 ${2 * n2 + 1} = ${f(n2 * (n2 + 1) * (2 * n2 + 1))}; \xF7 6 = ${f(S2)}.`);
  }
  const n = rng.int(4, 12);
  let loop = 0;
  for (let i = 1; i <= n; i++) loop += i ** 3;
  const S = (n * (n + 1) / 2) ** 2;
  ensure(loop === S, "cubes sum mismatch");
  const q = nq(rng, NS, `What is the sum of the cubes of the first ${n} natural numbers?`, S, [n * (n + 1) / 2, n * (n + 1) * (2 * n + 1) / 6, S + n ** 3, S - n], `Sum of cubes = (n(n + 1)/2)\xB2 = (${n * (n + 1) / 2})\xB2 = ${S}.`);
  const t = n * (n + 1) / 2;
  return withSc(q, t * t, `Sum of cubes 1\xB3 + \u2026 + n\xB3 = (sum of 1 to n)\xB2.`, `Sum of 1 to ${n} = ${n} \xD7 ${n + 1}/2 = ${t}.`, `Answer = ${sqText(t)}.`);
}
function divAlgo(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0) {
    const D = rng.int(12, 60);
    const Q = rng.int(15, 90);
    const R = rng.int(1, D - 1);
    const N = D * Q + R;
    ensure(Math.floor(N / D) === Q && N % D === R, "division algorithm mismatch");
    const q = nq(rng, NS, `When a number is divided by ${D}, the quotient is ${Q} and the remainder is ${R}. What is the number?`, N, [D * Q, D * Q - R, (D + Q) * R, D * Q + R + D], `Number = divisor \xD7 quotient + remainder = ${D} \xD7 ${Q} + ${R} = ${D * Q} + ${R} = ${N}.`);
    return withSc(q, D * Q + R, `Dividend = divisor \xD7 quotient + remainder.`, `${D} \xD7 ${Q} = ${f(D * Q)}; add the remainder ${R}: ${f(D * Q + R)}.`);
  }
  if (form === 1) {
    const D = rng.int(30, 999);
    const dv = rng.int(11, 99);
    const rem = D % dv;
    need(rem > 0, "already a multiple");
    const q = nq(rng, NS, `What is the smallest number that must be subtracted from ${D} so that the result is exactly divisible by ${dv}?`, rem, [dv - rem, rem + 1, Math.floor(D / dv), rem + dv], `${D} \xF7 ${dv}: ${dv} \xD7 ${Math.floor(D / dv)} = ${dv * Math.floor(D / dv)}, remainder ${rem}.
Number to subtract = remainder = ${rem}.`);
    const k = Math.floor(D / dv);
    return withSc(q, D - dv * k, `Divide: ${dv} \xD7 ${k} = ${f(dv * k)}, which is the multiple of ${dv} just below ${f(D)}.`, `Subtract that from ${f(D)}: ${f(D)} \u2212 ${f(dv * k)} = ${D - dv * k}, so ${D - dv * k} must be taken away.`);
  }
  if (form === 2) {
    const D = rng.int(120, 999);
    const dv = rng.int(11, 99);
    const rem = D % dv;
    need(rem > 0, "already a multiple");
    const q = nq(rng, NS, `What is the smallest number that must be added to ${D} so that the sum is exactly divisible by ${dv}?`, dv - rem, [rem, dv - rem + 1, dv, dv - rem - 1 > 0 ? dv - rem - 1 : dv - rem + 2], `${D} \xF7 ${dv} leaves remainder ${rem}.
Number to add = ${dv} \u2212 ${rem} = ${dv - rem}.`);
    const k = Math.floor(D / dv);
    return withSc(q, dv * (k + 1) - D, `${dv} \xD7 ${k} = ${f(dv * k)} is just below ${f(D)}, so the next multiple is ${dv} \xD7 ${k + 1} = ${f(dv * (k + 1))}.`, `Number to add = ${f(dv * (k + 1))} \u2212 ${f(D)} = ${dv * (k + 1) - D}.`);
  }
  for (let tries = 0; tries < 200; tries++) {
    const a = rng.pick([10, 5, 4, 8, 6]);
    const b = rng.pick([5, 3, 4, 6, 2]);
    const R = rng.int(4, 40);
    const D = b * R;
    if (D % a !== 0 || R >= D) continue;
    const Q = D / a;
    const N = D * Q + R;
    ensure(N % D === R && Math.floor(N / D) === Q && D === a * Q && D === b * R, "division sum mismatch");
    const q = nq(rng, NS, `In a division sum the divisor is ${a} times the quotient and ${b} times the remainder. If the remainder is ${R}, what is the dividend?`, N, [D * Q, D + Q + R, D * R, N - R], `Divisor = ${b} \xD7 ${R} = ${D}; quotient = ${D}/${a} = ${Q}.
Dividend = ${D} \xD7 ${Q} + ${R} = ${N}.`);
    return withSc(q, D * Q + R, `Divisor = ${b} \xD7 remainder = ${b} \xD7 ${R} = ${D}.`, `Quotient = divisor \xF7 ${a} = ${D} \xF7 ${a} = ${f(Q)}.`, `Dividend = divisor \xD7 quotient + remainder = ${D} \xD7 ${f(Q)} + ${R} = ${f(D * Q)} + ${R} = ${f(N)}.`);
  }
  throw new Error("divAlgo: no case");
}
function unitProduct(rng) {
  const form = rng.int(0, 3);
  const digitWrongs = (ans2) => [(ans2 + 1) % 10, (ans2 + 2) % 10, (ans2 + 5) % 10, (ans2 + 7) % 10, (ans2 + 3) % 10].filter((x) => x !== ans2);
  if (form === 0) {
    const [a2, b2, c] = [rng.int(21, 999), rng.int(21, 999), rng.int(21, 999)];
    const u = [a2, b2, c].map((x) => x % 10);
    const ans2 = u[0] * u[1] * u[2] % 10;
    need(ans2 !== 0 && u.every((x) => x > 1), "unit digit product trivial");
    ensure(Number(BigInt(a2) * BigInt(b2) * BigInt(c) % 10n) === ans2, "unit digit product mismatch");
    const q2 = nq(rng, NS, `What is the unit digit of the product ${a2} \xD7 ${b2} \xD7 ${c}?`, ans2, digitWrongs(ans2), `Only the unit digits matter: ${u[0]} \xD7 ${u[1]} \xD7 ${u[2]}.
${u[0]} \xD7 ${u[1]} = ${u[0] * u[1]}, unit digit ${u[0] * u[1] % 10}; ${u[0] * u[1] % 10} \xD7 ${u[2]} = ${u[0] * u[1] % 10 * u[2]}.
Unit digit = ${ans2}.`, { sort: "asc" });
    const p1 = u[0] * u[1] % 10;
    return withSc(q2, p1 * u[2] % 10, `The unit digit of a product depends only on the unit digits: ${u.join(", ")}.`, `${u[0]} \xD7 ${u[1]} = ${u[0] * u[1]} \u2192 unit digit ${p1}; then ${p1} \xD7 ${u[2]} = ${p1 * u[2]} \u2192 unit digit ${p1 * u[2] % 10}.`);
  }
  if (form === 1) {
    const a2 = rng.int(21, 999);
    const b2 = rng.int(21, 999);
    const c = rng.int(21, 999);
    const u = [a2, b2, c].map((x) => x % 10);
    const ans2 = (u[0] + u[1] + u[2]) % 10;
    need(ans2 !== 0, "zero unit digit");
    ensure(Number((BigInt(a2) + BigInt(b2) + BigInt(c)) % 10n) === ans2, "unit digit sum mismatch");
    const q2 = nq(rng, NS, `What is the unit digit of the sum ${a2} + ${b2} + ${c}?`, ans2, digitWrongs(ans2), `Add the unit digits only: ${u[0]} + ${u[1]} + ${u[2]} = ${u[0] + u[1] + u[2]}.
Unit digit = ${ans2}.`, { sort: "asc" });
    return withSc(q2, (u[0] + u[1] + u[2]) % 10, `Only the unit digits matter when adding: ${u.join(" + ")} = ${u[0] + u[1] + u[2]}.`, `The unit digit of ${u[0] + u[1] + u[2]} is ${(u[0] + u[1] + u[2]) % 10}.`);
  }
  const a = rng.int(2, 19);
  const b = rng.int(2, 19);
  const m = rng.int(21, 150);
  const n = rng.int(21, 150);
  const u1 = cycleValue(a % 10, m, 10);
  const u2 = cycleValue(b % 10, n, 10);
  const product = form === 2;
  const ans = product ? u1.v * u2.v % 10 : (u1.v + u2.v) % 10;
  need(ans !== 0 && a % 10 > 1 && b % 10 > 1, "zero unit digit");
  const direct2 = (x, e) => {
    let r = 1n;
    for (let i = 0; i < e; i++) r = r * BigInt(x) % 10n;
    return Number(r);
  };
  ensure((product ? direct2(a, m) * direct2(b, n) % 10 : (direct2(a, m) + direct2(b, n)) % 10) === ans, "unit digit of powers mismatch");
  const q = nq(rng, NS, `What is the unit digit of ${a}^${m} ${product ? "\xD7" : "+"} ${b}^${n}?`, ans, digitWrongs(ans), `Unit digit of ${a}^${m}: the last digit ${a % 10} repeats in cycles; ${m} \xF7 4 leaves ${m % 4}, giving ${u1.v}.
Unit digit of ${b}^${n}: ${n} \xF7 4 leaves ${n % 4}, giving ${u2.v}.
Unit digit of ${u1.v} ${product ? "\xD7" : "+"} ${u2.v} = ${ans}.`, { sort: "asc" });
  const cyc = (x, e, u) => u.cyc.len === 1 ? `last digit ${x % 10}: every power ends in ${u.v}` : `last digit ${x % 10}: powers end in ${u.cyc.seq.join(", ")} (cycle of ${u.cyc.len}); ${e} \xF7 ${u.cyc.len} leaves ${e % u.cyc.len}, so ${u.v}`;
  return withSc(q, ans, `Unit digit of ${a}^${m}: ${cyc(a, m, u1)}.`, `Unit digit of ${b}^${n}: ${cyc(b, n, u2)}.`, `${product ? `${u1.v} \xD7 ${u2.v} = ${u1.v * u2.v}` : `${u1.v} + ${u2.v} = ${u1.v + u2.v}`}, so the unit digit is ${ans}.`);
}
function powerInFactorial(rng) {
  const p = rng.pick([2, 3, 5, 7, 6, 12]);
  const n = rng.int(20, 100);
  const leg = (x) => {
    let s = 0;
    for (let k = x; k <= n; k *= x) s += Math.floor(n / k);
    return s;
  };
  const v = p === 6 ? Math.min(leg(2), leg(3)) : p === 12 ? Math.min(Math.floor(leg(2) / 2), leg(3)) : leg(p);
  let fct = 1n;
  for (let i = 2; i <= n; i++) fct *= BigInt(i);
  let cnt = 0;
  let rest = fct;
  while (rest % BigInt(p) === 0n) {
    rest /= BigInt(p);
    cnt++;
  }
  ensure(cnt === v, "power in factorial: big-integer division disagrees with the formula");
  const q = nq(rng, NS, `What is the highest power of ${p} that divides ${n}! exactly?`, v, [Math.floor(n / p), v + 1, v - 1 > 0 ? v - 1 : v + 3, n - 1, leg(p === 12 ? 2 : p === 6 ? 2 : p) + 1], `Count the factors of ${p} in ${n}! by dividing repeatedly: ${n}/${p}, ${n}/${p}\xB2, \u2026
Highest power = ${v}.`);
  const terms = (x) => {
    const t2 = [];
    for (let k = x; k <= n; k *= x) t2.push(Math.floor(n / k));
    return { t: t2, sum: t2.reduce((a, b) => a + b, 0), text: `${n} \xF7 ${x}` + t2.map((_, i) => i === 0 ? "" : `, ${n} \xF7 ${x ** (i + 1)}`).join("") };
  };
  if (p === 6 || p === 12) {
    const a = terms(2);
    const b = terms(3);
    const e2 = p === 12 ? Math.floor(a.sum / 2) : a.sum;
    const val = Math.min(e2, b.sum);
    return withSc(q, val, `${p} = ${p === 6 ? "2 \xD7 3" : "2\xB2 \xD7 3"}, so count the powers of 2 and of 3 in ${n}!; the scarcer one decides.`, `Powers of 3: ${b.t.join(" + ")} = ${b.sum}. Powers of 2: ${a.t.join(" + ")} = ${a.sum}${p === 12 ? `, and 12 needs two 2s per copy: \u230A${a.sum}/2\u230B = ${e2}` : ""}.`, `Smaller of ${e2} and ${b.sum} = ${val}.`);
  }
  const t = terms(p);
  return withSc(q, t.sum, `Highest power of ${p} in ${n}! = \u230A${n}/${p}\u230B + \u230A${n}/${p}\xB2\u230B + \u2026 (ignore remainders).`, `${t.t.map((x, i) => `\u230A${n}/${p ** (i + 1)}\u230B = ${x}`).join(", ")}.`, `Total = ${t.t.join(" + ")} = ${t.sum}.`);
}
var LCM_POOL = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 35, 36, 40, 45, 48, 50, 60];
function hcfLcmFind(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0 || form === 3 && rng.chance(0.5)) {
    for (let tries = 0; tries < 200; tries++) {
      const g = rng.int(3, 24);
      const ks = [rng.int(2, 16), rng.int(2, 16), rng.int(2, 16)];
      if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue;
      const nums = ks.map((k) => g * k).sort((x, y) => x - y);
      let best = 0;
      for (let c = nums[0]; c >= 1; c--) if (nums.every((x) => x % c === 0)) {
        best = c;
        break;
      }
      ensure(best === g, "HCF of three: brute force disagrees");
      const wording = rng.pick([`What is the HCF of ${nums[0]}, ${nums[1]} and ${nums[2]}?`, `What is the greatest number that exactly divides ${nums[0]}, ${nums[1]} and ${nums[2]}?`]);
      const q = nq(rng, NS, wording, g, [g * 2, g + 2, nums[0] - nums[1] > 0 ? nums[0] - nums[1] : nums[1] - nums[0], g - 1 > 0 ? g - 1 : g + 3], `Prime factors of each number; the HCF takes the common primes with the lowest powers.
HCF = ${g}.`);
      const h = hcfFactors(nums);
      return withSc(q, h.H, h.text + ".", `Check with the differences: ${nums[1]} \u2212 ${nums[0]} = ${nums[1] - nums[0]} and ${nums[2]} \u2212 ${nums[1]} = ${nums[2] - nums[1]}; the HCF divides both.`);
    }
    throw new Error("hcfLcmFind: no HCF set");
  }
  if (form === 1 || form === 3) {
    for (let tries = 0; tries < 200; tries++) {
      const nums = rng.sample(LCM_POOL, 3).sort((x, y) => x - y);
      const L = lcmAll3(nums);
      if (L > 1500) continue;
      let loopL = nums[2];
      while (!nums.every((x) => loopL % x === 0)) loopL += nums[2];
      ensure(loopL === L, "LCM of three: brute force disagrees");
      const wording = rng.pick([`What is the LCM of ${nums[0]}, ${nums[1]} and ${nums[2]}?`, `What is the least number that is exactly divisible by ${nums[0]}, ${nums[1]} and ${nums[2]}?`]);
      const q = nq(rng, NS, wording, L, [nums[0] * nums[1] * nums[2], L / 2, L * 2, nums[2] * 2], `Prime factors of each number; the LCM takes every prime with its highest power.
LCM = ${L}.`);
      const l = lcmFactors(nums);
      return withSc(q, l.L, l.text + ".", `Check: ${l.L} \xF7 ${nums[0]} = ${f(l.L / nums[0])}, ${l.L} \xF7 ${nums[1]} = ${f(l.L / nums[1])}, ${l.L} \xF7 ${nums[2]} = ${f(l.L / nums[2])}, all whole numbers.`);
    }
    throw new Error("hcfLcmFind: no LCM set");
  }
  for (let tries = 0; tries < 200; tries++) {
    const h = rng.int(2, 15);
    const p = rng.int(2, 12);
    const qn = rng.int(2, 12);
    if (gcd2(p, qn) !== 1 || p === qn) continue;
    const a = h * p;
    const b = h * qn;
    const L = h * p * qn;
    ensure(gcd2(a, b) === h && lcm2(a, b) === L, "sum of HCF and LCM identities");
    const [x, y] = a < b ? [a, b] : [b, a];
    const q = nq(rng, NS, `What is the sum of the HCF and the LCM of ${x} and ${y}?`, h + L, [L, h * L, h + h * L, L - h], `HCF = ${h} and LCM = ${x} \xD7 ${y}/${h} = ${L}.
Sum = ${h} + ${L} = ${h + L}.`);
    const e = euclid(x, y);
    const lc = x * y / e.hcf;
    return withSc(q, e.hcf + lc, `HCF by division: ${e.text}, so HCF = ${e.hcf}.`, `LCM = product \xF7 HCF = ${x} \xD7 ${y} \xF7 ${e.hcf} = ${f(x * y)} \xF7 ${e.hcf} = ${f(lc)}.`, `Sum = ${e.hcf} + ${f(lc)} = ${f(e.hcf + lc)}.`);
  }
  throw new Error("hcfLcmFind: no pair");
}
function hcfLcmFractions(rng) {
  const form = rng.int(0, 3);
  if (form <= 1) {
    for (let tries = 0; tries < 300; tries++) {
      const dens = [rng.int(2, 15), rng.int(2, 15), rng.int(2, 15)];
      const nums = [rng.int(1, 18), rng.int(1, 18), rng.int(1, 18)];
      if (nums.some((n, i) => gcd2(n, dens[i]) !== 1 || n === dens[i])) continue;
      if (new Set(nums.map((n, i) => `${n}/${dens[i]}`)).size < 3) continue;
      const hcfN = gcdAll(nums);
      const lcmN = lcmAll3(nums);
      const hcfD = gcdAll(dens);
      const lcmD = lcmAll3(dens);
      need(lcmN <= 400 && lcmD <= 400, "too large");
      const list2 = nums.map((n, i) => `${n}/${dens[i]}`);
      const isHcf = form === 0;
      const correct = isHcf ? fr(hcfN, lcmD) : fr(lcmN, hcfD);
      if (isHcf) ensure(nums.every((n, i) => n * lcmD % (dens[i] * hcfN) === 0), "fraction HCF does not go into every fraction a whole number of times");
      else ensure(nums.every((n, i) => lcmN * dens[i] % (hcfD * n) === 0), "fraction LCM is not a whole-number multiple of every fraction");
      const wrong = [isHcf ? fr(lcmN, hcfD) : fr(hcfN, lcmD), fr(hcfN, hcfD), fr(lcmN, lcmD), isHcf ? fr(hcfN, lcmD * 2) : fr(lcmN * 2, hcfD), fr(hcfD, lcmN), fr(hcfN * 2, lcmD)];
      const q = strQ(rng, { topic: NS, stem: `What is the ${isHcf ? "HCF" : "LCM"} of ${list2[0]}, ${list2[1]} and ${list2[2]}?`, correct, wrong, why: isHcf ? `HCF of fractions = HCF of numerators \xF7 LCM of denominators = HCF(${nums.join(", ")}) \xF7 LCM(${dens.join(", ")}) = ${hcfN}/${lcmD}.` : `LCM of fractions = LCM of numerators \xF7 HCF of denominators = LCM(${nums.join(", ")}) \xF7 HCF(${dens.join(", ")}) = ${lcmN}/${hcfD}.`, none: 0.1 });
      return withSc(q, correct, isHcf ? `HCF of fractions = HCF of numerators \xF7 LCM of denominators (fractions in lowest terms).` : `LCM of fractions = LCM of numerators \xF7 HCF of denominators (fractions in lowest terms).`, isHcf ? `Numerators ${nums.join(", ")}: HCF = ${hcfN}. Denominators ${dens.join(", ")}: LCM = ${lcmD}.` : `Numerators ${nums.join(", ")}: LCM = ${lcmN}. Denominators ${dens.join(", ")}: HCF = ${hcfD}.`, `Answer = ${isHcf ? `${hcfN}/${lcmD}` : `${lcmN}/${hcfD}`}${(isHcf ? `${hcfN}/${lcmD}` : `${lcmN}/${hcfD}`) === correct ? "" : ` = ${correct}`}.`);
    }
    throw new Error("fractions: no set");
  }
  for (let tries = 0; tries < 300; tries++) {
    const g = rng.int(1, 9);
    const ks = [rng.int(2, 14), rng.int(2, 14), rng.int(2, 14)].slice(0, 3);
    if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue;
    const vals = ks.map((k) => g * k).sort((x, y) => x - y);
    need(vals.every((v) => v % 10 !== 0) && vals.length === 3, "decimal set");
    const text = vals.map((v) => (v / 10).toFixed(1));
    const isHcf = form === 2;
    const H = gcdAll(vals);
    const L = lcmAll3(vals);
    need(L <= 3e3, "LCM too big");
    ensure(vals.every((v) => v % H === 0) && vals.every((v) => L % v === 0), "decimal HCF/LCM mismatch");
    const ans = (isHcf ? H : L) / 10;
    const q = nq(rng, NS, `What is the ${isHcf ? "HCF" : "LCM"} of ${text[0]}, ${text[1]} and ${text[2]}?`, ans, [isHcf ? L / 10 : H / 10, isHcf ? H : L, ans * 10, ans / 10, ans + 0.1].filter((x) => x > 0), `Remove the decimal point: ${vals.join(", ")}.
${isHcf ? "HCF" : "LCM"} = ${isHcf ? H : L}; bring back one decimal place: ${ans}.`);
    const h = isHcf ? hcfFactors(vals) : lcmFactors(vals);
    return withSc(q, ans, `Multiply by 10 to remove the decimal point: ${vals.join(", ")}.`, h.text + ".", `Put the point back (one place): ${f(isHcf ? H : L)} \xF7 10 = ${f(ans)}.`);
  }
  throw new Error("decimals: no set");
}
function pieces(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  for (let tries = 0; tries < 300; tries++) {
    const g = rng.int(3, 30);
    if (form <= 1 || form === 4) {
      const ks = [rng.int(2, 18), rng.int(2, 18), rng.int(2, 18)];
      if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue;
      const lens = ks.map((k) => g * k).sort((x, y) => x - y);
      need(lens[2] <= 400, "too long");
      let best2 = 0;
      for (let c = lens[0]; c >= 1; c--) if (lens.every((x) => x % c === 0)) {
        best2 = c;
        break;
      }
      ensure(best2 === g, "pieces: brute force disagrees");
      const total2 = lens.reduce((a, b) => a + b, 0) / g;
      const h = hcfFactors(lens);
      if (form === 0) {
        const q3 = nq(rng, NS, `Three ropes of lengths ${lens[0]} m, ${lens[1]} m and ${lens[2]} m are cut into pieces of equal length, as long as possible, with nothing left over. What is the length of each piece (in metres)?`, g, [g * 2, g + 2, g - 1 > 0 ? g - 1 : g + 3, lens[1] - lens[0]], `Longest equal piece = HCF of the lengths = HCF(${lens.join(", ")}) = ${g} m.`, { post: " m" });
        return withSc(q3, h.H, `The longest equal piece that fits every rope exactly is the HCF of the lengths.`, h.text + " m.");
      }
      if (form === 1) {
        const q3 = nq(rng, NS, `Three ropes of lengths ${lens[0]} m, ${lens[1]} m and ${lens[2]} m are cut into pieces of equal length, as long as possible, with nothing left over. How many pieces are there in all?`, total2, [lens[0] / g + lens[1] / g, total2 + 1, total2 - 1, total2 * 2], `Piece length = HCF = ${g} m.
Pieces = ${lens.map((x) => `${x}/${g}`).join(" + ")} = ${lens.map((x) => x / g).join(" + ")} = ${total2}.`);
        return withSc(q3, (lens[0] + lens[1] + lens[2]) / h.H, `Longest piece = HCF: ${h.text} m.`, `Pieces = total length \xF7 piece = ${lens.join(" + ")} = ${f(lens[0] + lens[1] + lens[2])}; \xF7 ${h.H} = ${f((lens[0] + lens[1] + lens[2]) / h.H)}.`);
      }
      const q2 = nq(rng, NS, `Three containers hold ${lens[0]} litres, ${lens[1]} litres and ${lens[2]} litres of milk. What is the largest measure (in litres) that can measure the milk in each container an exact number of times?`, g, [g * 2, g + 2, g - 1 > 0 ? g - 1 : g + 3, lens[1] - lens[0]], `Largest measure = HCF(${lens.join(", ")}) = ${g} litres.`, { post: " litres" });
      return withSc(q2, h.H, `The largest measure that goes into every quantity exactly is their HCF.`, h.text + " litres.");
    }
    const k1 = rng.int(3, 24);
    const k2 = rng.int(3, 24);
    if (gcd2(k1, k2) !== 1 || k1 === k2) continue;
    const [L, B] = [Math.max(k1, k2) * g, Math.min(k1, k2) * g];
    need(L <= 600 && g >= 5, "hall size");
    let best = 0;
    for (let c = B; c >= 1; c--) if (L % c === 0 && B % c === 0) {
      best = c;
      break;
    }
    ensure(best === g, "tile side: brute force disagrees");
    const e = euclid(L, B);
    if (form === 2) {
      const q2 = nq(rng, NS, `A rectangular hall is ${L} cm long and ${B} cm wide. What is the side (in cm) of the largest square tile that can pave it exactly, without cutting any tile?`, g, [g * 2, g + 5, L - B, g - 2 > 0 ? g - 2 : g + 7], `Side of the largest tile = HCF(${L}, ${B}) = ${g} cm.`, { post: " cm" });
      return withSc(q2, e.hcf, `The largest square tile that fits both sides exactly has side = HCF of the length and width.`, `HCF by division: ${e.text}.`, `Side = ${e.hcf} cm.`);
    }
    const count = L / g * (B / g);
    const q = nq(rng, NS, `A rectangular hall is ${L} cm long and ${B} cm wide. It is paved with the largest possible square tiles, none cut. How many tiles are needed?`, count, [L * B / g, count + L / g, count - 1, L / g + B / g], `Side of the largest tile = HCF(${L}, ${B}) = ${g} cm.
Tiles = (${L}/${g}) \xD7 (${B}/${g}) = ${L / g} \xD7 ${B / g} = ${count}.`);
    return withSc(q, L / e.hcf * (B / e.hcf), `Largest square tile: side = HCF of ${L} and ${B}. Division steps: ${e.text}, so the side is ${e.hcf} cm.`, `Tiles along the length = ${L} \xF7 ${e.hcf} = ${L / e.hcf}; along the width = ${B} \xF7 ${e.hcf} = ${B / e.hcf}.`, `Tiles = ${L / e.hcf} \xD7 ${B / e.hcf} = ${f(L / e.hcf * (B / e.hcf))}.`);
  }
  throw new Error("pieces: no case");
}
var LAP_POOL = [12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50, 60, 72, 75, 90];
function circleTrack(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  for (let tries = 0; tries < 300; tries++) {
    const k = form === 1 ? 3 : 2;
    const laps = rng.sample(LAP_POOL, k).sort((x, y) => x - y);
    const L = lcmAll3(laps);
    if (L > 900 || L === laps[k - 1]) continue;
    let loopL = laps[k - 1];
    while (!laps.every((x) => loopL % x === 0)) loopL += laps[k - 1];
    ensure(loopL === L, "circular track: brute-force LCM disagrees");
    const head = k === 2 ? `Two runners A and B start together from the same point of a circular track and run in the same direction. A takes ${laps[0]} seconds and B takes ${laps[1]} seconds to complete one round.` : `Three runners A, B and C start together from the same point of a circular track and run in the same direction. They take ${laps[0]}, ${laps[1]} and ${laps[2]} seconds respectively to complete one round.`;
    const l = lcmFactors(laps);
    if (form <= 1) {
      const q2 = nq(rng, NS, `${head} After how many seconds will they all be together at the starting point again?`, L, [laps.reduce((a, b) => a + b, 0), laps[k - 1] * 2, L / 2, L * 2].filter((x) => x !== L), `They meet at the start after LCM(${laps.join(", ")}) = ${L} seconds.`, { post: " seconds" });
      return withSc(q2, l.L, `Together again at the start after the LCM of the lap times.`, l.text + " seconds.");
    }
    if (form === 2) {
      const q2 = nq(rng, NS, `${head} How many rounds will the fastest runner have completed when they first meet again at the starting point?`, L / laps[0], [L / laps[k - 1], L, L / laps[0] + 1, L / laps[0] - 1 > 0 ? L / laps[0] - 1 : L / laps[0] + 2], `They meet after LCM(${laps.join(", ")}) = ${L} seconds.
The fastest takes ${laps[0]} s per round: ${L}/${laps[0]} = ${L / laps[0]} rounds.`);
      return withSc(q2, l.L / laps[0], l.text + " seconds.", `Fastest runner (${laps[0]} s a round): ${l.L} \xF7 ${laps[0]} = ${f(l.L / laps[0])} rounds.`);
    }
    need(L % 30 === 0, "not a clean number of minutes");
    const q = nq(rng, NS, `${head} After how many minutes will they meet again at the starting point?`, L / 60, [L / 6, L / 30, laps[k - 1] / 6, L / 60 + 1], `They meet after LCM(${laps.join(", ")}) = ${L} seconds.
${L} seconds = ${L}/60 = ${L / 60} minutes.`, { post: " minutes" });
    return withSc(q, l.L / 60, l.text + " seconds.", `Convert to minutes: ${l.L} \xF7 60 = ${f(l.L / 60)} minutes.`);
  }
  throw new Error("circleTrack: no case");
}
function ratioHcf(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  for (let tries = 0; tries < 300; tries++) {
    const p = rng.int(1, 9);
    const qn = rng.int(2, 9);
    if (p >= qn || gcd2(p, qn) !== 1) continue;
    const h = rng.int(2, 20);
    const x = h * p;
    const y = h * qn;
    ensure(gcd2(x, y) === h && lcm2(x, y) === h * p * qn, "ratio HCF identities");
    if (form === 0) {
      need(p > 1, "ratio 1 : n is dull");
      const q2 = nq(rng, NS, `Two numbers are in the ratio ${p} : ${qn} and their HCF is ${h}. What is their LCM?`, h * p * qn, [x + y, h * (p + qn), p * qn, h * h * p * qn], `Numbers = ${p}h and ${qn}h = ${x} and ${y}.
LCM = h \xD7 ${p} \xD7 ${qn} = ${h} \xD7 ${p * qn} = ${h * p * qn}.`);
      return withSc(q2, h * p * qn, `The numbers are ${p} \xD7 ${h} and ${qn} \xD7 ${h}; since ${p} and ${qn} are co-prime, LCM = HCF \xD7 ${p} \xD7 ${qn}.`, `LCM = ${h} \xD7 ${p * qn} = ${f(h * p * qn)}.`);
    }
    if (form === 1) {
      need(p > 1, "ratio 1 : n is dull");
      const L2 = h * p * qn;
      const asked = rng.chance(0.5) ? "sum" : "smaller";
      const ans = asked === "sum" ? h * (p + qn) : h * p;
      const q2 = nq(rng, NS, `Two numbers are in the ratio ${p} : ${qn} and their LCM is ${L2}. What is the ${asked === "sum" ? "sum of the two numbers" : "smaller number"}?`, ans, [h * qn, L2 / p, asked === "sum" ? h * p : h * (p + qn), ans + h], `LCM = h \xD7 ${p} \xD7 ${qn} = ${L2} \u21D2 h = ${L2}/${p * qn} = ${h}.
${asked === "sum" ? `Sum = ${h} \xD7 (${p} + ${qn}) = ${ans}` : `Smaller = ${p} \xD7 ${h} = ${ans}`}.`);
      return withSc(q2, ans, `With HCF h the numbers are ${p}h and ${qn}h, and their LCM is h \xD7 ${p} \xD7 ${qn} = ${p * qn}h.`, `h = ${f(L2)} \xF7 ${p * qn} = ${f(L2 / (p * qn))}.`, asked === "sum" ? `Sum = ${p + qn} \xD7 ${f(L2 / (p * qn))} = ${f((p + qn) * (L2 / (p * qn)))}.` : `Smaller = ${p} \xD7 ${f(L2 / (p * qn))} = ${f(p * (L2 / (p * qn)))}.`);
    }
    if (form === 2) {
      const a = rng.int(3, 24);
      const b = rng.int(3, 24);
      if (gcd2(a, b) !== 1 || a === b) continue;
      const [s, t] = [Math.min(a, b), Math.max(a, b)];
      const q2 = nq(rng, NS, `Two numbers are co-prime and their LCM is ${a * b}. If one of them is ${s}, what is the other number?`, t, [a * b - s, t + 1, a + b, a * b / (s + 1)].filter((x2) => Number.isInteger(x2) && x2 > 0), `Co-prime numbers have HCF 1, so LCM = product.
Other number = ${a * b}/${s} = ${t}.`);
      return withSc(q2, a * b / s, `Co-prime means HCF = 1, so LCM = product of the two numbers.`, `Other number = ${f(a * b)} \xF7 ${s} = ${f(a * b / s)}.`);
    }
    need(p > 1, "ratio 1 : n is dull");
    const S = x + y;
    const L = h * p * qn;
    const correct = fr(S, h * L);
    ensure(Math.abs(S / (h * L) - (1 / x + 1 / y)) < 1e-12, "reciprocal sum mismatch");
    const q = strQ(rng, { topic: NS, stem: `The sum of two numbers is ${S}, their HCF is ${h} and their LCM is ${L}. What is the sum of their reciprocals?`, correct, wrong: [fr(h * L, S), fr(S, L), fr(S, h), fr(L, S), fr(S + h, h * L), fr(S, h * L * 2)], why: `Product of the numbers = HCF \xD7 LCM = ${h} \xD7 ${L} = ${h * L}.
1/x + 1/y = (x + y)/(xy) = ${S}/${h * L} = ${correct}.`, none: 0.1 });
    return withSc(q, correct, `Product of the numbers = HCF \xD7 LCM = ${h} \xD7 ${f(L)} = ${f(h * L)}.`, `1/x + 1/y = (x + y)/xy = ${S}/${f(h * L)}.`, `In lowest terms: ${correct}.`);
  }
  throw new Error("ratioHcf: no case");
}
var NUM_TEMPLATES = [
  { name: "mn2-missingdigit", gen: (r) => missingDigit(r) },
  { name: "mn2-sumseries", gen: sumSeries },
  { name: "mn2-divalgo", gen: divAlgo },
  { name: "mn2-unitproduct", gen: (r) => unitProduct(r) },
  { name: "mn2-powerfact", gen: (r) => powerInFactorial(r) }
];
var HCF_TEMPLATES = [
  { name: "mn2-hcflcmfind", gen: hcfLcmFind },
  { name: "mn2-hcffrac", gen: (r) => hcfLcmFractions(r) },
  { name: "mn2-pieces", gen: pieces },
  { name: "mn2-circletrack", gen: circleTrack },
  { name: "mn2-ratiohcf", gen: ratioHcf }
];

// src/lib/arithmetic/groups/mensNumber.ts
var GROUP3 = {
  chapters: [
    {
      id: "mensuration",
      title: "Mensuration",
      blurb: "Areas and perimeters, circles with \u03C0 = 22/7, cylinders, cones, spheres, paths, recasting and rooms.",
      icon: "\u{1F4D0}",
      topic: "mensuration",
      levels: {
        easy: ["me-rectsquare", "me-circle", "me-triangle", "me-trapezium", "me-cuboid", "mn2-cube", "mn2-room"],
        medium: ["me-circle", "me-cylinder", "me-cone", "me-sphere", "me-path", "me-trapezium", "me-track", "mn2-wheel", "mn2-heron", "mn2-diagonals", "mn2-percentchange"],
        hard: ["me-rectsquare", "me-circle", "me-cylinder", "me-cone", "me-sphere", "me-path", "me-recast", "me-triangle", "me-cuboid", "me-trapezium", "me-track", "mn2-cube", "mn2-room", "mn2-wheel", "mn2-percentchange", "mn2-heron", "mn2-diagonals", "mn2-circlemore"]
      }
    },
    {
      id: "number-system",
      title: "Number System",
      blurb: "Digits, divisibility, remainders, factors, squares, unit digits, trailing zeros and consecutive numbers.",
      icon: "\u{1F522}",
      topic: "number-system",
      levels: {
        easy: ["ns-consecutive", "ns-digits", "ns-perfectsquare", "ns-count", "ns-sumdiffsq", "mn2-sumseries", "mn2-divalgo", "mn2-missingdigit"],
        medium: ["ns-consecutive", "ns-digits", "ns-remainders", "ns-count", "ns-perfectsquare", "ns-factors", "ns-sumdiffsq", "mn2-sumseries", "mn2-divalgo", "mn2-missingdigit", "mn2-unitproduct"],
        hard: ["ns-consecutive", "ns-digits", "ns-remainders", "ns-count", "ns-perfectsquare", "ns-factors", "ns-unitdigit", "ns-trailingzeros", "ns-sumdiffsq", "mn2-sumseries", "mn2-divalgo", "mn2-missingdigit", "mn2-unitproduct", "mn2-powerfact"]
      }
    },
    {
      id: "hcf-lcm",
      title: "HCF & LCM",
      blurb: "HCF and LCM relations, remainder problems, bells and the smallest or largest numbers with a given property.",
      icon: "\u{1F517}",
      topic: "number-system",
      levels: {
        easy: ["ns-hcflcm", "ns-bells", "mn2-hcflcmfind", "mn2-ratiohcf"],
        medium: ["ns-hcflcm", "ns-bells", "ns-lcmremainder", "ns-hcfremainder", "mn2-hcflcmfind", "mn2-pieces", "mn2-hcffrac", "mn2-ratiohcf"],
        hard: ["ns-hcflcm", "ns-bells", "ns-lcmremainder", "ns-hcfremainder", "mn2-hcflcmfind", "mn2-hcffrac", "mn2-pieces", "mn2-circletrack", "mn2-ratiohcf"]
      }
    }
  ],
  templates: [...MENS_TEMPLATES, ...NUM_TEMPLATES, ...HCF_TEMPLATES],
  rules: { ...MENS_RULES, ...NUM_RULES }
};

// src/lib/arithmetic/groups/probabilityKit.ts
var TOPIC7 = "probability-pnc";
var VOWELS = "AEIOU";
var isVowel = (c) => VOWELS.includes(c);
var withSc2 = (q, value, ...lines) => ({ ...q, shortcut: { value, lines: fit(lines) } });
function fit(lines) {
  const out = lines.slice();
  while (out.length > 6) out.splice(out.length - 2, 2, `${out[out.length - 2]} ${out[out.length - 1]}`);
  return out;
}
var fq = (n, d) => fracStr(F(n, d));
var pLine = (n, d, label = "P") => fq(n, d) === `${n}/${d}` ? `${label} = ${n}/${d}` : `${label} = ${n}/${d} = ${fq(n, d)}`;
var perms = (n, r) => r < 0 || r > n ? 0 : fact(n) / fact(n - r);
var downText = (n, k) => Array.from({ length: k }, (_, i) => n - i).join(" \xD7 ");
var downProd = (n, k) => Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1);
var factText = (k) => k <= 1 ? "1" : Array.from({ length: k }, (_, i) => k - i).join(" \xD7 ");
function cShort(n, r) {
  if (r < 0 || r > n) return `${n}C${r} = 0`;
  const s = Math.min(r, n - r);
  const sym = s === r ? "" : `${n}C${s} = `;
  if (s === 0) return `${n}C${r} = 1`;
  if (s === 1) return `${n}C${r} = ${sym}${n}`;
  return `${n}C${r} = ${sym}(${downText(n, s)})/(${factText(s)}) = ${choose(n, r)}`;
}
function countsOf(word2, keep = () => true) {
  const m = {};
  for (const ch of word2) if (keep(ch)) m[ch] = (m[ch] ?? 0) + 1;
  return m;
}
var total = (m) => Object.values(m).reduce((a, b) => a + b, 0);
function arr(m) {
  return Object.values(m).reduce((a, c) => a / fact(c), fact(total(m)));
}
function arrText(m) {
  const reps = Object.values(m).filter((c) => c > 1);
  const n = total(m);
  if (!reps.length) return `${n}!`;
  return reps.length === 1 ? `${n}!/${reps[0]}!` : `${n}!/(${reps.map((c) => `${c}!`).join(" \xD7 ")})`;
}
function arrFull(m) {
  const reps = Object.values(m).filter((c) => c > 1);
  const n = total(m);
  const v = arr(m);
  if (!reps.length) return `${n}! = ${v}`;
  return `${arrText(m)} = ${fact(n)}/${reps.reduce((a, c) => a * fact(c), 1)} = ${v}`;
}
var without = (m, ...letters) => {
  const o = { ...m };
  for (const l of letters) o[l] -= 1;
  return o;
};
var distinct = (word2, keep) => [...new Set([...word2].filter(keep))];
var permCache = /* @__PURE__ */ new Map();
function distinctPerms(word2) {
  const hit = permCache.get(word2);
  if (hit) return hit;
  const left = countsOf(word2);
  const keys = Object.keys(left).sort();
  const out = [];
  const cur = [];
  const n = word2.length;
  const rec = () => {
    if (cur.length === n) {
      out.push(cur.join(""));
      return;
    }
    for (const k of keys) {
      if (!left[k]) continue;
      left[k]--;
      cur.push(k);
      rec();
      cur.pop();
      left[k]++;
    }
  };
  rec();
  permCache.set(word2, out);
  return out;
}
function probDraft(rng, stem, p, extra, why, ...lines) {
  need(p.n > 0 && p.n < p.d, "degenerate probability");
  const correct = fracStr(p);
  const w = /* @__PURE__ */ new Set();
  const add = (x) => {
    if (x.n > 0 && x.n < x.d && !feq(x, p)) w.add(fracStr(x));
  };
  extra.forEach(add);
  add(fsub(F(1), p));
  for (const dl of [1, 2, -1, 3, -2]) add(F(p.n + dl, p.d));
  add(fmul(p, F(2)));
  add(F(p.n, p.d + 1));
  add(F(p.n + 1, p.d + 1));
  add(F(p.n * 2 + 1, p.d * 2));
  need(w.size >= 4, "not enough fraction distractors");
  const q = strQ(rng, { topic: TOPIC7, stem, correct, wrong: [...w], why: `${why}
Probability = ${correct}.`, none: 0.1 });
  return withSc2(q, correct, ...lines);
}
var probCount = (rng, stem, fav, tot, extra, why, ...lines) => probDraft(rng, stem, F(fav, tot), extra, why, ...lines);
var wordOf = (stem) => /'([A-Z]+)'/.exec(stem)?.[1] ?? "";
function eachSubset(n, k, fn) {
  const idx = [];
  const rec = (start) => {
    if (idx.length === k) {
      fn(idx);
      return;
    }
    for (let i = start; i < n; i++) {
      idx.push(i);
      rec(i + 1);
      idx.pop();
    }
  };
  rec(0);
}
function eachOrdered(n, k, fn) {
  const used = new Array(n).fill(false);
  const cur = [];
  const rec = () => {
    if (cur.length === k) {
      fn(cur);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(i);
      rec();
      cur.pop();
      used[i] = false;
    }
  };
  rec();
}
var PROB_FRACS = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [1, 8], [7, 10], [3, 10]];

// src/lib/arithmetic/groups/probabilityPc.ts
function pascalRow(n) {
  let row = [1];
  for (let i = 0; i < n; i++) {
    const next = [1];
    for (let j = 1; j < row.length; j++) next.push(row[j - 1] + row[j]);
    next.push(1);
    row = next;
  }
  return row;
}
function nprncr(rng, d) {
  const form = rng.int(0, 5);
  const hi = d === "hard" ? 16 : 13;
  if (form === 0) {
    const n2 = rng.int(7, hi);
    const r = rng.int(3, n2 - 2);
    const v2 = choose(n2, r);
    ensure(pascalRow(n2)[r] === v2, "nCr: Pascal triangle disagrees");
    const s = Math.min(r, n2 - r);
    return withSc2(nq(rng, TOPIC7, `What is the value of ${n2}C${r}?`, v2, [perms(n2, r), choose(n2, r - 1), choose(n2, r + 1), v2 + n2], `${n2}C${r} = ${n2}!/(${r}! \xD7 ${n2 - r}!) = ${v2}.`), v2, `Symmetry: ${n2}C${r} = ${n2}C${n2 - r}, so use the smaller side, ${s}.`, cShort(n2, r));
  }
  if (form === 1) {
    const n2 = rng.int(6, 12);
    const r = rng.int(2, 4);
    let cnt = 0;
    eachOrdered(n2, r, () => cnt++);
    const v2 = downProd(n2, r);
    ensure(cnt === v2, "nPr: listing disagrees");
    return withSc2(nq(rng, TOPIC7, `What is the value of ${n2}P${r}?`, v2, [choose(n2, r), n2 * r, downProd(n2, r + 1), downProd(n2, r - 1)], `${n2}P${r} = ${n2}!/${n2 - r}! = ${downText(n2, r)} = ${v2}.`), v2, `nPr = r factors starting from n and going down.`, `${n2}P${r} = ${downText(n2, r)} = ${v2}.`);
  }
  if (form === 2) {
    const n2 = rng.int(6, 11);
    const r = rng.int(2, n2 - 2);
    const v2 = choose(n2, r);
    ensure(pascalRow(n2)[r] === v2, "n!/(r!(n-r)!): Pascal triangle disagrees");
    return withSc2(nq(rng, TOPIC7, `What is the value of ${n2}! \xF7 (${r}! \xD7 ${n2 - r}!)?`, v2, [perms(n2, r), v2 + n2, choose(n2, r - 1), fact(n2) / fact(r)], `${n2}!/(${r}! \xD7 ${n2 - r}!) = ${n2}C${r} = ${v2}.`), v2, `n!/(r! \xD7 (n \u2212 r)!) is exactly nCr, here ${n2}C${r}.`, cShort(n2, r));
  }
  if (form === 3) {
    const n2 = rng.int(6, 22);
    const X = n2 * (n2 - 1) / 2;
    ensure(choose(n2, 2) === X, "nC2 mismatch");
    let found = 0;
    for (let k = 2; k < 60; k++) if (k * (k - 1) === 2 * X) found = k;
    ensure(found === n2, "nC2 inverse mismatch");
    return withSc2(nq(rng, TOPIC7, `If nC2 = ${X}, what is the value of n?`, n2, [n2 - 1, n2 + 1, X / 2, n2 + 2], `nC2 = n(n \u2212 1)/2 = ${X} \u21D2 n(n \u2212 1) = ${2 * X} = ${n2} \xD7 ${n2 - 1}, so n = ${n2}.`), found, `nC2 = n(n \u2212 1)/2 = ${X}, so n(n \u2212 1) = ${2 * X}.`, `Look for two consecutive numbers with product ${2 * X}: ${found} \xD7 ${found - 1}. So n = ${found}.`);
  }
  if (form === 4) {
    const a2 = rng.int(2, 11);
    const b = rng.int(2, 11);
    need(a2 !== b, "same r");
    const hits = [];
    for (let n2 = Math.max(a2, b); n2 <= 30; n2++) if (choose(n2, a2) === choose(n2, b)) hits.push(n2);
    ensure(hits.length === 1 && hits[0] === a2 + b, "nCa = nCb: search disagrees");
    return withSc2(nq(rng, TOPIC7, `If nC${a2} = nC${b}, what is the value of n?`, a2 + b, [Math.abs(a2 - b), a2 * b, a2 + b + 1, a2 + b - 1], `nCa = nCb with a \u2260 b means a + b = n, so n = ${a2} + ${b} = ${a2 + b}.`), a2 + b, `nC${a2} = nC${b} with ${a2} \u2260 ${b} means the two lower numbers add up to n (symmetry: nCr = nC(n \u2212 r)).`, `n = ${a2} + ${b} = ${a2 + b}.`);
  }
  const n = rng.int(6, 12);
  const a = rng.int(2, n - 3);
  const v = choose(n, a) + choose(n, a + 1);
  ensure(pascalRow(n + 1)[a + 1] === v, "Pascal's rule mismatch");
  return withSc2(nq(rng, TOPIC7, `What is the value of ${n}C${a} + ${n}C${a + 1}?`, v, [choose(n, a) * 2, choose(n + 1, a), choose(n, a + 2), v + n], `${n}C${a} + ${n}C${a + 1} = ${choose(n, a)} + ${choose(n, a + 1)} = ${v}.`), v, `Pascal's rule: nCr + nC(r + 1) = (n + 1)C(r + 1).`, `So the sum is ${n + 1}C${a + 1}.`, cShort(n + 1, a + 1));
}
function principle(rng) {
  const form = rng.int(0, 7);
  if (form === 0) {
    const a = rng.int(3, 7);
    const b = rng.int(3, 7);
    const c = rng.int(2, 6);
    let cnt2 = 0;
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) cnt2++;
    return withSc2(nq(rng, TOPIC7, `A man has ${a} shirts, ${b} trousers and ${c} pairs of shoes. In how many different ways can he dress?`, cnt2, [a + b + c, a * b, cnt2 + a, cnt2 - c], `Each choice is independent: ${a} \xD7 ${b} \xD7 ${c} = ${cnt2}.`), a * b * c, `Independent choices multiply (AND = \xD7).`, `Ways = ${a} \xD7 ${b} \xD7 ${c} = ${a * b * c}.`);
  }
  if (form === 1) {
    const n2 = rng.int(5, 16);
    let cnt2 = 0;
    for (let i = 0; i < n2; i++) for (let j = i + 1; j < n2; j++) cnt2++;
    ensure(cnt2 === n2 * (n2 - 1) / 2, "matches mismatch");
    return withSc2(nq(rng, TOPIC7, `In a tournament ${n2} teams play each other exactly once. How many matches are played?`, cnt2, [n2 * (n2 - 1), n2 * n2, cnt2 + n2, cnt2 - n2], `Each match is a pair of teams: ${n2}C2 = ${n2} \xD7 ${n2 - 1}/2 = ${cnt2}.`), n2 * (n2 - 1) / 2, `A match is a pair of teams, order does not matter: ${n2}C2.`, `${n2} \xD7 ${n2 - 1}/2 = ${n2 * (n2 - 1)}/2 = ${n2 * (n2 - 1) / 2}.`);
  }
  if (form === 2) {
    const n2 = rng.int(5, 14);
    let cnt2 = 0;
    for (let i = 0; i < n2; i++) for (let j = 0; j < n2; j++) if (i !== j) cnt2++;
    ensure(cnt2 === n2 * (n2 - 1), "home-away mismatch");
    return withSc2(nq(rng, TOPIC7, `In a league ${n2} teams each play every other team twice, once at home and once away. How many matches are played in all?`, cnt2, [n2 * (n2 - 1) / 2, n2 * n2, cnt2 + n2, cnt2 - n2], `Twice the single-round count: 2 \xD7 ${n2}C2 = ${n2} \xD7 ${n2 - 1} = ${cnt2}.`), n2 * (n2 - 1), `Home and away makes the order matter: n(n \u2212 1), or twice nC2.`, `${n2} \xD7 ${n2 - 1} = ${n2 * (n2 - 1)}.`);
  }
  if (form === 3) {
    const n2 = rng.int(6, 14);
    const v = perms(n2, 3);
    let cnt2 = 0;
    eachOrdered(n2, 3, () => cnt2++);
    ensure(cnt2 === v, "posts mismatch");
    return withSc2(nq(rng, TOPIC7, `In how many ways can a president, a vice-president and a secretary be chosen from ${n2} members of a club if no member can hold more than one post?`, v, [choose(n2, 3), n2 * 3, n2 ** 3, v + n2], `Posts are different, so order matters: ${n2}P3 = ${downText(n2, 3)} = ${v}.`), downProd(n2, 3), `Different posts means order matters: ${n2} choices for the first post, then ${n2 - 1}, then ${n2 - 2}.`, `Ways = ${downText(n2, 3)} = ${downProd(n2, 3)}.`);
  }
  if (form === 4) {
    const n2 = rng.int(4, 8);
    const k = rng.int(3, 4);
    let cnt2 = 0;
    const rec = (depth) => {
      if (depth === k) {
        cnt2++;
        return;
      }
      for (let i = 0; i < n2; i++) rec(depth + 1);
    };
    rec(0);
    ensure(cnt2 === n2 ** k, "prizes: listing disagrees");
    return withSc2(nq(rng, TOPIC7, `In how many ways can ${k} different prizes be given to ${n2} students if a student may receive any number of prizes?`, cnt2, [perms(n2, k), k ** n2, n2 * k, cnt2 - n2], `Each prize can go to any of the ${n2} students: ${n2}^${k} = ${cnt2}.`), n2 ** k, `Each prize independently has ${n2} choices of student.`, `Ways = ${Array(k).fill(n2).join(" \xD7 ")} = ${n2 ** k}.`);
  }
  if (form === 5) {
    const a = rng.int(4, 9);
    let cnt2 = 0;
    for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) if (i !== j) cnt2++;
    return withSc2(nq(rng, TOPIC7, `A traveller can go from city A to city B by ${a} different routes. In how many ways can he go from A to B and return by a different route?`, cnt2, [a * a, 2 * a, cnt2 + a, cnt2 - a], `Going: ${a} routes; returning: ${a - 1} routes (not the same one). ${a} \xD7 ${a - 1} = ${cnt2}.`), a * (a - 1), `Going: ${a} choices. Returning must avoid the route already used: ${a - 1} choices.`, `Ways = ${a} \xD7 ${a - 1} = ${a * (a - 1)}.`);
  }
  if (form === 6) {
    const n2 = rng.int(5, 8);
    return withSc2(nq(rng, TOPIC7, `In how many ways can ${n2} different books be arranged in a row on a shelf?`, fact(n2), [fact(n2 - 1), fact(n2) / 2, n2 * n2, fact(n2) + n2], `${n2} books in a row: ${n2}! = ${fact(n2)}.`), fact(n2), `All ${n2} books in a row: ${n2} choices for the first place, then ${n2 - 1}, and so on.`, `Ways = ${n2}! = ${factText(n2)} = ${fact(n2)}.`);
  }
  const n = rng.int(5, 7);
  let cnt = 0;
  eachOrdered(n, n, (p) => {
    if (Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1) cnt++;
  });
  const together = 2 * fact(n - 1);
  ensure(cnt === fact(n) - together, "not together: listing disagrees");
  return withSc2(nq(rng, TOPIC7, `In how many ways can ${n} persons be arranged in a row if two particular persons must not sit together?`, cnt, [together, fact(n), cnt + n, fact(n) - fact(n - 1)], `Total ${fact(n)} \u2212 together ${together} = ${cnt}.`), cnt, `"Not together" = total \u2212 together.`, `Total = ${n}! = ${fact(n)}; together = 2 \xD7 ${n - 1}! = ${together}.`, `Answer = ${fact(n)} \u2212 ${together} = ${cnt}.`);
}
var REPEAT_WORDS = ["BANANA", "LETTER", "SUCCESS", "BALLOON", "COMMITTEE", "GOOGLE", "COFFEE", "PEPPER", "MAMMAL", "TOMATO", "PARALLEL", "ATTITUDE", "EXCELLENT", "FOLLOW", "SHALL"];
var RANK_WORDS = ["BANANA", "LETTER", "GOOGLE", "COFFEE", "PEPPER", "MAMMAL", "TOMATO", "SHALL", "FOLLOW", "BOOKS"];
function lettersRepeat(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  const word2 = rng.pick(form === 4 ? RANK_WORDS : REPEAT_WORDS);
  const n = word2.length;
  const m = countsOf(word2);
  const all = distinctPerms(word2);
  ensure(all.length === arr(m), "repeated letters: listing and formula disagree");
  const reps = Object.entries(m).filter(([, c]) => c > 1);
  const repText = reps.map(([l, c]) => `${l} appears ${c} times`).join(", ");
  if (form === 0) {
    return withSc2(nq(rng, TOPIC7, `In how many ways can all the letters of the word ${word2} be arranged in a line?`, all.length, [fact(n), all.length / 2, fact(n - 1), all.length + n], `${arrFull(m)}.`), arr(m), `${word2}: ${n} letters; ${repText}.`, `Arrangements = ${arrFull(m)}.`);
  }
  if (form === 1) {
    const pairs = reps.filter(([, c]) => c === 2).map(([l]) => l);
    need(pairs.length > 0, "no letter that appears exactly twice");
    const L = rng.pick(pairs);
    const cnt = all.filter((s) => s.includes(L + L)).length;
    const glued = { ...m, [L]: 0, [`[${L}${L}]`]: 1 };
    ensure(arr(glued) === cnt, "two together: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that the two ${L}'s are always together?`, cnt, [all.length, cnt * 2, arr(without(m, L, L)), fact(n - 1)], `Glue the two ${L}'s into one letter: ${arrFull(glued)}.`), arr(glued), `Glue the two ${L}'s into one block: it is now a single letter, so ${n - 1} letters.`, `Arrangements = ${arrFull(glued)}.`);
  }
  if (form === 2) {
    const letters = Object.keys(m);
    const L = rng.pick(letters);
    const cnt = all.filter((s) => s[0] === L).length;
    ensure(arr(without(m, L)) === cnt, "begins with: listing and formula disagree");
    need(cnt !== all.length, "single letter word");
    return withSc2(nq(rng, TOPIC7, `How many different arrangements of the letters of the word ${word2} begin with the letter ${L}?`, cnt, [all.length, all.length / letters.length, arr(without(m, L, L)), cnt + n], `Fix ${L} in the first place and arrange the other ${n - 1} letters: ${arrFull(without(m, L))}.`), arr(without(m, L)), `Fix ${L} at the front; arrange the remaining ${n - 1} letters (${L} now appears ${m[L] - 1} time${m[L] - 1 === 1 ? "" : "s"}).`, `Arrangements = ${arrFull(without(m, L))}.`);
  }
  if (form === 3) {
    const twice = reps.map(([l]) => l);
    need(twice.length > 0, "no repeated letter");
    const L = rng.pick(twice);
    const cnt = all.filter((s) => s[0] === L && s[n - 1] === L).length;
    ensure(arr(without(m, L, L)) === cnt, "same first and last: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that the first and the last letter are both ${L}?`, cnt, [all.length, arr(without(m, L)), cnt * 2, cnt + n], `Put ${L} at both ends and arrange the other ${n - 2} letters: ${arrFull(without(m, L, L))}.`), arr(without(m, L, L)), `${L} at both ends uses two of its ${m[L]} copies; ${n - 2} letters are left to arrange.`, `Arrangements = ${arrFull(without(m, L, L))}.`);
  }
  const sorted = [...word2].sort().join("");
  need(sorted !== word2, "word is already first");
  const rank2 = all.indexOf(word2) + 1;
  ensure(rank2 > 1 && all[rank2 - 1] === word2, "rank: listing disagrees");
  const left = { ...m };
  const lines = [`Letters in alphabetical order: ${sorted.split("").join(", ")}. Count the words that come before ${word2}, place by place.`];
  let before = 0;
  for (let i = 0; i < n; i++) {
    const ch = word2[i];
    const smaller = Object.keys(left).filter((k) => left[k] > 0 && k < ch).sort();
    if (smaller.length) {
      const parts = smaller.map((k) => ({ k, v: arr(without(left, k)), t: arrFull(without(left, k)) }));
      before += parts.reduce((a, p) => a + p.v, 0);
      lines.push(`Place ${i + 1} is ${ch}: smaller letters ${parts.map((p) => `${p.k} (${p.t})`).join(", ")} give ${parts.reduce((a, p) => a + p.v, 0)} word${parts.reduce((a, p) => a + p.v, 0) === 1 ? "" : "s"}.`);
    }
    left[ch] -= 1;
  }
  lines.push(`Rank = ${before} + 1 = ${before + 1}.`);
  ensure(before + 1 === rank2, "rank: place-by-place count disagrees with listing");
  return withSc2(nq(rng, TOPIC7, `If all the distinct arrangements of the letters of the word ${word2} are listed in alphabetical order, what is the rank of ${word2} itself?`, rank2, [rank2 - 1, rank2 + 1, all.length - rank2 + 1, before], `Words before ${word2}: ${before}, so its rank is ${before} + 1 = ${rank2}.`), before + 1, ...lines);
}
var DISTINCT_WORDS = ["GARDEN", "ORANGE", "POLICE", "CASTLE", "MARKET", "PLANET", "FOREIGN", "PICTURE", "CHAPTER", "MACHINE", "MONSTER", "TRIANGLE", "QUESTION", "DAUGHTER", "BRIGHT", "FRIEND", "LAUGHTER"];
function vowelsTogether(rng) {
  const word2 = rng.pick(DISTINCT_WORDS);
  const n = word2.length;
  ensure(new Set(word2).size === n, "vowel words must have distinct letters");
  const v = [...word2].filter(isVowel).length;
  const c = n - v;
  const all = distinctPerms(word2);
  const form = rng.int(0, 4);
  const vowelIdx = (s) => [...s].map((ch, i) => isVowel(ch) ? i : -1).filter((i) => i >= 0);
  if (form === 0 || form === 1) {
    const together = fact(c + 1) * fact(v);
    const cnt2 = all.filter((s) => {
      const p = vowelIdx(s);
      return p[p.length - 1] - p[0] === v - 1;
    }).length;
    ensure(cnt2 === together, "vowels together: listing and formula disagree");
    need(v >= 2, "one vowel");
    if (form === 0) {
      return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that all the vowels come together?`, together, [fact(n), fact(c + 1), fact(n) - together, together * 2], `Tie the ${v} vowels into one block: ${c + 1} units give ${c + 1}! = ${fact(c + 1)}; the vowels can rearrange in ${v}! = ${fact(v)}; total ${together}.`), together, `Tie the ${v} vowels into one block: ${c} consonants + 1 block = ${c + 1} units.`, `Units: ${c + 1}! = ${fact(c + 1)}. Vowels inside the block: ${v}! = ${fact(v)}.`, `Answer = ${fact(c + 1)} \xD7 ${fact(v)} = ${together}.`);
    }
    return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that the vowels never come together?`, fact(n) - together, [together, fact(n), fact(c) * fact(v), fact(n) - together + fact(v)], `Total ${n}! = ${fact(n)} minus arrangements with the vowels together ${together} = ${fact(n) - together}.`), fact(n) - together, `"Never together" = total \u2212 together.`, `Total = ${n}! = ${fact(n)}. Together = ${c + 1}! \xD7 ${v}! = ${fact(c + 1)} \xD7 ${fact(v)} = ${together}.`, `Answer = ${fact(n)} \u2212 ${together} = ${fact(n) - together}.`);
  }
  if (form === 2) {
    const odd = Math.ceil(n / 2);
    need(v <= odd, "too many vowels for the odd places");
    const cnt2 = all.filter((s) => vowelIdx(s).every((i) => i % 2 === 0)).length;
    const formula2 = perms(odd, v) * fact(c);
    ensure(cnt2 === formula2, "vowels in odd places: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that all the vowels occupy odd places?`, cnt2, [fact(n), fact(v) * fact(c), perms(odd, v), cnt2 + fact(c)], `${odd} odd places: vowels in ${odd}P${v} = ${perms(odd, v)} ways; consonants in ${c}! = ${fact(c)}; total ${cnt2}.`), formula2, `The word has ${n} places, of which ${odd} are odd. The ${v} vowels must sit in odd places.`, `Vowels: ${odd}P${v} = ${downText(odd, v)} = ${perms(odd, v)}. Consonants fill the rest: ${c}! = ${fact(c)}.`, `Answer = ${perms(odd, v)} \xD7 ${fact(c)} = ${formula2}.`);
  }
  if (form === 3) {
    const cnt2 = all.filter((s) => isVowel(s[0]) && !isVowel(s[n - 1])).length;
    const formula2 = v * c * fact(n - 2);
    ensure(cnt2 === formula2, "vowel first, consonant last: listing and formula disagree");
    need(cnt2 > 0, "impossible");
    return withSc2(nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that each arrangement begins with a vowel and ends with a consonant?`, cnt2, [fact(n), v * c * fact(n - 1), cnt2 / 2, cnt2 + fact(n - 2)], `First place: ${v} vowels; last place: ${c} consonants; the other ${n - 2} letters in ${n - 2}! = ${fact(n - 2)} ways.`), formula2, `First place ${v} ways (vowel), last place ${c} ways (consonant).`, `The other ${n - 2} letters fill the middle: ${n - 2}! = ${fact(n - 2)}.`, `Answer = ${v} \xD7 ${c} \xD7 ${fact(n - 2)} = ${formula2}.`);
  }
  need(Math.abs(c - v) <= 1, "cannot alternate");
  const cnt = all.filter((s) => [...s].every((ch, i) => i === 0 || isVowel(ch) !== isVowel(s[i - 1]))).length;
  const formula = (c === v ? 2 : 1) * fact(c) * fact(v);
  ensure(cnt === formula, "alternating: listing and formula disagree");
  return withSc2(
    nq(rng, TOPIC7, `In how many ways can the letters of the word ${word2} be arranged so that vowels and consonants alternate?`, cnt, [fact(n), fact(c) * fact(v), cnt / 2, cnt + fact(v)], `Vowels in ${v}! and consonants in ${c}! ways${c === v ? ", and either kind can start (\xD7 2)" : `, with the ${c > v ? "consonants" : "vowels"} in the first and last places`}: ${cnt}.`),
    formula,
    c === v ? `${v} vowels and ${c} consonants: they alternate starting with either kind, so \xD7 2.` : `${Math.max(c, v)} of one kind and ${Math.min(c, v)} of the other: the larger kind must take both end places, so only one pattern.`,
    `Vowels ${v}! = ${fact(v)}, consonants ${c}! = ${fact(c)}${c === v ? ", patterns 2" : ""}.`,
    `Answer = ${c === v ? "2 \xD7 " : ""}${fact(c)} \xD7 ${fact(v)} = ${formula}.`
  );
}
var circMemo = /* @__PURE__ */ new Map();
function circularCount(key, n, flip, test) {
  const hit = circMemo.get(key);
  if (hit !== void 0) return hit;
  const seen = /* @__PURE__ */ new Set();
  let cnt = 0;
  eachOrdered(n, n, (p) => {
    const i = p.indexOf(0);
    const rot = [...p.slice(i), ...p.slice(0, i)];
    let id = rot.join("");
    if (flip) {
      const mirror = [rot[0], ...rot.slice(1).reverse()].join("");
      if (mirror < id) id = mirror;
    }
    if (seen.has(id)) return;
    seen.add(id);
    if (test(rot)) cnt++;
  });
  circMemo.set(key, cnt);
  return cnt;
}
function circular(rng) {
  const form = rng.int(0, 4);
  if (form === 0) {
    const n2 = rng.int(5, 8);
    const cnt2 = circularCount(`all${n2}`, n2, false, () => true);
    ensure(cnt2 === fact(n2 - 1), "circular: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can ${n2} persons be seated around a circular table?`, cnt2, [fact(n2), fact(n2 - 2), fact(n2 - 1) / 2, cnt2 + n2], `Fix one person to remove rotations: (${n2} \u2212 1)! = ${fact(n2 - 1)}.`), fact(n2 - 1), `Round a table, rotations are the same: fix one person and arrange the other ${n2 - 1}.`, `Ways = (${n2} \u2212 1)! = ${n2 - 1}! = ${factText(n2 - 1)} = ${fact(n2 - 1)}.`);
  }
  if (form === 1) {
    const n2 = rng.int(5, 8);
    const cnt2 = circularCount(`bead${n2}`, n2, true, () => true);
    ensure(cnt2 === fact(n2 - 1) / 2, "necklace: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many different necklaces can be made using ${n2} beads of different colours?`, cnt2, [fact(n2 - 1), fact(n2), fact(n2 - 2), cnt2 + n2], `A necklace can be turned over, so clockwise and anticlockwise are the same: (${n2} \u2212 1)!/2 = ${fact(n2 - 1)}/2 = ${cnt2}.`), fact(n2 - 1) / 2, `A necklace is circular (fix one bead: ${n2 - 1}!) and can be flipped over, which halves the count.`, `Necklaces = ${n2 - 1}!/2 = ${fact(n2 - 1)}/2 = ${fact(n2 - 1) / 2}.`);
  }
  if (form === 2) {
    const n2 = rng.int(3, 4);
    const cnt2 = circularCount(`alt${n2}`, 2 * n2, false, (s) => s.every((x, i) => x < n2 !== s[(i + 1) % (2 * n2)] < n2));
    ensure(cnt2 === fact(n2 - 1) * fact(n2), "alternate circular: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can ${n2} men and ${n2} women be seated around a circular table so that no two men sit next to each other?`, cnt2, [fact(n2) * fact(n2), fact(2 * n2 - 1), 2 * fact(n2 - 1) * fact(n2), fact(n2 - 1) * fact(n2 - 1)], `Seat the men first: (${n2} \u2212 1)! = ${fact(n2 - 1)}. The women then take the ${n2} gaps: ${n2}! = ${fact(n2)}. Total ${cnt2}.`), fact(n2 - 1) * fact(n2), `Seat the ${n2} men round the table first: (${n2} \u2212 1)! = ${fact(n2 - 1)}.`, `The ${n2} gaps between them are for the women: ${n2}! = ${fact(n2)}.`, `Answer = ${fact(n2 - 1)} \xD7 ${fact(n2)} = ${fact(n2 - 1) * fact(n2)}.`);
  }
  if (form === 3) {
    const n2 = rng.int(5, 8);
    const cnt2 = circularCount(`apart${n2}`, n2, false, (s) => {
      const j = s.indexOf(1);
      return j !== 1 && j !== n2 - 1;
    });
    ensure(cnt2 === fact(n2 - 1) - 2 * fact(n2 - 2), "circular apart: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can ${n2} persons be seated around a circular table so that two particular persons do not sit next to each other?`, cnt2, [2 * fact(n2 - 2), fact(n2 - 1), fact(n2 - 1) - fact(n2 - 2), cnt2 + n2], `Total (${n2} \u2212 1)! = ${fact(n2 - 1)} minus together 2 \xD7 (${n2} \u2212 2)! = ${2 * fact(n2 - 2)} gives ${cnt2}.`), fact(n2 - 1) - 2 * fact(n2 - 2), `"Not adjacent" = total \u2212 adjacent.`, `Total = ${n2 - 1}! = ${fact(n2 - 1)}. Adjacent = 2 \xD7 ${n2 - 2}! = ${2 * fact(n2 - 2)}.`, `Answer = ${fact(n2 - 1)} \u2212 ${2 * fact(n2 - 2)} = ${fact(n2 - 1) - 2 * fact(n2 - 2)}.`);
  }
  const n = rng.int(6, 8);
  const cnt = circularCount(`three${n}`, n, false, (s) => {
    const pos = [s.indexOf(0), s.indexOf(1), s.indexOf(2)];
    return pos.some((st) => [0, 1, 2].every((o) => pos.includes((st + o) % n)));
  });
  ensure(cnt === 6 * fact(n - 3), "three together round a table: listing and formula disagree");
  return withSc2(nq(rng, TOPIC7, `In how many ways can ${n} persons be seated around a circular table so that three particular persons always sit together?`, cnt, [fact(n - 1), 6 * fact(n - 2), fact(n - 3), cnt / 2], `Treat the three as one block: ${n - 2} units round a table, (${n - 2} \u2212 1)! = ${fact(n - 3)}; the three can arrange in 3! = 6 ways. Total ${cnt}.`), 6 * fact(n - 3), `Make the three persons one block: ${n - 3} others + 1 block = ${n - 2} units round the table.`, `Circular arrangements of the units: (${n - 2} \u2212 1)! = ${fact(n - 3)}.`, `Inside the block: 3! = 6. Answer = 6 \xD7 ${fact(n - 3)} = ${6 * fact(n - 3)}.`);
}
var wm = (j) => `${j} ${j === 1 ? "woman" : "women"}`;
function committeeMW(rng, d) {
  for (let tries = 0; tries < 100; tries++) {
    const m = rng.int(3, d === "hard" ? 9 : 7);
    const w = rng.int(3, d === "hard" ? 8 : 6);
    const n = m + w;
    const k = rng.int(3, Math.min(5, n - 2));
    const form = rng.int(0, 5);
    const test = [];
    let cnt = 0;
    let cond = "";
    let value = 0;
    let lines = [];
    const stem = (c) => `From ${m} men and ${w} women a team of ${k} is to be chosen. In how many ways can this be done if ${c}?`;
    const total2 = choose(n, k);
    const term2 = (j) => ({ j, a: choose(w, j), b: choose(m, k - j), v: choose(w, j) * choose(m, k - j) });
    if (form === 0) {
      const x = rng.int(1, 2);
      need(x < k, "x too big");
      cond = `the team has at most ${x === 1 ? "1 woman" : `${x} women`}`;
      test.push((_a, women) => women <= x);
      const ts = Array.from({ length: x + 1 }, (_, j) => term2(j));
      value = ts.reduce((a, t) => a + t.v, 0);
      lines = [`At most ${x} ${x === 1 ? "woman" : "women"} means 0 up to ${x}; the rest are men. Add the cases.`, `${ts.map((t) => `${wm(t.j)}: ${w}C${t.j} \xD7 ${m}C${k - t.j} = ${t.a} \xD7 ${t.b} = ${t.v}`).join("; ")}.`, `Answer = ${ts.map((t) => t.v).join(" + ")} = ${value}.`];
    } else if (form === 1) {
      const x = rng.int(1, k - 1);
      cond = `the team has exactly ${x === 1 ? "1 woman" : `${x} women`}`;
      test.push((_a, women) => women === x);
      const t = term2(x);
      value = t.v;
      lines = [`Exactly ${x} woman means the other ${k - x} are men: choose each group and multiply.`, `Women: ${cShort(w, x)}.`, `Men: ${cShort(m, k - x)}.`, `Answer = ${t.a} \xD7 ${t.b} = ${t.v}.`];
    } else if (form === 2) {
      cond = "the team has at least 2 men";
      test.push((men) => men >= 2);
      const zeroM = choose(w, k);
      const oneM = m * choose(w, k - 1);
      value = total2 - zeroM - oneM;
      lines = [`At least 2 men = total \u2212 (no man) \u2212 (exactly 1 man).`, `Total = ${cShort(n, k)}.`, `No man = ${cShort(w, k)}; exactly 1 man = ${m} \xD7 ${cShort(w, k - 1)} = ${oneM}.`, `Answer = ${total2} \u2212 ${zeroM} \u2212 ${oneM} = ${value}.`];
    } else if (form === 3) {
      cond = "a particular man and a particular woman are both in the team";
      test.push((_a, _b, idx) => idx.includes(0) && idx.includes(m));
      value = choose(n - 2, k - 2);
      lines = [`Those two are in already: choose the other ${k - 2} from the remaining ${n - 2} people.`, `Answer = ${cShort(n - 2, k - 2)}.`];
    } else if (form === 4) {
      cond = "a particular man and a particular woman are not both in the team";
      test.push((_a, _b, idx) => !(idx.includes(0) && idx.includes(m)));
      const both = choose(n - 2, k - 2);
      value = total2 - both;
      lines = [`"Not both" = total \u2212 (both in).`, `Total = ${cShort(n, k)}.`, `Both in: the other ${k - 2} come from ${n - 2}: ${cShort(n - 2, k - 2)}.`, `Answer = ${total2} \u2212 ${both} = ${value}.`];
    } else {
      need(k % 2 === 1, "majority needs an odd team");
      const need2 = (k + 1) / 2;
      cond = "the women are in a majority in the team";
      test.push((_a, women) => women >= need2);
      const ts = Array.from({ length: k - need2 + 1 }, (_, i) => term2(need2 + i));
      value = ts.reduce((a, t) => a + t.v, 0);
      lines = [`A team of ${k} has a woman majority when it has ${need2} or more women.`, `${ts.map((t) => `${wm(t.j)}: ${t.a} \xD7 ${t.b} = ${t.v}`).join("; ")}.`, `Answer = ${ts.map((t) => t.v).join(" + ")} = ${value}.`];
    }
    eachSubset(n, k, (idx) => {
      const men = idx.filter((i) => i < m).length;
      if (test[0](men, k - men, idx)) cnt++;
    });
    ensure(cnt === value, "team: listing and formula disagree");
    if (cnt < 2) continue;
    return withSc2(nq(rng, TOPIC7, stem(cond), cnt, [total2, cnt + choose(m, 2), cnt - 5 > 0 ? cnt - 5 : cnt + 7, choose(n - 2, k - 2)], `Total teams without a condition = ${n}C${k} = ${total2}.
With the condition: ${lines.join(" ")}`), value, ...lines);
  }
  throw new Error("committeeMW could not build a question");
}
function teams(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  if (form === 0) {
    const n2 = rng.int(13, 15);
    const b = rng.int(4, 6);
    const x = rng.int(2, 4);
    const size = 11;
    need(size - b <= n2 - b, "enough others");
    let cnt = 0;
    eachSubset(n2, size, (idx) => {
      if (idx.filter((i) => i < b).length >= x) cnt++;
    });
    const direct2 = [];
    for (let j = x; j <= b; j++) direct2.push({ j, v: choose(b, j) * choose(n2 - b, size - j) });
    const less = [];
    for (let j = 0; j < x; j++) less.push({ j, v: choose(b, j) * choose(n2 - b, size - j) });
    const total2 = choose(n2, size);
    const viaDirect = direct2.reduce((a, t) => a + t.v, 0);
    const viaComp = total2 - less.reduce((a, t) => a + t.v, 0);
    ensure(viaDirect === cnt && viaComp === cnt, "bowlers: listing and formulas disagree");
    need(cnt > 1, "too few");
    const useComp = less.length <= direct2.length;
    const lines = useComp ? [`"At least ${x}" is quicker as total \u2212 fewer than ${x} bowlers.`, `Total = ${cShort(n2, size)}.`, `${less.map((t) => `${t.j} ${t.j === 1 ? "bowler" : "bowlers"}: ${b}C${t.j} \xD7 ${n2 - b}C${size - t.j} = ${choose(b, t.j)} \xD7 ${choose(n2 - b, size - t.j)} = ${t.v}`).join("; ")}.`, `Answer = ${total2} \u2212 ${less.map((t) => t.v).join(" \u2212 ")} = ${viaComp}.`] : [`Add the cases ${x} to ${b} bowlers; the rest are non-bowlers.`, `${direct2.map((t) => `${t.j} ${t.j === 1 ? "bowler" : "bowlers"}: ${b}C${t.j} \xD7 ${n2 - b}C${size - t.j} = ${choose(b, t.j)} \xD7 ${choose(n2 - b, size - t.j)} = ${t.v}`).join("; ")}.`, `Answer = ${direct2.map((t) => t.v).join(" + ")} = ${viaDirect}.`];
    return withSc2(nq(rng, TOPIC7, `A cricket team of 11 is to be chosen from ${n2} players, of whom ${b} are bowlers. In how many ways can the team be chosen so that it has at least ${x} bowlers?`, cnt, [total2, cnt - 1, cnt + b, viaDirect - direct2[0].v], `Total ${n2}C11 = ${total2}.
${lines.slice(1).join(" ")}`), cnt, ...lines);
  }
  if (form === 1) {
    const n2 = rng.int(7, 12);
    const k = rng.int(3, 5);
    let cnt = 0;
    eachSubset(n2, k, (idx) => {
      if (!(idx.includes(0) && idx.includes(1))) cnt++;
    });
    const both = choose(n2 - 2, k - 2);
    ensure(cnt === choose(n2, k) - both, "two never together: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can a team of ${k} be chosen from ${n2} persons so that two particular persons are never both in the team?`, cnt, [choose(n2, k), both, choose(n2 - 2, k), cnt + n2], `Total ${n2}C${k} = ${choose(n2, k)} minus the teams containing both = ${n2 - 2}C${k - 2} = ${both}.`), cnt, `"Never both" = total \u2212 teams that contain both.`, `Total = ${cShort(n2, k)}.`, `Both in: the other ${k - 2} from ${n2 - 2}: ${cShort(n2 - 2, k - 2)}. Answer = ${choose(n2, k)} \u2212 ${both} = ${cnt}.`);
  }
  if (form === 2) {
    const r = rng.int(3, 7);
    const b = rng.int(3, 7);
    const k = rng.int(3, Math.min(5, r + b - 1));
    let cnt = 0;
    eachSubset(r + b, k, (idx) => {
      const reds = idx.filter((i) => i < r).length;
      if (reds >= 1 && reds < k) cnt++;
    });
    const formula2 = choose(r + b, k) - choose(r, k) - choose(b, k);
    ensure(cnt === formula2, "both colours: listing and formula disagree");
    need(cnt > 1, "too few");
    return withSc2(nq(rng, TOPIC7, `A box holds ${r} red and ${b} blue pens. In how many ways can ${k} pens be chosen so that at least one pen of each colour is included?`, cnt, [choose(r + b, k), r * b, formula2 + r, choose(r, k) + choose(b, k)], `Total ${choose(r + b, k)} minus all red ${choose(r, k)} minus all blue ${choose(b, k)} = ${cnt}.`), formula2, `"At least one of each colour" = total \u2212 all red \u2212 all blue.`, `Total = ${cShort(r + b, k)}.`, `All red = ${cShort(r, k)}; all blue = ${cShort(b, k)}. Answer = ${choose(r + b, k)} \u2212 ${choose(r, k)} \u2212 ${choose(b, k)} = ${formula2}.`);
  }
  if (form === 3) {
    const n2 = rng.int(8, 12);
    const k = rng.int(3, 5);
    let cnt = 0;
    eachSubset(n2, k, () => {
      cnt += k;
    });
    ensure(cnt === n2 * choose(n2 - 1, k - 1), "captain: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `In how many ways can a team of ${k} players be chosen from ${n2} players, with one member of the team named captain?`, cnt, [choose(n2, k), perms(n2, k), choose(n2, k) + k, n2 * choose(n2, k - 1)], `Choose the team ${n2}C${k} = ${choose(n2, k)} and then the captain in ${k} ways: ${choose(n2, k) * k}.`), choose(n2, k) * k, `Pick the team first, then the captain from its ${k} members.`, `${cShort(n2, k)}.`, `Answer = ${choose(n2, k)} \xD7 ${k} = ${choose(n2, k) * k}.`);
  }
  const options = [[6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 2]];
  const [n, g] = rng.pick(options);
  const s = n / g;
  let labelled = 0;
  const assign = [];
  const rec = (i) => {
    if (i === n) {
      const sizes = new Array(g).fill(0);
      for (const x of assign) sizes[x]++;
      if (sizes.every((z) => z === s)) labelled++;
      return;
    }
    for (let x = 0; x < g; x++) {
      assign.push(x);
      rec(i + 1);
      assign.pop();
    }
  };
  rec(0);
  const unlabelled = labelled / fact(g);
  const formula = fact(n) / (fact(s) ** g * fact(g));
  ensure(Number.isInteger(unlabelled) && unlabelled === formula, "equal groups: listing and formula disagree");
  const sizeWord = g === 2 ? `two groups of ${s}` : `${g} groups of ${s} each`;
  return withSc2(nq(rng, TOPIC7, `In how many ways can ${n} students be divided equally into ${sizeWord}, if the groups are not named or ordered?`, unlabelled, [labelled, unlabelled * 2, unlabelled + n, fact(n) / fact(s)], `Named groups: ${n}!/(${s}!)^${g} = ${labelled}. The ${g} groups are alike, so divide by ${g}! = ${fact(g)}: ${unlabelled}.`), formula, `If the groups were named: ${n}!/(${Array(g).fill(`${s}!`).join(" \xD7 ")}) = ${labelled}.`, `Unnamed groups can be swapped round, so divide by ${g}! = ${fact(g)}.`, `Answer = ${labelled}/${fact(g)} = ${unlabelled}.`);
}
function numbers2(rng) {
  const form = rng.int(0, 4);
  if (form === 2) {
    const n2 = rng.int(5, 7);
    const k2 = rng.int(3, 4);
    const dd = rng.int(2, n2 - 1);
    const X = dd * 10 ** (k2 - 1);
    const pool2 = Array.from({ length: n2 }, (_, i) => i + 1);
    let cnt2 = 0;
    eachOrdered(n2, k2, (p) => {
      const val = p.reduce((a, i) => a * 10 + pool2[i], 0);
      if (val > X) cnt2++;
    });
    const formula2 = (n2 - dd + 1) * perms(n2 - 1, k2 - 1);
    ensure(cnt2 === formula2, "greater than: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many ${k2}-digit numbers greater than ${X} can be formed using the digits ${pool2.join(", ")} without repeating any digit?`, cnt2, [perms(n2, k2), (n2 - dd) * perms(n2 - 1, k2 - 1), cnt2 + n2, perms(n2 - 1, k2 - 1)], `The first digit must be ${dd} or more: ${n2 - dd + 1} choices; the other ${k2 - 1} places: ${n2 - 1}P${k2 - 1}. Total ${cnt2}.`), formula2, `A ${k2}-digit number above ${X} needs a first digit of ${dd} or more: ${pool2.filter((x) => x >= dd).join(", ")}, so ${n2 - dd + 1} choices.`, `The other ${k2 - 1} places from the remaining ${n2 - 1} digits: ${downText(n2 - 1, k2 - 1)} = ${perms(n2 - 1, k2 - 1)}.`, `Answer = ${n2 - dd + 1} \xD7 ${perms(n2 - 1, k2 - 1)} = ${formula2}.`);
  }
  const n = rng.int(6, 8);
  const pool = Array.from({ length: n }, (_, i) => i);
  const k = rng.int(3, 4);
  const list2 = pool.join(", ");
  const lead = n - 1;
  if (form === 0) {
    let cnt2 = 0;
    eachOrdered(n, k, (p) => {
      if (p[0] !== 0) cnt2++;
    });
    const formula2 = lead * perms(n - 1, k - 1);
    ensure(cnt2 === formula2, "zero cannot lead: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many ${k}-digit numbers can be formed using the digits ${list2}, if no digit may be repeated?`, cnt2, [perms(n, k), perms(n, k) - perms(n - 1, k - 1) + n, cnt2 + perms(n - 1, k - 1), n * perms(n - 1, k - 1)], `First digit cannot be 0: ${lead} choices; other places ${n - 1}P${k - 1} = ${perms(n - 1, k - 1)}. Total ${cnt2}.`), formula2, `0 cannot be the first digit: ${lead} choices there.`, `The other ${k - 1} places from the remaining ${n - 1} digits (0 is allowed now): ${downText(n - 1, k - 1)} = ${perms(n - 1, k - 1)}.`, `Answer = ${lead} \xD7 ${perms(n - 1, k - 1)} = ${formula2}.`);
  }
  if (form === 1) {
    let cnt2 = 0;
    eachOrdered(n, k, (p) => {
      if (p[0] !== 0 && p[k - 1] % 2 === 0) cnt2++;
    });
    const evens2 = pool.filter((x) => x > 0 && x % 2 === 0).length;
    const endZero = perms(n - 1, k - 1);
    const endEven = evens2 * (n - 2) * perms(n - 2, k - 2);
    ensure(cnt2 === endZero + endEven, "even numbers with 0: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many even ${k}-digit numbers can be formed using the digits ${list2}, if no digit may be repeated?`, cnt2, [perms(n, k) / 2, evens2 * lead * perms(n - 2, k - 2), cnt2 + endZero, endEven], `Units digit 0: ${n - 1}P${k - 1} = ${endZero}. Units digit non-zero even (${evens2} choices): first digit ${n - 2} ways, middle ${n - 2}P${k - 2} = ${perms(n - 2, k - 2)}: ${endEven}. Total ${cnt2}.`), endZero + endEven, `Split by the units digit, because 0 cannot lead. Units digit 0: the other ${k - 1} places from ${n - 1} digits: ${downText(n - 1, k - 1)} = ${endZero}.`, `Units digit a non-zero even (${evens2} choices): first place ${n - 2} ways (not 0, not the units digit), middle ${k - 2} places ${downText(n - 2, k - 2)} = ${perms(n - 2, k - 2)}.`, `That case = ${evens2} \xD7 ${n - 2} \xD7 ${perms(n - 2, k - 2)} = ${endEven}.`, `Answer = ${endZero} + ${endEven} = ${endZero + endEven}.`);
  }
  const kk = 3;
  const even = form === 4;
  let cnt = 0;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) if (a !== 0 && (!even || c % 2 === 0)) cnt++;
  const evens = pool.filter((x) => x % 2 === 0).length;
  const formula = even ? lead * n * evens : lead * n * n;
  ensure(cnt === formula, "with repetition: listing and formula disagree");
  return withSc2(nq(rng, TOPIC7, `How many${even ? " even" : ""} ${kk}-digit numbers can be formed using the digits ${list2}, if digits may be repeated?`, cnt, [n ** kk, even ? lead * n * n : lead * n * evens, cnt + n, perms(n, kk)], `First place ${lead} (not 0), middle ${n}, units ${even ? `${evens} (even digits)` : n}: ${cnt}.`), formula, `With repetition every place is independent. First place: ${lead} choices (not 0).`, `Middle place: ${n} choices; units place: ${even ? `${evens} choices (even digits ${pool.filter((x) => x % 2 === 0).join(", ")})` : `${n} choices`}.`, `Answer = ${lead} \xD7 ${n} \xD7 ${even ? evens : n} = ${formula}.`);
}
function geometry(rng, d) {
  const form = rng.int(0, d === "hard" ? 7 : 5);
  if (form === 0) {
    const n2 = rng.int(6, 14);
    let cnt = 0;
    eachSubset(n2, 3, () => cnt++);
    ensure(cnt === choose(n2, 3), "triangles: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many triangles can be formed by joining ${n2} points in a plane, no three of which are in a straight line?`, cnt, [choose(n2, 2), perms(n2, 3), cnt + n2, choose(n2, 4)], `Any 3 points make a triangle: ${n2}C3 = ${cnt}.`), choose(n2, 3), `Any 3 of the points give a triangle (none are collinear): ${n2}C3.`, cShort(n2, 3));
  }
  if (form === 1 || form === 2) {
    const n2 = rng.int(8, 14);
    const c = rng.int(4, 6);
    if (form === 1) {
      let cnt = 0;
      eachSubset(n2, 3, (idx) => {
        if (!idx.every((i) => i < c)) cnt++;
      });
      const formula2 = choose(n2, 3) - choose(c, 3);
      ensure(cnt === formula2, "triangles with collinear points: listing and formula disagree");
      return withSc2(nq(rng, TOPIC7, `${n2} points are marked in a plane. ${c} of them lie on one straight line and no other three are collinear. How many triangles can be formed with these points as vertices?`, cnt, [choose(n2, 3), cnt + choose(c, 3), choose(n2, 3) - c, choose(n2 - c, 3)], `${n2}C3 = ${choose(n2, 3)}, minus ${c}C3 = ${choose(c, 3)} useless triples (all on the line) = ${cnt}.`), formula2, `All triples = ${cShort(n2, 3)}.`, `Three points on the line give no triangle: ${cShort(c, 3)}.`, `Answer = ${choose(n2, 3)} \u2212 ${choose(c, 3)} = ${formula2}.`);
    }
    const keys = /* @__PURE__ */ new Set();
    eachSubset(n2, 2, ([i, j]) => keys.add(i < c && j < c ? "line" : `${i}-${j}`));
    const formula = choose(n2, 2) - choose(c, 2) + 1;
    ensure(keys.size === formula, "lines: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `${n2} points are marked in a plane. ${c} of them lie on one straight line and no other three are collinear. How many different straight lines can be drawn through pairs of these points?`, keys.size, [choose(n2, 2), choose(n2, 2) - choose(c, 2), choose(n2, 2) - choose(c, 2) + 2, formula + c], `Pairs ${n2}C2 = ${choose(n2, 2)}; the ${c}C2 = ${choose(c, 2)} pairs on the common line make only 1 line: ${choose(n2, 2)} \u2212 ${choose(c, 2)} + 1 = ${formula}.`), formula, `Every pair of points gives a line: ${cShort(n2, 2)}.`, `But the ${c} collinear points make just 1 line, not ${cShort(c, 2).split(" = ").pop()}: subtract ${choose(c, 2)}, add 1.`, `Lines = ${choose(n2, 2)} \u2212 ${choose(c, 2)} + 1 = ${formula}.`);
  }
  if (form === 3) {
    const n2 = rng.int(6, 16);
    const D = n2 * (n2 - 3) / 2;
    let found = 0;
    for (let s = 3; s < 40; s++) if (s * (s - 3) / 2 === D) found = s;
    ensure(found === n2, "diagonals inverse mismatch");
    return withSc2(nq(rng, TOPIC7, `A polygon has ${D} diagonals. How many sides does it have?`, n2, [n2 + 1, n2 - 1, D / 2, n2 + 2], `n(n \u2212 3)/2 = ${D} \u21D2 n(n \u2212 3) = ${2 * D} = ${n2} \xD7 ${n2 - 3}, so n = ${n2}.`), found, `Diagonals = n(n \u2212 3)/2, so n(n \u2212 3) = 2 \xD7 ${D} = ${2 * D}.`, `Two numbers 3 apart with product ${2 * D}: ${found} and ${found - 3}. So n = ${found}.`);
  }
  if (form === 4) {
    const m = rng.int(3, 8);
    const n2 = rng.int(3, 8);
    let cnt = 0;
    for (let x1 = 0; x1 <= m; x1++) for (let x2 = x1 + 1; x2 <= m; x2++) for (let y1 = 0; y1 <= n2; y1++) for (let y2 = y1 + 1; y2 <= n2; y2++) cnt++;
    ensure(cnt === choose(m + 1, 2) * choose(n2 + 1, 2), "rectangles: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many rectangles of all sizes can be found on a board of ${m} \xD7 ${n2} squares?`, cnt, [m * n2, choose(m, 2) * choose(n2, 2), m * (m + 1) * n2 * (n2 + 1) / 2, cnt + m], `A rectangle is fixed by 2 of the ${m + 1} vertical lines and 2 of the ${n2 + 1} horizontal lines: ${m + 1}C2 \xD7 ${n2 + 1}C2 = ${choose(m + 1, 2)} \xD7 ${choose(n2 + 1, 2)} = ${cnt}.`), choose(m + 1, 2) * choose(n2 + 1, 2), `The board has ${m + 1} vertical and ${n2 + 1} horizontal lines. A rectangle = 2 vertical lines + 2 horizontal lines.`, `${m + 1}C2 = ${choose(m + 1, 2)}; ${n2 + 1}C2 = ${choose(n2 + 1, 2)}.`, `Rectangles = ${choose(m + 1, 2)} \xD7 ${choose(n2 + 1, 2)} = ${choose(m + 1, 2) * choose(n2 + 1, 2)}.`);
  }
  if (form === 5) {
    const n2 = rng.int(3, 9);
    let cnt = 0;
    for (let s = 1; s <= n2; s++) for (let x = 0; x + s <= n2; x++) for (let y = 0; y + s <= n2; y++) cnt++;
    const formula = n2 * (n2 + 1) * (2 * n2 + 1) / 6;
    ensure(cnt === formula, "squares: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many squares of all sizes can be found on a ${n2} \xD7 ${n2} board of squares?`, cnt, [n2 * n2, choose(n2 + 1, 2) ** 2, cnt + n2, formula - n2], `Squares of side s fit in (${n2} \u2212 s + 1)\xB2 places: ${Array.from({ length: n2 }, (_, i) => `${n2 - i}\xB2`).join(" + ")} = ${cnt}.`), formula, `Squares of side s fit (${n2} \u2212 s + 1)\xB2 ways, so add 1\xB2 + 2\xB2 + \u2026 + ${n2}\xB2.`, `Sum of squares = n(n + 1)(2n + 1)/6 = ${n2} \xD7 ${n2 + 1} \xD7 ${2 * n2 + 1}/6 = ${formula}.`);
  }
  const n = rng.int(8, 12);
  const adj = (a, b) => (b - a + n) % n === 1 || (a - b + n) % n === 1;
  let none = 0;
  let one2 = 0;
  eachSubset(n, 3, ([a, b, c]) => {
    const sides = [adj(a, b), adj(b, c), adj(a, c)].filter(Boolean).length;
    if (sides === 0) none++;
    else if (sides === 1) one2++;
  });
  if (form === 6) {
    const formula = choose(n, 3) - n * (n - 4) - n;
    ensure(none === formula, "no common side: listing and formula disagree");
    return withSc2(nq(rng, TOPIC7, `How many triangles can be formed by joining vertices of a polygon with ${n} sides so that none of the sides of the triangle is a side of the polygon?`, none, [choose(n, 3), n * (n - 4), choose(n, 3) - n * (n - 4), none + n], `Total ${choose(n, 3)} minus exactly-one-side-common ${n * (n - 4)} minus two-sides-common ${n} = ${none}.`), formula, `Total triangles = ${cShort(n, 3)}.`, `Two sides common: ${n} (one at each vertex). Exactly one side common: ${n} sides \xD7 ${n - 4} third vertices = ${n * (n - 4)}.`, `None = ${choose(n, 3)} \u2212 ${n * (n - 4)} \u2212 ${n} = ${formula}.`);
  }
  ensure(one2 === n * (n - 4), "one common side: listing and formula disagree");
  return withSc2(nq(rng, TOPIC7, `How many triangles can be formed by joining vertices of a polygon with ${n} sides so that exactly one side of the triangle is a side of the polygon?`, one2, [choose(n, 3) - n, n * (n - 3), n * (n - 5), one2 + n], `Choose the common side in ${n} ways; the third vertex must avoid that side's two ends and their two neighbours: ${n - 4} ways. ${n} \xD7 ${n - 4} = ${one2}.`), n * (n - 4), `Pick the polygon side that the triangle shares: ${n} ways.`, `The third vertex cannot be the 2 ends of that side or the 2 neighbours (they would add a second side): ${n} \u2212 4 = ${n - 4} choices.`, `Answer = ${n} \xD7 ${n - 4} = ${n * (n - 4)}.`);
}
var PC_TEMPLATES = [
  { name: "pc2-nprncr", gen: nprncr },
  { name: "pc2-principle", gen: (r) => principle(r) },
  { name: "pc2-lettersrep", gen: lettersRepeat },
  { name: "pc2-vowels", gen: (r) => vowelsTogether(r) },
  { name: "pc2-circular", gen: (r) => circular(r) },
  { name: "pc2-committee", gen: committeeMW },
  { name: "pc2-teams", gen: teams },
  { name: "pc2-numbers", gen: (r) => numbers2(r) },
  { name: "pc2-geometry", gen: geometry }
];

// src/lib/arithmetic/groups/probabilityPr.ts
var f1 = F(1);
var fs = (x) => fracStr(x);
function coins(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, hard ? 6 : 4);
  const n = form === 4 ? rng.int(3, 5) : rng.int(3, hard ? 7 : 5);
  const tot = 2 ** n;
  const heads = (mask) => mask.toString(2).split("1").length - 1;
  const count = (test) => {
    let c = 0;
    for (let mask = 0; mask < tot; mask++) if (test(heads(mask), mask)) c++;
    return c;
  };
  const head = `A fair coin is tossed ${n} times.`;
  if (form === 0) {
    const k2 = rng.int(1, n - 1);
    const fav2 = count((h) => h === k2);
    ensure(fav2 === choose(n, k2), "coins exactly k: listing and formula disagree");
    return probCount(rng, `${head} What is the probability of getting exactly ${k2} head${k2 === 1 ? "" : "s"}?`, fav2, tot, [F(k2, n), F(choose(n, k2), 2 * n)], `There are 2^${n} = ${tot} outcomes; ${cShort(n, k2)} of them have exactly ${k2} heads.`, `${n} tosses give 2^${n} = ${tot} equally likely outcomes.`, `Exactly ${k2} heads: choose which ${k2} of the ${n} tosses are heads. ${cShort(n, k2)}.`, pLine(choose(n, k2), tot));
  }
  if (form === 1) {
    const fav2 = count((h) => h >= 1);
    ensure(fav2 === tot - 1, "coins at least one head: listing and formula disagree");
    return probCount(rng, `${head} What is the probability of getting at least one head?`, fav2, tot, [F(1, tot), F(1, 2)], `P(at least one head) = 1 \u2212 P(no head) = 1 \u2212 1/${tot}.`, `"At least one" = 1 \u2212 P(none).`, `P(no head) = (1/2)^${n} = 1/${tot}.`, `P = 1 \u2212 1/${tot} = ${tot - 1}/${tot}.`);
  }
  if (form === 2) {
    const k2 = rng.int(2, n - 1);
    const terms = Array.from({ length: n - k2 + 1 }, (_, i) => ({ j: k2 + i, v: choose(n, k2 + i) }));
    const fav2 = count((h) => h >= k2);
    ensure(fav2 === terms.reduce((a, t) => a + t.v, 0), "coins at least k: listing and formula disagree");
    const sum2 = terms.reduce((a, t) => a + t.v, 0);
    return probCount(rng, `${head} What is the probability of getting at least ${k2} heads?`, fav2, tot, [F(1, 2), F(choose(n, k2), tot)], `Add the cases ${k2} to ${n} heads: ${terms.map((t) => `${n}C${t.j} = ${t.v}`).join(", ")}; out of ${tot}.`, `${tot} equally likely outcomes. Add the ways for ${k2} up to ${n} heads.`, `${terms.map((t) => `${t.j} ${t.j === 1 ? "head" : "heads"}: ${n}C${t.j} = ${t.v}`).join("; ")}.`, `Favourable = ${terms.map((t) => t.v).join(" + ")} = ${sum2}.`, pLine(sum2, tot));
  }
  if (form === 3) {
    const k2 = rng.int(1, n - 2);
    const terms = Array.from({ length: k2 + 1 }, (_, j) => ({ j, v: choose(n, j) }));
    const fav2 = count((h) => h <= k2);
    const sum2 = terms.reduce((a, t) => a + t.v, 0);
    ensure(fav2 === sum2, "coins at most k: listing and formula disagree");
    return probCount(rng, `${head} What is the probability of getting at most ${k2} head${k2 === 1 ? "" : "s"}?`, fav2, tot, [F(k2, n), F(choose(n, k2), tot)], `Add the cases 0 to ${k2} heads: ${terms.map((t) => `${n}C${t.j} = ${t.v}`).join(", ")}; out of ${tot}.`, `${tot} equally likely outcomes. At most ${k2} heads = 0 up to ${k2} heads.`, `${terms.map((t) => `${t.j} ${t.j === 1 ? "head" : "heads"}: ${n}C${t.j} = ${t.v}`).join("; ")}.`, `Favourable = ${terms.map((t) => t.v).join(" + ")} = ${sum2}.`, pLine(sum2, tot));
  }
  if (form === 4) {
    const fav2 = count((h) => h === 0 || h === n);
    ensure(fav2 === 2, "coins same face: listing disagrees");
    return probCount(rng, `${n} fair coins are tossed together. What is the probability that all of them show the same face?`, fav2, tot, [F(1, tot), F(1, 2)], `Only all heads or all tails: 2 outcomes out of 2^${n} = ${tot}.`, `${n} coins: 2^${n} = ${tot} outcomes.`, `All the same face: all heads or all tails, just 2 outcomes.`, pLine(2, tot));
  }
  if (form === 5) {
    const fav2 = count((h) => h >= 1 && h <= n - 1);
    ensure(fav2 === tot - 2, "coins both faces: listing and formula disagree");
    return probCount(rng, `${head} What is the probability of getting at least one head and at least one tail?`, fav2, tot, [F(1, tot), F(tot - 1, tot)], `P = 1 \u2212 P(all heads) \u2212 P(all tails) = 1 \u2212 2/${tot}.`, `Easiest by the complement: the only failures are all heads and all tails.`, `P(all heads or all tails) = 2/${tot} = ${fq(2, tot)}.`, `P = 1 \u2212 ${fq(2, tot)} = ${fq(tot - 2, tot)}.`);
  }
  const k = rng.int(2, n - 1);
  const fav = count((h, mask) => h === k && (mask & 1) === 1);
  ensure(fav === choose(n - 1, k - 1), "coins first head: listing and formula disagree");
  return probCount(rng, `${head} What is the probability that the first toss is a head and there are exactly ${k} heads in all?`, fav, tot, [F(choose(n, k), tot), F(k, n)], `First toss is a head; the other ${k - 1} heads are among the remaining ${n - 1} tosses: ${n - 1}C${k - 1} = ${fav} ways out of ${tot}.`, `${tot} equally likely outcomes.`, `The first toss is a head already, so ${k - 1} more heads are needed among the other ${n - 1} tosses: ${cShort(n - 1, k - 1)}.`, pLine(fav, tot));
}
var suitOf = (i) => Math.floor(i / 13);
var rankOf = (i) => i % 13;
var isFace = (i) => rankOf(i) >= 10;
function seq(fsq) {
  const p = fsq.reduce((a, [x, y]) => fmul(a, F(x, y)), f1);
  const raw = fsq.map(([x, y]) => `${x}/${y}`).join(" \xD7 ");
  const red = fsq.map(([x, y]) => fq(x, y)).join(" \xD7 ");
  return { p, text: `P = ${raw}${red !== raw ? ` = ${red}` : ""} = ${fs(p)}.` };
}
function cardsMore(rng, d) {
  const three2 = d === "hard" && rng.chance(0.5);
  const k = three2 ? 3 : 2;
  const pairForm = rng.int(0, 6);
  const tripleForm = rng.int(0, 3);
  const intro = `${three2 ? "Three" : "Two"} cards are drawn at random, without replacement, from a well-shuffled pack of 52 cards.`;
  const total2 = choose(52, k);
  let fav = 0;
  let cond = "";
  let extra = [];
  let why = "";
  let lines = [];
  let p;
  const test = [];
  if (!three2) {
    if (pairForm === 0) {
      cond = "one is an ace and the other is a king";
      test.push((c) => rankOf(c[0]) === 0 && rankOf(c[1]) === 12 || rankOf(c[0]) === 12 && rankOf(c[1]) === 0);
      const f2 = 4 * 4;
      p = F(f2, total2);
      lines = [`Total pairs = ${cShort(52, 2)}.`, `One ace (4 ways) and one king (4 ways): 4 \xD7 4 = ${f2} pairs.`, pLine(f2, total2)];
      extra = [F(f2, 52 * 52), F(2 * f2, total2)];
    } else if (pairForm === 1) {
      cond = "at least one of them is an ace";
      test.push((c) => c.some((x) => rankOf(x) === 0));
      p = fsub(f1, F(choose(48, 2), total2));
      lines = [`"At least one ace" = 1 \u2212 P(no ace).`, `No ace: both from the 48 other cards: 48/52 \xD7 47/51 = ${fs(fmul(F(48, 52), F(47, 51)))}.`, `P = 1 \u2212 ${fs(fmul(F(48, 52), F(47, 51)))} = ${fs(p)}.`];
      extra = [F(8, 52), F(choose(48, 2), total2)];
    } else if (pairForm === 2) {
      cond = "neither of them is a face card";
      test.push((c) => c.every((x) => !isFace(x)));
      p = fmul(F(40, 52), F(39, 51));
      lines = [`52 \u2212 12 face cards = 40 cards that are not face cards.`, ...seq([[40, 52], [39, 51]]).text.split("\n")];
      extra = [F(40 * 40, 52 * 52), F(12, 52)];
    } else if (pairForm === 3) {
      cond = "they are of different suits";
      test.push((c) => suitOf(c[0]) !== suitOf(c[1]));
      p = F(39, 51);
      lines = [`The first card can be anything; the second must come from another suit: 52 \u2212 13 = 39 of the remaining 51.`, pLine(39, 51)];
      extra = [F(3, 4), F(12, 51)];
    } else if (pairForm === 4) {
      cond = "one is a heart and the other is a spade";
      test.push((c) => suitOf(c[0]) === 1 && suitOf(c[1]) === 0 || suitOf(c[0]) === 0 && suitOf(c[1]) === 1);
      const f2 = 13 * 13;
      p = F(f2, total2);
      lines = [`Total pairs = ${cShort(52, 2)}.`, `One of the 13 hearts and one of the 13 spades: 13 \xD7 13 = ${f2} pairs.`, pLine(f2, total2)];
      extra = [F(f2, 52 * 52), F(2 * f2, total2)];
    } else if (pairForm === 5) {
      cond = "both are face cards";
      test.push((c) => c.every(isFace));
      p = fmul(F(12, 52), F(11, 51));
      lines = [`There are 12 face cards (J, Q, K in 4 suits).`, ...seq([[12, 52], [11, 51]]).text.split("\n")];
      extra = [F(12 * 12, 52 * 52), F(12, 52)];
    } else {
      cond = "both cards have the same rank";
      test.push((c) => rankOf(c[0]) === rankOf(c[1]));
      p = F(3, 51);
      lines = [`The first card can be anything; the second must match its rank: 3 other cards of that rank out of 51.`, pLine(3, 51)];
      extra = [F(4, 52), F(1, 13)];
    }
    why = `Two cards: ${total2} equally likely pairs.`;
  } else {
    if (tripleForm === 0) {
      cond = "all three are hearts";
      test.push((c) => c.every((x) => suitOf(x) === 1));
      const s = seq([[13, 52], [12, 51], [11, 50]]);
      p = s.p;
      lines = [`Each pick must be a heart: 13 of 52, then 12 of 51, then 11 of 50.`, s.text];
      extra = [F(13 * 13 * 13, 52 ** 3), F(choose(13, 3), 52 * 51 * 50)];
    } else if (tripleForm === 1) {
      cond = "none of the three is an ace";
      test.push((c) => c.every((x) => rankOf(x) !== 0));
      const s = seq([[48, 52], [47, 51], [46, 50]]);
      p = s.p;
      lines = [`No ace: every pick comes from the 48 other cards.`, s.text];
      extra = [F(48 ** 3, 52 ** 3), F(4, 52)];
    } else if (tripleForm === 2) {
      cond = "all three are of different suits";
      test.push((c) => new Set(c.map(suitOf)).size === 3);
      const s = seq([[39, 51], [26, 50]]);
      p = s.p;
      lines = [`The first card can be anything. The second must avoid its suit: 39 of 51. The third must avoid both suits: 26 of 50.`, s.text];
      extra = [F(3 * 2, 4 * 4), F(39 * 26, 52 * 51)];
    } else {
      cond = "all three are kings";
      test.push((c) => c.every((x) => rankOf(x) === 12));
      const s = seq([[4, 52], [3, 51], [2, 50]]);
      p = s.p;
      lines = [`Kings one after another: 4 of 52, 3 of 51, 2 of 50.`, s.text];
      extra = [F(4, 52 * 52 * 52), F(choose(4, 3), 52)];
    }
    why = `Three cards: ${total2} equally likely triples.`;
  }
  eachSubset(52, k, (idx) => {
    if (test[0](idx)) fav++;
  });
  ensure(feq(p, F(fav, total2)), "cards: listing and the quick method disagree");
  return probDraft(rng, `${intro} What is the probability that ${cond}?`, p, extra, why, ...lines);
}
var ways2 = (s) => s < 2 || s > 12 ? 0 : 6 - Math.abs(7 - s);
function ways3(t) {
  let w = 0;
  for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) for (let c = b; c <= 6; c++) if (a + b + c === t) w += a === b && b === c ? 1 : a === b || b === c ? 3 : 6;
  return w;
}
function diceSum(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, hard ? 10 : 6);
  const two = form <= 6;
  const dice2 = [];
  const faces = two ? 2 : 3;
  const roll = new Array(faces).fill(1);
  const rec = (i) => {
    if (i === faces) {
      dice2.push([...roll]);
      return;
    }
    for (let v = 1; v <= 6; v++) {
      roll[i] = v;
      rec(i + 1);
    }
  };
  rec(0);
  const tot = dice2.length;
  const count = (test) => dice2.filter(test).length;
  const sum2 = (r) => r.reduce((a, b) => a + b, 0);
  const waysList = (sums2) => `${sums2.map((s) => `${s}: ${ways2(s)}`).join(", ")}`;
  const intro = two ? "Two fair dice are rolled." : "Three fair dice are rolled.";
  const ask = (c) => `${intro} What is the probability that ${c}?`;
  if (form === 0) {
    const t2 = rng.int(7, 10);
    const sums2 = Array.from({ length: 12 - t2 }, (_, i) => t2 + 1 + i);
    const fav2 = sums2.reduce((a, s) => a + ways2(s), 0);
    ensure(count((r) => sum2(r) > t2) === fav2, "dice sum greater: listing disagrees");
    return probCount(rng, ask(`the sum is greater than ${t2}`), fav2, tot, [F(ways2(t2 + 1), 36), F(fav2 + ways2(t2), 36)], `Sums from ${t2 + 1} to 12: ${waysList(sums2)}.`, `Sums above ${t2} are ${sums2.join(", ")}. Ways to make each (6 \u2212 |7 \u2212 sum|): ${waysList(sums2)}.`, `Favourable = ${sums2.map(ways2).join(" + ")} = ${fav2} out of 36.`, pLine(fav2, 36));
  }
  if (form === 1) {
    const t2 = rng.int(4, 7);
    const sums2 = Array.from({ length: t2 - 2 }, (_, i) => 2 + i);
    const fav2 = sums2.reduce((a, s) => a + ways2(s), 0);
    ensure(count((r) => sum2(r) < t2) === fav2, "dice sum less: listing disagrees");
    return probCount(rng, ask(`the sum is less than ${t2}`), fav2, tot, [F(ways2(t2), 36), F(fav2 + 1, 36)], `Sums from 2 to ${t2 - 1}: ${waysList(sums2)}.`, `Sums below ${t2} are ${sums2.join(", ")}. Ways to make each: ${waysList(sums2)}.`, `Favourable = ${sums2.map(ways2).join(" + ")} = ${fav2} out of 36.`, pLine(fav2, 36));
  }
  if (form === 2) {
    const a = rng.int(1, 6);
    const fav2 = count((r) => r.includes(a));
    ensure(fav2 === 36 - 25, "dice at least one: listing disagrees");
    return probCount(rng, ask(`at least one die shows a ${a}`), fav2, tot, [F(2, 6), F(25, 36)], `No ${a} on either die: 5 \xD7 5 = 25; so 36 \u2212 25 = 11.`, `"At least one" = 1 \u2212 P(none).`, `Neither die shows ${a}: (5/6) \xD7 (5/6) = 25/36.`, `P = 1 \u2212 25/36 = 11/36.`);
  }
  if (form === 3) {
    const s1 = rng.int(2, 12);
    const s2 = rng.int(2, 12);
    need(s1 < s2 && Math.abs(s1 - 7) !== Math.abs(s2 - 7), "sums too alike");
    const fav2 = ways2(s1) + ways2(s2);
    ensure(count((r) => sum2(r) === s1 || sum2(r) === s2) === fav2, "dice sum a or b: listing disagrees");
    return probCount(rng, ask(`the sum is ${s1} or ${s2}`), fav2, tot, [F(ways2(s1) * ways2(s2), 36), F(fav2, 12)], `Sum ${s1}: ${ways2(s1)} ways; sum ${s2}: ${ways2(s2)} ways.`, `Ways to make a sum = 6 \u2212 |7 \u2212 sum|: sum ${s1} \u2192 ${ways2(s1)}, sum ${s2} \u2192 ${ways2(s2)}.`, `"Or" with no overlap: ${ways2(s1)} + ${ways2(s2)} = ${fav2} out of 36.`, pLine(fav2, 36));
  }
  if (form === 4) {
    const prods = [4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30];
    const pr = rng.pick(prods);
    const pairs = [];
    for (let a = 1; a <= 6; a++) if (pr % a === 0 && pr / a <= 6) pairs.push([a, pr / a]);
    const fav2 = pairs.length;
    ensure(count((r) => r[0] * r[1] === pr) === fav2, "dice product: listing disagrees");
    return probCount(rng, ask(`the product of the two numbers is ${pr}`), fav2, tot, [F(fav2, 12), F(fav2 * 2, 36)], `Ordered pairs with product ${pr}: ${pairs.map(([a, b]) => `(${a},${b})`).join(" ")} = ${fav2}.`, `List the ordered pairs with product ${pr} and both numbers at most 6.`, `${pairs.map(([a, b]) => `(${a},${b})`).join(" ")}: ${fav2} pairs (each order counts).`, pLine(fav2, 36));
  }
  if (form === 5) {
    const t2 = rng.int(3, 11);
    const overlap = t2 % 2 === 0 && t2 / 2 >= 1 && t2 / 2 <= 6 ? 1 : 0;
    const fav2 = 6 + ways2(t2) - overlap;
    ensure(count((r) => r[0] === r[1] || sum2(r) === t2) === fav2, "dice doublet or sum: listing disagrees");
    return probCount(rng, ask(`the two numbers are the same or the sum is ${t2}`), fav2, tot, [F(6 + ways2(t2), 36), F(ways2(t2), 36)], `Doublets 6 + sum ${t2} ways ${ways2(t2)}${overlap ? " \u2212 1 counted twice" : ""} = ${fav2}.`, `Doublets: 6. Sum ${t2}: ${ways2(t2)} ways.`, overlap ? `The doublet (${t2 / 2},${t2 / 2}) is in both lists, so subtract it once: 6 + ${ways2(t2)} \u2212 1 = ${fav2}.` : `No overlap: 6 + ${ways2(t2)} = ${fav2}.`, pLine(fav2, 36));
  }
  if (form === 6) {
    const sums2 = [3, 6, 9, 12];
    const fav2 = sums2.reduce((a, s) => a + ways2(s), 0);
    ensure(count((r) => sum2(r) % 3 === 0) === fav2, "dice multiple of 3: listing disagrees");
    return probCount(rng, ask("the sum is a multiple of 3"), fav2, tot, [F(fav2, 12), F(fav2 + 1, 36)], `Sums 3, 6, 9, 12: ${waysList(sums2)}.`, `Multiples of 3 as sums: ${sums2.join(", ")}. Ways: ${waysList(sums2)}.`, `Favourable = ${sums2.map(ways2).join(" + ")} = ${fav2} out of 36.`, pLine(fav2, 36));
  }
  if (form === 7) {
    const fav2 = count((r) => r.includes(6));
    ensure(fav2 === 216 - 125, "three dice at least one six: listing disagrees");
    return probCount(rng, ask("at least one of them shows a 6"), fav2, tot, [F(1, 6), F(125, 216)], `No 6 on any die: 5\xB3 = 125 of 216; so 216 \u2212 125 = 91.`, `"At least one" = 1 \u2212 P(none).`, `No 6 on all three: (5/6)\xB3 = 125/216.`, `P = 1 \u2212 125/216 = 91/216.`);
  }
  if (form === 8) {
    const fav2 = count((r) => new Set(r).size === 3);
    ensure(fav2 === 6 * 5 * 4, "three dice all different: listing disagrees");
    return probCount(rng, ask("all three show different numbers"), fav2, tot, [F(1, 6), F(5, 6)], `First die any (6), second differs (5), third differs from both (4): 120 of 216.`, `Count the outcomes where all three differ: 6 \xD7 5 \xD7 4 = 120.`, pLine(120, 216), `(Or as chances: 1 \xD7 5/6 \xD7 4/6 = 20/36 = 5/9.)`);
  }
  if (form === 9) {
    const fav2 = count((r) => r.every((x) => x % 2 === 1));
    ensure(fav2 === 27, "three dice all odd: listing disagrees");
    return probCount(rng, ask("the product of the three numbers is odd"), fav2, tot, [F(1, 4), F(1, 2)], `Product odd needs all three odd: 3\xB3 = 27 of 216.`, `A product is odd only when every factor is odd.`, `Each die is odd with chance 1/2: (1/2)\xB3 = 1/8.`, pLine(27, 216));
  }
  const t = rng.int(5, 6);
  const sums = Array.from({ length: t - 2 }, (_, i) => 3 + i);
  const fav = sums.reduce((a, s) => a + ways3(s), 0);
  ensure(count((r) => sum2(r) <= t) === fav, "three dice sum at most: listing disagrees");
  return probCount(rng, ask(`the sum is at most ${t}`), fav, tot, [F(fav, 36), F(fav + 1, 216)], `Sums 3 to ${t}: ${sums.map((s) => `${s}: ${ways3(s)}`).join(", ")}; out of 216.`, `Count ways for each small sum (three equal numbers 1 way, two equal 3 ways, all different 6 ways).`, `${sums.map((s) => `sum ${s}: ${ways3(s)}`).join(", ")}.`, `Favourable = ${sums.map(ways3).join(" + ")} = ${fav} out of 216.`, pLine(fav, 216));
}
var frac = (x) => F(x[0], x[1]);
function independent(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, hard ? 5 : 3);
  const three2 = form >= 4;
  const ps = rng.sample(PROB_FRACS, three2 ? 3 : 2).map(frac);
  const qs = ps.map((p2) => fsub(f1, p2));
  const names = three2 ? ["A", "B", "C"] : ["A", "B"];
  const outcomes = [];
  const n = ps.length;
  for (let mask = 0; mask < 2 ** n; mask++) {
    const succ = ps.map((_, i) => (mask >> i & 1) === 1);
    outcomes.push({ succ, w: succ.reduce((w, s, i) => fmul(w, s ? ps[i] : qs[i]), f1) });
  }
  const prob = (test) => outcomes.filter((o) => test(o.succ)).reduce((a, o) => fadd(a, o.w), F(0));
  const fails = qs.map((q, i) => `P(${names[i]} fails) = 1 \u2212 ${fs(ps[i])} = ${fs(q)}`);
  if (!three2) {
    const head = `The probability that A solves a problem is ${fs(ps[0])} and that B solves it is ${fs(ps[1])}. A and B try independently.`;
    if (form === 0) {
      const p3 = prob((s) => s[0] || s[1]);
      const none = fmul(qs[0], qs[1]);
      ensure(feq(p3, fsub(f1, none)), "at least one solves: listing and complement disagree");
      return probDraft(rng, `${head} What is the probability that the problem is solved?`, p3, [fadd(ps[0], ps[1]), fmul(ps[0], ps[1])], `P(solved) = 1 \u2212 P(neither solves) = 1 \u2212 (${fs(qs[0])} \xD7 ${fs(qs[1])}).`, `"Solved" means at least one succeeds = 1 \u2212 P(both fail).`, `${fails[0]}; ${fails[1]}.`, `P(both fail) = ${fs(qs[0])} \xD7 ${fs(qs[1])} = ${fs(none)}.`, `P(solved) = 1 \u2212 ${fs(none)} = ${fs(p3)}.`);
    }
    if (form === 1) {
      const p3 = prob((s) => s[0] !== s[1]);
      const a = fmul(ps[0], qs[1]);
      const b = fmul(qs[0], ps[1]);
      ensure(feq(p3, fadd(a, b)), "exactly one solves: listing and formula disagree");
      return probDraft(rng, `${head} What is the probability that exactly one of them solves the problem?`, p3, [fadd(ps[0], ps[1]), fsub(f1, fmul(qs[0], qs[1]))], `Exactly one = (A solves, B fails) + (A fails, B solves).`, `Exactly one: either A solves and B fails, or A fails and B solves.`, `A only = ${fs(ps[0])} \xD7 ${fs(qs[1])} = ${fs(a)}; B only = ${fs(qs[0])} \xD7 ${fs(ps[1])} = ${fs(b)}.`, `P = ${fs(a)} + ${fs(b)} = ${fs(p3)}.`);
    }
    if (form === 2) {
      const p3 = prob((s) => s[0] && s[1]);
      return probDraft(rng, `${head} What is the probability that both of them solve the problem?`, p3, [fadd(ps[0], ps[1]), fsub(f1, fmul(qs[0], qs[1]))], `Independent events: multiply, ${fs(ps[0])} \xD7 ${fs(ps[1])}.`, `Independent events: "and" means multiply.`, `P(both) = ${fs(ps[0])} \xD7 ${fs(ps[1])} = ${fs(fmul(ps[0], ps[1]))}.`);
    }
    const p2 = prob((s) => !s[0] && !s[1]);
    return probDraft(rng, `${head} What is the probability that neither of them solves the problem?`, p2, [fmul(ps[0], ps[1]), fsub(f1, fmul(ps[0], ps[1]))], `Both fail: ${fs(qs[0])} \xD7 ${fs(qs[1])}.`, `${fails[0]}; ${fails[1]}.`, `P(neither) = ${fs(qs[0])} \xD7 ${fs(qs[1])} = ${fs(fmul(qs[0], qs[1]))}.`);
  }
  const headFixed = `A, B and C can hit a target with probabilities ${fs(ps[0])}, ${fs(ps[1])} and ${fs(ps[2])} respectively. Each fires one shot at the target.`;
  if (form === 4) {
    const p2 = prob((s) => s.some(Boolean));
    const none = fmul(fmul(qs[0], qs[1]), qs[2]);
    ensure(feq(p2, fsub(f1, none)), "three shooters at least one: listing and complement disagree");
    return probDraft(rng, `${headFixed} What is the probability that the target is hit at least once?`, p2, [fadd(fadd(ps[0], ps[1]), ps[2]), fmul(fmul(ps[0], ps[1]), ps[2])], `1 \u2212 P(all three miss) = 1 \u2212 ${fs(qs[0])} \xD7 ${fs(qs[1])} \xD7 ${fs(qs[2])}.`, `"At least once" = 1 \u2212 P(all miss).`, `${fails.join("; ")}.`, `P(all miss) = ${fs(qs[0])} \xD7 ${fs(qs[1])} \xD7 ${fs(qs[2])} = ${fs(none)}.`, `P(hit) = 1 \u2212 ${fs(none)} = ${fs(p2)}.`);
  }
  const p = prob((s) => s.filter(Boolean).length === 1);
  const terms = [0, 1, 2].map((i) => [0, 1, 2].reduce((w, j) => fmul(w, j === i ? ps[j] : qs[j]), f1));
  const sumT = terms.reduce(fadd, F(0));
  ensure(feq(p, sumT), "three shooters exactly one: listing and formula disagree");
  return probDraft(rng, `${headFixed} What is the probability that exactly one of them hits the target?`, p, [fadd(fadd(ps[0], ps[1]), ps[2]), fsub(f1, fmul(fmul(qs[0], qs[1]), qs[2]))], `Exactly one hits: add the three cases A only, B only, C only.`, `Exactly one hits: A only, B only or C only. Add the three cases.`, `${fails.join("; ")}.`, `A only = ${fs(terms[0])}; B only = ${fs(terms[1])}; C only = ${fs(terms[2])}.`, `P = ${terms.map(fs).join(" + ")} = ${fs(p)}.`);
}
function unionRule(rng) {
  const form = rng.int(0, 5);
  if (form === 4 || form === 5) {
    const [pa2, pb2] = rng.sample(PROB_FRACS, 2).map(frac);
    if (form === 4) {
      const both = fmul(pa2, pb2);
      const p3 = fsub(fadd(pa2, pb2), both);
      ensure(feq(p3, fsub(f1, fmul(fsub(f1, pa2), fsub(f1, pb2)))), "independent union: two methods disagree");
      return probDraft(rng, `A and B are independent events with P(A) = ${fs(pa2)} and P(B) = ${fs(pb2)}. What is P(A or B)?`, p3, [fadd(pa2, pb2), both], `P(A or B) = 1 \u2212 P(A fails) \xD7 P(B fails) = 1 \u2212 ${fs(fsub(f1, pa2))} \xD7 ${fs(fsub(f1, pb2))}.`, `Independent: P(A or B) = 1 \u2212 P(neither).`, `P(neither) = (1 \u2212 ${fs(pa2)}) \xD7 (1 \u2212 ${fs(pb2)}) = ${fs(fsub(f1, pa2))} \xD7 ${fs(fsub(f1, pb2))} = ${fs(fmul(fsub(f1, pa2), fsub(f1, pb2)))}.`, `P(A or B) = 1 \u2212 ${fs(fmul(fsub(f1, pa2), fsub(f1, pb2)))} = ${fs(p3)}.`);
    }
    need(fval2(fadd(pa2, pb2)) < 1, "exclusive probabilities too big");
    const p2 = fsub(f1, fadd(pa2, pb2));
    return probDraft(rng, `A and B are mutually exclusive events with P(A) = ${fs(pa2)} and P(B) = ${fs(pb2)}. What is the probability that neither A nor B occurs?`, p2, [fadd(pa2, pb2), fmul(pa2, pb2)], `Exclusive: P(A or B) = ${fs(pa2)} + ${fs(pb2)} = ${fs(fadd(pa2, pb2))}; neither = 1 \u2212 that.`, `Mutually exclusive: they cannot happen together, so P(A or B) = P(A) + P(B).`, `P(A or B) = ${fs(pa2)} + ${fs(pb2)} = ${fs(fadd(pa2, pb2))}.`, `P(neither) = 1 \u2212 ${fs(fadd(pa2, pb2))} = ${fs(p2)}.`);
  }
  const D = rng.pick([10, 12, 15, 20, 24]);
  const a = rng.int(3, D - 3);
  const b = rng.int(3, D - 3);
  const c = rng.int(1, Math.min(a, b) - 1);
  need(a + b - c < D && c < a && c < b, "numbers not usable");
  const [pa, pb, pab] = [F(a, D), F(b, D), F(c, D)];
  const head = `For two events A and B, P(A) = ${fs(pa)}, P(B) = ${fs(pb)} and P(A and B) = ${fs(pab)}.`;
  const common = `Use ${D} as the common denominator: P(A) = ${a}/${D}, P(B) = ${b}/${D}, P(A and B) = ${c}/${D}.`;
  if (form === 0) {
    const p2 = F(a + b - c, D);
    ensure(feq(p2, fsub(fadd(pa, pb), pab)), "union: two computations disagree");
    return probDraft(rng, `${head} What is P(A or B)?`, p2, [fadd(pa, pb), fsub(pa, pab)], `P(A or B) = P(A) + P(B) \u2212 P(A and B) = (${a} + ${b} \u2212 ${c})/${D}.`, common, `P(A or B) = (${a} + ${b} \u2212 ${c})/${D} = ${a + b - c}/${D}.`, `The overlap is subtracted once because it was counted in both.`, pLine(a + b - c, D));
  }
  if (form === 1) {
    const p2 = F(D - (a + b - c), D);
    ensure(feq(p2, fsub(f1, fsub(fadd(pa, pb), pab))), "neither: two computations disagree");
    return probDraft(rng, `${head} What is the probability that neither A nor B occurs?`, p2, [fsub(fadd(pa, pb), pab), fsub(f1, fadd(pa, pb))], `Neither = 1 \u2212 P(A or B) = 1 \u2212 (${a} + ${b} \u2212 ${c})/${D}.`, common, `P(A or B) = (${a} + ${b} \u2212 ${c})/${D} = ${a + b - c}/${D}.`, `P(neither) = 1 \u2212 ${a + b - c}/${D} = ${D - (a + b - c)}/${D}.`, pLine(D - (a + b - c), D, "So P"));
  }
  if (form === 2) {
    const p2 = F(a - c, D);
    return probDraft(rng, `${head} What is the probability that A occurs but B does not?`, p2, [fsub(pa, pb), fsub(pb, pab)], `A but not B = P(A) \u2212 P(A and B) = (${a} \u2212 ${c})/${D}.`, common, `A but not B = P(A) \u2212 P(A and B): take away the part of A that lies inside B.`, `= (${a} \u2212 ${c})/${D} = ${a - c}/${D}.`, pLine(a - c, D, "So P"));
  }
  const p = F(c, b);
  ensure(feq(p, F(c * D, b * D)), "conditional mismatch");
  return probDraft(rng, `${head} What is P(A given B), the probability of A when B is known to have occurred?`, p, [fdivSafe(pab, pa), pab], `P(A | B) = P(A and B)/P(B) = (${c}/${D})/(${b}/${D}) = ${c}/${b}.`, `P(A | B) = P(A and B) \xF7 P(B).`, `${common.replace("Use", "With")}`, `P(A | B) = ${c}/${b}${fq(c, b) !== `${c}/${b}` ? ` = ${fq(c, b)}` : ""} (the ${D}s cancel).`);
}
var fval2 = (x) => x.n / x.d;
var fdivSafe = (a, b) => F(a.n * b.d, a.d * b.n);
function twoBags(rng, d) {
  const r1 = rng.int(2, 8);
  const b1 = rng.int(2, 8);
  const r2 = rng.int(2, 8);
  const b2 = rng.int(2, 8);
  const n1 = r1 + b1;
  const n2 = r2 + b2;
  const form = rng.int(0, d === "hard" ? 5 : 4);
  const head = `Bag A holds ${r1} red and ${b1} blue balls; bag B holds ${r2} red and ${b2} blue balls.`;
  const colA = (i) => i < r1 ? "R" : "B";
  const colB = (j) => j < r2 ? "R" : "B";
  const pairCount = (test) => {
    let c = 0;
    for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) if (test(colA(i), colB(j))) c++;
    return c;
  };
  const PA = F(r1, n1);
  const PB = F(r2, n2);
  const QA = F(b1, n1);
  const QB = F(b2, n2);
  const probLine = `P(red from A) = ${r1}/${n1}${fq(r1, n1) !== `${r1}/${n1}` ? ` = ${fq(r1, n1)}` : ""}, P(red from B) = ${r2}/${n2}${fq(r2, n2) !== `${r2}/${n2}` ? ` = ${fq(r2, n2)}` : ""}.`;
  const ask = (c) => `${head} One ball is drawn from each bag. What is the probability that ${c}?`;
  if (form === 0) {
    const fav = pairCount((x, y) => x === "R" && y === "R");
    ensure(fav === r1 * r2, "two bags both red: listing disagrees");
    const p2 = fmul(PA, PB);
    return probDraft(rng, ask("both balls are red"), p2, [fadd(PA, PB), F(r1 + r2, n1 + n2)], `P = ${r1}/${n1} \xD7 ${r2}/${n2} = ${fs(p2)}.`, probLine, `The draws are independent, so multiply: ${fs(PA)} \xD7 ${fs(PB)} = ${fs(p2)}.`);
  }
  if (form === 1) {
    const fav = pairCount((x, y) => x === "B" && y === "B");
    ensure(fav === b1 * b2, "two bags both blue: listing disagrees");
    const p2 = fmul(QA, QB);
    return probDraft(rng, ask("both balls are blue"), p2, [fadd(QA, QB), F(b1 + b2, n1 + n2)], `P = ${b1}/${n1} \xD7 ${b2}/${n2} = ${fs(p2)}.`, `P(blue from A) = ${b1}/${n1}, P(blue from B) = ${b2}/${n2}.`, `Independent draws multiply: ${fs(QA)} \xD7 ${fs(QB)} = ${fs(p2)}.`);
  }
  if (form === 2) {
    const fav = pairCount((x, y) => x === y);
    const same = fadd(fmul(PA, PB), fmul(QA, QB));
    ensure(feq(same, F(fav, n1 * n2)), "two bags same colour: listing disagrees");
    return probDraft(rng, ask("the two balls are of the same colour"), same, [fadd(PA, PB), fmul(PA, PB)], `Same colour = both red + both blue = ${fs(fmul(PA, PB))} + ${fs(fmul(QA, QB))}.`, `Same colour: both red, or both blue. Add the two cases.`, `Both red = ${fs(PA)} \xD7 ${fs(PB)} = ${fs(fmul(PA, PB))}; both blue = ${fs(QA)} \xD7 ${fs(QB)} = ${fs(fmul(QA, QB))}.`, `P = ${fs(fmul(PA, PB))} + ${fs(fmul(QA, QB))} = ${fs(same)}.`);
  }
  if (form === 3) {
    const fav = pairCount((x, y) => x !== y);
    const diff = fadd(fmul(PA, QB), fmul(QA, PB));
    ensure(feq(diff, F(fav, n1 * n2)), "two bags different colours: listing disagrees");
    return probDraft(rng, ask("the two balls are of different colours"), diff, [fadd(PA, PB), fmul(PA, QB)], `Different = (red from A, blue from B) + (blue from A, red from B) = ${fs(fmul(PA, QB))} + ${fs(fmul(QA, PB))}.`, `Different colours: red from A with blue from B, or blue from A with red from B.`, `${fs(PA)} \xD7 ${fs(QB)} = ${fs(fmul(PA, QB))}; ${fs(QA)} \xD7 ${fs(PB)} = ${fs(fmul(QA, PB))}.`, `P = ${fs(fmul(PA, QB))} + ${fs(fmul(QA, PB))} = ${fs(diff)}.`);
  }
  if (form === 4) {
    const fav = pairCount((x, y) => x === "R" || y === "R");
    const bothBlue = fmul(QA, QB);
    const p2 = fsub(f1, bothBlue);
    ensure(feq(p2, F(fav, n1 * n2)), "two bags at least one red: listing disagrees");
    return probDraft(rng, ask("at least one ball is red"), p2, [fadd(PA, PB), bothBlue], `At least one red = 1 \u2212 P(both blue) = 1 \u2212 ${fs(bothBlue)}.`, `"At least one red" = 1 \u2212 P(no red) = 1 \u2212 P(both blue).`, `P(both blue) = ${fs(QA)} \xD7 ${fs(QB)} = ${fs(bothBlue)}.`, `P = 1 \u2212 ${fs(bothBlue)} = ${fs(p2)}.`);
  }
  const p = fmul(F(1, 2), fadd(PA, PB));
  let w = F(0);
  for (let i = 0; i < n1; i++) if (colA(i) === "R") w = fadd(w, F(1, 2 * n1));
  for (let j = 0; j < n2; j++) if (colB(j) === "R") w = fadd(w, F(1, 2 * n2));
  ensure(feq(w, p), "random bag: listing disagrees");
  return probDraft(rng, `${head} One of the two bags is chosen at random and a ball is drawn from it. What is the probability that the ball is red?`, p, [fadd(PA, PB), F(r1 + r2, n1 + n2)], `P = \xBD \xD7 ${fs(PA)} + \xBD \xD7 ${fs(PB)} = ${fs(p)}.`, `Each bag is chosen with chance \xBD: add the two routes to a red ball.`, `${probLine}`, `P = \xBD \xD7 ${fs(PA)} + \xBD \xD7 ${fs(PB)} = ${fs(fmul(F(1, 2), PA))} + ${fs(fmul(F(1, 2), PB))} = ${fs(p)}.`);
}
function seqDraw(rng, d) {
  const r = rng.int(3, 8);
  const b = rng.int(3, 8);
  const n = r + b;
  const form = rng.int(0, d === "hard" ? 6 : 3);
  const col = (i) => i < r ? "R" : "W";
  const head = `A bag contains ${r} red and ${b} white balls.`;
  const k = form >= 4 ? 3 : 2;
  const verb = k === 2 ? "Two balls are drawn one after the other" : "Three balls are drawn one after another";
  let fav = 0;
  let all = 0;
  const test = [];
  let cond = "";
  let p;
  let lines;
  let extra;
  if (form === 0) {
    cond = "the first is red and the second is white";
    test.push((c) => c[0] === "R" && c[1] === "W");
    p = fmul(F(r, n), F(b, n - 1));
    lines = [`Pick in order, with the bag shrinking after each pick.`, `P(first red) = ${r}/${n}; then P(second white) = ${b}/${n - 1}.`, seq([[r, n], [b, n - 1]]).text];
    extra = [fmul(F(r, n), F(b, n)), F(2 * r * b, n * (n - 1))];
  } else if (form === 1) {
    cond = "the second ball drawn is white";
    test.push((c) => c[1] === "W");
    p = F(b, n);
    lines = [`By symmetry, the second ball is just as likely to be any ball in the bag as the first one is.`, `So P(second is white) = P(first is white) = ${b}/${n}.`, `P = ${b}/${n}${fq(b, n) !== `${b}/${n}` ? ` = ${fq(b, n)}` : ""}.`];
    extra = [F(b, n - 1), fmul(F(b, n), F(b - 1, n - 1))];
  } else if (form === 2) {
    cond = "one ball is red and the other is white";
    test.push((c) => c[0] !== c[1]);
    p = F(2 * r * b, n * (n - 1));
    lines = [`Red then white, or white then red: the two orders have the same chance.`, `Red then white = ${r}/${n} \xD7 ${b}/${n - 1} = ${fs(fmul(F(r, n), F(b, n - 1)))}.`, `P = 2 \xD7 ${fs(fmul(F(r, n), F(b, n - 1)))} = ${fs(p)}.`];
    extra = [fmul(F(r, n), F(b, n - 1)), F(2 * r * b, n * n)];
  } else if (form === 3) {
    cond = "the second is red, given that the first one drawn was white";
    test.push(() => false);
    p = F(r, n - 1);
    lines = [`Given that the first ball was white, the bag holds ${n - 1} balls, ${r} of them red.`, `P = ${r}/${n - 1}${fq(r, n - 1) !== `${r}/${n - 1}` ? ` = ${fq(r, n - 1)}` : ""}.`];
    extra = [F(r, n), F(b, n - 1)];
  } else if (form === 4) {
    cond = "they are red, white, red in that order";
    test.push((c) => c[0] === "R" && c[1] === "W" && c[2] === "R");
    const s = seq([[r, n], [b, n - 1], [r - 1, n - 2]]);
    p = s.p;
    lines = [`Red first: ${r}/${n}. White next: ${b}/${n - 1}. Red again: ${r - 1}/${n - 2} (one red is gone).`, s.text];
    extra = [fmul(fmul(F(r, n), F(b, n)), F(r, n)), F(r * b * (r - 1), n * (n - 1) * (n - 2) * 2)];
  } else if (form === 5) {
    cond = "the third ball drawn is red";
    test.push((c) => c[2] === "R");
    p = F(r, n);
    lines = [`By symmetry, the third ball is as likely to be red as the first ball is.`, `P = ${r}/${n}${fq(r, n) !== `${r}/${n}` ? ` = ${fq(r, n)}` : ""}.`];
    extra = [F(r, n - 2), fmul(F(r, n), F(r - 1, n - 1))];
  } else {
    cond = "all three are white";
    test.push((c) => c.every((x) => x === "W"));
    const s = seq([[b, n], [b - 1, n - 1], [b - 2, n - 2]]);
    p = s.p;
    lines = [`Each pick must be white: ${b}/${n}, then ${b - 1}/${n - 1}, then ${b - 2}/${n - 2}.`, s.text];
    extra = [F(b * b * b, n ** 3), F(choose(b, 3), n)];
  }
  if (form === 3) {
    let cond1 = 0;
    let both = 0;
    eachOrdered(n, 2, ([i, j]) => {
      if (col(i) === "W") {
        cond1++;
        if (col(j) === "R") both++;
      }
    });
    ensure(feq(p, F(both, cond1)), "ordered draws conditional: listing disagrees");
  } else {
    eachOrdered(n, k, (idx) => {
      all++;
      if (test[0](idx.map(col))) fav++;
    });
    ensure(feq(p, F(fav, all)), "ordered draws: listing disagrees");
  }
  need(p.n > 0, "impossible");
  const stem = form === 3 ? `${head} Two balls are drawn one after the other without replacement. What is the probability that ${cond}?` : `${head} ${verb} without replacement. What is the probability that ${cond}?`;
  return probDraft(rng, stem, p, extra, `Draw in order, without replacement.`, ...lines);
}
function odds(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  const a = rng.int(1, 9);
  const b = rng.int(1, 9);
  const g = (x, y) => y ? g(y, x % y) : x;
  need(g(a, b) === 1 && a !== b, "odds not in lowest terms");
  if (form === 0) {
    const p2 = F(a, a + b);
    ensure(feq(fdivSafe(p2, fsub(f1, p2)), F(a, b)), "odds to probability: round trip disagrees");
    return probDraft(rng, `The odds in favour of an event are ${a} : ${b}. What is the probability that the event occurs?`, p2, [F(a, b), F(b, a + b)], `Odds ${a} : ${b} means ${a} chances for and ${b} against: ${a}/(${a} + ${b}).`, `Odds in favour a : b means a chances for, b chances against, ${a + b} chances in all.`, `P = ${a}/(${a} + ${b}) = ${a}/${a + b}.`);
  }
  if (form === 3) {
    const p2 = F(b, a + b);
    return probDraft(rng, `The odds against an event are ${a} : ${b}. What is the probability that the event occurs?`, p2, [F(a, a + b), F(b, a)], `Odds against ${a} : ${b}: ${a} chances against, ${b} for, so P = ${b}/(${a} + ${b}).`, `Odds against a : b means a chances against and b chances for, ${a + b} in all.`, `P(event) = ${b}/(${a} + ${b}) = ${b}/${a + b}.`);
  }
  const q = a + b;
  const p = F(a, q);
  const inFavour = form === 1;
  const correct = inFavour ? ratioStr(p.n, p.d - p.n) : ratioStr(p.d - p.n, p.n);
  const wrong = [ratioStr(p.n, p.d), ratioStr(p.d, p.n), inFavour ? ratioStr(p.d - p.n, p.n) : ratioStr(p.n, p.d - p.n), ratioStr(p.n + 1, p.d - p.n), ratioStr(p.n, p.d - p.n + 1), ratioStr(p.d - p.n, p.n + 1)];
  const ratioOk = `${p.n} : ${p.d - p.n}`;
  const stem = `The probability that a team wins a match is ${fs(p)}. What are the odds ${inFavour ? "in favour of" : "against"} the team winning?`;
  const qd = strQ(rng, { topic: TOPIC7, stem, correct, wrong, why: `P(win) = ${fs(p)}, so P(lose) = ${p.d - p.n}/${p.d}.
Odds in favour = ${ratioOk}; odds against = ${p.d - p.n} : ${p.n}.`, none: 0 });
  return withSc2(qd, correct, `P(win) = ${fs(p)}, so P(not win) = 1 \u2212 ${fs(p)} = ${fs(fsub(f1, p))}.`, `Odds in favour = P(win) : P(lose) = ${p.n} : ${p.d - p.n}. Odds against is the reverse, ${p.d - p.n} : ${p.n}.`, `Odds ${inFavour ? "in favour" : "against"} = ${correct}.`);
}
function numberPick(rng) {
  const N = rng.pick([20, 30, 40, 50, 60, 100]);
  const form = rng.int(0, 5);
  const nums = Array.from({ length: N }, (_, i) => i + 1);
  const a = rng.pick([2, 3, 4, 5, 6]);
  const b = rng.pick([3, 5, 7, 4, 6].filter((x) => x !== a));
  const L = a * b / gcd(a, b);
  const stemOf = (c) => `A number is chosen at random from the numbers 1 to ${N}. What is the probability that it is ${c}?`;
  const isPrimeN = (x) => x > 1 && Array.from({ length: Math.floor(Math.sqrt(x)) - 1 }, (_, i) => i + 2).every((q) => x % q !== 0);
  if (form === 0) {
    const fav2 = nums.filter(isPrimeN).length;
    const primes = nums.filter(isPrimeN);
    return probCount(rng, stemOf("a prime number"), fav2, N, [F(fav2 + 1, N), F(N - fav2, N)], `Primes up to ${N}: ${primes.join(", ")} = ${fav2}.`, `List the primes up to ${N}: ${primes.join(", ")}.`, `That is ${fav2} primes (1 is not prime) out of ${N}.`, pLine(fav2, N));
  }
  if (form === 1) {
    const root = Math.floor(Math.sqrt(N));
    const fav2 = nums.filter((x) => Math.sqrt(x) % 1 === 0).length;
    ensure(fav2 === root, "perfect squares: listing disagrees");
    return probCount(rng, stemOf("a perfect square"), fav2, N, [F(root + 1, N), F(fav2, N + 10)], `Squares up to ${N}: ${Array.from({ length: root }, (_, i) => (i + 1) ** 2).join(", ")} = ${root}.`, `Perfect squares up to ${N}: ${Array.from({ length: root }, (_, i) => (i + 1) ** 2).join(", ")}.`, `Count: ${root} (since ${root}\xB2 \u2264 ${N} < ${(root + 1) ** 2}).`, pLine(root, N));
  }
  if (form === 2) {
    const fav2 = nums.filter((x) => x % a !== 0 && x % b !== 0).length;
    const mult = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / L);
    ensure(fav2 === N - mult, "neither multiple: listing and formula disagree");
    return probCount(rng, stemOf(`neither a multiple of ${a} nor a multiple of ${b}`), fav2, N, [F(mult, N), F(N - Math.floor(N / a) - Math.floor(N / b), N)], `Multiples of ${a} or ${b}: ${Math.floor(N / a)} + ${Math.floor(N / b)} \u2212 ${Math.floor(N / L)} = ${mult}; neither = ${N} \u2212 ${mult} = ${fav2}.`, `Count the multiples of ${a} or ${b} first: ${Math.floor(N / a)} + ${Math.floor(N / b)} \u2212 ${Math.floor(N / L)} (multiples of ${L} twice) = ${mult}.`, `Neither = ${N} \u2212 ${mult} = ${fav2}.`, pLine(fav2, N));
  }
  if (form === 3) {
    const fav2 = nums.filter((x) => x % a === 0 && x % b !== 0).length;
    const formula = Math.floor(N / a) - Math.floor(N / L);
    ensure(fav2 === formula, "multiple of a but not b: listing and formula disagree");
    return probCount(rng, stemOf(`a multiple of ${a} but not a multiple of ${b}`), fav2, N, [F(Math.floor(N / a), N), F(formula + 1, N)], `Multiples of ${a}: ${Math.floor(N / a)}; of these, multiples of ${L} are also multiples of ${b}: ${Math.floor(N / L)}.`, `Multiples of ${a}: \u230A${N}/${a}\u230B = ${Math.floor(N / a)}.`, `Remove those that are also multiples of ${b}, i.e. of ${L}: ${Math.floor(N / L)}. Favourable = ${Math.floor(N / a)} \u2212 ${Math.floor(N / L)} = ${formula}.`, pLine(formula, N));
  }
  if (form === 4) {
    const sq = Math.floor(Math.sqrt(N));
    const cu = Math.floor(Math.cbrt(N + 0.5));
    const sixth = Math.floor(Math.pow(N, 1 / 6) + 1e-9);
    const fav2 = nums.filter((x) => Math.sqrt(x) % 1 === 0 || Math.round(Math.cbrt(x)) ** 3 === x).length;
    ensure(fav2 === sq + cu - sixth, "squares or cubes: listing and formula disagree");
    return probCount(rng, stemOf("a perfect square or a perfect cube"), fav2, N, [F(sq + cu, N), F(sq, N)], `Squares ${sq}, cubes ${cu}, both (sixth powers) ${sixth}: ${sq} + ${cu} \u2212 ${sixth} = ${fav2}.`, `Perfect squares up to ${N}: ${sq}. Perfect cubes: ${cu} (${Array.from({ length: cu }, (_, i) => (i + 1) ** 3).join(", ")}).`, `Numbers in both lists (sixth powers): ${sixth}. Favourable = ${sq} + ${cu} \u2212 ${sixth} = ${fav2}.`, pLine(fav2, N));
  }
  const fav = nums.filter((x) => x % L === 0).length;
  need(fav > 1, "too few common multiples");
  ensure(fav === Math.floor(N / L), "common multiples: listing disagrees");
  return probCount(rng, stemOf(`divisible by both ${a} and ${b}`), fav, N, [F(Math.floor(N / a) + Math.floor(N / b), N), F(fav + 1, N)], `Divisible by both means a multiple of the LCM ${L}: \u230A${N}/${L}\u230B = ${fav}.`, `Divisible by both ${a} and ${b} = a multiple of their LCM, ${L}.`, `Count = \u230A${N}/${L}\u230B = ${fav}.`, pLine(fav, N));
}
var WORDS2 = ["MATHEMATICS", "PROBABILITY", "EXAMINATION", "PERMUTATION", "COMBINATION", "STATISTICS", "ARITHMETIC", "PERCENTAGE", "CALCULATION"];
function wordPick(rng, d) {
  const word2 = rng.pick(WORDS2);
  const n = word2.length;
  const letters = [...word2];
  const v = letters.filter(isVowel).length;
  const c = n - v;
  const form = rng.int(0, d === "hard" ? 5 : 3);
  const ask1 = (cnd) => `A letter is chosen at random from the letters of the word ${word2}. What is the probability that it is ${cnd}?`;
  const countOf = (ch) => letters.filter((x) => x === ch).length;
  if (form === 0 || form === 1) {
    const want = form === 0 ? v : c;
    const list2 = letters.filter((x) => form === 0 ? isVowel(x) : !isVowel(x));
    ensure(list2.length === want, "vowel count mismatch");
    return probCount(rng, ask1(form === 0 ? "a vowel" : "a consonant"), want, n, [F(want, n - 1), F(v, c)], `${word2} has ${n} letters: ${v} vowels, ${c} consonants.`, `Count the letters of ${word2}: ${n} in all (repeats count).`, form === 0 ? `Vowels: ${list2.join(", ")} = ${v}.` : `Consonants = ${n} \u2212 ${v} vowels (${letters.filter(isVowel).join(", ")}) = ${c}.`, pLine(want, n));
  }
  if (form === 2) {
    const distinctL = [...new Set(letters)];
    const ch = rng.pick(distinctL);
    const want = countOf(ch);
    need(want < n, "one letter only");
    return probCount(rng, ask1(`the letter ${ch}`), want, n, [F(1, n), F(1, distinctL.length)], `${ch} appears ${want} time${want === 1 ? "" : "s"} among ${n} letters.`, `${word2} has ${n} letters in all.`, `The letter ${ch} appears ${want} time${want === 1 ? "" : "s"}: look at every position, repeats count.`, pLine(want, n));
  }
  if (form === 3) {
    const [x, y] = rng.sample([...new Set(letters)], 2);
    const want = countOf(x) + countOf(y);
    return probCount(rng, ask1(`the letter ${x} or the letter ${y}`), want, n, [F(2, n), fmul(F(countOf(x), n), F(countOf(y), n))], `${x} appears ${countOf(x)}, ${y} appears ${countOf(y)}: ${want} of ${n}.`, `${x} appears ${countOf(x)} time${countOf(x) === 1 ? "" : "s"}, ${y} appears ${countOf(y)} time${countOf(y) === 1 ? "" : "s"} in ${word2}.`, `Different letters cannot be the same pick, so add: ${countOf(x)} + ${countOf(y)} = ${want} out of ${n}.`, pLine(want, n));
  }
  const tot = choose(n, 2);
  let fav = 0;
  const bothV = form === 4;
  eachSubset(n, 2, ([i, j]) => {
    const vi = isVowel(letters[i]);
    const vj = isVowel(letters[j]);
    if (bothV ? vi && vj : vi !== vj) fav++;
  });
  const formula = bothV ? choose(v, 2) : v * c;
  ensure(fav === formula, "two letters: listing and formula disagree");
  need(fav > 0, "impossible");
  const ask2 = (cnd) => `Two letters are chosen at random, without replacement, from the letters of the word ${word2}. What is the probability that ${cnd}?`;
  return probCount(rng, ask2(bothV ? "both are vowels" : "one is a vowel and the other a consonant"), fav, tot, [F(v * v, n * n), F(fav * 2, tot)], `${n} letters: ${v} vowels, ${c} consonants; ${n}C2 = ${tot} pairs.`, `${word2}: ${v} vowels and ${c} consonants. Pairs of letters = ${cShort(n, 2)}.`, bothV ? `Both vowels: ${cShort(v, 2)}.` : `One of each: ${v} \xD7 ${c} = ${v * c} pairs.`, pLine(fav, tot));
}
var DAYS2 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function calendar(rng) {
  const form = rng.int(0, 7);
  if (form === 0 || form === 1) {
    const day = rng.pick(DAYS2);
    const extraDays = form === 0 ? 1 : 2;
    let fav = 0;
    for (let start = 0; start < 7; start++) for (let x = 0; x < extraDays; x++) if ((start + x) % 7 === DAYS2.indexOf(day)) fav++;
    ensure(fav === extraDays, "extra days listing disagrees");
    return probCount(rng, `What is the probability that a randomly chosen ${form === 0 ? "non-leap" : "leap"} year has 53 ${day}s?`, fav, 7, [F(1, 53), F(extraDays === 1 ? 2 : 1, 7)], `${form === 0 ? "365" : "366"} days = 52 weeks + ${extraDays} extra day${extraDays === 1 ? "" : "s"}; 53 ${day}s needs ${day} among the extra days.`, `${form === 0 ? "A non-leap year has 365" : "A leap year has 366"} days = 52 weeks + ${extraDays} extra day${extraDays === 1 ? "" : "s"}.`, `The year starts on any of the 7 weekdays with equal chance; ${extraDays === 1 ? "the extra day is the weekday the year starts on" : "the extra days are the start weekday and the next one"}, and ${day} must be ${extraDays === 1 ? "it" : "one of them"}.`, `Favourable starts = ${extraDays} out of 7, so P = ${fq(extraDays, 7)}.`);
  }
  const unit = form <= 5 ? { name: "day of the week", k: 7, pl: "days of the week" } : { name: "month", k: 12, pl: "months" };
  const K = unit.k;
  const persons = form === 2 || form === 3 ? 2 : form === 4 || form === 5 ? 3 : form === 6 ? 2 : 3;
  const tuples = [];
  const cur = [];
  const rec = (i) => {
    if (i === persons) {
      tuples.push([...cur]);
      return;
    }
    for (let v = 0; v < K; v++) {
      cur[i] = v;
      rec(i + 1);
    }
  };
  rec(0);
  const tot = tuples.length;
  const who = persons === 2 ? "Two persons are" : "Three persons are";
  const base = `${who} chosen at random.`;
  const bornIn = form <= 5 ? `born on the same ${unit.name}` : `born in the same ${unit.name}`;
  const allSame = tuples.filter((t) => new Set(t).size === 1).length;
  const allDiff = tuples.filter((t) => new Set(t).size === persons).length;
  if (form === 2 || form === 6) {
    ensure(allSame === K, "same unit: listing disagrees");
    return probCount(rng, `${base} What is the probability that both were ${bornIn}?`, allSame, tot, [F(2, K), F(1, K * K)], `The second person must match the first: 1 chance in ${K}.`, `The first person can be born on any ${unit.name}.`, `The second must match it: 1 out of ${K} equally likely ${unit.pl}.`, `P = 1/${K}.`);
  }
  if (form === 3) {
    ensure(allDiff === K * (K - 1), "different days: listing disagrees");
    return probCount(rng, `${base} What is the probability that they were born on different days of the week?`, allDiff, tot, [F(1, K), F(K - 2, K)], `P = 1 \u2212 P(same day) = 1 \u2212 1/${K} = ${K - 1}/${K}.`, `Different = 1 \u2212 P(same). P(same) = 1/${K}.`, `P = 1 \u2212 1/${K} = ${K - 1}/${K}.`);
  }
  if (form === 4 || form === 7) {
    ensure(allDiff === K * (K - 1) * (K - 2), "all different: listing disagrees");
    const p = fmul(F(K - 1, K), F(K - 2, K));
    return probCount(rng, `${base} What is the probability that all three were born ${form === 4 ? "on different days of the week" : "in different months"}?`, allDiff, tot, [F(1, K * K), F(K - 1, K)], `The first can be any; the second must differ: ${K - 1}/${K}; the third must differ from both: ${K - 2}/${K}.`, `The first person: any ${unit.name}. The second differs from the first: ${K - 1}/${K}.`, `The third differs from both: ${K - 2}/${K}.`, `P = ${K - 1}/${K} \xD7 ${K - 2}/${K} = ${fs(p)}.`);
  }
  const atLeast2 = tot - allDiff;
  ensure(atLeast2 === tuples.filter((t) => new Set(t).size < 3).length, "at least two: listing disagrees");
  return probCount(rng, `${base} What is the probability that at least two of them were born on the same day of the week?`, atLeast2, tot, [F(allDiff, tot), F(1, K)], `P = 1 \u2212 P(all different) = 1 \u2212 ${fq(allDiff, tot)}.`, `"At least two the same" = 1 \u2212 P(all different).`, `P(all different) = ${K - 1}/${K} \xD7 ${K - 2}/${K} = ${fq(allDiff, tot)}.`, `P = 1 \u2212 ${fq(allDiff, tot)} = ${fq(atLeast2, tot)}.`);
}
var PR_TEMPLATES = [
  { name: "pr2-coins", gen: coins },
  { name: "pr2-twocards", gen: cardsMore },
  { name: "pr2-dicesum", gen: diceSum },
  { name: "pr2-independent", gen: independent },
  { name: "pr2-union", gen: (r) => unionRule(r) },
  { name: "pr2-twobags", gen: twoBags },
  { name: "pr2-seqdraw", gen: seqDraw },
  { name: "pr2-odds", gen: odds },
  { name: "pr2-numberpick", gen: (r) => numberPick(r) },
  { name: "pr2-wordpick", gen: wordPick },
  { name: "pr2-calendar", gen: (r) => calendar(r) }
];

// src/lib/arithmetic/groups/probabilityRules.ts
var LETTERS = [
  {
    re: /different ways can the letters of the word/,
    make: (_n, stem) => {
      const w = wordOf(stem);
      const m = countsOf(w);
      const reps = Object.entries(m).filter(([, c]) => c > 1);
      return sc(arr(m), `'${w}' has ${w.length} letters${reps.length ? `; ${reps.map(([l, c]) => `${l} appears ${c} times`).join(", ")}` : ""}.`, "All arranged: n!, divided by the factorial of every repeat count.", `Arrangements = ${arrFull(m)}.`);
    }
  },
  {
    re: /arrangements begin with a vowel/,
    make: (_n, stem) => {
      const w = wordOf(stem);
      const m = countsOf(w);
      const vs = distinct(w, isVowel);
      const terms = vs.map((v) => ({ v, val: arr(without(m, v)), txt: arrFull(without(m, v)) }));
      const sum2 = terms.reduce((a, t) => a + t.val, 0);
      return sc(sum2, `Put a vowel first. The different vowels in ${w} are ${vs.join(", ")}.`, `For each, arrange the other ${w.length - 1} letters: ${terms.map((t) => `${t.v} first: ${t.txt}`).join("; ")}.`, `Total = ${terms.map((t) => t.val).join(" + ")} = ${sum2}.`);
    }
  },
  {
    re: /arrangements have all the vowels together/,
    make: (_n, stem) => {
      const w = wordOf(stem);
      const vm = countsOf(w, isVowel);
      const cm = countsOf(w, (c) => !isVowel(c));
      const units = { ...cm, "[vowels]": 1 };
      const a = arr(units);
      const b = arr(vm);
      return sc(a * b, `Tie the vowels into one block: ${total(cm)} consonants + 1 block = ${total(cm) + 1} units.`, `Arrange the units: ${arrFull(units)}.`, `Vowels inside the block: ${arrFull(vm)}.`, `Total = ${a} \xD7 ${b} = ${a * b}.`);
    }
  },
  {
    re: /arrangements begin with a consonant and end with a vowel/,
    make: (_n, stem) => {
      const w = wordOf(stem);
      const m = countsOf(w);
      const cs = distinct(w, (c) => !isVowel(c));
      const vs = distinct(w, isVowel);
      const terms = [];
      for (const c of cs) for (const v of vs) terms.push({ c, v, val: arr(without(m, c, v)) });
      const sum2 = terms.reduce((a, t) => a + t.val, 0);
      return sc(sum2, `First a consonant (${cs.join(", ")}), last a vowel (${vs.join(", ")}); arrange the middle ${w.length - 2} letters each time.`, `Each pair: ${terms.map((t) => `${t.c}\u2026${t.v} = ${t.val}`).join(", ")}.`, `Total = ${terms.map((t) => t.val).join(" + ")} = ${sum2}.`);
    }
  }
];
var nkw = (n) => ({ k: n[0], m: n[1], w: n[2], t: n[1] + n[2] });
var COMMITTEE = [
  {
    re: /the committee has at least 2 women\?/,
    make: (n) => {
      const { k, m, w, t } = nkw(n);
      const all = choose(t, k);
      const zero = choose(m, k);
      const one2 = w * choose(m, k - 1);
      return sc(all - zero - one2, `At least 2 women = total \u2212 (no woman) \u2212 (exactly 1 woman).`, `Total = ${cShort(t, k)}.`, `No woman = ${cShort(m, k)}; exactly 1 woman = ${w} \xD7 ${cShort(m, k - 1)} = ${one2}.`, `Answer = ${all} \u2212 ${zero} \u2212 ${one2} = ${all - zero - one2}.`);
    }
  },
  {
    re: /the committee has exactly 2 men\?/,
    make: (n) => {
      const { k, m, w } = nkw(n);
      const a = choose(m, 2);
      const b = choose(w, k - 2);
      return sc(a * b, `Exactly 2 men means the other ${k - 2} are women: pick each group separately and multiply.`, `Men: ${cShort(m, 2)}.`, `Women: ${cShort(w, k - 2)}.`, `Answer = ${a} \xD7 ${b} = ${a * b}.`);
    }
  },
  {
    re: /a particular man is always included in the committee\?/,
    make: (n) => {
      const { k, t } = nkw(n);
      return sc(choose(t - 1, k - 1), `A man who is always in takes one seat: choose the other ${k - 1} from the remaining ${t - 1} people.`, `Answer = ${cShort(t - 1, k - 1)}.`);
    }
  },
  {
    re: /at least one man and at least one woman\?/,
    make: (n) => {
      const { k, m, w, t } = nkw(n);
      const all = choose(t, k);
      return sc(all - choose(m, k) - choose(w, k), `"At least one of each" = total \u2212 all men \u2212 all women.`, `Total = ${cShort(t, k)}.`, `All men = ${cShort(m, k)}; all women = ${cShort(w, k)}.`, `Answer = ${all} \u2212 ${choose(m, k)} \u2212 ${choose(w, k)} = ${all - choose(m, k) - choose(w, k)}.`);
    }
  }
];
function digitsRule(kind) {
  return {
    re: kind === "any" ? /How many \d-digit numbers can be formed/ : kind === "even" ? /How many even \d-digit numbers/ : /How many divisible by 5 \d-digit numbers/,
    make: (_n, stem) => {
      const k = Number(/(\d)-digit/.exec(stem)?.[1]);
      const pool = (/using the digits ([\d, ]+) if/.exec(stem)?.[1] ?? "").split(",").map((x) => Number(x.trim()));
      const n = pool.length;
      if (kind === "any") {
        const v = downProd(n, k);
        return sc(v, `${k} places, ${n} digits, no repeats: ${n} choices, then ${n - 1}, and so on.`, `Answer = ${downText(n, k)} = ${v}.`);
      }
      if (kind === "even") {
        const evens = pool.filter((x) => x % 2 === 0);
        const rest2 = downProd(n - 1, k - 1);
        return sc(evens.length * rest2, `Fill the units place first: it must be even (${evens.join(", ")}), so ${evens.length} ways.`, `The other ${k - 1} places: ${downText(n - 1, k - 1)} = ${rest2}.`, `Answer = ${evens.length} \xD7 ${rest2} = ${evens.length * rest2}.`);
      }
      const rest = downProd(n - 1, k - 1);
      return sc(rest, `Divisible by 5: the units digit must be 5, only 1 way.`, `The other ${k - 1} places from the remaining ${n - 1} digits: ${downText(n - 1, k - 1)} = ${rest}.`);
    }
  };
}
var DIGITS = [digitsRule("any"), digitsRule("even"), digitsRule("five")];
var COUNTING = [
  {
    re: /shakes hands with every other participant exactly once/,
    make: ([n]) => sc(n * (n - 1) / 2, `Each handshake is a pair of people: ${n}C2.`, `${n}C2 = ${n} \xD7 ${n - 1}/2 = ${n * (n - 1)}/2 = ${n * (n - 1) / 2}.`)
  },
  {
    re: /How many diagonals does a polygon with/,
    make: ([n]) => sc(n * (n - 3) / 2, `Each vertex joins to ${n - 3} others by a diagonal (not itself, not its 2 neighbours).`, `Every diagonal is counted twice: ${n} \xD7 ${n - 3}/2 = ${n * (n - 3)}/2 = ${n * (n - 3) / 2}.`)
  },
  {
    re: /seated in a row so that A and B always sit together/,
    make: ([m]) => sc(2 * fact(m - 1), `Glue A and B into one block: ${m - 1} units in a row = ${m - 1}! = ${fact(m - 1)} ways.`, `A and B can swap inside the block: \xD7 2.`, `Answer = 2 \xD7 ${fact(m - 1)} = ${2 * fact(m - 1)}.`)
  },
  {
    re: /circular table so that two particular persons always sit next to each other/,
    make: ([m]) => sc(2 * fact(m - 2), `Glue the two into one block: ${m - 1} units round a table = (${m - 1} \u2212 1)! = ${m - 2}! = ${fact(m - 2)}.`, `The two can swap inside the block: \xD7 2.`, `Answer = 2 \xD7 ${fact(m - 2)} = ${2 * fact(m - 2)}.`)
  }
];
function ballsRule(re, how) {
  return {
    re,
    make: (_n, stem) => {
      const r = Number(/(\d+) red/.exec(stem)?.[1]);
      const b = Number(/(\d+) blue/.exec(stem)?.[1]);
      const g = Number(/(\d+) green/.exec(stem)?.[1] ?? 0);
      const k = Number(/the (\d) balls drawn/.exec(stem)?.[1]);
      const n = r + b + g;
      const tot = choose(n, k);
      const { fav, lines } = how({ r, b, g, k, n });
      return sc(fq(fav, tot), `Total ways = ${cShort(n, k)}.`, ...lines, pLine(fav, tot));
    }
  };
}
var BALLS = [
  ballsRule(/balls drawn are all red\?/, ({ r, k }) => ({ fav: choose(r, k), lines: [`All red: ${cShort(r, k)}.`] })),
  ballsRule(/balls drawn are all of the same colour\?/, ({ r, b, g, k }) => ({
    fav: choose(r, k) + choose(b, k) + choose(g, k),
    lines: [`Same colour = all red + all blue${g ? " + all green" : ""}: ${choose(r, k)} + ${choose(b, k)}${g ? ` + ${choose(g, k)}` : ""} = ${choose(r, k) + choose(b, k) + choose(g, k)}.`]
  })),
  ballsRule(/balls drawn include exactly one red ball\?/, ({ r, n }) => ({ fav: r * (n - r), lines: [`One red and one non-red: ${r} \xD7 ${n - r} = ${r * (n - r)}.`] })),
  ballsRule(/balls drawn include at least one blue ball\?/, ({ b, k, n }) => ({ fav: choose(n, k) - choose(n - b, k), lines: [`"At least one blue" = total \u2212 none blue. None blue: all ${k} from the other ${n - b} balls, ${cShort(n - b, k)}.`, `Favourable = ${choose(n, k)} \u2212 ${choose(n - b, k)} = ${choose(n, k) - choose(n - b, k)}.`] })),
  ballsRule(/balls drawn include no red ball\?/, ({ r, k, n }) => ({ fav: choose(n - r, k), lines: [`No red means all ${k} come from the ${n - r} non-red balls: ${cShort(n - r, k)}.`] }))
];
var one = (fav, ...lines) => sc(fq(fav, 52), ...lines, pLine(fav, 52));
var CARDS_ONE = [
  { re: /it is a king or a heart\?/, make: () => one(4 + 13 - 1, `Kings 4 + hearts 13 \u2212 king of hearts (in both) 1 = ${4 + 13 - 1}.`) },
  { re: /it is a face card \(king, queen or jack\)\?/, make: () => one(3 * 4, `3 face ranks \xD7 4 suits = ${3 * 4} cards.`) },
  { re: /it is a red queen\?/, make: () => one(2, `Queens of hearts and diamonds only: 2 cards.`) },
  { re: /it is neither a spade nor an ace\?/, make: () => one(52 - (13 + 4 - 1), `Spade or ace = 13 + 4 \u2212 1 = ${13 + 4 - 1}; neither = 52 \u2212 ${13 + 4 - 1} = ${52 - (13 + 4 - 1)}.`) },
  { re: /it is a red card or a king\?/, make: () => one(26 + 4 - 2, `Red 26 + kings 4 \u2212 red kings (in both) 2 = ${26 + 4 - 2}.`) }
];
function twoCards(n1, d1, n2, d2, line1) {
  const a = F(n1, d1);
  const b = F(n2, d2);
  const p = fmul(a, b);
  return sc(fracStr(p), line1, `P = ${n1}/${d1} \xD7 ${n2}/${d2} = ${fracStr(a)} \xD7 ${fracStr(b)} = ${fracStr(p)}.`);
}
var CARDS_TWO = [
  { re: /the two cards are both kings\?/, make: () => twoCards(4, 52, 3, 51, `Pick one at a time: first a king (4 of 52), then another king (3 of the 51 left).`) },
  { re: /the two cards are both hearts\?/, make: () => twoCards(13, 52, 12, 51, `First a heart (13 of 52), then another heart (12 of the 51 left).`) },
  { re: /the two cards are both red cards\?/, make: () => twoCards(26, 52, 25, 51, `First a red card (26 of 52), then another red (25 of the 51 left).`) },
  {
    re: /the two cards are of the same suit\?/,
    make: () => sc(fq(12, 51), `The first card can be anything; the second must match its suit: 12 of the remaining 51 cards.`, `P = ${pLine(12, 51).slice(4)}.`)
  }
];
var ways22 = (s) => s < 2 || s > 12 ? 0 : 6 - Math.abs(7 - s);
var dice = (fav, ...lines) => sc(fq(fav, 36), ...lines, pLine(fav, 36));
var DICE = [
  {
    re: /the sum of the numbers on the two dice is \d+\?/,
    make: ([t]) => dice(ways22(t), `Ways to make ${t} with two dice: sums nearer 7 are likelier, ways = 6 \u2212 |7 \u2212 ${t}| = ${ways22(t)}.`)
  },
  {
    re: /the sum of the numbers is a prime number\?/,
    make: () => {
      const primes = [2, 3, 5, 7, 11];
      const w = primes.map(ways22);
      return dice(w.reduce((a, b) => a + b, 0), `Prime sums: ${primes.join(", ")} have ${w.join(", ")} ways.`, `Favourable = ${w.join(" + ")} = ${w.reduce((a, b) => a + b, 0)} out of 36.`);
    }
  },
  {
    re: /the product of the numbers is even\?/,
    make: () => {
      const odd = 3 * 3;
      return dice(36 - odd, `Easier by the complement: the product is odd only when both numbers are odd, 3 \xD7 3 = ${odd}.`, `Even product = 36 \u2212 ${odd} = ${36 - odd}.`);
    }
  },
  { re: /both dice show the same number\?/, make: () => dice(6, `A doublet: the second die must copy the first, so 6 outcomes (1-1 to 6-6).`) },
  {
    re: /the sum of the numbers is a multiple of 4\?/,
    make: () => {
      const s = [4, 8, 12];
      const w = s.map(ways22);
      return dice(w.reduce((a, b) => a + b, 0), `Multiples of 4 as sums: ${s.join(", ")} with ${w.join(", ")} ways.`, `Favourable = ${w.join(" + ")} = ${w.reduce((a, b) => a + b, 0)}.`);
    }
  },
  {
    re: /the number on the first die is greater than the number on the second\?/,
    make: () => dice((36 - 6) / 2, `6 of the 36 outcomes are doublets; the other ${36 - 6} split equally between "first bigger" and "second bigger".`, `Favourable = ${36 - 6}/2 = ${(36 - 6) / 2}.`)
  },
  {
    re: /the numbers on the two dice differ by exactly 2\?/,
    make: () => {
      const pairs = [1, 2, 3, 4].length;
      return dice(pairs * 2, `Pairs differing by 2: (1,3), (2,4), (3,5), (4,6) = ${pairs} pairs.`, `Each pair can fall in 2 orders: ${pairs} \xD7 2 = ${pairs * 2}.`);
    }
  },
  {
    re: /Three fair dice are thrown simultaneously\. What is the probability that the sum/,
    make: ([t]) => {
      const parts = [];
      let ways = 0;
      for (let a = 1; a <= 6; a++) {
        const w = ways22(t - a);
        ways += w;
        parts.push(`${a}\u2192${w}`);
      }
      return sc(fq(ways, 216), `Total outcomes = 6\xB3 = 216. Fix the first die a and count two-dice ways to make ${t} \u2212 a (ways = 6 \u2212 |7 \u2212 (${t} \u2212 a)|).`, `a \u2192 ways: ${parts.join(", ")}.`, `Favourable = ${ways}.`, pLine(ways, 216));
    }
  }
];
var MULTIPLES = [
  {
    re: /multiple of \d+ or \d+\?/,
    make: ([, N, a, b]) => {
      const L = lcm(a, b);
      const fa = Math.floor(N / a);
      const fb = Math.floor(N / b);
      const fl = Math.floor(N / L);
      const fav = fa + fb - fl;
      return sc(fq(fav, N), `Multiples of ${a}: ${fa}; of ${b}: ${fb}; of both (LCM ${L}): ${fl}.`, `"Or" = ${fa} + ${fb} \u2212 ${fl} = ${fav} (the common ones were counted twice).`, pLine(fav, N));
    }
  }
];
var REPLACEMENT = [
  {
    re: /two balls drawn both are red\?/,
    make: ([r, b]) => {
      const n = r + b;
      return sc(fq(r * r, n * n), `With replacement every draw is the same: P(red) = ${r}/${n} each time.`, `Both red = (${r}/${n})\xB2 = ${r * r}/${n * n}${fq(r * r, n * n) !== `${r * r}/${n * n}` ? ` = ${fq(r * r, n * n)}` : ""}.`);
    }
  },
  {
    re: /two balls drawn are of different colours\?/,
    make: ([r, b]) => {
      const n = r + b;
      const p = fmul(F(2), fmul(F(r, n), F(b, n)));
      return sc(fracStr(p), `Different colours: red then blue, or blue then red.`, `P = 2 \xD7 (${r}/${n}) \xD7 (${b}/${n}) = ${2 * r * b}/${n * n}${fracStr(p) !== `${2 * r * b}/${n * n}` ? ` = ${fracStr(p)}` : ""}.`);
    }
  },
  {
    re: /two balls drawn are of the same colour\?/,
    make: ([r, b]) => {
      const n = r + b;
      const diff = fmul(F(2), fmul(F(r, n), F(b, n)));
      const p = fsub(F(1), diff);
      const direct2 = fadd(fmul(F(r, n), F(r, n)), fmul(F(b, n), F(b, n)));
      return sc(fracStr(direct2), `Same colour = both red + both blue = (${r}/${n})\xB2 + (${b}/${n})\xB2 = ${r * r}/${n * n} + ${b * b}/${n * n}.`, `= ${r * r + b * b}/${n * n} = ${fracStr(direct2)} (check: 1 \u2212 different = ${fracStr(p)}).`);
    }
  }
];
var PP_RULES = {
  "pp-letters": LETTERS,
  "pp-committee": COMMITTEE,
  "pp-digits": DIGITS,
  "pp-counting": COUNTING,
  "pp-balls": BALLS,
  "pp-cards": [...CARDS_ONE, ...CARDS_TWO],
  "pp-dice": DICE,
  "pp-multiples": MULTIPLES,
  "pp-replacement": REPLACEMENT
};

// src/lib/arithmetic/groups/probability.ts
var GROUP4 = {
  chapters: [
    {
      id: "permutation-combination",
      title: "Permutation & Combination",
      blurb: "nCr and nPr, arranging letters and digits, vowels together, circular tables, committees and teams, handshakes, diagonals and shapes.",
      icon: "\u{1F522}",
      topic: "probability-pnc",
      levels: {
        easy: ["pc2-nprncr", "pc2-principle", "pp-counting", "pp-digits", "pp-letters", "pc2-lettersrep", "pc2-geometry"],
        medium: ["pc2-nprncr", "pc2-principle", "pp-letters", "pp-counting", "pp-digits", "pp-committee", "pc2-lettersrep", "pc2-vowels", "pc2-circular", "pc2-committee", "pc2-numbers", "pc2-geometry", "pc2-teams"],
        hard: ["pp-letters", "pp-committee", "pp-digits", "pc2-lettersrep", "pc2-vowels", "pc2-circular", "pc2-committee", "pc2-teams", "pc2-numbers", "pc2-geometry"]
      }
    },
    {
      id: "probability",
      title: "Probability",
      blurb: "Coins, dice and cards, balls and bags, at least one, independent events, odds, and picking numbers or letters.",
      icon: "\u{1F3B2}",
      topic: "probability-pnc",
      levels: {
        easy: ["pp-balls", "pp-dice", "pp-cards", "pp-multiples", "pr2-coins", "pr2-wordpick", "pr2-numberpick", "pr2-calendar"],
        medium: ["pp-balls", "pp-dice", "pp-cards", "pp-multiples", "pp-replacement", "pr2-coins", "pr2-twocards", "pr2-dicesum", "pr2-independent", "pr2-union", "pr2-twobags", "pr2-wordpick", "pr2-numberpick", "pr2-calendar"],
        hard: ["pp-balls", "pp-dice", "pp-cards", "pp-replacement", "pr2-coins", "pr2-twocards", "pr2-dicesum", "pr2-independent", "pr2-union", "pr2-twobags", "pr2-seqdraw", "pr2-odds", "pr2-wordpick"]
      }
    }
  ],
  templates: [...PC_TEMPLATES, ...PR_TEMPLATES],
  rules: PP_RULES
};

// src/lib/arithmetic/groups/trainsPipesRaces.ts
var SD = "speed-distance";
var TW = "time-work";
var ws = (q, value, ...lines) => ({ ...q, shortcut: { value, lines } });
var near = (a, b) => Math.abs(a - b) < 1e-9;
var toMs = (kmh) => kmh * 5 / 18;
var toKmh = (ms) => ms * 18 / 5;
var lcmAll4 = (xs) => xs.reduce(lcm, 1);
var plural = (n, w) => n === 1 ? w : `${w}s`;
var minSec = (s) => s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ""}`.trim() : `${s} s`;
var KMH = [36, 45, 54, 63, 72, 81, 90, 108, 126, 144];
var SIGHTS = ["an electric pole", "a signal post", "a tree beside the track", "a lamp post", "a standing man"];
function trPole(rng) {
  const kmh = rng.pick(KMH);
  const ms = toMs(kmh);
  const t = rng.int(5, 30);
  const L = ms * t;
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, "length unsuitable");
  const sight = rng.pick(SIGHTS);
  const form = rng.int(0, 2);
  if (form === 0) {
    ensure(near(L * 18 / (5 * kmh), t), "pole time mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h crosses ${sight}. How many seconds does it take?`, t, [L / kmh, L / (kmh * 3.6), t * 2, t + 4], `Speed = ${kmh} \xD7 5/18 = ${f(ms)} m/s.
Time = length/speed = ${L}/${f(ms)} = ${t} s.`, { post: " seconds" });
    return ws(q2, L / toMs(kmh), `km/h to m/s: multiply by 5/18. ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s.`, `Crossing a pole means covering only the train's own length: time = ${L} \xF7 ${f(toMs(kmh))} = ${f(L / toMs(kmh))} s.`);
  }
  if (form === 1) {
    ensure(near(L / t * 3.6, kmh), "pole speed mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train crosses ${sight} in ${t} seconds. What is its speed in km/h?`, kmh, [L / t, L / t * 5 / 18, kmh + 9, kmh - 9], `Speed = ${L}/${t} = ${f(ms)} m/s.
In km/h = ${f(ms)} \xD7 18/5 = ${kmh} km/h.`, { post: " km/h" });
    return ws(q2, toKmh(L / t), `Speed = length \xF7 time = ${L} \xF7 ${t} = ${f(L / t)} m/s.`, `m/s to km/h: multiply by 18/5. ${f(L / t)} \xD7 18/5 = ${f(toKmh(L / t))} km/h.`);
  }
  ensure(near(ms * t, L), "pole length mismatch");
  const q = nq(rng, SD, `A train running at ${kmh} km/h crosses ${sight} in ${t} seconds. What is the length of the train (in metres)?`, L, [kmh * t, kmh * t / 3.6 + 10, L + 25, L - 25 > 0 ? L - 25 : L + 50], `Speed = ${kmh} \xD7 5/18 = ${f(ms)} m/s.
Length = speed \xD7 time = ${f(ms)} \xD7 ${t} = ${L} m.`, { post: " m" });
  return ws(q, toMs(kmh) * t, `${kmh} km/h \xD7 5/18 = ${f(toMs(kmh))} m/s.`, `Length = speed \xD7 time = ${f(toMs(kmh))} \xD7 ${t} = ${f(toMs(kmh) * t)} m.`);
}
function trConv(rng) {
  const form = rng.int(0, 3);
  if (form === 0) {
    const kmh = rng.pick([18, 27, 36, 45, 54, 63, 72, 81, 90, 99, 108, 126, 144]);
    const ms2 = toMs(kmh);
    ensure(near(ms2 * 3.6, kmh), "km/h to m/s mismatch");
    const q2 = nq(rng, SD, `The speed of a train is ${kmh} km/h. What is its speed in m/s?`, ms2, [kmh * 3.6, kmh / 3, ms2 + 2.5, ms2 - 2.5 > 0 ? ms2 - 2.5 : ms2 + 5], `1 km/h = 5/18 m/s.
${kmh} \xD7 5/18 = ${f(ms2)} m/s.`, { post: " m/s" });
    return ws(q2, kmh * 5 / 18, `km/h to m/s: multiply by 5/18 (or divide by 3.6).`, `${kmh} \xD7 5/18 = ${f(kmh * 5 / 18)} m/s.`);
  }
  if (form === 1) {
    const ms2 = rng.pick([5, 10, 12.5, 15, 17.5, 20, 25, 30, 35, 40]);
    const kmh = toKmh(ms2);
    ensure(near(kmh / 3.6, ms2), "m/s to km/h mismatch");
    const q2 = nq(rng, SD, `A train covers ${f(ms2)} metres every second. What is its speed in km/h?`, kmh, [ms2 * 5 / 18, ms2 * 3, ms2 * 3.6 + 9, ms2 * 3.6 - 9 > 0 ? ms2 * 3.6 - 9 : ms2 * 3.6 + 18], `1 m/s = 18/5 km/h.
${f(ms2)} \xD7 18/5 = ${f(kmh)} km/h.`, { post: " km/h" });
    return ws(q2, ms2 * 18 / 5, `m/s to km/h: multiply by 18/5 (or by 3.6).`, `${f(ms2)} \xD7 18/5 = ${f(ms2 * 18 / 5)} km/h.`);
  }
  if (form === 2) {
    const kmh = rng.pick(KMH);
    const secs = rng.pick([6, 8, 10, 12, 15, 20, 24, 30, 40, 50]);
    const dist = toMs(kmh) * secs;
    need(Number.isInteger(dist), "distance not whole");
    ensure(near(kmh * 1e3 * secs / 3600, dist), "distance mismatch");
    const q2 = nq(rng, SD, `A train runs at ${kmh} km/h. How many metres does it cover in ${secs} seconds?`, dist, [kmh * secs, dist * 2, dist / 2, kmh * secs / 3.6 + 10], `Speed = ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s.
Distance = ${f(toMs(kmh))} \xD7 ${secs} = ${dist} m.`, { post: " m" });
    return ws(q2, toMs(kmh) * secs, `Convert first: ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s.`, `Distance = speed \xD7 time = ${f(toMs(kmh))} \xD7 ${secs} = ${f(toMs(kmh) * secs)} m.`);
  }
  const ms = rng.pick([10, 15, 20, 25, 30]);
  const mins = rng.pick([2, 5, 10, 20, 25]);
  const km = ms * 60 * mins / 1e3;
  need(Math.abs(km * 10 - Math.round(km * 10)) < 1e-9, "distance not a clean decimal");
  ensure(near(km * 1e3 / (mins * 60), ms), "m/s mismatch");
  const q = nq(rng, SD, `A train covers ${f(km)} km in ${mins} minutes. What is its speed in m/s?`, ms, [km / mins, km * 1e3 / mins, ms * 3.6, ms + 5], `Distance = ${f(km)} km = ${f(km * 1e3)} m; time = ${mins} min = ${mins * 60} s.
Speed = ${f(km * 1e3)}/${mins * 60} = ${ms} m/s.`, { post: " m/s" });
  return ws(q, km * 1e3 / (mins * 60), `Distance in metres: ${f(km)} km = ${f(km * 1e3)} m. Time in seconds: ${mins} min = ${mins * 60} s.`, `Speed = ${f(km * 1e3)} \xF7 ${mins * 60} = ${f(km * 1e3 / (mins * 60))} m/s.`);
}
function trBridge(rng) {
  const kmh = rng.pick(KMH);
  const ms = toMs(kmh);
  const L = rng.int(5, 40) * 10;
  const what = rng.pick(["bridge", "tunnel"]);
  const form = rng.int(0, 3);
  if (form === 2) {
    const tIn = rng.int(5, 30);
    const T2 = L + ms * tIn;
    need(Number.isInteger(T2) && T2 % 10 === 0 && T2 <= 1500, "tunnel unsuitable");
    ensure(near((T2 - L) / ms, tIn), "inside time mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h enters a ${T2} m long tunnel. For how many seconds is the whole train inside the tunnel?`, tIn, [(T2 + L) / ms, T2 / ms, tIn + L / ms, tIn * 2], `Speed = ${kmh} \xD7 5/18 = ${f(ms)} m/s.
The train is completely inside from the moment its rear enters to the moment its front leaves: distance = ${T2} \u2212 ${L} = ${T2 - L} m.
Time = ${T2 - L}/${f(ms)} = ${tIn} s.`, { post: " seconds" });
    return ws(q2, (T2 - L) / toMs(kmh), `Speed = ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s.`, `Completely inside = tunnel \u2212 train (not the sum): ${T2} \u2212 ${L} = ${T2 - L} m.`, `Time = ${T2 - L} \xF7 ${f(toMs(kmh))} = ${f((T2 - L) / toMs(kmh))} s.`);
  }
  const t = rng.int(10, 60);
  const total2 = ms * t;
  const B = total2 - L;
  need(Number.isInteger(total2) && total2 % 10 === 0 && B >= 50 && B % 10 === 0 && B <= 1200, "bridge unsuitable");
  if (form === 0) {
    ensure(near((L + B) * 18 / (5 * kmh), t), "bridge time mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h crosses a ${B} m long ${what}. How many seconds does it take?`, t, [B / ms, L / ms, (L + B) / kmh, t + 5], `Speed = ${kmh} \xD7 5/18 = ${f(ms)} m/s.
Distance = ${L} + ${B} = ${L + B} m.
Time = ${L + B}/${f(ms)} = ${t} s.`, { post: " seconds" });
    return ws(q2, (L + B) / toMs(kmh), `Total distance = train + ${what} = ${L} + ${B} = ${L + B} m.`, `Speed = ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s, so time = ${L + B} \xF7 ${f(toMs(kmh))} = ${f((L + B) / toMs(kmh))} s.`);
  }
  if (form === 1) {
    ensure(near(ms * t - L, B), "bridge length mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train running at ${kmh} km/h takes ${t} seconds to cross a ${what}. What is the length of the ${what} (in metres)?`, B, [ms * t, L + B, B + 50, B - 50 > 0 ? B - 50 : B + 100], `Speed = ${kmh} \xD7 5/18 = ${f(ms)} m/s.
Distance in ${t} s = ${f(ms)} \xD7 ${t} = ${total2} m = train + ${what}.
${what[0].toUpperCase()}${what.slice(1)} = ${total2} \u2212 ${L} = ${B} m.`, { post: " m" });
    return ws(q2, toMs(kmh) * t - L, `Speed = ${kmh} \xD7 5/18 = ${f(toMs(kmh))} m/s.`, `Distance covered = ${f(toMs(kmh))} \xD7 ${t} = ${f(toMs(kmh) * t)} m, and that is train + ${what}.`, `${what[0].toUpperCase()}${what.slice(1)} = ${f(toMs(kmh) * t)} \u2212 ${L} = ${f(toMs(kmh) * t - L)} m.`);
  }
  ensure(near((L + B) / t * 18 / 5, kmh), "bridge speed mismatch");
  const q = nq(rng, SD, `A ${L} m long train crosses a ${B} m long ${what} in ${t} seconds. What is the speed of the train in km/h?`, kmh, [(L + B) / t, B / t * 3.6, kmh + 9, kmh - 9 > 0 ? kmh - 9 : kmh + 18], `Distance = ${L} + ${B} = ${L + B} m in ${t} s.
Speed = ${L + B}/${t} = ${f(ms)} m/s = ${f(ms)} \xD7 18/5 = ${kmh} km/h.`, { post: " km/h" });
  return ws(q, toKmh((L + B) / t), `Distance = ${L} + ${B} = ${L + B} m, so speed = ${L + B} \xF7 ${t} = ${f((L + B) / t)} m/s.`, `m/s to km/h: \xD7 18/5 = ${f((L + B) / t)} \xD7 18/5 = ${f(toKmh((L + B) / t))} km/h.`);
}
function trMan(rng) {
  const sameDir = rng.chance(0.5);
  const v = rng.pick([54, 63, 72, 81, 90, 99, 108, 126]);
  const u = rng.pick([9, 18, 27, 36]);
  need(!sameDir || u < v, "man faster than train");
  const rel = sameDir ? v - u : v + u;
  const relMs = toMs(rel);
  const t = rng.int(6, 30);
  const L = relMs * t;
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, "length unsuitable");
  const verb = u <= 9 ? "walking" : u <= 18 ? "running" : "cycling";
  const where = sameDir ? "in the same direction as the train" : "in the direction opposite to the train";
  const sign = sameDir ? "\u2212" : "+";
  const word2 = sameDir ? "same direction: subtract the speeds" : "opposite directions: add the speeds";
  const otherRel = sameDir ? v + u : v - u;
  const form = rng.int(0, 2);
  const relWhy = `Relative speed = ${v} ${sign} ${u} = ${rel} km/h = ${rel} \xD7 5/18 = ${f(relMs)} m/s.`;
  if (form === 0) {
    ensure(near(L * 18 / 5 / rel, t), "man time mismatch");
    const q2 = nq(rng, SD, `A ${L} m long train running at ${v} km/h passes a man ${verb} at ${u} km/h ${where}. In how many seconds does it pass him?`, t, [L * 18 / (5 * otherRel), L / toMs(v), t + 3, t * 2], `${relWhy}
The train must cover its own length relative to the man: time = ${L}/${f(relMs)} = ${t} s.`, { post: " seconds" });
    return ws(q2, L / toMs(rel), `${word2[0].toUpperCase()}${word2.slice(1)}: ${v} ${sign} ${u} = ${rel} km/h.`, `In m/s: ${rel} \xD7 5/18 = ${f(toMs(rel))} m/s.`, `Time = length \xF7 relative speed = ${L} \xF7 ${f(toMs(rel))} = ${f(L / toMs(rel))} s.`);
  }
  if (form === 1) {
    ensure(near(relMs * t, L), "man length mismatch");
    const q2 = nq(rng, SD, `A train running at ${v} km/h passes a man ${verb} at ${u} km/h ${where} in ${t} seconds. What is the length of the train (in metres)?`, L, [toMs(v) * t, toMs(otherRel) * t, L + 20, L - 20 > 0 ? L - 20 : L + 40], `${relWhy}
Length = relative speed \xD7 time = ${f(relMs)} \xD7 ${t} = ${L} m.`, { post: " m" });
    return ws(q2, toMs(rel) * t, `${word2[0].toUpperCase()}${word2.slice(1)}: ${v} ${sign} ${u} = ${rel} km/h.`, `In m/s: ${rel} \xD7 5/18 = ${f(toMs(rel))} m/s.`, `Length = ${f(toMs(rel))} \xD7 ${t} = ${f(toMs(rel) * t)} m.`);
  }
  const relNeeded = toKmh(L / t);
  const uCalc = sameDir ? v - relNeeded : relNeeded - v;
  ensure(near(uCalc, u), "man speed mismatch");
  const q = nq(rng, SD, `A ${L} m long train running at ${v} km/h passes a man ${where.replace("in the", "moving in the")} in ${t} seconds. What is the speed of the man (in km/h)?`, u, [toKmh(L / t), v - u, v + u, u + 9], `Relative speed = ${L}/${t} = ${f(L / t)} m/s = ${f(L / t)} \xD7 18/5 = ${rel} km/h.
Man's speed = ${sameDir ? `${v} \u2212 ${rel}` : `${rel} \u2212 ${v}`} = ${u} km/h.`, { post: " km/h" });
  return ws(q, uCalc, `Relative speed = ${L} \xF7 ${t} = ${f(L / t)} m/s = ${f(toKmh(L / t))} km/h.`, `${sameDir ? "Same direction, so relative = train \u2212 man: man = train \u2212 relative" : "Opposite directions, so relative = train + man: man = relative \u2212 train"}.`, `Man = ${sameDir ? `${v} \u2212 ${f(relNeeded)}` : `${f(relNeeded)} \u2212 ${v}`} = ${f(uCalc)} km/h.`);
}
function trPassInTrain(rng) {
  const sameDir = rng.chance(0.5);
  const v1 = rng.pick([54, 63, 72, 81, 90, 99, 108, 126, 144]);
  const v2 = rng.pick([27, 36, 45, 54, 63, 72, 81, 90]);
  need(!sameDir || v1 > v2, "faster train must be the first");
  const rel = sameDir ? v1 - v2 : v1 + v2;
  const relMs = toMs(rel);
  const t = rng.int(6, 30);
  const L1 = relMs * t;
  need(Number.isInteger(L1) && L1 % 5 === 0 && L1 >= 60 && L1 <= 500, "length unsuitable");
  const L2 = rng.int(6, 30) * 10;
  const op = sameDir ? "\u2212" : "+";
  const relWhy = `Relative speed = ${v1} ${op} ${v2} = ${rel} km/h = ${f(relMs)} m/s.`;
  const form = rng.int(0, 2);
  if (form === 0) {
    ensure(near(L1 * 18 / (5 * rel), t), "pass time mismatch");
    const q2 = nq(rng, SD, `A ${L1} m long train running at ${v1} km/h ${sameDir ? "overtakes" : "crosses"} another train, ${L2} m long, running at ${v2} km/h on a parallel track ${sameDir ? "in the same direction" : "in the opposite direction"}. How many seconds does the first train take to pass a man sitting in the other train?`, t, [(L1 + L2) * 18 / (5 * rel), L1 * 18 / (5 * (sameDir ? v1 + v2 : v1 - v2)), t + 4, L1 / toMs(v1)], `${relWhy}
A man in the other train is a point, so only the first train's length matters (${L2} m is not needed).
Time = ${L1}/${f(relMs)} = ${t} s.`, { post: " seconds" });
    return ws(q2, L1 / toMs(rel), `A man is a point: only the passing train's length ${L1} m counts, the ${L2} m is a distraction.`, `${sameDir ? "Same direction" : "Opposite directions"}: ${v1} ${op} ${v2} = ${rel} km/h = ${f(toMs(rel))} m/s.`, `Time = ${L1} \xF7 ${f(toMs(rel))} = ${f(L1 / toMs(rel))} s.`);
  }
  if (form === 1) {
    const rK = toKmh(L1 / t);
    const v1Calc = sameDir ? rK + v2 : rK - v2;
    ensure(near(v1Calc, v1), "passing train speed mismatch");
    const q2 = nq(rng, SD, `A man sitting in a train travelling at ${v2} km/h sees a ${L1} m long goods train ${sameDir ? "overtake his train" : "coming from the opposite direction"} and pass him in ${t} seconds. What is the speed of the goods train (in km/h)?`, v1, [rK, sameDir ? rK - v2 : rK + v2, v1 + 9, v1 - 9 > 0 ? v1 - 9 : v1 + 18], `Relative speed = ${L1}/${t} = ${f(L1 / t)} m/s = ${f(rK)} km/h.
Goods train = ${sameDir ? `${f(rK)} + ${v2}` : `${f(rK)} \u2212 ${v2}`} = ${v1} km/h.`, { post: " km/h" });
    return ws(q2, v1Calc, `Relative speed = ${L1} \xF7 ${t} = ${f(L1 / t)} m/s; \xD7 18/5 = ${f(rK)} km/h.`, `${sameDir ? "Same direction, relative = goods \u2212 man's train: goods = relative + man's train" : "Opposite, relative = sum of speeds: goods = relative \u2212 man's train"}.`, `Goods train = ${f(rK)} ${sameDir ? "+" : "\u2212"} ${v2} = ${f(v1Calc)} km/h.`);
  }
  ensure(near(relMs * t, L1), "passing train length mismatch");
  const q = nq(rng, SD, `A man sitting in a train running at ${v2} km/h notices that a goods train running at ${v1} km/h ${sameDir ? "in the same direction overtakes his train" : "in the opposite direction"} and takes ${t} seconds to pass him. What is the length of the goods train (in metres)?`, L1, [toMs(v1) * t, toMs(sameDir ? v1 + v2 : v1 - v2) * t, L1 + 30, L1 - 30 > 0 ? L1 - 30 : L1 + 60], `${relWhy}
Length = ${f(relMs)} \xD7 ${t} = ${L1} m.`, { post: " m" });
  return ws(q, toMs(rel) * t, `${sameDir ? "Same direction: subtract" : "Opposite directions: add"} the speeds: ${v1} ${op} ${v2} = ${rel} km/h.`, `In m/s: ${rel} \xD7 5/18 = ${f(toMs(rel))} m/s.`, `Length = relative speed \xD7 time = ${f(toMs(rel))} \xD7 ${t} = ${f(toMs(rel) * t)} m.`);
}
function trTwoBridges(rng) {
  const ms = rng.pick([10, 12.5, 15, 17.5, 20, 25, 30]);
  const kmh = toKmh(ms);
  const L = rng.int(10, 40) * 10;
  const t1 = rng.int(8, 20);
  const t2 = t1 + rng.int(4, 16);
  const B1 = ms * t1 - L;
  const B2 = ms * t2 - L;
  need(Number.isInteger(B1) && Number.isInteger(B2) && B1 >= 50 && B1 % 10 === 0 && B2 % 10 === 0 && B2 <= 1500, "bridges unsuitable");
  const vCalc = (B2 - B1) / (t2 - t1);
  ensure(near(vCalc, ms) && near(vCalc * t1 - B1, L), "two bridges mismatch");
  const head = `A train crosses a ${B1} m long bridge in ${t1} seconds and a ${B2} m long bridge in ${t2} seconds.`;
  const why = `The extra ${B2 - B1} m of bridge takes the extra ${t2 - t1} s, so speed = ${B2 - B1}/${t2 - t1} = ${f(ms)} m/s.`;
  if (rng.chance(0.5)) {
    const q2 = nq(rng, SD, `${head} What is the speed of the train in km/h?`, kmh, [ms, (B1 + B2) / (t1 + t2) * 3.6, kmh + 9, kmh - 9 > 0 ? kmh - 9 : kmh + 18], `${why}
In km/h = ${f(ms)} \xD7 18/5 = ${kmh} km/h.`, { post: " km/h" });
    return ws(q2, toKmh(vCalc), `Subtract the two crossings: the train's length cancels. Extra distance ${B2} \u2212 ${B1} = ${B2 - B1} m, extra time ${t2} \u2212 ${t1} = ${t2 - t1} s.`, `Speed = ${B2 - B1} \xF7 ${t2 - t1} = ${f(vCalc)} m/s.`, `\xD7 18/5 = ${f(toKmh(vCalc))} km/h.`);
  }
  const q = nq(rng, SD, `${head} What is the length of the train (in metres)?`, L, [ms * t1, B1 + B2, L + 20, L - 20 > 0 ? L - 20 : L + 40], `${why}
Length = ${f(ms)} \xD7 ${t1} \u2212 ${B1} = ${ms * t1} \u2212 ${B1} = ${L} m.`, { post: " m" });
  return ws(q, vCalc * t1 - B1, `Speed from the difference: (${B2} \u2212 ${B1}) \xF7 (${t2} \u2212 ${t1}) = ${f(vCalc)} m/s.`, `First crossing: train + ${B1} = ${f(vCalc)} \xD7 ${t1} = ${f(vCalc * t1)} m.`, `Train = ${f(vCalc * t1)} \u2212 ${B1} = ${f(vCalc * t1 - B1)} m.`);
}
function trEqual(rng) {
  const t1 = rng.int(6, 40);
  const t2 = rng.int(6, 40);
  need(t1 < t2, "order");
  const opposite = rng.chance(0.5);
  const rel = opposite ? t1 + t2 : t2 - t1;
  const time = F(2 * t1 * t2, rel);
  need(terminating(time, 2) && fval(time) >= 2 && fval(time) <= 200, "crossing time unsuitable");
  const L = t1 * t2;
  const v1 = F(L, t1);
  const v2 = F(L, t2);
  const second = fdiv(F(2 * L), opposite ? fadd(v1, v2) : fsub(v1, v2));
  ensure(feq(second, time), "equal-length crossing mismatch");
  const ans = fval(time);
  const dir = opposite ? "in opposite directions" : "in the same direction";
  const q = nq(rng, SD, `Two trains of equal length take ${t1} seconds and ${t2} seconds respectively to cross a telegraph pole. If they run on parallel tracks ${dir}, in how many seconds will they cross each other?`, time, [(t1 + t2) / 2, opposite ? 2 * t1 * t2 / (t2 - t1) : 2 * t1 * t2 / (t1 + t2), t1 * t2 / (t1 + t2), t1 + t2], `Let each train be L long: speeds are L/${t1} and L/${t2}.
Crossing needs 2L at relative speed ${opposite ? "L/" + t1 + " + L/" + t2 : "L/" + t1 + " \u2212 L/" + t2}.
Time = 2 \xD7 ${t1} \xD7 ${t2}/(${t1} ${opposite ? "+" : "\u2212"} ${t2}) = ${f(ans)} s.`, { post: " seconds" });
  return ws(q, 2 * t1 * t2 / rel, `Equal lengths: speeds are inversely proportional to the pole times, and the crossing distance is 2L.`, `${opposite ? "Opposite" : "Same"} direction: time = 2 \xD7 t1 \xD7 t2 \xF7 (t1 ${opposite ? "+" : "\u2212"} t2).`, `= 2 \xD7 ${t1} \xD7 ${t2} \xF7 ${rel} = ${f(2 * t1 * t2 / rel)} s.`);
}
function trSqrt(rng) {
  const a = rng.int(2, 10);
  const b = rng.int(2, 10);
  need(a !== b, "equal times");
  const tA = a * a;
  const tB = b * b;
  const unit = rng.pick(["hours", "minutes"]);
  const g = ((x, y) => {
    while (y) [x, y] = [y, x % y];
    return x;
  })(a, b);
  const p = b / g;
  const q0 = a / g;
  const T2 = a * b;
  ensure(a * T2 / b === tA && b * T2 / a === tB, "sqrt ratio mismatch");
  const head = `Two trains start at the same time from stations X and Y and run towards each other. After they meet, the train from X takes ${tA} ${unit} to reach Y and the train from Y takes ${tB} ${unit} to reach X.`;
  const nm = `Speeds are in the ratio \u221A(time of the other) : \u221A(own time).`;
  if (rng.chance(0.5)) {
    const ans = ratioStr(b, a);
    const rq = strQ(rng, {
      topic: SD,
      stem: `${head} What is the ratio of the speed of the train from X to that of the train from Y?`,
      correct: ans,
      wrong: [ratioStr(a, b), ratioStr(tA, tB), ratioStr(tB, tA), ratioStr(b + 1, a), ratioStr(b, a + 1), ratioStr(b + a, a), ratioStr(a + b, b), ratioStr(b * 2, a + 1)],
      why: `After meeting, the time each takes is inversely proportional to its speed squared, so (speed X)/(speed Y) = \u221A${tB}/\u221A${tA} = ${b}/${a}.
Ratio = ${ans}.`
    });
    return ws(rq, ratioStr(Math.sqrt(tB), Math.sqrt(tA)), `${nm}`, `Speed of X : speed of Y = \u221A${tB} : \u221A${tA} = ${b} : ${a}.`, `Reduce the ratio: ${b} : ${a} = ${ans}.`);
  }
  const m = rng.int(2, 9) * (rng.chance(0.5) ? 5 : 4);
  const sX = p * m;
  const sY = q0 * m;
  need(sX <= 150 && sY <= 150, "speeds too large");
  const sq = nq(rng, SD, `${head} If the speed of the train from X is ${sX} km/h, what is the speed of the train from Y (in km/h)?`, sY, [sX * tA / tB, sX * tB / tA, sX + 10, sY + 5], `Speed X : speed Y = \u221A${tB} : \u221A${tA} = ${b} : ${a} = ${p} : ${q0}.
Speed of Y = ${sX} \xD7 ${q0}/${p} = ${sY} km/h.`, { post: " km/h" });
  return ws(sq, sX * Math.sqrt(tA) / Math.sqrt(tB), `Speed X : speed Y = \u221A${tB} : \u221A${tA} = ${b} : ${a}${p === b ? "" : ` = ${p} : ${q0}`}.`, `${p} parts = ${sX} km/h, so 1 part = ${f(sX / p)} km/h.`, `Speed of Y = ${q0} \xD7 ${f(sX / p)} = ${f(q0 * (sX / p))} km/h.`);
}
function trStoppage(rng) {
  const v = rng.pick([36, 40, 45, 48, 50, 54, 60, 72, 75, 80, 90]);
  const s = rng.pick([5, 6, 8, 10, 12, 15, 18, 20]);
  const v2 = v * (60 - s) / 60;
  need(Number.isInteger(v2) && v2 >= 10, "speeds unsuitable");
  ensure(near(60 * (1 - v2 / v), s) && near(v2 / v * 60 + s, 60), "stoppage mismatch");
  const form = rng.int(0, 2);
  if (form === 0) {
    const q2 = nq(rng, SD, `Excluding stoppages the speed of a train is ${v} km/h and including stoppages it is ${v2} km/h. For how many minutes per hour does the train stop?`, s, [v - v2, v2 * 60 / v, 60 - s, (v - v2) * 2], `In 1 hour with halts the train covers ${v2} km; at ${v} km/h that distance takes ${v2}/${v} h = ${60 * v2 / v} min.
Stoppage = 60 \u2212 ${60 * v2 / v} = ${s} min per hour.`, { post: " minutes" });
    return ws(q2, 60 * (v - v2) / v, `Speed lost = ${v} \u2212 ${v2} = ${v - v2} km/h: that is the distance it would have covered while halted.`, `Time to cover ${v - v2} km at ${v} km/h = ${v - v2}/${v} h = ${f(60 * (v - v2) / v)} min.`, `So it stops ${f(60 * (v - v2) / v)} minutes per hour.`);
  }
  if (form === 1) {
    const q2 = nq(rng, SD, `Excluding stoppages the speed of a train is ${v} km/h. It stops for ${s} minutes every hour. What is its average speed including stoppages (in km/h)?`, v2, [v - s, v - v * s / 100, v * s / 60, v2 + 5], `The train runs only ${60 - s} minutes of every hour.
Distance per hour = ${v} \xD7 ${60 - s}/60 = ${v2} km.
Speed including stoppages = ${v2} km/h.`, { post: " km/h" });
    return ws(q2, v * (60 - s) / 60, `Running time per hour = 60 \u2212 ${s} = ${60 - s} min = ${f((60 - s) / 60)} of an hour.`, `Speed including stops = ${v} \xD7 ${60 - s}/60 = ${f(v * (60 - s) / 60)} km/h.`);
  }
  const q = nq(rng, SD, `Including stoppages the speed of a train is ${v2} km/h. It stops for ${s} minutes every hour. What is its speed excluding stoppages (in km/h)?`, v, [v2 + s, v2 + v2 * s / 100, v2 * 60 / (60 + s), v + 10], `The train runs only ${60 - s} minutes of every hour and covers ${v2} km in that time.
Speed while running = ${v2} \xD7 60/${60 - s} = ${v} km/h.`, { post: " km/h" });
  return ws(q, v2 * 60 / (60 - s), `Running time per hour = 60 \u2212 ${s} = ${60 - s} min.`, `${v2} km in ${60 - s} min, so in 60 min: ${v2} \xD7 60/${60 - s} = ${f(v2 * 60 / (60 - s))} km/h.`);
}
function trMeet(rng) {
  const v1 = rng.int(8, 16) * 5;
  const v2 = rng.int(8, 16) * 5;
  const h = rng.int(1, 2);
  const x = rng.int(2, 6);
  const D = (v1 + v2) * x + v1 * h;
  need(D <= 1500 && v1 !== v2, "distance unsuitable");
  const gap = D - v1 * h;
  ensure(near(gap / (v1 + v2), x), "meeting time mismatch");
  const head = `Two stations A and B are ${D} km apart. A train leaves A for B at ${v1} km/h. ${h} ${plural(h, "hour")} later another train leaves B for A at ${v2} km/h.`;
  const form = rng.int(0, 2);
  if (form === 0) {
    const q2 = nq(rng, SD, `${head} How many hours after the second train starts will they meet?`, x, [D / (v1 + v2), x + h, (D - v2 * h) / (v1 + v2), x - 1 > 0 ? x - 1 : x + 2], `In ${h} ${plural(h, "hour")} the first train covers ${v1 * h} km, so the gap is ${D} \u2212 ${v1 * h} = ${gap} km.
They close it at ${v1} + ${v2} = ${v1 + v2} km/h: time = ${gap}/${v1 + v2} = ${x} hours.`, { post: " hours" });
    return ws(q2, gap / (v1 + v2), `Head start: ${v1} \xD7 ${h} = ${v1 * h} km, so the gap when the second train starts is ${D} \u2212 ${v1 * h} = ${gap} km.`, `Closing speed = ${v1} + ${v2} = ${v1 + v2} km/h.`, `Time = ${gap} \xF7 ${v1 + v2} = ${f(gap / (v1 + v2))} hours after the second train starts.`);
  }
  if (form === 1) {
    const dist = v1 * (h + x);
    ensure(near(D - v2 * x, dist), "meeting point mismatch");
    const q2 = nq(rng, SD, `${head} At what distance from A will they meet (in km)?`, dist, [v1 * x, v2 * x, D - dist + v1, dist + v1], `Gap when the second train starts = ${D} \u2212 ${v1 * h} = ${gap} km; they meet ${x} hours later.
The first train has run ${h + x} hours in all: ${v1} \xD7 ${h + x} = ${dist} km from A.`, { post: " km" });
    return ws(q2, v1 * (h + gap / (v1 + v2)), `Gap after the head start = ${D} \u2212 ${v1 * h} = ${gap} km; closing speed ${v1 + v2} km/h, so they meet ${f(gap / (v1 + v2))} h later.`, `The first train travels ${h} + ${f(gap / (v1 + v2))} = ${f(h + gap / (v1 + v2))} hours in all.`, `Distance from A = ${v1} \xD7 ${f(h + gap / (v1 + v2))} = ${f(v1 * (h + gap / (v1 + v2)))} km.`);
  }
  const q = nq(rng, SD, `${head} For how many hours has the first train been running when they meet?`, h + x, [x, D / (v1 + v2), h + D / (v1 + v2), x * 2], `Gap when the second train starts = ${gap} km; closing speed = ${v1 + v2} km/h, so they meet ${x} hours later.
First train's running time = ${h} + ${x} = ${h + x} hours.`, { post: " hours" });
  return ws(q, h + gap / (v1 + v2), `Gap after the head start = ${D} \u2212 ${v1} \xD7 ${h} = ${gap} km.`, `Closing speed ${v1} + ${v2} = ${v1 + v2} km/h, so ${gap} \xF7 ${v1 + v2} = ${f(gap / (v1 + v2))} h more.`, `The first train has run ${h} + ${f(gap / (v1 + v2))} = ${f(h + gap / (v1 + v2))} hours.`);
}
function trTwoMen(rng) {
  const sameDir = rng.chance(0.5);
  const v = rng.pick([54, 63, 72, 81, 90, 99, 108, 126, 144]);
  const [u1, u2] = rng.sample([9, 18, 27, 36], 2).sort((x, y) => x - y);
  const r1 = sameDir ? v - u1 : v + u1;
  const r2 = sameDir ? v - u2 : v + u2;
  const t1 = rng.int(5, 30);
  const L = toMs(r1) * t1;
  need(Number.isInteger(L) && L % 5 === 0 && L >= 50 && L <= 600, "length unsuitable");
  const t2 = L / toMs(r2);
  need(Number.isInteger(t2) && t2 !== t1, "second time not whole");
  const u1m = toMs(u1);
  const u2m = toMs(u2);
  const sgn2 = sameDir ? 1 : -1;
  const vCalc = sgn2 * (u1m * t1 - u2m * t2) / (t1 - t2);
  ensure(near(vCalc, toMs(v)) && near((vCalc - sgn2 * u1m) * t1, L), "two men mismatch");
  const dir = sameDir ? "in the same direction as the train" : "in the opposite direction to the train";
  const head = `A train passes two men walking at ${u1} km/h and ${u2} km/h ${dir} in ${t1} seconds and ${t2} seconds respectively.`;
  const eq = sameDir ? `(v \u2212 ${f(u1m)}) \xD7 ${t1} = (v \u2212 ${f(u2m)}) \xD7 ${t2}` : `(v + ${f(u1m)}) \xD7 ${t1} = (v + ${f(u2m)}) \xD7 ${t2}`;
  if (rng.chance(0.5)) {
    const q2 = nq(rng, SD, `${head} What is the speed of the train (in km/h)?`, v, [toKmh(L / t1), toKmh(L / t2), v + 9, v - 9], `Speeds in m/s: ${f(u1m)} and ${f(u2m)}. The length is the same, so ${eq}.
${sameDir ? `v(${t1} \u2212 ${t2}) = ${f(u1m)} \xD7 ${t1} \u2212 ${f(u2m)} \xD7 ${t2}` : `v(${t1} \u2212 ${t2}) = ${f(u2m)} \xD7 ${t2} \u2212 ${f(u1m)} \xD7 ${t1}`} \u21D2 v = ${f(toMs(v))} m/s = ${v} km/h.`, { post: " km/h" });
    return ws(q2, toKmh(vCalc), `Men's speeds in m/s: ${u1} \xD7 5/18 = ${f(u1m)} and ${u2} \xD7 5/18 = ${f(u2m)}.`, `Same length both times: ${eq}.`, `v = ${sameDir ? `(${f(u1m)} \xD7 ${t1} \u2212 ${f(u2m)} \xD7 ${t2})` : `(${f(u2m)} \xD7 ${t2} \u2212 ${f(u1m)} \xD7 ${t1})`} \xF7 (${t1} \u2212 ${t2}) = ${f(vCalc)} m/s.`, `\xD7 18/5 = ${f(toKmh(vCalc))} km/h.`);
  }
  const q = nq(rng, SD, `${head} What is the length of the train (in metres)?`, L, [toMs(v) * t1, toMs(v) * t2, L + 25, L - 25 > 0 ? L - 25 : L + 50], `Speeds in m/s: ${f(u1m)} and ${f(u2m)}; same length, so ${eq} \u21D2 v = ${f(toMs(v))} m/s.
Length = (${f(toMs(v))} ${sameDir ? "\u2212" : "+"} ${f(u1m)}) \xD7 ${t1} = ${L} m.`, { post: " m" });
  return ws(q, (vCalc - sgn2 * u1m) * t1, `Men's speeds in m/s: ${f(u1m)} and ${f(u2m)}. Same length both times: ${eq}.`, `v = ${f(vCalc)} m/s from the two equations.`, `Length = (v ${sameDir ? "\u2212" : "+"} ${f(u1m)}) \xD7 ${t1} = ${f(vCalc - sgn2 * u1m)} \xD7 ${t1} = ${f((vCalc - sgn2 * u1m) * t1)} m.`);
}
var unitOf = (rng) => rng.pick(["hours", "minutes"]);
function pair(rng, maxT = 40) {
  const eA = rng.int(1, 9);
  const eB = rng.int(1, 9);
  need(eA !== eB, "same rate");
  const W = lcm(eA, eB) * rng.int(1, 3);
  const a = W / eA;
  const b = W / eB;
  need(a >= 3 && b >= 3 && a <= maxT && b <= maxT, "times out of range");
  return { eA, eB, W, a, b };
}
function pcTogether(rng) {
  const { eA, eB, W, a, b } = pair(rng);
  const u = unitOf(rng);
  const T2 = F(W, eA + eB);
  need(terminating(T2, 2), "time not a clean decimal");
  ensure(feq(fdiv(F(1), fadd(F(1, a), F(1, b))), T2), "together mismatch");
  const Tv = fval(T2);
  const form = rng.int(0, 2);
  const units = `Take the tank as LCM(${a}, ${b}) = ${W} units: A fills ${eA} and B fills ${eB} per ${u.slice(0, -1)}.`;
  if (form === 0) {
    const q2 = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. If both pipes are opened together, in how many ${u} will the tank be full?`, T2, [(a + b) / 2, a + b, Math.abs(a - b), a * b / (a + b) + 1], `${units}
Together = ${eA} + ${eB} = ${eA + eB} per ${u.slice(0, -1)}.
Time = ${W}/${eA + eB} = ${f(Tv)} ${u}.`, { post: ` ${u}` });
    return ws(q2, W / (eA + eB), units, `Together: ${eA} + ${eB} = ${eA + eB} units per ${u.slice(0, -1)}.`, `Time = ${W} \xF7 ${eA + eB} = ${f(W / (eA + eB))} ${u}.`);
  }
  if (form === 1) {
    const q2 = nq(rng, TW, `Pipes A and B together can fill a tank in ${f(Tv)} ${u}. Pipe A alone can fill it in ${a} ${u}. In how many ${u} can pipe B alone fill the tank?`, b, [Tv + a, a - Tv > 0 ? a - Tv : b + 2, a * Tv / (a + Tv), (a + Tv) / 2], `Tank = ${W} units (LCM-style): together ${W}/${f(Tv)} = ${eA + eB} per ${u.slice(0, -1)}, A alone = ${W}/${a} = ${eA}.
B alone = ${eA + eB} \u2212 ${eA} = ${eB} per ${u.slice(0, -1)} \u21D2 ${W}/${eB} = ${b} ${u}.`, { post: ` ${u}` });
    const together = W / Tv;
    return ws(q2, W / (together - W / a), `Pick a tank size that both times divide: ${W} units.`, `Together fill ${W} \xF7 ${f(Tv)} = ${f(together)} units per ${u.slice(0, -1)}; A fills ${W} \xF7 ${a} = ${f(W / a)}.`, `B fills ${f(together)} \u2212 ${f(W / a)} = ${f(together - W / a)} per ${u.slice(0, -1)}, so B alone: ${W} \xF7 ${f(together - W / a)} = ${f(W / (together - W / a))} ${u}.`);
  }
  const [p, qd] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5]]);
  const part = fmul(T2, F(p, qd));
  need(terminating(part, 2), "part time not a clean decimal");
  const q = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Both are opened together. In how many ${u} will ${p}/${qd} of the tank be filled?`, part, [Tv, p / qd * a, p / qd * (a + b) / 2, Tv * (qd - p) / qd], `Full tank together = ${W}/${eA + eB} = ${f(Tv)} ${u}.
${p}/${qd} of the tank takes ${p}/${qd} of that time = ${f(fval(part))} ${u}.`, { post: ` ${u}` });
  return ws(q, W / (eA + eB) * (p / qd), units, `Whole tank together: ${W} \xF7 ${eA + eB} = ${f(W / (eA + eB))} ${u}.`, `For ${p}/${qd} of the tank, take ${p}/${qd} of the time: ${f(W / (eA + eB))} \xD7 ${p}/${qd} = ${f(W / (eA + eB) * (p / qd))} ${u}.`);
}
function pcAlternate(rng) {
  if (rng.chance(0.55)) {
    const { eA, eB, W, a, b } = pair(rng, 30);
    const u = rng.pick(["hour", "minute"]);
    const cyc = eA + eB;
    const n2 = Math.ceil(W / cyc) - 1;
    need(n2 >= 1, "fills in the first cycle");
    const rem = W - n2 * cyc;
    const closed = rem <= eA ? fadd(F(2 * n2), F(rem, eA)) : fadd(F(2 * n2 + 1), F(rem - eA, eB));
    let level2 = 0;
    let t2 = 0;
    let sim2 = null;
    while (!sim2) {
      const e = t2 % 2 === 0 ? eA : eB;
      if (level2 + e >= W) sim2 = fadd(F(t2), F(W - level2, e));
      else {
        level2 += e;
        t2++;
      }
    }
    ensure(feq(sim2, closed), "alternate mismatch");
    need(terminating(closed, 2), "time not a clean decimal");
    const ans = fval(closed);
    const units = `Tank = LCM(${a}, ${b}) = ${W} units: A adds ${eA}, B adds ${eB} per ${u}.`;
    const q2 = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u}s and pipe B in ${b} ${u}s. They are opened alternately for one ${u} at a time, A first. In how many ${u}s will the tank be full?`, closed, [a * b / (a + b), n2 * 2, n2 * 2 + 1, ans + 1], `${units}
One pair of ${u}s fills ${eA} + ${eB} = ${cyc} units. After ${n2} pairs (${2 * n2} ${u}s) ${n2 * cyc} units are in, ${rem} still to fill.
${rem <= eA ? `A fills ${rem} in ${f(rem / eA)} ${u}` : `A fills ${eA} (1 ${u}), then B fills the last ${rem - eA} in ${f((rem - eA) / eB)} ${u}`}: total ${f(ans)} ${u}s.`, { post: ` ${u}s` });
    return ws(q2, 2 * n2 + (rem <= eA ? rem / eA : 1 + (rem - eA) / eB), units, `Each A-then-B pair of ${u}s fills ${eA} + ${eB} = ${cyc}. Complete pairs before the last stretch: ${n2} (filling ${n2 * cyc}), leaving ${rem}.`, rem <= eA ? `A takes ${rem} \xF7 ${eA} = ${f(rem / eA)} ${u} more.` : `A fills ${eA} in one ${u}; B finishes the last ${rem - eA}: ${f((rem - eA) / eB)} ${u}.`, `Total = ${2 * n2} + ${rem <= eA ? f(rem / eA) : `1 + ${f((rem - eA) / eB)}`} = ${f(2 * n2 + (rem <= eA ? rem / eA : 1 + (rem - eA) / eB))} ${u}s.`);
  }
  const x = rng.int(3, 12) * 5;
  const y = rng.int(1, x / 5 - 1) * 5;
  need(y < x, "drain rate too large");
  const d = x - y;
  const n = rng.int(2, 9);
  const C = n * d + x;
  need(C <= 1500, "tank too large");
  let level = 0;
  let t = 0;
  let sim = null;
  while (!sim) {
    if (t % 2 === 0) {
      if (level + x >= C) sim = fadd(F(t), F(C - level, x));
      else level += x;
    } else level -= y;
    t++;
  }
  ensure(feq(sim, F(2 * n + 1)), "fill-and-empty mismatch");
  const q = nq(rng, TW, `A tank of capacity ${C} litres has an inlet that fills ${x} litres per minute and an outlet that drains ${y} litres per minute. They are opened alternately for one minute each, the inlet first. In how many minutes will the tank be full?`, 2 * n + 1, [C / d, 2 * n, 2 * n + 2, (C - x) / d], `Every 2 minutes the net gain = ${x} \u2212 ${y} = ${d} litres.
The last minute is an inlet minute adding ${x}, so before it the tank must hold ${C} \u2212 ${x} = ${C - x} litres: ${C - x}/${d} = ${n} full cycles = ${2 * n} minutes.
One more inlet minute: ${2 * n + 1} minutes.`, { post: " minutes" });
  return ws(q, 2 * ((C - x) / d) + 1, `Net gain per 2-minute cycle = ${x} \u2212 ${y} = ${d} litres.`, `The last inlet minute adds ${x}, so cycles must reach ${C} \u2212 ${x} = ${C - x} first: ${C - x} \xF7 ${d} = ${f((C - x) / d)} cycles = ${f(2 * (C - x) / d)} minutes.`, `Add the final inlet minute: ${f(2 * (C - x) / d)} + 1 = ${f(2 * (C - x) / d + 1)} minutes.`);
}
function pcClosed(rng) {
  const { eA, eB, W, a, b } = pair(rng, 40);
  const u = unitOf(rng);
  const ub = u.slice(0, -1);
  const cyc = eA + eB;
  const tMax = Math.floor((W - 1) / cyc);
  need(tMax >= 1, "no time to close");
  const t = rng.int(1, tMax);
  const form = rng.int(0, 2);
  const units = `Tank = LCM(${a}, ${b}) = ${W} units: A fills ${eA}, B fills ${eB} per ${ub}.`;
  if (form === 1) {
    const tA = rng.int(1, Math.floor((W - 1) / eA));
    need(tA >= 1 && tA * eA < W, "A fills it first");
    const total3 = fadd(F(tA), F(W - tA * eA, cyc));
    ensure(feq(total3, fadd(F(tA), fdiv(fsub(F(1), fmul(F(tA), F(1, a))), fadd(F(1, a), F(1, b))))), "late-pipe mismatch");
    need(terminating(total3, 2), "total not a clean decimal");
    const Tv2 = fval(total3);
    const q2 = nq(rng, TW, `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. A is opened first and, after ${tA} ${tA === 1 ? ub : u}, B is also opened. In how many ${u} from the start will the tank be full?`, total3, [a * b / (a + b) + tA, Tv2 + tA, Tv2 - 1 > 0 ? Tv2 - 1 : Tv2 + 2, a - tA], `${units}
A alone fills ${tA * eA} units in ${tA} ${tA === 1 ? ub : u}; ${W - tA * eA} units remain.
Both together: ${cyc} per ${ub} \u21D2 ${f((W - tA * eA) / cyc)} ${u}.
Total = ${tA} + ${f((W - tA * eA) / cyc)} = ${f(Tv2)} ${u}.`, { post: ` ${u}` });
    return ws(q2, tA + (W - tA * eA) / cyc, units, `A alone for ${tA}: ${tA} \xD7 ${eA} = ${tA * eA} units done, ${W - tA * eA} left.`, `Both fill ${eA} + ${eB} = ${cyc} per ${ub}: ${W - tA * eA} \xF7 ${cyc} = ${f((W - tA * eA) / cyc)}.`, `Total = ${tA} + ${f((W - tA * eA) / cyc)} = ${f(tA + (W - tA * eA) / cyc)} ${u}.`);
  }
  const total2 = fadd(F(t), F(W - t * cyc, eA));
  ensure(feq(total2, fadd(F(t), fdiv(fsub(F(1), fmul(F(t), fadd(F(1, a), F(1, b)))), F(1, a)))), "closed-pipe mismatch");
  need(terminating(total2, 2), "total not a clean decimal");
  const Tv = fval(total2);
  if (form === 0) {
    const q2 = nq(rng, TW, `Pipes A and B can fill a tank in ${a} ${u} and ${b} ${u} respectively. Both are opened together, but after ${t} ${t === 1 ? ub : u} pipe B is closed. In how many ${u} in all will the tank be full?`, total2, [a * b / (a + b), Tv + t, a, Tv - 1 > 0 ? Tv - 1 : Tv + 2], `${units}
In ${t} ${t === 1 ? ub : u} together they fill ${t} \xD7 ${cyc} = ${t * cyc} units; ${W - t * cyc} remain.
A alone: ${W - t * cyc}/${eA} = ${f((W - t * cyc) / eA)} ${u}.
Total = ${t} + ${f((W - t * cyc) / eA)} = ${f(Tv)} ${u}.`, { post: ` ${u}` });
    return ws(q2, t + (W - t * cyc) / eA, units, `Together for ${t}: ${t} \xD7 (${eA} + ${eB}) = ${t * cyc} units done, ${W - t * cyc} left.`, `A alone finishes it: ${W - t * cyc} \xF7 ${eA} = ${f((W - t * cyc) / eA)} ${u}.`, `Total = ${t} + ${f((W - t * cyc) / eA)} = ${f(t + (W - t * cyc) / eA)} ${u}.`);
  }
  const tCalc = fdiv(fsub(F(W), fmul(total2, F(eA))), F(eB));
  ensure(feq(tCalc, F(t)), "close-after mismatch");
  const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} ${u} and ${b} ${u} respectively. Both are opened together and pipe B is closed after some time; the tank is full in ${f(Tv)} ${u} in all. After how many ${u} was B closed?`, t, [Tv - t, Tv / 2, a * b / (a + b), t + 1], `${units}
A works all ${f(Tv)} ${u}: ${f(Tv)} \xD7 ${eA} = ${f(Tv * eA)} units. B supplies the rest: ${W} \u2212 ${f(Tv * eA)} = ${f(W - Tv * eA)} units.
B's time = ${f(W - Tv * eA)}/${eB} = ${t} ${u}.`, { post: ` ${u}` });
  return ws(q, (W - Tv * eA) / eB, units, `A runs the whole ${f(Tv)} ${u}: ${f(Tv)} \xD7 ${eA} = ${f(Tv * eA)} units.`, `B must supply ${W} \u2212 ${f(Tv * eA)} = ${f(W - Tv * eA)} units.`, `B's time = ${f(W - Tv * eA)} \xF7 ${eB} = ${f((W - Tv * eA) / eB)} ${u}.`);
}
function pcLeak(rng) {
  const eA = rng.int(2, 10);
  const eL = rng.int(1, eA - 1);
  const net = eA - eL;
  const W = lcmAll4([eA, net, eL]) * rng.int(1, 2);
  const a = W / eA;
  const b = W / net;
  const c = W / eL;
  need(a >= 3 && a <= 40 && b <= 90 && c <= 120 && b > a, "times out of range");
  ensure(feq(fdiv(F(1), fsub(F(1, a), F(1, c))), F(b)) && feq(fdiv(F(1), fsub(F(1, a), F(1, b))), F(c)), "leak mismatch");
  const form = rng.int(0, 2);
  const units = `Tank = LCM = ${W} units. Pipe fills ${W}/${a} = ${eA} per hour.`;
  if (form === 0) {
    const q2 = nq(rng, TW, `A pipe can fill a tank in ${a} hours, but because of a leak at the bottom it takes ${b} hours. If the tank is full, in how many hours will the leak alone empty it?`, c, [b - a, a + b, a * b / (a + b), b], `${units}
With the leak: ${W}/${b} = ${net} per hour, so the leak removes ${eA} \u2212 ${net} = ${eL} per hour.
Leak alone: ${W}/${eL} = ${c} hours.`, { post: " hours" });
    return ws(q2, W / (W / a - W / b), units, `With the leak the net rate is ${W} \xF7 ${b} = ${f(W / b)} per hour, so the leak takes ${f(W / a)} \u2212 ${f(W / b)} = ${f(W / a - W / b)} per hour.`, `Leak alone: ${W} \xF7 ${f(W / a - W / b)} = ${f(W / (W / a - W / b))} hours.`);
  }
  if (form === 1) {
    const q2 = nq(rng, TW, `A pipe can fill a tank in ${a} hours. A leak at the bottom can empty the full tank in ${c} hours. If both are working, in how many hours will the empty tank be filled?`, b, [c - a, a + c, a * c / (a + c), (a + c) / 2], `${units}
Leak = ${W}/${c} = ${eL} per hour.
Net = ${eA} \u2212 ${eL} = ${net} per hour, so time = ${W}/${net} = ${b} hours.`, { post: " hours" });
    return ws(q2, W / (W / a - W / c), units, `Leak takes out ${W} \xF7 ${c} = ${f(W / c)} per hour.`, `Net filling = ${f(W / a)} \u2212 ${f(W / c)} = ${f(W / a - W / c)} per hour.`, `Time = ${W} \xF7 ${f(W / a - W / c)} = ${f(W / (W / a - W / c))} hours.`);
  }
  const m = rng.pick([10, 20, 25, 30, 50]);
  const X = W * m;
  ensure(near(X / c, eL * m), "leak litres mismatch");
  const q = nq(rng, TW, `A tank holds ${f(X)} litres. A pipe can fill it in ${a} hours, but because of a leak it takes ${b} hours. How many litres does the leak lose per hour?`, eL * m, [X / b, X / a, X / (b - a), X / a * 2 - X / b], `Pipe alone: ${f(X)}/${a} = ${f(X / a)} litres per hour.
With the leak: ${f(X)}/${b} = ${f(X / b)} litres per hour.
Leak = ${f(X / a)} \u2212 ${f(X / b)} = ${eL * m} litres per hour.`, { post: " litres" });
  return ws(q, X / a - X / b, `Pipe alone fills ${f(X)} \xF7 ${a} = ${f(X / a)} litres per hour.`, `With the leak, net filling is ${f(X)} \xF7 ${b} = ${f(X / b)} litres per hour.`, `The leak takes the difference: ${f(X / a)} \u2212 ${f(X / b)} = ${f(X / a - X / b)} litres per hour.`);
}
function pcThree(rng) {
  const eA = rng.int(1, 8);
  const eB = rng.int(1, 8);
  const form = rng.int(0, 2);
  const eC = form === 1 ? rng.int(eA + eB + 1, eA + eB + 6) : rng.int(1, eA + eB - 1);
  need(eC >= 1, "bad drain");
  const W = lcmAll4([eA, eB, eC]) * rng.int(1, 2);
  const a = W / eA;
  const b = W / eB;
  const c = W / eC;
  need(a >= 2 && b >= 2 && c >= 2 && a <= 60 && b <= 60 && c <= 60, "times out of range");
  const net = eA + eB - eC;
  const units = `Tank = LCM(${a}, ${b}, ${c}) = ${W} units: A fills ${eA}, B fills ${eB}, C empties ${eC} per hour.`;
  if (form === 0) {
    const [p, qd] = rng.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]]);
    const left = fmul(F(W), F(qd - p, qd));
    need(left.d === 1, "remaining units not whole");
    const time = fdiv(left, F(net));
    need(terminating(time, 2), "time not a clean decimal");
    const Tv2 = fval(time);
    const full = fsub(fadd(F(1, a), F(1, b)), F(1, c));
    ensure(feq(fdiv(fmul(F(qd - p, qd), F(1)), full), time), "part-full mismatch");
    const q2 = nq(rng, TW, `Pipes A and B can fill an empty tank in ${a} hours and ${b} hours, and pipe C can empty a full tank in ${c} hours. A tank is ${p}/${qd} full. If all three pipes are opened, in how many hours will it be completely filled?`, time, [W / net, W / net * p / qd, Tv2 + 2, Tv2 * 2], `${units}
Net = ${eA} + ${eB} \u2212 ${eC} = ${net} per hour.
Remaining = ${qd - p}/${qd} of ${W} = ${f(fval(left))} units.
Time = ${f(fval(left))}/${net} = ${f(Tv2)} hours.`, { post: " hours" });
    return ws(q2, W * (qd - p) / qd / net, units, `Net rate = ${eA} + ${eB} \u2212 ${eC} = ${net} per hour.`, `Still to fill: ${qd - p}/${qd} of ${W} = ${f(W * (qd - p) / qd)} units.`, `Time = ${f(W * (qd - p) / qd)} \xF7 ${net} = ${f(W * (qd - p) / qd / net)} hours.`);
  }
  if (form === 1) {
    const drain = eC - eA - eB;
    const time = F(W, drain);
    need(terminating(time, 2), "time not a clean decimal");
    ensure(feq(fdiv(F(1), fsub(F(1, c), fadd(F(1, a), F(1, b)))), time), "emptying mismatch");
    const Tv2 = fval(time);
    const q2 = nq(rng, TW, `Pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, and pipe C can empty it in ${c} hours. If the tank is full and all three pipes are opened together, in how many hours will it be emptied?`, time, [a * b * c / (a * b + b * c + c * a), c - Math.min(a, b), Tv2 + 2, Tv2 * 2], `${units}
Net emptying = ${eC} \u2212 ${eA} \u2212 ${eB} = ${drain} per hour.
Time = ${W}/${drain} = ${f(Tv2)} hours.`, { post: " hours" });
    return ws(q2, W / (W / c - W / a - W / b), units, `C empties ${eC} per hour; A and B add back ${eA} + ${eB} = ${eA + eB}.`, `Net emptying = ${eC} \u2212 ${eA + eB} = ${eC - eA - eB} per hour.`, `Time = ${W} \xF7 ${eC - eA - eB} = ${f(W / (eC - eA - eB))} hours.`);
  }
  const tMax = Math.floor((W - 1) / (eA + eB));
  need(tMax >= 1, "no time before C opens");
  const t = rng.int(1, tMax);
  const rem = W - t * (eA + eB);
  const total2 = fadd(F(t), F(rem, net));
  need(terminating(total2, 2), "total not a clean decimal");
  const Tv = fval(total2);
  const q = nq(rng, TW, `Pipes A and B can fill a tank in ${a} hours and ${b} hours, and pipe C can empty it in ${c} hours. A and B are opened together and after ${t} ${plural(t, "hour")} C is also opened. In how many hours from the start will the tank be full?`, total2, [W / net, Tv + t, t + rem / (eA + eB), Tv - 1 > 0 ? Tv - 1 : Tv + 2], `${units}
A and B in ${t} ${plural(t, "hour")}: ${t} \xD7 ${eA + eB} = ${t * (eA + eB)} units; ${rem} remain.
All three: net = ${eA} + ${eB} \u2212 ${eC} = ${net} per hour \u21D2 ${rem}/${net} = ${f(rem / net)} hours.
Total = ${t} + ${f(rem / net)} = ${f(Tv)} hours.`, { post: " hours" });
  return ws(q, t + rem / net, units, `Before C opens: ${t} \xD7 (${eA} + ${eB}) = ${t * (eA + eB)} units filled, ${rem} left.`, `With C open: net = ${eA} + ${eB} \u2212 ${eC} = ${net} per hour, so ${rem} \xF7 ${net} = ${f(rem / net)} hours.`, `Total = ${t} + ${f(rem / net)} = ${f(t + rem / net)} hours.`);
}
var TIMES_WORD = { 2: "twice", 3: "three times", 4: "four times", 5: "five times" };
function pcRatio(rng) {
  const form = rng.int(0, 2);
  const u = unitOf(rng);
  if (form === 0) {
    const k = rng.pick([2, 3, 4, 5]);
    const T3 = rng.int(3, 20);
    const aT2 = F(T3 * (k + 1), k);
    need(terminating(aT2, 2), "time not a clean decimal");
    const bT2 = T3 * (k + 1);
    ensure(feq(fadd(F(1, bT2), F(k, bT2)), F(1, T3)) && feq(aT2, F(bT2, k)), "ratio-of-rates mismatch");
    const askA = rng.chance(0.5);
    const ans2 = askA ? fval(aT2) : bT2;
    const q2 = nq(rng, TW, `Pipe A is ${TIMES_WORD[k]} as fast as pipe B. Together they can fill a tank in ${T3} ${u}. In how many ${u} can pipe ${askA ? "A" : "B"} alone fill the tank?`, ans2, [askA ? bT2 : fval(aT2), T3 * k, T3 + k, askA ? T3 * 2 : T3 * (k + 1) / 2], `A : B = ${k} : 1, so together they are ${k + 1} parts of B's rate.
B alone takes ${k + 1} \xD7 ${T3} = ${bT2} ${u}; A takes ${bT2}/${k} = ${f(fval(aT2))} ${u}.`, { post: ` ${u}` });
    return ws(q2, askA ? T3 * (k + 1) / k : T3 * (k + 1), `Rates A : B = ${k} : 1, so together = ${k + 1} times B's rate.`, `B alone takes ${k + 1} \xD7 ${T3} = ${T3 * (k + 1)} ${u}.`, askA ? `A is ${k} times as fast, so it takes ${T3 * (k + 1)} \xF7 ${k} = ${f(T3 * (k + 1) / k)} ${u}.` : `So pipe B alone needs ${T3 * (k + 1)} ${u}.`);
  }
  if (form === 1) {
    const k = rng.pick([2, 3, 4, 5]);
    const aT2 = rng.int(2, 12) * (rng.chance(0.5) ? 1 : k + 1);
    const x = (k - 1) * aT2;
    const together = F(k * aT2, k + 1);
    need(terminating(together, 2), "time not a clean decimal");
    ensure(feq(fdiv(F(1), fadd(F(1, aT2), F(1, k * aT2))), together), "ratio-difference mismatch");
    const q2 = nq(rng, TW, `Pipe A is ${TIMES_WORD[k]} as fast as pipe B, and pipe B alone takes ${x} ${u} more than pipe A alone to fill a tank. In how many ${u} will the tank be full if both are opened together?`, together, [aT2, k * aT2, x, (aT2 + k * aT2) / 2], `B takes ${k} times as long as A: ${k}t \u2212 t = ${x} \u21D2 t = ${aT2} ${u}, so A = ${aT2} and B = ${k * aT2} ${u}.
Together = ${aT2} \xD7 ${k * aT2}/(${aT2} + ${k * aT2}) = ${f(fval(together))} ${u}.`, { post: ` ${u}` });
    return ws(q2, aT2 * k * aT2 / (aT2 + k * aT2), `B takes ${k} times as long as A; the gap of ${k} \u2212 1 = ${k - 1} ${plural(k - 1, "part")} is ${x}, so 1 part (A's time) = ${x} \xF7 ${k - 1} = ${aT2} ${u}.`, `B = ${k} \xD7 ${aT2} = ${k * aT2} ${u}. Take the tank as ${k * aT2} units: A fills ${k}, B fills 1 per ${u.slice(0, -1)}.`, `Together ${k + 1} per ${u.slice(0, -1)}: ${k * aT2} \xF7 ${k + 1} = ${f(k * aT2 / (k + 1))} ${u}.`);
  }
  const m = rng.pick([2, 3]);
  const n = rng.pick([2, 3]);
  const S = m * n + n + 1;
  const T2 = rng.int(1, 8);
  const cT = T2 * S;
  const bT = F(cT, n);
  const aT = F(cT, m * n);
  need(terminating(bT, 2) && terminating(aT, 2), "times not clean");
  ensure(feq(fadd(fadd(fdiv(F(1), aT), fdiv(F(1), bT)), F(1, cT)), F(1, T2)), "chain mismatch");
  const askC = rng.chance(0.5);
  const ans = askC ? cT : fval(aT);
  const nm = (r) => r === 2 ? "twice" : "three times";
  const q = nq(rng, TW, `Three pipes A, B and C together fill a tank in ${T2} ${u}. Pipe A is ${nm(m)} as fast as pipe B, and pipe B is ${nm(n)} as fast as pipe C. In how many ${u} can pipe ${askC ? "C" : "A"} alone fill the tank?`, ans, [askC ? fval(aT) : cT, T2 * 3, T2 * S / 2, T2 + S], `Rates A : B : C = ${m * n} : ${n} : 1, total ${S} parts of C's rate.
C alone = ${S} \xD7 ${T2} = ${cT} ${u}; A alone = ${cT}/${m * n} = ${f(fval(aT))} ${u}.`, { post: ` ${u}` });
  return ws(q, askC ? T2 * S : T2 * S / (m * n), `Rates A : B : C = ${m * n} : ${n} : 1 (A = ${m}B, B = ${n}C), total = ${m * n} + ${n} + 1 = ${S} parts.`, `All three together = ${S} times C's rate, so C alone takes ${S} \xD7 ${T2} = ${S * T2} ${u}.`, askC ? `Pipe C alone: ${S * T2} ${u}.` : `A is ${m * n} times as fast as C: ${S * T2} \xF7 ${m * n} = ${f(S * T2 / (m * n))} ${u}.`);
}
function pcLitres(rng) {
  const form = rng.int(0, 3);
  if (form === 3) {
    const r = rng.pick([10, 12, 15, 20, 25, 30, 40, 50]);
    const h = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const X2 = 60 * r * h;
    ensure(near(X2 / r / 60, h), "hours mismatch");
    const q2 = nq(rng, TW, `A pump fills ${r} litres of water per minute. In how many hours will it fill a tank of ${f(X2)} litres?`, h, [X2 / r, X2 / (r * 100), h * 2, X2 / r / 6], `Rate = ${r} \xD7 60 = ${r * 60} litres per hour.
Time = ${f(X2)}/${r * 60} = ${h} hours.`, { post: " hours" });
    return ws(q2, X2 / (r * 60), `Convert the rate to hours: ${r} L/min \xD7 60 = ${r * 60} L/hour.`, `Time = ${f(X2)} \xF7 ${r * 60} = ${f(X2 / (r * 60))} hours.`);
  }
  const r1 = rng.int(2, 12) * 5;
  const r2 = rng.int(2, 12) * 5;
  const r3 = rng.int(1, Math.floor((r1 + r2) / 5) - 1) * 5;
  need(r3 >= 5 && r3 < r1 + r2, "drain unsuitable");
  const net = r1 + r2 - r3;
  const T2 = rng.int(4, 40);
  const X = net * T2;
  need(X <= 6e3, "tank too large");
  const head = `Pipe A fills ${r1} litres per minute and pipe B fills ${r2} litres per minute, while pipe C drains ${r3} litres per minute.`;
  const netLine = `Net filling = ${r1} + ${r2} \u2212 ${r3} = ${net} litres per minute.`;
  if (form === 0) {
    ensure(near(X / net, T2), "litres time mismatch");
    const q2 = nq(rng, TW, `${head} If all three are open, how many minutes will they take to fill an empty tank of ${f(X)} litres?`, T2, [X / (r1 + r2), X / (r1 + r2 + r3), X / (r1 - r3 > 0 ? r1 - r3 : r1), T2 + 3], `${netLine}
Time = ${f(X)}/${net} = ${T2} minutes.`, { post: " minutes" });
    return ws(q2, X / net, netLine, `Time = capacity \xF7 net rate = ${f(X)} \xF7 ${net} = ${f(X / net)} minutes.`);
  }
  if (form === 1) {
    ensure(near(net * T2, X), "litres capacity mismatch");
    const q2 = nq(rng, TW, `${head} With all three open, an empty tank is filled in ${T2} minutes. What is the capacity of the tank (in litres)?`, X, [(r1 + r2) * T2, (r1 + r2 + r3) * T2, net * T2 + net, net * (T2 - 1)], `${netLine}
Capacity = ${net} \xD7 ${T2} = ${f(X)} litres.`, { post: " litres" });
    return ws(q2, net * T2, netLine, `Capacity = net rate \xD7 time = ${net} \xD7 ${T2} = ${f(net * T2)} litres.`);
  }
  const perMin = X / T2;
  const r3Calc = r1 + r2 - perMin;
  ensure(near(r3Calc, r3), "litres drain mismatch");
  const q = nq(rng, TW, `Pipe A fills ${r1} litres per minute and pipe B fills ${r2} litres per minute. Because of a drain at the bottom, they fill a ${f(X)}-litre tank in ${T2} minutes. How many litres per minute does the drain remove?`, r3, [perMin, r1 + r2 + perMin, X / T2 - r1, r3 + 5], `Net rate = ${f(X)}/${T2} = ${perMin} litres per minute.
Drain = ${r1} + ${r2} \u2212 ${perMin} = ${r3} litres per minute.`, { post: " litres" });
  return ws(q, r1 + r2 - X / T2, `Net filling rate = ${f(X)} \xF7 ${T2} = ${f(X / T2)} litres per minute.`, `Both pipes would give ${r1} + ${r2} = ${r1 + r2}, so the drain takes ${r1 + r2} \u2212 ${f(X / T2)} = ${f(r1 + r2 - X / T2)} litres per minute.`);
}
function pcPart(rng) {
  const a = rng.int(2, 24);
  const b = rng.int(2, 24);
  need(a !== b, "same time");
  const x = rng.int(1, 8);
  const u = unitOf(rng);
  const form = rng.int(0, 3);
  let ans;
  let stem;
  let why;
  let lines;
  const wrong = [];
  const both = fadd(F(1, a), F(1, b));
  if (form === 0 || form === 1) {
    const filled = fmul(F(x), both);
    need(fval(filled) < 1, "overfilled");
    ans = form === 0 ? filled : fsub(F(1), filled);
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Both are opened together. ${form === 0 ? `What part of the tank is filled in ${x} ${u}?` : `What part of the tank is still empty after ${x} ${u}?`}`;
    const L = lcm(a, b);
    why = `In 1 ${u.slice(0, -1)}: 1/${a} + 1/${b} = ${fracStr(both)} of the tank.
In ${x} ${u}: ${x} \xD7 ${fracStr(both)} = ${fracStr(filled)}.${form === 1 ? `
Still empty = 1 \u2212 ${fracStr(filled)} = ${fracStr(ans)}.` : ""}`;
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B fills ${L / b} per ${u.slice(0, -1)}.`, `In ${x} ${u}: ${x} \xD7 (${L / a} + ${L / b}) = ${x * (L / a + L / b)} units out of ${L}.`, form === 0 ? `Part filled = ${x * (L / a + L / b)}/${L} = ${fracStr(filled)}.` : `Still empty = (${L} \u2212 ${x * (L / a + L / b)})/${L} = ${fracStr(ans)}.`];
    wrong.push(form === 0 ? fsub(F(1), filled) : filled, fmul(F(x), F(1, a)), fmul(F(x), F(1, b)), F(x, a + b), fmul(F(x), F(2, a + b)), fadd(filled, F(1, a)));
  } else if (form === 2) {
    need(a < b, "drain must be slower");
    ans = fmul(F(x), fsub(F(1, a), F(1, b)));
    need(fval(ans) > 0 && fval(ans) < 1, "range");
    const L = lcm(a, b);
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B can empty it in ${b} ${u}. Both are opened together on an empty tank. What part of the tank is filled in ${x} ${u}?`;
    why = `Net in 1 ${u.slice(0, -1)} = 1/${a} \u2212 1/${b} = ${fracStr(fsub(F(1, a), F(1, b)))}.
In ${x} ${u}: ${x} \xD7 ${fracStr(fsub(F(1, a), F(1, b)))} = ${fracStr(ans)}.`;
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B empties ${L / b} per ${u.slice(0, -1)}.`, `Net in ${x} ${u}: ${x} \xD7 (${L / a} \u2212 ${L / b}) = ${x * (L / a - L / b)} units out of ${L}.`, `Part filled = ${x * (L / a - L / b)}/${L} = ${fracStr(ans)}.`];
    wrong.push(fmul(F(x), both), fmul(F(x), F(1, a)), F(x, b - a), fsub(F(1), ans), fmul(F(x), F(1, b)), fadd(ans, F(1, b)));
  } else {
    const y = rng.int(1, 8);
    ans = fadd(F(x, a), F(y, b));
    need(fval(ans) < 1, "overfilled");
    const L = lcm(a, b);
    stem = `Pipe A can fill a tank in ${a} ${u} and pipe B in ${b} ${u}. Pipe A alone is opened for ${x} ${u}, and then pipe B alone for ${y} ${u}. What part of the tank is filled?`;
    why = `A fills ${x}/${a} and B fills ${y}/${b} of the tank.
Total = ${x}/${a} + ${y}/${b} = ${fracStr(ans)}.`;
    lines = [`Take the tank as LCM(${a}, ${b}) = ${L} units: A fills ${L / a}, B fills ${L / b} per ${u.slice(0, -1)}.`, `Units filled = ${x} \xD7 ${L / a} + ${y} \xD7 ${L / b} = ${x * (L / a) + y * (L / b)} out of ${L}.`, `Part filled = ${x * (L / a) + y * (L / b)}/${L} = ${fracStr(ans)}.`];
    wrong.push(fmul(fadd(F(x), F(y)), both), fsub(F(1), ans), fmul(F(x + y), F(1, a + b)), F(x + y, a + b), fmul(F(x), F(1, b)), fadd(ans, F(1, a)));
  }
  const correct = fracStr(ans);
  need(ans.n >= 1 && ans.d > 1, "degenerate fraction");
  const sq = strQ(rng, { topic: TW, stem, correct, wrong: wrong.map(fracStr), why });
  return ws(sq, correct, ...lines);
}
var RACE_LEN = [100, 200, 400, 500, 1e3];
function rcBeats(rng) {
  const R = rng.pick(RACE_LEN);
  const tA = rng.pick(R === 100 ? [10, 20, 25] : R === 200 ? [20, 25, 40] : R === 400 ? [40, 50, 80] : R === 500 ? [50, 100] : [100, 125, 200, 250]);
  const va = R / tA;
  need(va >= 4 && Number.isInteger(va), "speed unsuitable");
  const vb = rng.int(Math.max(2, Math.ceil(va * 0.5)), va - 1);
  const x = R - vb * tA;
  need(x >= 5 && x <= R * 0.6, "lead unsuitable");
  const [A, B] = pickNames(rng, 2);
  const head = `In a ${R} m race, ${A} beats ${B} by ${x} m. ${A} finishes the race in ${tA} seconds.`;
  const form = rng.int(0, 3);
  const bLine = `${B} runs ${R} \u2212 ${x} = ${R - x} m while ${A} runs ${R} m in ${tA} s, so ${B}'s speed = ${R - x}/${tA} = ${f(vb)} m/s.`;
  if (form === 1) {
    const q2 = nq(rng, SD, `${head} What is ${B}'s speed in m/s?`, vb, [R / tA, x / tA, (R + x) / tA, vb + 1], `${bLine}`, { post: " m/s" });
    return ws(q2, (R - x) / tA, `When ${A} finishes, ${B} is ${x} m short, so ${B} has run ${R} \u2212 ${x} = ${R - x} m in ${tA} s.`, `${B}'s speed = ${R - x} \xF7 ${tA} = ${f((R - x) / tA)} m/s.`);
  }
  if (form === 2) {
    const kmh = toKmh(vb);
    need(Math.abs(kmh * 100 - Math.round(kmh * 100)) < 1e-6, "km/h not clean");
    ensure(near((R - x) / tA * 3.6, kmh), "km/h mismatch");
    const q2 = nq(rng, SD, `${head} What is ${B}'s speed in km/h?`, kmh, [vb, R / tA * 3.6, (R + x) / tA * 3.6, x / tA * 3.6], `${bLine}
In km/h = ${f(vb)} \xD7 18/5 = ${f(kmh)} km/h.`, { post: " km/h" });
    return ws(q2, (R - x) / tA * 3.6, `When ${A} finishes, ${B} has run ${R - x} m in ${tA} s: ${f((R - x) / tA)} m/s.`, `m/s to km/h: \xD7 18/5 = ${f((R - x) / tA)} \xD7 18/5 = ${f(toKmh((R - x) / tA))} km/h.`);
  }
  const tB = F(R, vb);
  need(terminating(tB, 2), "time not a clean decimal");
  ensure(feq(tB, fdiv(fmul(F(tA), F(R)), F(R - x))), "beats time mismatch");
  if (form === 0) {
    const q2 = nq(rng, SD, `${head} How many seconds does ${B} take to run the whole race?`, tB, [tA + x / vb, tA * (R + x) / R, R / (R - x), tA + x], `${bLine}
${B}'s time for ${R} m = ${R}/${f(vb)} = ${f(fval(tB))} s.`, { post: " seconds" });
    return ws(q2, R / ((R - x) / tA), bLine, `${B}'s time = ${R} \xF7 ${f((R - x) / tA)} = ${f(R / ((R - x) / tA))} s.`);
  }
  const gap = fsub(tB, F(tA));
  need(terminating(gap, 2), "gap not a clean decimal");
  const q = nq(rng, SD, `${head} By how many seconds does ${A} beat ${B}?`, gap, [x / vb + 1, x, x / va, tA * x / R], `${bLine}
${B}'s time = ${R}/${f(vb)} = ${f(fval(tB))} s.
Margin = ${f(fval(tB))} \u2212 ${tA} = ${f(fval(gap))} s.`, { post: " seconds" });
  return ws(q, R / ((R - x) / tA) - tA, bLine, `${B} still needs ${x} m: ${x} \xF7 ${f((R - x) / tA)} = ${f(x / ((R - x) / tA))} s.`, `So ${A} wins by ${f(x / ((R - x) / tA))} seconds.`);
}
function rcFromTimes(rng) {
  const R = rng.pick([400, 800, 1e3, 1500]);
  const tA = rng.int(10, 60) * 5;
  const tB = tA + rng.int(1, 12) * 5;
  const [A, B] = pickNames(rng, 2);
  const form = rng.int(0, 2);
  if (form === 0) {
    need(R * (tB - tA) % tB === 0, "beat not whole");
    const beat = R * (tB - tA) / tB;
    ensure(near(R - R * tA / tB, beat), "beat mismatch");
    need(beat >= 5 && beat <= R / 2, "beat unsuitable");
    const q2 = nq(rng, SD, `${A} can run ${R} m in ${minSec(tA)} and ${B} can run it in ${minSec(tB)}. By how many metres does ${A} beat ${B} in a ${R} m race?`, beat, [R * (tB - tA) / tA, (tB - tA) * 5, R - beat, beat + 20], `When ${A} finishes (after ${tA} s) ${B} has run ${R} \xD7 ${tA}/${tB} = ${f(R * tA / tB)} m.
${A} wins by ${R} \u2212 ${f(R * tA / tB)} = ${beat} m.`, { post: " m" });
    return ws(q2, (tB - tA) / tB * R, `${B} takes ${tB - tA} s longer, and that gap is a fraction ${tB - tA}/${tB} of ${B}'s whole run.`, `Beat = ${R} \xD7 ${tB - tA}/${tB} = ${f((tB - tA) / tB * R)} m.`);
  }
  if (form === 1) {
    const ans = ratioStr(tB, tA);
    const rq = strQ(rng, {
      topic: SD,
      stem: `${A} can run ${R} m in ${minSec(tA)} and ${B} can run it in ${minSec(tB)}. What is the ratio of the speed of ${A} to the speed of ${B}?`,
      correct: ans,
      wrong: [ratioStr(tA, tB), ratioStr(tB - tA, tA), ratioStr(tA + tB, tB), ratioStr(tB, tB - tA), ratioStr(tA, tB - tA), ratioStr(tB + 1, tA)],
      why: `Same distance, so speeds are inversely proportional to times: speed A : speed B = ${tB} : ${tA} = ${ans}.`
    });
    return ws(rq, ratioStr(tB, tA), `Same distance, so speed is inversely proportional to time.`, `Speed A : speed B = time B : time A = ${tB} : ${tA}.`, `Divide by the common factor: ${ans}.`);
  }
  const x = R - R * tA / tB;
  need(Number.isInteger(x) && x >= 5 && x <= R / 2, "beat unsuitable");
  const q = nq(rng, SD, `In a ${R} m race ${A} beats ${B} by ${x} m. If ${B} takes ${minSec(tB)} to run the race, how many seconds does ${A} take?`, tA, [tB - x, tB * (R + x) / R, tB - x * tB / R - 5, tB * x / R], `${B} covers ${R} m in ${tB} s; ${A} covers ${R} m in the time ${B} covers ${R - x} m.
${A}'s time = ${tB} \xD7 ${R - x}/${R} = ${tA} s.`, { post: " seconds" });
  return ws(q, tB * (R - x) / R, `${A} runs ${R} m in the time ${B} runs ${R} \u2212 ${x} = ${R - x} m.`, `${A}'s time = ${tB} \xD7 ${R - x}/${R} = ${f(tB * (R - x) / R)} s.`);
}
var RATIOS = [[5, 4], [6, 5], [4, 3], [3, 2], [7, 6], [9, 8], [10, 9], [8, 7], [5, 3], [7, 5], [9, 7], [3, 1], [5, 2], [8, 5]];
function rcRatioBeat(rng) {
  const R = rng.pick([100, 200, 300, 400, 500, 600, 800, 1e3, 1200]);
  const [A, B] = pickNames(rng, 2);
  const form = rng.int(0, 2);
  if (form === 2) {
    const pct = rng.pick([10, 20, 25, 50, 100, 5, 40, 60, 75]);
    need(R * pct % (100 + pct) === 0, "beat not whole");
    const beat2 = R * pct / (100 + pct);
    ensure(near(R - R * 100 / (100 + pct), beat2), "percent beat mismatch");
    need(beat2 >= 5, "beat tiny");
    const q = nq(rng, SD, `${A} runs ${pct}% faster than ${B}. In a ${R} m race, by how many metres does ${A} beat ${B}?`, beat2, [R * pct / 100, R - R * pct / 100, R * pct / (100 - (pct > 90 ? 50 : pct)), beat2 + 10], `Speeds ${A} : ${B} = ${100 + pct} : 100.
When ${A} runs ${R} m, ${B} runs ${R} \xD7 100/${100 + pct} = ${f(R * 100 / (100 + pct))} m.
Beat = ${R} \u2212 ${f(R * 100 / (100 + pct))} = ${beat2} m.`, { post: " m" });
    return ws(q, R * pct / (100 + pct), `Speeds A : B = ${100 + pct} : 100 (A is ${pct}% faster).`, `A's lead is ${pct} parts out of A's ${100 + pct}, so beat = ${R} \xD7 ${pct}/${100 + pct}.`, `= ${f(R * pct / (100 + pct))} m.`);
  }
  const [p, q0] = rng.pick(RATIOS);
  need(R * (p - q0) % p === 0, "beat not whole");
  const beat = R * (p - q0) / p;
  ensure(near(R - R * q0 / p, beat), "ratio beat mismatch");
  need(beat >= 5, "beat tiny");
  if (form === 0) {
    const q = nq(rng, SD, `The speeds of ${A} and ${B} are in the ratio ${p} : ${q0}. In a ${R} m race, by how many metres does ${A} beat ${B}?`, beat, [R * (p - q0) / q0, R - beat, R * q0 / p, R * (p - q0) / (p + q0)], `When ${A} runs ${R} m, ${B} runs ${R} \xD7 ${q0}/${p} = ${f(R * q0 / p)} m.
Beat = ${R} \u2212 ${f(R * q0 / p)} = ${beat} m.`, { post: " m" });
    return ws(q, R * (p - q0) / p, `In the same time distances are in the ratio of speeds: ${A} ${p} parts, ${B} ${q0} parts.`, `${A}'s lead = ${p} \u2212 ${q0} = ${p - q0} parts out of ${p}.`, `Beat = ${R} \xD7 ${p - q0}/${p} = ${f(R * (p - q0) / p)} m.`);
  }
  const ans = ratioStr(R, R - beat);
  const rq = strQ(rng, {
    topic: SD,
    stem: `In a ${R} m race ${A} beats ${B} by ${beat} m. What is the ratio of the speeds of ${A} and ${B}?`,
    correct: ans,
    wrong: [ratioStr(R - beat, R), ratioStr(R, beat), ratioStr(beat, R), ratioStr(R + beat, R), ratioStr(R, R + beat), ratioStr(R - beat, beat)],
    why: `When ${A} has run ${R} m, ${B} has run ${R} \u2212 ${beat} = ${R - beat} m in the same time.
Speeds are in the ratio of distances: ${R} : ${R - beat} = ${ans}.`
  });
  return ws(rq, ratioStr(R, R - beat), `Same time, so speeds are in the ratio of the distances run: A ran ${R} m, B ran ${R} \u2212 ${beat} = ${R - beat} m.`, `Speed A : speed B = ${R} : ${R - beat} = ${ans}.`);
}
function rcStart(rng) {
  const [A, B] = pickNames(rng, 2);
  const form = rng.int(0, 2);
  if (form === 0) {
    const [p, q0] = rng.pick(RATIOS);
    const R = rng.pick([100, 200, 300, 400, 500, 600, 800, 1e3, 1200]);
    need(R * (p - q0) % p === 0, "start not whole");
    const S = R * (p - q0) / p;
    need(S >= 5, "start tiny");
    ensure(near(S * p / (p - q0), R), "race length mismatch");
    const q2 = nq(rng, SD, `The speeds of ${A} and ${B} are in the ratio ${p} : ${q0}. ${A} gives ${B} a start of ${S} m and the race ends in a dead heat. What is the length of the race (in metres)?`, R, [S * q0 / (p - q0), S * p, S * (p + q0) / (p - q0), R - S], `In a dead heat ${A} runs R m while ${B} runs R \u2212 ${S} m, in the speed ratio ${p} : ${q0}.
(R \u2212 ${S})/R = ${q0}/${p} \u21D2 R(${p} \u2212 ${q0})/${p} = ${S}.
R = ${S} \xD7 ${p}/${p - q0} = ${R} m.`, { post: " m" });
    return ws(q2, S * p / (p - q0), `Dead heat: the start equals A's lead, which is ${p} \u2212 ${q0} = ${p - q0} parts out of ${p} parts of the race.`, `${p - q0} parts = ${S} m, so 1 part = ${f(S / (p - q0))} m.`, `Race = ${p} parts = ${p} \xD7 ${f(S / (p - q0))} = ${f(p * (S / (p - q0)))} m.`);
  }
  if (form === 1) {
    const R = rng.pick([100, 200, 400, 800]);
    const va = rng.pick([5, 8, 10, 20, 25]);
    const vb = rng.int(2, va - 1);
    const diff = fsub(F(R, vb), F(R, va));
    need(terminating(diff, 2) && fval(diff) >= 2, "gap unsuitable");
    const q2 = nq(rng, SD, `In a ${R} m race ${A} runs at ${va} m/s and ${B} at ${vb} m/s. How many seconds of a start should ${A} give ${B} so that they finish together?`, diff, [R / (va - vb), R / va, R / vb, R * (va - vb) / (va + vb)], `${A}'s time = ${R}/${va} = ${f(R / va)} s; ${B}'s time = ${R}/${vb} = ${f(R / vb)} s.
Start = ${f(R / vb)} \u2212 ${f(R / va)} = ${f(fval(diff))} s.`, { post: " seconds" });
    return ws(q2, R / vb - R / va, `Times for the race: ${A} ${R} \xF7 ${va} = ${f(R / va)} s, ${B} ${R} \xF7 ${vb} = ${f(R / vb)} s.`, `For a dead heat ${B} must start earlier by the difference: ${f(R / vb)} \u2212 ${f(R / va)} = ${f(R / vb - R / va)} s.`);
  }
  const R1 = rng.pick([100, 200, 400, 500]);
  const R2 = rng.pick([200, 300, 400, 500, 800, 1e3]);
  need(R1 !== R2, "same length");
  const x = rng.int(1, 9) * 2 * (R1 >= 200 ? 2 : 1);
  need(x < R1 / 2 && x * R2 % R1 === 0, "start not whole");
  const ans = x * R2 / R1;
  ensure(near(R2 * (x / R1), ans), "scaled start mismatch");
  const q = nq(rng, SD, `${A} can give ${B} a start of ${x} m in a ${R1} m race. What start can ${A} give ${B} in a ${R2} m race, over the same speeds?`, ans, [x, x * R1 / R2, x + (R2 - R1) / 10, R2 - ans], `The start is the same fraction of the race each time: ${x}/${R1}.
In ${R2} m: ${R2} \xD7 ${x}/${R1} = ${f(ans)} m.`, { post: " m" });
  return ws(q, R2 * x / R1, `Speeds are fixed, so the start grows in proportion to the race length: ${x} out of ${R1}.`, `Start = ${R2} \xD7 ${x}/${R1} = ${f(R2 * x / R1)} m.`);
}
function rcThree(rng) {
  const R = rng.pick([100, 200, 500, 1e3]);
  const [A, B, C] = pickNames(rng, 3);
  const step = R === 100 ? 5 : R === 200 ? 10 : 25;
  const x = rng.int(1, 6) * step;
  const y = rng.int(1, 6) * step;
  need(x < R / 2 && y < R / 2, "leads too big");
  need((R - x) * (R - y) % R === 0, "result not whole");
  const cRuns = (R - x) * (R - y) / R;
  const z = R - cRuns;
  ensure(near(R - R * (R - x) * (R - y) / (R * R), z), "three-way mismatch");
  const form = rng.int(0, 2);
  if (form === 1) {
    const q2 = nq(rng, SD, `In a ${R} m race ${A} beats ${B} by ${x} m and ${A} beats ${C} by ${z} m. By how many metres does ${B} beat ${C} in the same race?`, y, [z - x, x + z - y, z * x / R, y + step], `When ${A} runs ${R} m: ${B} runs ${R - x} m and ${C} runs ${R - z} m.
So when ${B} runs ${R} m, ${C} runs ${R} \xD7 ${R - z}/${R - x} = ${f(R * (R - z) / (R - x))} m.
${B} beats ${C} by ${R} \u2212 ${f(R * (R - z) / (R - x))} = ${y} m.`, { post: " m" });
    const bC = R - R * (R - z) / (R - x);
    return ws(q2, bC, `In the time ${A} runs ${R}: ${B} runs ${R - x}, ${C} runs ${R - z}. So ${C}'s speed is ${R - z}/${R - x} of ${B}'s.`, `In a ${R} m race ${C} runs ${R} \xD7 ${R - z}/${R - x} = ${f(R * (R - z) / (R - x))} m when ${B} finishes.`, `${B} beats ${C} by ${R} \u2212 ${f(R * (R - z) / (R - x))} = ${f(bC)} m.`);
  }
  const stem = form === 0 ? `In a ${R} m race ${A} beats ${B} by ${x} m and ${B} beats ${C} by ${y} m. By how many metres does ${A} beat ${C} in a ${R} m race?` : `In a ${R} m race ${A} can give ${B} a start of ${x} m and ${B} can give ${C} a start of ${y} m. What start can ${A} give ${C} in a ${R} m race?`;
  const q = nq(rng, SD, stem, z, [x + y, x * y / R, R - x - y, z + step], `${A} runs ${R} m while ${B} runs ${R - x} m. ${B} runs ${R} m while ${C} runs ${R - y} m.
When ${A} runs ${R} m, ${C} runs ${R - x} \xD7 ${R - y}/${R} = ${f(cRuns)} m.
${A} beats ${C} by ${R} \u2212 ${f(cRuns)} = ${z} m.`, { post: " m" });
  return ws(q, R - (R - x) * (R - y) / R, `When ${A} has run ${R}: ${B} has run ${R - x}. When ${B} has run ${R}: ${C} has run ${R - y}.`, `So when ${B} has run ${R - x}, ${C} has run ${R - x} \xD7 ${R - y}/${R} = ${f((R - x) * (R - y) / R)} m.`, `${A}'s lead over ${C} = ${R} \u2212 ${f((R - x) * (R - y) / R)} = ${f(R - (R - x) * (R - y) / R)} m.`);
}
function rcCircMeet(rng) {
  const v1 = rng.pick([18, 27, 36, 45, 54, 63, 72]);
  const v2 = rng.pick([9, 18, 27, 36, 45, 54]);
  need(v1 !== v2, "same speed");
  const [hi, lo] = v1 > v2 ? [v1, v2] : [v2, v1];
  const sameDir = rng.chance(0.5);
  const rel = sameDir ? hi - lo : hi + lo;
  const relMs = toMs(rel);
  const t = rng.int(20, 120);
  const L = relMs * t;
  need(Number.isInteger(L) && L % 10 === 0 && L >= 200 && L <= 2e3, "track unsuitable");
  const form = rng.int(0, 2);
  const dir = sameDir ? "in the same direction" : "in opposite directions";
  const relTxt = sameDir ? `${hi} \u2212 ${lo}` : `${hi} + ${lo}`;
  const relLine = `${sameDir ? "Same direction: subtract" : "Opposite directions: add"} the speeds: ${relTxt} = ${rel} km/h = ${rel} \xD7 5/18 = ${f(relMs)} m/s.`;
  if (form === 0) {
    ensure(near(L * 18 / (5 * rel), t), "circular meet mismatch");
    const q2 = nq(rng, SD, `Two runners start together from the same point of a circular track ${L} m long and run ${dir} at ${hi} km/h and ${lo} km/h. After how many seconds do they meet for the first time?`, t, [L * 18 / (5 * (sameDir ? hi + lo : hi - lo)), L / toMs(hi), t + 10, t * 2], `${relLine}
They meet when the faster has gained ${sameDir ? "one full lap" : "covered a full lap between them"}: ${L} m.
Time = ${L}/${f(relMs)} = ${t} s.`, { post: " seconds" });
    return ws(q2, L / toMs(rel), relLine, `First meeting after ${sameDir ? "a lap is gained" : "together they cover one lap"}: ${L} \xF7 ${f(toMs(rel))} = ${f(L / toMs(rel))} s.`);
  }
  if (form === 1) {
    ensure(near(relMs * t, L), "track length mismatch");
    const q2 = nq(rng, SD, `Two runners start together from the same point of a circular track and run ${dir} at ${hi} km/h and ${lo} km/h. They meet for the first time after ${t} seconds. What is the length of the track (in metres)?`, L, [toMs(hi) * t, toMs(sameDir ? hi + lo : hi - lo) * t, L + 50, L - 50 > 0 ? L - 50 : L + 100], `${relLine}
Track = relative speed \xD7 time = ${f(relMs)} \xD7 ${t} = ${L} m.`, { post: " m" });
    return ws(q2, toMs(rel) * t, relLine, `Track = relative speed \xD7 time to first meeting = ${f(toMs(rel))} \xD7 ${t} = ${f(toMs(rel) * t)} m.`);
  }
  const T2 = rng.int(3, 15);
  const total2 = 60 * T2 * relMs;
  need(60 * T2 * relMs % L !== 0 && total2 / L >= 2, "meeting count unsuitable");
  let count = 0;
  while ((count + 1) * L <= total2) count++;
  ensure(count === Math.floor(total2 / L), "meeting count mismatch");
  const q = nq(rng, SD, `Two runners start together from the same point of a circular track ${L} m long and run ${dir} at ${hi} km/h and ${lo} km/h. How many times do they meet in ${T2} minutes (not counting the start)?`, count, [Math.ceil(total2 / L), count + 1, count - 1 > 0 ? count - 1 : count + 2, Math.floor(60 * T2 * toMs(hi) / L)], `${relLine}
In ${T2} min = ${60 * T2} s they gain/cover ${f(relMs)} \xD7 ${60 * T2} = ${f(total2)} m of relative distance.
Meetings = ${f(total2)}/${L} = ${f(total2 / L)}, so ${count} full meetings.`, { post: count === 1 ? " time" : " times" });
  return ws(q, Math.floor(60 * T2 * toMs(rel) / L), relLine, `Relative distance in ${T2} min (${60 * T2} s) = ${f(toMs(rel))} \xD7 ${60 * T2} = ${f(60 * T2 * toMs(rel))} m.`, `One meeting per ${L} m: ${f(60 * T2 * toMs(rel))} \xF7 ${L} = ${f(60 * T2 * toMs(rel) / L)}, take the whole number.`);
}
function rcCircLap(rng) {
  const a = rng.int(6, 30) * 5;
  const b = a + rng.int(1, 12) * 5;
  const [A, B] = pickNames(rng, 2);
  const form = rng.int(0, 2);
  if (form === 1) {
    const sum2 = F(a * b, a + b);
    need(terminating(sum2, 2), "time not a clean decimal");
    ensure(feq(sum2, fdiv(F(1), fadd(F(1, a), F(1, b)))), "opposite lap mismatch");
    const q2 = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in opposite directions. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. After how many seconds do they meet for the first time?`, sum2, [a * b / (b - a), (a + b) / 2, a + b, lcm(a, b)], `In one second they cover 1/${a} + 1/${b} of a lap together.
They meet after one full lap together: time = ${a} \xD7 ${b}/(${a} + ${b}) = ${f(fval(sum2))} s.`, { post: " seconds" });
    return ws(q2, a * b / (a + b), `Opposite directions: laps add, 1/${a} + 1/${b} laps per second.`, `Time for one lap together = ${a} \xD7 ${b} \xF7 (${a} + ${b}) = ${a * b} \xF7 ${a + b} = ${f(a * b / (a + b))} s.`);
  }
  const gain = F(a * b, b - a);
  need(terminating(gain, 2) && fval(gain) <= 2e3, "time not a clean decimal");
  ensure(feq(gain, fdiv(F(1), fsub(F(1, a), F(1, b)))), "same-direction lap mismatch");
  if (form === 0) {
    const q2 = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. After how many seconds will ${A} overtake ${B} for the first time?`, gain, [a * b / (a + b), b - a, lcm(a, b) / 2, a + b], `In one second ${A} gains 1/${a} \u2212 1/${b} of a lap on ${B}.
Overtaking needs a full lap gained: time = ${a} \xD7 ${b}/(${b} \u2212 ${a}) = ${f(fval(gain))} s.`, { post: " seconds" });
    return ws(q2, a * b / (b - a), `Same direction: the faster gains 1/${a} \u2212 1/${b} of a lap each second.`, `Gain one full lap: time = ${a} \xD7 ${b} \xF7 (${b} \u2212 ${a}) = ${a * b} \xF7 ${b - a} = ${f(a * b / (b - a))} s.`);
  }
  const laps = F(b, b - a);
  need(laps.d === 1 && fval(laps) >= 2, "laps not whole");
  ensure(feq(fdiv(gain, F(a)), laps), "laps mismatch");
  const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction. ${A} completes a lap in ${a} seconds and ${B} in ${b} seconds. How many laps has ${A} completed when ${A} first overtakes ${B}?`, laps, [fval(laps) - 1, fval(laps) + 1, b - a, fval(laps) * 2], `Time to overtake = ${a} \xD7 ${b}/(${b} \u2212 ${a}) = ${f(fval(gain))} s.
Laps by ${A} = ${f(fval(gain))}/${a} = ${f(fval(laps))}.`, { post: " laps" });
  return ws(q, a * b / (b - a) / a, `Overtaking happens when ${A} has gained one lap: time = ${a} \xD7 ${b} \xF7 (${b} \u2212 ${a}) = ${f(a * b / (b - a))} s.`, `${A}'s laps = ${f(a * b / (b - a))} \xF7 ${a} = ${f(a * b / (b - a) / a)}; it is just b \xF7 (b \u2212 a) = ${b} \xF7 ${b - a}.`);
}
function rcCircStart(rng) {
  const form = rng.int(0, 2);
  const pool = [12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50, 60, 72, 80, 90];
  const [A, B, C] = pickNames(rng, 3);
  if (form === 1) {
    const [a2, b2, c] = rng.sample(pool, 3);
    const L2 = lcmAll4([a2, b2, c]);
    need(L2 <= 1800, "lcm too large");
    ensure(L2 % a2 === 0 && L2 % b2 === 0 && L2 % c === 0 && [a2, b2, c].every((x) => x <= L2), "lcm mismatch");
    const q2 = nq(rng, SD, `${A}, ${B} and ${C} start together from the same point of a circular track and run in the same direction, taking ${a2} seconds, ${b2} seconds and ${c} seconds respectively for one lap. After how many seconds will they all be at the starting point together again?`, L2, [a2 + b2 + c, a2 * b2 * c / 100, Math.max(a2, b2, c) * 2, L2 / 2], `They are all at the start together after a time that is a multiple of every lap time: the LCM.
LCM(${a2}, ${b2}, ${c}) = ${L2} seconds.`, { post: " seconds" });
    return ws(q2, lcmAll4([a2, b2, c]), `Back at the start together = LCM of the three lap times.`, `LCM(${a2}, ${b2}, ${c}): factor each, take the highest power of every prime.`, `LCM = ${lcmAll4([a2, b2, c])} seconds.`);
  }
  const [a, b] = rng.sample(pool, 2);
  const L = lcm(a, b);
  need(L <= 1200 && L > Math.max(a, b), "lcm unsuitable");
  ensure(L % a === 0 && L % b === 0, "lcm mismatch");
  if (form === 0) {
    const q2 = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction, taking ${a} seconds and ${b} seconds respectively for one lap. After how many seconds will they meet again at the starting point?`, L, [a + b, a * b / 10, a * b / (a + b) * 2, L * 2], `They are both at the start after a time that is a multiple of ${a} and of ${b}: the LCM.
LCM(${a}, ${b}) = ${L} seconds.`, { post: " seconds" });
    return ws(q2, lcm(a, b), `Both are at the starting point after a time that is a multiple of ${a} and of ${b}: the LCM.`, `LCM(${a}, ${b}) = ${a * b} \xF7 HCF = ${a * b} \xF7 ${a * b / L} = ${L} seconds.`);
  }
  const faster = Math.min(a, b);
  const laps = L / faster;
  const q = nq(rng, SD, `${A} and ${B} start together from the same point of a circular track and run in the same direction, taking ${a} seconds and ${b} seconds respectively for one lap. How many laps will the faster runner have completed when they are first together at the starting point again?`, laps, [L / Math.max(a, b), laps + 1, laps - 1 > 0 ? laps - 1 : laps + 2, a + b], `They are together at the start after LCM(${a}, ${b}) = ${L} seconds.
The faster runner takes ${faster} s per lap: ${L}/${faster} = ${laps} laps.`, { post: laps === 1 ? " lap" : " laps" });
  return ws(q, lcm(a, b) / faster, `Time together at the start = LCM(${a}, ${b}) = ${lcm(a, b)} seconds.`, `The faster runner (${faster} s per lap) completes ${lcm(a, b)} \xF7 ${faster} = ${f(lcm(a, b) / faster)} laps.`);
}
function rcDiffStart(rng) {
  const [A, B] = pickNames(rng, 2);
  const form = rng.int(0, 2);
  if (form === 0) {
    const R = rng.pick([100, 200, 400, 500, 800]);
    const va2 = rng.int(5, 12);
    const vb2 = rng.int(3, va2 - 1);
    const d2 = rng.int(1, 8) * 10;
    need(d2 < R / 2, "head start too large");
    const tB = F(R - d2, vb2);
    const tA = F(R, va2);
    const diff = fsub(tB, tA);
    need(fval(diff) > 0 && terminating(diff, 2) && fval(diff) >= 1, "margin unsuitable");
    const q2 = nq(rng, SD, `In a ${R} m race ${A} runs at ${va2} m/s and ${B} at ${vb2} m/s, but ${B} is given a ${d2} m start. By how many seconds does ${A} win?`, diff, [R / vb2 - R / va2, d2 / va2, d2 / vb2, fval(tB)], `${A} runs ${R} m: ${R}/${va2} = ${f(R / va2)} s.
${B} runs ${R} \u2212 ${d2} = ${R - d2} m: ${R - d2}/${vb2} = ${f((R - d2) / vb2)} s.
${A} wins by ${f((R - d2) / vb2)} \u2212 ${f(R / va2)} = ${f(fval(diff))} s.`, { post: " seconds" });
    return ws(q2, (R - d2) / vb2 - R / va2, `${A} runs the full ${R} m: ${R} \xF7 ${va2} = ${f(R / va2)} s.`, `${B} runs only ${R} \u2212 ${d2} = ${R - d2} m: ${R - d2} \xF7 ${vb2} = ${f((R - d2) / vb2)} s.`, `Margin = ${f((R - d2) / vb2)} \u2212 ${f(R / va2)} = ${f((R - d2) / vb2 - R / va2)} s.`);
  }
  const va = rng.int(5, 15);
  const vb = rng.int(2, va - 1);
  const gap = va - vb;
  const t = rng.int(4, 30);
  const d = gap * t;
  need(d >= 20 && d <= 400, "gap unsuitable");
  if (form === 1) {
    ensure(near(d / (va - vb), t), "catch-up mismatch");
    const q2 = nq(rng, SD, `${B} is running at ${vb} m/s and is ${d} m ahead of ${A}, who is running at ${va} m/s in the same direction. After how many seconds will ${A} catch up with ${B}?`, t, [d / (va + vb), d / va, d / vb, t + 2], `${A} gains ${va} \u2212 ${vb} = ${gap} m every second.
Time = ${d}/${gap} = ${t} s.`, { post: " seconds" });
    return ws(q2, d / (va - vb), `Same direction: relative speed = ${va} \u2212 ${vb} = ${gap} m/s.`, `Time = gap \xF7 relative speed = ${d} \xF7 ${gap} = ${f(d / gap)} s.`);
  }
  const dist = va * t;
  ensure(near(vb * t + d, dist), "catch-up point mismatch");
  const q = nq(rng, SD, `${B} is running at ${vb} m/s and is ${d} m ahead of ${A}, who is running at ${va} m/s in the same direction. How many metres will ${A} have run when ${A} catches up with ${B}?`, dist, [vb * t, d + dist, d * va / (va + vb), dist + gap], `${A} gains ${gap} m per second, so catches up in ${d}/${gap} = ${t} s.
${A} runs ${va} \xD7 ${t} = ${dist} m.`, { post: " m" });
  return ws(q, va * (d / gap), `Relative speed = ${va} \u2212 ${vb} = ${gap} m/s, so the catch-up time is ${d} \xF7 ${gap} = ${f(d / gap)} s.`, `Distance run by ${A} = ${va} \xD7 ${f(d / gap)} = ${f(va * (d / gap))} m.`);
}
function rcStraightMeet(rng) {
  const [A, B] = pickNames(rng, 2);
  const va = rng.int(4, 12);
  const vb = rng.int(3, 11);
  need(va !== vb, "same speed");
  const t = rng.int(10, 60);
  const D = (va + vb) * t;
  need(D <= 1500 && D % 10 === 0, "track unsuitable");
  const form = rng.int(0, 2);
  const head = `${A} and ${B} start together from the opposite ends of a straight road and run towards each other at ${va} m/s and ${vb} m/s respectively.`;
  if (form === 0) {
    ensure(near(D / (va + vb), t), "straight meet mismatch");
    const q2 = nq(rng, SD, `${head} If the road is ${f(D)} m long, after how many seconds do they meet?`, t, [D / Math.abs(va - vb), D / va, D / vb, t + 5], `Closing speed = ${va} + ${vb} = ${va + vb} m/s.
Time = ${f(D)}/${va + vb} = ${t} s.`, { post: " seconds" });
    return ws(q2, D / (va + vb), `They approach each other, so add the speeds: ${va} + ${vb} = ${va + vb} m/s.`, `Time = ${f(D)} \xF7 ${va + vb} = ${f(D / (va + vb))} s.`);
  }
  if (form === 1) {
    const dist = va * t;
    ensure(near(D - vb * t, dist), "straight meeting point mismatch");
    const q2 = nq(rng, SD, `${head} If the road is ${f(D)} m long, how far from ${A}'s starting end do they meet (in metres)?`, dist, [vb * t, D / 2, D * vb / (va + vb) + 10, D - dist + 20], `Closing speed = ${va} + ${vb} = ${va + vb} m/s; time = ${f(D)}/${va + vb} = ${t} s.
Distance from ${A}'s end = ${va} \xD7 ${t} = ${dist} m.`, { post: " m" });
    return ws(q2, D * va / (va + vb), `In the same time the distances are in the ratio of the speeds ${va} : ${vb}.`, `${A}'s share of the road = ${f(D)} \xD7 ${va}/${va + vb} = ${f(D * va / (va + vb))} m.`);
  }
  const q = nq(rng, SD, `${head} They meet after ${t} seconds. What is the length of the road (in metres)?`, D, [Math.abs(va - vb) * t, va * t, vb * t, (va + vb) * (t + 5)], `Closing speed = ${va} + ${vb} = ${va + vb} m/s.
Road = ${va + vb} \xD7 ${t} = ${f(D)} m.`, { post: " m" });
  return ws(q, (va + vb) * t, `Together they cover the whole road: closing speed ${va} + ${vb} = ${va + vb} m/s.`, `Road = ${va + vb} \xD7 ${t} = ${f((va + vb) * t)} m.`);
}
var T = (name, gen) => ({ name, gen });
var GROUP5 = {
  chapters: [
    {
      id: "trains",
      title: "Problems on Trains",
      blurb: "Crossing a pole, platform or bridge, a man on the track, trains meeting and overtaking, km/h and m/s.",
      icon: "\u{1F682}",
      topic: "speed-distance",
      levels: {
        easy: ["tr2-pole", "tr2-conv", "tr2-bridge", "tr2-man", "sd-trainplatform"],
        medium: ["tr2-pole", "tr2-bridge", "tr2-man", "tr2-passintrain", "tr2-stoppage", "tr2-meetdist", "tr2-twobridges", "sd-trainplatform", "sd-trains"],
        hard: ["tr2-bridge", "tr2-man", "tr2-passintrain", "tr2-twobridges", "tr2-equal", "tr2-sqrt", "tr2-twomen", "tr2-meetdist", "tr2-stoppage", "sd-trains"]
      }
    },
    {
      id: "pipes-cisterns",
      title: "Pipes & Cisterns",
      blurb: "Pipes together, a leak, closing a pipe midway, alternate filling, rates in litres and the ratio of rates.",
      icon: "\u{1F6B0}",
      topic: "time-work",
      levels: {
        easy: ["pc2-together", "pc2-litres", "pc2-part", "pc2-ratio", "tw-pipes"],
        medium: ["pc2-together", "pc2-closed", "pc2-leak", "pc2-three", "pc2-ratio", "pc2-litres", "pc2-part", "pc2-alternate", "tw-pipes"],
        hard: ["pc2-alternate", "pc2-closed", "pc2-leak", "pc2-three", "pc2-ratio", "pc2-litres", "tw-pipes"]
      }
    },
    {
      id: "races-games",
      title: "Races & Games",
      blurb: "A beats B by a distance or a time, starts and dead heats, chains of races, runners on a circular track.",
      icon: "\u{1F3C1}",
      topic: "speed-distance",
      levels: {
        easy: ["rc2-beats", "rc2-fromtimes", "rc2-ratiobeat", "rc2-start", "rc2-straightmeet"],
        medium: ["rc2-beats", "rc2-ratiobeat", "rc2-start", "rc2-three", "rc2-diffstart", "rc2-circmeet", "rc2-circstart", "sd-race"],
        hard: ["rc2-three", "rc2-diffstart", "rc2-circmeet", "rc2-circlap", "rc2-circstart", "rc2-start", "rc2-beats", "rc2-fromtimes", "sd-race"]
      }
    }
  ],
  templates: [
    T("tr2-pole", (r) => trPole(r)),
    T("tr2-conv", (r) => trConv(r)),
    T("tr2-bridge", (r) => trBridge(r)),
    T("tr2-man", (r) => trMan(r)),
    T("tr2-passintrain", (r) => trPassInTrain(r)),
    T("tr2-twobridges", (r) => trTwoBridges(r)),
    T("tr2-equal", (r) => trEqual(r)),
    T("tr2-sqrt", (r) => trSqrt(r)),
    T("tr2-stoppage", (r) => trStoppage(r)),
    T("tr2-meetdist", (r) => trMeet(r)),
    T("tr2-twomen", (r) => trTwoMen(r)),
    T("pc2-together", (r) => pcTogether(r)),
    T("pc2-alternate", (r) => pcAlternate(r)),
    T("pc2-closed", (r) => pcClosed(r)),
    T("pc2-leak", (r) => pcLeak(r)),
    T("pc2-three", (r) => pcThree(r)),
    T("pc2-ratio", (r) => pcRatio(r)),
    T("pc2-litres", (r) => pcLitres(r)),
    T("pc2-part", (r) => pcPart(r)),
    T("rc2-beats", (r) => rcBeats(r)),
    T("rc2-fromtimes", (r) => rcFromTimes(r)),
    T("rc2-ratiobeat", (r) => rcRatioBeat(r)),
    T("rc2-start", (r) => rcStart(r)),
    T("rc2-three", (r) => rcThree(r)),
    T("rc2-circmeet", (r) => rcCircMeet(r)),
    T("rc2-circlap", (r) => rcCircLap(r)),
    T("rc2-circstart", (r) => rcCircStart(r)),
    T("rc2-diffstart", (r) => rcDiffStart(r)),
    T("rc2-straightmeet", (r) => rcStraightMeet(r))
  ],
  rules: {}
};

// src/lib/arithmetic/groups/surdsClocksUtil.ts
var withShortcut4 = (q, value, ...lines) => ({ ...q, shortcut: { value, lines } });
var TOPIC8 = "simplification";
var pad2 = (n) => String(n).padStart(2, "0");
var minus = (n) => n < 0 ? `\u2212${-n}` : String(n);
function mixed(f2) {
  const w = Math.trunc(f2.n / f2.d);
  const r = f2.n - w * f2.d;
  if (r === 0) return String(w);
  return w === 0 ? `${r}/${f2.d}` : `${w} ${r}/${f2.d}`;
}
var fracText = (f2) => `${f2.n < 0 ? "\u2212" : ""}${Math.abs(f2.n)}${f2.d === 1 ? "" : `/${f2.d}`}`;
var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function others(correct, list2) {
  const out = [];
  const seen = /* @__PURE__ */ new Set([correct.trim()]);
  for (const s of list2) {
    const k = s.trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}
function linStr(p, q, v = "x") {
  const a = p === 1 ? v : p === -1 ? `\u2212${v}` : `${p}${v}`;
  return q === 0 ? a : q > 0 ? `${a}+${q}` : `${a}\u2212${-q}`;
}
var isSquare2 = (n) => {
  if (n < 0) return false;
  const s = Math.round(Math.sqrt(n));
  return s * s === n;
};
function sqfree(n) {
  let c = 1;
  let r = n;
  for (let p = 2; p * p <= r; p++) {
    while (r % (p * p) === 0) {
      r /= p * p;
      c *= p;
    }
  }
  return [c, r];
}

// src/lib/arithmetic/groups/surdsClocksCal.ts
var isLeap = (y) => y % 4 === 0 && y % 100 !== 0 || y % 400 === 0;
var leapByDate = (y) => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1;
var dowOf = (y, m, d) => {
  const dt = /* @__PURE__ */ new Date(0);
  dt.setUTCFullYear(y, m - 1, d);
  return dt.getUTCDay();
};
var monthLen = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
var dayOfYear = (y, m, d) => {
  let s = d;
  for (let i = 1; i < m; i++) s += monthLen(y, i);
  return s;
};
var daysBetween = (a, b) => Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5);
var dateText = (d, m, y) => `${d} ${MONTHS[m - 1]} ${y}`;
var CENT_ODD = [0, 5, 3, 1];
var mod7 = (n) => (n % 7 + 7) % 7;
function randomDate(rng, y) {
  const m = rng.int(1, 12);
  return [y, m, rng.int(1, monthLen(y, m))];
}
function dayOfDate(rng, d) {
  const y = rng.int(d === "hard" ? 1601 : 1901, d === "hard" ? 2399 : 2099);
  const [, m, dd] = randomDate(rng, y);
  const prev = y - 1;
  const c = Math.floor(prev / 100);
  const yy = prev % 100;
  const centOdd = CENT_ODD[c % 4];
  const leaps = Math.floor(yy / 4);
  const yearsOdd = (yy + leaps) % 7;
  const doy = dayOfYear(y, m, dd);
  const before = doy - dd;
  const total2 = (centOdd + yearsOdd + doy % 7) % 7;
  ensure(total2 === dowOf(y, m, dd), "odd-day method disagrees with the calendar");
  const ans = WEEKDAYS[total2];
  const wrong = WEEKDAYS.filter((w) => w !== ans);
  const q = strQ(rng, { topic: TOPIC8, stem: `On which day of the week ${y <= 2026 ? "did" : "will"} ${dateText(dd, m, y)} fall?`, correct: ans, wrong, why: `Years completed: ${prev} = ${c * 100} + ${yy}.
${c * 100} years have ${centOdd} odd day(s); ${yy} years have ${yy} + ${leaps} leap years = ${yy + leaps} \u2261 ${yearsOdd} odd day(s).
Days in ${y} up to ${dateText(dd, m, y)}: ${before} + ${dd} = ${doy} \u2261 ${doy % 7}.
Total odd days = ${centOdd} + ${yearsOdd} + ${doy % 7} \u2261 ${total2} \u2192 ${ans}.` });
  return withShortcut4(
    q,
    ans,
    `Years completed before ${y}: ${prev} = ${c * 100} + ${yy}.`,
    `${c * 100} years \u2192 ${centOdd} odd day(s) (100 \u2192 5, 200 \u2192 3, 300 \u2192 1, 400 \u2192 0, then repeat).`,
    `${yy} years: ${yy} + ${leaps} leap years = ${yy + leaps} \u2261 ${yearsOdd} odd day(s).`,
    `Days of ${y} up to ${dateText(dd, m, y)}: ${before} + ${dd} = ${doy} \u2261 ${doy % 7}.`,
    `Total = ${centOdd} + ${yearsOdd} + ${doy % 7} \u2261 ${total2} (0 = Sunday, 1 = Monday, \u2026, 6 = Saturday) \u2192 ${ans}.`
  );
}
var leapsUpTo = (n) => Math.floor(n / 4) - Math.floor(n / 100) + Math.floor(n / 400);
function oddDaysCount(rng, d) {
  const form = rng.int(0, d === "hard" ? 2 : 2);
  let stem = "";
  let odd = 0;
  let lines = [];
  if (form === 0) {
    const c = rng.int(1, d === "hard" ? 16 : 8);
    const N = 100 * c;
    let days2 = 0;
    for (let y = 1; y <= N; y++) days2 += isLeap(y) ? 366 : 365;
    odd = days2 % 7;
    ensure(odd === CENT_ODD[c % 4], "century odd days mismatch");
    stem = `How many odd days are there in ${N} years?`;
    lines = [`Odd days: 100 years \u2192 5, 200 \u2192 3, 300 \u2192 1, 400 \u2192 0, and the pattern repeats every 400 years.`, `${N} years = ${c} centuries, ${c} mod 4 = ${c % 4}.`, `Odd days = ${CENT_ODD[c % 4]}.`];
  } else if (form === 1) {
    const y1 = rng.int(1801, 2e3);
    const n = rng.int(3, d === "hard" ? 90 : 60);
    const y2 = y1 + n - 1;
    let days2 = 0;
    for (let y = y1; y <= y2; y++) days2 += isLeap(y) ? 366 : 365;
    odd = days2 % 7;
    const leaps = leapsUpTo(y2) - leapsUpTo(y1 - 1);
    ensure((n + leaps) % 7 === odd, "odd days of a period mismatch");
    stem = `How many odd days are there from 1 January ${y1} to 31 December ${y2}?`;
    lines = [`${y1} to ${y2} is ${n} years.`, `Leap years in it: ${leapsUpTo(y2)} \u2212 ${leapsUpTo(y1 - 1)} = ${leaps} (multiples of 4, minus century years that are not multiples of 400).`, `Odd days = (${n} + ${leaps}) mod 7 = ${n + leaps} mod 7 = ${odd}.`];
  } else {
    const a = rng.int(1, 12);
    const b = rng.int(1, 9);
    odd = (a + 2 * b) % 7;
    const days2 = a * 365 + b * 366;
    ensure(days2 % 7 === odd, "ordinary and leap odd days mismatch");
    stem = `How many odd days are there in ${a} ordinary year${a > 1 ? "s" : ""} and ${b} leap year${b > 1 ? "s" : ""}?`;
    lines = [`An ordinary year has 1 odd day, a leap year has 2 odd days.`, `Odd days = ${a} \xD7 1 + ${b} \xD7 2 = ${a + 2 * b}.`, `${a + 2 * b} mod 7 = ${odd}.`];
  }
  const ans = String(odd);
  const q = strQ(rng, { topic: TOPIC8, stem, correct: ans, wrong: ["0", "1", "2", "3", "4", "5", "6"], why: `${lines.join("\n")}` });
  return withShortcut4(q, ans, ...lines);
}
var yearIs = (kind, y) => kind === "leap" ? y % 4 === 0 && y % 100 !== 0 : kind === "leapCentury" ? y % 400 === 0 : kind === "plain" ? y % 4 === 2 : kind === "oddYear" ? y % 2 === 1 : y % 100 === 0 && y % 400 !== 0;
function pickYear(rng, kind, lo, hi) {
  const all = [];
  for (let y = lo; y <= hi; y++) if (yearIs(kind, y)) all.push(y);
  need(all.length > 0, "no such year in range");
  return rng.pick(all);
}
function leapYears(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, 4);
  const lo = hard ? 1600 : 1850;
  const hi = hard ? 2400 : 2100;
  if (form <= 1) {
    const askLeap = form === 0;
    const notLeapKinds = hard ? ["centuryNo", "centuryNo", "plain", "oddYear"] : ["plain", "oddYear", "centuryNo", "plain"];
    const leapKinds = hard ? ["leap", "leapCentury", "leap"] : ["leap", "leap", "leap"];
    const years2 = /* @__PURE__ */ new Set();
    const one2 = askLeap ? pickYear(rng, hard ? rng.pick(["leapCentury", "leap"]) : "leap", lo, hi) : pickYear(rng, rng.pick(["centuryNo", "plain", "oddYear"]), lo, hi);
    years2.add(one2);
    let guard = 0;
    while (years2.size < 5 && guard++ < 200) years2.add(pickYear(rng, rng.pick(askLeap ? notLeapKinds : leapKinds), lo, hi));
    need(years2.size === 5, "not enough distinct years");
    for (const y of years2) ensure(isLeap(y) === leapByDate(y), "leap rule disagrees with the calendar");
    const flagged = [...years2].filter((y) => isLeap(y) === askLeap);
    ensure(flagged.length === 1 && flagged[0] === one2, "more than one odd one out");
    const ans = String(one2);
    const why = (y) => `${y}: ${y % 400 === 0 ? "divisible by 400 \u2192 leap" : y % 100 === 0 ? "a century year not divisible by 400 \u2192 not leap" : y % 4 === 0 ? "divisible by 4 (not a century) \u2192 leap" : "not divisible by 4 \u2192 not leap"}`;
    const q2 = strQ(rng, { topic: TOPIC8, stem: `Which of the following is ${askLeap ? "a leap year" : "NOT a leap year"}?`, correct: ans, wrong: [...years2].filter((y) => y !== one2).map(String), why: `A year is a leap year if it is divisible by 4, but a century year must be divisible by 400.
${[...years2].map(why).join("\n")}` });
    return withShortcut4(q2, ans, `Leap year: divisible by 4; a century year (ends in 00) must be divisible by 400.`, `${[...years2].map((y) => `${y} ${isLeap(y) ? "\u2713" : "\u2717"}`).join(", ")}.`, `The ${askLeap ? "leap year" : "non-leap year"} is ${ans}.`);
  }
  if (form === 2) {
    const y12 = rng.int(hard ? 1650 : 1900, hard ? 2e3 : 1990);
    const y22 = y12 + rng.int(20, hard ? 240 : 120);
    let loop = 0;
    for (let y = y12; y <= y22; y++) if (leapByDate(y)) loop++;
    const formula = leapsUpTo(y22) - leapsUpTo(y12 - 1);
    ensure(loop === formula, "leap count mismatch");
    const centuries = [];
    for (let y = Math.ceil(y12 / 100) * 100; y <= y22; y += 100) centuries.push(y);
    const q2 = nq(rng, TOPIC8, `How many leap years are there from ${y12} to ${y22}, both years included?`, formula, [formula + 1, formula - 1, formula + 2, Math.floor((y22 - y12 + 1) / 4), Math.floor((y22 - y12) / 4) + 1 + centuries.length], `Multiples of 4 up to ${y22}: ${Math.floor(y22 / 4)}; up to ${y12 - 1}: ${Math.floor((y12 - 1) / 4)}.
Century years (multiples of 100) are leap only if divisible by 400.
Count = (${Math.floor(y22 / 4)} \u2212 ${Math.floor((y12 - 1) / 4)}) \u2212 (${Math.floor(y22 / 100)} \u2212 ${Math.floor((y12 - 1) / 100)}) + (${Math.floor(y22 / 400)} \u2212 ${Math.floor((y12 - 1) / 400)}) = ${formula}.`, { none: null });
    return withShortcut4(q2, formula, `Multiples of 4: \u230A${y22}/4\u230B \u2212 \u230A${y12 - 1}/4\u230B = ${Math.floor(y22 / 4)} \u2212 ${Math.floor((y12 - 1) / 4)} = ${Math.floor(y22 / 4) - Math.floor((y12 - 1) / 4)}.`, `Take away century years: ${Math.floor(y22 / 100) - Math.floor((y12 - 1) / 100)}, and give back those divisible by 400: ${Math.floor(y22 / 400) - Math.floor((y12 - 1) / 400)}.`, `Leap years = ${formula}.`);
  }
  if (form === 3) {
    const y = hard ? pickYear(rng, rng.pick(["centuryNo", "leap"]), 1600, 2390) - rng.int(0, 3) : rng.int(1900, 2090);
    let loop = y + 1;
    while (!leapByDate(loop)) loop++;
    let rule = y + 1;
    while (!isLeap(rule)) rule++;
    ensure(loop === rule, "next leap year mismatch");
    const ans = String(rule);
    const cands = [y + 1, y + 2, y + 3, y + 4, y + 5, y + 6, y + 8, rule - 4, rule + 4].map(String);
    const q2 = strQ(rng, { topic: TOPIC8, stem: `Which is the next leap year after ${y}?`, correct: ans, wrong: cands, why: `Look for the next multiple of 4 after ${y}, and if it is a century year check that it is divisible by 400.
The next leap year is ${ans}.` });
    return withShortcut4(q2, ans, `Next multiple of 4 after ${y} is ${Math.floor(y / 4) * 4 + 4}.`, `${Math.floor(y / 4) * 4 + 4 === rule ? `It is not a century year, so it is a leap year.` : `That is a century year not divisible by 400, so skip to ${rule}.`}`, `Answer: ${ans}.`);
  }
  const y1 = rng.int(1901, 1990);
  const n = rng.int(5, 40);
  const y2 = y1 + n - 1;
  let days2 = 0;
  for (let y = y1; y <= y2; y++) days2 += leapByDate(y) ? 366 : 365;
  const leaps = leapsUpTo(y2) - leapsUpTo(y1 - 1);
  ensure(days2 === 365 * n + leaps, "days in years mismatch");
  const q = nq(rng, TOPIC8, `How many days are there from 1 January ${y1} to 31 December ${y2}?`, days2, [365 * n, 365 * n + leaps + 1, 365 * n + leaps - 1, 365 * n + n / 4, days2 + 7], `${n} years \xD7 365 = ${365 * n}, plus one extra day for each of the ${leaps} leap years = ${days2}.`, { none: null });
  return withShortcut4(q, days2, `${y1} to ${y2} is ${n} years: ${n} \xD7 365 = ${365 * n}.`, `Leap years = ${leapsUpTo(y2)} \u2212 ${leapsUpTo(y1 - 1)} = ${leaps}; add one day for each.`, `${365 * n} + ${leaps} = ${days2}.`);
}
function dayOnDate(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, hard ? 2 : 1);
  if (form === 0) {
    let y12 = rng.int(1950, 2030);
    let [, m, dd] = randomDate(rng, y12);
    for (let i = 0; i < 20 && m === 2 && dd === 29; i++) [, m, dd] = randomDate(rng, y12);
    need(!(m === 2 && dd === 29), "avoid 29 February");
    const k = rng.int(1, hard ? 40 : 12);
    const y22 = y12 + k;
    const w12 = dowOf(y12, m, dd);
    let leapDays = 0;
    for (let y = y12; y <= y22; y++) {
      if (!isLeap(y)) continue;
      const afterStart = y > y12 || m < 2 || m === 2 && dd < 29;
      const beforeEnd = y < y22 || m > 2;
      if (afterStart && beforeEnd) leapDays++;
    }
    const shift = (k + leapDays) % 7;
    const w22 = dowOf(y22, m, dd);
    ensure(w22 === (w12 + shift) % 7 && daysBetween([y12, m, dd], [y22, m, dd]) === 365 * k + leapDays, "same-date weekday mismatch");
    need(y12 !== y22, "same year");
    const ans2 = WEEKDAYS[w22];
    const q2 = strQ(rng, { topic: TOPIC8, stem: `If ${dateText(dd, m, y12)} fell on a ${WEEKDAYS[w12]}, on which day of the week does ${dateText(dd, m, y22)} fall?`, correct: ans2, wrong: WEEKDAYS.filter((w) => w !== ans2), why: `From ${dateText(dd, m, y12)} to ${dateText(dd, m, y22)} there are ${k} years and ${leapDays} leap day(s) (29 February).
Odd days = ${k} + ${leapDays} = ${k + leapDays} \u2261 ${shift}.
${WEEKDAYS[w12]} + ${shift} = ${ans2}.` });
    return withShortcut4(q2, ans2, `${k} year${k > 1 ? "s" : ""} from ${y12} to ${y22}; ${leapDays} leap day${leapDays === 1 ? "" : "s"} (29 February) fall in between.`, `Each year moves the weekday 1 forward, each 29 February one more: ${k} + ${leapDays} = ${k + leapDays}.`, `${k + leapDays} mod 7 = ${shift}.`, `${WEEKDAYS[w12]} + ${shift} = ${ans2}.`);
  }
  if (form === 1) {
    const y = rng.int(1960, 2040);
    const a2 = randomDate(rng, y);
    const b2 = randomDate(rng, y);
    const diff2 = dayOfYear(...b2) - dayOfYear(...a2);
    need(Math.abs(diff2) >= 6, "dates too close");
    const w12 = dowOf(...a2);
    const w22 = dowOf(...b2);
    ensure(w22 === mod7(w12 + diff2) && daysBetween(a2, b2) === diff2, "same-year weekday mismatch");
    const ans2 = WEEKDAYS[w22];
    const stem = `If ${dateText(a2[2], a2[1], a2[0])} fell on a ${WEEKDAYS[w12]}, on which day of the week ${diff2 > 0 ? "does" : "did"} ${dateText(b2[2], b2[1], b2[0])} fall?`;
    const q2 = strQ(rng, { topic: TOPIC8, stem, correct: ans2, wrong: WEEKDAYS.filter((w) => w !== ans2), why: `The two dates are ${Math.abs(diff2)} days ${diff2 > 0 ? "apart (later)" : "apart (earlier)"}. ${Math.abs(diff2)} = ${Math.floor(Math.abs(diff2) / 7)} \xD7 7 + ${Math.abs(diff2) % 7}.
${WEEKDAYS[w12]} ${diff2 > 0 ? "+" : "\u2212"} ${Math.abs(diff2) % 7} = ${ans2}.` });
    return withShortcut4(q2, ans2, `Days between the dates: ${dayOfYear(...b2)} \u2212 ${dayOfYear(...a2)} = ${diff2} (day numbers in ${y}).`, `${Math.abs(diff2)} mod 7 = ${Math.abs(diff2) % 7}; the second date is ${diff2 > 0 ? "later" : "earlier"}.`, `${WEEKDAYS[w12]} ${diff2 > 0 ? "+" : "\u2212"} ${Math.abs(diff2) % 7} = ${ans2}.`);
  }
  const y1 = rng.int(1970, 2010);
  const y2 = y1 + rng.int(1, 20);
  const a = randomDate(rng, y1);
  const b = randomDate(rng, y2);
  const diff = daysBetween(a, b);
  let sum2 = 0;
  sum2 = (isLeap(y1) ? 366 : 365) - dayOfYear(...a);
  for (let y = y1 + 1; y < y2; y++) sum2 += isLeap(y) ? 366 : 365;
  sum2 += dayOfYear(...b);
  ensure(sum2 === diff, "days between dates mismatch");
  const w1 = dowOf(...a);
  const w2 = dowOf(...b);
  ensure(w2 === mod7(w1 + diff), "weekday after many days mismatch");
  const ans = WEEKDAYS[w2];
  const rest = (isLeap(y1) ? 366 : 365) - dayOfYear(...a);
  const mid = y2 - y1 - 1;
  let midLeaps = 0;
  for (let y = y1 + 1; y < y2; y++) if (isLeap(y)) midLeaps++;
  const q = strQ(rng, { topic: TOPIC8, stem: `If ${dateText(a[2], a[1], a[0])} was a ${WEEKDAYS[w1]}, on which day of the week does ${dateText(b[2], b[1], b[0])} fall?`, correct: ans, wrong: WEEKDAYS.filter((w) => w !== ans), why: `Days left in ${y1}: ${rest}. Full years in between: ${mid} (${midLeaps} leap), giving ${mid} + ${midLeaps} odd days. Days in ${y2} up to the date: ${dayOfYear(...b)}.
Total odd days = ${rest % 7} + ${(mid + midLeaps) % 7} + ${dayOfYear(...b) % 7} \u2261 ${mod7(diff)}.
${WEEKDAYS[w1]} + ${mod7(diff)} = ${ans}.` });
  return withShortcut4(q, ans, `Days left in ${y1} after the date: ${rest} \u2261 ${rest % 7} odd day(s).`, `${mid} full year${mid === 1 ? "" : "s"} in between with ${midLeaps} leap: ${mid} + ${midLeaps} = ${mid + midLeaps} \u2261 ${(mid + midLeaps) % 7}.`, `Days in ${y2} up to the date: ${dayOfYear(...b)} \u2261 ${dayOfYear(...b) % 7}.`, `Total = ${rest % 7} + ${(mid + midLeaps) % 7} + ${dayOfYear(...b) % 7} \u2261 ${mod7(diff)}.`, `${WEEKDAYS[w1]} + ${mod7(diff)} = ${ans}.`);
}
function weekdaysInMonth(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  const W = rng.int(0, 6);
  const X = rng.int(0, 6);
  if (form === 0) {
    const L2 = rng.pick([28, 29, 30, 31]);
    let sim2 = 0;
    for (let day = 1; day <= L2; day++) if ((W + day - 1) % 7 === X) sim2++;
    const five2 = mod7(X - W) < L2 - 28;
    ensure(sim2 === (five2 ? 5 : 4), "weekday count mismatch");
    const ans2 = String(sim2);
    const q2 = strQ(rng, { topic: TOPIC8, stem: `A month of ${L2} days begins on a ${WEEKDAYS[W]}. How many ${WEEKDAYS[X]}s are there in that month?`, correct: ans2, wrong: ["2", "3", "4", "5", "6"], why: `${L2} days = 4 weeks + ${L2 - 28} day(s). The extra day(s) are ${L2 === 28 ? "none" : Array.from({ length: L2 - 28 }, (_, i) => WEEKDAYS[(W + i) % 7]).join(", ")}.
${WEEKDAYS[X]} ${five2 ? "is among them, so it occurs 5 times" : "is not among them, so it occurs 4 times"}.` });
    return withShortcut4(q2, ans2, `${L2} days = 4 weeks + ${L2 - 28} extra day${L2 - 28 === 1 ? "" : "s"}; every weekday occurs 4 times.`, L2 === 28 ? `No extra days, so no day occurs 5 times.` : `The extra days are the first ${L2 - 28} weekday(s) of the month: ${Array.from({ length: L2 - 28 }, (_, i) => WEEKDAYS[(W + i) % 7]).join(", ")}.`, `${WEEKDAYS[X]} ${five2 ? "is one of them: 5 times" : "is not one of them: 4 times"}.`);
  }
  if (form === 1) {
    const L2 = rng.pick([29, 30, 31]);
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (let day = 1; day <= L2; day++) counts[(W + day - 1) % 7]++;
    const fives = [0, 1, 2, 3, 4, 5, 6].filter((x) => counts[x] === 5);
    const list2 = (start) => {
      const names = Array.from({ length: L2 - 28 }, (_, i) => WEEKDAYS[(start + i) % 7]);
      return names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;
    };
    const ans2 = list2(W);
    ensure(fives.length === L2 - 28 && fives.every((x) => mod7(x - W) < L2 - 28), "five-times days mismatch");
    const wrong = [1, 2, 3, 4, 5, 6].map((k) => list2((W + k) % 7));
    const q2 = strQ(rng, { topic: TOPIC8, stem: `In a month of ${L2} days that begins on a ${WEEKDAYS[W]}, which day${L2 - 28 > 1 ? "s" : ""} occur${L2 - 28 > 1 ? "" : "s"} five times?`, correct: ans2, wrong, why: `${L2} days = 4 weeks + ${L2 - 28} day${L2 - 28 > 1 ? "s" : ""}. The extra day${L2 - 28 > 1 ? "s are" : " is"} the first ${L2 - 28} weekday${L2 - 28 > 1 ? "s" : ""} of the month, so ${ans2} occur${L2 - 28 > 1 ? "" : "s"} 5 times.` });
    return withShortcut4(q2, ans2, `${L2} days = 4 weeks + ${L2 - 28} day${L2 - 28 > 1 ? "s" : ""}.`, `The extra days repeat the first ${L2 - 28} day${L2 - 28 > 1 ? "s" : ""} of the month, starting from ${WEEKDAYS[W]}.`, `Five times: ${ans2}.`);
  }
  if (form === 2) {
    const leap = rng.chance(0.4);
    const L2 = leap ? 366 : 365;
    let sim2 = 0;
    for (let day = 1; day <= L2; day++) if ((W + day - 1) % 7 === X) sim2++;
    const extras = L2 - 364;
    const five2 = mod7(X - W) < extras;
    ensure(sim2 === (five2 ? 53 : 52), "weekday count in year mismatch");
    const ans2 = String(sim2);
    const q2 = strQ(rng, { topic: TOPIC8, stem: `${leap ? "A leap year" : "An ordinary year"} begins on a ${WEEKDAYS[W]}. How many ${WEEKDAYS[X]}s does it have?`, correct: ans2, wrong: ["50", "51", "52", "53", "54"], why: `${L2} days = 52 weeks + ${extras} day${extras > 1 ? "s" : ""}. The extra day${extras > 1 ? "s are" : " is"} ${Array.from({ length: extras }, (_, i) => WEEKDAYS[(W + i) % 7]).join(" and ")}.
${WEEKDAYS[X]} ${five2 ? "is one of them: 53" : "is not one of them: 52"}.` });
    return withShortcut4(q2, ans2, `${L2} days = 52 weeks + ${extras} day${extras > 1 ? "s" : ""}; each weekday occurs 52 times.`, `The extra day${extras > 1 ? "s are" : " is"} the first ${extras} weekday${extras > 1 ? "s" : ""} of the year: ${Array.from({ length: extras }, (_, i) => WEEKDAYS[(W + i) % 7]).join(", ")}.`, `${WEEKDAYS[X]} ${five2 ? "is one of them: 53 times" : "is not one of them: 52 times"}.`);
  }
  if (form === 3) {
    const nth = rng.int(1, 4);
    const first = 1 + mod7(X - W);
    const date = first + 7 * (nth - 1);
    let sim2 = 0;
    let seen = 0;
    for (let day = 1; day <= 31 && !sim2; day++) if ((W + day - 1) % 7 === X && ++seen === nth) sim2 = day;
    ensure(sim2 === date, "nth weekday date mismatch");
    const ord = ["", "first", "second", "third", "fourth"][nth];
    const q2 = nq(rng, TOPIC8, `The 1st of a month is a ${WEEKDAYS[W]}. What is the date of the ${ord} ${WEEKDAYS[X]} of that month?`, date, [date + 7, date - 7 > 0 ? date - 7 : date + 14, date + 1, date - 1 > 0 ? date - 1 : date + 2, first + 7 * nth], `The first ${WEEKDAYS[X]} is on the ${first}${first === 1 ? "st" : first === 2 ? "nd" : first === 3 ? "rd" : "th"} (${mod7(X - W)} day${mod7(X - W) === 1 ? "" : "s"} after the 1st).
The ${ord} is ${first} + ${7 * (nth - 1)} = ${date}.`, { none: null });
    return withShortcut4(q2, date, `${WEEKDAYS[W]} \u2192 ${WEEKDAYS[X]} is ${mod7(X - W)} day${mod7(X - W) === 1 ? "" : "s"} later, so the first ${WEEKDAYS[X]} is the ${first}.`, `Each later one is 7 days on: ${first} + 7 \xD7 ${nth - 1} = ${date}.`);
  }
  const y = rng.int(1990, 2040);
  const m = rng.int(1, 12);
  const L = monthLen(y, m);
  const w1 = dowOf(y, m, 1);
  let sim = 0;
  for (let day = 1; day <= L; day++) if (dowOf(y, m, day) === X) sim++;
  const five = mod7(X - w1) < L - 28;
  ensure(sim === (five ? 5 : 4), "real month weekday count mismatch");
  const ans = String(sim);
  const q = strQ(rng, { topic: TOPIC8, stem: `${MONTHS[m - 1]} ${y} has ${L} days and its 1st falls on a ${WEEKDAYS[w1]}. How many ${WEEKDAYS[X]}s are there in ${MONTHS[m - 1]} ${y}?`, correct: ans, wrong: ["2", "3", "4", "5", "6"], why: `${L} days = 4 weeks + ${L - 28} extra day(s), which are the first ${L - 28} weekday(s) from ${WEEKDAYS[w1]}.
${WEEKDAYS[X]} ${five ? "is one of them: 5 times" : "is not one of them: 4 times"}.` });
  return withShortcut4(q, ans, `${L} days = 4 weeks + ${L - 28} extra day${L - 28 === 1 ? "" : "s"}.`, L === 28 ? `No extra days: every weekday occurs exactly 4 times.` : `The extra days are the first ${L - 28} weekday${L - 28 === 1 ? "" : "s"} starting from ${WEEKDAYS[w1]}.`, `${WEEKDAYS[X]} ${five ? "is one of them: 5 times" : "is not one of them: 4 times"}.`);
}
function repeatingCalendar(rng, d) {
  const hard = d === "hard";
  const Y = rng.int(hard ? 1805 : 1960, hard ? 2090 : 2040);
  const same = (a, b) => dowOf(a, 1, 1) === dowOf(b, 1, 1) && leapByDate(a) === leapByDate(b);
  let k = 0;
  for (let y = Y + 1; y <= Y + 80; y++)
    if (same(Y, y)) {
      k = y - Y;
      break;
    }
  need(k > 0, "no repeat found");
  let acc = 0;
  let k2 = 0;
  let leapsBetween = 0;
  for (let j = 1; j <= 80 && !k2; j++) {
    acc += isLeap(Y + j - 1) ? 2 : 1;
    if (isLeap(Y + j - 1)) leapsBetween++;
    if (acc % 7 === 0 && isLeap(Y + j) === isLeap(Y)) k2 = j;
  }
  ensure(k2 === k, "repeating calendar mismatch");
  const found = Y + k;
  const form = rng.int(0, 2);
  const lines = [`Calendars match when both years are leap (or both ordinary) and the odd days between their 1 Januaries total a multiple of 7.`, `${Y} is ${isLeap(Y) ? "a leap" : "an ordinary"} year; an ordinary year adds 1 odd day, a leap year adds 2.`, `${Y} to ${found}: ${k} years including ${leapsBetween} leap year${leapsBetween === 1 ? "" : "s"}, so ${k} + ${leapsBetween} = ${acc} = ${acc / 7} \xD7 7 odd days, and ${found} is ${isLeap(found) ? "leap" : "ordinary"} like ${Y}.`];
  if (form === 2) {
    const q2 = nq(rng, TOPIC8, `After how many years will the calendar of the year ${Y} repeat for the first time?`, k, [k + 1, k - 1 > 0 ? k - 1 : k + 2, 28, k + 6, k + 5, 11, 6], `${lines.join("\n")}`, { none: null });
    return withShortcut4(q2, k, ...lines, `So the calendar first repeats after ${k} years.`);
  }
  const cand = /* @__PURE__ */ new Set([Y + 5, Y + 6, Y + 7, Y + 11, Y + 12, Y + 28, Y + k - 1, Y + k + 1, Y + rng.int(1, 40), Y + rng.int(1, 40)]);
  const wrong = [...cand].filter((y) => y !== found && y > Y && !same(Y, y)).map(String);
  const stem = form === 0 ? `The calendar of the year ${Y} will be the same as the calendar of which of the following years?` : `Which is the first year after ${Y} that has the same calendar as ${Y}?`;
  const q = strQ(rng, { topic: TOPIC8, stem, correct: String(found), wrong, why: lines.join("\n") });
  return withShortcut4(q, String(found), ...lines, `Answer: ${found}.`);
}
function relativeDays(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  const w = rng.int(0, 6);
  if (form === 0) {
    const N = rng.int(10, 500);
    const after = rng.chance(0.65);
    let cur2 = w;
    for (let i = 0; i < N; i++) cur2 = after ? (cur2 + 1) % 7 : (cur2 + 6) % 7;
    const shift = N % 7;
    const idx2 = after ? (w + shift) % 7 : mod7(w - shift);
    ensure(idx2 === cur2, "day chain mismatch");
    const ans2 = WEEKDAYS[idx2];
    const q2 = strQ(rng, { topic: TOPIC8, stem: `If today is ${WEEKDAYS[w]}, what day will it be ${after ? `after ${N} days` : `${N} days ago`}?`.replace("what day will it be", after ? "what day will it be" : "what day was it"), correct: ans2, wrong: WEEKDAYS.filter((x) => x !== ans2), why: `${N} = ${Math.floor(N / 7)} \xD7 7 + ${shift}, so only the remainder ${shift} matters.
${WEEKDAYS[w]} ${after ? "+" : "\u2212"} ${shift} = ${ans2}.` });
    return withShortcut4(q2, ans2, `Weekdays repeat every 7 days, so keep only the remainder: ${N} \xF7 7 leaves ${shift}.`, `${WEEKDAYS[w]} ${after ? "+" : "\u2212"} ${shift} days = ${ans2}.`);
  }
  if (form === 1 || form === 3) {
    const REF = [
      { p: "the day before yesterday", o: -2 },
      { p: "yesterday", o: -1 },
      { p: "tomorrow", o: 1 },
      { p: "the day after tomorrow", o: 2 }
    ];
    const r1 = rng.pick(REF);
    const r2 = form === 3 ? rng.pick(REF.filter((x) => x !== r1)) : { p: "today", o: 0 };
    const n = rng.int(2, form === 3 ? 20 : 12);
    const after = rng.chance(0.5);
    const given = (w + r1.o + 7) % 7;
    const today = mod7(given - r1.o);
    let cur2 = today + r2.o;
    for (let i = 0; i < n; i++) cur2 += after ? 1 : -1;
    const idx2 = mod7(cur2);
    const ans2 = WEEKDAYS[idx2];
    ensure(mod7(w + r2.o + (after ? n : -n)) === idx2 && mod7(given - r1.o) === w, "reference day chain mismatch");
    const tense = r1.o < 0 ? "was" : "is";
    const stem = `If ${r1.p} ${tense} ${WEEKDAYS[given]}, what ${after ? "will" : "did"} the day ${after ? "be" : "be"} ${n} days ${after ? "after" : "before"} ${r2.o === 0 ? "today" : r2.p}?`;
    const shown = stem.replace(/what (will|did) the day be/, after ? "what will the day be" : "what was the day");
    const q2 = strQ(rng, { topic: TOPIC8, stem: shown, correct: ans2, wrong: WEEKDAYS.filter((x) => x !== ans2), why: `${r1.p} ${tense} ${WEEKDAYS[given]}, so today is ${WEEKDAYS[today]}.
${r2.o === 0 ? "Today" : r2.p} is ${WEEKDAYS[mod7(today + r2.o)]}; ${n} days ${after ? "after" : "before"} that is ${n % 7} step(s) ${after ? "forward" : "back"}: ${ans2}.` });
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return withShortcut4(q2, ans2, `${cap(r1.p)} is ${WEEKDAYS[given]}, so today = ${WEEKDAYS[given]} ${r1.o > 0 ? "\u2212" : "+"} ${Math.abs(r1.o)} = ${WEEKDAYS[today]}.`, r2.o === 0 ? `Starting from today (${WEEKDAYS[today]}), move ${after ? "forward" : "back"} ${n} mod 7 = ${n % 7}.` : `${cap(r2.p)} is ${WEEKDAYS[mod7(today + r2.o)]}; move ${after ? "forward" : "back"} ${n} mod 7 = ${n % 7}.`, `Answer: ${ans2}.`);
  }
  const d1 = rng.int(1, 28);
  const d2 = rng.int(1, 28);
  need(d1 !== d2 && Math.abs(d1 - d2) >= 2, "dates too close");
  const idx = mod7(w + d2 - d1);
  let cur = w;
  for (let day = d1; day !== d2; day += d2 > d1 ? 1 : -1) cur = (cur + (d2 > d1 ? 1 : 6)) % 7;
  ensure(cur === idx, "date chain mismatch");
  const ans = WEEKDAYS[idx];
  const ord = (n) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
  const q = strQ(rng, { topic: TOPIC8, stem: `If the ${ord(d1)} of a month is a ${WEEKDAYS[w]}, what day of the week is the ${ord(d2)} of the same month?`, correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `The dates are ${Math.abs(d2 - d1)} days apart: ${Math.abs(d2 - d1)} mod 7 = ${Math.abs(d2 - d1) % 7}.
${WEEKDAYS[w]} ${d2 > d1 ? "+" : "\u2212"} ${Math.abs(d2 - d1) % 7} = ${ans}.` });
  return withShortcut4(q, ans, `Gap between the dates: ${Math.abs(d2 - d1)} days, and ${Math.abs(d2 - d1)} mod 7 = ${Math.abs(d2 - d1) % 7}.`, `The ${ord(d2)} is ${d2 > d1 ? "later" : "earlier"}: ${WEEKDAYS[w]} ${d2 > d1 ? "+" : "\u2212"} ${Math.abs(d2 - d1) % 7} = ${ans}.`);
}
function centuryDays(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  const lastDays = /* @__PURE__ */ new Set();
  const firstDays = /* @__PURE__ */ new Set();
  for (let c = 1; c <= 60; c++) {
    lastDays.add(dowOf(100 * c, 12, 31));
    firstDays.add(dowOf(100 * (c - 1) + 1, 1, 1));
  }
  if (form <= 1) {
    const last2 = form === 0;
    const possible = [...last2 ? lastDays : firstDays];
    const impossible = [0, 1, 2, 3, 4, 5, 6].filter((x) => !possible.includes(x));
    ensure(possible.length === 4 && impossible.length === 3, "century day set mismatch");
    const ruleLast = [5, 3, 1, 0].map((o) => o % 7);
    const viaRule = ruleLast.map((o) => last2 ? o : (o + 1) % 7);
    ensure(viaRule.every((x) => possible.includes(x)), "century rule mismatch");
    const correct = WEEKDAYS[rng.pick(impossible)];
    const q2 = strQ(rng, { topic: TOPIC8, stem: `Which of the following cannot be the ${last2 ? "last" : "first"} day of a century?`, correct, wrong: possible.map((x) => WEEKDAYS[x]), why: `100, 200, 300, 400 years have 5, 3, 1, 0 odd days, so the last day of a century is a Friday, Wednesday, Monday or Sunday.${last2 ? "" : "\nThe first day of the next century is the day after: Saturday, Thursday, Tuesday or Monday."}
So a century cannot ${last2 ? "end" : "begin"} on ${impossible.map((x) => WEEKDAYS[x]).join(", ")}.` });
    return withShortcut4(q2, correct, `Odd days in 100, 200, 300, 400 years: 5, 3, 1, 0.`, `The last day of a century is therefore Friday, Wednesday, Monday or Sunday (0 odd days = Sunday, 1 = Monday, \u2026).`, last2 ? `Tuesday, Thursday and Saturday never occur: the answer is the one listed, ${correct}.` : `The first day is one day later: Saturday, Thursday, Tuesday or Monday, so ${impossible.map((x) => WEEKDAYS[x]).join(", ")} never occur: ${correct}.`);
  }
  const N = rng.int(1, 40);
  const last = form === 2;
  const real = last ? dowOf(100 * N, 12, 31) : dowOf(100 * (N - 1) + 1, 1, 1);
  const rule = last ? CENT_ODD[N % 4] : (CENT_ODD[(N - 1) % 4] + 1) % 7;
  ensure(rule === real, "century weekday mismatch");
  const ans = WEEKDAYS[real];
  const ordN = `${N}${N % 10 === 1 && N !== 11 ? "st" : N % 10 === 2 && N !== 12 ? "nd" : N % 10 === 3 && N !== 13 ? "rd" : "th"}`;
  const q = strQ(rng, { topic: TOPIC8, stem: `On which day of the week does the ${last ? "last" : "first"} day of the ${ordN} century fall? (The ${ordN} century runs from the year ${100 * (N - 1) + 1} to ${100 * N}.)`, correct: ans, wrong: WEEKDAYS.filter((x) => x !== ans), why: `${last ? `${N} centuries (${100 * N} years): ${N} mod 4 = ${N % 4}` : `${N - 1} centuries (${100 * (N - 1)} years): ${N - 1} mod 4 = ${(N - 1) % 4}`} gives ${last ? CENT_ODD[N % 4] : CENT_ODD[(N - 1) % 4]} odd day(s).${last ? "" : "\nThe first day of the century is one day after the last day of the previous one."}
The day is ${ans}.` });
  return withShortcut4(q, ans, `Odd days: 100 \u2192 5, 200 \u2192 3, 300 \u2192 1, 400 \u2192 0; the pattern repeats every 4 centuries.`, last ? `${100 * N} years = ${N} centuries; ${N} mod 4 = ${N % 4} \u2192 ${CENT_ODD[N % 4]} odd day(s).` : `${100 * (N - 1)} years = ${N - 1} centuries; ${(N - 1) % 4} \u2192 ${CENT_ODD[(N - 1) % 4]} odd day(s); the first day of the next century is one day after.`, `${last ? "Last day" : "First day"}: ${WEEKDAYS[rule]}${last ? "" : ` (${CENT_ODD[(N - 1) % 4]} + 1)`}.`);
}
var CALENDAR_TEMPLATES = [
  { name: "cl2-dayofdate", gen: dayOfDate },
  { name: "cl2-oddcount", gen: oddDaysCount },
  { name: "cl2-leap", gen: leapYears },
  { name: "cl2-daygiven", gen: dayOnDate },
  { name: "cl2-monthcount", gen: weekdaysInMonth },
  { name: "cl2-samecal", gen: repeatingCalendar },
  { name: "cl2-relative", gen: relativeDays },
  { name: "cl2-century", gen: centuryDays }
];

// src/lib/arithmetic/groups/surdsClocksClocks.ts
var face = (t) => {
  const tt = (t % 720 + 720) % 720;
  return `${Math.floor(tt / 60) || 12}:${pad2(tt % 60)}`;
};
var amPm = (t) => {
  const tt = (t % 1440 + 1440) % 1440;
  const h24 = Math.floor(tt / 60);
  return `${h24 % 12 || 12}:${pad2(tt % 60)} ${h24 < 12 ? "AM" : "PM"}`;
};
var hourLabel = (h) => {
  const x = (h % 24 + 24) % 24;
  return `${x % 12 || 12} ${x < 12 ? "AM" : "PM"}`;
};
function angleBetween(rng, d) {
  const kind = rng.int(0, d === "hard" ? 3 : 2);
  let h = rng.int(1, 12);
  let m = rng.int(0, 59);
  let when2 = `${h}:${pad2(m)}`;
  if (kind === 1) {
    m = rng.int(1, 59);
    when2 = `${m} minutes past ${h}`;
  } else if (kind === 3) {
    const k = rng.pick([5, 10, 15, 20, 25, 35, 40, 45, 50]);
    const target2 = rng.int(1, 12);
    h = target2 === 1 ? 12 : target2 - 1;
    m = 60 - k;
    when2 = k === 15 ? `a quarter to ${target2}` : `${k} minutes to ${target2}`;
  }
  const raw = Math.abs(30 * h - 5.5 * m);
  const small = raw > 180 ? 360 - raw : raw;
  const reflex = kind === 2;
  const value = reflex ? 360 - small : small;
  const hourPos = (h % 12 * 30 + m * 0.5) % 360;
  const minPos = m * 6;
  const gap = Math.abs(hourPos - minPos);
  const simSmall = Math.min(gap, 360 - gap);
  ensure(Math.abs(simSmall - small) < 1e-9, "clock angle mismatch");
  need(small > 0 && small < 180, "hands overlap or opposite");
  const stem = reflex ? `What is the reflex angle between the hour hand and the minute hand of a clock at ${when2}?` : `What is the angle between the hour hand and the minute hand of a clock at ${when2}?`;
  const wrong = [360 - value, raw, Math.abs(30 * h - 6 * m), Math.abs(30 * h - 5 * m), Math.abs(30 * h + 5.5 * m) % 360, value + 15, value - 15];
  const q = nq(rng, TOPIC8, stem, value, wrong, `Angle = |30H \u2212 5.5M| = |30 \xD7 ${h} \u2212 5.5 \xD7 ${m}| = ${f(raw)}\xB0${raw > 180 ? `; the angle between the hands is 360\xB0 \u2212 ${f(raw)}\xB0 = ${f(small)}\xB0` : ""}${reflex ? `; the reflex angle is 360\xB0 \u2212 ${f(small)}\xB0 = ${f(value)}\xB0` : ""}.`, { post: "\xB0" });
  const lines = [`Angle = |30H \u2212 5.5M| (H = hour, M = minutes): |30 \xD7 ${h} \u2212 5.5 \xD7 ${m}| = |${30 * h} \u2212 ${f(5.5 * m)}| = ${f(raw)}\xB0.`];
  if (raw > 180) lines.push(`More than 180\xB0, so the angle between the hands is 360\xB0 \u2212 ${f(raw)}\xB0 = ${f(small)}\xB0.`);
  if (reflex) lines.push(`Reflex angle = 360\xB0 \u2212 ${f(small)}\xB0 = ${f(value)}\xB0.`);
  lines.push(`Answer: ${f(value)}\xB0.`);
  return withShortcut4(q, value, ...lines);
}
function movedBy(rng) {
  const H = rng.int(0, 11);
  const M = rng.int(0, 59);
  need(H * 60 + M >= 10, "too short");
  const hand = rng.chance(0.5) ? "hour" : "minute";
  const total2 = H * 60 + M;
  const val = hand === "hour" ? total2 / 2 : total2 * 6;
  const viaHours = hand === "hour" ? H * 30 + M * 0.5 : H * 360 + M * 6;
  ensure(Math.abs(val - viaHours) < 1e-9, "degrees turned mismatch");
  const span = `${H > 0 ? `${H} hour${H > 1 ? "s" : ""}` : ""}${H > 0 && M > 0 ? " " : ""}${M > 0 ? `${M} minute${M > 1 ? "s" : ""}` : ""}`;
  const q = nq(rng, TOPIC8, `Through how many degrees does the ${hand} hand of a clock turn in ${span}?`, val, [hand === "hour" ? total2 * 6 : total2 / 2, total2, val + 30, val - 30 > 0 ? val - 30 : val + 45, val * 2], `The ${hand} hand turns ${hand === "hour" ? "0.5\xB0 per minute (30\xB0 per hour)" : "6\xB0 per minute (360\xB0 per hour)"}.
In ${total2} minutes: ${total2} \xD7 ${hand === "hour" ? "0.5" : "6"} = ${f(val)}\xB0.`, { post: "\xB0" });
  return withShortcut4(q, val, hand === "hour" ? `Hour hand: 30\xB0 per hour = 0.5\xB0 per minute.` : `Minute hand: 360\xB0 per hour = 6\xB0 per minute.`, `${span} = ${total2} minutes.`, hand === "hour" ? `${total2} \xD7 0.5 = ${f(val)}\xB0.` : `${total2} \xD7 6 = ${f(val)}\xB0.`);
}
var KINDS = [
  { label: "coincide", ds: [0], per12: 11, how: "once every 720/11 = 65 5/11 minutes, 11 times in 12 hours" },
  { label: "form a right angle", ds: [90, 270], per12: 22, how: "twice in each 65 5/11 minute cycle, 22 times in 12 hours" },
  { label: "point in exactly opposite directions", ds: [180], per12: 11, how: "once every 65 5/11 minutes, 11 times in 12 hours" },
  { label: "lie in a straight line", ds: [0, 180], per12: 22, how: "coincide 11 times and are opposite 11 times, 22 in 12 hours" }
];
function countTimes(rng, d) {
  const kind = rng.pick(KINDS);
  const win = rng.int(0, d === "hard" ? 3 : 2);
  let lo = 0;
  let hi = 1440;
  let where = "in a day (24 hours)";
  let windowLine = "";
  if (win === 1) {
    hi = 720;
    where = "in 12 hours";
  } else if (win >= 2) {
    const h1 = rng.int(0, 23);
    const L = rng.int(2, win === 3 ? 11 : 8);
    lo = h1 * 60;
    hi = (h1 + L) * 60;
    where = `between ${hourLabel(h1)} and ${hourLabel(h1 + L)}`;
    windowLine = `${L} hours = ${L * 60} min`;
  }
  const between = win >= 2;
  const marks = new Set(kind.ds.map((x) => 2 * x % 720));
  if (between) need(!marks.has(11 * lo % 720) && !marks.has(11 * hi % 720), "an end time is itself such a moment");
  let sim = 0;
  const uFrom = between ? 11 * lo + 1 : 11 * lo;
  const uTo = between ? 11 * hi - 1 : 11 * hi - 1;
  for (let u = uFrom; u <= uTo; u++) if (marks.has(u % 720)) sim++;
  let formula = 0;
  for (const dl of kind.ds) {
    const kMin = Math.ceil((11 * lo - 2 * dl) / 720);
    const kMax = Math.ceil((11 * hi - 2 * dl) / 720) - 1;
    formula += Math.max(0, kMax - kMin + 1);
  }
  ensure(sim === formula, "hands count mismatch");
  need(sim > 0, "no events");
  const per = kind.per12 * (hi - lo) / 720;
  const wrong = [sim + 1, sim - 1, sim + 2, sim - 2, sim * 2, kind.per12, kind.per12 * 2];
  const q = nq(rng, TOPIC8, `How many times do the hands of a clock ${kind.label} ${where}?`, sim, wrong, `The hands ${kind.label}: ${kind.how}.
${between ? `The window is ${windowLine}, about ${f(per)} times; listing the exact moments inside it gives ${sim}.` : `${where === "in 12 hours" ? "12 hours" : "24 hours"}: ${sim} times.`}`, { none: null });
  const lines = [`The hands ${kind.label}: ${kind.how}.`];
  if (between) lines.push(`Window: ${windowLine}, so about ${kind.per12} \xD7 ${L12(hi - lo)} = ${f(per)} times.`, `Exact: the moments are (2\u03B4 + 720k)/11 minutes after 12:00; counting the ones inside the window gives ${sim}.`);
  else if (win === 0) lines.push(`A day has two 12-hour spells: 2 \xD7 ${kind.per12} = ${sim}.`);
  else lines.push(`That is the full 12 hours: ${sim} times.`);
  return withShortcut4(q, sim, ...lines);
}
var L12 = (minutes) => `${minutes / 60}/12`;
function timeForAngle(rng, d) {
  const h = rng.int(1, 12);
  const hh = h % 12;
  const kind = rng.int(0, d === "hard" ? 3 : 2);
  const theta = kind === 0 ? 0 : kind === 1 ? 180 : kind === 2 ? 90 : rng.pick([15, 30, 45, 60, 75, 120, 135, 150, 165]);
  const cands = [];
  for (const sg2 of [-1, 1])
    for (let k = -3; k <= 3; k++) {
      const v = 30 * hh + sg2 * theta + 360 * k;
      if (v > 0 && v < 330 && !cands.some((c) => c.v === v)) cands.push({ v, how: `30 \xD7 ${hh} ${sg2 < 0 ? "\u2212" : "+"} ${theta}${k ? ` ${k > 0 ? "+" : "\u2212"} ${360 * Math.abs(k)}` : ""}` });
    }
  need(cands.length > 0, "no solution in that hour");
  cands.sort((a, b) => a.v - b.v);
  if (kind <= 1) need(cands.length === 1, "two solutions");
  const first = cands[0];
  const m = F(2 * first.v, 11);
  let simJ = -1;
  for (let j = 1; j < 60 * 22 && simJ < 0; j++) {
    const mm = j / 22;
    const gap = Math.abs(h % 12 * 30 + mm / 2 - 6 * mm) % 360;
    const ang = Math.min(gap, 360 - gap);
    if (Math.abs(ang - theta) < 1e-7) simJ = j;
  }
  ensure(simJ === 4 * first.v, "time-for-angle mismatch");
  const ans = `${mixed(m)} min past ${h}`;
  const next = h % 12 + 1;
  const phrase = kind === 0 ? `coincide` : kind === 1 ? `point in opposite directions` : kind === 2 ? `first be at right angles` : `first be ${theta}\xB0 apart`;
  const stem = kind <= 1 ? `At what time between ${h} and ${next} o'clock will the hands of a clock ${phrase}?` : `After ${h} o'clock, at what time will the hands of a clock ${phrase}?`;
  const wrongFracs = [];
  const add = (n, dd) => {
    if (n > 0 && n < 60 * dd) wrongFracs.push(F(n, dd));
  };
  for (const c of cands.slice(1)) add(2 * c.v, 11);
  for (const dv of [1, 2, 3, 5, 8]) {
    add(2 * (first.v + dv), 11);
    add(2 * (first.v - dv), 11);
  }
  add(30 * hh + theta, 6);
  add(Math.abs(30 * hh - theta), 6);
  add(2 * (30 * hh + theta), 11);
  add(2 * (360 - 30 * hh + theta), 11);
  const wrong = others(ans, wrongFracs.map((x) => `${mixed(x)} min past ${h}`));
  const q = strQ(rng, { topic: TOPIC8, stem, correct: ans, wrong, why: `The minute hand gains 5.5\xB0 per minute on the hour hand. At ${h} o'clock the hour hand is ${30 * hh}\xB0 ahead of the minute hand.
The minute hand must gain ${first.v}\xB0 (= ${first.how}).
Time = ${first.v} \xF7 5.5 = ${2 * first.v}/11 = ${mixed(m)} minutes past ${h}.` });
  return withShortcut4(q, ans, `The minute hand gains 6 \u2212 0.5 = 5.5\xB0 per minute on the hour hand.`, `At ${h} o'clock the hour hand is ${30 * hh}\xB0 ahead of the minute hand (30\xB0 per hour).`, `For ${theta === 0 ? "overlap" : theta === 180 ? "opposite hands" : `${theta}\xB0 apart`} the minute hand must gain ${first.how} = ${first.v}\xB0.`, `Minutes = ${first.v} \xF7 5.5 = ${2 * first.v}/11 = ${mixed(m)}.`, `So at ${mixed(m)} min past ${h}.`);
}
function faultyShows(rng, d) {
  const gains = rng.chance(0.5);
  const sg2 = gains ? 1 : -1;
  const word2 = gains ? "gains" : "loses";
  const form = rng.int(0, d === "hard" ? 2 : 1);
  const tS = 60 * rng.int(5, 20) + rng.pick([0, 0, 0, 30]);
  if (form === 0) {
    const g = rng.int(2, 12);
    const E2 = rng.int(3, 14);
    const trueNow2 = tS + 60 * E2;
    const off2 = sg2 * g * E2;
    const shown = trueNow2 + off2;
    let c2 = tS;
    for (let i = 0; i < E2; i++) c2 += 60 + sg2 * g;
    ensure(c2 === shown, "faulty clock mismatch");
    const ans2 = amPm(shown);
    const wrong2 = [trueNow2 - off2, shown + g, shown - g, shown + 10, shown - 10, shown + 5, shown - 15, shown + 2 * g].map(amPm);
    const q2 = strQ(rng, { topic: TOPIC8, stem: `A clock ${word2} ${g} minutes every hour. It is set right at ${amPm(tS)}. What time will the clock show when the correct time is ${amPm(trueNow2)}?`, correct: ans2, wrong: wrong2, why: `From ${amPm(tS)} to ${amPm(trueNow2)} is ${E2} hours.
Error = ${E2} \xD7 ${g} = ${g * E2} minutes ${gains ? "fast" : "slow"}.
The clock shows ${amPm(trueNow2)} ${gains ? "+" : "\u2212"} ${g * E2} min = ${ans2}.` });
    return withShortcut4(q2, ans2, `Elapsed true time = ${amPm(trueNow2)} \u2212 ${amPm(tS)} = ${E2} hours.`, `Total error = ${E2} \xD7 ${g} = ${g * E2} minutes (${gains ? "fast" : "slow"}).`, `${amPm(trueNow2)} ${gains ? "+" : "\u2212"} ${g * E2} min = ${ans2}.`);
  }
  if (form === 1) {
    const g = rng.int(2, 10);
    const E2 = rng.int(2, 14);
    const D = E2 * (60 + sg2 * g);
    const shown = tS + D;
    const trueNow2 = tS + 60 * E2;
    let elapsed = 0;
    let clock = 0;
    while (clock < D) {
      clock += 60 + sg2 * g;
      elapsed += 60;
    }
    ensure(clock === D && elapsed === 60 * E2, "faulty clock reading mismatch");
    const ans2 = amPm(trueNow2);
    const wrong2 = [shown - 60 * E2 + D - 60 * E2, tS + D - sg2 * g * E2 * 2, trueNow2 + g, trueNow2 - g, trueNow2 + 2 * g, trueNow2 - 10, shown - g * E2].map(amPm);
    const q2 = strQ(rng, { topic: TOPIC8, stem: `A clock ${word2} ${g} minutes in every hour. It was set right at ${amPm(tS)}. Later the clock shows ${amPm(shown)}. What is the correct time?`, correct: ans2, wrong: wrong2, why: `In every true hour the clock runs ${60 + sg2 * g} minutes.
The clock has run ${D} minutes, which is ${D}/${60 + sg2 * g} = ${E2} true hours.
Correct time = ${amPm(tS)} + ${E2} hours = ${ans2}.` });
    return withShortcut4(q2, ans2, `The clock runs ${60 + sg2 * g} min in every true hour of 60 min.`, `Clock minutes run: ${amPm(shown)} \u2212 ${amPm(tS)} = ${D} min.`, `True hours = ${D} \xF7 ${60 + sg2 * g} = ${E2}.`, `${amPm(tS)} + ${E2} h = ${ans2}.`);
  }
  const gd = 2 * rng.int(3, 15);
  const E = 12 * rng.int(1, 8);
  const off = sg2 * gd * E / 24;
  ensure(Number.isInteger(off), "whole minutes");
  const trueNow = tS + 60 * E;
  let c = tS;
  for (let i = 0; i < E / 12; i++) c += 720 + sg2 * gd / 2;
  ensure(c === trueNow + off, "half-day simulation mismatch");
  const ans = amPm(trueNow + off);
  const wrong = [trueNow - off, trueNow + off + 10, trueNow + off - 10, trueNow + off + gd, trueNow + off - gd, trueNow + off + 5].map(amPm);
  const q = strQ(rng, { topic: TOPIC8, stem: `A watch ${word2} ${gd} minutes in a day (24 hours). It is set right at ${amPm(tS)}. What will it show when the correct time is ${amPm(trueNow)}, ${E} hours later?`, correct: ans, wrong, why: `Error in ${E} hours = ${gd} \xD7 ${E}/24 = ${f(Math.abs(off))} minutes ${gains ? "fast" : "slow"}.
The watch shows ${amPm(trueNow)} ${gains ? "+" : "\u2212"} ${f(Math.abs(off))} min = ${ans}.` });
  return withShortcut4(q, ans, `Rate: ${gd} min per 24 h, so in ${E} h the error is ${gd} \xD7 ${E}/24 = ${f(Math.abs(off))} min.`, `The watch is ${gains ? "fast" : "slow"}: ${amPm(trueNow)} ${gains ? "+" : "\u2212"} ${f(Math.abs(off))} min = ${ans}.`);
}
function gainLoss(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  const gains = rng.chance(0.5);
  const word2 = gains ? "gains" : "loses";
  if (form === 0) {
    const g = rng.pick([2, 3, 4, 5, 6, 10, 12, 15, 20]);
    const k = rng.pick([1, 1, 2, 3]);
    const target2 = 60 * k;
    const hours = target2 / g;
    need(Number.isInteger(hours), "not whole");
    let err = 0;
    let hrs = 0;
    while (err < target2) {
      err += g;
      hrs++;
    }
    ensure(hrs === hours, "gain-loss hours mismatch");
    const q2 = nq(rng, TOPIC8, `A clock ${word2} ${g} minutes every hour. After how many hours will it be exactly ${k === 1 ? "one hour" : `${k} hours`} ${gains ? "ahead of" : "behind"} the correct time?`, hours, [hours * 2, hours + 1, hours - 1 || 7, target2, k * g, hours / 2], `Error needed = ${target2} minutes; it grows ${g} minutes each hour.
Hours = ${target2}/${g} = ${hours}.`, { post: " hours" });
    return withShortcut4(q2, hours, `Error needed: ${k} hour${k > 1 ? "s" : ""} = ${target2} minutes.`, `Hours = ${target2} \xF7 ${g} = ${hours}.`);
  }
  if (form === 1) {
    const g = rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]);
    const hours = 720 / g;
    need(Number.isInteger(hours), "not whole");
    let err = 0;
    let hrs = 0;
    while (err < 720) {
      err += g;
      hrs++;
    }
    ensure(hrs === hours, "correct-again mismatch");
    const inDays = hours % 24 === 0;
    const ans2 = inDays ? hours / 24 : hours;
    const q2 = nq(rng, TOPIC8, `A clock ${word2} ${g} minutes every hour and is correct at 12 noon today. After how many ${inDays ? "days" : "hours"} will it next show the correct time again?`, ans2, [ans2 * 2, ans2 + 1, ans2 - 1 || 5, inDays ? hours : hours / 24, ans2 / 2], `A clock shows the correct time again when its error is 12 hours = 720 minutes.
Hours = 720/${g} = ${hours}${inDays ? `, which is ${hours}/24 = ${ans2} days` : ""}.`, { post: inDays ? " days" : " hours" });
    return withShortcut4(q2, ans2, `It is right again when the error reaches 12 hours = 720 minutes.`, `Hours = 720 \xF7 ${g} = ${hours}.`, inDays ? `Days = ${hours} \xF7 24 = ${ans2}.` : `Answer: ${hours} hours.`);
  }
  if (form === 2) {
    const g = rng.int(1, 12);
    const h = rng.pick([2, 3, 4, 5, 6, 8, 12]);
    const days2 = rng.int(2, 14);
    const total2 = g * 24 * days2 / h;
    let sim = F(0);
    for (let i = 0; i < days2 * 24; i++) sim = fadd(sim, F(g, h));
    ensure(sim.n * 1 === Math.round(total2 * sim.d), "gain in days mismatch");
    const q2 = nq(rng, TOPIC8, `A clock ${word2} ${g} minutes in ${h} hours. How many minutes will it ${gains ? "gain" : "lose"} in ${days2} days?`, total2, [g * days2 * 24 / (h * 2), g * days2, g * days2 * h, total2 + g, total2 - g > 0 ? total2 - g : total2 + 2 * g], `${days2} days = ${days2 * 24} hours. Rate = ${g}/${h} minutes per hour.
Total = ${days2 * 24} \xD7 ${g}/${h} = ${f(total2)} minutes.`, { post: " minutes" });
    return withShortcut4(q2, total2, `${days2} days = ${days2} \xD7 24 = ${days2 * 24} hours.`, `Per hour it ${gains ? "gains" : "loses"} ${g}/${h} min, so total = ${days2 * 24} \xD7 ${g} \xF7 ${h} = ${f(total2)} min.`);
  }
  const r = rng.int(1, 6);
  const span = rng.pick([6, 8, 9, 10, 12]);
  const j = rng.int(1, span - 1);
  const slow = r * j;
  const fast = r * (span - j);
  const t1 = 60 * rng.int(5, 11);
  let right = -1;
  for (let hr = 0; hr <= span; hr++) if (-slow + r * hr === 0) right = hr;
  ensure(right === j, "right-time mismatch");
  const ans = amPm(t1 + 60 * j);
  const wrong = [t1 + 60 * (span - j), t1 + 60 * j + 60, t1 + 60 * j - 60, t1 + 30 * span, t1 + 60 * j + 30, t1 + 60 * Math.round(slow * span / (slow + fast)) + 60].map(amPm);
  const q = strQ(rng, { topic: TOPIC8, stem: `A clock is ${slow} minutes slow at ${amPm(t1)} and ${fast} minutes fast at ${amPm(t1 + 60 * span)} on the same day. At what time did it show the correct time?`, correct: ans, wrong, why: `In ${span} hours the error changes from ${slow} slow to ${fast} fast: a change of ${slow + fast} minutes, i.e. ${(slow + fast) / span} minutes per hour.
It becomes right after ${slow}/${(slow + fast) / span} = ${j} hours, i.e. at ${ans}.` });
  return withShortcut4(q, ans, `Total change in error = ${slow} slow \u2192 ${fast} fast = ${slow} + ${fast} = ${slow + fast} min in ${span} hours.`, `Rate = ${slow + fast}/${span} = ${r} min per hour.`, `It is right after ${slow}/${r} = ${j} hours: ${amPm(t1)} + ${j} h = ${ans}.`);
}
function meetEvery(rng) {
  const M = rng.pick([62, 63, 64, 65, 66, 67, 68, 69]);
  const speed = fdiv(F(720), F(11 * M));
  const diff = fmul(F(1440), fsub(speed, F(1)));
  const gains = diff.n > 0;
  const abs = F(Math.abs(diff.n), diff.d);
  const cycles = fdiv(F(1440), F(M));
  const viaCycles = fsub(fmul(cycles, F(720, 11)), F(1440));
  ensure(viaCycles.n === diff.n && viaCycles.d === diff.d, "meeting-interval mismatch");
  const label = (x, g) => `${mixed(x)} min ${g ? "gain" : "loss"}`;
  const ans = label(abs, gains);
  const other = (mm) => {
    const s = fdiv(F(720), F(11 * mm));
    const df = fmul(F(1440), fsub(s, F(1)));
    return F(Math.abs(df.n), df.d);
  };
  const wrong = others(ans, [label(abs, !gains), label(other(M + 1), M + 1 <= 65), label(other(M - 1), M - 1 <= 65), label(other(M + 2), M + 2 <= 65), label(other(M - 2), M - 2 <= 65), label(fmul(abs, F(1, 2)), gains)]);
  const q = strQ(rng, { topic: TOPIC8, stem: `The minute hand and the hour hand of a faulty clock meet every ${M} minutes of correct time. How much does the clock gain or lose in 24 hours?`, correct: ans, wrong, why: `In a correct clock the hands meet every 720/11 = 65 5/11 minutes.
Here they meet every ${M} minutes of true time, which is ${M > 65 ? "longer" : "shorter"}, so the clock is ${gains ? "fast" : "slow"}.
Error in 24 hours = 1440 \xD7 (720/11 \u2212 ${M})/${M} = ${mixed(abs)} minutes.` });
  return withShortcut4(q, ans, `A correct clock: the hands meet every 720/11 = 65 5/11 min.`, `Here it takes ${M} true min: ${M > 65 ? `longer, so the clock loses` : `shorter, so the clock gains`}.`, `Error per day = 1440 \xD7 |720/11 \u2212 ${M}| \xF7 ${M}.`, `= 1440 \xD7 ${mixed(F(Math.abs(720 - 11 * M), 11))} \xF7 ${M} = ${mixed(abs)} min.`, `Answer: ${ans}.`);
}
function mirrorImage(rng) {
  const t = 60 * rng.int(0, 11) + rng.int(0, 59);
  const toImage = rng.chance(0.5);
  const image = (720 - t) % 720;
  const hourAng = t / 2;
  const minAng = t % 60 * 6;
  const flip = (a) => ((360 - a) % 360 + 360) % 360;
  ensure(Math.round(flip(hourAng) * 2) % 720 === image % 720 && Math.abs(flip(minAng) / 6 - image % 60) < 1e-9, "mirror image mismatch");
  need(image !== t % 720, "the mirror image is the same time");
  const given = face(t);
  const stem = toImage ? `What time will the mirror image of a clock show if the actual time is ${given}?` : `The mirror image of a clock shows ${given}. What is the actual time?`;
  const ans = face(image);
  const e = (x) => face(x);
  const wrong = [e(720 - t + 60), e(720 - t - 60), e(360 - t), e(720 - t + 30), e(720 - t - 30), e(t + 360), e(720 - t + 10), e(720 - t + 20)];
  const q = strQ(rng, { topic: TOPIC8, stem, correct: ans, wrong, why: `The mirror image and the actual time add up to 12:00 (or 12 hours more).
12:00 \u2212 ${given} = ${ans}.` });
  const hh = Math.floor(t / 60);
  const m = t % 60;
  const lines = [`Mirror image: actual time + image time = 12:00 (11:60 when minutes are involved).`];
  const top = m === 0 ? 12 : 11;
  const rh = ((top - hh) % 12 + 12) % 12;
  const rm = m === 0 ? 0 : 60 - m;
  ensure(`${rh || 12}:${pad2(rm)}` === ans, "mirror working mismatch");
  const wraps = top - hh < 0 || top - hh === 0 && m !== 0 ? " (counting round the 12-hour face)" : "";
  if (m === 0) lines.push(`12:00 \u2212 ${hh || 12}:00 = ${ans}${wraps}.`);
  else lines.push(`Write 12:00 as ${top}:60: ${top}:60 \u2212 ${hh}:${pad2(m)} = ${rh || 12}:${pad2(rm)}${wraps}.`);
  lines.push(`Answer: ${ans}.`);
  return withShortcut4(q, ans, ...lines);
}
function strikes(rng) {
  const form = rng.int(0, 2);
  if (form === 0) {
    const half = rng.chance(0.4);
    const day = rng.chance(0.5);
    const per12 = 78 + (half ? 12 : 0);
    const total2 = day ? 2 * per12 : per12;
    let sim = 0;
    for (let hr = 0; hr < (day ? 24 : 12); hr++) sim += hr % 12 || 12;
    if (half) sim += day ? 24 : 12;
    ensure(sim === total2, "strikes total mismatch");
    const q2 = nq(rng, TOPIC8, `A clock strikes once at 1 o'clock, twice at 2 o'clock, and so on up to 12 times at 12 o'clock${half ? ", and once at every half hour" : ""}. How many times does it strike in ${day ? "a full day (24 hours)" : "12 hours"}?`, total2, [total2 + 12, total2 - 12, total2 / 2, day ? 78 : 156, 2 * total2, total2 + 1], `1 + 2 + \u2026 + 12 = 12 \xD7 13/2 = 78${half ? ", plus 12 single strikes at the half hours = " + per12 : ""}.
${day ? `In 24 hours: 2 \xD7 ${per12} = ${total2}.` : `Total = ${total2}.`}`, { none: null });
    return withShortcut4(q2, total2, `Hourly strikes: 1 + 2 + \u2026 + 12 = 12 \xD7 13/2 = 78.`, half ? `Half-hours add 12 single strikes: 78 + 12 = ${per12}.` : `That is the total for 12 hours.`, day ? `A day has two such spells: 2 \xD7 ${per12} = ${total2}.` : `Answer: ${total2}.`);
  }
  if (form === 1) {
    const h1 = rng.int(1, 8);
    const h2 = rng.int(h1 + 2, 12);
    const total2 = (h1 + h2) * (h2 - h1 + 1) / 2;
    let sim = 0;
    for (let h = h1; h <= h2; h++) sim += h;
    ensure(sim === total2, "strikes between mismatch");
    const q2 = nq(rng, TOPIC8, `A clock strikes the number of the hour at every o'clock. How many times does it strike from ${h1} o'clock to ${h2} o'clock, both included?`, total2, [total2 + h1, total2 - h2, total2 + h2, total2 - 1, (h1 + h2) * (h2 - h1)], `It strikes ${h1} + ${h1 + 1} + \u2026 + ${h2} times: ${h2 - h1 + 1} terms, average ${(h1 + h2) / 2}.
Total = ${h2 - h1 + 1} \xD7 ${(h1 + h2) / 2} = ${total2}.`, { none: null });
    return withShortcut4(q2, total2, `Strikes are h1 + (h1+1) + \u2026 + h2: an arithmetic progression with ${h2 - h1 + 1} terms.`, `Sum = number of terms \xD7 (first + last)/2 = ${h2 - h1 + 1} \xD7 (${h1} + ${h2})/2.`, `= ${h2 - h1 + 1} \xD7 ${(h1 + h2) / 2} = ${total2}.`);
  }
  const n = rng.int(3, 10);
  const mm = rng.int(2, 12);
  need(mm !== n, "same number");
  const gap = rng.int(1, 6);
  const T2 = gap * (n - 1);
  const ans = gap * (mm - 1);
  const times = Array.from({ length: mm }, (_, i) => i * gap);
  ensure(times[mm - 1] - times[0] === ans && gap * (n - 1) === T2, "strike duration mismatch");
  const q = nq(rng, TOPIC8, `A clock takes ${T2} seconds to strike ${n} times. How long will it take to strike ${mm} times?`, ans, [T2 * mm / n, T2 + mm - n, ans + gap, ans - gap > 0 ? ans - gap : ans + 2, T2 * (mm - 1) / n], `${n} strikes have ${n - 1} gaps, so each gap = ${T2}/${n - 1} = ${gap} seconds.
${mm} strikes have ${mm - 1} gaps: ${mm - 1} \xD7 ${gap} = ${ans} seconds.`, { post: " seconds" });
  return withShortcut4(q, ans, `${n} strikes make ${n - 1} gaps, so one gap = ${T2} \xF7 ${n - 1} = ${gap} s.`, `${mm} strikes make ${mm - 1} gaps: ${mm - 1} \xD7 ${gap} = ${ans} s.`);
}
var CLOCK_TEMPLATES = [
  { name: "ck2-angle", gen: angleBetween },
  { name: "ck2-moved", gen: (r) => movedBy(r) },
  { name: "ck2-count", gen: countTimes },
  { name: "ck2-atangle", gen: timeForAngle },
  { name: "ck2-faulty", gen: faultyShows },
  { name: "ck2-gainloss", gen: gainLoss },
  { name: "ck2-meetevery", gen: (r) => meetEvery(r) },
  { name: "ck2-mirror", gen: (r) => mirrorImage(r) },
  { name: "ck2-strikes", gen: (r) => strikes(r) }
];

// src/lib/arithmetic/groups/surdsClocksDS.ts
var OPTIONS = [
  "The data in statement I alone are sufficient to answer the question, while the data in statement II alone are not sufficient.",
  "The data in statement II alone are sufficient to answer the question, while the data in statement I alone are not sufficient.",
  "The data in either statement I alone or statement II alone are sufficient to answer the question.",
  "The data in both statements I and II together are necessary to answer the question.",
  "The data even in both statements I and II together are not sufficient to answer the question."
];
var fr2 = (x) => typeof x === "number" ? F(x) : x;
var dot = (c, v) => c.reduce((s, x, i) => s + x * v[i], 0);
var lin = (text, eq, coefs, rhs) => ({ text, eq, row: coefs.map((c) => F(c)), rhs: F(rhs), ok: (v) => dot(coefs, v) === rhs });
function qLin(text, label, coefs, k = 0, show) {
  const n = coefs.map(fr2);
  return { text, label, n, n0: F(k), m: coefs.map(() => F(0)), m0: F(1), show, val: (v) => n.reduce((s, c, i) => fadd(s, fmul(c, F(v[i]))), F(k)) };
}
function qRatio(text, label, num, den, show) {
  return { text, label, n: num.map((c) => F(c)), n0: F(0), m: den.map((c) => F(c)), m0: F(0), show, val: (v) => F(dot(num, v), dot(den, v)) };
}
var asRatio = (f2) => `${f2.n} : ${f2.d}`;
function rank(rows) {
  const m = rows.map((r) => r.slice());
  const cols = m.length ? m[0].length : 0;
  let rk = 0;
  for (let c = 0; c < cols && rk < m.length; c++) {
    let p = -1;
    for (let r = rk; r < m.length; r++)
      if (m[r][c].n !== 0) {
        p = r;
        break;
      }
    if (p < 0) continue;
    [m[rk], m[p]] = [m[p], m[rk]];
    for (let r = 0; r < m.length; r++) {
      if (r === rk || m[r][c].n === 0) continue;
      const k = fdiv(m[r][c], m[rk][c]);
      m[r] = m[r].map((x, j) => fsub(x, fmul(k, m[rk][j])));
    }
    rk++;
  }
  return rk;
}
function fixes(rows, q, q0) {
  const form = q.n.map((x, i) => fsub(x, fmul(q0, q.m[i])));
  return rank(rows) === rank([...rows, form]);
}
function bruteForce(story, s1, s2, q) {
  const mk = () => ({ seen: /* @__PURE__ */ new Map() });
  const out = { I: mk(), II: mk(), both: mk() };
  const vals = Array.from({ length: story.max }, (_, i) => story.step * (i + 1));
  const dims = story.vars.length;
  const v = new Array(dims).fill(0);
  const note = (f2) => {
    if (f2.seen.size >= 3) return;
    let val;
    try {
      val = q.val(v);
    } catch {
      return;
    }
    const key = `${val.n}/${val.d}`;
    if (!f2.seen.has(key)) f2.seen.set(key, { v: v.slice(), val });
  };
  const rec = (i) => {
    if (i === dims) {
      const a = s1.ok(v);
      const b = s2.ok(v);
      if (a) note(out.I);
      if (b) note(out.II);
      if (a && b) note(out.both);
      return;
    }
    for (const x of vals) {
      v[i] = x;
      rec(i + 1);
    }
  };
  rec(0);
  return out;
}
function outcomeOf(dI, dII, dBoth) {
  if (dI && dII) return 2;
  if (dI) return 0;
  if (dII) return 1;
  return dBoth ? 3 : 4;
}
function build(rng, story) {
  const target2 = rng.int(0, 4);
  const tq = story.queries;
  let chosen = null;
  for (let i = 0; i < 150 && !chosen; i++) {
    const [s12, s22] = rng.sample(story.stmts, 2);
    const q2 = rng.pick(tq);
    const num = q2.n.reduce((s, c, j) => fadd(s, fmul(c, story.algTruth[j])), q2.n0);
    const den = q2.m.reduce((s, c, j) => fadd(s, fmul(c, story.algTruth[j])), q2.m0);
    const q02 = fdiv(num, den);
    if (!feq(q02, q2.val(story.truth))) throw new Error(`SELF-CHECK FAILED: query "${q2.label}" differs between the two ways of computing it`);
    for (const s of [s12, s22]) {
      ensure(s.ok(story.truth) && feq(s.rhs, s.row.reduce((a, c, j) => fadd(a, fmul(c, story.algTruth[j])), F(0))), `statement "${s.text}" is not true of the hidden numbers`);
    }
    const dI2 = fixes([s12.row], q2, q02);
    const dII2 = fixes([s22.row], q2, q02);
    const dB2 = fixes([s12.row, s22.row], q2, q02);
    if (outcomeOf(dI2, dII2, dB2) === target2) chosen = { s1: s12, s2: s22, q: q2, q0: q02, dI: dI2, dII: dII2, dB: dB2 };
  }
  need(chosen, "no pair gives that outcome");
  const { s1, s2, q, q0, dI, dII, dB } = chosen;
  const bf = bruteForce(story, s1, s2, q);
  const verdict = (found, byAlgebra, label) => {
    if (byAlgebra) ensure(found.seen.size === 1, `brute force disagrees: ${label} should fix "${q.label}"`);
    else need(found.seen.size >= 2, "grid too small to show the ambiguity");
  };
  verdict(bf.I, dI, "statement I");
  verdict(bf.II, dII, "statement II");
  verdict(bf.both, dB, "both statements");
  ensure(bf.both.seen.size >= 1, "no solution for both statements");
  const ans = outcomeOf(dI, dII, dB);
  const show = q.show ?? fracText;
  const shown = show(q0);
  const stem = `${q.text}
I. ${s1.text}
II. ${s2.text}`;
  const example = (f2) => {
    const [a, b] = [...f2.seen.values()];
    return `${story.fmtVars(a.v)} gives ${show(a.val)}, but ${story.fmtVars(b.v)} gives ${show(b.val)}`;
  };
  const part = (name, st, fixed, f2) => fixed ? `${name} (${st.eq}) fixes the answer: ${q.label} = ${shown}.` : `${name} (${st.eq}) is not enough: ${example(f2)}.`;
  const why = [part("Statement I", s1, dI, bf.I), part("Statement II", s2, dII, bf.II), dI || dII ? "" : dB ? `Together, ${s1.eq} and ${s2.eq} fix the answer: ${q.label} = ${shown}.` : `Even together they leave it open: ${example(bf.both)}.`, `So the correct choice is: ${OPTIONS[ans]}`].filter(Boolean).join("\n");
  const lines = [`Each statement is one equation in the unknowns ${story.vars.join(", ")}; it is enough only if it pins down ${q.label}.`, `I: ${s1.eq} \u2192 ${dI ? "fixes it" : "leaves it open"}.`, `II: ${s2.eq} \u2192 ${dII ? "fixes it" : "leaves it open"}.`];
  if (!dI && !dII) lines.push(`I and II together: ${s1.eq} and ${s2.eq} \u2192 ${dB ? "enough equations, so it is fixed" : "still not enough to fix it"}.`);
  lines.push(`Answer: ${OPTIONS[ans]}`);
  return withShortcut4(fixedQ(TOPIC8, stem, OPTIONS, ans, why), OPTIONS[ans], ...lines);
}
function twoNames(rng) {
  for (let i = 0; i < 40; i++) {
    const [a, b] = pickNames(rng, 2);
    if (a[0] !== b[0]) return [a, b];
  }
  return ["Ramesh", "Suresh"];
}
var years = (n) => `${n} year${n === 1 ? "" : "s"}`;
function ageStory(rng, d) {
  const hard = d === "hard";
  const [na, nb] = twoNames(rng);
  const [ia, ib] = [na[0], nb[0]];
  const A = rng.int(10, hard ? 70 : 55);
  const B = rng.int(10, hard ? 70 : 55);
  need(A !== B && Math.abs(A - B) >= 2, "ages too close");
  const stmts = [];
  const n = rng.int(2, Math.min(A, B) - 2 > 10 ? 10 : Math.min(A, B) - 2);
  stmts.push(lin(`The sum of the present ages of ${na} and ${nb} is ${A + B} years.`, `${ia} + ${ib} = ${A + B}`, [1, 1], A + B));
  if ((A + B) % 2 === 0) stmts.push(lin(`The average of the present ages of ${na} and ${nb} is ${(A + B) / 2} years.`, `(${ia} + ${ib})/2 = ${(A + B) / 2}`, [1, 1], A + B));
  const older = A > B ? 0 : 1;
  const [no, ny] = older === 0 ? [na, nb] : [nb, na];
  const diff = Math.abs(A - B);
  stmts.push(lin(`${no} is ${years(diff)} older than ${ny}.`, `${no[0]} \u2212 ${ny[0]} = ${diff}`, older === 0 ? [1, -1] : [-1, 1], diff));
  const g = gcd(A, B);
  stmts.push(lin(`The ratio of the present ages of ${na} and ${nb} is ${A / g} : ${B / g}.`, `${ia} : ${ib} = ${A / g} : ${B / g}`, [B / g, -A / g], 0));
  if (A % B === 0 && A / B >= 2) stmts.push(lin(`${na}'s present age is ${A / B} times ${nb}'s present age.`, `${ia} = ${A / B}${ib}`, [1, -(A / B)], 0));
  if (B % A === 0 && B / A >= 2) stmts.push(lin(`${nb}'s present age is ${B / A} times ${na}'s present age.`, `${ib} = ${B / A}${ia}`, [-(B / A), 1], 0));
  {
    const g1 = gcd(A - n, B - n);
    const [p, q] = [(A - n) / g1, (B - n) / g1];
    stmts.push(lin(`${years(n)} ago, the ratio of the ages of ${na} and ${nb} was ${p} : ${q}.`, `(${ia} \u2212 ${n}) : (${ib} \u2212 ${n}) = ${p} : ${q}`, [q, -p], n * (q - p)));
    const g2 = gcd(A + n, B + n);
    const [p2, q2] = [(A + n) / g2, (B + n) / g2];
    stmts.push(lin(`After ${years(n)}, the ratio of the ages of ${na} and ${nb} will be ${p2} : ${q2}.`, `(${ia} + ${n}) : (${ib} + ${n}) = ${p2} : ${q2}`, [q2, -p2], n * (p2 - q2)));
    stmts.push(lin(`After ${years(n)}, the sum of their ages will be ${A + B + 2 * n} years.`, `(${ia} + ${n}) + (${ib} + ${n}) = ${A + B + 2 * n}`, [1, 1], A + B));
  }
  stmts.push(lin(`${na}'s present age is ${A} years.`, `${ia} = ${A}`, [1, 0], A));
  stmts.push(lin(`${nb} will be ${B + n} years old after ${years(n)}.`, `${ib} + ${n} = ${B + n}`, [0, 1], B));
  for (const m of [2, 3]) {
    if (A - m * B > 0) stmts.push(lin(`${na}'s age is ${years(A - m * B)} more than ${m === 2 ? "twice" : "three times"} ${nb}'s age.`, `${ia} = ${m}${ib} + ${A - m * B}`, [1, -m], A - m * B));
    if (B - m * A > 0) stmts.push(lin(`${nb}'s age is ${years(B - m * A)} more than ${m === 2 ? "twice" : "three times"} ${na}'s age.`, `${ib} = ${m}${ia} + ${B - m * A}`, [-m, 1], B - m * A));
  }
  if (100 * B % A === 0 && 100 * B / A !== 100 && 100 * B / A <= 300) stmts.push(lin(`${nb}'s present age is ${100 * B / A}% of ${na}'s present age.`, `${ib} = ${100 * B / A}% of ${ia}`, [-(100 * B) / A, 100], 0));
  if (100 * A % B === 0 && 100 * A / B !== 100 && 100 * A / B <= 300) stmts.push(lin(`${na}'s present age is ${100 * A / B}% of ${nb}'s present age.`, `${ia} = ${100 * A / B}% of ${ib}`, [100, -(100 * A) / B], 0));
  const queries = [
    qLin(`What is the present age of ${na}?`, `${na}'s present age`, [1, 0]),
    qLin(`What is the present age of ${nb}?`, `${nb}'s present age`, [0, 1]),
    qLin(`What is the sum of the present ages of ${na} and ${nb}?`, `the sum of the ages`, [1, 1]),
    qLin(`By how many years is ${no} older than ${ny}?`, `the age difference`, older === 0 ? [1, -1] : [-1, 1]),
    qLin(`What will be ${na}'s age after ${years(n)}?`, `${na}'s age after ${years(n)}`, [1, 0], n),
    qLin(`What was ${nb}'s age ${years(n)} ago?`, `${nb}'s age ${years(n)} ago`, [0, 1], -n),
    qRatio(`What is the ratio of the present ages of ${na} and ${nb}?`, `the ratio of the ages`, [1, 0], [0, 1], asRatio)
  ];
  return { vars: [ia, ib], truth: [A, B], algTruth: [F(A), F(B)], step: 1, max: 130, stmts, queries, fmtVars: (v) => `${ia} = ${v[0]}, ${ib} = ${v[1]}` };
}
function numberStory(rng, d) {
  const hard = d === "hard";
  const X = rng.int(4, hard ? 90 : 60);
  const Y = rng.int(4, hard ? 90 : 60);
  need(X !== Y, "same numbers");
  const stmts = [];
  stmts.push(lin(`The sum of X and Y is ${X + Y}.`, `X + Y = ${X + Y}`, [1, 1], X + Y));
  if ((X + Y) % 2 === 0) stmts.push(lin(`The average of X and Y is ${(X + Y) / 2}.`, `(X + Y)/2 = ${(X + Y) / 2}`, [1, 1], X + Y));
  const bigger = X > Y ? 0 : 1;
  stmts.push(lin(`${bigger === 0 ? "X" : "Y"} is ${Math.abs(X - Y)} more than ${bigger === 0 ? "Y" : "X"}.`, `${bigger === 0 ? "X \u2212 Y" : "Y \u2212 X"} = ${Math.abs(X - Y)}`, bigger === 0 ? [1, -1] : [-1, 1], Math.abs(X - Y)));
  const g = gcd(X, Y);
  stmts.push(lin(`X and Y are in the ratio ${X / g} : ${Y / g}.`, `X : Y = ${X / g} : ${Y / g}`, [Y / g, -X / g], 0));
  if (X % Y === 0 && X / Y >= 2) stmts.push(lin(`X is ${X / Y} times Y.`, `X = ${X / Y}Y`, [1, -(X / Y)], 0));
  if (Y % X === 0 && Y / X >= 2) stmts.push(lin(`Y is ${Y / X} times X.`, `Y = ${Y / X}X`, [-(Y / X), 1], 0));
  for (const c of [2, 3, 4]) {
    stmts.push(lin(`X + ${c}Y = ${X + c * Y}.`, `X + ${c}Y = ${X + c * Y}`, [1, c], X + c * Y));
    if (c * Y < 2 * X) stmts.push(lin(`Twice X exceeds ${c} times Y by ${2 * X - c * Y}.`, `2X \u2212 ${c}Y = ${2 * X - c * Y}`, [2, -c], 2 * X - c * Y));
  }
  if (100 * (X - Y) % Y === 0 && X > Y) stmts.push(lin(`X is ${100 * (X - Y) / Y}% more than Y.`, `X = Y + ${100 * (X - Y) / Y}% of Y`, [100, -(100 + 100 * (X - Y) / Y)], 0));
  if (100 * (Y - X) % X === 0 && Y > X) stmts.push(lin(`Y is ${100 * (Y - X) / X}% more than X.`, `Y = X + ${100 * (Y - X) / X}% of X`, [-(100 + 100 * (Y - X) / X), 100], 0));
  stmts.push(lin(`The value of X is ${X}.`, `X = ${X}`, [1, 0], X));
  stmts.push(lin(`The value of ${Y > 9 ? "Y" : "Y"} is ${Y}.`, `Y = ${Y}`, [0, 1], Y));
  const a = rng.int(1, 4);
  const b = rng.int(1, 4);
  const intro = "X and Y are two positive numbers. ";
  const queries = [
    qLin(`${intro}What is the value of X?`, "X", [1, 0]),
    qLin(`${intro}What is the value of Y?`, "Y", [0, 1]),
    qLin(`${intro}What is the value of X + Y?`, "X + Y", [1, 1]),
    qLin(`${intro}What is the value of ${bigger === 0 ? "X \u2212 Y" : "Y \u2212 X"}?`, "the difference", bigger === 0 ? [1, -1] : [-1, 1]),
    qLin(`${intro}What is the value of ${a === 1 ? "" : a}X + ${b === 1 ? "" : b}Y?`, `${a === 1 ? "" : a}X + ${b === 1 ? "" : b}Y`, [a, b]),
    qRatio(`${intro}What is the ratio of X to Y?`, "X : Y", [1, 0], [0, 1], asRatio),
    qRatio(`${intro}X is what percent of Y?`, "X as a percent of Y", [100, 0], [0, 1])
  ];
  return { vars: ["X", "Y"], truth: [X, Y], algTruth: [F(X), F(Y)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `X = ${v[0]}, Y = ${v[1]}` };
}
function classStory(rng, d) {
  const hard = d === "hard";
  const Bo = rng.int(10, hard ? 80 : 60);
  const G = rng.int(10, hard ? 80 : 60);
  need(Bo !== G, "equal numbers");
  const T2 = Bo + G;
  const stmts = [];
  stmts.push(lin(`There are ${T2} students in the class.`, `B + G = ${T2}`, [1, 1], T2));
  const g = gcd(Bo, G);
  stmts.push(lin(`The ratio of boys to girls in the class is ${Bo / g} : ${G / g}.`, `B : G = ${Bo / g} : ${G / g}`, [G / g, -Bo / g], 0));
  stmts.push(lin(`${Bo > G ? "Boys" : "Girls"} outnumber ${Bo > G ? "girls" : "boys"} by ${Math.abs(Bo - G)}.`, `${Bo > G ? "B \u2212 G" : "G \u2212 B"} = ${Math.abs(Bo - G)}`, Bo > G ? [1, -1] : [-1, 1], Math.abs(Bo - G)));
  if (100 * G % Bo === 0 && 100 * G / Bo !== 100 && 100 * G / Bo <= 300) stmts.push(lin(`The number of girls is ${100 * G / Bo}% of the number of boys.`, `G = ${100 * G / Bo}% of B`, [-(100 * G) / Bo, 100], 0));
  if (100 * Bo % G === 0 && 100 * Bo / G !== 100 && 100 * Bo / G <= 300) stmts.push(lin(`The number of boys is ${100 * Bo / G}% of the number of girls.`, `B = ${100 * Bo / G}% of G`, [100, -(100 * Bo) / G], 0));
  if (100 * G % T2 === 0) stmts.push(lin(`${100 * G / T2}% of the students in the class are girls.`, `G = ${100 * G / T2}% of (B + G)`, [100 * G / T2, -(100 - 100 * G / T2)], 0));
  const n = rng.int(2, 9);
  if (Bo > n) {
    const g1 = gcd(Bo - n, G);
    const [p, q] = [(Bo - n) / g1, G / g1];
    stmts.push(lin(`If ${n} boys leave the class, the ratio of boys to girls becomes ${p} : ${q}.`, `(B \u2212 ${n}) : G = ${p} : ${q}`, [q, -p], q * n));
  }
  {
    const g2 = gcd(Bo, G + n);
    const [p, q] = [Bo / g2, (G + n) / g2];
    stmts.push(lin(`If ${n} more girls join the class, the ratio of boys to girls becomes ${p} : ${q}.`, `B : (G + ${n}) = ${p} : ${q}`, [q, -p], p * n));
  }
  stmts.push(lin(`The number of boys in the class is ${Bo}.`, `B = ${Bo}`, [1, 0], Bo));
  stmts.push(lin(`The class has ${G} girls.`, `G = ${G}`, [0, 1], G));
  const queries = [
    qLin("How many boys are there in the class?", "the number of boys", [1, 0]),
    qLin("How many girls are there in the class?", "the number of girls", [0, 1]),
    qLin("How many students are there in the class?", "the total number of students", [1, 1]),
    qLin(`What is the difference between the number of ${Bo > G ? "boys and girls" : "girls and boys"} in the class?`, "the difference", Bo > G ? [1, -1] : [-1, 1]),
    qRatio("What is the ratio of boys to girls in the class?", "B : G", [1, 0], [0, 1], asRatio),
    qRatio("What percent of the students in the class are girls?", "the percentage of girls", [0, 100], [1, 1])
  ];
  return { vars: ["B", "G"], truth: [Bo, G], algTruth: [F(Bo), F(G)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `B = ${v[0]}, G = ${v[1]}` };
}
function mixtureStory(rng, d) {
  const hard = d === "hard";
  const M = rng.int(6, hard ? 90 : 60);
  const W = rng.int(6, hard ? 90 : 60);
  need(M !== W, "equal quantities");
  const T2 = M + W;
  const stmts = [];
  stmts.push(lin(`The mixture has ${T2} litres in all.`, `M + W = ${T2}`, [1, 1], T2));
  const g = gcd(M, W);
  stmts.push(lin(`The ratio of milk to water in the mixture is ${M / g} : ${W / g}.`, `M : W = ${M / g} : ${W / g}`, [W / g, -M / g], 0));
  stmts.push(lin(`There ${M > W ? "is" : "are"} ${Math.abs(M - W)} litres ${M > W ? "more milk than water" : "more water than milk"}.`, `${M > W ? "M \u2212 W" : "W \u2212 M"} = ${Math.abs(M - W)}`, M > W ? [1, -1] : [-1, 1], Math.abs(M - W)));
  if (100 * M % T2 === 0) stmts.push(lin(`Milk makes up ${100 * M / T2}% of the mixture.`, `M = ${100 * M / T2}% of (M + W)`, [100 - 100 * M / T2, -(100 * M) / T2], 0));
  const n = rng.int(2, 12);
  {
    const g2 = gcd(M, W + n);
    const [p, q] = [M / g2, (W + n) / g2];
    stmts.push(lin(`If ${n} litres of water are added, the ratio of milk to water becomes ${p} : ${q}.`, `M : (W + ${n}) = ${p} : ${q}`, [q, -p], p * n));
  }
  if (W > n) {
    const g3 = gcd(M, W - n);
    const [p, q] = [M / g3, (W - n) / g3];
    stmts.push(lin(`If ${n} litres of water are taken out, the ratio of milk to water becomes ${p} : ${q}.`, `M : (W \u2212 ${n}) = ${p} : ${q}`, [q, -p], -p * n));
  }
  stmts.push(lin(`The quantity of milk in the mixture is ${M} litres.`, `M = ${M}`, [1, 0], M));
  stmts.push(lin(`The quantity of water in the mixture is ${W} litres.`, `W = ${W}`, [0, 1], W));
  const queries = [
    qLin("How many litres of milk are there in the mixture?", "the milk", [1, 0]),
    qLin("How many litres of water are there in the mixture?", "the water", [0, 1]),
    qLin("What is the total quantity of the mixture (in litres)?", "the total", [1, 1]),
    qRatio("What is the ratio of milk to water in the mixture?", "M : W", [1, 0], [0, 1], asRatio),
    qRatio("What percent of the mixture is milk?", "the percentage of milk", [100, 0], [1, 1])
  ];
  const tp = rng.int(1, 4);
  const tq = rng.int(2, 6);
  const gt = gcd(tp, tq);
  if (tq * M % tp === 0 && tq * M / tp - W > 0 && tq * M / tp - W <= 200) {
    queries.push(qLin(`How many litres of water must be added to the mixture to make the ratio of milk to water ${tp / gt} : ${tq / gt}?`, "the water to be added", [F(tq / gt, tp / gt), -1]));
  }
  return { vars: ["M", "W"], truth: [M, W], algTruth: [F(M), F(W)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `M = ${v[0]}, W = ${v[1]}` };
}
function profitStory(rng, d) {
  const hard = d === "hard";
  const CP = 20 * rng.int(3, hard ? 20 : 15);
  const mk = rng.pick([20, 25, 30, 40, 50, 60, 75, 80, 100]);
  const disc = rng.pick([5, 10, 15, 20, 25]);
  need(CP * (100 + mk) % 100 === 0, "marked price not whole");
  const MP = CP * (100 + mk) / 100;
  need(MP * (100 - disc) % 100 === 0, "selling price not whole");
  const SP = MP * (100 - disc) / 100;
  need(MP % 20 === 0 && SP % 20 === 0 && SP > CP && MP <= 880, "prices off the grid");
  const profit = SP - CP;
  const stmts = [];
  stmts.push(lin(`The cost price of the article is \u20B9${CP}.`, `CP = ${CP}`, [1, 0, 0], CP));
  stmts.push(lin(`The marked price of the article is \u20B9${MP}.`, `MP = ${MP}`, [0, 1, 0], MP));
  stmts.push(lin(`The article was sold for \u20B9${SP}.`, `SP = ${SP}`, [0, 0, 1], SP));
  stmts.push(lin(`The shopkeeper marked the article ${mk}% above its cost price.`, `MP = CP \xD7 ${100 + mk}/100`, [-(100 + mk), 100, 0], 0));
  stmts.push(lin(`A discount of ${disc}% was given on the marked price.`, `SP = MP \xD7 ${100 - disc}/100`, [0, -(100 - disc), 100], 0));
  stmts.push(lin(`The profit made on the sale was \u20B9${profit}.`, `SP \u2212 CP = ${profit}`, [-1, 0, 1], profit));
  if (100 * profit % CP === 0) stmts.push(lin(`The profit percent on the sale was ${100 * profit / CP}%.`, `SP = CP \xD7 ${100 + 100 * profit / CP}/100`, [-(100 + 100 * profit / CP), 0, 100], 0));
  stmts.push(lin(`The discount given was \u20B9${MP - SP}.`, `MP \u2212 SP = ${MP - SP}`, [0, 1, -1], MP - SP));
  const queries = [
    qLin("What is the cost price of the article?", "the cost price", [1, 0, 0]),
    qLin("What is the marked price of the article?", "the marked price", [0, 1, 0]),
    qLin("What is the selling price of the article?", "the selling price", [0, 0, 1]),
    qLin("What is the profit made on the article?", "the profit", [-1, 0, 1]),
    qRatio("What is the profit percent on the article?", "the profit percent", [-100, 0, 100], [1, 0, 0]),
    qRatio("What is the rate of discount given on the article?", "the discount percent", [0, 100, -100], [0, 1, 0])
  ];
  return { vars: ["CP", "MP", "SP"], truth: [CP, MP, SP], algTruth: [F(CP), F(MP), F(SP)], step: 20, max: 44, stmts, queries, fmtVars: (v) => `CP = \u20B9${v[0]}, MP = \u20B9${v[1]}, SP = \u20B9${v[2]}` };
}
function workStory(rng, d) {
  const hard = d === "hard";
  const three2 = rng.chance(hard ? 0.6 : 0.25);
  const k = three2 ? 3 : 2;
  const [n1, n2] = twoNames(rng);
  const names = three2 ? ["A", "B", "C"] : [n1, n2];
  const POOL = three2 ? [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45] : [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60, 72, 90];
  const days2 = rng.sample(POOL, k);
  const rate = days2.map((x) => F(1, x));
  const e = (...idx) => Array.from({ length: k }, (_, i) => F(idx.includes(i) ? 1 : 0));
  const stmts = [];
  const tName = (i) => names[i];
  days2.forEach((a, i) => stmts.push({ text: `${tName(i)} alone can complete the work in ${a} days.`, eq: `rate of ${tName(i)} = 1/${a} per day`, row: e(i), rhs: F(1, a), ok: (v) => v[i] === a }));
  for (let i = 0; i < k; i++)
    for (let j = i + 1; j < k; j++) {
      const T2 = fdiv(F(days2[i] * days2[j]), F(days2[i] + days2[j]));
      if (T2.d <= 4)
        stmts.push({ text: `${tName(i)} and ${tName(j)} together can complete the work in ${mixed(T2)} days.`, eq: `rate of ${tName(i)} + rate of ${tName(j)} = 1/${fracText(T2)}`, row: e(i, j), rhs: F(T2.d, T2.n), ok: (v) => v[i] * v[j] * T2.d === T2.n * (v[i] + v[j]) });
      for (const [x, y] of [[i, j], [j, i]]) {
        if (days2[y] % days2[x] === 0 && days2[y] / days2[x] >= 2) {
          const r = days2[y] / days2[x];
          stmts.push({ text: `${tName(x)} is ${r} times as efficient as ${tName(y)}.`, eq: `rate of ${tName(x)} = ${r} \xD7 rate of ${tName(y)}`, row: e(x).map((c, idx) => idx === y ? F(-r) : c), rhs: F(0), ok: (v) => v[y] === r * v[x] });
        }
      }
      const g = gcd(days2[i], days2[j]);
      const [p, q] = [days2[i] / g, days2[j] / g];
      stmts.push({ text: `The times taken by ${tName(i)} and ${tName(j)} to complete the work alone are in the ratio ${p} : ${q}.`, eq: `time ${tName(i)} : time ${tName(j)} = ${p} : ${q}`, row: e().map((_, idx) => idx === i ? F(p) : idx === j ? F(-q) : F(0)), rhs: F(0), ok: (v) => q * v[i] === p * v[j] });
    }
  if (three2) {
    const [a, b, c] = days2;
    const T2 = fdiv(F(a * b * c), F(a * b + b * c + a * c));
    if (T2.d <= 4) stmts.push({ text: `A, B and C together can complete the work in ${mixed(T2)} days.`, eq: `rate A + rate B + rate C = 1/${fracText(T2)}`, row: e(0, 1, 2), rhs: F(T2.d, T2.n), ok: (v) => v[0] * v[1] * v[2] * T2.d === T2.n * (v[0] * v[1] + v[1] * v[2] + v[0] * v[2]) });
  }
  const recip = (text, label, idx, val) => ({ text, label, n: e().map(() => F(0)), n0: F(1), m: e(...idx), m0: F(0), val });
  const queries = days2.map((_, i) => recip(`In how many days can ${tName(i)} alone complete the work?`, `the days ${tName(i)} needs alone`, [i], (v) => F(v[i])));
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) queries.push(recip(`In how many days can ${tName(i)} and ${tName(j)} together complete the work?`, `the days ${tName(i)} and ${tName(j)} need together`, [i, j], (v) => F(v[i] * v[j], v[i] + v[j])));
  if (three2) queries.push(recip("In how many days can A, B and C together complete the work?", "the days all three need together", [0, 1, 2], (v) => F(v[0] * v[1] * v[2], v[0] * v[1] + v[1] * v[2] + v[0] * v[2])));
  return {
    vars: names.map((n) => `${n} (days alone)`),
    truth: days2,
    algTruth: rate,
    step: 1,
    max: three2 ? 46 : 100,
    stmts,
    queries,
    fmtVars: (v) => names.map((n, i) => `${n} alone ${v[i]} days`).join(", ")
  };
}
function boatStory(rng, d) {
  const hard = d === "hard";
  const s = rng.int(1, hard ? 12 : 9);
  const b = rng.int(s + 2, hard ? 36 : 28);
  const dn = b + s;
  const up = b - s;
  const stmts = [];
  stmts.push(lin(`The speed of the boat downstream is ${dn} km/h.`, `B + S = ${dn}`, [1, 1], dn));
  stmts.push(lin(`The speed of the boat upstream is ${up} km/h.`, `B \u2212 S = ${up}`, [1, -1], up));
  const t1 = rng.int(2, 5);
  stmts.push(lin(`The boat covers ${dn * t1} km downstream in ${t1} hours.`, `B + S = ${dn * t1}/${t1}`, [1, 1], dn));
  const t2 = rng.int(2, 5);
  stmts.push(lin(`The boat takes ${t2} hours to cover ${up * t2} km upstream.`, `B \u2212 S = ${up * t2}/${t2}`, [1, -1], up));
  stmts.push(lin(`The speed of the stream is ${s} km/h.`, `S = ${s}`, [0, 1], s));
  stmts.push(lin(`The speed of the boat in still water is ${b} km/h.`, `B = ${b}`, [1, 0], b));
  if (b % s === 0 && b / s >= 2) stmts.push(lin(`The speed of the boat in still water is ${b / s} times the speed of the stream.`, `B = ${b / s}S`, [1, -(b / s)], 0));
  const g = gcd(b, s);
  stmts.push(lin(`The speed of the boat in still water and the speed of the stream are in the ratio ${b / g} : ${s / g}.`, `B : S = ${b / g} : ${s / g}`, [s / g, -b / g], 0));
  const g2 = gcd(up, dn);
  stmts.push(lin(`The ratio of the upstream speed to the downstream speed of the boat is ${up / g2} : ${dn / g2}.`, `(B \u2212 S) : (B + S) = ${up / g2} : ${dn / g2}`, [dn / g2 - up / g2, -(dn / g2 + up / g2)].map((x) => x), 0));
  const Dd = dn * rng.int(1, 3);
  const Du = up * rng.int(1, 3);
  const recip = (text, label, m, num, val) => ({ text, label, n: [F(0), F(0)], n0: F(num), m: m.map((x) => F(x)), m0: F(0), val });
  const queries = [
    qLin("What is the speed of the boat in still water (in km/h)?", "the still-water speed", [1, 0]),
    qLin("What is the speed of the stream (in km/h)?", "the stream speed", [0, 1]),
    qLin("What is the downstream speed of the boat (in km/h)?", "the downstream speed", [1, 1]),
    qLin("What is the upstream speed of the boat (in km/h)?", "the upstream speed", [1, -1]),
    recip(`How long will the boat take to cover ${Dd} km downstream (in hours)?`, "the downstream time", [1, 1], Dd, (v) => F(Dd, v[0] + v[1])),
    recip(`How long will the boat take to cover ${Du} km upstream (in hours)?`, "the upstream time", [1, -1], Du, (v) => F(Du, v[0] - v[1]))
  ];
  return { vars: ["B", "S"], truth: [b, s], algTruth: [F(b), F(s)], step: 1, max: 120, stmts, queries, fmtVars: (v) => `B = ${v[0]} km/h, S = ${v[1]} km/h` };
}
function carStory(rng, d) {
  const hard = d === "hard";
  const [na, nb] = twoNames(rng);
  const [ia, ib] = [na[0], nb[0]];
  const u = rng.int(20, hard ? 95 : 80);
  const w = rng.int(20, hard ? 95 : 80);
  need(u !== w && Math.abs(u - w) >= 2, "speeds too close");
  const stmts = [];
  const g = gcd(u, w);
  stmts.push(lin(`The ratio of the speeds of ${na} and ${nb} is ${u / g} : ${w / g}.`, `${ia} : ${ib} = ${u / g} : ${w / g}`, [w / g, -u / g], 0));
  const fast = u > w ? 0 : 1;
  const [nf, ns] = fast === 0 ? [na, nb] : [nb, na];
  stmts.push(lin(`${nf} travels ${Math.abs(u - w)} km/h faster than ${ns}.`, `${nf[0]} \u2212 ${ns[0]} = ${Math.abs(u - w)}`, fast === 0 ? [1, -1] : [-1, 1], Math.abs(u - w)));
  stmts.push(lin(`The sum of the speeds of ${na} and ${nb} is ${u + w} km/h.`, `${ia} + ${ib} = ${u + w}`, [1, 1], u + w));
  const t1 = rng.int(2, 6);
  stmts.push(lin(`Starting together from two places ${(u + w) * t1} km apart and travelling towards each other, ${na} and ${nb} meet after ${t1} hours.`, `${ia} + ${ib} = ${(u + w) * t1}/${t1}`, [1, 1], u + w));
  const t2 = rng.int(2, 8);
  stmts.push(lin(`${nf}, starting ${Math.abs(u - w) * t2} km behind ${ns} on the same road, catches up with ${ns} after ${t2} hours.`, `${nf[0]} \u2212 ${ns[0]} = ${Math.abs(u - w) * t2}/${t2}`, fast === 0 ? [1, -1] : [-1, 1], Math.abs(u - w)));
  const t3 = rng.int(2, 5);
  stmts.push(lin(`${na} covers ${u * t3} km in ${t3} hours.`, `${ia} = ${u * t3}/${t3}`, [1, 0], u));
  const t4 = rng.int(2, 5);
  stmts.push(lin(`${nb} covers ${w * t4} km in ${t4} hours.`, `${ib} = ${w * t4}/${t4}`, [0, 1], w));
  if (u % w === 0 && u / w >= 2) stmts.push(lin(`${na}'s speed is ${u / w} times ${nb}'s speed.`, `${ia} = ${u / w}${ib}`, [1, -(u / w)], 0));
  if (w % u === 0 && w / u >= 2) stmts.push(lin(`${nb}'s speed is ${w / u} times ${na}'s speed.`, `${ib} = ${w / u}${ia}`, [-(w / u), 1], 0));
  const Da = u * rng.int(2, 5);
  const Db = w * rng.int(2, 5);
  const recip = (text, label, m, num, val) => ({ text, label, n: [F(0), F(0)], n0: F(num), m: m.map((x) => F(x)), m0: F(0), val });
  const queries = [
    qLin(`What is the speed of ${na} (in km/h)?`, `${na}'s speed`, [1, 0]),
    qLin(`What is the speed of ${nb} (in km/h)?`, `${nb}'s speed`, [0, 1]),
    qLin(`What is the sum of the speeds of ${na} and ${nb} (in km/h)?`, "the sum of the speeds", [1, 1]),
    qLin(`By how many km/h is ${nf} faster than ${ns}?`, "the speed difference", fast === 0 ? [1, -1] : [-1, 1]),
    recip(`How long will ${na} take to cover ${Da} km (in hours)?`, `${na}'s time`, [1, 0], Da, (v) => F(Da, v[0])),
    recip(`How long will ${nb} take to cover ${Db} km (in hours)?`, `${nb}'s time`, [0, 1], Db, (v) => F(Db, v[1])),
    qRatio(`What is the ratio of the speed of ${na} to the speed of ${nb}?`, "the ratio of the speeds", [1, 0], [0, 1], asRatio)
  ];
  return { vars: [ia, ib], truth: [u, w], algTruth: [F(u), F(w)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `${ia} = ${v[0]} km/h, ${ib} = ${v[1]} km/h` };
}
var mkTpl = (name, story) => ({ name, gen: (rng, d) => build(rng, story(rng, d)) });
var DS_TEMPLATES = [
  mkTpl("ds2-age", ageStory),
  mkTpl("ds2-number", numberStory),
  mkTpl("ds2-class", classStory),
  mkTpl("ds2-mixture", mixtureStory),
  mkTpl("ds2-profit", profitStory),
  mkTpl("ds2-work", workStory),
  mkTpl("ds2-boat", boatStory),
  mkTpl("ds2-cars", carStory)
];

// src/lib/arithmetic/groups/surdsClocksSurds.ts
function normTerms(terms) {
  const m = /* @__PURE__ */ new Map();
  for (const [c, n] of terms) {
    const [s, r] = sqfree(n);
    m.set(r, (m.get(r) ?? 0) + c * s);
  }
  return [...m.entries()].filter(([, c]) => c !== 0).map(([r, c]) => [c, r]);
}
function surdStr(terms) {
  const t = normTerms(terms);
  if (!t.length) return "0";
  return t.map(([c, r], i) => {
    const a = Math.abs(c);
    const body = r === 1 ? `${a}` : a === 1 ? `\u221A${r}` : `${a}\u221A${r}`;
    return i === 0 ? c < 0 ? `\u2212${body}` : body : `${c < 0 ? "\u2212" : "+"} ${body}`;
  }).join(" ");
}
var surdVal = (terms) => terms.reduce((s, [c, n]) => s + c * Math.sqrt(n), 0);
var rtStr = (n) => isSquare2(n) ? String(Math.round(Math.sqrt(n))) : `\u221A${n}`;
var rt = (n, a) => n === 2 ? `\u221A${a}` : n === 3 ? `\xB3\u221A${a}` : `${a}^(1/${n})`;
function surdWrongs(terms, correct) {
  const out = [];
  terms.forEach((t, i) => {
    const swap = (nt) => terms.map((x, j) => j === i ? nt : x);
    for (const dc of [-2, -1, 1, 2]) if (t[0] + dc !== 0) out.push(surdStr(swap([t[0] + dc, t[1]])));
    out.push(surdStr(swap([-t[0], t[1]])));
    if (t[1] !== 1) {
      for (const dr of [-1, 1, 2]) if (t[1] + dr > 1) out.push(surdStr(swap([t[0], t[1] + dr])));
    }
  });
  return others(correct, out);
}
function fracWrongs(f2, extra = []) {
  const tries = [
    () => F(f2.n + 1, f2.d),
    () => F(f2.n - 1, f2.d),
    () => F(f2.n, f2.d + 1),
    () => F(f2.n, f2.d - 1),
    () => F(f2.d, f2.n),
    () => F(f2.n * 2, f2.d),
    () => F(f2.n, f2.d * 2),
    () => F(f2.n + 2, f2.d),
    () => F(f2.n, f2.d + 2)
  ];
  const out = [];
  for (const x of extra) out.push(fracText(x));
  for (const t of tries) {
    try {
      out.push(fracText(t()));
    } catch {
    }
  }
  return others(fracText(f2), out);
}
var big = (b, e) => BigInt(b) ** BigInt(e);
function laws(rng, d) {
  const hard = d === "hard";
  const b = rng.pick([2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const form = rng.int(0, hard ? 5 : 3);
  let text = "";
  let E = 0;
  let direct2 = 0n;
  let lines = [];
  if (form === 0) {
    const m = rng.int(2, 9);
    const n = rng.int(2, 9);
    const p = rng.int(1, m + n - 1);
    E = m + n - p;
    direct2 = big(b, m) * big(b, n) / big(b, p);
    text = `(${b}^${m} \xD7 ${b}^${n}) \xF7 ${b}^${p}`;
    lines = [`Same base: multiply \u2192 add the powers, divide \u2192 subtract them.`, `${b}^(${m} + ${n} \u2212 ${p}) = ${b}^${m + n - p}.`];
  } else if (form === 1) {
    const m = rng.int(2, 5);
    const n = rng.int(2, 4);
    const p = rng.int(1, m * n - 1);
    E = m * n - p;
    direct2 = big(b, m * n) / big(b, p);
    text = `(${b}^${m})^${n} \xF7 ${b}^${p}`;
    lines = [`Power of a power: multiply the indices. (${b}^${m})^${n} = ${b}^${m * n}.`, `Then divide: ${b}^(${m * n} \u2212 ${p}) = ${b}^${E}.`];
  } else if (form === 2) {
    const [a, c] = rng.pick([[2, 5], [4, 25], [2, 3], [3, 4], [5, 6], [2, 7], [3, 5], [8, 125], [5, 4]]);
    const m = rng.int(2, 6);
    need(Math.pow(a * c, m) <= 2e6, "too big");
    const val2 = Math.pow(a * c, m);
    ensure(BigInt(a) ** BigInt(m) * BigInt(c) ** BigInt(m) === BigInt(val2), "equal powers mismatch");
    return withShortcut4(
      nq(rng, TOPIC8, `Find the value of ${a}^${m} \xD7 ${c}^${m}.`, val2, [Math.pow(a, m) + Math.pow(c, m), Math.pow(a * c, m + 1), Math.pow(a * c, m - 1), val2 * 2, val2 + a * c], `Same index: ${a}^${m} \xD7 ${c}^${m} = (${a} \xD7 ${c})^${m} = ${a * c}^${m} = ${val2}.`),
      val2,
      `Same index, different bases: a^m \xD7 b^m = (ab)^m.`,
      `${a} \xD7 ${c} = ${a * c}, so the value is ${a * c}^${m}.`,
      `${a * c}^${m} = ${f(val2)}.`
    );
  } else if (form === 3) {
    const m = rng.int(2, 6);
    const n = rng.int(2, 6);
    const p = rng.int(2, 6);
    const q2 = rng.int(1, m + n + p - 1);
    E = m + n + p - q2;
    direct2 = big(b, m) * big(b, n) * big(b, p) / big(b, q2);
    text = `(${b}^${m} \xD7 ${b}^${n} \xD7 ${b}^${p}) \xF7 ${b}^${q2}`;
    lines = [`Add the powers on top and subtract the power below.`, `${b}^(${m} + ${n} + ${p} \u2212 ${q2}) = ${b}^${E}.`];
  } else if (form === 4) {
    const m = rng.int(2, 4);
    const n = rng.int(2, 3);
    const p = rng.int(1, 6);
    const q2 = rng.int(1, 3);
    const r = rng.int(1, 3);
    E = m * n + p - q2 * r;
    need(E >= 1, "index not positive");
    direct2 = big(b, m * n) * big(b, p) / big(b, q2 * r);
    text = `(${b}^${m})^${n} \xD7 ${b}^${p} \xF7 (${b}^${q2})^${r}`;
    lines = [`Power of a power: multiply the indices: ${m} \xD7 ${n} = ${m * n} and ${q2} \xD7 ${r} = ${q2 * r}.`, `${b}^(${m * n} + ${p} \u2212 ${q2 * r}) = ${b}^${E}.`];
  } else {
    const m = rng.int(2, 6);
    const n = rng.int(1, 4);
    const p = rng.int(3, 8);
    const q2 = rng.int(1, 4);
    E = m - n + p - q2;
    need(E >= 1, "index not positive");
    direct2 = big(b, m) * big(b, p) / (big(b, n) * big(b, q2));
    text = `${b}^${m} \xF7 ${b}^${n} \xD7 ${b}^${p} \xF7 ${b}^${q2}`;
    lines = [`Multiply \u2192 add the powers, divide \u2192 subtract: ${m} \u2212 ${n} + ${p} \u2212 ${q2} = ${E}.`, `So it is ${b}^${E}.`];
  }
  need(E >= 1 && Math.pow(b, E) <= 1e6, "value out of range");
  const val = b ** E;
  ensure(direct2 === BigInt(val), "laws of indices mismatch");
  const wrong = [b ** (E + 1), b ** (E - 1), b ** (E + 2), b ** Math.max(1, E - 2), val * 2, val + b];
  const q = nq(rng, TOPIC8, `Find the value of ${text}.`, val, wrong, `${text} = ${b}^${E} = ${val}.`);
  return withShortcut4(q, val, ...lines, `${b}^${E} = ${f(val)}.`);
}
function negPow(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, hard ? 3 : 2);
  const ppow = (b, e2) => e2 >= 0 ? F(b ** e2) : F(1, b ** -e2);
  if (form === 0) {
    const [p2, q2] = rng.pick([[2, 3], [3, 2], [1, 2], [2, 5], [3, 4], [4, 3], [5, 2], [1, 3], [3, 5], [5, 3], [2, 1], [3, 1]]);
    const n = rng.int(2, hard ? 4 : 3);
    const ans2 = F(q2 ** n, p2 ** n);
    ensure(Math.abs(Math.pow(p2 / q2, -n) - q2 ** n / p2 ** n) < 1e-9, "negative power mismatch");
    const text2 = `(${p2}/${q2})^(\u2212${n})`;
    const wrong2 = fracWrongs(ans2, [F(p2 ** n, q2 ** n), F(-(q2 ** n), p2 ** n), F(q2 * n, p2), F(q2 ** n, p2), F(q2, p2 ** n)]);
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text2}.`, correct: fracText(ans2), wrong: wrong2, why: `A negative power turns the fraction upside down: (${p2}/${q2})^(\u2212${n}) = (${q2}/${p2})^${n} = ${q2 ** n}/${p2 ** n} = ${fracText(ans2)}.` });
    return withShortcut4(qs2, fracText(ans2), `Negative index: flip the fraction and make the index positive.`, `(${p2}/${q2})^(\u2212${n}) = (${q2}/${p2})^${n}.`, `${q2}^${n}/${p2}^${n} = ${q2 ** n}/${p2 ** n} = ${fracText(ans2)}.`);
  }
  if (form === 1) {
    const b = rng.pick([2, 3, 4, 5, 10]);
    const k = rng.int(1, 3);
    const j = rng.int(1, 3);
    const c = rng.pick([2, 3, 5, 6, 7]);
    const text2 = `${c}^0 + ${b}^(\u2212${k}) + ${b}^${j}`;
    const ans2 = fadd(fadd(F(1), ppow(b, -k)), ppow(b, j));
    ensure(Math.abs(1 + Math.pow(b, -k) + Math.pow(b, j) - ans2.n / ans2.d) < 1e-9, "sum with negative power mismatch");
    const wrong2 = fracWrongs(ans2, [fsub(fadd(F(1), ppow(b, j)), ppow(b, -k)), fadd(F(c), fadd(ppow(b, -k), ppow(b, j))), F(1 + b ** j - k, 1), fadd(F(1), F(b ** j - k * b))]);
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text2}.`, correct: fracText(ans2), wrong: wrong2, why: `${c}^0 = 1, ${b}^(\u2212${k}) = 1/${b ** k}, ${b}^${j} = ${b ** j}.
Sum = 1 + 1/${b ** k} + ${b ** j} = ${fracText(ans2)}.` });
    return withShortcut4(qs2, fracText(ans2), `Anything^0 = 1, and a^(\u2212n) = 1/a^n.`, `${c}^0 = 1, ${b}^(\u2212${k}) = 1/${b ** k}, ${b}^${j} = ${b ** j}.`, `1 + ${b ** j} + 1/${b ** k} = ${fracText(ans2)}.`);
  }
  if (form === 2) {
    const b = rng.pick([2, 3, 5, 10]);
    const m = rng.int(1, 5);
    const n = rng.int(1, 5);
    const p2 = rng.int(1, 5);
    const E = -m + n + p2;
    need(E !== 0 && Math.abs(E) <= 6, "index unsuitable");
    const text2 = `${b}^(\u2212${m}) \xD7 ${b}^${n} \xF7 ${b}^(\u2212${p2})`;
    const ans2 = ppow(b, E);
    ensure(Math.abs(Math.pow(b, -m) * Math.pow(b, n) / Math.pow(b, -p2) - ans2.n / ans2.d) < 1e-9, "index law mismatch");
    const wrong2 = fracWrongs(ans2, [ppow(b, -m + n - p2), ppow(b, m + n + p2), ppow(b, E + 1), ppow(b, E - 1), ppow(b, -E)]);
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text2}.`, correct: fracText(ans2), wrong: wrong2, why: `Add the indices when multiplying and subtract when dividing: \u2212${m} + ${n} \u2212 (\u2212${p2}) = ${E}.
${b}^${minus(E)} = ${fracText(ans2)}.` });
    return withShortcut4(qs2, fracText(ans2), `Multiply \u2192 add indices; divide \u2192 subtract (and minus a minus is plus).`, `Index = \u2212${m} + ${n} \u2212 (\u2212${p2}) = ${minus(E)}.`, `${b}^${minus(E)} = ${fracText(ans2)}.`);
  }
  const [p, q] = rng.pick([[2, 3], [3, 2], [3, 4], [2, 5], [4, 5]]);
  const a = rng.int(1, 3);
  const b2 = rng.int(1, 3);
  const text = `(${p}/${q})^(\u2212${a}) \xD7 (${q}/${p})^(\u2212${b2})`;
  const e = -a + b2;
  need(e !== 0, "cancels");
  const ans = e > 0 ? F(p ** e, q ** e) : F(q ** -e, p ** -e);
  ensure(Math.abs(Math.pow(p / q, -a) * Math.pow(q / p, -b2) - ans.n / ans.d) < 1e-9, "fraction powers mismatch");
  const wrong = fracWrongs(ans, [F(q ** (a + b2), p ** (a + b2)), F(p ** (a + b2), q ** (a + b2)), fdiv(F(1), ans)]);
  const qs = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `(${q}/${p})^(\u2212${b2}) = (${p}/${q})^${b2}, so the product is (${p}/${q})^(\u2212${a} + ${b2}) = (${p}/${q})^${minus(e)} = ${fracText(ans)}.` });
  return withShortcut4(qs, fracText(ans), `(${q}/${p})^(\u2212${b2}) is the same as (${p}/${q})^${b2}: both terms have one base.`, `Add the indices: \u2212${a} + ${b2} = ${minus(e)}.`, `(${p}/${q})^${minus(e)} = ${fracText(ans)}.`);
}
var FAMILIES = [
  [2, [2, 4, 8, 16, 32]],
  [3, [3, 9, 27, 81]],
  [5, [5, 25, 125]],
  [7, [7, 49]],
  [6, [6, 36]]
];
function solveX(rng, d) {
  if (rng.chance(d === "hard" ? 0.45 : 0.3)) {
    const a = rng.int(2, 5);
    const X = rng.int(1, 6);
    const p2 = rng.int(0, 3);
    const q2 = rng.int(0, 3);
    need(p2 !== q2, "same offsets");
    const plus = rng.chance(0.5);
    const K = plus ? a ** p2 + a ** q2 : a ** p2 - a ** q2;
    need(K > 0, "K not positive");
    const N = a ** X * K;
    need(N <= 2e5, "too big");
    let t = N / K;
    let found = 0;
    while (t > 1) {
      t /= a;
      found++;
    }
    ensure(t === 1 && found === X, "solve-x factor method mismatch");
    const hits2 = [];
    for (let x2 = -3; x2 <= 30; x2++) {
      const lhs = plus ? a ** (x2 + p2) + a ** (x2 + q2) : a ** (x2 + p2) - a ** (x2 + q2);
      if (Math.abs(lhs - N) < 1e-6) hits2.push(x2);
    }
    ensure(hits2.length === 1 && hits2[0] === X, "solve-x brute mismatch");
    const ex = (o) => o === 0 ? `${a}^x` : `${a}^(x+${o})`;
    const stem2 = `If ${ex(p2)} ${plus ? "+" : "\u2212"} ${ex(q2)} = ${N}, find the value of x.`;
    const sign = plus ? "+" : "\u2212";
    const qs2 = nq(rng, TOPIC8, stem2, X, [X + 1, X - 1, X + 2, p2 + q2, N / K, X * 2], `Take ${a}^x common: ${a}^x(${a}^${p2} ${sign} ${a}^${q2}) = ${N}.
${a}^x \xD7 ${K} = ${N}, so ${a}^x = ${N / K} = ${a}^${X}, giving x = ${X}.`);
    return withShortcut4(qs2, X, `Take ${a}^x common: ${a}^x \xD7 (${a ** p2} ${sign} ${a ** q2}) = ${N}.`, `${a}^x \xD7 ${K} = ${N} \u21D2 ${a}^x = ${N}/${K} = ${N / K}.`, `${N / K} = ${a}^${found}, so x = ${found}.`);
  }
  const [c, bases] = rng.pick(FAMILIES);
  const idx = rng.sample([...bases.keys()], 2);
  const [ei, ej] = [idx[0] + 1, idx[1] + 1];
  const [bi, bj] = [c ** ei, c ** ej];
  need(bases.includes(bi) && bases.includes(bj), "bases not in family");
  const x = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const p = rng.int(1, 4);
  const r = rng.int(1, 4);
  const q = rng.int(-6, 6);
  need(ei * p !== ej * r, "no unique solution");
  const num = ei * (p * x + q) - ej * r * x;
  need(num % ej === 0, "s not whole");
  const s = num / ej;
  need(Math.abs(s) <= 9, "s too big");
  const A1 = ei * p;
  const A0 = ei * q;
  const B1 = ej * r;
  const B0 = ej * s;
  const sol = (B0 - A0) / (A1 - B1);
  ensure(sol === x, "solve-x algebra mismatch");
  const hits = [];
  for (let xx = -80; xx <= 80; xx++) if (ei * (p * xx + q) === ej * (r * xx + s)) hits.push(xx);
  ensure(hits.length === 1 && hits[0] === x, "solve-x brute mismatch");
  const stem = `If ${bi}^(${linStr(p, q)}) = ${bj}^(${linStr(r, s)}), find the value of x.`;
  const qs = nq(rng, TOPIC8, stem, x, [-x, x + 1, x - 1, B0 - A0, (A0 - B0) / (A1 + B1) || 7, x * 2], `${bi} = ${c}^${ei} and ${bj} = ${c}^${ej}, so ${ei}(${linStr(p, q)}) = ${ej}(${linStr(r, s)}).
${linStr(A1, A0)} = ${linStr(B1, B0)} \u21D2 ${A1 - B1}x = ${B0 - A0} \u21D2 x = ${x}.`, { allowNeg: true });
  return withShortcut4(
    qs,
    x,
    `Same base ${c}: ${bi} = ${c}^${ei}, ${bj} = ${c}^${ej}.`,
    `Equal bases \u21D2 equal powers: ${ei}(${linStr(p, q)}) = ${ej}(${linStr(r, s)}), i.e. ${linStr(A1, A0)} = ${linStr(B1, B0)}.`,
    `Collect x: (${A1} \u2212 ${B1})x = ${B0} \u2212 (${A0}) \u21D2 ${A1 - B1}x = ${B0 - A0}.`,
    `x = ${B0 - A0}/${A1 - B1} = ${minus(sol)}.`
  );
}
function xyEq(rng) {
  const c = rng.pick([2, 3, 5]);
  if (rng.chance(0.3)) {
    const i = rng.int(1, 3);
    let j = rng.int(1, 4);
    if (j === i) j = i + 1;
    const [bi, bj] = [c ** i, c ** j];
    const g = gcd(i, j);
    const ans2 = ratioStr(j, i);
    const wrong = [ratioStr(i, j), ratioStr(bi, bj), ratioStr(j + 1, i), ratioStr(j, i + 1), ratioStr(i + j, j), ratioStr(j - 1 || 1, i + 1), ratioStr(i, j + 1)];
    const hits2 = [];
    for (let x = 1; x <= 40; x++) for (let y = 1; y <= 40; y++) if (i * x === j * y && gcd(x, y) === 1) hits2.push(`${x} : ${y}`);
    ensure(hits2.length === 1 && hits2[0] === ans2, "x:y brute mismatch");
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `If ${bi}^x = ${bj}^y, find the ratio x : y.`, correct: ans2, wrong, why: `${bi} = ${c}^${i} and ${bj} = ${c}^${j}, so ${c}^(${i}x) = ${c}^(${j}y).
${i}x = ${j}y, hence x : y = ${j / g} : ${i / g}.` });
    return withShortcut4(qs2, ans2, `Write both bases as powers of ${c}: ${bi} = ${c}^${i}, ${bj} = ${c}^${j}.`, `${i}x = ${j}y, so x : y = ${j} : ${i} (cross over).`, `Reduced: ${ans2}.`);
  }
  const k = rng.pick([2, 3, 4]);
  const base2 = c ** k;
  const X = rng.int(1, 12);
  const Y = rng.int(1, 8);
  const N = X + k * Y;
  const mode = rng.int(0, 2);
  let cond = "";
  let ask = rng.chance(0.5) ? "x" : "y";
  let ans = 0;
  let method = [];
  if (mode === 0) {
    cond = `x = ${X}`;
    ask = "y";
    ans = (N - X) / k;
    method = [`${c}^x \xD7 (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Put x = ${X}: ${k}y = ${N} \u2212 ${X} = ${N - X}.`, `y = ${N - X}/${k} = ${ans}.`];
  } else if (mode === 1) {
    cond = `x + y = ${X + Y}`;
    const T2 = X + Y;
    method = [`${c}^x \xD7 (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Subtract x + y = ${T2}: ${k - 1}y = ${N - T2}, so y = ${(N - T2) / (k - 1)}.`, ask === "y" ? `y = ${(N - T2) / (k - 1)}.` : `x = ${T2} \u2212 ${(N - T2) / (k - 1)} = ${T2 - (N - T2) / (k - 1)}.`];
    ans = ask === "y" ? (N - T2) / (k - 1) : T2 - (N - T2) / (k - 1);
  } else {
    need(X > Y, "x must exceed y");
    const D = X - Y;
    cond = `x \u2212 y = ${D}`;
    const yv = (N - D) / (k + 1);
    method = [`${c}^x \xD7 (${c}^${k})^y = ${c}^(x + ${k}y), so x + ${k}y = ${N}.`, `Subtract x \u2212 y = ${D}: ${k + 1}y = ${N - D}, so y = ${yv}.`, ask === "y" ? `y = ${yv}.` : `x = ${D} + ${yv} = ${D + yv}.`];
    ans = ask === "y" ? yv : D + yv;
  }
  ensure(Number.isInteger(ans) && ans === (ask === "x" ? X : Y), "xy algebra mismatch");
  const hits = [];
  for (let x = 0; x <= 60; x++)
    for (let y = 0; y <= 60; y++) {
      const eq1 = x + k * y === N;
      const eq2 = mode === 0 ? x === X : mode === 1 ? x + y === X + Y : x - y === X - Y;
      if (eq1 && eq2) hits.push([x, y]);
    }
  ensure(hits.length === 1 && hits[0][ask === "x" ? 0 : 1] === ans, "xy brute mismatch");
  const qs = nq(rng, TOPIC8, `If ${c}^x \xD7 ${base2}^y = ${c}^${N} and ${cond}, find the value of ${ask}.`, ans, [ans + 1, ans - 1, N - X, X + Y, ans * 2, X], `${base2} = ${c}^${k}, so ${c}^x \xD7 ${c}^(${k}y) = ${c}^${N} gives x + ${k}y = ${N}.
Solving with ${cond}: ${ask} = ${ans}.`);
  return withShortcut4(qs, ans, ...method);
}
function factorise(n) {
  const out = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}
function roots(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  if (form === 0) {
    const n = rng.pick([2, 2, 3, 3, 4, 5]);
    const r = n === 2 ? rng.int(12, 99) : n === 3 ? rng.int(5, 35) : n === 4 ? rng.int(3, 14) : rng.int(2, 9);
    const m = r ** n;
    const fs2 = factorise(m);
    need(fs2.every(([, e]) => e % n === 0), "factor mismatch");
    const viaFactors = fs2.reduce((a, [p, e]) => a * p ** (e / n), 1);
    ensure(viaFactors === r && Math.round(Math.pow(m, 1 / n)) === r, "root mismatch");
    const qs2 = nq(rng, TOPIC8, `Find the value of ${rt(n, m)}.`, r, [r + 1, r - 1, r + 10, r - 10 > 0 ? r - 10 : r + 3, m / n, r * 2], `${m} = ${fs2.map(([p, e]) => `${p}^${e}`).join(" \xD7 ")}, so the root is ${fs2.map(([p, e]) => `${p}^${e / n}`).join(" \xD7 ")} = ${r}.`);
    return withShortcut4(qs2, r, `Break ${f(m)} into prime factors: ${fs2.map(([p, e]) => `${p}^${e}`).join(" \xD7 ")}.`, `Divide every power by ${n}: ${fs2.map(([p, e]) => `${p}^${e / n}`).join(" \xD7 ")}.`, `Multiply: ${r}.`);
  }
  if (form === 1) {
    const n = rng.pick([2, 2, 3]);
    const primes = rng.sample([2, 3, 5, 7], rng.int(2, 3));
    const exps = primes.map(() => n * rng.int(1, n === 2 ? 4 : 2));
    const value = primes.reduce((a, p, i) => a * p ** (exps[i] / n), 1);
    const radicand = primes.reduce((a, p, i) => a * big(p, exps[i]), 1n);
    need(radicand <= 10n ** 12n, "radicand too big");
    ensure(BigInt(value) ** BigInt(n) === radicand, "factored root mismatch");
    const shown = primes.map((p, i) => `${p}^${exps[i]}`).join(" \xD7 ");
    const qs2 = nq(rng, TOPIC8, `Find the value of ${n === 2 ? "\u221A" : "\xB3\u221A"}(${shown}).`, value, [value * primes[0], value + primes[0], value - 1, value * 2, value / primes[0]], `Divide every index by ${n}: ${primes.map((p, i) => `${p}^${exps[i] / n}`).join(" \xD7 ")} = ${value}.`);
    return withShortcut4(qs2, value, `${n === 2 ? "Square" : "Cube"} root: halve${n === 2 ? "" : " (take a third of)"} each index.`, `${primes.map((p, i) => `${p}^${exps[i]} \u2192 ${p}^${exps[i] / n}`).join(", ")}.`, `${primes.map((p, i) => p ** (exps[i] / n)).join(" \xD7 ")} = ${value}.`);
  }
  if (form === 2) {
    const k = rng.int(2, 6);
    const N = k ** 6;
    ensure(Math.round(Math.sqrt(Math.cbrt(N))) === k, "nested root mismatch");
    const outerSquare = rng.chance(0.5);
    const text2 = outerSquare ? `\u221A(\xB3\u221A${N})` : `\xB3\u221A(\u221A${N})`;
    const qs2 = nq(rng, TOPIC8, `Find the value of ${text2}.`, k, [k * k, k + 1, k - 1 || 7, k ** 3, k * 2], `A cube root and a square root together make a sixth root. ${N} = ${k}^6, so the answer is ${k}.`);
    return withShortcut4(qs2, k, `A square root of a cube root is a 6th root (2 \xD7 3 = 6).`, `${f(N)} = ${k}^6.`, `6th root of ${k}^6 = ${k}.`);
  }
  if (form === 3) {
    const r = rng.int(2, 15);
    const c = rng.pick([2, 3, 5, 6, 7]);
    const total3 = r * r * c;
    const divs = [];
    for (let i = 1; i <= total3; i++) if (total3 % i === 0 && i !== 1 && i !== total3) divs.push(i);
    need(divs.length > 0, "no split");
    const a = rng.pick(divs);
    const b = total3 / a;
    need(a !== c && b !== c && a !== b, "awkward split");
    ensure(Math.abs(Math.sqrt(a) * Math.sqrt(b) / Math.sqrt(c) - r) < 1e-9, "surd product mismatch");
    const qs2 = nq(rng, TOPIC8, `Find the value of \u221A${a} \xD7 \u221A${b} \xF7 \u221A${c}.`, r, [r + 1, r - 1, a * b / c, r * c, r * 2], `\u221A${a} \xD7 \u221A${b} \xF7 \u221A${c} = \u221A(${a} \xD7 ${b} \xF7 ${c}) = \u221A${r * r} = ${r}.`);
    return withShortcut4(qs2, r, `Join the roots under one: \u221Aa \xD7 \u221Ab \xF7 \u221Ac = \u221A(ab/c).`, `${a} \xD7 ${b} \xF7 ${c} = ${r * r}.`, `\u221A${r * r} = ${r}.`);
  }
  const terms = [];
  const cnt = rng.int(3, 4);
  for (let i = 0; i < cnt; i++) {
    const n = rng.pick([2, 2, 3]);
    terms.push({ n, r: n === 2 ? rng.pick([4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 20]) : rng.int(2, 9), s: i === 0 || rng.chance(0.55) ? 1 : -1 });
  }
  const total2 = terms.reduce((s, t) => s + t.s * t.r, 0);
  need(total2 > 0 && total2 < 60, "sum unsuitable");
  const direct2 = terms.reduce((s, t) => s + t.s * Math.round(Math.pow(t.r ** t.n, 1 / t.n)), 0);
  ensure(direct2 === total2, "sum of roots mismatch");
  const text = terms.map((t, i) => `${i === 0 ? "" : t.s > 0 ? " + " : " \u2212 "}${rt(t.n, t.r ** t.n)}`).join("");
  const qs = nq(rng, TOPIC8, `Find the value of ${text}.`, total2, [total2 + 1, total2 - 1, total2 + 2, total2 - 2 > 0 ? total2 - 2 : total2 + 5, terms.reduce((s, t) => s + t.r, 0) + 1], `${terms.map((t) => `${rt(t.n, t.r ** t.n)} = ${t.r}`).join(", ")}.
So the value is ${terms.map((t, i) => `${i === 0 ? "" : t.s > 0 ? " + " : " \u2212 "}${t.r}`).join("")} = ${total2}.`);
  return withShortcut4(qs, total2, `Each root is a perfect power: ${terms.map((t) => `${rt(t.n, t.r ** t.n)} = ${t.r}`).join(", ")}.`, `Add and subtract: ${terms.map((t, i) => `${i === 0 ? "" : t.s > 0 ? " + " : " \u2212 "}${t.r}`).join("")} = ${total2}.`);
}
function simplifySurd(rng, d) {
  const form = rng.int(0, d === "hard" ? 3 : 2);
  if (form === 0) {
    const cube2 = rng.chance(0.3);
    if (cube2) {
      const a3 = rng.int(2, 9);
      const b3 = rng.pick([2, 3, 4, 5, 6, 7, 9, 10]);
      const N2 = a3 ** 3 * b3;
      const ans2 = `${a3}\xB7\xB3\u221A${b3}`;
      const wrong2 = [`${a3 + 1}\xB7\xB3\u221A${b3}`, `${a3 - 1}\xB7\xB3\u221A${b3}`, `${a3}\xB7\xB3\u221A${b3 + 1}`, `${a3 * b3}\xB7\xB3\u221A${b3}`, `${a3}\xB7\xB3\u221A${N2 / a3}`, `${b3}\xB7\xB3\u221A${a3}`, `${a3}\u221A${b3}`];
      const qs3 = strQ(rng, { topic: TOPIC8, stem: `Express \xB3\u221A${N2} in the simplest form a\xB7\xB3\u221Ab.`, correct: ans2, wrong: wrong2, why: `${N2} = ${a3 ** 3} \xD7 ${b3} = ${a3}\xB3 \xD7 ${b3}, so \xB3\u221A${N2} = ${a3} \xD7 \xB3\u221A${b3}.` });
      return withShortcut4(qs3, ans2, `Pull out the largest perfect cube factor of ${N2}.`, `${N2} = ${a3 ** 3} \xD7 ${b3} = ${a3}\xB3 \xD7 ${b3}.`, `\xB3\u221A${N2} = ${a3}\xB7\xB3\u221A${b3}.`);
    }
    const b2 = rng.pick([2, 3, 5, 6, 7, 10, 11, 13]);
    const a2 = rng.int(2, d === "hard" ? 14 : 9);
    const N = a2 * a2 * b2;
    const [c2, r2] = sqfree(N);
    ensure(c2 === a2 && r2 === b2, "sqfree mismatch");
    const ans = `${a2}\u221A${b2}`;
    const wrong = [`${a2 + 1}\u221A${b2}`, `${a2 - 1}\u221A${b2}`, `${a2}\u221A${b2 + 1}`, `${a2 * b2}\u221A${a2}`, `${b2}\u221A${a2}`, `${a2}\u221A${b2 * 2}`, `${a2 * 2}\u221A${b2}`];
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Express \u221A${N} in the simplest surd form a\u221Ab.`, correct: ans, wrong, why: `${N} = ${a2 * a2} \xD7 ${b2}, so \u221A${N} = \u221A${a2 * a2} \xD7 \u221A${b2} = ${ans}.` });
    return withShortcut4(qs2, ans, `Pull out the largest perfect-square factor of ${N}.`, `${N} = ${a2 * a2} \xD7 ${b2}.`, `\u221A${N} = \u221A${a2 * a2} \xD7 \u221A${b2} = ${ans}.`);
  }
  if (form === 1) {
    const b2 = rng.pick([2, 3, 5, 6, 7]);
    const cnt = rng.int(3, 4);
    const parts = [];
    for (let i = 0; i < cnt; i++) parts.push({ m: rng.pick([1, 1, 1, 2, 3]), a: rng.int(1, 7), s: i === 0 || rng.chance(0.5) ? 1 : -1 });
    const t = parts.reduce((s, p2) => s + p2.s * p2.m * p2.a, 0);
    need(t > 0 && t < 40, "total unsuitable");
    const terms = parts.map((p2) => [p2.s * p2.m, p2.a * p2.a * b2]);
    const text = parts.map((p2, i) => `${i === 0 ? "" : p2.s > 0 ? " + " : " \u2212 "}${p2.m === 1 ? "" : p2.m}\u221A${p2.a * p2.a * b2}`).join("");
    const ans = surdStr([[t, b2]]);
    ensure(Math.abs(surdVal(terms) - t * Math.sqrt(b2)) < 1e-9 && normTerms(terms).length === 1, "surd sum mismatch");
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Simplify ${text}.`, correct: ans, wrong: surdWrongs([[t, b2]], ans), why: `${parts.map((p2) => `${p2.m === 1 ? "" : p2.m}\u221A${p2.a * p2.a * b2} = ${p2.m * p2.a}\u221A${b2}`).join(", ")}.
Total = (${parts.map((p2, i) => `${i === 0 ? "" : p2.s > 0 ? " + " : " \u2212 "}${p2.m * p2.a}`).join("")})\u221A${b2} = ${ans}.` });
    return withShortcut4(qs2, ans, `Write every surd as (number)\u221A${b2}: ${parts.map((p2) => `${p2.m === 1 ? "" : p2.m}\u221A${p2.a * p2.a * b2} = ${p2.m * p2.a}\u221A${b2}`).join("; ")}.`, `Add the coefficients: ${parts.map((p2, i) => `${i === 0 ? "" : p2.s > 0 ? " + " : " \u2212 "}${p2.m * p2.a}`).join("")} = ${t}.`, `Answer: ${ans}.`);
  }
  const a = rng.pick([2, 3, 5, 6, 7, 10, 11, 13]);
  const b = rng.pick([2, 3, 5, 6, 7, 10, 11, 13]);
  need(a !== b, "same radicands");
  const [c, r] = sqfree(a * b);
  need(r > 1, "cross term rational");
  if (form === 2) {
    const plus = rng.chance(0.6);
    const terms = [[a + b, 1], [plus ? 2 * c : -2 * c, r]];
    const ans = surdStr(terms);
    const direct3 = plus ? (Math.sqrt(a) + Math.sqrt(b)) ** 2 : (Math.sqrt(a) - Math.sqrt(b)) ** 2;
    ensure(Math.abs(direct3 - surdVal(terms)) < 1e-9, "square of a surd sum mismatch");
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Simplify (\u221A${a} ${plus ? "+" : "\u2212"} \u221A${b})\xB2.`, correct: ans, wrong: [...surdWrongs(terms, ans), surdStr([[a + b, 1], [plus ? -2 * c : 2 * c, r]]), surdStr([[a + b, 1]]), surdStr([[a * b, 1]])], why: `(\u221A${a} ${plus ? "+" : "\u2212"} \u221A${b})\xB2 = ${a} + ${b} ${plus ? "+" : "\u2212"} 2\u221A${a * b} = ${ans}.` });
    return withShortcut4(qs2, ans, `(x ${plus ? "+" : "\u2212"} y)\xB2 = x\xB2 + y\xB2 ${plus ? "+" : "\u2212"} 2xy with x = \u221A${a}, y = \u221A${b}.`, `x\xB2 + y\xB2 = ${a} + ${b} = ${a + b}; 2xy = 2\u221A${a * b}${c > 1 ? ` = ${2 * c}\u221A${r}` : ""}.`, `Answer: ${ans}.`);
  }
  const p = rng.int(2, 5);
  const sq = p * p * a - b;
  need(sq > 0, "difference not positive");
  const direct2 = (p * Math.sqrt(a)) ** 2 - Math.sqrt(b) ** 2;
  ensure(Math.abs(direct2 - sq) < 1e-9, "difference of squares mismatch");
  const qs = nq(rng, TOPIC8, `Find the value of (${p}\u221A${a} + \u221A${b})(${p}\u221A${a} \u2212 \u221A${b}).`, sq, [sq + 2 * b, p * a - b, p * p * a + b, p * p * a * b, sq - 1], `(x + y)(x \u2212 y) = x\xB2 \u2212 y\xB2 = (${p}\u221A${a})\xB2 \u2212 (\u221A${b})\xB2 = ${p * p * a} \u2212 ${b} = ${sq}.`);
  return withShortcut4(qs, sq, `(x + y)(x \u2212 y) = x\xB2 \u2212 y\xB2, so the surds vanish.`, `x\xB2 = (${p}\u221A${a})\xB2 = ${p * p} \xD7 ${a} = ${p * p * a}; y\xB2 = ${b}.`, `${p * p * a} \u2212 ${b} = ${sq}.`);
}
function rationalise(rng, d) {
  const form = rng.int(0, d === "hard" ? 4 : 3);
  const pool = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15];
  if (form === 0) {
    const a2 = rng.pick(pool);
    const b2 = rng.pick(pool);
    need(a2 > b2 && !(isSquare2(a2) && isSquare2(b2)), "unsuitable radicands");
    const dd2 = a2 - b2;
    const m = rng.int(1, 4);
    const k = m * dd2;
    need(k <= 40, "numerator too big");
    const plus = rng.chance(0.55);
    const terms2 = [[m, a2], [plus ? -m : m, b2]];
    const direct3 = k / (Math.sqrt(a2) + (plus ? 1 : -1) * Math.sqrt(b2));
    ensure(Math.abs(direct3 - surdVal(terms2)) < 1e-9, "rationalise mismatch");
    const ans2 = surdStr(terms2);
    const den = `${rtStr(a2)} ${plus ? "+" : "\u2212"} ${rtStr(b2)}`;
    const wrong2 = [...surdWrongs(terms2, ans2), surdStr([[k, a2], [plus ? -k : k, b2]]), surdStr([[1, a2], [plus ? -1 : 1, b2]])];
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Rationalise the denominator and simplify: ${k}/(${den}).`, correct: ans2, wrong: wrong2, why: `Multiply top and bottom by the conjugate ${rtStr(a2)} ${plus ? "\u2212" : "+"} ${rtStr(b2)}: denominator = ${a2} \u2212 ${b2} = ${dd2}.
${k}(${rtStr(a2)} ${plus ? "\u2212" : "+"} ${rtStr(b2)})/${dd2} = ${ans2}.` });
    return withShortcut4(qs2, ans2, `Multiply by the conjugate: (\u221Aa + \u221Ab)(\u221Aa \u2212 \u221Ab) = a \u2212 b.`, `Denominator becomes ${a2} \u2212 ${b2} = ${dd2}.`, `${k}/${dd2} = ${m}, so the answer is ${m === 1 ? "" : `${m} \xD7 `}(${rtStr(a2)} ${plus ? "\u2212" : "+"} ${rtStr(b2)}) = ${ans2}.`);
  }
  if (form === 1) {
    const dd2 = rng.pick([1, 2]);
    const b2 = rng.pick(pool);
    const a2 = b2 + dd2;
    need(!isSquare2(a2) || !isSquare2(b2), "both squares");
    const minusForm = rng.chance(0.4);
    const terms2 = minusForm ? [[2 / dd2, b2]] : [[2 / dd2, a2]];
    const sa = Math.sqrt(a2);
    const sb = Math.sqrt(b2);
    const direct3 = minusForm ? 1 / (sa - sb) - 1 / (sa + sb) : 1 / (sa + sb) + 1 / (sa - sb);
    ensure(Math.abs(direct3 - surdVal(terms2)) < 1e-9, "conjugate sum mismatch");
    const ans2 = surdStr(terms2);
    const text = minusForm ? `1/(${rtStr(a2)} \u2212 ${rtStr(b2)}) \u2212 1/(${rtStr(a2)} + ${rtStr(b2)})` : `1/(${rtStr(a2)} + ${rtStr(b2)}) + 1/(${rtStr(a2)} \u2212 ${rtStr(b2)})`;
    const wrong2 = [...surdWrongs(terms2, ans2), surdStr([[2, a2]]), surdStr([[1, a2], [1, b2]]), surdStr([[2, a2], [2, b2]]), surdStr([[2 / dd2, minusForm ? a2 : b2]])];
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Simplify ${text}.`, correct: ans2, wrong: wrong2, why: `Common denominator = (${rtStr(a2)})\xB2 \u2212 (${rtStr(b2)})\xB2 = ${a2} \u2212 ${b2} = ${dd2}.
Numerator = ${minusForm ? `(${rtStr(a2)} + ${rtStr(b2)}) \u2212 (${rtStr(a2)} \u2212 ${rtStr(b2)}) = 2${rtStr(b2)}` : `(${rtStr(a2)} \u2212 ${rtStr(b2)}) + (${rtStr(a2)} + ${rtStr(b2)}) = 2${rtStr(a2)}`}.
Value = ${ans2}.` });
    return withShortcut4(qs2, ans2, `Common denominator: (\u221Aa + \u221Ab)(\u221Aa \u2212 \u221Ab) = a \u2212 b = ${a2} \u2212 ${b2} = ${dd2}.`, minusForm ? `Numerator: (\u221Aa + \u221Ab) \u2212 (\u221Aa \u2212 \u221Ab) = 2\u221Ab.` : `Numerator: (\u221Aa \u2212 \u221Ab) + (\u221Aa + \u221Ab) = 2\u221Aa.`, `Value = 2${rtStr(minusForm ? b2 : a2)}/${dd2} = ${ans2}.`);
  }
  if (form === 2) {
    const p = rng.int(2, 9);
    const q = p * p - 1;
    const kind = rng.int(0, 2);
    const x = `${p} + \u221A${q}`;
    const val = kind === 0 ? 2 * p : kind === 1 ? 4 * p * p - 2 : 8 * p ** 3 - 6 * p;
    const xv = p + Math.sqrt(q);
    const dv = kind === 0 ? xv + 1 / xv : kind === 1 ? xv * xv + 1 / (xv * xv) : xv ** 3 + 1 / xv ** 3;
    ensure(Math.abs(dv - val) < 1e-6, "x + 1/x mismatch");
    need(val <= 5e3, "value too big");
    const what = kind === 0 ? "x + 1/x" : kind === 1 ? "x\xB2 + 1/x\xB2" : "x\xB3 + 1/x\xB3";
    const qs2 = nq(rng, TOPIC8, `If x = ${x}, find the value of ${what}.`, val, [val + 2, val - 2, kind === 0 ? p : 2 * p * p, val / 2, val + q], `1/x = 1/(${p} + \u221A${q}) = ${p} \u2212 \u221A${q}, because ${p}\xB2 \u2212 ${q} = 1.
x + 1/x = 2 \xD7 ${p} = ${2 * p}.${kind >= 1 ? `
x\xB2 + 1/x\xB2 = (x + 1/x)\xB2 \u2212 2 = ${2 * p}\xB2 \u2212 2 = ${4 * p * p - 2}.` : ""}${kind === 2 ? `
x\xB3 + 1/x\xB3 = (x + 1/x)\xB3 \u2212 3(x + 1/x) = ${(2 * p) ** 3} \u2212 ${6 * p} = ${val}.` : ""}`);
    const lines = [`Conjugate: (${p} + \u221A${q})(${p} \u2212 \u221A${q}) = ${p * p} \u2212 ${q} = 1, so 1/x = ${p} \u2212 \u221A${q}.`, `x + 1/x = 2 \xD7 ${p} = ${2 * p}.`];
    if (kind >= 1) lines.push(`x\xB2 + 1/x\xB2 = (x + 1/x)\xB2 \u2212 2 = ${2 * p}\xB2 \u2212 2 = ${4 * p * p - 2}.`);
    if (kind === 2) lines.push(`x\xB3 + 1/x\xB3 = (x + 1/x)\xB3 \u2212 3(x + 1/x) = ${(2 * p) ** 3} \u2212 ${6 * p} = ${val}.`);
    return withShortcut4(qs2, val, ...lines);
  }
  const dd = rng.pick([1, 2]);
  const b = rng.int(1, 14);
  const a = b + dd;
  need(!isSquare2(a * b), "cross term rational");
  const terms = dd === 1 ? [[a + b, 1], [2, a * b]] : [[(a + b) / 2, 1], [1, a * b]];
  const direct2 = (Math.sqrt(a) + Math.sqrt(b)) / (Math.sqrt(a) - Math.sqrt(b));
  ensure(Math.abs(direct2 - surdVal(terms)) < 1e-9, "(\u221Aa+\u221Ab)/(\u221Aa\u2212\u221Ab) mismatch");
  const ans = surdStr(terms);
  const wrong = [...surdWrongs(terms, ans), surdStr([[a + b, 1], [1, a * b]]), surdStr([[a - b, 1], [2, a * b]])];
  const qs = strQ(rng, { topic: TOPIC8, stem: `Simplify (${rtStr(a)} + ${rtStr(b)})/(${rtStr(a)} \u2212 ${rtStr(b)}).`, correct: ans, wrong, why: `Multiply top and bottom by (${rtStr(a)} + ${rtStr(b)}): the denominator is ${a} \u2212 ${b} = ${dd}.
Numerator = (${rtStr(a)} + ${rtStr(b)})\xB2 = ${a + b} + 2\u221A${a * b}.
Value = (${a + b} + 2\u221A${a * b})/${dd} = ${ans}.` });
  return withShortcut4(qs, ans, `Multiply by the conjugate (\u221Aa + \u221Ab): denominator = a \u2212 b = ${dd}.`, `Numerator = (\u221Aa + \u221Ab)\xB2 = a + b + 2\u221A(ab) = ${a + b} + 2\u221A${a * b}.`, `Divide by ${dd}: ${ans}.`);
}
function lcmOf(xs) {
  return xs.reduce((a, b) => a / gcd(a, b) * b, 1);
}
function compareSurds(rng, d) {
  const hard = d === "hard";
  const indices = hard ? [2, 3, 4, 6] : [2, 3];
  const orderForm = rng.chance(0.4);
  const k = orderForm ? 3 : 5;
  const items = [];
  for (let guard = 0; items.length < k && guard < 200; guard++) {
    const n = rng.pick(indices);
    const a = rng.int(2, hard ? 60 : 40);
    if (isSquare2(a) && n === 2) continue;
    const v = Math.pow(a, 1 / n);
    if (items.every((it) => Math.abs(Math.pow(it.a, 1 / it.n) - v) > 0.03) && !items.some((it) => it.n === n && it.a === a)) items.push({ n, a });
  }
  need(items.length === k, "could not build distinct surds");
  const L = lcmOf(items.map((i) => i.n));
  const key = (i) => big(i.a, L / i.n);
  const byKey = [...items].sort((x, y) => key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0);
  const byValue = [...items].sort((x, y) => Math.pow(x.a, 1 / x.n) - Math.pow(y.a, 1 / y.n));
  ensure(byKey.every((it, i) => it === byValue[i]), "surd comparison mismatch");
  const show = (i) => rt(i.n, i.a);
  const power = items.map((i) => `${show(i)} \u2192 ${i.a}^${L / i.n} = ${f(Number(key(i)))}`).join("; ");
  if (!orderForm) {
    const largest = rng.chance(0.55);
    const correct = largest ? byKey[k - 1] : byKey[0];
    const ans2 = show(correct);
    const qs2 = strQ(rng, { topic: TOPIC8, stem: `Which of the following is the ${largest ? "largest" : "smallest"}?`, correct: ans2, wrong: items.filter((i) => i !== correct).map(show), why: `Raise every number to the power ${L} (the LCM of the indices):
${power}.
The ${largest ? "largest" : "smallest"} is ${ans2}.` });
    return withShortcut4(qs2, ans2, `Different indices: raise all to the LCM of the indices = ${L}.`, `${power.length > 240 ? power.slice(0, 237) + "\u2026" : power}.`, `The ${largest ? "largest" : "smallest"} power is ${f(Number(key(correct)))}, so the answer is ${ans2}.`);
  }
  const asc = rng.chance(0.5);
  const sorted = asc ? byKey : [...byKey].reverse();
  const ans = sorted.map(show).join(asc ? " < " : " > ");
  const perms2 = [];
  const idx = [0, 1, 2];
  for (const a of idx) for (const b of idx) for (const c of idx) if (a !== b && b !== c && a !== c) perms2.push([items[a], items[b], items[c]].map(show).join(asc ? " < " : " > "));
  const qs = strQ(rng, { topic: TOPIC8, stem: `Arrange ${items.map(show).join(", ")} in ${asc ? "ascending" : "descending"} order.`, correct: ans, wrong: perms2, why: `Raise each to the power ${L}:
${power}.
In ${asc ? "ascending" : "descending"} order: ${ans}.` });
  return withShortcut4(qs, ans, `Raise all to the LCM of the indices = ${L}.`, `${power}.`, `${asc ? "Smallest to largest" : "Largest to smallest"}: ${ans}.`);
}
function sqrtForm(rng, d) {
  const x = rng.int(2, d === "hard" ? 40 : 18);
  const y = rng.int(1, x - 1);
  need(!isSquare2(x * y), "cross term rational");
  const plus = rng.chance(0.6);
  const M = x + y;
  const [k, r] = sqfree(x * y);
  const style = rng.int(0, 2);
  const sg2 = plus ? "+" : "\u2212";
  const inner = style === 0 ? `${M} ${sg2} ${2 * k}\u221A${r}` : style === 1 ? `${M} ${sg2} 2\u221A${x * y}` : `${M} ${sg2} \u221A${4 * x * y}`;
  const terms = [[1, x], [plus ? 1 : -1, y]];
  const ans = surdStr(terms);
  const direct2 = Math.sqrt(M + (plus ? 1 : -1) * 2 * Math.sqrt(x * y));
  ensure(Math.abs(direct2 - surdVal(terms)) < 1e-9, "nested radical mismatch");
  const wrong = [...surdWrongs(terms, ans), surdStr([[1, x], [plus ? -1 : 1, y]]), surdStr([[1, M]]), surdStr([[1, x * y]])];
  const qs = strQ(rng, { topic: TOPIC8, stem: `Simplify \u221A(${inner}).`, correct: ans, wrong, why: `Write the surd part as 2\u221A${x * y}. We need two numbers with sum ${M} and product ${x * y}: ${x} and ${y}.
\u221A(${M} ${sg2} 2\u221A${x * y}) = \u221A${x} ${sg2} \u221A${y} = ${ans}.` });
  const lines = [`Use \u221A(a ${sg2} 2\u221Ab) = \u221Ax ${sg2} \u221Ay where x + y = a and xy = b.`];
  if (style === 0) lines.push(`Write ${2 * k}\u221A${r} as 2\u221A${k * k * r} = 2\u221A${x * y}.`);
  if (style === 2) lines.push(`\u221A${4 * x * y} = 2\u221A${x * y}.`);
  const root = `\u221A${x} ${sg2} \u221A${y}`;
  lines.push(`Sum ${M}, product ${x * y}: the numbers are ${x} and ${y}.`, root === ans ? `So \u221A(${inner}) = ${ans}.` : `\u221A(${inner}) = ${root} = ${ans}.`);
  return withShortcut4(qs, ans, ...lines);
}
function endlessRoot(rng, d) {
  const hard = d === "hard";
  const form = rng.int(0, 3);
  const m = rng.int(2, hard ? 20 : 12);
  const iter = (f2) => {
    let x = 2;
    for (let i = 0; i < 400; i++) x = f2(x);
    return x;
  };
  if (form === 0 || form === 1) {
    const k2 = m * (m + 1);
    const plus = form === 0;
    const ans = plus ? m + 1 : m;
    const lim2 = iter((x) => Math.sqrt(plus ? k2 + x : k2 - x));
    ensure(Math.abs(lim2 - ans) < 1e-6, "endless root mismatch");
    const sg2 = plus ? "+" : "\u2212";
    const qs2 = nq(rng, TOPIC8, `Find the value of \u221A(${k2} ${sg2} \u221A(${k2} ${sg2} \u221A(${k2} ${sg2} \u2026))).`, ans, [plus ? m : m + 1, k2, ans + 2, ans - 2 > 0 ? ans - 2 : ans + 4, m * 2], `Let x be the value. Then x = \u221A(${k2} ${sg2} x), so x\xB2 ${plus ? "\u2212" : "+"} x = ${k2}, i.e. x\xB2 ${plus ? "\u2212" : "+"} x \u2212 ${k2} = 0.
Since ${k2} = ${m} \xD7 ${m + 1}, ${plus ? `x = ${m + 1}` : `x = ${m}`}.`);
    return withShortcut4(qs2, ans, `Let the value be x: x = \u221A(${k2} ${sg2} x) \u21D2 x\xB2 ${plus ? "\u2212" : "+"} x = ${k2}.`, `Split ${k2} as a product of consecutive numbers: ${k2} = ${m} \xD7 ${m + 1}.`, plus ? `x\xB2 \u2212 x = ${m + 1}\xB2 \u2212 ${m + 1} \u2713 (take the larger), so x = ${m + 1}.` : `x\xB2 + x = ${m}\xB2 + ${m} \u2713 (take the positive root), so x = ${m}.`);
  }
  if (form === 2) {
    const k2 = rng.int(2, hard ? 99 : 40);
    const lim2 = iter((x) => Math.sqrt(k2 * x));
    ensure(Math.abs(lim2 - k2) < 1e-6, "endless product root mismatch");
    const qs2 = nq(rng, TOPIC8, `Find the value of \u221A(${k2}\u221A(${k2}\u221A(${k2}\u221A(\u2026)))).`, k2, [k2 * k2, Math.sqrt(k2), k2 + 1, k2 - 1, k2 * 2], `Let x be the value. Then x = \u221A(${k2}x), so x\xB2 = ${k2}x and x = ${k2}.`);
    return withShortcut4(qs2, k2, `Let the value be x: x = \u221A(${k2} \xD7 x).`, `Square: x\xB2 = ${k2}x, so x = ${k2} (x cannot be 0).`);
  }
  const r = rng.int(2, hard ? 15 : 9);
  const k = r * r;
  const lim = iter((x) => Math.cbrt(k * x));
  ensure(Math.abs(lim - r) < 1e-6, "endless cube root mismatch");
  const qs = nq(rng, TOPIC8, `Find the value of \xB3\u221A(${k}\xB7\xB3\u221A(${k}\xB7\xB3\u221A(${k}\xB7\u2026))).`, r, [k, r + 1, r - 1, k / 2, r * 2], `Let x be the value. Then x\xB3 = ${k}x, so x\xB2 = ${k} and x = ${r}.`);
  return withShortcut4(qs, r, `Let the value be x: x = \xB3\u221A(${k}x).`, `Cube: x\xB3 = ${k}x \u21D2 x\xB2 = ${k}.`, `x = \u221A${k} = ${r}.`);
}
function fracIndex(rng, d) {
  const hard = d === "hard";
  const mk = () => {
    const c = rng.pick([2, 3, 4, 5, 6]);
    const n = rng.pick([2, 3, 3, 4, 5]);
    const p = rng.int(1, 3);
    need(p < n && gcd(p, n) === 1 && c ** n <= 1e3, "term unsuitable");
    const neg = rng.chance(0.4);
    const frac2 = hard && rng.chance(0.3);
    const u = rng.int(1, 5);
    const v = rng.int(1, 5);
    if (frac2) {
      need(u !== v && gcd(u, v) === 1 && u ** n <= 400 && v ** n <= 400, "fraction base unsuitable");
      const val2 = neg ? F(v ** p, u ** p) : F(u ** p, v ** p);
      return { text: `${v === 1 ? `${u ** n}` : `(${u ** n}/${v ** n})`}^(${neg ? "\u2212" : ""}${p}/${n})`, val: val2, fl: Math.pow(u ** n / v ** n, (neg ? -p : p) / n), c: u, p, n, neg, shown: `${v === 1 ? u : `(${u}/${v})`}^${neg ? "\u2212" : ""}${p}` };
    }
    const val = neg ? F(1, c ** p) : F(c ** p);
    return { text: `${c ** n}^(${neg ? "\u2212" : ""}${p}/${n})`, val, fl: Math.pow(c ** n, (neg ? -p : p) / n), c, p, n, neg, shown: `${c}^${neg ? "\u2212" : ""}${p}` };
  };
  const t1 = mk();
  const t2 = mk();
  need(t1.text !== t2.text, "same term");
  const op = rng.pick(["\xD7", "\xF7", "\xD7", "+", "\u2212"]);
  let ans;
  let fl;
  if (op === "\xD7") {
    ans = fmul(t1.val, t2.val);
    fl = t1.fl * t2.fl;
  } else if (op === "\xF7") {
    ans = fdiv(t1.val, t2.val);
    fl = t1.fl / t2.fl;
  } else if (op === "+") {
    ans = fadd(t1.val, t2.val);
    fl = t1.fl + t2.fl;
  } else {
    ans = fsub(t1.val, t2.val);
    fl = t1.fl - t2.fl;
    need(ans.n > 0, "negative result");
  }
  ensure(Math.abs(fl - ans.n / ans.d) < 1e-9 * Math.max(1, Math.abs(fl)), "fractional index mismatch");
  need(ans.n <= 5e3 && ans.d <= 5e3, "answer too large");
  const text = `${t1.text} ${op} ${t2.text}`;
  const wrong = fracWrongs(ans, [fdiv(F(1), ans), fmul(t1.val, F(t2.val.d, t2.val.n)), fadd(t1.val, t2.val), fmul(t1.val, t2.val)]);
  const qs = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `Each base is a perfect power: x^(p/n) means take the n-th root, then raise to the power p.
${t1.text} = ${fracText(t1.val)} and ${t2.text} = ${fracText(t2.val)}.
${fracText(t1.val)} ${op} ${fracText(t2.val)} = ${fracText(ans)}.` });
  return withShortcut4(qs, fracText(ans), `a^(p/n): take the n-th root first, then the power p; a negative index flips it.`, `${t1.text} = ${t1.shown} = ${fracText(t1.val)}.`, `${t2.text} = ${t2.shown} = ${fracText(t2.val)}.`, `${fracText(t1.val)} ${op} ${fracText(t2.val)} = ${fracText(ans)}.`);
}
function factorPowers(rng, d) {
  const a = rng.pick([2, 3, 4, 5, 6, 7, 10]);
  const cnt = d === "hard" && rng.chance(0.5) ? 3 : 2;
  const offs = rng.sample([-2, -1, 0, 1, 2, 3, 4], cnt);
  const signs = offs.map((_, i) => i === 0 || rng.chance(0.45) ? 1 : -1);
  const den = rng.int(-2, 3);
  const pw = (o) => o >= 0 ? F(a ** o) : F(1, a ** -o);
  let num = F(0);
  offs.forEach((o, i) => {
    num = signs[i] > 0 ? fadd(num, pw(o)) : fsub(num, pw(o));
  });
  need(num.n > 0, "numerator not positive");
  const ans = fdiv(num, pw(den));
  need(ans.n <= 2e4 && ans.d <= 2e4, "answer too large");
  const evalAt = (n) => offs.reduce((s, o, i) => s + signs[i] * a ** (n + o), 0) / a ** (n + den);
  ensure(Math.abs(evalAt(6) - ans.n / ans.d) < 1e-9 && Math.abs(evalAt(9) - ans.n / ans.d) < 1e-9, "factored powers mismatch");
  const ex = (o) => o === 0 ? `${a}^n` : o > 0 ? `${a}^(n+${o})` : `${a}^(n\u2212${-o})`;
  const top = offs.map((o, i) => `${i === 0 ? "" : signs[i] > 0 ? " + " : " \u2212 "}${ex(o)}`).join("");
  const text = `(${top}) \xF7 ${ex(den)}`;
  const inner = offs.map((o, i) => `${i === 0 ? "" : signs[i] > 0 ? " + " : " \u2212 "}${fracText(pw(o))}`).join("");
  const wrong = fracWrongs(ans, [fdiv(num, pw(0)), fdiv(F(1), ans), fmul(ans, F(a)), fdiv(ans, F(a))]);
  const qs = strQ(rng, { topic: TOPIC8, stem: `Find the value of ${text}.`, correct: fracText(ans), wrong, why: `Take ${a}^n common from the top: ${a}^n \xD7 (${inner}) = ${a}^n \xD7 ${fracText(num)}.
Below: ${ex(den)} = ${a}^n \xD7 ${fracText(pw(den))}.
The ${a}^n cancels: ${fracText(num)} \xF7 ${fracText(pw(den))} = ${fracText(ans)}.` });
  return withShortcut4(qs, fracText(ans), `Take ${a}^n common in the numerator and denominator; it cancels.`, `Top: ${inner} = ${fracText(num)}.`, `Bottom: ${a}^${minus(den)} = ${fracText(pw(den))}.`, `${fracText(num)} \xF7 ${fracText(pw(den))} = ${fracText(ans)}.`);
}
var SURD_TEMPLATES = [
  { name: "su2-laws", gen: laws },
  { name: "su2-negpow", gen: negPow },
  { name: "su2-solvex", gen: solveX },
  { name: "su2-xy", gen: (r) => xyEq(r) },
  { name: "su2-root", gen: roots },
  { name: "su2-simplify", gen: simplifySurd },
  { name: "su2-rationalise", gen: rationalise },
  { name: "su2-compare", gen: compareSurds },
  { name: "su2-sqrtform", gen: sqrtForm },
  { name: "su2-endless", gen: endlessRoot },
  { name: "su2-fracindex", gen: fracIndex },
  { name: "su2-factor", gen: factorPowers }
];

// src/lib/arithmetic/groups/surdsClocks.ts
var GROUP6 = {
  chapters: [
    {
      id: "surds-indices",
      title: "Surds & Indices",
      blurb: "Laws of indices, negative and fractional powers, solving for x, roots, simplifying and rationalising surds, comparing surds, nested roots.",
      icon: "\u221A",
      topic: "simplification",
      levels: {
        easy: ["su2-laws", "su2-negpow", "su2-root", "su2-fracindex", "su2-xy", "su2-simplify"],
        medium: ["su2-solvex", "su2-xy", "su2-simplify", "su2-rationalise", "su2-compare", "su2-factor", "su2-fracindex", "su2-endless", "su2-root"],
        hard: ["su2-solvex", "su2-rationalise", "su2-compare", "su2-sqrtform", "su2-endless", "su2-factor", "su2-simplify", "su2-fracindex", "su2-negpow"]
      }
    },
    {
      id: "clocks",
      title: "Clocks",
      blurb: "Angle between the hands, how often they meet, the time for a given angle, faulty clocks, mirror images and striking clocks.",
      icon: "\u{1F553}",
      topic: "other",
      levels: {
        easy: ["ck2-angle", "ck2-moved", "ck2-count", "ck2-mirror", "ck2-strikes", "ck2-faulty"],
        medium: ["ck2-angle", "ck2-count", "ck2-atangle", "ck2-faulty", "ck2-gainloss", "ck2-mirror", "ck2-strikes"],
        hard: ["ck2-count", "ck2-atangle", "ck2-faulty", "ck2-gainloss", "ck2-meetevery", "ck2-mirror", "ck2-angle"]
      }
    },
    {
      id: "calendars",
      title: "Calendars",
      blurb: "The odd-day method, leap years, the day on a given date, weekdays in a month, centuries and repeating calendars.",
      icon: "\u{1F4C5}",
      topic: "other",
      levels: {
        easy: ["cl2-leap", "cl2-oddcount", "cl2-relative", "cl2-monthcount", "cl2-century", "cl2-daygiven"],
        medium: ["cl2-dayofdate", "cl2-daygiven", "cl2-monthcount", "cl2-samecal", "cl2-relative", "cl2-oddcount", "cl2-leap"],
        hard: ["cl2-dayofdate", "cl2-daygiven", "cl2-samecal", "cl2-century", "cl2-monthcount", "cl2-leap", "cl2-oddcount", "cl2-relative"]
      }
    },
    {
      id: "data-sufficiency",
      title: "Data Sufficiency",
      blurb: "A question and two statements: decide whether I alone, II alone, either, both together, or neither is enough (ages, ratios, profit, work, speed, numbers).",
      icon: "\u{1F9E9}",
      topic: "other",
      levels: {
        easy: ["ds2-age", "ds2-number", "ds2-class", "ds2-boat", "ds2-cars", "ds2-mixture"],
        medium: ["ds2-age", "ds2-number", "ds2-class", "ds2-mixture", "ds2-profit", "ds2-work", "ds2-boat", "ds2-cars"],
        hard: ["ds2-age", "ds2-number", "ds2-class", "ds2-mixture", "ds2-profit", "ds2-work", "ds2-boat", "ds2-cars"]
      }
    }
  ],
  templates: [...SURD_TEMPLATES, ...CLOCK_TEMPLATES, ...CALENDAR_TEMPLATES, ...DS_TEMPLATES],
  rules: {}
};

// src/lib/arithmetic/shortcuts.ts
var SI_BASIC = [
  {
    re: /simple interest for \d+ years\. What is the total amount/,
    make: ([P4, r, t]) => {
      const y = P4 * r / 100;
      return sc(P4 + y * t, `1 year's SI = ${r}% of ${rs(P4)} = ${rs(y)}.`, `${t} years' SI = ${rs(y)} \xD7 ${t} = ${rs(y * t)}.`, `Amount = ${rs(P4)} + ${rs(y * t)} = ${rs(P4 + y * t)}.`);
    }
  },
  {
    re: /becomes .* in \d+ years at simple interest\. What is the rate/,
    make: ([P4, A, t]) => {
      const si = A - P4;
      const y = si / t;
      return sc(y / P4 * 100, `SI = ${rs(A)} \u2212 ${rs(P4)} = ${rs(si)} in ${t} years, so 1 year's SI = ${rs(y)}.`, `Rate = 1 year's SI \xF7 sum \xD7 100 = ${f(y)}/${f(P4)} \xD7 100 = ${f(y / P4 * 100)}%.`);
    }
  },
  {
    re: /At what rate of simple interest per annum will .* earn/,
    make: ([P4, S, t]) => {
      const y = S / t;
      return sc(y / P4 * 100, `1 year's SI = ${rs(S)} \xF7 ${t} = ${rs(y)}.`, `Rate = ${f(y)}/${f(P4)} \xD7 100 = ${f(y / P4 * 100)}%.`);
    }
  },
  {
    re: /In how many years will .* earn a simple interest/,
    make: ([P4, S, r]) => {
      const y = P4 * r / 100;
      return sc(S / y, `1 year's SI = ${r}% of ${rs(P4)} = ${rs(y)}.`, `Years = ${rs(S)} \xF7 ${rs(y)} = ${f(S / y)}.`);
    }
  }
];
var SI_TWO = [
  {
    re: /amounts to .* in \d+ years and to .* in \d+ years at simple interest\. What is the sum/,
    make: ([a1, t1, a2, t2]) => {
      const y = (a2 - a1) / (t2 - t1);
      return sc(a1 - t1 * y, `SI for ${t2 - t1} year${t2 - t1 > 1 ? "s" : ""} = ${f(a2)} \u2212 ${f(a1)} = ${f(a2 - a1)}, so 1 year's SI = ${f(y)}.`, `Sum = amount after ${t1} years \u2212 ${t1} years' SI = ${f(a1)} \u2212 ${t1} \xD7 ${f(y)} = ${rs(a1 - t1 * y)}.`);
    }
  },
  {
    re: /amounts to .* in \d+ years and to .* in \d+ years at simple interest\. What is the rate/,
    make: ([a1, t1, a2, t2]) => {
      const y = (a2 - a1) / (t2 - t1);
      const sum2 = a1 - t1 * y;
      return sc(y / sum2 * 100, `1 year's SI = (${f(a2)} \u2212 ${f(a1)})/${t2 - t1} = ${f(y)}.`, `Sum = ${f(a1)} \u2212 ${t1} \xD7 ${f(y)} = ${f(sum2)}.`, `Rate = ${f(y)}/${f(sum2)} \xD7 100 = ${f(y / sum2 * 100)}%.`);
    }
  }
];
var SI_DOUBLING = [
  {
    re: /At what rate of simple interest per annum will a sum of money become/,
    make: ([m, x]) => sc((m - 1) * 100 / x, `To become ${m} times, the interest must be ${m - 1} \xD7 the sum, earned in ${x} years.`, `Rate = ${m - 1} \xD7 100/${x} = ${f((m - 1) * 100 / x)}%.`)
  },
  {
    re: /doubles itself in \d+ years at simple interest/,
    make: ([x, k]) => sc((k - 1) * x, `Doubling in ${x} years means the interest = 1 \xD7 sum every ${x} years.`, `${k} times needs interest = ${k - 1} \xD7 sum, so ${k - 1} \xD7 ${x} = ${(k - 1) * x} years.`)
  },
  {
    re: /In how many years will a sum of money become/,
    make: ([m, r]) => sc((m - 1) * 100 / r, `To become ${m} times, interest = ${m - 1} \xD7 the sum = ${(m - 1) * 100}% of it.`, `Years = ${(m - 1) * 100}/${f(r)} = ${f((m - 1) * 100 / r)}.`)
  }
];
var SI_SPLIT = [
  {
    re: /lent .* in two parts/,
    make: ([X, r1, r2, , I]) => {
      const avg = I / X * 100;
      const a = r2 - avg;
      const b = avg - r1;
      const p1 = X * a / (r2 - r1);
      return sc(p1, `Average rate = ${f(I)}/${f(X)} \xD7 100 = ${f(avg)}%.`, `Alligation: part at ${r1}% : part at ${r2}% = (${r2} \u2212 ${f(avg)}) : (${f(avg)} \u2212 ${r1}) = ${f(a)} : ${f(b)}.`, `Part at ${r1}% = ${f(X)} \xD7 ${f(a)}/${f(a + b)} = ${rs(p1)}.`);
    }
  }
];
var rateFraction = (r) => 100 % r === 0 ? `1/${100 / r}` : null;
var CI_BASIC = [
  {
    re: /What is the compound interest on .* for \d+ years\?/,
    make: ([P4, r, n]) => {
      const amts = chain(P4, Array(n).fill(1 + r / 100));
      const fr3 = rateFraction(r);
      return sc(amts[n] - P4, `Add ${r}%${fr3 ? ` (= ${fr3} of the amount)` : ""} each year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `CI = ${f(amts[n])} \u2212 ${f(P4)} = ${rs(amts[n] - P4)}.`);
    }
  },
  {
    re: /What amount will .* become in \d+ years at .* compounded annually/,
    make: ([P4, n, r]) => {
      const amts = chain(P4, Array(n).fill(1 + r / 100));
      const fr3 = rateFraction(r);
      return sc(amts[n], `Add ${r}%${fr3 ? ` (= ${fr3} of the amount)` : ""} each year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `Amount = ${rs(amts[n])}.`);
    }
  }
];
var CI_DIFF = [
  {
    re: /What is the difference between the compound interest and the simple interest on/,
    make: ([P4, r, n]) => {
      const y1 = P4 * r / 100;
      if (n === 2) {
        const d2 = y1 * r / 100;
        return sc(d2, `For 2 years, CI \u2212 SI = interest on the 1st year's interest.`, `1st year's interest = ${r}% of ${f(P4)} = ${f(y1)}.`, `CI \u2212 SI = ${r}% of ${f(y1)} = ${rs(d2)}.`);
      }
      const d = y1 * r * (300 + r) / 1e4;
      return sc(d, `For 3 years, CI \u2212 SI = (1st year's interest) \xD7 (r/100) \xD7 (3 + r/100).`, `1st year's interest = ${r}% of ${f(P4)} = ${f(y1)}.`, `CI \u2212 SI = ${f(y1)} \xD7 ${f(r / 100)} \xD7 ${f(3 + r / 100)} = ${rs(d)}.`);
    }
  },
  {
    re: /for 2 years is .*What is the sum/,
    make: ([r, , d]) => {
      const P4 = d * 1e4 / (r * r);
      return sc(P4, `For 2 years, CI \u2212 SI = sum \xD7 (${r}/100)\xB2 = sum \xD7 ${f(r * r)}/10,000.`, `Sum = ${f(d)} \xD7 10,000/${f(r * r)} = ${rs(P4)}.`);
    }
  },
  {
    re: /for 2 years is .*What is the rate of interest/,
    make: ([P4, , d]) => {
      const sq = d / P4;
      const r = Math.sqrt(sq) * 100;
      const g = gcd2(d, P4);
      const [nn, dd] = [d / g, P4 / g];
      const [a, b] = [Math.sqrt(nn), Math.sqrt(dd)];
      if (Number.isInteger(a) && Number.isInteger(b)) {
        return sc(r, `For 2 years, CI \u2212 SI = sum \xD7 (r/100)\xB2, so (r/100)\xB2 = ${f(d)}/${f(P4)} = ${f(nn)}/${f(dd)}.`, `r/100 = ${f(a)}/${f(b)}, so r = ${f(a)}/${f(b)} \xD7 100 = ${f(r)}%.`);
      }
      return sc(r, `For 2 years, CI \u2212 SI = sum \xD7 (r/100)\xB2, so (r/100)\xB2 = ${f(d)}/${f(P4)} = ${f(sq)}.`, `r/100 = \u221A${f(sq)} = ${f(Math.sqrt(sq))}, so r = ${f(r)}%.`);
    }
  }
];
var CI_HALF = [
  {
    re: /What is the compound interest on .*compounded half-yearly/,
    make: ([P4, r, y]) => {
      const k = y * 2;
      const amts = chain(P4, Array(k).fill(1 + r / 200));
      return sc(amts[k] - P4, `Half-yearly: rate = ${r}/2 = ${f(r / 2)}% per period and ${k} periods.`, `Add ${f(r / 2)}% each half-year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `CI = ${f(amts[k])} \u2212 ${f(P4)} = ${rs(amts[k] - P4)}.`);
    }
  },
  {
    re: /What amount will .*compounded half-yearly/,
    make: ([P4, y, r]) => {
      const k = y * 2;
      const amts = chain(P4, Array(k).fill(1 + r / 200));
      return sc(amts[k], `Half-yearly: rate = ${r}/2 = ${f(r / 2)}% per period and ${k} periods.`, `Add ${f(r / 2)}% each half-year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `Amount = ${rs(amts[k])}.`);
    }
  }
];
var CI_INSTALMENTS = [
  {
    re: /two equal annual instalments/,
    make: ([L, r]) => {
      const g = gcd2(100, 100 + r);
      const a = 100 / g;
      const b = (100 + r) / g;
      const pv = a / b + a * a / (b * b);
      const x = L / pv;
      return sc(x, `Money loses value by ${a}/${b} each year at ${r}%: an instalment paid after 1 year is worth ${a}/${b} of itself today, and after 2 years (${a}/${b})\xB2.`, `So instalment \xD7 (${a}/${b} + ${a * a}/${b * b}) = ${f(L)}, i.e. instalment \xD7 ${f(a * b + a * a)}/${f(b * b)} = ${f(L)}.`, `Instalment = ${f(L)} \xD7 ${f(b * b)}/${f(a * b + a * a)} = ${rs(x)}.`);
    }
  }
];
var CI_RATE = [
  {
    re: /amounts to .* in 2 years and to .* in 3 years at compound interest/,
    make: ([a2, , a3]) => {
      const d = a3 - a2;
      return sc(d / a2 * 100, `Interest of the 3rd year = ${f(a3)} \u2212 ${f(a2)} = ${f(d)}, earned on the 2-year amount ${f(a2)}.`, `Rate = ${f(d)}/${f(a2)} \xD7 100 = ${f(d / a2 * 100)}%.`);
    }
  }
];
var CI_SI_RATE = [
  {
    re: /simple interest on a sum for 2 years is .* difference between the compound interest/,
    make: ([, si2, , d]) => {
      const y1 = si2 / 2;
      return sc(d / y1 * 100, `1st year's interest = ${f(si2)}/2 = ${f(y1)}.`, `CI \u2212 SI is the interest on that 1st-year interest: ${f(d)}/${f(y1)} \xD7 100 = ${f(d / y1 * 100)}%.`);
    }
  }
];
var workUnits = (days2) => {
  const W = lcmAll2(days2);
  return { W, rates: days2.map((d) => W / d) };
};
var TW_TOGETHER = [
  {
    re: /complete a piece of work|can do a work in/,
    make: (days2) => {
      const { W, rates } = workUnits(days2);
      const s = rates.reduce((a, b) => a + b, 0);
      return sc(W / s, `Total work = LCM of ${days2.join(", ")} = ${W} units.`, `Units per day: ${days2.map((d, i) => `${W}/${d} = ${rates[i]}`).join(", ")}.`, `Together = ${rates.join(" + ")} = ${s} units/day, so ${W} \xF7 ${s} = ${f(W / s)} days.`);
    }
  }
];
var TW_LEAVES = [
  {
    re: /leaves \d+ days before the work is completed/,
    make: ([a, b, k], stem) => {
      const [pa, pb] = /^(\S+) and (\S+) can complete/.exec(stem)?.slice(1, 3) ?? ["A", "B"];
      const { W, rates } = workUnits([a, b]);
      const [ra, rb] = rates;
      const rest = W - rb * k;
      const T2 = rest / (ra + rb) + k;
      return sc(T2, `Total work = LCM of ${a} and ${b} = ${W} units: ${pa} = ${ra}/day, ${pb} = ${rb}/day.`, `In the last ${k} days only ${pb} works: ${rb} \xD7 ${k} = ${rb * k} units.`, `The other ${rest} units are done by both at ${ra + rb}/day = ${f(rest / (ra + rb))} days.`, `Total = ${f(rest / (ra + rb))} + ${k} = ${f(T2)} days.`);
    }
  }
];
var TW_PIPES = [
  {
    re: /can empty the full tank/,
    make: ([a, b, c]) => {
      const { W, rates } = workUnits([a, b, c]);
      const [ra, rb, rc] = rates;
      const net = ra + rb - rc;
      return sc(W / net, `Tank capacity = LCM of ${a}, ${b}, ${c} = ${W} units.`, `Filling: ${W}/${a} = ${ra} and ${W}/${b} = ${rb} per hour. Emptying: ${W}/${c} = ${rc} per hour.`, `Net = ${ra} + ${rb} \u2212 ${rc} = ${net} per hour, so ${W} \xF7 ${net} = ${f(W / net)} hours.`);
    }
  },
  {
    re: /Because of a leak/,
    make: ([a, w]) => {
      const { W, rates } = workUnits([a, w]);
      const [ra, rw] = rates;
      const leak = ra - rw;
      return sc(W / leak, `Capacity = LCM of ${a} and ${w} = ${W} units.`, `Pipe = ${W}/${a} = ${ra} per hour; with the leak = ${W}/${w} = ${rw} per hour.`, `Leak = ${ra} \u2212 ${rw} = ${leak} per hour, so ${W} \xF7 ${leak} = ${f(W / leak)} hours.`);
    }
  }
];
var TW_EFFICIENCY = [
  {
    re: /more efficient than/,
    make: ([p, T2], stem) => {
      const first = /^(\S+) is/.exec(stem)?.[1] ?? "first";
      const target2 = /In how many days can (\S+) alone/.exec(stem)?.[1] ?? first;
      const second = /efficient than (\S+)\./.exec(stem)?.[1] ?? "second";
      const g = gcd2(100 + p, 100);
      const u = (100 + p) / g;
      const v = 100 / g;
      const W = (u + v) * T2;
      const mine = target2 === first ? u : v;
      return sc(W / mine, `Efficiency ${first} : ${second} = ${100 + p} : 100 = ${u} : ${v}.`, `Together ${u} + ${v} = ${u + v} units/day for ${T2} days: total work = ${u + v} \xD7 ${T2} = ${W} units.`, `${target2} alone: ${W} \xF7 ${mine} = ${f(W / mine)} days.`);
    }
  }
];
var TW_WAGES = [
  {
    re: /are paid .* in all/,
    make: ([d1, d2, d3, total2], stem) => {
      const names = /^(\S+), (\S+) and (\S+) can complete/.exec(stem)?.slice(1, 4) ?? ["A", "B", "C"];
      const who = /share of (\S+)\?/.exec(stem)?.[1] ?? names[0];
      const idx = Math.max(0, names.indexOf(who));
      const { W, rates } = workUnits([d1, d2, d3]);
      const s = rates.reduce((a, b) => a + b, 0);
      return sc(total2 * rates[idx] / s, `LCM of ${d1}, ${d2}, ${d3} = ${W} units: efficiencies ${rates.join(" : ")}.`, `Wages are shared in the ratio of work done = ${rates.join(" : ")} (total ${s} parts).`, `${who}'s share = ${rs(total2)} \xD7 ${rates[idx]}/${s} = ${rs(total2 * rates[idx] / s)}.`);
    }
  }
];
var TW_ALTERNATE = [
  {
    re: /alternate days/,
    make: ([a, b]) => {
      const { W, rates } = workUnits([a, b]);
      const s = rates[0] + rates[1];
      return sc(2 * W / s, `Total work = LCM of ${a} and ${b} = ${W} units: A = ${rates[0]}/day, B = ${rates[1]}/day.`, `One 2-day cycle (A then B) = ${rates[0]} + ${rates[1]} = ${s} units.`, `${W} \xF7 ${s} = ${f(W / s)} cycles, so ${f(W / s)} \xD7 2 = ${f(2 * W / s)} days.`);
    }
  }
];
var TW_PARTIAL = [
  {
    re: /works for \d+ days and then leaves/,
    make: ([a, b, x], stem) => {
      const [n1, n2] = /^(\S+) alone can complete .* and (\S+) alone/.exec(stem)?.slice(1, 3) ?? ["A", "B"];
      const rest = (a - x) / a * b;
      return sc(rest, `${n1} finishes ${x}/${a} of the work, so ${a - x}/${a} is left.`, `${n2} takes ${b} \xD7 ${a - x}/${a} = ${f(rest)} days.`);
    }
  }
];
var TW_MANDAYS = [
  {
    re: /men or .* women can complete/,
    make: ([m1, w1, D, m2, w2]) => {
      const women = m2 * w1 / m1 + w2;
      return sc(w1 * D / women, `${m1} men = ${w1} women, so 1 man = ${f(w1 / m1)} women.`, `${m2} men + ${w2} women = ${f(m2 * w1 / m1)} + ${w2} = ${f(women)} women.`, `${w1} women take ${D} days, so ${f(women)} women take ${w1} \xD7 ${D}/${f(women)} = ${f(w1 * D / women)} days.`);
    }
  },
  {
    re: /men can complete a work in .* working .* hours a day/,
    make: ([M, D, h, M2, h2]) => sc(M * D * h / (M2 * h2), `Men \xD7 days \xD7 hours a day is constant.`, `${M} \xD7 ${D} \xD7 ${h} = ${M2} \xD7 x \xD7 ${h2}.`, `x = ${f(M * D * h)}/${f(M2 * h2)} = ${f(M * D * h / (M2 * h2))} days.`)
  }
];
var TW_THREE = [
  {
    re: /A and B together can do a work in/,
    make: ([dab, dbc, dca], stem) => {
      const W = 2 * lcmAll2([dab, dbc, dca]);
      const [s1, s2, s3] = [W / dab, W / dbc, W / dca];
      const S = (s1 + s2 + s3) / 2;
      const head = [`Take total work = 2 \xD7 LCM of ${dab}, ${dbc}, ${dca} = ${W} units.`, `A+B = ${s1}, B+C = ${s2}, C+A = ${s3} units/day.`, `A+B+C = (${s1} + ${s2} + ${s3})/2 = ${S} units/day.`];
      if (/In how many days can A alone/.test(stem)) {
        const A = S - s2;
        return sc(W / A, ...head, `A = (A+B+C) \u2212 (B+C) = ${S} \u2212 ${s2} = ${A} units/day, so ${W} \xF7 ${A} = ${f(W / A)} days.`);
      }
      return sc(W / S, ...head, `Days = ${W} \xF7 ${S} = ${f(W / S)}.`);
    }
  }
];
var TSD_PLATFORM = [
  {
    re: /long train crosses a .* long platform in .* What is the speed of the train/,
    make: ([L, Pl, t]) => {
      const v = (L + Pl) / t;
      return sc(v * 3.6, `Distance covered = train + platform = ${L} + ${Pl} = ${L + Pl} m in ${t} s.`, `Speed = ${L + Pl}/${t} = ${f(v)} m/s.`, `m/s \u2192 km/h: \xD7 18/5 = ${f(v)} \xD7 3.6 = ${f(v * 3.6)} km/h.`);
    }
  },
  {
    re: /crosses a pole in .* and a .* platform in/,
    make: ([t1, Pl, t2]) => {
      const v = Pl / (t2 - t1);
      return sc(v * t1, `The extra ${t2} \u2212 ${t1} = ${t2 - t1} s is for the platform's ${Pl} m.`, `Speed = ${Pl}/${t2 - t1} = ${f(v)} m/s.`, `Train length = speed \xD7 pole time = ${f(v)} \xD7 ${t1} = ${f(v * t1)} m.`);
    }
  },
  {
    re: /running at .* km\/h crosses a platform/,
    make: ([L, kmph, t]) => {
      const v = kmph * 5 / 18;
      return sc(v * t - L, `km/h \u2192 m/s: \xD7 5/18 = ${kmph} \xD7 5/18 = ${f(v)} m/s.`, `Distance in ${t} s = ${f(v)} \xD7 ${t} = ${f(v * t)} m = train + platform.`, `Platform = ${f(v * t)} \u2212 ${L} = ${f(v * t - L)} m.`);
    }
  }
];
var TSD_TRAINS = [
  {
    re: /Two trains of lengths/,
    make: ([L1, L2, v1, v2], stem) => {
      const opposite = /opposite directions/.test(stem);
      const rel = opposite ? v1 + v2 : Math.abs(v1 - v2);
      const u = rel * 5 / 18;
      return sc((L1 + L2) / u, `${opposite ? "Opposite directions: add the speeds" : "Same direction: subtract the speeds"} = ${opposite ? `${v1} + ${v2}` : `${Math.max(v1, v2)} \u2212 ${Math.min(v1, v2)}`} = ${rel} km/h = ${rel} \xD7 5/18 = ${f(u)} m/s.`, `Distance to cover = ${L1} + ${L2} = ${L1 + L2} m, so time = ${L1 + L2}/${f(u)} = ${f((L1 + L2) / u)} s.`);
    }
  },
  {
    re: /Two trains running .* cross each other in/,
    make: ([v1, v2, t, L1], stem) => {
      const opposite = /opposite directions/.test(stem);
      const rel = opposite ? v1 + v2 : Math.abs(v1 - v2);
      const u = rel * 5 / 18;
      return sc(u * t - L1, `Relative speed = ${rel} km/h = ${rel} \xD7 5/18 = ${f(u)} m/s.`, `Total length = ${f(u)} \xD7 ${t} = ${f(u * t)} m.`, `Second train = ${f(u * t)} \u2212 ${L1} = ${f(u * t - L1)} m.`);
    }
  }
];
var TSD_BOAT = [
  {
    re: /covers .* km downstream in .* and the same distance upstream/,
    make: ([D, t1, t2]) => {
      const dn = D / t1;
      const up = D / t2;
      return sc((dn + up) / 2, `Downstream = ${D}/${t1} = ${f(dn)} km/h; upstream = ${D}/${t2} = ${f(up)} km/h.`, `Still water = (down + up)/2 = (${f(dn)} + ${f(up)})/2 = ${f((dn + up) / 2)} km/h.`);
    }
  },
  {
    re: /The downstream speed of a boat is/,
    make: ([dn, up]) => sc((dn - up) / 2, `Stream = (down \u2212 up)/2 = (${dn} \u2212 ${up})/2 = ${f((dn - up) / 2)} km/h.`)
  },
  {
    re: /goes .* km upstream in .* hours\. If the speed of the stream/,
    make: ([D, t2, s]) => {
      const up = D / t2;
      const dn = up + 2 * s;
      return sc(D / dn, `Upstream = ${D}/${t2} = ${f(up)} km/h.`, `Downstream = upstream + 2 \xD7 stream = ${f(up)} + ${2 * s} = ${f(dn)} km/h.`, `Time = ${D}/${f(dn)} = ${f(D / dn)} hours.`);
    }
  },
  {
    re: /rows .* km upstream and returns/,
    make: ([b, s, D]) => {
      const up = b - s;
      const dn = b + s;
      return sc(D / up + D / dn, `Upstream = ${b} \u2212 ${s} = ${up} km/h; downstream = ${b} + ${s} = ${dn} km/h.`, `Time = ${D}/${up} + ${D}/${dn} = ${f(D / up)} + ${f(D / dn)} = ${f(D / up + D / dn)} hours.`);
    }
  }
];
var TSD_AVG = [
  {
    re: /returns the same/,
    make: ([, v1, , v2]) => {
      const avg = 2 * v1 * v2 / (v1 + v2);
      return sc(avg, `Same distance both ways: average speed = 2xy/(x + y).`, `= 2 \xD7 ${v1} \xD7 ${v2}/(${v1} + ${v2}) = ${f(2 * v1 * v2)}/${v1 + v2} = ${f(avg)} km/h.`);
    }
  },
  {
    re: /then another/,
    make: ([d1, v1, d2, v2]) => {
      const t1 = d1 / v1;
      const t2 = d2 / v2;
      return sc((d1 + d2) / (t1 + t2), `Time = ${d1}/${v1} + ${d2}/${v2} = ${f(t1)} + ${f(t2)} = ${f(t1 + t2)} h.`, `Average speed = total distance \xF7 total time = ${d1 + d2}/${f(t1 + t2)} = ${f((d1 + d2) / (t1 + t2))} km/h.`);
    }
  }
];
var TSD_MEET = [
  {
    re: /After how many hours will they meet/,
    make: ([D, va, vb]) => sc(D / (va + vb), `Moving towards each other, speeds add: ${va} + ${vb} = ${va + vb} km/h.`, `Time = ${D} \xF7 ${va + vb} = ${f(D / (va + vb))} hours.`)
  },
  {
    re: /At what distance from P will they meet/,
    make: ([D, va, vb]) => {
      const t = D / (va + vb);
      return sc(va * t, `Speeds add: ${va} + ${vb} = ${va + vb} km/h, so they meet after ${D}/${va + vb} = ${f(t)} h.`, `Distance from P = ${va} \xD7 ${f(t)} = ${f(va * t)} km.`);
    }
  }
];
var TSD_CHASE = [
  {
    re: /After how many hours of the .* start will it overtake/,
    make: ([v1, gap, v2]) => {
      const lead = v1 * gap;
      return sc(lead / (v2 - v1), `Head start = ${v1} \xD7 ${gap} = ${lead} km.`, `Relative speed = ${v2} \u2212 ${v1} = ${v2 - v1} km/h.`, `Time = ${lead} \xF7 ${v2 - v1} = ${f(lead / (v2 - v1))} hours.`);
    }
  },
  {
    re: /At what distance from the station will/,
    make: ([v1, gap, v2]) => {
      const lead = v1 * gap;
      const t = lead / (v2 - v1);
      return sc(v2 * t, `Head start = ${v1} \xD7 ${gap} = ${lead} km; relative speed = ${v2} \u2212 ${v1} = ${v2 - v1} km/h.`, `Catch-up time = ${lead}/${v2 - v1} = ${f(t)} h.`, `Distance = ${v2} \xD7 ${f(t)} = ${f(v2 * t)} km.`);
    }
  }
];
var TSD_LATE = [
  {
    re: /reaches his destination .* minutes late/,
    make: ([v1, late, v2, early]) => {
      const tot = late + early;
      const k = v1 * v2 / (v2 - v1);
      return sc(k * tot / 60, `Total time difference = ${late} + ${early} = ${tot} min = ${tot}/60 h.`, `Distance = (${v1} \xD7 ${v2}/(${v2} \u2212 ${v1})) \xD7 ${tot}/60 = ${f(k)} \xD7 ${tot}/60 = ${f(k * tot / 60)} km.`);
    }
  }
];
var TSD_RATIO = [
  {
    re: /of his usual speed and reaches/,
    make: ([a, b, extra]) => sc(extra * a / (b - a), `Speed ${a}/${b} of usual means time is ${b}/${a} of usual, so the extra time is (${b} \u2212 ${a})/${a} = ${b - a}/${a} of the usual time.`, `Usual time = ${extra} \xD7 ${a}/${b - a} = ${f(extra * a / (b - a))} minutes.`)
  }
];
var TSD_RACE = [
  {
    re: /In a 1 km race/,
    make: (n) => {
      const lead = n[1];
      const gap = n[2];
      const vb = lead / gap;
      const tb = 1e3 / vb;
      return sc(tb - gap, `The loser covers ${lead} m in ${gap} s, so his speed = ${lead}/${gap} = ${f(vb)} m/s.`, `His time for 1000 m = 1000/${f(vb)} = ${f(tb)} s.`, `Winner's time = ${f(tb)} \u2212 ${gap} = ${f(tb - gap)} s.`);
    }
  }
];
var MX_ALLIGATION = [
  {
    re: /In what ratio must/,
    make: ([a, b, c]) => sc(ratio(b - c, c - a), `Alligation cross: cheaper : dearer = (dearer \u2212 mean) : (mean \u2212 cheaper).`, `= (${b} \u2212 ${c}) : (${c} \u2212 ${a}) = ${b - c} : ${c - a} = ${ratio(b - c, c - a)}.`)
  },
  {
    re: /How many kg of the cheaper variety/,
    make: ([a, b, qty, c]) => {
      const x = b - c;
      const y = c - a;
      return sc(qty * x / (x + y), `Alligation: cheaper : dearer = (${b} \u2212 ${c}) : (${c} \u2212 ${a}) = ${x} : ${y}.`, `Cheaper = ${qty} \xD7 ${ratio(x, y).split(" : ")[0]}/${(x + y) / gcd2(x, y)} = ${f(qty * x / (x + y))} kg.`);
    }
  }
];
var MX_MILKWATER = [
  {
    re: /How many litres of water must be added/,
    make: ([total2, a, b, p, q]) => {
      const milk = total2 * a / (a + b);
      const water = total2 - milk;
      const newWater = milk * q / p;
      return sc(newWater - water, `Milk = ${total2} \xD7 ${a}/${a + b} = ${f(milk)} L, water = ${f(water)} L.`, `Milk stays ${f(milk)} L, so new water = ${f(milk)} \xD7 ${q}/${p} = ${f(newWater)} L.`, `Water to add = ${f(newWater)} \u2212 ${f(water)} = ${f(newWater - water)} L.`);
    }
  }
];
var MX_REPLACE = [
  {
    re: /A vessel contains .* litres of pure milk/,
    make: ([x, y], stem) => {
      const times = /once more/.test(stem) ? 2 : 3;
      const g = gcd2(x, x - y);
      const steps2 = chain(x, Array(times).fill((x - y) / x));
      const left = steps2[times];
      const water = x - left;
      const frac2 = `${(x - y) / g}/${x / g}`;
      if (/What is the final ratio/.test(stem)) {
        return sc(ratio(left, water), `Each replacement keeps ${frac2} of the milk. Milk: ${steps2.map((s) => f(s)).join(" \u2192 ")} L.`, `Milk left = ${f(left)} L, water = ${x} \u2212 ${f(left)} = ${f(water)} L.`, `Ratio milk : water = ${ratio(left, water)}.`);
      }
      return sc(left, `Each replacement keeps ${frac2} of the milk. Milk: ${steps2.map((s) => f(s)).join(" \u2192 ")} L.`, `Milk finally = ${f(left)} litres.`);
    }
  }
];
var MX_CONC = [
  {
    re: /How many litres of a .* acid solution must be added/,
    make: ([q, x, p, r]) => {
      const y = x * (r - p) / (q - r);
      return sc(y, `Alligation: ${p}% solution : ${q}% solution = (${q} \u2212 ${r}) : (${r} \u2212 ${p}) = ${q - r} : ${r - p}.`, `${x} L of ${p}% needs ${x} \xD7 ${r - p}/${q - r} = ${f(y)} L of ${q}%.`);
    }
  },
  {
    re: /What is the percentage of acid in the mixture/,
    make: ([x, p, y, q]) => {
      const c = (x * p + y * q) / (x + y);
      return sc(c, `Weighted average = (${x} \xD7 ${p} + ${y} \xD7 ${q})/(${x} + ${y}).`, `= ${f(x * p + y * q)}/${x + y} = ${f(c)}%.`);
    }
  }
];
var MX_PROFIT = [
  {
    re: /At what price per kg should he sell/,
    make: ([a, b, m, n, pct]) => {
      const cost = (m * a + n * b) / (m + n);
      return sc(cost * (100 + pct) / 100, `Cost of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${rs(cost)} per kg.`, `Selling price = ${f(cost)} \xD7 (100 + ${pct})/100 = ${rs(cost * (100 + pct) / 100)} per kg.`);
    }
  },
  {
    re: /what is the profit percentage/,
    make: ([a, b, m, n, sp]) => {
      const cost = (m * a + n * b) / (m + n);
      return sc((sp - cost) / cost * 100, `Cost of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${rs(cost)} per kg.`, `Profit % = (${f(sp)} \u2212 ${f(cost)})/${f(cost)} \xD7 100 = ${f((sp - cost) / cost * 100)}%.`);
    }
  }
];
var MX_VESSELS = [
  {
    re: /Vessel A contains/,
    make: ([v1, a1, b1, v2, a2, b2], stem) => {
      const m1 = v1 * a1 / (a1 + b1);
      const w1 = v1 - m1;
      const m2 = v2 * a2 / (a2 + b2);
      const w2 = v2 - m2;
      const head = [`Vessel A (${v1} L, ${a1} : ${b1}): milk ${f(m1)} L, water ${f(w1)} L.`, `Vessel B (${v2} L, ${a2} : ${b2}): milk ${f(m2)} L, water ${f(w2)} L.`];
      if (/ratio of milk to water in the new mixture/.test(stem)) return sc(ratio(m1 + m2, w1 + w2), ...head, `Total milk : water = ${f(m1 + m2)} : ${f(w1 + w2)} = ${ratio(m1 + m2, w1 + w2)}.`);
      return sc(w1 + w2, ...head, `Total water = ${f(w1)} + ${f(w2)} = ${f(w1 + w2)} litres.`);
    }
  }
];
var MX_REMOVE = [
  {
    re: /litres of the mixture is removed and then/,
    make: ([V, M, out], stem) => {
      const addW = Number(/(\d+) litres of water/.exec(stem.split("removed and then")[1] ?? "")?.[1] ?? 0);
      const addM = Number(/(\d+) litres of milk/.exec(stem.split("removed and then")[1] ?? "")?.[1] ?? 0);
      const milk0 = V * M / 100;
      const after = milk0 * (V - out) / V;
      const milk = after + addM;
      const vol = V - out + addW + addM;
      return sc(milk / vol * 100, `Milk = ${M}% of ${V} = ${f(milk0)} L.`, `Removing ${out} L leaves ${V - out}/${V} of it: ${f(milk0)} \xD7 ${V - out}/${V} = ${f(after)} L of milk.`, `Add: milk = ${f(after)} + ${addM} = ${f(milk)} L; volume = ${V} \u2212 ${out}${addW ? ` + ${addW}` : ""}${addM ? ` + ${addM}` : ""} = ${vol} L.`, `Milk % = ${f(milk)}/${vol} \xD7 100 = ${f(milk / vol * 100)}%.`);
    }
  }
];
var MX_PRICE = [
  {
    re: /What is the cost of the mixture per kg/,
    make: ([a, b, m, n]) => {
      const mean = (m * a + n * b) / (m + n);
      return sc(mean, `Weighted average = (${m} \xD7 ${a} + ${n} \xD7 ${b})/(${m} + ${n}).`, `= ${f(m * a + n * b)}/${m + n} = ${rs(mean)} per kg.`);
    }
  }
];
var MX_ALLOYS = [
  {
    re: /Two alloys contain copper and zinc/,
    make: ([c1, z1, c2, z2, m, n]) => {
      const cu1 = m * c1 / (c1 + z1);
      const cu2 = n * c2 / (c2 + z2);
      const cu = cu1 + cu2;
      const zn = m + n - cu;
      return sc(ratio(cu, zn), `Copper in the 1st = ${m} \xD7 ${c1}/${c1 + z1} = ${f(cu1)} kg; in the 2nd = ${n} \xD7 ${c2}/${c2 + z2} = ${f(cu2)} kg.`, `Copper = ${f(cu)} kg, zinc = ${m + n} \u2212 ${f(cu)} = ${f(zn)} kg.`, `Ratio copper : zinc = ${ratio(cu, zn)}.`);
    }
  }
];
var RULES2 = {
  "si-basic": SI_BASIC,
  "si-twoamounts": SI_TWO,
  "si-doubling": SI_DOUBLING,
  "si-split": SI_SPLIT,
  "ci-basic": CI_BASIC,
  "ci-si-diff": CI_DIFF,
  "ci-halfyearly": CI_HALF,
  "ci-instalments": CI_INSTALMENTS,
  "ci-rate-from-amounts": CI_RATE,
  "ci-si-rate": CI_SI_RATE,
  "tw-together": TW_TOGETHER,
  "tw-leaves": TW_LEAVES,
  "tw-pipes": TW_PIPES,
  "tw-efficiency": TW_EFFICIENCY,
  "tw-wages": TW_WAGES,
  "tw-alternate": TW_ALTERNATE,
  "tw-partial": TW_PARTIAL,
  "tw-mandays": TW_MANDAYS,
  "tw-threepairs": TW_THREE,
  "sd-trainplatform": TSD_PLATFORM,
  "sd-trains": TSD_TRAINS,
  "sd-boat": TSD_BOAT,
  "sd-avgspeed": TSD_AVG,
  "sd-meeting": TSD_MEET,
  "sd-chase": TSD_CHASE,
  "sd-lateearly": TSD_LATE,
  "sd-speedratio": TSD_RATIO,
  "sd-race": TSD_RACE,
  "mx-alligation": MX_ALLIGATION,
  "mx-milkwater": MX_MILKWATER,
  "mx-replacement": MX_REPLACE,
  "mx-concentration": MX_CONC,
  "mx-profitmix": MX_PROFIT,
  "mx-twovessels": MX_VESSELS,
  "mx-removeadd": MX_REMOVE,
  "mx-weightedprice": MX_PRICE,
  "mx-alloys": MX_ALLOYS,
  // the later chapters keep their rules in ./groups
  ...GROUP.rules,
  ...GROUP2.rules,
  ...GROUP3.rules,
  ...GROUP4.rules,
  ...GROUP5.rules,
  ...GROUP6.rules
};
function shortcutFor(template, stem) {
  const rule = RULES2[template]?.find((r) => r.re.test(stem));
  return rule ? rule.make(numbersIn(stem), stem) : null;
}

// src/lib/arithmetic/chapters.ts
var LEVELS = ["easy", "medium", "hard"];
var QUESTION_COUNTS = [5, 10, 15, 20, 30];
var MAX_QUESTIONS = 30;
var BASE_CHAPTERS = [
  {
    id: "time-work",
    title: "Time & Work",
    blurb: "Work together, leaving midway, pipes and cisterns, efficiency, wages, men and women.",
    icon: "\u2699",
    topic: "time-work",
    levels: {
      easy: ["tw-together", "tw-partial", "tw-alternate", "tw-mandays"],
      medium: ["tw-together", "tw-leaves", "tw-pipes", "tw-efficiency", "tw-wages", "tw-alternate", "tw-partial", "tw-mandays"],
      hard: ["tw-together", "tw-leaves", "tw-pipes", "tw-efficiency", "tw-wages", "tw-alternate", "tw-mandays", "tw-threepairs"]
    }
  },
  {
    id: "time-speed-distance",
    title: "Time, Speed & Distance",
    blurb: "Trains and platforms, relative speed, meeting and chasing, average speed, late and early.",
    icon: "\u{1F686}",
    topic: "speed-distance",
    levels: {
      easy: ["sd-trainplatform", "sd-meeting", "sd-chase"],
      medium: ["sd-trainplatform", "sd-trains", "sd-avgspeed", "sd-meeting", "sd-chase", "sd-speedratio"],
      hard: ["sd-trainplatform", "sd-trains", "sd-avgspeed", "sd-chase", "sd-speedratio", "sd-lateearly", "sd-race"]
    }
  },
  {
    id: "boats-streams",
    title: "Boats & Streams",
    blurb: "Upstream and downstream speeds, still water, the stream, time ratios and round trips.",
    icon: "\u26F5",
    topic: "speed-distance",
    levels: {
      easy: ["bs-direct", "sd-boat", "bs-timeratio"],
      medium: ["sd-boat", "bs-timeratio", "bs-twojourneys", "bs-upfromdown", "bs-ntimes"],
      hard: ["sd-boat", "bs-upfromdown", "bs-ntimes", "bs-roundtrip-average", "bs-speedratio", "bs-twojourneys"]
    }
  },
  {
    id: "mixtures-alligation",
    title: "Mixtures & Alligation",
    blurb: "Alligation cross, milk and water, replacement, concentration, alloys and mixed vessels.",
    icon: "\u2697",
    topic: "mixture-alligation",
    levels: {
      easy: ["mx-weightedprice", "mx-alligation", "mx-milkwater"],
      medium: ["mx-alligation", "mx-milkwater", "mx-replacement", "mx-concentration", "mx-profitmix", "mx-twovessels", "mx-weightedprice"],
      hard: ["mx-alligation", "mx-milkwater", "mx-replacement", "mx-concentration", "mx-profitmix", "mx-twovessels", "mx-removeadd", "mx-alloys"]
    }
  },
  {
    id: "simple-interest",
    title: "Simple Interest",
    blurb: "Interest, amount, rate and time, doubling and tripling, two amounts, money split between rates.",
    icon: "\u20B9",
    topic: "interest",
    levels: {
      easy: ["si-basic", "si-doubling"],
      medium: ["si-basic", "si-twoamounts", "si-doubling"],
      hard: ["si-basic", "si-twoamounts", "si-split"]
    }
  },
  {
    id: "compound-interest",
    title: "Compound Interest",
    blurb: "CI and amount, half-yearly compounding, the CI \u2212 SI difference, instalments, rate from amounts.",
    icon: "\uFF05",
    topic: "interest",
    levels: {
      easy: ["ci-basic", "ci-rate-from-amounts"],
      medium: ["ci-basic", "ci-si-diff", "ci-halfyearly", "ci-rate-from-amounts"],
      hard: ["ci-basic", "ci-si-diff", "ci-halfyearly", "ci-instalments", "ci-si-rate"]
    }
  }
];
var GROUPS = [GROUP, GROUP2, GROUP3, GROUP4, GROUP5, GROUP6];
var CHAPTERS = [...BASE_CHAPTERS, ...GROUPS.flatMap((g) => g.chapters)];
var CHAPTER_IDS = CHAPTERS.map((c) => c.id);
var chapterById = (id) => CHAPTERS.find((c) => c.id === id);
var isLevel = (v) => typeof v === "string" && LEVELS.includes(v);
var TEMPLATES = new Map([
  ...[...INTEREST_TPLS, ...TIMEWORK_TPLS, ...SPEED_TPLS, ...MIXTURE_TPLS, ...PERCENTAGE_TPLS, ...PROFIT_TPLS, ...RATIO_TPLS, ...AGES_TPLS, ...MENSURATION_TPLS, ...NUMBER_TPLS, ...PROB_TPLS].map((t) => [t.name, t.gen]),
  ...BOAT_TEMPLATES.map((t) => [t.name, t.gen]),
  ...GROUPS.flatMap((g) => g.templates).map((t) => [t.name, t.gen])
]);
var GEN_DIFFICULTY = { easy: "medium", medium: "medium", hard: "hard" };
var FALLBACK_SHORTCUT = ["Use the standard method shown in the working below."];
function generatePractice(chapter, level, count, seed) {
  const info = chapterById(chapter);
  if (!info) throw new Error(`Unknown chapter "${chapter}".`);
  const n = Math.max(1, Math.min(MAX_QUESTIONS, Math.floor(count)));
  const rng = createRng(seed);
  const difficulty = GEN_DIFFICULTY[level];
  const names = info.levels[level];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let order = [];
  let guard = 0;
  while (out.length < n) {
    if (++guard > n * 40) throw new Error(`Could not build ${n} different ${chapter} questions at ${level} level.`);
    if (!order.length) order = rng.shuffle(names);
    const name = order.pop();
    const gen = TEMPLATES.get(name);
    if (!gen) throw new Error(`Chapter "${chapter}" names an unknown template "${name}".`);
    let draft = null;
    for (let tries = 0; tries < 300 && !draft; tries++) {
      try {
        const candidate = gen(rng, difficulty);
        if (!seen.has(candidate.stem)) draft = candidate;
      } catch (err) {
        if (!(err instanceof Reject)) throw err;
      }
    }
    if (!draft) continue;
    seen.add(draft.stem);
    const sc2 = draft.shortcut ?? shortcutFor(name, draft.stem);
    out.push({
      id: `${chapter}-${level}-${seed}-${out.length}`,
      index: out.length,
      chapter,
      level,
      template: name,
      topic: info.topic,
      stem: draft.stem,
      options: draft.options,
      answer: draft.answer,
      working: draft.explanation,
      shortcut: sc2 ? sc2.lines : FALLBACK_SHORTCUT,
      shortcutValue: sc2 ? sc2.value : ""
    });
  }
  return out;
}
var newSeed = () => Math.random() * 4294967295 >>> 0;
export {
  CHAPTERS,
  CHAPTER_IDS,
  LEVELS,
  MAX_QUESTIONS,
  QUESTION_COUNTS,
  chapterById,
  generatePractice,
  isLevel,
  newSeed
};
