// Function-notation exercise bank — data only (no DOM), like domain-bank.js,
// whose difficulty/estimatedMinutes/tags conventions it mirrors.
//
// Each exercise gives a function by its formula (`prompt`) and asks for a
// value (`question`, e.g. "g(4)"). The student either types one number,
// checked against `answer` — any equivalent form counts (-1/4, -0.25, ...)
// — or presses "Not defined", which is right exactly when `answer` is null
// (the point is outside the function's domain). `answerLatex` is how the
// solution is shown (null when not defined). The "Not defined" button is on
// every question, so several exercises are deliberately undefined only
// some of the time — its presence never gives the answer away.
//
// The function's name (f/g/h) and variable (x about half the time, else
// t/s/u) are drawn at random every time, so students see that the letters
// don't matter.
//
// Odd roots are defined on all of R here, as in the domain bank: ∛(-8) and
// (-8)^(1/3) are both -2; only an even root (reduced denominator) of a
// negative is undefined.
//
// So far only level 1: plugging one number into one formula. A student
// doesn't need many of these — the bank is about variety, not volume.

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function randNonzero(min, max) {
  let n;
  do { n = randInt(min, max); } while (n === 0);
  return n;
}

function pick(options) {
  return options[Math.floor(Math.random() * options.length)];
}

function randLetters() {
  return {
    f: pick(["f", "g", "h"]),
    v: Math.random() < 0.5 ? "x" : pick(["t", "s", "u"]),
  };
}

// a_n v^n + ... + a_0 as LaTeX, from [a_n, ..., a_0]: zero terms dropped,
// coefficient 1/-1 left implicit, signs folded in ("3t^2 - 5t + 3").
function polyLatex(coeffs, v) {
  const degree = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const power = degree - i;
    const abs = Math.abs(c);
    const varPart = power === 0 ? "" : power === 1 ? v : `${v}^${power}`;
    const coeffPart = abs === 1 && power > 0 ? "" : String(abs);
    if (out === "") out = (c < 0 ? "-" : "") + coeffPart + varPart;
    else out += (c < 0 ? " - " : " + ") + coeffPart + varPart;
  });
  return out === "" ? "0" : out;
}

// " + 5" / " - 5" / "" — a constant term appended after another term.
function plusConst(c) {
  return c === 0 ? "" : c < 0 ? ` - ${-c}` : ` + ${c}`;
}

function polyValue(coeffs, x) {
  return coeffs.reduce((acc, c) => acc * x + c, 0);
}

function gcd(a, b) {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

// Exact fractions, kept as { n, d } with d > 0 and gcd 1, so answers like
// 2^(-3) or (1/2)^(-2) come out as 1/8 and 4 rather than float noise.
function frac(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}
const fmul = (a, b) => frac(a.n * b.n, a.d * b.d);
const fadd = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const fpow = (a, k) => (k >= 0 ? frac(a.n ** k, a.d ** k) : frac(a.d ** -k, a.n ** -k));
const fvalue = (a) => a.n / a.d;

function fracLatex(a) {
  if (a.d === 1) return String(a.n);
  return `${a.n < 0 ? "-" : ""}\\frac{${Math.abs(a.n)}}{${a.d}}`;
}

// A function's argument as LaTeX: "f(4)", "f(-3)", or "f\left(\frac{1}{2}\right)"
// (bigger parentheses around a fraction, so it doesn't look cramped).
function callLatex(f, argLatex) {
  return argLatex.includes("\\frac") ? `${f}\\left(${argLatex}\\right)` : `${f}(${argLatex})`;
}

function exact(question, value) {
  return { question, answer: fvalue(value), answerLatex: fracLatex(value) };
}

function undefinedAt(question) {
  return { question, answer: null, answerLatex: null };
}

// The shared shape of "plug integer point p into polynomial coeffs".
function polyAt(coeffs, p) {
  const { f, v } = randLetters();
  return {
    prompt: `${f}(${v}) = ${polyLatex(coeffs, v)}`,
    ...exact(`${f}(${p})`, frac(polyValue(coeffs, p))),
  };
}

// --- Powers (exercise "power") ---------------------------------------
// Each exponent p/q comes with how to write v^(p/q) both as a power and
// with a root sign (null when there's no root to show, i.e. q = 1).
const POWER_TYPES = [
  { p: -1, q: 1, root: (v) => `\\frac{1}{${v}}` },
  { p: -2, q: 1, root: (v) => `\\frac{1}{${v}^2}` },
  { p: -3, q: 1, root: (v) => `\\frac{1}{${v}^3}` },
  { p: 1, q: 2, root: (v) => `\\sqrt{${v}}` },
  { p: 1, q: 3, root: (v) => `\\sqrt[3]{${v}}` },
  { p: 2, q: 3, root: (v) => `\\sqrt[3]{${v}^2}` },
  { p: 3, q: 2, root: (v) => `\\sqrt{${v}^3}` },
  { p: -1, q: 2, root: (v) => `\\frac{1}{\\sqrt{${v}}}` },
  { p: -1, q: 3, root: (v) => `\\frac{1}{\\sqrt[3]{${v}}}` },
];

function powerLatex({ p, q, root }, v) {
  // Half the time with a root sign / 1/... form, half as an exponent.
  if (Math.random() < 0.5) return root(v);
  return q === 1 ? `${v}^{${p}}` : `${v}^{${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}}`;
}

// A point whose q-th root is a whole number or a unit fraction, so the
// value comes out neat: x = r^q for r = ±1, ±2, ±3 or ±1/2, ±1/3 (sizes
// capped so nothing gets huge), and then x^(p/q) = r^p exactly.
function powerPoint(type, negative) {
  const sign = negative ? -1 : 1;
  const maxM = type.q === 3 || Math.abs(type.p) === 3 ? 3 : 4;
  const r = Math.random() < 0.7 ? frac(sign * randInt(1, maxM)) : frac(sign, randInt(2, 3));
  return { x: fpow(r, type.q), value: fpow(r, type.p) };
}

export const NOTATION_EXERCISES = [
  {
    // -v^2 + bv + c at a negative point: -(-2)^2 = -4, not 4, and the
    // bv term flips sign too.
    id: "quadratic-minus-trap",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 0.5,
    generate: () => polyAt([-1, randNonzero(-6, 6), randInt(-9, 9)], randInt(-5, -1)),
  },
  {
    // v^3 + bv at a small negative point — an odd power keeps the sign.
    id: "cubic-at-negative",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 0.5,
    generate: () => polyAt([1, 0, randNonzero(-6, 6), 0], randInt(-3, -1)),
  },
  {
    // f(v) = k — no variable in the formula, so every input gives k. A
    // large input makes it obvious there's nothing to compute.
    id: "constant",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 0.5,
    generate: () => {
      const { f, v } = randLetters();
      const k = randNonzero(-9, 9);
      return {
        prompt: `${f}(${v}) = ${k}`,
        ...exact(`${f}(${pick([randInt(10, 100), randInt(-50, -10)])})`, frac(k)),
      };
    },
  },
  {
    // v^2 + bv + c at 1/2, -1/2, 1/3 or 2/3 — the answer is a fraction.
    id: "quadratic-at-fraction",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const b = randNonzero(-5, 5);
      const c = randInt(-5, 5);
      const x = pick([frac(1, 2), frac(-1, 2), frac(1, 3), frac(2, 3)]);
      const value = fadd(fadd(fmul(x, x), fmul(frac(b), x)), frac(c));
      return {
        prompt: `${f}(${v}) = ${polyLatex([1, b, c], v)}`,
        ...exact(callLatex(f, fracLatex(x)), value),
      };
    },
  },
  {
    // (v + a)/(v - b) at an integer point; 20% of the time the point is b
    // itself — a zero denominator, so not defined.
    id: "rational",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const a = randNonzero(-6, 6);
      // b = -a would make numerator and denominator identical — a fraction
      // that's just 1 (except at its hole).
      let b;
      do { b = randNonzero(-6, 6); } while (b === -a);
      const prompt = `${f}(${v}) = \\frac{${polyLatex([1, a], v)}}{${polyLatex([1, -b], v)}}`;
      if (Math.random() < 0.2) return { prompt, ...undefinedAt(`${f}(${b})`) };
      let p;
      do { p = randInt(-6, 6); } while (p === b);
      return { prompt, ...exact(`${f}(${p})`, frac(p + a, p - b)) };
    },
  },
  {
    // v + 1/v or v - 1/v at a simple fraction: (n/d) + (d/n).
    id: "reciprocal-at-fraction",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const sign = pick([1, -1]);
      const x = pick([frac(1, 2), frac(-1, 2), frac(1, 3), frac(2, 3), frac(3, 2)]);
      const value = fadd(x, fmul(frac(sign), fpow(x, -1)));
      return {
        prompt: `${f}(${v}) = ${v} ${sign > 0 ? "+" : "-"} \\frac{1}{${v}}`,
        ...exact(callLatex(f, fracLatex(x)), value),
      };
    },
  },
  {
    // sqrt(av + b): built backwards from the result so it's always neat —
    // draw a, the point p and the inside value av+b, then b = inside - ap.
    //   60% inside is a perfect square r^2 (r >= 1) -> answer r
    //   20% inside is 0                             -> answer 0
    //   20% inside is negative                      -> not defined
    id: "sqrt-linear",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const roll = Math.random();
      // Root capped at 7 so inside <= 49 stays reachable with |b| <= 20
      // (a*p goes up to 5*12 = 60) — a bigger root would retry forever.
      const inside = roll < 0.6 ? randInt(1, 7) ** 2 : roll < 0.8 ? 0 : -randInt(1, 9);
      let a, p, b;
      do {
        a = randNonzero(-5, 5);
        p = randInt(-6, 12);
        b = inside - a * p;
      } while (b === 0 || Math.abs(b) > 20);
      const prompt = `${f}(${v}) = \\sqrt{${polyLatex([a, b], v)}}`;
      if (inside < 0) return { prompt, ...undefinedAt(`${f}(${p})`) };
      return { prompt, ...exact(`${f}(${p})`, frac(Math.round(Math.sqrt(inside)))) };
    },
  },
  {
    // v^(p/q) with q = 1, 2 or 3, half the time written with a root sign
    // (sqrt, cube root, 1/v^2, ...). 30% of the time not defined: an even
    // root of a negative, or a negative power at 0. The defined draws
    // include odd roots / integer powers at negative points on purpose —
    // students tend to call those undefined too. 30% of draws wrap the
    // power as c*v^(p/q) + e, for a bit of arithmetic around it.
    id: "power",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const undefinedCase = Math.random() < 0.3;
      let type, x, value;
      if (undefinedCase) {
        if (Math.random() < 0.5) {
          type = pick(POWER_TYPES.filter((t) => t.q === 2));
          // Even root of a negative: x = -(r^2) — powerPoint's own sign
          // would be squared away here.
          x = fmul(frac(-1), powerPoint(type, false).x);
        } else {
          type = pick(POWER_TYPES.filter((t) => t.p < 0));
          x = frac(0); // negative power at 0
        }
      } else {
        type = pick(POWER_TYPES);
        const canBeNegative = type.q !== 2;
        ({ x, value } = powerPoint(type, canBeNegative && Math.random() < 0.4));
      }
      const wrapped = Math.random() < 0.3;
      const c = pick([2, 3, -1, -2]);
      const e = randNonzero(-9, 9);
      const power = powerLatex(type, v);
      let scaled; // c times the power: "2\sqrt{x}", "-x^{-2}", "\frac{3}{\sqrt{x}}"
      if (power.startsWith("\\frac{1}{")) {
        scaled = `${c < 0 ? "-" : ""}${power.replace("\\frac{1}{", `\\frac{${Math.abs(c)}}{`)}`;
      } else {
        scaled = `${c === -1 ? "-" : c}${power}`;
      }
      const body = wrapped ? `${scaled}${plusConst(e)}` : power;
      const question = callLatex(f, fracLatex(x));
      const prompt = `${f}(${v}) = ${body}`;
      if (undefinedCase) return { prompt, ...undefinedAt(question) };
      return { prompt, ...exact(question, wrapped ? fadd(fmul(frac(c), value), frac(e)) : value) };
    },
  },
  {
    // Exponentials — always defined (a^x > 0 for every x), the point being
    // negative exponents and shifts:
    //   a^v at an integer, a in {2, 3, 10}; (1/2)^v; a^(v+c); e^(v-c) at c.
    id: "exponential",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const form = pick(["plain", "half", "shift", "e"]);
      if (form === "e") {
        const c = randInt(-4, 4);
        const exponent = c === 0 ? v : `${v}${plusConst(-c)}`;
        return { prompt: `${f}(${v}) = e^{${exponent}}`, ...exact(`${f}(${c})`, frac(1)) };
      }
      if (form === "half") {
        const p = randInt(-4, 3);
        return {
          prompt: `${f}(${v}) = \\left(\\frac{1}{2}\\right)^{${v}}`,
          ...exact(`${f}(${p})`, fpow(frac(1, 2), p)),
        };
      }
      const a = pick([2, 3, 10]);
      const maxExp = a === 2 ? 5 : a === 3 ? 3 : 2;
      const exp = randInt(-3, maxExp); // the exponent value actually computed
      if (form === "plain") {
        return { prompt: `${f}(${v}) = ${a}^{${v}}`, ...exact(`${f}(${exp})`, fpow(frac(a), exp)) };
      }
      const c = randNonzero(-3, 3);
      return {
        prompt: `${f}(${v}) = ${a}^{${v}${plusConst(c)}}`,
        ...exact(`${f}(${exp - c})`, fpow(frac(a), exp)),
      };
    },
  },
  {
    // sin, cos, tan, cot at 0, π/4, π/2, π, 3π/2. tan is undefined at π/2
    // and 3π/2, cot at 0 and π. Away from π/4, half the time it's
    // a*trig(v) + b (π/4 stays plain: sin/cos there are √2/2).
    id: "trig",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 1,
    generate: () => {
      const { f, v } = randLetters();
      const fn = pick(["sin", "cos", "tan", "cot"]);
      const points = [
        { latex: "0", sin: 0, cos: 1 },
        { latex: "\\frac{\\pi}{4}", sin: Math.SQRT1_2, cos: Math.SQRT1_2 },
        { latex: "\\frac{\\pi}{2}", sin: 1, cos: 0 },
        { latex: "\\pi", sin: 0, cos: -1 },
        { latex: "\\frac{3\\pi}{2}", sin: -1, cos: 0 },
      ];
      const pt = pick(points);
      const question = callLatex(f, pt.latex);
      const isPi4 = pt.latex === "\\frac{\\pi}{4}";

      let raw; // the bare trig value, or null if not defined
      if (fn === "sin") raw = pt.sin;
      else if (fn === "cos") raw = pt.cos;
      else if (fn === "tan") raw = pt.cos === 0 ? null : pt.sin / pt.cos;
      else raw = pt.sin === 0 ? null : pt.cos / pt.sin;

      const wrapped = !isPi4 && Math.random() < 0.5;
      const a = pick([2, 3, -1, -2]);
      const b = randNonzero(-5, 5);
      const trig = `\\${fn}(${v})`;
      const prompt = `${f}(${v}) = ${wrapped ? `${a === -1 ? "-" : a}${trig}${plusConst(b)}` : trig}`;
      if (raw === null) return { prompt, ...undefinedAt(question) };

      // Off π/4 every value is exactly -1, 0 or 1; at π/4 sin/cos are √2/2
      // and tan/cot are 1.
      if (isPi4 && (fn === "sin" || fn === "cos")) {
        return { prompt, question, answer: Math.SQRT1_2, answerLatex: "\\frac{\\sqrt{2}}{2}" };
      }
      const exactRaw = frac(Math.round(raw));
      return { prompt, ...exact(question, wrapped ? fadd(fmul(frac(a), exactRaw), frac(b)) : exactRaw) };
    },
  },
  {
    // |v - a| at a point left of a (so the inside is negative), or v*|v|
    // at a negative point (|v| flips the sign back, v doesn't).
    id: "absolute-value",
    tags: ["basic"],
    difficulty: 1,
    estimatedMinutes: 0.5,
    generate: () => {
      const { f, v } = randLetters();
      if (Math.random() < 0.5) {
        const p = randInt(-6, -1);
        return { prompt: `${f}(${v}) = ${v}\\left|${v}\\right|`, ...exact(`${f}(${p})`, frac(p * Math.abs(p))) };
      }
      const a = randNonzero(-6, 6);
      const p = randInt(a - 6, a - 1);
      return {
        prompt: `${f}(${v}) = \\left|${polyLatex([1, -a], v)}\\right|`,
        ...exact(`${f}(${p})`, frac(Math.abs(p - a))),
      };
    },
  },
];
