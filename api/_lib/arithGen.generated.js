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
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return {
    next,
    int,
    pick: (arr) => arr[int(0, arr.length - 1)],
    shuffle,
    sample: (arr, n) => shuffle(arr).slice(0, n),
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
    const sgn = below.length < 8 && (above.length >= 8 || rng.chance(0.5)) ? -1 : 1;
    const mag = Math.max(step, Math.abs(ansV) * rng.pick(rels));
    const bump = rng.chance(0.55) ? unit * rng.int(1, 5) : mag;
    push(ansV + sgn * bump);
  }
  need(below.length + above.length >= 4, "not enough distractors");
  const useNone = o.none !== void 0 && rng.chance(o.none);
  const noneCorrect = useNone && rng.chance(0.5);
  const slots = useNone ? 4 : 5;
  const layoutAsc = (o.sort ?? (rng.chance(0.55) ? "asc" : "none")) === "asc";
  const sep = Math.max(step, Math.abs(ansV) * 0.02);
  const pickSide = (arr, nMist, k, taken) => {
    const ordered = [...rng.shuffle(arr.slice(0, nMist)), ...rng.shuffle(arr.slice(nMist))];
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

// src/lib/mocks/quant/arith2.ts
var P = (n) => F(n);
var pc = (n) => typeof n === "number" ? String(n) : decStr(n, 2);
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
  let cur = P(Pn);
  const years = [];
  for (let i = 0; i < n; i++) {
    cur = fmul(cur, g);
    years.push(cur);
  }
  return { amt: cur, years };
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
  const { amt, years } = ciAmount(Pn, r, n);
  need(fint(amt), "amount not integral");
  ensure(feq(amt, fdiv(fmul(P(Pn), P((100 + r) ** n)), P(100 ** n))), "compound interest mismatch");
  const ci = amt.n - Pn;
  const si = Pn * r * n / 100;
  const form = rng.int(0, 1);
  const why = `Amount after ${n} years = ${Pn} \xD7 (${100 + r}/100)^${n} = ${years.map((y) => pc(y)).join(" \u2192 ")}.
CI = ${amt.n} \u2212 ${Pn} = ${ci}.`;
  if (form === 0) return nq(rng, "interest", `What is the compound interest on ${inr(Pn)} at ${r}% per annum for ${n} years?`, ci, [si, amt.n, Pn * r * (n + 1) / 100, ci + 100], why, { pre: "\u20B9" });
  return nq(rng, "interest", `What amount will ${inr(Pn)} become in ${n} years at ${r}% per annum compounded annually?`, amt, [Pn + si, ci, Pn + si + 100], why, { pre: "\u20B9" });
}
function ciSiDiff(rng, d) {
  const r = rng.pick([5, 10, 15, 20, 25]);
  const three = d === "hard" && rng.chance(0.5);
  const n = three ? 3 : 2;
  const step = three ? lcm(100 ** 3 / gcd(100 ** 3, r * r * (300 + r)), 100) : 1e4 / gcd(1e4, r * r);
  const Pn = rstep(rng, 2e3, 4e4, Math.max(100, step));
  const ci = fsub(ciAmount(Pn, r, n).amt, P(Pn));
  const si = P(Pn * r * n / 100);
  const diff = fsub(ci, si);
  need(fint(diff) && diff.n > 0, "difference not integral");
  const formula = three ? fdiv(P(Pn * r * r * (300 + r)), P(1e6)) : fdiv(P(Pn * r * r), P(1e4));
  ensure(feq(diff, formula), "CI-SI difference mismatch");
  const form = rng.int(0, three ? 0 : 2);
  if (form === 0) return nq(rng, "interest", `What is the difference between the compound interest and the simple interest on ${inr(Pn)} at ${r}% per annum for ${n} years?`, diff, [si, ci, fdiv(P(Pn * r), P(100)), fadd(diff, P(Pn / 100))], three ? `CI \u2212 SI (3 years) = P(r/100)\xB2(3 + r/100) = ${Pn} \xD7 (${r}/100)\xB2 \xD7 (3 + ${r}/100) = ${inr(diff.n)}.` : `CI \u2212 SI (2 years) = P(r/100)\xB2 = ${Pn} \xD7 (${r}/100)\xB2 = ${inr(diff.n)}.`, { pre: "\u20B9" });
  if (form === 1) return nq(rng, "interest", `The difference between the compound interest and the simple interest on a certain sum at ${r}% per annum for 2 years is ${inr(diff.n)}. What is the sum?`, Pn, [fdiv(P(diff.n * 100), P(r)), diff.n * 100, fdiv(P(diff.n * 1e4), P(r * r * 2)), Pn + 1e3], `CI \u2212 SI = P(r/100)\xB2 \u21D2 ${diff.n} = P \xD7 (${r}/100)\xB2.
P = ${diff.n} \xD7 10000/${r * r} = ${inr(Pn)}.`, { pre: "\u20B9" });
  return nq(rng, "interest", `The difference between the compound interest and the simple interest on ${inr(Pn)} for 2 years is ${inr(diff.n)}. What is the rate of interest per annum?`, r, [r * 2, r / 2, r + 5, fdiv(P(diff.n * 100), P(Pn)).n], `CI \u2212 SI = P(r/100)\xB2 \u21D2 ${diff.n} = ${Pn} \xD7 r\xB2/10000.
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
  const years = rng.pick([1, 1.5]);
  const periods = years * 2;
  const reduced = F(200 + r, 200);
  const Pn = rstep(rng, 2e3, 4e4, lcm(reduced.d ** periods, 100));
  let cur = P(Pn);
  for (let i = 0; i < periods; i++) cur = fmul(cur, reduced);
  need(fint(cur), "not integral");
  ensure(feq(cur, fdiv(fmul(P(Pn), P((200 + r) ** periods)), P(200 ** periods))), "half-yearly mismatch");
  const ci = cur.n - Pn;
  const annual = ciAmount(Pn, r, Math.ceil(years)).amt;
  const form = rng.int(0, 1);
  const why = `Rate per half-year = ${r / 2}%, number of half-years = ${periods}.
Amount = ${Pn} \xD7 (${200 + r}/200)^${periods} = ${inr(cur.n)}.
CI = ${cur.n} \u2212 ${Pn} = ${ci}.`;
  if (form === 0) return nq(rng, "interest", `What is the compound interest on ${inr(Pn)} at ${r}% per annum for ${years} ${years === 1 ? "year" : "years"}, interest being compounded half-yearly?`, ci, [cur.n, Pn * r * years / 100, annual.n - Pn, ci + 100], why, { pre: "\u20B9" });
  return nq(rng, "interest", `What amount will ${inr(Pn)} become in ${years} ${years === 1 ? "year" : "years"} at ${r}% per annum compounded half-yearly?`, cur, [fadd(P(Pn), P(Pn * r * years / 100)), annual, P(ci)], why, { pre: "\u20B9" });
}
function siDoubling(rng) {
  const x = rng.pick([4, 5, 8, 10, 20, 25]);
  const m = rng.pick([2, 3, 4]);
  const form = rng.int(0, 2);
  if (form === 0) return nq(rng, "interest", `At what rate of simple interest per annum will a sum of money become ${m} times itself in ${x} years?`, F((m - 1) * 100, x), [100 / x, (m - 1) * 10, m * 100 / x, (m - 1) * 100 / (x + 1)], `Interest = ${m - 1} \xD7 principal in ${x} years.
Rate = ${(m - 1) * 100}/${x} = ${pc(F((m - 1) * 100, x))}%.`, { post: "%" });
  if (form === 1) return nq(rng, "interest", `A sum of money doubles itself in ${x} years at simple interest. In how many years will it become ${m + 1} times itself?`, m * x, [(m + 1) * x, x * 2, m * x + x, x + m], `Doubles in ${x} years \u21D2 interest = principal in ${x} years.
To become ${m + 1} times, interest = ${m} \xD7 principal \u21D2 ${m} \xD7 ${x} = ${m * x} years.`, { post: " years" });
  const rr = F(100, x);
  return nq(rng, "interest", `In how many years will a sum of money become ${m} times itself at ${pc(rr)}% per annum simple interest?`, F((m - 1) * x, 1), [x, m * x, (m - 1) * x + 2, (m + 1) * x], `Interest needed = ${m - 1} \xD7 principal.
Time = ${(m - 1) * 100}/${pc(rr)} = ${(m - 1) * x} years.`, { post: " years" });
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
    return nq(rng, "interest", `${nm} lent ${inr(X)} in two parts, one at ${r1}% and the other at ${r2}% per annum simple interest. If the total interest after 1 year is ${inr(I)}, what is the amount lent at ${r1}%?`, p1, [p2, X / 2, p1 + 1e3, fdiv(P(I * 100), P(r1)).n], `Let the part at ${r1}% be x: ${r1}x/100 + ${r2}(${X} \u2212 x)/100 = ${I}.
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
    const L = fmul(P(I), fadd(q, fmul(q, q)));
    if (!fint(L)) continue;
    let bal = L;
    bal = fsub(fmul(bal, F(100 + r, 100)), P(I));
    bal = fsub(fmul(bal, F(100 + r, 100)), P(I));
    ensure(bal.n === 0, "instalment schedule does not clear the loan");
    const nm = pickMen(rng, 1)[0];
    return nq(rng, "interest", `${nm} borrowed ${inr(L.n)} at ${r}% per annum compound interest and agreed to repay it in two equal annual instalments. What is the amount of each instalment?`, I, [fdiv(P(L.n), P(2)), fdiv(fmul(P(L.n), F(100 + r, 100)), P(2)), I + 100, fadd(fdiv(P(L.n), P(2)), P(L.n * r / 100)).n], `Let each instalment be x: x/(1 + ${r}/100) + x/(1 + ${r}/100)\xB2 = ${L.n}.
x \xD7 (${pc(q)} + ${pc(fmul(q, q))}) = ${L.n} \u21D2 x = ${inr(I)}.`, { pre: "\u20B9" });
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
  const rate = fdiv(fmul(fsub(a3, a2), P(100)), a2);
  ensure(feq(rate, P(r)), "rate from amounts mismatch");
  return nq(rng, "interest", `A sum of money amounts to ${inr(a2.n)} in 2 years and to ${inr(a3.n)} in 3 years at compound interest (compounded annually). What is the rate of interest per annum?`, r, [r + 5, r - 2 > 0 ? r - 2 : r + 2, fdiv(P(100 * (a3.n - a2.n)), P(a3.n)).n, r * 2], `Interest for the 3rd year = ${a3.n} \u2212 ${a2.n} = ${a3.n - a2.n}, earned on ${a2.n}.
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
    const days = e.map((x) => W / x);
    const tog = W / s;
    if (days.some((x) => x < 5 || x > 90) || tog < 2 || tog > 40 || new Set(days).size < n) continue;
    const inv = days.reduce((acc, x) => fadd(acc, F(1, x)), F(0));
    ensure(feq(fdiv(P(1), inv), F(tog)), "time-work mismatch between LCM and fraction methods");
    const nm = rng.chance(0.5) ? ["A", "B", "C"].slice(0, n) : pickNames(rng, n);
    const who = n === 2 ? `${nm[0]} and ${nm[1]}` : `${nm[0]}, ${nm[1]} and ${nm[2]}`;
    const form = rng.int(0, 1);
    const why = `Take total work = LCM = ${W} units.
Efficiencies: ${nm.map((x, i) => `${x} = ${W}/${days[i]} = ${e[i]}`).join(", ")}.
Together = ${s} units/day \u21D2 ${W}/${s} = ${tog} days.`;
    if (form === 0) return nq(rng, "time-work", `${who} can complete a piece of work ${n === 2 ? "alone " : ""}in ${days.join(", ").replace(/, ([^,]*)$/, " and $1")} days respectively. In how many days will they complete it working together?`, tog, [days[0], fval(F(days.reduce((a, b) => a + b, 0), n)), tog + 1, tog * 2], why, { post: " days" });
    return nq(rng, "time-work", `${nm[0]} can do a work in ${days[0]} days and ${nm[1]} in ${days[1]} days${n === 3 ? `, while ${nm[2]} can do it in ${days[2]} days` : ""}. If all of them work together, in how many days will the work be finished?`, tog, [fval(F(days.reduce((a, b) => a + b, 0), n)), Math.max(...days) - Math.min(...days), tog + 2, tog * 2], why, { post: " days" });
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
    const T = (W + eA * k) / (eA + eB);
    if (T <= k || T > 40 || a > 60 || b > 60 || a < 6 || b < 6) continue;
    const lhs = fadd(fmul(F(T - k), F(1, a)), fmul(F(T), F(1, b)));
    ensure(feq(lhs, F(1)), "leaving-midway: schedule does not complete the work");
    const [pa, pb] = rng.chance(0.5) ? ["A", "B"] : pickNames(rng, 2);
    return nq(rng, "time-work", `${pa} and ${pb} can complete a work in ${a} days and ${b} days respectively. They start working together, but ${pa} leaves ${k} days before the work is completed. In how many days is the whole work completed?`, T, [Math.round(a * b / (a + b)), T - 1, T + 2, a - k], `Total work = ${W} units; ${pa} = ${eA}/day, ${pb} = ${eB}/day.
${pb} works all T days, ${pa} works (T \u2212 ${k}) days: ${eA}(T \u2212 ${k}) + ${eB}T = ${W}.
${eA + eB}T = ${W + eA * k} \u21D2 T = ${T} days.`, { post: " days" });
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
    const T = W / net;
    if (a > 60 || b > 60 || c > 80 || T > 60 || T < 3 || a < 3 || b < 3 || c < 3) continue;
    const inv = fsub(fadd(F(1, a), F(1, b)), F(1, c));
    ensure(feq(fdiv(P(1), inv), F(T)), "pipes mismatch between methods");
    const form = rng.int(0, d === "hard" ? 2 : 1);
    const why = `Tank capacity = LCM = ${W} units.
A fills ${eA}/h, B fills ${eB}/h, C empties ${eC}/h.
Net = ${eA} + ${eB} \u2212 ${eC} = ${net}/h.`;
    if (form === 0) return nq(rng, "time-work", `Pipe A can fill a tank in ${a} hours and pipe B in ${b} hours, while pipe C can empty the full tank in ${c} hours. If all three pipes are opened together, in how many hours will the tank be completely filled?`, T, [fval(F(a * b, a + b)), T + 1, T * 2, fval(F(a + b - c, 1))], `${why}
Time = ${W}/${net} = ${T} hours.`, { post: " hours" });
    if (form === 1) return nq(rng, "time-work", `Pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, while pipe C, fitted at the bottom, can empty the full tank in ${c} hours. If all three pipes are open, how long will it take to fill the empty tank?`, T, [fval(F(a * b, a + b)), T - 1 > 0 ? T - 1 : T + 3, T + 3, c - a], `${why}
Time = ${W}/${net} = ${T} hours.`, { post: " hours" });
    const eL = eC;
    const withLeak = W / (eA - eL > 0 ? eA - eL : 1);
    if (eA - eL <= 0 || withLeak > 90) continue;
    ensure(feq(fdiv(P(1), fsub(F(1, a), F(1, c))), F(withLeak)), "leak mismatch");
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
    const T = rng.int(2, 14) * u;
    const alone = (u + v) * T / u;
    const other = (u + v) * T / v;
    if (!Number.isInteger(alone) || !Number.isInteger(other) || alone > 80 || other > 120) continue;
    ensure(feq(fadd(F(1, alone), F(1, other)), F(1, T)), "efficiency mismatch");
    const nm = pickNames(rng, 2);
    if (rng.chance(0.5)) return nq(rng, "time-work", `${nm[0]} is ${p}% more efficient than ${nm[1]}. Working together they can finish a job in ${T} days. In how many days can ${nm[0]} alone finish the job?`, alone, [other, T * 2, fval(F(T * (100 + p), 100)), T + p / 10], `Efficiency ratio ${nm[0]} : ${nm[1]} = ${100 + p} : 100 = ${u} : ${v}.
Total work = (${u} + ${v}) \xD7 ${T} = ${(u + v) * T} units.
${nm[0]} alone = ${(u + v) * T}/${u} = ${alone} days.`, { post: " days" });
    return nq(rng, "time-work", `${nm[0]} is ${p}% more efficient than ${nm[1]}. Working together they can finish a job in ${T} days. In how many days can ${nm[1]} alone finish the job?`, other, [alone, T * 2, T + 10, fval(F(T * 100, 100 + p))], `Efficiency ratio ${nm[0]} : ${nm[1]} = ${u} : ${v}.
Total work = (${u} + ${v}) \xD7 ${T} = ${(u + v) * T} units.
${nm[1]} alone = ${(u + v) * T}/${v} = ${other} days.`, { post: " days" });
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
    const days = e.map((x) => W / x);
    if (days.some((x) => x > 60 || x < 4)) continue;
    const unit = rng.int(2, 25) * 20;
    const total = s * unit;
    const nm = pickNames(rng, 3);
    const i = rng.int(0, 2);
    ensure(Math.abs(total * e[i] / s - e[i] * unit) < 1e-9, "wages share mismatch");
    return nq(rng, "time-work", `${nm[0]}, ${nm[1]} and ${nm[2]} can complete a work in ${days[0]}, ${days[1]} and ${days[2]} days respectively. They work together on it and are paid ${inr(total)} in all. What is the share of ${nm[i]}?`, e[i] * unit, [total * (s - e[i]) / (2 * s), total / 3, e[i] * unit + 100, total * e[(i + 1) % 3] / s], `Efficiencies (LCM = ${W}): ${e.join(" : ")}.
Wages are shared in the ratio of work done = ${e.join(" : ")}.
${nm[i]}'s share = ${total} \xD7 ${e[i]}/${s} = ${inr(e[i] * unit)}.`, { pre: "\u20B9" });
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
    const days = 2 * W / s;
    let done = 0;
    let t = 0;
    while (done < W) {
      done += t % 2 === 0 ? eA : eB;
      t++;
    }
    ensure(done === W && t === days, "alternate-day simulation disagrees");
    return nq(rng, "time-work", `A can do a piece of work in ${a} days and B can do it in ${b} days. They work on alternate days, starting with A. In how many days will the work be completed?`, days, [Math.round(a * b / (a + b)), days + 1, days - 1 > 0 ? days - 1 : days + 2, a + b], `Total work = ${W} units; A = ${eA}/day, B = ${eB}/day.
In 2 days they do ${s} units; ${W}/${s} = ${W / s} such cycles = ${days} days.`, { post: " days" });
  }
  throw new Reject("alternate");
}
function partial(rng) {
  for (let tries = 0; tries < 300; tries++) {
    const a = rng.pick([10, 12, 15, 16, 20, 24, 25, 30, 40]);
    const b = rng.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60]);
    const x = rng.int(2, a - 2);
    const rest = fmul(fsub(F(1), F(x, a)), P(b));
    if (!fint(rest) || a === b) continue;
    const nm = pickNames(rng, 2);
    return nq(rng, "time-work", `${nm[0]} alone can complete a work in ${a} days and ${nm[1]} alone in ${b} days. ${nm[0]} works for ${x} days and then leaves. In how many more days can ${nm[1]} finish the remaining work?`, rest, [x, fval(fmul(F(x, a), P(b))), fval(rest) + 2, a - x], `Work done by ${nm[0]} = ${x}/${a}; remaining = ${a - x}/${a}.
${nm[1]} takes ${b} \xD7 ${a - x}/${a} = ${pc(rest)} days.`, { post: " days" });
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
      return nq(rng, "time-work", `${m1} men or ${w1} women can complete a work in ${D} days. In how many days can ${m2} men and ${w2} women together complete the same work?`, D2, [Math.round(m1 * D / (m2 + w2)), D2 + 2, D2 - 1 > 0 ? D2 - 1 : D2 + 3, D], `${m1} men = ${w1} women \u21D2 1 man = ${w1}/${m1} women = ${pc(F(w1, m1))} women.
${m2} men + ${w2} women = ${pc(fadd(fmul(P(m2), F(w1, m1)), P(w2)))} women.
Work = ${w1} \xD7 ${D} woman-days \u21D2 days = ${w1 * D}/${pc(fadd(fmul(P(m2), F(w1, m1)), P(w2)))} = ${D2}.`, { post: " days" });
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
    const half = fdiv(fadd(fadd(F(1, dab), F(1, dbc)), F(1, dca)), P(2));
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
    const total = u * t;
    if (total % 10 !== 0 || total < 150 || total > 900) continue;
    const L1 = rstep(rng, 50, total - 50, 10);
    const L2 = total - L1;
    if (L2 < 50) continue;
    const relSpeed = opposite ? v1 + v2 : v1 - v2;
    ensure((L1 + L2) * 18 / (5 * relSpeed) === t, "two-train crossing mismatch");
    const form = rng.int(0, 1);
    const dir = opposite ? "in opposite directions" : "in the same direction";
    if (form === 0) return nq(rng, "speed-distance", `Two trains of lengths ${L1} m and ${L2} m run on parallel tracks ${dir} at ${v1} km/h and ${v2} km/h respectively. In how many seconds will they cross each other completely?`, t, [(L1 + L2) * 18 / (5 * (opposite ? Math.abs(v1 - v2) : v1 + v2)), t + 2, t - 1, t * 2], `Relative speed = ${opposite ? `${v1} + ${v2}` : `${v1} \u2212 ${v2}`} = ${relSpeed} km/h = ${relSpeed} \xD7 5/18 = ${u} m/s.
Time = (${L1} + ${L2})/${u} = ${t} s.`, { post: " seconds" });
    return nq(rng, "speed-distance", `Two trains running ${dir} at ${v1} km/h and ${v2} km/h cross each other in ${t} seconds. If the length of the first train is ${L1} m, what is the length of the second train (in metres)?`, L2, [L1 + L2, L2 + 20, L2 - 20, u * t - 2 * L1 > 0 ? u * t - 2 * L1 : L2 + 50], `Relative speed = ${relSpeed} km/h = ${u} m/s.
Total length = ${u} \xD7 ${t} = ${total} m.
Second train = ${total} \u2212 ${L1} = ${L2} m.`, { post: " m" });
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
      const avg2 = fdiv(P(2 * v1 * v2), P(v1 + v2));
      if (!terminating(avg2, 1)) continue;
      const D = lcm(v1, v2) * rng.int(1, 2);
      const tot = fadd(F(D, v1), F(D, v2));
      ensure(feq(fdiv(P(2 * D), tot), avg2), "average speed mismatch");
      if (D > 600) continue;
      return nq(rng, "speed-distance", `${veh} covers ${D} km at ${v1} km/h and returns the same ${D} km at ${v2} km/h. What is its average speed for the whole journey (in km/h)?`, avg2, [(v1 + v2) / 2, v1, v2, fval(avg2) + 3], `Total distance = ${2 * D} km.
Time = ${D}/${v1} + ${D}/${v2} = ${pc(tot)} h.
Average speed = ${2 * D}/${pc(tot)} = ${pc(avg2)} km/h.`, { post: " km/h" });
    }
    const d1 = lcm(v1, v2) * rng.int(1, 3);
    const d2 = lcm(v1, v2) * rng.int(1, 3);
    if (d1 === d2 || d1 + d2 > 900) continue;
    const avg = fdiv(P(d1 + d2), fadd(F(d1, v1), F(d2, v2)));
    if (!terminating(avg, 1)) continue;
    return nq(rng, "speed-distance", `A person travels ${d1} km at ${v1} km/h and then another ${d2} km at ${v2} km/h. What is his average speed for the entire journey (in km/h)?`, avg, [(v1 + v2) / 2, (v1 * d1 + v2 * d2) / (d1 + d2), fval(avg) + 2, fval(avg) - 2], `Time = ${d1}/${v1} + ${d2}/${v2} = ${pc(fadd(F(d1, v1), F(d2, v2)))} h.
Average speed = ${d1 + d2}/${pc(fadd(F(d1, v1), F(d2, v2)))} = ${pc(avg)} km/h.`, { post: " km/h" });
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
    ensure(feq(fmul(fsub(F(D, v1), F(D, v2)), P(60)), P(tot)), "late/early mismatch");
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
    const T = rng.int(2, 12) * a;
    const extra = T * (b - a) / a;
    if (!Number.isInteger(extra)) continue;
    ensure(T * b / a - T === extra, "speed ratio mismatch");
    const nm = pickMen(rng, 1)[0];
    return nq(rng, "speed-distance", `${nm} walks at ${a}/${b} of his usual speed and reaches his office ${extra} minutes late. What is his usual time to reach the office (in minutes)?`, T, [T + extra, extra * 2, extra * b / a, T - extra], `New speed = ${a}/${b} of usual \u21D2 new time = ${b}/${a} of usual time.
Extra time = (${b}/${a} \u2212 1) \xD7 usual = ${b - a}/${a} \xD7 usual = ${extra}.
Usual time = ${extra} \xD7 ${a}/${b - a} = ${T} minutes.`, { post: " minutes" });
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
    const total = milk + water;
    ensure(milk * q === p * (water + addWater), "milk-water ratio mismatch");
    return nq(rng, "mixture-alligation", `A ${total} litre mixture contains milk and water in the ratio ${a} : ${b}. How many litres of water must be added to make the ratio of milk to water ${p} : ${q}?`, addWater, [Math.abs(milk - water), addWater + 5, water, milk * q / p], `Milk = ${total} \xD7 ${a}/${a + b} = ${milk} L; water = ${water} L.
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
    ensure(feq(left, fdiv(P((x - y) ** times), P(x ** (times - 1)))), "replacement mismatch");
    const water = x - left.n;
    const form = rng.int(0, 1);
    const word = times === 2 ? "twice" : "three times";
    const stem = `A vessel contains ${x} litres of pure milk. ${y} litres of milk is taken out and replaced with water. This process is repeated ${word === "twice" ? "once more" : "twice more"}.`;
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
    const y = fdiv(P(x * (r - p)), P(q - r));
    if (!fint(y) || y.n > 150) continue;
    ensure((x * p + y.n * q) * 1 === r * (x + y.n), "concentration mismatch");
    if (d === "hard" || rng.chance(0.5)) return nq(rng, "mixture-alligation", `How many litres of a ${q}% acid solution must be added to ${x} litres of a ${p}% acid solution to obtain a ${r}% acid solution?`, y, [x, y.n + 5, fdiv(P(x * (q - r)), P(r - p)), fval(y) / 2], `Alligation: (${q} \u2212 ${r}) : (${r} \u2212 ${p}) = ${q - r} : ${r - p} for ${p}% : ${q}% solutions.
${x} L of ${p}% needs ${x} \xD7 ${r - p}/${q - r} = ${y.n} L of ${q}%.`, { post: " litres" });
    const y2 = rng.int(2, 10) * 5;
    const conc = fdiv(P(x * p + y2 * q), P(x + y2));
    if (!terminating(conc, 1)) continue;
    return nq(rng, "mixture-alligation", `${x} litres of a ${p}% acid solution is mixed with ${y2} litres of a ${q}% acid solution. What is the percentage of acid in the mixture?`, conc, [(p + q) / 2, fval(conc) + 3, fval(conc) - 3, (x * p + y2 * q) / 100], `Acid = ${x} \xD7 ${p}% + ${y2} \xD7 ${q}% = ${x * p / 100} + ${y2 * q / 100} = ${(x * p + y2 * q) / 100} litres.
Volume = ${x + y2} litres.
Concentration = ${pc(conc)}%.`, { post: "%" });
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
    const cost = fdiv(P(m * a + n * b), P(m + n));
    const pct = rng.pick([10, 20, 25, 12.5, 40, 50]);
    const sp = fmul(cost, F(Math.round((100 + pct) * 10), 1e3));
    if (!fint(cost) || !fint(sp) || sp.n <= cost.n) continue;
    ensure(feq(fdiv(fsub(sp, cost), cost), F(Math.round(pct * 10), 1e3)), "mix profit mismatch");
    if (rng.chance(0.5)) return nq(rng, "mixture-alligation", `A trader mixes two varieties of rice costing ${inr(a)} per kg and ${inr(b)} per kg in the ratio ${m} : ${n}. At what price per kg should he sell the mixture to earn a profit of ${pct}%?`, sp, [cost, fadd(cost, P(pct)), (a + b) / 2, sp.n + 2], `Cost of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${inr(cost.n)} per kg.
SP = ${cost.n} \xD7 (100 + ${pct})/100 = ${inr(sp.n)} per kg.`, { pre: "\u20B9" });
    return nq(rng, "mixture-alligation", `Two varieties of rice costing ${inr(a)} per kg and ${inr(b)} per kg are mixed in the ratio ${m} : ${n}. If the mixture is sold at ${inr(sp.n)} per kg, what is the profit percentage?`, F(Math.round(pct * 10), 10), [pct / 2, pct + 5, (sp.n - (a + b) / 2) * 100 / ((a + b) / 2), pct + 10], `Cost price of mixture = (${m} \xD7 ${a} + ${n} \xD7 ${b})/${m + n} = ${inr(cost.n)} per kg.
Profit % = (${sp.n} \u2212 ${cost.n})/${cost.n} \xD7 100 = ${pc(F(Math.round(pct * 10), 10))}%.`, { post: "%" });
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
    const milkAfter = fmul(P(milk0), F(V - out, V));
    const milk = fadd(milkAfter, P(addM));
    const vol = V - out + addW + addM;
    const pct = fdiv(fmul(milk, P(100)), P(vol));
    if (!fint(milkAfter) || !terminating(pct, 1) || vol <= 0 || out >= V) continue;
    const water = fsub(P(vol), milk);
    ensure(fint(water) && water.n > 0, "removeAdd water");
    return nq(rng, "mixture-alligation", `A mixture of ${V} litres contains ${milkPct}% milk and the rest water. ${out} litres of the mixture is removed and then ${addW ? `${addW} litres of water` : ""}${addW && addM ? " and " : ""}${addM ? `${addM} litres of milk` : ""} ${addW && addM ? "are" : "is"} added. What is the percentage of milk in the final mixture?`, pct, [milkPct, fval(pct) + 5, fval(pct) - 5, fval(fdiv(fmul(P(milk0), P(100)), P(vol)))], `Milk initially = ${milkPct}% of ${V} = ${milk0} L.
After removing ${out} L, milk = ${milk0} \xD7 ${V - out}/${V} = ${pc(milkAfter)} L.
Milk now = ${pc(milkAfter)} + ${addM} = ${pc(milk)} L; total volume = ${V} \u2212 ${out} + ${addW} + ${addM} = ${vol} L.
Milk % = ${pc(milk)}/${vol} \xD7 100 = ${pc(pct)}%.`, { post: "%" });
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
    const mean = fdiv(P(m * a + n * b), P(m + n));
    if (!terminating(mean, 1)) continue;
    return nq(rng, "mixture-alligation", `Two types of wheat costing ${inr(a)} per kg and ${inr(b)} per kg are mixed in the ratio ${m} : ${n}. What is the cost of the mixture per kg?`, mean, [(a + b) / 2, fval(mean) + 2, fval(mean) - 2, (m * a + n * b) / (m * n)], `Cost per kg = (${m} \xD7 ${a} + ${n} \xD7 ${b})/(${m} + ${n}) = ${m * a + n * b}/${m + n} = ${inr(pc(mean))}.`, { pre: "\u20B9" });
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
    const cu = fadd(fmul(P(m), F(c1, c1 + z1)), fmul(P(n), F(c2, c2 + z2)));
    const zn = fsub(P(m + n), cu);
    if (!fint(cu) || !fint(zn) || cu.n === zn.n) continue;
    const g = gcd(cu.n, zn.n);
    if (cu.n / g > 40 || zn.n / g > 40) continue;
    return strQ(rng, { topic: "mixture-alligation", stem: `Two alloys contain copper and zinc in the ratios ${c1} : ${z1} and ${c2} : ${z2}. ${m} kg of the first alloy and ${n} kg of the second alloy are melted together. What is the ratio of copper to zinc in the new alloy?`, correct: ratioStr(cu.n, zn.n), wrong: [ratioStr(zn.n, cu.n), ratioStr(c1 + c2, z1 + z2), ratioStr(cu.n + 2, zn.n), ratioStr(cu.n, zn.n + 3), ratioStr(m, n), ratioStr(cu.n + 4, zn.n - 1 > 0 ? zn.n - 1 : zn.n + 2)], why: `Copper in first = ${m} \xD7 ${c1}/${c1 + z1} = ${pc(fmul(P(m), F(c1, c1 + z1)))} kg; in second = ${n} \xD7 ${c2}/${c2 + z2} = ${pc(fmul(P(n), F(c2, c2 + z2)))} kg.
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

// src/lib/arithmetic/shortcuts.ts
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
var SI_BASIC = [
  {
    re: /simple interest for \d+ years\. What is the total amount/,
    make: ([P2, r, t]) => {
      const y = P2 * r / 100;
      return sc(P2 + y * t, `1 year's SI = ${r}% of ${rs(P2)} = ${rs(y)}.`, `${t} years' SI = ${rs(y)} \xD7 ${t} = ${rs(y * t)}.`, `Amount = ${rs(P2)} + ${rs(y * t)} = ${rs(P2 + y * t)}.`);
    }
  },
  {
    re: /becomes .* in \d+ years at simple interest\. What is the rate/,
    make: ([P2, A, t]) => {
      const si = A - P2;
      const y = si / t;
      return sc(y / P2 * 100, `SI = ${rs(A)} \u2212 ${rs(P2)} = ${rs(si)} in ${t} years, so 1 year's SI = ${rs(y)}.`, `Rate = 1 year's SI \xF7 sum \xD7 100 = ${f(y)}/${f(P2)} \xD7 100 = ${f(y / P2 * 100)}%.`);
    }
  },
  {
    re: /At what rate of simple interest per annum will .* earn/,
    make: ([P2, S, t]) => {
      const y = S / t;
      return sc(y / P2 * 100, `1 year's SI = ${rs(S)} \xF7 ${t} = ${rs(y)}.`, `Rate = ${f(y)}/${f(P2)} \xD7 100 = ${f(y / P2 * 100)}%.`);
    }
  },
  {
    re: /In how many years will .* earn a simple interest/,
    make: ([P2, S, r]) => {
      const y = P2 * r / 100;
      return sc(S / y, `1 year's SI = ${r}% of ${rs(P2)} = ${rs(y)}.`, `Years = ${rs(S)} \xF7 ${rs(y)} = ${f(S / y)}.`);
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
      const sum = a1 - t1 * y;
      return sc(y / sum * 100, `1 year's SI = (${f(a2)} \u2212 ${f(a1)})/${t2 - t1} = ${f(y)}.`, `Sum = ${f(a1)} \u2212 ${t1} \xD7 ${f(y)} = ${f(sum)}.`, `Rate = ${f(y)}/${f(sum)} \xD7 100 = ${f(y / sum * 100)}%.`);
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
    make: ([P2, r, n]) => {
      const amts = chain(P2, Array(n).fill(1 + r / 100));
      const fr = rateFraction(r);
      return sc(amts[n] - P2, `Add ${r}%${fr ? ` (= ${fr} of the amount)` : ""} each year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `CI = ${f(amts[n])} \u2212 ${f(P2)} = ${rs(amts[n] - P2)}.`);
    }
  },
  {
    re: /What amount will .* become in \d+ years at .* compounded annually/,
    make: ([P2, n, r]) => {
      const amts = chain(P2, Array(n).fill(1 + r / 100));
      const fr = rateFraction(r);
      return sc(amts[n], `Add ${r}%${fr ? ` (= ${fr} of the amount)` : ""} each year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `Amount = ${rs(amts[n])}.`);
    }
  }
];
var CI_DIFF = [
  {
    re: /What is the difference between the compound interest and the simple interest on/,
    make: ([P2, r, n]) => {
      const y1 = P2 * r / 100;
      if (n === 2) {
        const d2 = y1 * r / 100;
        return sc(d2, `For 2 years, CI \u2212 SI = interest on the 1st year's interest.`, `1st year's interest = ${r}% of ${f(P2)} = ${f(y1)}.`, `CI \u2212 SI = ${r}% of ${f(y1)} = ${rs(d2)}.`);
      }
      const d = y1 * r * (300 + r) / 1e4;
      return sc(d, `For 3 years, CI \u2212 SI = (1st year's interest) \xD7 (r/100) \xD7 (3 + r/100).`, `1st year's interest = ${r}% of ${f(P2)} = ${f(y1)}.`, `CI \u2212 SI = ${f(y1)} \xD7 ${f(r / 100)} \xD7 ${f(3 + r / 100)} = ${rs(d)}.`);
    }
  },
  {
    re: /for 2 years is .*What is the sum/,
    make: ([r, , d]) => {
      const P2 = d * 1e4 / (r * r);
      return sc(P2, `For 2 years, CI \u2212 SI = sum \xD7 (${r}/100)\xB2 = sum \xD7 ${f(r * r)}/10,000.`, `Sum = ${f(d)} \xD7 10,000/${f(r * r)} = ${rs(P2)}.`);
    }
  },
  {
    re: /for 2 years is .*What is the rate of interest/,
    make: ([P2, , d]) => {
      const sq = d / P2;
      const r = Math.sqrt(sq) * 100;
      const g = gcd2(d, P2);
      const [nn, dd] = [d / g, P2 / g];
      const [a, b] = [Math.sqrt(nn), Math.sqrt(dd)];
      if (Number.isInteger(a) && Number.isInteger(b)) {
        return sc(r, `For 2 years, CI \u2212 SI = sum \xD7 (r/100)\xB2, so (r/100)\xB2 = ${f(d)}/${f(P2)} = ${f(nn)}/${f(dd)}.`, `r/100 = ${f(a)}/${f(b)}, so r = ${f(a)}/${f(b)} \xD7 100 = ${f(r)}%.`);
      }
      return sc(r, `For 2 years, CI \u2212 SI = sum \xD7 (r/100)\xB2, so (r/100)\xB2 = ${f(d)}/${f(P2)} = ${f(sq)}.`, `r/100 = \u221A${f(sq)} = ${f(Math.sqrt(sq))}, so r = ${f(r)}%.`);
    }
  }
];
var CI_HALF = [
  {
    re: /What is the compound interest on .*compounded half-yearly/,
    make: ([P2, r, y]) => {
      const k = y * 2;
      const amts = chain(P2, Array(k).fill(1 + r / 200));
      return sc(amts[k] - P2, `Half-yearly: rate = ${r}/2 = ${f(r / 2)}% per period and ${k} periods.`, `Add ${f(r / 2)}% each half-year: ${amts.map((a) => f(a)).join(" \u2192 ")}.`, `CI = ${f(amts[k])} \u2212 ${f(P2)} = ${rs(amts[k] - P2)}.`);
    }
  },
  {
    re: /What amount will .*compounded half-yearly/,
    make: ([P2, y, r]) => {
      const k = y * 2;
      const amts = chain(P2, Array(k).fill(1 + r / 200));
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
var workUnits = (days) => {
  const W = lcmAll2(days);
  return { W, rates: days.map((d) => W / d) };
};
var TW_TOGETHER = [
  {
    re: /complete a piece of work|can do a work in/,
    make: (days) => {
      const { W, rates } = workUnits(days);
      const s = rates.reduce((a, b) => a + b, 0);
      return sc(W / s, `Total work = LCM of ${days.join(", ")} = ${W} units.`, `Units per day: ${days.map((d, i) => `${W}/${d} = ${rates[i]}`).join(", ")}.`, `Together = ${rates.join(" + ")} = ${s} units/day, so ${W} \xF7 ${s} = ${f(W / s)} days.`);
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
      const T = rest / (ra + rb) + k;
      return sc(T, `Total work = LCM of ${a} and ${b} = ${W} units: ${pa} = ${ra}/day, ${pb} = ${rb}/day.`, `In the last ${k} days only ${pb} works: ${rb} \xD7 ${k} = ${rb * k} units.`, `The other ${rest} units are done by both at ${ra + rb}/day = ${f(rest / (ra + rb))} days.`, `Total = ${f(rest / (ra + rb))} + ${k} = ${f(T)} days.`);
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
    make: ([p, T], stem) => {
      const first = /^(\S+) is/.exec(stem)?.[1] ?? "first";
      const target = /In how many days can (\S+) alone/.exec(stem)?.[1] ?? first;
      const second = /efficient than (\S+)\./.exec(stem)?.[1] ?? "second";
      const g = gcd2(100 + p, 100);
      const u = (100 + p) / g;
      const v = 100 / g;
      const W = (u + v) * T;
      const mine = target === first ? u : v;
      return sc(W / mine, `Efficiency ${first} : ${second} = ${100 + p} : 100 = ${u} : ${v}.`, `Together ${u} + ${v} = ${u + v} units/day for ${T} days: total work = ${u + v} \xD7 ${T} = ${W} units.`, `${target} alone: ${W} \xF7 ${mine} = ${f(W / mine)} days.`);
    }
  }
];
var TW_WAGES = [
  {
    re: /are paid .* in all/,
    make: ([d1, d2, d3, total], stem) => {
      const names = /^(\S+), (\S+) and (\S+) can complete/.exec(stem)?.slice(1, 4) ?? ["A", "B", "C"];
      const who = /share of (\S+)\?/.exec(stem)?.[1] ?? names[0];
      const idx = Math.max(0, names.indexOf(who));
      const { W, rates } = workUnits([d1, d2, d3]);
      const s = rates.reduce((a, b) => a + b, 0);
      return sc(total * rates[idx] / s, `LCM of ${d1}, ${d2}, ${d3} = ${W} units: efficiencies ${rates.join(" : ")}.`, `Wages are shared in the ratio of work done = ${rates.join(" : ")} (total ${s} parts).`, `${who}'s share = ${rs(total)} \xD7 ${rates[idx]}/${s} = ${rs(total * rates[idx] / s)}.`);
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
    make: ([total, a, b, p, q]) => {
      const milk = total * a / (a + b);
      const water = total - milk;
      const newWater = milk * q / p;
      return sc(newWater - water, `Milk = ${total} \xD7 ${a}/${a + b} = ${f(milk)} L, water = ${f(water)} L.`, `Milk stays ${f(milk)} L, so new water = ${f(milk)} \xD7 ${q}/${p} = ${f(newWater)} L.`, `Water to add = ${f(newWater)} \u2212 ${f(water)} = ${f(newWater - water)} L.`);
    }
  }
];
var MX_REPLACE = [
  {
    re: /A vessel contains .* litres of pure milk/,
    make: ([x, y], stem) => {
      const times = /once more/.test(stem) ? 2 : 3;
      const g = gcd2(x, x - y);
      const steps = chain(x, Array(times).fill((x - y) / x));
      const left = steps[times];
      const water = x - left;
      const frac = `${(x - y) / g}/${x / g}`;
      if (/What is the final ratio/.test(stem)) {
        return sc(ratio(left, water), `Each replacement keeps ${frac} of the milk. Milk: ${steps.map((s) => f(s)).join(" \u2192 ")} L.`, `Milk left = ${f(left)} L, water = ${x} \u2212 ${f(left)} = ${f(water)} L.`, `Ratio milk : water = ${ratio(left, water)}.`);
      }
      return sc(left, `Each replacement keeps ${frac} of the milk. Milk: ${steps.map((s) => f(s)).join(" \u2192 ")} L.`, `Milk finally = ${f(left)} litres.`);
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
var RULES = {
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
  "mx-alloys": MX_ALLOYS
};
function shortcutFor(template, stem) {
  const rule = RULES[template]?.find((r) => r.re.test(stem));
  return rule ? rule.make(numbersIn(stem), stem) : null;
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
  const T = D / up;
  ensure(T * up === D, "upstream time mismatch");
  const q = nq(rng, TOPIC, `The speed of a boat in still water is ${b} km/h. It takes ${t} hours to cover ${D} km downstream. How long will it take to cover the same ${D} km upstream (in hours)?`, T, [t, D / b, T + 1, T - 1 > 0 ? T - 1 : T + 2], `Downstream speed = ${D}/${t} = ${dn} km/h, so stream = ${dn} \u2212 ${b} = ${s} km/h.
Upstream speed = ${b} \u2212 ${s} = ${up} km/h.
Time = ${D}/${up} = ${T} hours.`, { post: " hours" });
  return withShortcut(q, T, `Downstream speed = ${D}/${t} = ${dn} km/h.`, `Stream = ${dn} \u2212 ${b} = ${s} km/h, so upstream speed = ${b} \u2212 ${s} = ${up} km/h.`, `Time = ${D} \xF7 ${up} = ${T} hours.`);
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

// src/lib/arithmetic/chapters.ts
var LEVELS = ["easy", "medium", "hard"];
var QUESTION_COUNTS = [5, 10, 15, 20, 30];
var MAX_QUESTIONS = 30;
var CHAPTERS = [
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
var CHAPTER_IDS = CHAPTERS.map((c) => c.id);
var chapterById = (id) => CHAPTERS.find((c) => c.id === id);
var isLevel = (v) => typeof v === "string" && LEVELS.includes(v);
var TEMPLATES = new Map([
  ...[...INTEREST_TPLS, ...TIMEWORK_TPLS, ...SPEED_TPLS, ...MIXTURE_TPLS].map((t) => [t.name, t.gen]),
  ...BOAT_TEMPLATES.map((t) => [t.name, t.gen])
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
