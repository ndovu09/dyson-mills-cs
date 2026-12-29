/* Dyson-Mills Music maker: engine (no DOM). Everything runs on this computer; nothing is sent anywhere.
   Parses a small Sonic Pi-style language into timed events, renders them with the Web Audio API,
   and encodes WAV files. Written 29 Dec 2026 with help from Claude (AI). */
var MM = (function () {
  "use strict";

  /* ---------- Notes ---------- */
  var NOTE_IDX = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function noteNum(v) {
    if (typeof v === "number") return v;
    if (v && v.sym) {
      var s = v.sym.toLowerCase();
      if (s === "r" || s === "rest") return null;
      var m = /^([a-g])(s|b|#)?(-?\d+)?$/.exec(s);
      if (!m) throw err("badNote", { n: ":" + v.sym });
      var n = NOTE_IDX[m[1]];
      if (m[2] === "s" || m[2] === "#") n++;
      if (m[2] === "b") n--;
      var oct = m[3] === undefined ? 4 : parseInt(m[3], 10);
      return n + (oct + 1) * 12;
    }
    throw err("notNote", { n: show(v) });
  }
  var NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  function noteName(n) { return NAMES[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1); }
  function midiToFreq(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  var CHORDS = { major: [0, 4, 7], minor: [0, 3, 7], M: [0, 4, 7], m: [0, 3, 7], major7: [0, 4, 7, 11], minor7: [0, 3, 7, 10], dom7: [0, 4, 7, 10], "7": [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], dim: [0, 3, 6], aug: [0, 4, 8], power: [0, 7] };
  var SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], major_pentatonic: [0, 2, 4, 7, 9], minor_pentatonic: [0, 3, 5, 7, 10], blues_major: [0, 2, 3, 4, 7, 9], blues_minor: [0, 3, 5, 6, 7, 10], chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], dorian: [0, 2, 3, 5, 7, 9, 10] };

  /* ---------- Errors (messages are translated by the page) ---------- */
  function err(code, data, line) { var e = new Error(code); e.mm = { code: code, data: data || {}, line: line }; return e; }
  function show(v) { if (v && v.sym) return ":" + v.sym; if (Array.isArray(v)) return "[" + v.map(show).join(", ") + "]"; return String(v); }

  /* ---------- Tokenizer ---------- */
  function tokenize(src) {
    var toks = [], i = 0, line = 1, n = src.length;
    function push(t, v) { toks.push({ t: t, v: v, line: line }); }
    while (i < n) {
      var c = src[i];
      if (c === "#") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "\n" || c === ";") { push("nl"); if (c === "\n") line++; i++; continue; }
      if (c === " " || c === "\t" || c === "\r") { i++; continue; }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
        var j = i; while (j < n && /[0-9._]/.test(src[j])) { if (src[j] === "." && !/[0-9]/.test(src[j + 1] || "")) break; j++; }
        push("num", parseFloat(src.slice(i, j).replace(/_/g, ""))); i = j; continue;
      }
      if (c === ":" && /[A-Za-z_]/.test(src[i + 1] || "")) {
        var k = i + 1; while (k < n && /[A-Za-z0-9_#]/.test(src[k])) k++;
        push("sym", src.slice(i + 1, k)); i = k; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        var e = i; while (e < n && /[A-Za-z0-9_?!]/.test(src[e])) e++;
        var word = src.slice(i, e);
        if (src[e] === ":" && !/[A-Za-z_:]/.test(src[e + 1] || "")) { push("key", word); i = e + 1; continue; }
        push("id", word); i = e; continue;
      }
      if (c === '"' || c === "'") {
        var q = c, p = i + 1; while (p < n && src[p] !== q && src[p] !== "\n") p++;
        push("str", src.slice(i + 1, p)); i = p + 1; continue;
      }
      if ("[](),.=+-*/|%".indexOf(c) >= 0) { push("op", c); i++; continue; }
      throw err("badChar", { c: c }, line);
    }
    push("nl"); push("eof");
    return toks;
  }

  /* ---------- Parser ---------- */
  var BLOCK_WORDS = { live_loop: 1, loop: 1, in_thread: 1, define: 1, with_fx: 1 };
  var COMMANDS = { play: 1, sample: 1, sleep: 1, use_bpm: 1, use_synth: 1, puts: 1, print: 1, play_chord: 1, wait: 1 };
  var FUNCS = { chord: 1, scale: 1, ring: 1, rrand: 1, rrand_i: 1, choose: 1, note: 1, knit: 1, range: 1, one_in: 1, dice: 1, rand: 1, rand_i: 1, spread: 1 };

  function parse(src) {
    var toks = tokenize(src), pos = 0;
    function peek(o) { return toks[pos + (o || 0)]; }
    function next() { return toks[pos++]; }
    function is(t, v, o) { var k = peek(o); return k.t === t && (v === undefined || k.v === v); }
    function expect(t, v, code) { var k = next(); if (k.t !== t || (v !== undefined && k.v !== v)) throw err(code || "expected", { w: v || t, got: tokText(k) }, k.line); return k; }
    function tokText(k) { if (k.t === "nl") return "end of line"; if (k.t === "eof") return "end of code"; if (k.t === "sym") return ":" + k.v; if (k.t === "key") return k.v + ":"; return String(k.v); }
    function skipNl() { while (is("nl")) next(); }

    function block(endWords) {
      var body = [];
      skipNl();
      while (!is("eof") && !(is("id") && endWords.indexOf(peek().v) >= 0)) { body.push(statement()); skipNl(); }
      return body;
    }
    function doBlock(startLine) {
      expect("id", "do", "needDo");
      var params = [];
      if (is("op", "|")) { next(); while (is("id")) { params.push(next().v); if (is("op", ",")) next(); } expect("op", "|"); }
      var body = block(["end"]);
      if (is("eof")) throw err("needEnd", {}, startLine);
      next();
      return { body: body, params: params };
    }
    function statement() {
      var k = peek(), line = k.line;
      if (k.t === "id" && BLOCK_WORDS[k.v]) {
        next();
        if (k.v === "live_loop") { var nm = expect("sym", undefined, "needName"); var b = doBlock(line); return { k: "live", name: nm.v, body: b.body, line: line }; }
        if (k.v === "loop") { var b2 = doBlock(line); return { k: "loop", body: b2.body, line: line }; }
        if (k.v === "in_thread") { var b3 = doBlock(line); return { k: "thread", body: b3.body, line: line }; }
        if (k.v === "define") { var dn = expect("sym", undefined, "needName"); var b4 = doBlock(line); return { k: "define", name: dn.v, params: b4.params, body: b4.body, line: line }; }
        if (k.v === "with_fx") { var fx = expect("sym", undefined, "needFx"); var opts = {}; while (is("op", ",")) { next(); var kk = expect("key"); opts[kk.v] = expr(); } var b5 = doBlock(line); return { k: "fx", fx: fx.v, opts: opts, body: b5.body, line: line }; }
      }
      if (k.t === "id" && k.v === "end") throw err("extraEnd", {}, line);
      if (k.t === "id" && is("op", "=", 1)) { next(); next(); return { k: "set", name: k.v, e: expr(), line: line }; }
      if (k.t === "id" && (COMMANDS[k.v] || (!FUNCS[k.v] && !is("op", ".", 1) && !is("op", "[", 1)))) {
        next();
        var args = [], opt = {};
        if (k.v !== "end") callArgs(args, opt);
        var st = { k: "cmd", name: k.v, args: args, opts: opt, line: line };
        if (is("id", "do")) { var bb = doBlock(line); st.block = bb; }
        return st;
      }
      var e = expr();
      if (is("op", ".") && is("id", "times", 1)) { next(); next(); var bt = doBlock(line); return { k: "times", n: e, params: bt.params, body: bt.body, line: line }; }
      if (e.k === "times") { var bt2 = doBlock(line); return { k: "times", n: e.n, params: bt2.params, body: bt2.body, line: line }; }
      return { k: "expr", e: e, line: line };
    }
    function callArgs(args, opt) {
      if (is("nl") || is("eof") || is("id", "do")) return;
      var paren = false;
      if (is("op", "(") ) {
        /* play(:c4, amp: 1) style */
        var save = pos; next(); var depth = 0, ok = true;
        pos = save; paren = isWholeParen();
        if (paren) next();
      }
      while (true) {
        if (is("key")) { var kk = next(); opt[kk.v] = expr(); }
        else args.push(expr());
        if (is("op", ",")) { next(); skipNl(); continue; }
        break;
      }
      if (paren) expect("op", ")");
    }
    function isWholeParen() {
      /* true when the "(" after a command encloses all of its arguments */
      var d = 0, j = pos;
      for (; j < toks.length; j++) {
        var t = toks[j];
        if (t.t === "op" && (t.v === "(" || t.v === "[")) d++;
        else if (t.t === "op" && (t.v === ")" || t.v === "]")) { d--; if (d === 0) break; }
        else if (t.t === "nl" || t.t === "eof") return false;
      }
      var after = toks[j + 1];
      return after && (after.t === "nl" || after.t === "eof" || (after.t === "id" && after.v === "do"));
    }
    function expr() { return add(); }
    function add() {
      var l = mul();
      while (is("op", "+") || is("op", "-")) { var o = next().v; l = { k: "bin", o: o, l: l, r: mul() }; }
      return l;
    }
    function mul() {
      var l = unary();
      while (is("op", "*") || is("op", "/") || is("op", "%")) { var o = next().v; l = { k: "bin", o: o, l: l, r: unary() }; }
      return l;
    }
    function unary() { if (is("op", "-")) { next(); return { k: "neg", e: unary() }; } return postfix(); }
    function postfix() {
      var e = primary();
      while (true) {
        if (is("op", ".") && is("id", undefined, 1) && peek(1).v !== "times") { next(); var m = next(); e = { k: "meth", e: e, m: m.v, line: m.line }; continue; }
        if (is("op", ".") && is("id", "times", 1) && is("id", "do", 2)) return e;
        if (is("op", "[")) { next(); var ix = expr(); expect("op", "]"); e = { k: "idx", e: e, i: ix }; continue; }
        return e;
      }
    }
    function primary() {
      var k = next();
      if (k.t === "num") return { k: "num", v: k.v };
      if (k.t === "sym") return { k: "sym", v: k.v };
      if (k.t === "str") return { k: "str", v: k.v };
      if (k.t === "op" && k.v === "(") { skipNl(); var e = expr(); skipNl(); expect("op", ")"); return e; }
      if (k.t === "op" && k.v === "[") {
        var items = []; skipNl();
        if (!is("op", "]")) { while (true) { items.push(expr()); skipNl(); if (is("op", ",")) { next(); skipNl(); continue; } break; } }
        expect("op", "]"); return { k: "list", items: items };
      }
      if (k.t === "id") {
        if (k.v === "true" || k.v === "false") return { k: "num", v: k.v === "true" ? 1 : 0 };
        if (FUNCS[k.v]) {
          var args = [], opt = {};
          if (is("op", "(")) {
            next(); skipNl();
            if (!is("op", ")")) { while (true) { if (is("key")) { var kk = next(); opt[kk.v] = expr(); } else args.push(expr()); skipNl(); if (is("op", ",")) { next(); skipNl(); continue; } break; } }
            expect("op", ")");
          } else if (!is("nl") && !is("eof") && !is("op", ")") && !is("op", ",") && !is("op", "]") && !is("op", ".") && !is("id", "do")) {
            while (true) { if (is("key")) break; args.push(expr()); if (is("op", ",") && !is("key", undefined, 1)) { next(); continue; } break; }
          }
          return { k: "call", f: k.v, args: args, opts: opt, line: k.line };
        }
        return { k: "var", v: k.v, line: k.line };
      }
      throw err("unexpected", { w: tokText(k) }, k.line);
    }
    var prog = block([]);
    if (!is("eof")) throw err("extraEnd", {}, peek().line);
    return prog;
  }

  /* ---------- Interpreter: runs the program in virtual time and collects events ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  var SYNTHS = { beep: "sine", sine: "sine", square: "square", saw: "saw", dsaw: "saw", supersaw: "saw", prophet: "saw", tb303: "acid", tri: "tri", pulse: "square", chiplead: "square", chipbass: "square", pluck: "pluck", piano: "piano", pretty_bell: "bell", bell: "bell", fm: "bell", hollow: "pad", dark_ambience: "pad", blade: "pad", pad: "pad", bass: "bass", subpulse: "bass", fm_bass: "bass", kalimba: "bell" };
  var SAMPLES = ["kick", "snare", "hat", "clap", "tom", "crash", "cowbell"];
  function sampleKind(name) {
    var s = name.toLowerCase();
    if (SAMPLES.indexOf(s) >= 0) return s;
    if (/bd|kick|bass_drum/.test(s)) return "kick";
    if (/sn|snare/.test(s)) return "snare";
    if (/hat|hh|cymbal_closed|cymbal_pedal/.test(s)) return "hat";
    if (/clap/.test(s)) return "clap";
    if (/tom/.test(s)) return "tom";
    if (/crash|cymbal|ride/.test(s)) return "crash";
    if (/cowbell|bell_/.test(s)) return "cowbell";
    return null;
  }

  function run(src, opts) {
    var END = opts.length, MAXEV = 40000, steps = 0, MAXSTEPS = 3000000;
    var prog = parse(src);
    var events = [], defs = {}, vars = {}, R = rng(opts.seed || 0), lives = {}, queue = [];
    var notes = [];
    function T(th, beats) { return beats * 60 / th.bpm; }
    function num(v, line) {
      if (typeof v === "number") return v;
      if (v && v.sym) { var n = noteNum(v); if (n === null) throw err("restMath", {}, line); return n; }
      throw err("notNumber", { v: show(v) }, line);
    }
    function list(v, line) { if (Array.isArray(v)) return v; throw err("notList", { v: show(v) }, line); }
    function call(f, args, o, th, line) {
      switch (f) {
        case "chord": {
          var root = num(args[0], line), kind = args[1] && args[1].sym ? args[1].sym : "major";
          var iv = CHORDS[kind]; if (!iv) throw err("badChord", { n: ":" + kind, list: Object.keys(CHORDS).filter(function (x) { return x.length > 1; }).map(function (x) { return ":" + x; }).join(", ") }, line);
          var out = iv.map(function (x) { return root + x; }); out.ring = true; return out;
        }
        case "scale": {
          var r0 = num(args[0], line), sk = args[1] && args[1].sym ? args[1].sym : "major";
          var sc = SCALES[sk]; if (!sc) throw err("badScale", { n: ":" + sk, list: Object.keys(SCALES).map(function (x) { return ":" + x; }).join(", ") }, line);
          var oc = o.num_octaves ? num(o.num_octaves, line) : 1, res = [];
          for (var q = 0; q < oc; q++) sc.forEach(function (x) { res.push(r0 + x + 12 * q); });
          res.push(r0 + 12 * oc); res.ring = true; return res;
        }
        case "ring": case "knit": { var rr = args.slice(); if (f === "knit") { rr = []; for (var a = 0; a + 1 < args.length; a += 2) for (var b = 0; b < num(args[a + 1], line); b++) rr.push(args[a]); } rr.ring = true; return rr; }
        case "range": { var s0 = num(args[0], line), s1 = num(args[1], line), st = args[2] !== undefined ? num(args[2], line) : 1, rg = []; if (st <= 0) throw err("notNumber", { v: st }, line); for (var x = s0; x < s1 && rg.length < 1000; x += st) rg.push(x); rg.ring = true; return rg; }
        case "rrand": { var lo = num(args[0], line), hi = num(args[1], line); return lo + R() * (hi - lo); }
        case "rrand_i": { var lo2 = Math.round(num(args[0], line)), hi2 = Math.round(num(args[1], line)); return lo2 + Math.floor(R() * (hi2 - lo2 + 1)); }
        case "rand": return R() * (args.length ? num(args[0], line) : 1);
        case "rand_i": return Math.floor(R() * (args.length ? num(args[0], line) : 2));
        case "dice": return 1 + Math.floor(R() * (args.length ? num(args[0], line) : 6));
        case "one_in": return R() * num(args[0], line) < 1 ? 1 : 0;
        case "choose": { var l = list(args[0], line); return l[Math.floor(R() * l.length)]; }
        case "note": return num(args[0], line);
        case "spread": { var hits = Math.round(num(args[0], line)), tot = Math.round(num(args[1], line)), sp = []; for (var z = 0; z < tot; z++) sp.push(Math.floor((z + 1) * hits / tot) - Math.floor(z * hits / tot) ? 1 : 0); sp.ring = true; return sp; }
      }
      throw err("unknownName", { n: f }, line);
    }
    function ev(e, th) {
      if (++steps > MAXSTEPS) throw err("tooMuch", {}, e.line);
      switch (e.k) {
        case "num": case "str": return e.v;
        case "sym": return { sym: e.v };
        case "list": var arr = e.items.map(function (x) { return ev(x, th); }); return arr;
        case "var": if (Object.prototype.hasOwnProperty.call(th.locals, e.v)) return th.locals[e.v]; if (Object.prototype.hasOwnProperty.call(vars, e.v)) return vars[e.v]; throw err(defs[e.v] ? "defInExpr" : "unknownName", { n: e.v }, e.line);
        case "neg": return -num(ev(e.e, th), e.line);
        case "bin": {
          var l = ev(e.l, th), r = ev(e.r, th);
          if (Array.isArray(l) && e.o === "+" && !Array.isArray(r)) { var o1 = l.map(function (x) { return num(x, e.line) + num(r, e.line); }); o1.ring = l.ring; return o1; }
          var a = num(l, e.line), b = num(r, e.line);
          if (e.o === "+") return a + b; if (e.o === "-") return a - b; if (e.o === "*") return a * b;
          if (b === 0) throw err("divZero", {}, e.line);
          return e.o === "/" ? a / b : ((a % b) + b) % b;
        }
        case "idx": { var L = list(ev(e.e, th), e.line), i = Math.floor(num(ev(e.i, th), e.line)); if (!L.length) return 0; return L.ring ? L[((i % L.length) + L.length) % L.length] : L[i]; }
        case "call": return call(e.f, e.args.map(function (x) { return ev(x, th); }), mapOpts(e.opts, th), th, e.line);
        case "meth": {
          var v = ev(e.e, th);
          if (e.m === "choose") { var L2 = list(v, e.line); return L2[Math.floor(R() * L2.length)]; }
          if (e.m === "tick") { var L3 = list(v, e.line); th.tick++; return L3[th.tick % L3.length]; }
          if (e.m === "look") { var L4 = list(v, e.line); return L4[Math.max(th.tick, 0) % L4.length]; }
          if (e.m === "reverse") { var L5 = list(v, e.line).slice().reverse(); L5.ring = v.ring; return L5; }
          if (e.m === "shuffle") { var L6 = list(v, e.line).slice(); for (var s = L6.length - 1; s > 0; s--) { var j = Math.floor(R() * (s + 1)); var tmp = L6[s]; L6[s] = L6[j]; L6[j] = tmp; } L6.ring = v.ring; return L6; }
          if (e.m === "ring") { var L7 = list(v, e.line).slice(); L7.ring = true; return L7; }
          if (e.m === "length" || e.m === "size") return list(v, e.line).length;
          if (e.m === "first") return list(v, e.line)[0];
          if (e.m === "last") { var L8 = list(v, e.line); return L8[L8.length - 1]; }
          if (e.m === "min" || e.m === "max") { var L9 = list(v, e.line).map(function (x) { return num(x, e.line); }); return Math[e.m].apply(null, L9); }
          throw err("unknownMethod", { n: "." + e.m }, e.line);
        }
      }
      throw err("unexpected", { w: e.k }, e.line);
    }
    function mapOpts(o, th) { var r = {}; for (var k in o) r[k] = ev(o[k], th); return r; }
    function exec(body, th) {
      for (var i = 0; i < body.length; i++) {
        if (th.t >= END) return;
        stmt(body[i], th);
      }
    }
    function addEvent(x) { if (events.length >= MAXEV) throw err("tooMany", {}, x.line); events.push(x); }
    function stmt(s, th) {
      try { stmt2(s, th); } catch (e) { if (e.mm && !e.mm.line) e.mm.line = s.line; throw e; }
    }
    function stmt2(s, th) {
      if (++steps > MAXSTEPS) throw err("tooMuch", {}, s.line);
      switch (s.k) {
        case "set": vars[s.name] = ev(s.e, th); return;
        case "expr": ev(s.e, th); return;
        case "define": defs[s.name] = s; return;
        case "live": lives[s.name] = { body: s.body, th: fork(th), line: s.line }; return;
        case "thread": queue.push({ body: s.body, th: fork(th), line: s.line, once: true }); return;
        case "loop": loopRun(s.body, th, s.line); th.t = END; return;
        case "fx": {
          var kind = s.fx; if (["reverb", "echo", "lpf", "hpf", "distortion", "slicer"].indexOf(kind) < 0) throw err("badFx", { n: ":" + kind }, s.line);
          var o = mapOpts(s.opts, th), save = th.fx;
          th.fx = th.fx.concat([{ k: kind, mix: o.mix !== undefined ? num(o.mix, s.line) : (kind === "echo" ? 0.5 : 0.4), phase: o.phase !== undefined ? num(o.phase, s.line) : 0.75, cutoff: o.cutoff !== undefined ? num(o.cutoff, s.line) : 80 }]);
          th.fxDepth = (th.fxDepth || 0) + 1;
          exec(s.body, th); th.fx = save; return;
        }
        case "times": {
          var n = Math.floor(num(ev(s.n, th), s.line));
          for (var i = 0; i < n; i++) { if (th.t >= END) return; if (s.params[0]) th.locals[s.params[0]] = i; exec(s.body, th); }
          return;
        }
        case "cmd": return command(s, th);
      }
    }
    function loopRun(body, th, line) {
      var guard = 0;
      while (th.t < END) {
        var before = th.t;
        exec(body, th);
        if (th.t <= before) throw err("noSleep", {}, line);
        if (++guard > 100000) throw err("tooMuch", {}, line);
      }
    }
    function fork(th) { return { t: th.t, bpm: th.bpm, synth: th.synth, fx: th.fx.slice(), tick: -1, locals: {} }; }
    function command(s, th) {
      var name = s.name, line = s.line;
      if (defs[name] && !COMMANDS[name]) {
        if (s.args.length || Object.keys(s.opts).length) throw err("defArgs", { n: name }, line);
        exec(defs[name].body, th); return;
      }
      var args = s.args.map(function (x) { return ev(x, th); }), o = mapOpts(s.opts, th);
      switch (name) {
        case "use_bpm": { var b = num(args[0], line); if (!(b >= 20 && b <= 300)) throw err("badBpm", {}, line); th.bpm = b; return; }
        case "use_synth": { if (!args[0] || !args[0].sym) throw err("needSynth", {}, line); var sy = SYNTHS[args[0].sym]; if (!sy) throw err("badSynth", { n: ":" + args[0].sym, list: synthList() }, line); th.synth = sy; return; }
        case "sleep": case "wait": { if (args[0] === undefined) throw err("sleepNeeds", {}, line); var bt = num(args[0], line); if (bt < 0) throw err("negSleep", {}, line); th.t += T(th, bt); return; }
        case "puts": case "print": return;
        case "play": case "play_chord": {
          if (!args.length) throw err("playNeeds", {}, line);
          var v = args[0], ns;
          if (Array.isArray(v)) ns = v.map(function (x) { return noteNum(typeof x === "number" ? x : x); });
          else ns = [noteNum(v)];
          ns = ns.filter(function (x) { return x !== null && x !== undefined; });
          if (!ns.length) return;
          ns.forEach(function (n) { if (n < 12 || n > 120) throw err("noteRange", { n: n }, line); });
          var syn = th.synth;
          if (o.synth) { if (!o.synth.sym || !SYNTHS[o.synth.sym]) throw err("badSynth", { n: show(o.synth), list: synthList() }, line); syn = SYNTHS[o.synth.sym]; }
          addEvent({ t: th.t, k: "note", notes: ns, synth: syn, amp: o.amp !== undefined ? clamp(num(o.amp, line), 0, 3) : 1, a: T(th, o.attack !== undefined ? num(o.attack, line) : 0), s: T(th, o.sustain !== undefined ? num(o.sustain, line) : 0), r: T(th, o.release !== undefined ? num(o.release, line) : 1), pan: o.pan !== undefined ? clamp(num(o.pan, line), -1, 1) : 0, cutoff: o.cutoff !== undefined ? num(o.cutoff, line) : null, fx: th.fx.slice(), line: line });
          return;
        }
        case "sample": {
          if (!args[0] || !args[0].sym) throw err("needSample", { list: SAMPLES.map(function (x) { return ":" + x; }).join(", ") }, line);
          var kind = sampleKind(args[0].sym);
          if (!kind) throw err("badSample", { n: ":" + args[0].sym, list: SAMPLES.map(function (x) { return ":" + x; }).join(", ") }, line);
          addEvent({ t: th.t, k: "drum", name: kind, amp: o.amp !== undefined ? clamp(num(o.amp, line), 0, 3) : 1, rate: o.rate !== undefined ? clamp(num(o.rate, line), 0.25, 4) : 1, pan: o.pan !== undefined ? clamp(num(o.pan, line), -1, 1) : 0, fx: th.fx.slice(), line: line });
          return;
        }
      }
      if (FUNCS[name]) { call(name, args, o, th, line); return; }
      throw err(defs[name] ? "defArgs" : "unknownCmd", { n: name }, line);
    }
    function synthList() { return ["beep", "square", "saw", "tri", "pluck", "piano", "pretty_bell", "hollow", "bass", "tb303", "chiplead"].map(function (x) { return ":" + x; }).join(", "); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    var main = { t: 0, bpm: opts.bpm || 60, synth: "sine", fx: [], tick: -1, locals: {} };
    exec(prog, main);
    queue.forEach(function (q) { exec(q.body, q.th); });
    Object.keys(lives).forEach(function (k) { var L = lives[k]; L.th.t = Math.max(L.th.t, 0); loopRun(L.body, L.th, L.line); });
    events = events.filter(function (x) { return x.t < END; });
    events.sort(function (a, b) { return a.t - b.t; });
    return { events: events, lives: Object.keys(lives) };
  }

  /* ---------- Grid songs ---------- */
  var MOODS = {
    calm: { root: 60, scale: "major", bpm: 80, synth: "bell", prog: [[0, "M"], [9, "m"], [5, "M"], [7, "M"]] },
    happy: { root: 67, scale: "major", bpm: 116, synth: "pluck", prog: [[0, "M"], [7, "M"], [9, "m"], [5, "M"]] },
    tense: { root: 57, scale: "minor", bpm: 96, synth: "square", prog: [[0, "m"], [8, "M"], [3, "M"], [7, "M"]] },
    adventure: { root: 62, scale: "minor", bpm: 126, synth: "saw", prog: [[0, "m"], [8, "M"], [10, "M"], [0, "m"]] }
  };
  var PENT = { major: [0, 2, 4, 7, 9, 12, 14, 16], minor: [0, 3, 5, 7, 10, 12, 15, 17] };
  var BASSI = { major: [0, 5, 7, 9], minor: [0, 3, 5, 7] };
  function melodyNotes(mood) { var m = MOODS[mood]; return PENT[m.scale].map(function (x) { return m.root + x; }); }
  function bassNotes(mood) { var m = MOODS[mood]; return BASSI[m.scale].map(function (x) { return m.root - 24 + x; }); }
  var DRUMS = ["kick", "snare", "hat", "clap"];

  function patStr(s) { return s.split("").map(function (c) { return c === "x" ? 1 : 0; }); }
  function emptyPattern() { var p = { drums: [], melody: [], bass: [] }; for (var i = 0; i < 4; i++) p.drums.push(new Array(16).fill(0)); for (var j = 0; j < 8; j++) p.melody.push(new Array(16).fill(0)); for (var k = 0; k < 4; k++) p.bass.push(new Array(16).fill(0)); return p; }
  function mel(p, pairs) { pairs.forEach(function (q) { p.melody[7 - q[1]][q[0]] = 1; }); }
  function bas(p, pairs) { pairs.forEach(function (q) { p.bass[3 - q[1]][q[0]] = 1; }); }
  function starter(mood) {
    var A = emptyPattern(), B = emptyPattern();
    if (mood === "calm") {
      A.drums[0] = patStr("x.......x......."); A.drums[2] = patStr("....x.......x...");
      mel(A, [[0, 2], [4, 3], [8, 4], [12, 3]]); bas(A, [[0, 0], [8, 2]]);
      B.drums[0] = patStr("x.......x......."); B.drums[2] = patStr("..x...x...x...x.");
      mel(B, [[0, 4], [2, 5], [4, 4], [8, 2], [12, 1]]); bas(B, [[0, 3], [8, 1]]);
    } else if (mood === "happy") {
      A.drums[0] = patStr("x...x...x...x..."); A.drums[1] = patStr("....x.......x..."); A.drums[2] = patStr("x.x.x.x.x.x.x.x.");
      mel(A, [[0, 0], [2, 2], [4, 3], [6, 4], [8, 3], [10, 2], [12, 1], [14, 2]]); bas(A, [[0, 0], [6, 0], [8, 2], [14, 1]]);
      B.drums[0] = patStr("x...x...x...x..."); B.drums[1] = patStr("....x.......x..."); B.drums[2] = patStr("x.x.x.x.x.x.x.x."); B.drums[3] = patStr("............x...");
      mel(B, [[0, 5], [2, 4], [4, 3], [6, 4], [8, 5], [10, 6], [12, 7], [14, 5]]); bas(B, [[0, 3], [8, 2], [12, 1]]);
    } else if (mood === "tense") {
      A.drums[0] = patStr("x.....x...x....."); A.drums[2] = patStr("..x...x...x...x."); A.drums[3] = patStr("............x...");
      mel(A, [[0, 0], [3, 1], [6, 0], [8, 2], [11, 1], [14, 0]]); bas(A, [[0, 0], [3, 0], [6, 0], [8, 1], [11, 0], [14, 0]]);
      B.drums[0] = patStr("x.x...x...x.x..."); B.drums[1] = patStr("....x.......x..."); B.drums[2] = patStr("xxxxxxxxxxxxxxxx");
      mel(B, [[0, 3], [2, 4], [4, 3], [8, 5], [10, 4], [12, 3], [14, 2]]); bas(B, [[0, 0], [4, 1], [8, 2], [12, 3]]);
    } else {
      A.drums[0] = patStr("x..x..x.x..x..x."); A.drums[1] = patStr("....x.......x..."); A.drums[2] = patStr("x.x.x.x.x.x.x.x.");
      mel(A, [[0, 0], [3, 2], [6, 3], [8, 4], [12, 3], [14, 2]]); bas(A, [[0, 0], [3, 0], [6, 0], [8, 2], [11, 2], [14, 1]]);
      B.drums[0] = patStr("x..x..x.x..x..x."); B.drums[1] = patStr("....x.......x..."); B.drums[2] = patStr("x.x.x.x.x.x.x.x."); B.drums[3] = patStr("....x.......x...");
      mel(B, [[0, 5], [3, 4], [6, 5], [8, 6], [10, 7], [12, 5], [14, 4]]); bas(B, [[0, 3], [6, 2], [8, 1], [12, 0]]);
    }
    return { A: A, B: B };
  }
  var ORDERS = { A: ["A"], AB: ["A", "B"], AAB: ["A", "A", "B", "A"], AABB: ["A", "A", "B", "B"] };

  function gridEvents(song, length) {
    var m = MOODS[song.mood], step = 60 / song.bpm / 4, bar = step * 16, events = [], order = ORDERS[song.order] || ["A"];
    var mn = melodyNotes(song.mood), bn = bassNotes(song.mood);
    for (var b = 0; b * bar < length; b++) {
      var p = song.patterns[order[b % order.length]], t0 = b * bar;
      if (song.chords) {
        var c = m.prog[b % m.prog.length], root = m.root - 12 + c[0], iv = CHORDS[c[1]];
        events.push({ t: t0, k: "note", notes: iv.map(function (x) { return root + x; }), synth: "pad", amp: 0.35, a: Math.min(0.4, bar / 4), s: bar * 0.8, r: bar * 0.4, pan: 0, fx: [{ k: "reverb", mix: 0.35 }] });
      }
      for (var s = 0; s < 16; s++) {
        var t = t0 + s * step; if (t >= length) break;
        DRUMS.forEach(function (d, i) { if (p.drums[i][s]) events.push({ t: t, k: "drum", name: d, amp: d === "hat" ? 0.6 : 1, rate: 1, pan: d === "hat" ? 0.2 : 0, fx: [] }); });
        for (var r = 0; r < 8; r++) if (p.melody[r][s]) events.push({ t: t, k: "note", notes: [mn[7 - r]], synth: song.synth, amp: 0.55, a: 0.005, s: 0, r: step * (song.synth === "pad" ? 4 : 2.2), pan: 0, fx: [{ k: "reverb", mix: 0.25 }] });
        if (song.bassOn) for (var q = 0; q < 4; q++) if (p.bass[q][s]) events.push({ t: t, k: "note", notes: [bn[3 - q]], synth: "bass", amp: 0.7, a: 0.005, s: step * 0.5, r: step * 1.5, pan: 0, fx: [] });
      }
    }
    events.sort(function (a, b) { return a.t - b.t; });
    return events;
  }

  function symName(n) { var nm = noteName(n); return ":" + nm.toLowerCase().replace("#", "s"); }
  function gridToCode(song) {
    var m = MOODS[song.mood], order = ORDERS[song.order] || ["A"], mn = melodyNotes(song.mood), bn = bassNotes(song.mood);
    var SYN = { bell: "pretty_bell", pluck: "pluck", pad: "hollow", square: "chiplead", saw: "saw", sine: "beep", piano: "piano" };
    var L = ["# Made with the grid", "use_bpm " + song.bpm, ""];
    var used = {};
    order.forEach(function (o) { used[o] = 1; });
    Object.keys(used).sort().forEach(function (name) {
      var p = song.patterns[name];
      L.push("define :pattern_" + name.toLowerCase() + " do");
      var wait = 0;
      for (var s = 0; s < 16; s++) {
        var lines = [];
        DRUMS.forEach(function (d, i) { if (p.drums[i][s]) lines.push("sample :" + d + (d === "hat" ? ", amp: 0.6" : "")); });
        var ns = []; for (var r = 0; r < 8; r++) if (p.melody[r][s]) ns.push(mn[7 - r]);
        if (ns.length) lines.push("play " + (ns.length > 1 ? "[" + ns.map(symName).join(", ") + "]" : symName(ns[0])) + ", synth: :" + SYN[song.synth] + ", release: 0.5, amp: 0.6");
        if (song.bassOn) { var bs = []; for (var q = 0; q < 4; q++) if (p.bass[q][s]) bs.push(bn[3 - q]); if (bs.length) lines.push("play " + symName(bs[0]) + ", synth: :bass, release: 0.4, amp: 0.7"); }
        if (lines.length && wait) { L.push("  sleep " + fmt(wait)); wait = 0; }
        lines.forEach(function (x) { L.push("  " + x); });
        wait += 0.25;
      }
      L.push("  sleep " + fmt(wait));
      L.push("end", "");
    });
    L.push("live_loop :music do");
    order.forEach(function (o) { L.push("  pattern_" + o.toLowerCase()); });
    L.push("end");
    if (song.chords) {
      var ch = m.prog.map(function (c) { return "chord(" + symName(m.root - 12 + c[0]) + ", :" + (c[1] === "M" ? "major" : "minor") + ")"; });
      L.push("", "chords = ring(" + ch.join(", ") + ")", "", "live_loop :chords do", "  with_fx :reverb do", "    play chords.tick, synth: :hollow, attack: 0.4, sustain: 3, release: 1.5, amp: 0.35", "  end", "  sleep 4", "end");
    }
    return L.join("\n") + "\n";
  }
  function fmt(x) { return String(Math.round(x * 1000) / 1000); }

  /* ---------- Sound ---------- */
  function makeNoise(ctx) { var len = ctx.sampleRate * 1.5, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), r = rng(7); for (var i = 0; i < len; i++) d[i] = r() * 2 - 1; return b; }
  function makeImpulse(ctx, secs) { var len = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, len, ctx.sampleRate), r = rng(11); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / len, 3); } return b; }

  function Mixer(ctx, length, fades, volume) {
    this.ctx = ctx; this.noise = makeNoise(ctx);
    var master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
    var out = ctx.createGain(); out.gain.value = volume;
    var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    var clip = ctx.createWaveShaper(), cv = new Float32Array(2049);
    for (var ci = 0; ci < 2049; ci++) { var x = ci / 1024 - 1, ax = Math.abs(x); cv[ci] = ax < 0.8 ? x : (x > 0 ? 1 : -1) * (0.8 + 0.2 * Math.tanh((ax - 0.8) / 0.2)); }
    clip.curve = cv; master.gain.value = 0.85;
    master.connect(comp); comp.connect(out); out.connect(lim); lim.connect(clip); clip.connect(ctx.destination);
    this.master = master; this.out = out;
    var rev = ctx.createConvolver(); rev.buffer = makeImpulse(ctx, 2.4); var revOut = ctx.createGain(); revOut.gain.value = 0.9; rev.connect(revOut); revOut.connect(master);
    this.rev = rev;
    this.echoes = {};
    this.length = length; this.fades = fades;
  }
  Mixer.prototype.fade = function (t0) {
    /* t0: context time of song start */
    var g = this.out.gain, v = g.value, L = this.length, f = this.fades;
    g.cancelScheduledValues(0);
    if (f.inOn) { g.setValueAtTime(0.0001, t0); g.linearRampToValueAtTime(v, t0 + Math.min(f.inS, L / 3)); } else g.setValueAtTime(v, t0);
    if (f.outOn) { var fs = Math.min(f.outS, L / 3); g.setValueAtTime(v, t0 + L - fs); g.linearRampToValueAtTime(0.0001, t0 + L); }
  };
  Mixer.prototype.echo = function (delaySec) {
    var key = delaySec.toFixed(3);
    if (this.echoes[key]) return this.echoes[key];
    var ctx = this.ctx, inp = ctx.createGain(), d = ctx.createDelay(4), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    d.delayTime.value = delaySec; fb.gain.value = 0.45; lp.type = "lowpass"; lp.frequency.value = 3500;
    inp.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.master);
    return (this.echoes[key] = inp);
  };
  Mixer.prototype.route = function (fx, bpm) {
    /* returns the node a voice should connect to */
    var ctx = this.ctx, dry = ctx.createGain(), node = dry, self = this, outs = [this.master];
    var chain = dry;
    (fx || []).forEach(function (f) {
      if (f.k === "lpf" || f.k === "hpf") { var bq = ctx.createBiquadFilter(); bq.type = f.k === "lpf" ? "lowpass" : "highpass"; bq.frequency.value = midiToFreq(Math.max(20, Math.min(130, f.cutoff))); chain.connect(bq); chain = bq; }
      if (f.k === "distortion") { var ws = ctx.createWaveShaper(), cur = new Float32Array(256); for (var i = 0; i < 256; i++) { var x = i / 128 - 1; cur[i] = Math.tanh(x * 4); } ws.curve = cur; chain.connect(ws); chain = ws; }
    });
    var send = function (node2, amt) { var g = ctx.createGain(); g.gain.value = amt; chain.connect(g); g.connect(node2); };
    var wetRev = 0, echo = null;
    (fx || []).forEach(function (f) { if (f.k === "reverb") wetRev = Math.max(wetRev, f.mix); if (f.k === "echo") echo = f; });
    var dryAmt = 1;
    if (wetRev) { send(this.rev, wetRev); dryAmt = 1 - wetRev * 0.5; }
    if (echo) send(this.echo((echo.phase || 0.75) * 60 / (bpm || 60)), echo.mix);
    var dg = ctx.createGain(); dg.gain.value = dryAmt; chain.connect(dg); dg.connect(this.master);
    return dry;
  };

  function envGain(ctx, t, a, s, r, peak) {
    var g = ctx.createGain(); a = Math.max(a, 0.004);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (s > 0) g.gain.setValueAtTime(peak, t + a + s);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + s + Math.max(r, 0.02));
    return g;
  }
  function playNote(mx, t, ev, n, dest) {
    var ctx = mx.ctx, f = midiToFreq(n), amp = ev.amp * 0.35 / Math.sqrt(ev.notes.length), end = t + Math.max(ev.a, 0.004) + ev.s + Math.max(ev.r, 0.02) + 0.05;
    var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null, out = dest;
    if (pan) { pan.pan.value = ev.pan || 0; pan.connect(dest); out = pan; }
    function osc(type, freq, det) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; if (det) o.detune.value = det; o.start(t); o.stop(end); return o; }
    var syn = ev.synth, g, lp;
    if (syn === "sine" || syn === "tri" || syn === "square") {
      g = envGain(ctx, t, ev.a, ev.s, ev.r, amp * (syn === "square" ? 0.45 : 1)); osc(syn === "tri" ? "triangle" : syn, f).connect(g);
      if (syn === "square") { lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = ev.cutoff ? midiToFreq(ev.cutoff) : 3000; g.connect(lp); lp.connect(out); } else g.connect(out);
    } else if (syn === "saw" || syn === "acid") {
      g = envGain(ctx, t, ev.a, ev.s, ev.r, amp * 0.5); lp = ctx.createBiquadFilter(); lp.type = "lowpass";
      var cf = ev.cutoff ? midiToFreq(ev.cutoff) : (syn === "acid" ? 900 : 2400); lp.frequency.setValueAtTime(cf * (syn === "acid" ? 3 : 1), t); if (syn === "acid") { lp.Q.value = 8; lp.frequency.exponentialRampToValueAtTime(cf, t + 0.15); }
      osc("sawtooth", f, -6).connect(lp); if (syn === "saw") osc("sawtooth", f, 6).connect(lp); lp.connect(g); g.connect(out);
    } else if (syn === "pluck" || syn === "piano") {
      var r = Math.min(ev.r, syn === "piano" ? 2.5 : 1.2);
      g = envGain(ctx, t, 0.003, 0, r, amp * 1.1); lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.5, 200), t + r * 0.7);
      osc("triangle", f).connect(lp); var o2 = osc(syn === "piano" ? "sine" : "sawtooth", f * (syn === "piano" ? 2 : 1)); var g2 = ctx.createGain(); g2.gain.value = syn === "piano" ? 0.35 : 0.25; o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(out);
    } else if (syn === "bell") {
      var rr = Math.max(ev.r, 0.3);
      [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { var gg = envGain(ctx, t, 0.002, 0, rr / Math.sqrt(p[0]), amp * p[1]); osc("sine", f * p[0]).connect(gg); gg.connect(out); });
    } else if (syn === "pad") {
      g = envGain(ctx, t, Math.max(ev.a, 0.15), ev.s, Math.max(ev.r, 0.3), amp * 0.45); lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = ev.cutoff ? midiToFreq(ev.cutoff) : 1400;
      osc("sawtooth", f, -9).connect(lp); osc("sawtooth", f, 9).connect(lp); osc("triangle", f / 2).connect(lp); lp.connect(g); g.connect(out);
    } else if (syn === "bass") {
      g = envGain(ctx, t, ev.a, ev.s, ev.r, amp * 1.2); lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = ev.cutoff ? midiToFreq(ev.cutoff) : 600;
      osc("sawtooth", f).connect(lp); osc("sine", f).connect(lp); lp.connect(g); g.connect(out);
    }
  }
  function playDrum(mx, t, ev, dest) {
    var ctx = mx.ctx, a = ev.amp, rate = ev.rate || 1, out = dest;
    if (ctx.createStereoPanner && ev.pan) { var p = ctx.createStereoPanner(); p.pan.value = ev.pan; p.connect(dest); out = p; }
    function noise(dur) { var s = ctx.createBufferSource(); s.buffer = mx.noise; s.start(t); s.stop(t + dur); return s; }
    function env(peak, dur) { var g = ctx.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); return g; }
    function filt(type, fr, q) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = fr; if (q) b.Q.value = q; return b; }
    var n = ev.name;
    if (n === "kick") { var o = ctx.createOscillator(); o.frequency.setValueAtTime(150 * rate, t); o.frequency.exponentialRampToValueAtTime(42 * rate, t + 0.12); var g = env(a * 1.1, 0.45 / rate); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5); }
    else if (n === "snare") { var s1 = noise(0.25), h = filt("highpass", 1400 * rate), g1 = env(a * 0.55, 0.2 / rate); s1.connect(h); h.connect(g1); g1.connect(out); var o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.setValueAtTime(190 * rate, t); var g2 = env(a * 0.45, 0.1); o2.connect(g2); g2.connect(out); o2.start(t); o2.stop(t + 0.15); }
    else if (n === "hat") { var s2 = noise(0.08), h2 = filt("highpass", 7500), g3 = env(a * 0.3, 0.05 / rate); s2.connect(h2); h2.connect(g3); g3.connect(out); }
    else if (n === "clap") { var s3 = noise(0.3), b = filt("bandpass", 1500 * rate, 1.2), g4 = ctx.createGain(); g4.gain.setValueAtTime(0.0001, t); [0, 0.012, 0.024].forEach(function (d) { g4.gain.setValueAtTime(a * 0.8, t + d); g4.gain.exponentialRampToValueAtTime(a * 0.15, t + d + 0.01); }); g4.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); s3.connect(b); b.connect(g4); g4.connect(out); }
    else if (n === "tom") { var o3 = ctx.createOscillator(); o3.frequency.setValueAtTime(140 * rate, t); o3.frequency.exponentialRampToValueAtTime(80 * rate, t + 0.3); var g5 = env(a * 0.8, 0.35); o3.connect(g5); g5.connect(out); o3.start(t); o3.stop(t + 0.4); }
    else if (n === "crash") { var s4 = noise(1.5), h3 = filt("highpass", 5000), g6 = env(a * 0.3, 1.4); s4.connect(h3); h3.connect(g6); g6.connect(out); }
    else if (n === "cowbell") { [540, 800].forEach(function (fr) { var o4 = ctx.createOscillator(); o4.type = "square"; o4.frequency.value = fr * rate; var bp = filt("bandpass", 800 * rate, 3), g7 = env(a * 0.25, 0.3); o4.connect(bp); bp.connect(g7); g7.connect(out); o4.start(t); o4.stop(t + 0.35); }); }
  }
  function scheduleEvent(mx, ev, t0, bpm) {
    var dest = mx.route(ev.fx, bpm), t = t0 + ev.t;
    if (ev.k === "drum") playDrum(mx, t, ev, dest);
    else ev.notes.forEach(function (n) { playNote(mx, t, ev, n, dest); });
  }

  /* ---------- WAV ---------- */
  function encodeWav(buf) {
    var ch = buf.numberOfChannels, sr = buf.sampleRate, n = buf.length, bytes = 44 + n * ch * 2, ab = new ArrayBuffer(bytes), v = new DataView(ab), p = 0;
    function s(str) { for (var i = 0; i < str.length; i++) v.setUint8(p++, str.charCodeAt(i)); }
    function u32(x) { v.setUint32(p, x, true); p += 4; } function u16(x) { v.setUint16(p, x, true); p += 2; }
    s("RIFF"); u32(bytes - 8); s("WAVE"); s("fmt "); u32(16); u16(1); u16(ch); u32(sr); u32(sr * ch * 2); u16(ch * 2); u16(16); s("data"); u32(n * ch * 2);
    var data = []; for (var c = 0; c < ch; c++) data.push(buf.getChannelData(c));
    for (var i = 0; i < n; i++) for (var c2 = 0; c2 < ch; c2++) { var x = Math.max(-1, Math.min(1, data[c2][i])); v.setInt16(p, x < 0 ? x * 0x8000 : x * 0x7FFF, true); p += 2; }
    return ab;
  }

  return { parse: parse, run: run, tokenize: tokenize, noteNum: noteNum, noteName: noteName, MOODS: MOODS, ORDERS: ORDERS, DRUMS: DRUMS, starter: starter, emptyPattern: emptyPattern, gridEvents: gridEvents, gridToCode: gridToCode, melodyNotes: melodyNotes, bassNotes: bassNotes, Mixer: Mixer, scheduleEvent: scheduleEvent, encodeWav: encodeWav, SAMPLES: SAMPLES };
})();
if (typeof module !== "undefined") module.exports = MM;
/* Dyson-Mills Music maker: page. Nothing you make leaves this computer. */
(function () {
  "use strict";
  var root = document.querySelector(".dm-music");
  if (!root) return;
  var LANGS = ["en", "fr", "de", "lb"], lang = "en";
  function W(en, fr, de, lb) { return [en, fr, de, lb]; }
  var T = {
    title: W("Music maker", "Créateur de musique", "Musikmacher", "Museksmaacher"),
    intro: W("Make your own music for a film or an audio project, then download it as an MP3 file and add it in OpenShot or Audacity.", "Crée ta propre musique pour un film ou un projet audio, puis télécharge-la en fichier MP3 et ajoute-la dans OpenShot ou Audacity.", "Mach deine eigene Musik für einen Film oder ein Audioprojekt, lade sie als MP3-Datei herunter und füge sie in OpenShot oder Audacity ein.", "Maach deng eege Musek fir e Film oder en Audioprojet, lued se als MP3-Fichier erof a setz se an OpenShot oder Audacity derbäi."),
    privacy: W("Everything happens on this computer. Nothing you make is sent anywhere, and your work is only kept in this browser.", "Tout se passe sur cet ordinateur. Rien de ce que tu crées n'est envoyé ailleurs, et ton travail reste seulement dans ce navigateur.", "Alles passiert auf diesem Computer. Nichts, was du machst, wird irgendwohin geschickt, und deine Arbeit bleibt nur in diesem Browser.", "Alles geschitt op dësem Computer. Näischt, wat s du méchs, gëtt iergendwouhi geschéckt, an deng Aarbecht bleift just an dësem Browser."),
    gridTab: W("🎛️ Grid", "🎛️ Grille", "🎛️ Raster", "🎛️ Gitter"),
    codeTab: W("⌨️ Code (like Sonic Pi)", "⌨️ Code (comme Sonic Pi)", "⌨️ Code (wie Sonic Pi)", "⌨️ Code (wéi Sonic Pi)"),
    mood: W("Mood", "Ambiance", "Stimmung", "Stëmmung"),
    calm: W("Calm", "Calme", "Ruhig", "Roueg"), happy: W("Happy", "Joyeux", "Fröhlich", "Glécklech"), tense: W("Tense", "Tendu", "Spannend", "Spannend"), adventure: W("Adventure", "Aventure", "Abenteuer", "Abenteuer"),
    starter: W("Load a starter", "Charger un début", "Vorlage laden", "Virlag lueden"),
    clear: W("Clear", "Effacer", "Leeren", "Läschen"),
    tempo: W("Speed (beats per minute)", "Vitesse (battements par minute)", "Tempo (Schläge pro Minute)", "Tempo (Schléi pro Minutt)"),
    length: W("Length of the soundtrack (seconds): make it as long as your film", "Durée de la bande-son (secondes) : aussi longue que ton film", "Länge des Soundtracks (Sekunden): so lang wie dein Film", "Längt vum Soundtrack (Sekonnen): sou laang wéi däi Film"),
    fadeIn: W("Start gently (fade in)", "Début en douceur (fondu)", "Sanft beginnen (einblenden)", "Sanft ufänken (abblenden)"),
    fadeOut: W("End gently (fade out)", "Fin en douceur (fondu)", "Sanft enden (ausblenden)", "Sanft ophalen (ausblenden)"),
    volume: W("Volume", "Volume", "Lautstärke", "Lautstäerkt"),
    play: W("▶ Play", "▶ Écouter", "▶ Abspielen", "▶ Ofspillen"),
    stop: W("■ Stop", "■ Arrêter", "■ Stopp", "■ Stopp"),
    download: W("⬇ Download MP3", "⬇ Télécharger le MP3", "⬇ MP3 herunterladen", "⬇ MP3 eroflueden"),
    dlWav: W("⬇ WAV (best quality)", "⬇ WAV (meilleure qualité)", "⬇ WAV (beste Qualität)", "⬇ WAV (bescht Qualitéit)"),
    mp3Fail: W("The MP3 maker could not load. Try again, or download the WAV instead: OpenShot and Audacity open both.", "Le créateur de MP3 n'a pas pu se charger. Réessaie, ou télécharge le WAV : OpenShot et Audacity ouvrent les deux.", "Der MP3-Macher konnte nicht laden. Versuch es noch einmal oder lade die WAV-Datei: OpenShot und Audacity öffnen beide.", "Den MP3-Maacher konnt net lueden. Probéier nach eng Kéier oder lued de WAV erof: OpenShot an Audacity maachen allebéid op."),
    rendering: W("Making your file…", "Création du fichier…", "Datei wird gemacht…", "De Fichier gëtt gemaach…"),
    ready: W("Done! Look in your Downloads folder, then import the file into OpenShot or Audacity and drag it onto its own track.", "C'est prêt ! Regarde dans ton dossier Téléchargements, puis importe le fichier dans OpenShot ou Audacity et fais-le glisser sur sa propre piste.", "Fertig! Schau in deinen Download-Ordner, importiere die Datei in OpenShot oder Audacity und ziehe sie auf eine eigene Spur.", "Fäerdeg! Kuck an dengem Download-Dossier, importéier de Fichier an OpenShot oder Audacity an zéi en op seng eege Spuer."),
    patA: W("Pattern A", "Motif A", "Muster A", "Muster A"), patB: W("Pattern B", "Motif B", "Muster B", "Muster B"),
    order: W("Song order", "Ordre du morceau", "Reihenfolge", "Reiefolleg"),
    oA: W("A again and again", "A en boucle", "A immer wieder", "A ëmmer erëm"), oAB: W("A then B", "A puis B", "A dann B", "A dann B"), oAAB: W("A A B A", "A A B A", "A A B A", "A A B A"), oAABB: W("A A B B", "A A B B", "A A B B", "A A B B"),
    drums: W("Drums", "Batterie", "Schlagzeug", "Batterie"), melody: W("Tune", "Mélodie", "Melodie", "Melodie"), bass: W("Bass", "Basse", "Bass", "Bass"),
    kick: W("Kick", "Grosse caisse", "Bassdrum", "Bassdrum"), snare: W("Snare", "Caisse claire", "Snare", "Snare"), hat: W("Hi-hat", "Charleston", "Hi-Hat", "Hi-Hat"), clap: W("Clap", "Clap", "Klatschen", "Klatschen"),
    sound: W("Tune sound", "Son de la mélodie", "Klang der Melodie", "Klang vun der Melodie"),
    s_bell: W("Bell", "Cloche", "Glocke", "Klack"), s_pluck: W("Pluck", "Pincé", "Gezupft", "Gezupft"), s_piano: W("Piano", "Piano", "Klavier", "Piano"), s_pad: W("Soft pad", "Nappe douce", "Weiche Fläche", "Mëll Fläch"), s_square: W("Retro game", "Jeu rétro", "Retro-Spiel", "Retro-Spill"), s_saw: W("Strong synth", "Synthé fort", "Kräftiger Synth", "Staarke Synth"), s_sine: W("Simple beep", "Bip simple", "Einfacher Piep", "Einfache Piep"),
    chordsOn: W("Background chords", "Accords de fond", "Hintergrund-Akkorde", "Hannergrond-Akkorden"),
    bassOn: W("Bass line", "Ligne de basse", "Basslinie", "Basslinn"),
    toCode: W("Turn my grid into code", "Transformer ma grille en code", "Mein Raster in Code verwandeln", "Mäi Gitter a Code ëmwandelen"),
    toCodeQ: W("This replaces the code in the Code tab. Carry on?", "Cela remplace le code de l'onglet Code. Continuer ?", "Das ersetzt den Code im Code-Tab. Weiter?", "Dat ersetzt de Code am Code-Tab. Weider?"),
    examples: W("Examples", "Exemples", "Beispiele", "Beispiller"),
    ex1: W("A drum beat", "Un rythme de batterie", "Ein Schlagzeug-Rhythmus", "E Batterie-Rhythmus"), ex2: W("A tune with a loop", "Une mélodie en boucle", "Eine Melodie in einer Schleife", "Eng Melodie an enger Schleef"), ex3: W("Random notes from a scale", "Des notes au hasard dans une gamme", "Zufällige Töne aus einer Tonleiter", "Zoufälleg Téin aus enger Tounleeder"), ex4: W("Chords that change (ring and tick)", "Des accords qui changent (ring et tick)", "Wechselnde Akkorde (ring und tick)", "Akkorden, déi wiesselen (ring an tick)"), ex5: W("Subroutines, times and echo", "Sous-programmes, times et écho", "Unterprogramme, times und Echo", "Ënnerprogrammer, times an Echo"),
    loadEx: W("Load", "Charger", "Laden", "Lueden"),
    exQ: W("This replaces your code. Carry on?", "Cela remplace ton code. Continuer ?", "Das ersetzt deinen Code. Weiter?", "Dat ersetzt däi Code. Weider?"),
    help: W("Commands you can use", "Commandes que tu peux utiliser", "Befehle, die du benutzen kannst", "Befeeler, déi s du benotze kanns"),
    lineW: W("Line", "Ligne", "Zeile", "Zeil"),
    ok: W("✔ Your code works.", "✔ Ton code fonctionne.", "✔ Dein Code funktioniert.", "✔ Däi Code funktionéiert."),
    silent: W("Your code runs but makes no sound. Add play or sample.", "Ton code fonctionne mais ne fait aucun son. Ajoute play ou sample.", "Dein Code läuft, macht aber keinen Ton. Füge play oder sample hinzu.", "Däi Code leeft, mee mécht keen Toun. Setz play oder sample derbäi."),
    saved: W("Saved in this browser.", "Enregistré dans ce navigateur.", "In diesem Browser gespeichert.", "An dësem Browser gespäichert."),
    newSong: W("Start again", "Recommencer", "Neu anfangen", "Nei ufänken"),
    newQ: W("Start again with an empty grid and code? (Download your file first if you want to keep it.)", "Recommencer avec une grille et un code vides ? (Télécharge ton fichier d'abord si tu veux le garder.)", "Mit leerem Raster und Code neu anfangen? (Lade deine Datei vorher herunter, wenn du sie behalten willst.)", "Mat engem eidelen Gitter a Code nei ufänken? (Lued däi Fichier virdrun erof, wann s du e wëlls halen.)"),
    credit: W("Music you make here is your own: in your credits write \"Music by\" and your initials.", "La musique que tu crées ici est à toi : dans ton générique, écris « Musique : » et tes initiales.", "Die Musik, die du hier machst, gehört dir: Schreib in deinen Abspann „Musik:“ und deine Initialen.", "D'Musek, déi s du hei méchs, gehéiert dir: Schreif an däin Ofspann „Musek:“ an deng Initialen."),
    noAudio: W("This browser cannot make sound. Try Chrome or Edge.", "Ce navigateur ne peut pas faire de son. Essaie Chrome ou Edge.", "Dieser Browser kann keinen Ton machen. Probiere Chrome oder Edge.", "Dëse Browser ka keen Toun maachen. Probéier Chrome oder Edge."),
    drawTab: W("✏️ Draw music", "✏️ Dessine la musique", "✏️ Musik malen", "✏️ Musek molen"),
    rhythmTab: W("🥁 Rhythm", "🥁 Rythme", "🥁 Rhythmus", "🥁 Rhythmus"),
    songTab: W("🎹 Song grid", "🎹 Grille de chanson", "🎹 Lieder-Raster", "🎹 Liddergitter"),
    kidIntro: W("Make music by drawing, tapping a rhythm or filling in a song grid. Press Play to hear it.", "Fais de la musique en dessinant, en tapant un rythme ou en remplissant une grille. Appuie sur Écouter pour l'entendre.", "Mach Musik: Male, tippe einen Rhythmus oder fülle ein Lieder-Raster aus. Drücke auf Abspielen, um sie zu hören.", "Maach Musek: Mol, tipp e Rhythmus oder fëll e Liddergitter aus. Dréck op Ofspillen, fir se ze héieren."),
    drawHelp: W("Draw lines: lines near the top make high sounds and lines near the bottom make low sounds. Draw a circle, a triangle or a square to add a drum.", "Trace des traits : en haut, les sons sont aigus ; en bas, ils sont graves. Dessine un cercle, un triangle ou un carré pour ajouter un tambour.", "Zeichne Linien: Linien oben klingen hoch, Linien unten klingen tief. Zeichne einen Kreis, ein Dreieck oder ein Viereck für eine Trommel.", "Zeechen Linnen: Linnen uewen kléngen héich, Linnen ënnen kléngen déif. Zeechen e Krees, en Dräieck oder e Véiereck fir eng Tromm."),
    rhythmHelp: W("Tap the squares to make a rhythm. Each row is a different drum.", "Touche les carrés pour créer un rythme. Chaque ligne est un tambour différent.", "Tippe auf die Kästchen, um einen Rhythmus zu machen. Jede Reihe ist eine andere Trommel.", "Tipp op d'Këschtercher, fir e Rhythmus ze maachen. All Rei ass eng aner Tromm."),
    songHelp: W("Tap the squares to add notes: each colour is a different note. Higher rows make higher notes. The drums are at the bottom.", "Touche les carrés pour ajouter des notes : chaque couleur est une note différente. Plus la ligne est haute, plus la note est aiguë. Les tambours sont en bas.", "Tippe auf die Kästchen, um Töne hinzuzufügen: Jede Farbe ist ein anderer Ton. Höhere Reihen klingen höher. Die Trommeln sind unten.", "Tipp op d'Këschtercher, fir Téin derbäizesetzen: All Faarf ass en aneren Toun. Méi héich Reien kléngen méi héich. D'Tromme sinn ënnen."),
    undo: W("↶ Undo", "↶ Annuler", "↶ Rückgängig", "↶ Réckgängeg"),
    clearQ: W("Rub out everything?", "Tout effacer ?", "Alles löschen?", "Alles läschen?"),
    high: W("high", "aigu", "hoch", "héich"), low: W("low", "grave", "tief", "déif"),
    speed: W("Speed", "Vitesse", "Tempo", "Tempo"), slow: W("slow", "lent", "langsam", "lues"), fast: W("fast", "rapide", "schnell", "séier"),
    fullLink: W("More tools for older pupils (code and film soundtracks)", "Plus d'outils pour les plus grands (code et bandes-son de films)", "Mehr Werkzeuge für ältere Kinder (Code und Filmmusik)", "Méi Tools fir méi grouss Kanner (Code a Filmmusek)"),
    kidLink: W("Simple version for younger pupils:", "Version simple pour les plus jeunes :", "Einfache Version für jüngere Kinder:", "Einfach Versioun fir méi jonk Kanner:"),
    drawLabel: W("Drawing area. Draw with your finger or the mouse.", "Zone de dessin. Dessine avec ton doigt ou la souris.", "Malfläche. Male mit dem Finger oder der Maus.", "Molfläch. Mol mam Fanger oder mat der Maus."),
    stepWord: W("step", "pas", "Schritt", "Schrëtt"), on: W("on", "activé", "an", "un"), off: W("off", "désactivé", "aus", "aus")
  };
  var ERR = {
    badChar: W("I don't understand the character {c}.", "Je ne comprends pas le caractère {c}.", "Ich verstehe das Zeichen {c} nicht.", "Ech verstinn d'Zeechen {c} net."),
    expected: W("I expected {w} but found {got}.", "J'attendais {w} mais j'ai trouvé {got}.", "Ich habe {w} erwartet, aber {got} gefunden.", "Ech hunn {w} erwaart, mee {got} fonnt."),
    needDo: W("A block needs the word do.", "Un bloc a besoin du mot do.", "Ein Block braucht das Wort do.", "E Block brauch d'Wuert do."),
    needEnd: W("This block has no end. Every do needs an end.", "Ce bloc n'a pas de end. Chaque do a besoin d'un end.", "Dieser Block hat kein end. Jedes do braucht ein end.", "Dëse Block huet keen end. All do brauch en end."),
    extraEnd: W("There is an end with no do above it.", "Il y a un end sans do au-dessus.", "Hier steht ein end ohne passendes do.", "Hei steet en end ouni do driwwer."),
    needName: W("Give it a name that starts with a colon, for example :drums.", "Donne-lui un nom qui commence par deux-points, par exemple :drums.", "Gib ihm einen Namen mit Doppelpunkt davor, zum Beispiel :drums.", "Gëff him en Numm mat engem Doppelpunkt virdrun, zum Beispill :drums."),
    needFx: W("with_fx needs an effect: :reverb, :echo, :lpf, :hpf, :distortion.", "with_fx a besoin d'un effet : :reverb, :echo, :lpf, :hpf, :distortion.", "with_fx braucht einen Effekt: :reverb, :echo, :lpf, :hpf, :distortion.", "with_fx brauch en Effekt: :reverb, :echo, :lpf, :hpf, :distortion."),
    badFx: W("{n} is not an effect here. Try :reverb, :echo, :lpf, :hpf or :distortion.", "{n} n'est pas un effet ici. Essaie :reverb, :echo, :lpf, :hpf ou :distortion.", "{n} ist hier kein Effekt. Probiere :reverb, :echo, :lpf, :hpf oder :distortion.", "{n} ass hei keen Effekt. Probéier :reverb, :echo, :lpf, :hpf oder :distortion."),
    unexpected: W("I didn't expect {w} here.", "Je ne m'attendais pas à {w} ici.", "{w} habe ich hier nicht erwartet.", "{w} hunn ech hei net erwaart."),
    badNote: W("{n} is not a note. Notes look like :c4, :eb3 or :fs5.", "{n} n'est pas une note. Les notes s'écrivent :c4, :eb3 ou :fs5.", "{n} ist keine Note. Noten sehen so aus: :c4, :eb3 oder :fs5.", "{n} ass keng Nott. Notte gesinn esou aus: :c4, :eb3 oder :fs5."),
    notNote: W("{n} is not a note.", "{n} n'est pas une note.", "{n} ist keine Note.", "{n} ass keng Nott."),
    notNumber: W("{v} is not a number.", "{v} n'est pas un nombre.", "{v} ist keine Zahl.", "{v} ass keng Zuel."),
    notList: W("{v} is not a list.", "{v} n'est pas une liste.", "{v} ist keine Liste.", "{v} ass keng Lëscht."),
    restMath: W("You can't do maths with a rest (:r).", "On ne peut pas calculer avec un silence (:r).", "Mit einer Pause (:r) kann man nicht rechnen.", "Mat enger Paus (:r) kann een net rechnen."),
    badChord: W("{n} is not a chord. Try {list}.", "{n} n'est pas un accord. Essaie {list}.", "{n} ist kein Akkord. Probiere {list}.", "{n} ass keen Akkord. Probéier {list}."),
    badScale: W("{n} is not a scale. Try {list}.", "{n} n'est pas une gamme. Essaie {list}.", "{n} ist keine Tonleiter. Probiere {list}.", "{n} ass keng Tounleeder. Probéier {list}."),
    unknownName: W("I don't know {n}. Did you spell it right, or forget to set it with =?", "Je ne connais pas {n}. Est-ce bien écrit, ou as-tu oublié de lui donner une valeur avec = ?", "{n} kenne ich nicht. Ist es richtig geschrieben, oder fehlt die Zuweisung mit =?", "{n} kennen ech net. Ass et richteg geschriwwen, oder feelt d'Zouweisung mat =?"),
    defInExpr: W("{n} is a subroutine: put it on its own line.", "{n} est un sous-programme : mets-le sur sa propre ligne.", "{n} ist ein Unterprogramm: Schreib es in eine eigene Zeile.", "{n} ass en Ënnerprogramm: Schreif et an eng eege Zeil."),
    defArgs: W("{n} doesn't take any extra values here.", "{n} ne prend pas de valeurs en plus ici.", "{n} braucht hier keine zusätzlichen Werte.", "{n} brauch hei keng zousätzlech Wäerter."),
    unknownMethod: W("{n} doesn't work here. Try .choose, .tick, .look, .reverse or .shuffle.", "{n} ne marche pas ici. Essaie .choose, .tick, .look, .reverse ou .shuffle.", "{n} funktioniert hier nicht. Probiere .choose, .tick, .look, .reverse oder .shuffle.", "{n} funktionéiert hei net. Probéier .choose, .tick, .look, .reverse oder .shuffle."),
    unknownCmd: W("I don't know the command {n}. Check the list of commands below.", "Je ne connais pas la commande {n}. Regarde la liste des commandes plus bas.", "Den Befehl {n} kenne ich nicht. Schau in die Befehlsliste unten.", "De Befeel {n} kennen ech net. Kuck an d'Lëscht vun de Befeeler hei ënnen."),
    divZero: W("You can't divide by 0.", "On ne peut pas diviser par 0.", "Man kann nicht durch 0 teilen.", "Een däerf net duerch 0 deelen."),
    tooMuch: W("Your code does too much. Is a loop missing a sleep?", "Ton code en fait trop. Manque-t-il un sleep dans une boucle ?", "Dein Code macht zu viel. Fehlt in einer Schleife ein sleep?", "Däi Code mécht ze vill. Feelt an enger Schleef e sleep?"),
    tooMany: W("Too many sounds! Use bigger sleeps or a shorter soundtrack.", "Trop de sons ! Utilise des sleep plus grands ou une bande-son plus courte.", "Zu viele Töne! Nimm größere sleeps oder einen kürzeren Soundtrack.", "Ze vill Téin! Huel méi grouss sleeps oder e méi kuerze Soundtrack."),
    noSleep: W("This loop never sleeps, so it would play forever in no time. Add sleep inside it.", "Cette boucle ne fait jamais sleep, elle jouerait à l'infini en un instant. Ajoute sleep dedans.", "Diese Schleife macht nie sleep und würde sofort endlos spielen. Füge sleep hinzu.", "Dës Schleef mécht ni sleep a géif am Nu ouni Enn spillen. Setz sleep dran."),
    badBpm: W("use_bpm needs a number between 20 and 300.", "use_bpm a besoin d'un nombre entre 20 et 300.", "use_bpm braucht eine Zahl zwischen 20 und 300.", "use_bpm brauch eng Zuel tëscht 20 an 300."),
    needSynth: W("use_synth needs a sound name, for example :pluck.", "use_synth a besoin d'un nom de son, par exemple :pluck.", "use_synth braucht einen Klangnamen, zum Beispiel :pluck.", "use_synth brauch en Klangnumm, zum Beispill :pluck."),
    badSynth: W("{n} is not a sound here. Try {list}.", "{n} n'est pas un son ici. Essaie {list}.", "{n} ist hier kein Klang. Probiere {list}.", "{n} ass hei kee Klang. Probéier {list}."),
    sleepNeeds: W("sleep needs a number of beats, for example sleep 0.5.", "sleep a besoin d'un nombre de temps, par exemple sleep 0.5.", "sleep braucht eine Anzahl Schläge, zum Beispiel sleep 0.5.", "sleep brauch eng Zuel vu Schléi, zum Beispill sleep 0.5."),
    negSleep: W("sleep can't be negative.", "sleep ne peut pas être négatif.", "sleep darf nicht negativ sein.", "sleep däerf net negativ sinn."),
    playNeeds: W("play needs a note, for example play :c4 or play 60.", "play a besoin d'une note, par exemple play :c4 ou play 60.", "play braucht eine Note, zum Beispiel play :c4 oder play 60.", "play brauch eng Nott, zum Beispill play :c4 oder play 60."),
    noteRange: W("Note {n} is too high or too low.", "La note {n} est trop aiguë ou trop grave.", "Die Note {n} ist zu hoch oder zu tief.", "D'Nott {n} ass ze héich oder ze déif."),
    needSample: W("sample needs a drum name: {list}.", "sample a besoin d'un nom de percussion : {list}.", "sample braucht einen Schlagzeugnamen: {list}.", "sample brauch en Numm vun enger Trommel: {list}."),
    badSample: W("{n} is not a drum here. Try {list}.", "{n} n'est pas une percussion ici. Essaie {list}.", "{n} ist hier kein Schlagzeugklang. Probiere {list}.", "{n} ass hei keen Trommelklang. Probéier {list}.")
  };
  var HELP = [
    ["use_bpm 100", W("set the speed (beats per minute)", "choisir la vitesse (battements par minute)", "das Tempo festlegen (Schläge pro Minute)", "den Tempo festleeën (Schléi pro Minutt)")],
    ["play :c4", W("play a note (:c4 is middle C; 60 works too)", "jouer une note (:c4 est le do du milieu ; 60 marche aussi)", "eine Note spielen (:c4 ist das mittlere C; 60 geht auch)", "eng Nott spillen (:c4 ass dat mëttlert C; 60 geet och)")],
    ["play :e4, amp: 0.5, release: 2", W("quieter (amp) and longer (release)", "plus doux (amp) et plus long (release)", "leiser (amp) und länger (release)", "méi lues (amp) a méi laang (release)")],
    ["sleep 0.5", W("wait half a beat before the next sound", "attendre un demi-temps avant le son suivant", "einen halben Schlag warten", "en hallwe Schlag waarden")],
    ["sample :kick", W("drums: :kick :snare :hat :clap :tom :crash :cowbell", "batterie : :kick :snare :hat :clap :tom :crash :cowbell", "Schlagzeug: :kick :snare :hat :clap :tom :crash :cowbell", "Batterie: :kick :snare :hat :clap :tom :crash :cowbell")],
    ["use_synth :pluck", W("change the sound: :beep :pluck :piano :pretty_bell :hollow :saw :square :bass :tb303", "changer le son : :beep :pluck :piano :pretty_bell :hollow :saw :square :bass :tb303", "Klang wechseln: :beep :pluck :piano :pretty_bell :hollow :saw :square :bass :tb303", "Klang wiesselen: :beep :pluck :piano :pretty_bell :hollow :saw :square :bass :tb303")],
    ["live_loop :name do … end", W("repeat until the soundtrack ends; several loops play together", "répéter jusqu'à la fin ; plusieurs boucles jouent ensemble", "wiederholen bis zum Ende; mehrere Schleifen spielen gleichzeitig", "widderhuelen bis zum Enn; e puer Schleefe spillen zesummen")],
    ["4.times do … end", W("repeat a fixed number of times", "répéter un nombre de fois précis", "eine feste Anzahl von Malen wiederholen", "eng fest Zuel vu Mol widderhuelen")],
    ["define :intro do … end", W("make your own subroutine, then use it by writing intro", "créer un sous-programme, puis l'utiliser en écrivant intro", "ein eigenes Unterprogramm machen und mit intro aufrufen", "en eegent Ënnerprogramm maachen a mat intro opruffen")],
    ["play chord(:c4, :major)", W("play a chord (:major, :minor, :sus4, :dom7…)", "jouer un accord (:major, :minor, :sus4, :dom7…)", "einen Akkord spielen (:major, :minor, :sus4, :dom7…)", "en Akkord spillen (:major, :minor, :sus4, :dom7…)")],
    ["play scale(:c4, :major_pentatonic).choose", W("pick a random note from a scale", "choisir une note au hasard dans une gamme", "eine zufällige Note aus einer Tonleiter", "eng zoufälleg Nott aus enger Tounleeder")],
    ["notes = ring(:c4, :e4, :g4)  →  play notes.tick", W("play the next note from a list each time", "jouer la note suivante d'une liste à chaque fois", "jedes Mal die nächste Note aus einer Liste spielen", "all Kéier déi nächst Nott aus enger Lëscht spillen")],
    ["with_fx :reverb do … end", W("add an effect: :reverb :echo :lpf :hpf :distortion", "ajouter un effet : :reverb :echo :lpf :hpf :distortion", "einen Effekt hinzufügen: :reverb :echo :lpf :hpf :distortion", "en Effekt derbäisetzen: :reverb :echo :lpf :hpf :distortion")],
    ["rrand(60, 72)", W("a random number; the same \"random\" every time, like in Sonic Pi", "un nombre au hasard ; le même « hasard » à chaque fois, comme dans Sonic Pi", "eine Zufallszahl; jedes Mal derselbe „Zufall“, wie in Sonic Pi", "eng Zoufallszuel; all Kéier dee selwechten „Zoufall“, wéi am Sonic Pi")]
  ];
  var EX = {
    ex1: "use_bpm 100\n\nlive_loop :drums do\n  sample :kick\n  sleep 0.5\n  sample :hat, amp: 0.5\n  sleep 0.5\n  sample :snare\n  sleep 0.5\n  sample :hat, amp: 0.5\n  sleep 0.5\nend\n",
    ex2: "use_bpm 90\nuse_synth :pluck\n\nlive_loop :tune do\n  play :c4\n  sleep 0.5\n  play :e4\n  sleep 0.5\n  play :g4\n  sleep 0.5\n  play :e4\n  sleep 0.5\nend\n\nlive_loop :beat do\n  sample :kick\n  sleep 1\nend\n",
    ex3: "use_bpm 120\nuse_synth :pretty_bell\n\nlive_loop :sparkle do\n  play scale(:c5, :major_pentatonic).choose, release: 0.4, amp: 0.5\n  sleep 0.25\nend\n\nlive_loop :beat do\n  sample :kick\n  sleep 1\n  sample :clap\n  sleep 1\nend\n",
    ex4: "use_bpm 80\nuse_synth :hollow\nchords = ring(chord(:c3, :major), chord(:a2, :minor), chord(:f2, :major), chord(:g2, :major))\n\nlive_loop :chords do\n  with_fx :reverb do\n    play chords.tick, attack: 0.5, sustain: 2.5, release: 1\n  end\n  sleep 4\nend\n\nlive_loop :melody do\n  use_synth :piano\n  play scale(:c4, :major_pentatonic).choose, release: 1\n  sleep 1\nend\n",
    ex5: "use_bpm 110\n\ndefine :drum_fill do\n  4.times do\n    sample :tom\n    sleep 0.25\n  end\nend\n\nlive_loop :drums do\n  3.times do\n    sample :kick\n    sleep 0.5\n    sample :snare\n    sleep 0.5\n  end\n  drum_fill\n  sleep 0\nend\n\nlive_loop :tune do\n  use_synth :saw\n  with_fx :echo, phase: 0.75, mix: 0.4 do\n    play (ring :d4, :f4, :a4, :c5).tick, release: 0.3, amp: 0.5\n  end\n  sleep 1\nend\n"
  };
  var SYNTH_OPTS = ["bell", "pluck", "piano", "pad", "square", "saw", "sine"];

  /* ---------- State ---------- */
  var HASH = (location.hash || "").replace("#", "").toLowerCase();
  var KID = HASH === "draw" || HASH === "rhythm" || HASH === "song";
  var HTAB = { draw: "draw", rhythm: "rhythm", song: "grid", grid: "grid", code: "code" }[HASH];
  var KEY = KID ? "dm-music-kid-1" : "dm-music-v1";
  var st = load() || (KID ? freshKid() : fresh("happy"));
  if (!st.strokes) st.strokes = [];
  if (!st.dsynth) st.dsynth = "bell";
  if (HTAB) st.tab = HTAB;
  if (KID && st.tab === "code") st.tab = "draw";
  if (!KID && st.tab === "rhythm") st.tab = "grid";
  window.addEventListener("hashchange", function () { location.reload(); });
  function fresh(mood) {
    var m = MM.MOODS[mood], sp = MM.starter(mood);
    return { tab: "grid", mood: mood, bpm: m.bpm, len: 30, fadeIn: true, fadeOut: true, vol: 0.8, synth: m.synth, chords: true, bassOn: true, order: "AB", pat: "A", patterns: sp, code: EX.ex2, strokes: [], dsynth: "bell" };
  }
  function freshKid() {
    return { tab: "draw", mood: "calm", bpm: 100, len: 30, fadeIn: false, fadeOut: true, vol: 0.8, synth: "piano", chords: false, bassOn: false, order: "A", pat: "A", patterns: { A: MM.emptyPattern(), B: MM.emptyPattern() }, code: EX.ex2, strokes: [], dsynth: "bell" };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.patterns && s.patterns.A) return s; } catch (e) { } return null; }
  var saveTimer = null;
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }, 300); }
  try { var L0 = localStorage.getItem("dm-music-lang"); if (LANGS.indexOf(L0) >= 0) lang = L0; else { var nl = (navigator.language || "en").slice(0, 2); if (LANGS.indexOf(nl) >= 0) lang = nl; } } catch (e) { }

  function t(k) { var v = T[k]; return v ? (v[LANGS.indexOf(lang)] || v[0]) : k; }
  function tt(a) { return a[LANGS.indexOf(lang)] || a[0]; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html !== undefined) e.innerHTML = html; return e; }

  /* ---------- Style ---------- */
  var css = ".dm-music{--ink:#1b2a4a;--acc:#2a6fdb;--soft:#eef3fb;--ok:#1f7a3a;--bad:#b3261e;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);max-width:1000px;margin:0 auto;line-height:1.45}" +
    ".dm-music h1{font-size:1.9em;margin:.2em 0}.dm-music .langs{float:right}.dm-music .langs button{margin-left:4px}" +
    ".dm-music button{font:inherit;border:2px solid var(--ink);background:#fff;color:var(--ink);border-radius:8px;padding:.35em .8em;cursor:pointer}.dm-music button:focus-visible,.dm-music select:focus-visible,.dm-music input:focus-visible,.dm-music textarea:focus-visible{outline:3px solid #ffb000;outline-offset:2px}" +
    ".dm-music button.pri{background:var(--acc);border-color:var(--acc);color:#fff}.dm-music button[aria-pressed=true].tab{background:var(--ink);color:#fff}" +
    ".dm-music .priv{background:#e9f7ee;border-left:5px solid var(--ok);padding:.5em .8em;border-radius:6px;margin:.6em 0}" +
    ".dm-music .bar{display:flex;flex-wrap:wrap;gap:.6em 1.2em;align-items:end;background:var(--soft);padding:.8em;border-radius:10px;margin:.8em 0}.dm-music label{display:flex;flex-direction:column;font-size:.92em;gap:.2em}.dm-music label.chk{flex-direction:row;align-items:center;gap:.4em}" +
    ".dm-music select,.dm-music input[type=number]{font:inherit;padding:.25em;border:2px solid #9aa8c0;border-radius:6px}" +
    ".dm-music .tabs{display:flex;gap:.5em;margin-top:.8em}.dm-music .grid{overflow-x:auto;padding-bottom:.4em}" +
    ".dm-music table.g{border-collapse:separate;border-spacing:3px}.dm-music table.g th{font-weight:600;text-align:right;padding-right:.4em;font-size:.88em;white-space:nowrap}.dm-music table.g td.sec{padding-top:.6em;font-weight:700;color:#4a5878}" +
    ".dm-music .c{width:30px;height:30px;padding:0;border-radius:6px;border:2px solid #c5cfdf;background:#fff}.dm-music .c.q{border-left-color:#6d7ea0}.dm-music .c[aria-pressed=true]{background:var(--acc);border-color:var(--acc)}.dm-music .c.dr[aria-pressed=true]{background:#e2711d;border-color:#e2711d}.dm-music .c.bs[aria-pressed=true]{background:#6b3fa0;border-color:#6b3fa0}.dm-music .c.now{box-shadow:0 0 0 3px #ffb000}" +
    ".dm-music textarea{width:100%;box-sizing:border-box;min-height:340px;font:15px/1.5 Consolas,Menlo,monospace;border:2px solid #9aa8c0;border-radius:8px;padding:.6em;tab-size:2;white-space:pre}" +
    ".dm-music .msg{margin:.5em 0;padding:.5em .8em;border-radius:6px}.dm-music .msg.ok{background:#e9f7ee;color:var(--ok)}.dm-music .msg.bad{background:#fdecea;color:var(--bad);font-weight:600}" +
    ".dm-music .play{display:flex;flex-wrap:wrap;gap:.6em;align-items:center;margin:1em 0;position:sticky;bottom:0;background:#fff;padding:.6em 0;border-top:2px solid var(--soft)}.dm-music .play .time{font-variant-numeric:tabular-nums;min-width:6em}" +
    ".dm-music details{background:var(--soft);border-radius:8px;padding:.5em .8em;margin:.6em 0}.dm-music details code{background:#fff;padding:0 .3em;border-radius:4px}.dm-music .help li{margin:.25em 0}" +
    ".dm-music .cvw{margin:.6em 0;border:3px solid #c5cfdf;border-radius:12px;overflow:hidden;background:#fff}.dm-music canvas{display:block;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    ".dm-music .help1{font-size:1.05em;background:#fff8e1;border-left:5px solid #ffb000;padding:.5em .8em;border-radius:6px}.dm-music .spd{display:flex;align-items:center;gap:.4em}.dm-music .spd input{width:10em}" +
    ".dm-music table.g{width:auto;margin:0;border:0;background:none}.dm-music table.g td,.dm-music table.g th{padding:0;border:0;background:none;vertical-align:middle}.dm-music table.g th{padding-right:.4em}.dm-music table.g.big .c{width:clamp(26px,calc((100vw - 240px) / 16),40px);height:clamp(26px,calc((100vw - 240px) / 16),40px)}.dm-music.kid button,.dm-music.kid select{min-height:44px}.dm-music.kid .langs button{min-width:44px}.dm-music table.g.big th{font-size:1em}.dm-music .c{touch-action:manipulation}" +
    ".dm-music .c.n0[aria-pressed=true]{background:#e53935;border-color:#e53935}.dm-music .c.n1[aria-pressed=true]{background:#fb8c00;border-color:#fb8c00}.dm-music .c.n2[aria-pressed=true]{background:#fdd835;border-color:#c9a800}.dm-music .c.n3[aria-pressed=true]{background:#43a047;border-color:#43a047}.dm-music .c.n4[aria-pressed=true]{background:#00acc1;border-color:#00acc1}.dm-music .c.n5[aria-pressed=true]{background:#1e88e5;border-color:#1e88e5}.dm-music .c.n6[aria-pressed=true]{background:#5e35b1;border-color:#5e35b1}.dm-music .c.n7[aria-pressed=true]{background:#d81b60;border-color:#d81b60}" +
    ".dm-music .note{font-size:.92em;color:#4a5878}";
  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  /* ---------- Audio ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, actx = null, playing = null;
  function currentEvents() {
    if (st.tab === "grid" || st.tab === "rhythm") return { events: MM.gridEvents(gridSong(), st.len), bpm: st.bpm };
    if (st.tab === "draw") return { events: drawEvents(st.len), bpm: st.bpm };
    var r = MM.run(st.code, { length: st.len, bpm: 60, seed: 0 });
    return { events: r.events, bpm: firstBpm(st.code) };
  }
  function firstBpm(code) { var m = /use_bpm\s+([0-9.]+)/.exec(code); return m ? parseFloat(m[1]) : 60; }
  function gridSong() { return KID ? { mood: st.mood, bpm: st.bpm, synth: st.synth, chords: false, bassOn: false, order: "A", patterns: st.patterns } : { mood: st.mood, bpm: st.bpm, synth: st.synth, chords: st.chords, bassOn: st.bassOn, order: st.order, patterns: st.patterns }; }
  function audioOn() {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { }
    if (!actx) actx = new AC();
    if (actx.state === "suspended") actx.resume();
  }
  function play() {
    stop();
    if (!AC) { msg(t("noAudio"), true); return; }
    var r;
    try { r = currentEvents(); } catch (e) { showErr(e); return; }
    if (st.tab === "code") { if (!r.events.length) msg(t("silent"), true); else msg(t("ok"), false); }
    audioOn();
    var mx = new MM.Mixer(actx, st.len, { inOn: st.fadeIn, inS: 2, outOn: st.fadeOut, outS: 3 }, st.vol);
    var t0 = actx.currentTime + 0.12, i = 0, ev = r.events;
    mx.fade(t0);
    var p = { mx: mx, t0: t0, timer: null, raf: null };
    function pump() {
      var horizon = actx.currentTime - t0 + 0.5;
      while (i < ev.length && ev[i].t < horizon) { MM.scheduleEvent(mx, ev[i], t0, r.bpm); i++; }
      if (actx.currentTime - t0 > st.len + 0.5) { stop(); return; }
    }
    pump(); p.timer = setInterval(pump, 100);
    function frame() { var el2 = Math.max(0, actx.currentTime - t0); timeEl.textContent = fmtT(el2) + " / " + fmtT(st.len); highlight(el2); p.raf = requestAnimationFrame(frame); }
    p.raf = requestAnimationFrame(frame);
    playing = p; playBtn.disabled = true; stopBtn.disabled = false;
  }
  function stop() {
    if (!playing) return;
    clearInterval(playing.timer); cancelAnimationFrame(playing.raf);
    try { playing.mx.out.gain.cancelScheduledValues(0); playing.mx.out.gain.setTargetAtTime(0, actx.currentTime, 0.03); } catch (e) { }
    var mx = playing.mx; setTimeout(function () { try { mx.out.disconnect(); } catch (e) { } }, 300);
    playing = null; playBtn.disabled = false; stopBtn.disabled = true; highlight(-1); timeEl.textContent = fmtT(0) + " / " + fmtT(st.len);
  }
  function fmtT(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  var LAME_URL = "https://ndovu.org.uk/cs/wp-content/uploads/2026/12/dm-lamejs-1.2.1.txt", lameP = null;
  function loadLame() {
    if (!lameP) lameP = fetch(LAME_URL, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("lame"); return r.text(); }).then(function (src) { return new Function(src + "\n;return lamejs;")(); });
    lameP.catch(function () { lameP = null; });
    return lameP;
  }
  function encodeMp3(buf, L) {
    return new Promise(function (resolve, reject) {
      var ch = Math.min(2, buf.numberOfChannels), enc = new L.Mp3Encoder(ch, buf.sampleRate, 160), n = buf.length, i = 0, out = [], BL = 1152 * 40;
      var d0 = buf.getChannelData(0), d1 = ch > 1 ? buf.getChannelData(1) : null;
      function conv(d, a, b) { var r = new Int16Array(b - a); for (var k = a; k < b; k++) { var v = Math.max(-1, Math.min(1, d[k])); r[k - a] = v < 0 ? v * 32768 : v * 32767; } return r; }
      (function step() {
        try {
          var stop2 = Math.min(n, i + BL * 10);
          for (; i < stop2; i += BL) { var b = Math.min(n, i + BL), m = d1 ? enc.encodeBuffer(conv(d0, i, b), conv(d1, i, b)) : enc.encodeBuffer(conv(d0, i, b)); if (m.length) out.push(new Uint8Array(m)); }
          if (i < n) { dlMsg(Math.round(100 * i / n)); setTimeout(step, 0); return; }
          var f = enc.flush(); if (f.length) out.push(new Uint8Array(f));
          resolve(new Blob(out, { type: "audio/mpeg" }));
        } catch (e) { reject(e); }
      })();
    });
  }
  function dlMsg(pc) { msg(t("rendering") + " " + pc + "%", false); }
  function saveBlob(blob, ext) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = (KID ? "my-music-" + st.tab : "soundtrack-" + (st.tab === "grid" ? st.mood : st.tab)) + "-" + st.len + "s." + ext; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 20000);
  }
  function download(fmt) {
    var r;
    try { r = currentEvents(); } catch (e) { showErr(e); return; }
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) { msg(t("noAudio"), true); return; }
    stop(); dlBtn.disabled = true; dlWav.disabled = true; msg(t("rendering"), false);
    var lp = fmt === "mp3" ? loadLame() : null;
    var sr = 44100, oc = new OAC(2, Math.ceil(sr * st.len), sr);
    var mx = new MM.Mixer(oc, st.len, { inOn: st.fadeIn, inS: 2, outOn: st.fadeOut, outS: 3 }, st.vol);
    mx.fade(0);
    r.events.forEach(function (e) { MM.scheduleEvent(mx, e, 0, r.bpm); });
    function done() { dlBtn.disabled = dlWav.disabled = false; msg(t("ready"), false); }
    function fail() { dlBtn.disabled = dlWav.disabled = false; msg(t(fmt === "mp3" ? "mp3Fail" : "noAudio"), true); }
    oc.startRendering().then(function (buf) {
      if (fmt !== "mp3") { saveBlob(new Blob([MM.encodeWav(buf)], { type: "audio/wav" }), "wav"); done(); return; }
      return lp.then(function (L) { return encodeMp3(buf, L); }).then(function (b) { saveBlob(b, "mp3"); done(); });
    }).catch(fail);
  }

  /* ---------- Messages ---------- */
  var msgEl;
  function msg(text, bad) { msgEl.className = "msg " + (bad ? "bad" : "ok"); msgEl.textContent = text; msgEl.hidden = false; }
  function showErr(e) {
    if (e && e.mm) {
      var m = ERR[e.mm.code] ? tt(ERR[e.mm.code]) : e.mm.code;
      m = m.replace(/\{(\w+)\}/g, function (_, k) { return e.mm.data[k] !== undefined ? e.mm.data[k] : ""; });
      if (e.mm.line) m = t("lineW") + " " + e.mm.line + ": " + m;
      msg(m, true);
      if (e.mm.line && codeEl && st.tab === "code") selectLine(e.mm.line);
    } else msg(String(e && e.message || e), true);
  }
  function selectLine(n) { var lines = codeEl.value.split("\n"), s = 0; for (var i = 0; i < n - 1 && i < lines.length; i++) s += lines[i].length + 1; codeEl.focus(); codeEl.setSelectionRange(s, s + (lines[n - 1] || "").length); }

  /* ---------- Render ---------- */
  var playBtn, stopBtn, dlBtn, dlWav, timeEl, codeEl, cells = [];
  function render() {
    stop();
    root.innerHTML = ""; root.setAttribute("lang", lang); cells = []; cv = null; lastStep = -1;
    root.classList.toggle("kid", KID);
    var langs = el("div", { class: "langs" });
    LANGS.forEach(function (l) { var b = el("button", { type: "button", "aria-pressed": String(l === lang) }, l.toUpperCase()); b.onclick = function () { lang = l; try { localStorage.setItem("dm-music-lang", l); } catch (e) { } render(); }; langs.appendChild(b); });
    root.appendChild(langs);
    root.appendChild(el("h1", null, "🎵 " + esc(t("title"))));
    root.appendChild(el("p", null, esc(t(KID ? "kidIntro" : "intro"))));
    root.appendChild(el("p", { class: "priv" }, "🔒 " + esc(t("privacy"))));
    if (!KID) {
      var kl = el("p", { class: "note" }, esc(t("kidLink")) + " ");
      [["draw", "drawTab"], ["rhythm", "rhythmTab"], ["song", "songTab"]].forEach(function (x, i) { kl.appendChild(el("a", { href: location.pathname + "#" + x[0] }, esc(t(x[1])))); if (i < 2) kl.appendChild(document.createTextNode(" · ")); });
      root.appendChild(kl);
    }

    var bar = el("div", { class: "bar" });
    var len = el("label", null, esc(t("length"))); var li = el("input", { type: "number", min: "5", max: "300", step: "1", value: String(st.len) }); li.onchange = function () { st.len = Math.max(5, Math.min(300, Math.round(+li.value || 30))); li.value = st.len; save(); timeEl.textContent = fmtT(0) + " / " + fmtT(st.len); }; len.appendChild(li); bar.appendChild(len);
    var fi = el("label", { class: "chk" }); var fic = el("input", { type: "checkbox" }); fic.checked = st.fadeIn; fic.onchange = function () { st.fadeIn = fic.checked; save(); }; fi.appendChild(fic); fi.appendChild(document.createTextNode(t("fadeIn"))); bar.appendChild(fi);
    var fo = el("label", { class: "chk" }); var foc = el("input", { type: "checkbox" }); foc.checked = st.fadeOut; foc.onchange = function () { st.fadeOut = foc.checked; save(); }; fo.appendChild(foc); fo.appendChild(document.createTextNode(t("fadeOut"))); bar.appendChild(fo);
    var vo = el("label", null, esc(t("volume"))); var vi = el("input", { type: "range", min: "0.1", max: "1", step: "0.05", value: String(st.vol) }); vi.oninput = function () { st.vol = +vi.value; save(); }; vo.appendChild(vi); bar.appendChild(vo);
    if (!KID) root.appendChild(bar);

    var tabs = el("div", { class: "tabs", role: "tablist" });
    (KID ? [["draw", "drawTab"], ["rhythm", "rhythmTab"], ["grid", "songTab"]] : [["grid", "gridTab"], ["draw", "drawTab"], ["code", "codeTab"]]).forEach(function (x) { var b = el("button", { type: "button", class: "tab", role: "tab", "aria-pressed": String(st.tab === x[0]), "aria-selected": String(st.tab === x[0]) }, esc(t(x[1]))); b.onclick = function () { st.tab = x[0]; save(); if (KID) try { history.replaceState(null, "", "#" + (x[0] === "grid" ? "song" : x[0])); } catch (e) { } render(); }; tabs.appendChild(b); });
    root.appendChild(tabs);

    msgEl = el("div", { class: "msg", role: "status", "aria-live": "polite" }); msgEl.hidden = true;
    if (st.tab === "grid") renderGrid(); else if (st.tab === "rhythm") renderRhythm(); else if (st.tab === "draw") renderDraw(); else renderCode();
    root.appendChild(msgEl);

    var pl = el("div", { class: "play" });
    playBtn = el("button", { type: "button", class: "pri" }, esc(t("play"))); playBtn.onclick = play;
    stopBtn = el("button", { type: "button" }, esc(t("stop"))); stopBtn.onclick = stop; stopBtn.disabled = true;
    timeEl = el("span", { class: "time" }, fmtT(0) + " / " + fmtT(st.len));
    dlBtn = el("button", { type: "button", class: "pri" }, esc(t("download"))); dlBtn.onclick = function () { download("mp3"); };
    dlWav = el("button", { type: "button" }, esc(t("dlWav"))); dlWav.onclick = function () { download("wav"); };
    var nw = el("button", { type: "button" }, esc(t("newSong"))); nw.onclick = function () { if (confirm(t("newQ"))) { var keep = st.tab; st = fresh(st.mood); st.patterns = { A: MM.emptyPattern(), B: MM.emptyPattern() }; st.code = "use_bpm 100\n\nlive_loop :music do\n  sample :kick\n  sleep 1\nend\n"; st.tab = keep; save(); render(); } };
    (KID ? [playBtn, stopBtn, timeEl, dlBtn] : [playBtn, stopBtn, timeEl, dlBtn, dlWav, nw]).forEach(function (x) { pl.appendChild(x); });
    root.appendChild(pl);
    root.appendChild(el("p", { class: "note" }, "🎬 " + esc(t("credit"))));
    if (KID) { var fl = el("p", { class: "note" }); fl.appendChild(el("a", { href: location.pathname }, esc(t("fullLink")))); root.appendChild(fl); }
  }

  function speedCtl(bar) {
    var sl = el("label", null, esc(t("speed"))), row = el("span", { class: "spd" });
    var r = el("input", { type: "range", min: "60", max: "160", step: "5", value: String(st.bpm), "aria-label": t("speed") });
    r.oninput = function () { st.bpm = +r.value; save(); };
    row.appendChild(el("span", null, "🐢 " + esc(t("slow")))); row.appendChild(r); row.appendChild(el("span", null, esc(t("fast")) + " 🐇"));
    sl.appendChild(row); bar.appendChild(sl);
  }
  function soundCtl(bar, key, opts) {
    var sl = el("label", null, esc(t("sound"))), ss = el("select");
    opts.forEach(function (s) { var o = el("option", { value: s }, esc(t("s_" + s))); if (s === st[key]) o.selected = true; ss.appendChild(o); });
    ss.onchange = function () { st[key] = ss.value; save(); }; sl.appendChild(ss); bar.appendChild(sl);
  }
  var KID_SOUNDS = ["piano", "bell", "pluck", "sine", "square"];
  var DRUM_EMOJI = { kick: "🥁", snare: "🪘", hat: "✨", clap: "👏" };
  function renderRhythm() {
    st.pat = "A";
    root.appendChild(el("p", { class: "help1" }, esc(t("rhythmHelp"))));
    var bar = el("div", { class: "bar" });
    speedCtl(bar);
    var cb = el("button", { type: "button" }, esc(t("clear"))); cb.onclick = function () { if (!confirm(t("clearQ"))) return; st.patterns.A.drums = MM.emptyPattern().drums; save(); render(); }; bar.appendChild(cb);
    root.appendChild(bar);
    var wrap = el("div", { class: "grid" }), tb = el("table", { class: "g big" }), P = st.patterns.A;
    MM.DRUMS.forEach(function (d, i) { gridRow(tb, DRUM_EMOJI[d] + " " + t(d), P.drums[i], "dr", i, "drums"); });
    wrap.appendChild(tb); root.appendChild(wrap);
  }
  function gridRow(tb, label, arr, cls, rowIdx, group) {
    var tr = el("tr"); tr.appendChild(el("th", { scope: "row" }, esc(label)));
    for (var s = 0; s < 16; s++) (function (s) {
      var td = el("td"), b = el("button", { type: "button", class: "c " + cls + (s % 4 === 0 ? " q" : ""), "aria-pressed": String(!!arr[s]), "aria-label": label + ", " + t("stepWord") + " " + (s + 1) });
      b.onclick = function () { arr[s] = arr[s] ? 0 : 1; b.setAttribute("aria-pressed", String(!!arr[s])); save(); if (arr[s]) preview(group, rowIdx); };
      td.appendChild(b); tr.appendChild(td); cells.push({ s: s, b: b });
    })(s);
    tb.appendChild(tr);
  }
  function renderGrid() {
    if (KID) {
      st.pat = "A";
      root.appendChild(el("p", { class: "help1" }, esc(t("songHelp"))));
      var kb = el("div", { class: "bar" });
      speedCtl(kb); soundCtl(kb, "synth", KID_SOUNDS);
      var kc = el("button", { type: "button" }, esc(t("clear"))); kc.onclick = function () { if (!confirm(t("clearQ"))) return; st.patterns.A = MM.emptyPattern(); save(); render(); }; kb.appendChild(kc);
      root.appendChild(kb);
      var kw = el("div", { class: "grid" }), kt = el("table", { class: "g big" }), KP = st.patterns.A, kmn = MM.melodyNotes(st.mood);
      for (var kr = 0; kr < 8; kr++) gridRow(kt, MM.noteName(kmn[7 - kr]).replace(/-?\d+$/, "") + (kr < 3 ? "'" : ""), KP.melody[kr], "ml n" + kr, kr, "melody");
      MM.DRUMS.forEach(function (d, i) { gridRow(kt, DRUM_EMOJI[d] + " " + t(d), KP.drums[i], "dr", i, "drums"); });
      kw.appendChild(kt); root.appendChild(kw);
      return;
    }
    var bar = el("div", { class: "bar" });
    var ml = el("label", null, esc(t("mood"))); var ms = el("select");
    ["calm", "happy", "tense", "adventure"].forEach(function (m) { var o = el("option", { value: m }, esc(t(m))); if (m === st.mood) o.selected = true; ms.appendChild(o); });
    ms.onchange = function () { st.mood = ms.value; save(); render(); }; ml.appendChild(ms); bar.appendChild(ml);
    var sb = el("button", { type: "button" }, esc(t("starter"))); sb.onclick = function () { var m = MM.MOODS[st.mood]; st.patterns = MM.starter(st.mood); st.bpm = m.bpm; st.synth = m.synth; save(); render(); }; bar.appendChild(sb);
    var cb = el("button", { type: "button" }, esc(t("clear"))); cb.onclick = function () { st.patterns[st.pat] = MM.emptyPattern(); save(); render(); }; bar.appendChild(cb);
    var tl = el("label", null, esc(t("tempo"))); var ti = el("input", { type: "number", min: "50", max: "180", value: String(st.bpm) }); ti.onchange = function () { st.bpm = Math.max(50, Math.min(180, Math.round(+ti.value || 100))); ti.value = st.bpm; save(); }; tl.appendChild(ti); bar.appendChild(tl);
    var sl = el("label", null, esc(t("sound"))); var ss = el("select");
    SYNTH_OPTS.forEach(function (s) { var o = el("option", { value: s }, esc(t("s_" + s))); if (s === st.synth) o.selected = true; ss.appendChild(o); });
    ss.onchange = function () { st.synth = ss.value; save(); }; sl.appendChild(ss); bar.appendChild(sl);
    var ch = el("label", { class: "chk" }); var chc = el("input", { type: "checkbox" }); chc.checked = st.chords; chc.onchange = function () { st.chords = chc.checked; save(); }; ch.appendChild(chc); ch.appendChild(document.createTextNode(t("chordsOn"))); bar.appendChild(ch);
    var bo = el("label", { class: "chk" }); var boc = el("input", { type: "checkbox" }); boc.checked = st.bassOn; boc.onchange = function () { st.bassOn = boc.checked; save(); render(); }; bo.appendChild(boc); bo.appendChild(document.createTextNode(t("bassOn"))); bar.appendChild(bo);
    var ol = el("label", null, esc(t("order"))); var os = el("select");
    [["A", "oA"], ["AB", "oAB"], ["AAB", "oAAB"], ["AABB", "oAABB"]].forEach(function (x) { var o = el("option", { value: x[0] }, esc(t(x[1]))); if (x[0] === st.order) o.selected = true; os.appendChild(o); });
    os.onchange = function () { st.order = os.value; save(); }; ol.appendChild(os); bar.appendChild(ol);
    root.appendChild(bar);

    var pt = el("div", { class: "tabs" });
    ["A", "B"].forEach(function (p) { var b = el("button", { type: "button", class: "tab", "aria-pressed": String(st.pat === p) }, esc(t("pat" + p))); b.onclick = function () { st.pat = p; save(); render(); }; pt.appendChild(b); });
    root.appendChild(pt);

    var wrap = el("div", { class: "grid" }), tb = el("table", { class: "g" }), P = st.patterns[st.pat];
    var mn = MM.melodyNotes(st.mood), bn = MM.bassNotes(st.mood);
    function sec(label) { var tr = el("tr"); tr.appendChild(el("td", { class: "sec", colspan: "17" }, esc(label))); tb.appendChild(tr); }
    function row(label, arr, cls, rowIdx, group) {
      var tr = el("tr"); tr.appendChild(el("th", { scope: "row" }, esc(label)));
      for (var s = 0; s < 16; s++) (function (s) {
        var td = el("td"), b = el("button", { type: "button", class: "c " + cls + (s % 4 === 0 ? " q" : ""), "aria-pressed": String(!!arr[s]), "aria-label": label + ", " + t("stepWord") + " " + (s + 1) });
        b.onclick = function () { arr[s] = arr[s] ? 0 : 1; b.setAttribute("aria-pressed", String(!!arr[s])); save(); if (arr[s]) preview(group, rowIdx); };
        td.appendChild(b); tr.appendChild(td); cells.push({ s: s, b: b });
      })(s);
      tb.appendChild(tr);
    }
    sec(t("melody")); for (var r = 0; r < 8; r++) row(MM.noteName(mn[7 - r]).replace(/-?\d+$/, "") + (r < 3 ? "'" : ""), P.melody[r], "ml n" + r, r, "melody");
    if (st.bassOn) { sec(t("bass")); for (var q = 0; q < 4; q++) row(MM.noteName(bn[3 - q]).replace(/-?\d+$/, ""), P.bass[q], "bs", q, "bass"); }
    sec(t("drums")); MM.DRUMS.forEach(function (d, i) { row(t(d), P.drums[i], "dr", i, "drums"); });
    wrap.appendChild(tb); root.appendChild(wrap);
    var tc = el("button", { type: "button" }, "⌨️ " + esc(t("toCode"))); tc.onclick = function () { if (confirm(t("toCodeQ"))) { st.code = MM.gridToCode(gridSong()); st.tab = "code"; save(); render(); } };
    root.appendChild(el("p")).appendChild(tc);
  }
  function preview(group, idx) {
    if (!AC || playing) return;
    audioOn();
    var mx = new MM.Mixer(actx, 2, { inOn: false, outOn: false }, st.vol), ev;
    if (group === "drums") ev = { t: 0, k: "drum", name: MM.DRUMS[idx], amp: 1, rate: 1, pan: 0, fx: [] };
    else if (group === "bass") ev = { t: 0, k: "note", notes: [MM.bassNotes(st.mood)[3 - idx]], synth: "bass", amp: 0.7, a: 0.005, s: 0.05, r: 0.3, pan: 0, fx: [] };
    else ev = { t: 0, k: "note", notes: [MM.melodyNotes(st.mood)[7 - idx]], synth: st.synth, amp: 0.55, a: 0.005, s: 0, r: 0.5, pan: 0, fx: [] };
    MM.scheduleEvent(mx, ev, actx.currentTime + 0.02, st.bpm);
    setTimeout(function () { try { mx.out.disconnect(); } catch (e) { } }, 2500);
  }
  var lastStep = -1;
  function highlight(sec) {
    if (st.tab === "draw") { drawCanvas(sec); return; }
    if (st.tab !== "grid" && st.tab !== "rhythm") return;
    var step = sec < 0 ? -1 : Math.floor(sec / (60 / st.bpm / 4)), bar = Math.floor(step / 16), order = MM.ORDERS[st.order] || ["A"];
    var s = step < 0 || order[bar % order.length] !== st.pat ? -1 : step % 16;
    if (s === lastStep) return; lastStep = s;
    cells.forEach(function (c) { c.b.classList.toggle("now", c.s === s); });
  }

  /* ---------- Draw music (like drawing a picture that plays) ---------- */
  var cv = null, cx = null, drawing = null, DCOLS = 32;
  var DSCALE = (function () { var a = [], b = [0, 2, 4, 7, 9]; for (var o = 0; o < 3; o++) b.forEach(function (x) { a.push(48 + 12 * o + x); }); a.push(84); return a; })();
  function pitchAt(y) { var i = Math.round((1 - Math.max(0, Math.min(1, y))) * (DSCALE.length - 1)); return DSCALE[i]; }
  function hueAt(y) { return Math.round(Math.max(0, Math.min(1, y)) * 280); }
  function loopLen() { return DCOLS * 60 / st.bpm / 4; }
  function bbox(pts) { var x0 = 1, y0 = 1, x1 = 0, y1 = 0; pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }
  function classify(pts, ar) {
    /* ar = height / width of the canvas: y distances are scaled by ar so shapes are judged as they look */
    if (pts.length < 8) return null;
    var b = bbox(pts), size = Math.max(b.w, b.h * ar), a = pts[0], z = pts[pts.length - 1];
    function dist(p, q) { return Math.hypot(p[0] - q[0], (p[1] - q[1]) * ar); }
    var gap = dist(a, z), len = 0;
    for (var i = 1; i < pts.length; i++) len += dist(pts[i], pts[i - 1]);
    if (size < 0.035 || gap > 0.3 * size || len < 2.2 * size || b.w < 0.015 || b.h * ar < 0.015) return null;
    /* resample the closed outline to 48 points, then count sharp turns */
    var loop = pts.concat([pts[0]]), rs = [loop[0]], step = (len + gap) / 48, acc = 0, prev = loop[0];
    for (var j = 1; j < loop.length; j++) {
      var p = loop[j], d = dist(p, prev);
      while (acc + d >= step && d > 0) { var f = (step - acc) / d, q = [prev[0] + f * (p[0] - prev[0]), prev[1] + f * (p[1] - prev[1])]; rs.push(q); d = dist(p, q); prev = q; acc = 0; }
      acc += d; prev = p;
    }
    if (rs.length > 4 && dist(rs[rs.length - 1], rs[0]) < step * 0.5) rs.pop();
    var n = rs.length, turn = [];
    for (var k = 0; k < n; k++) {
      var p0 = rs[(k - 2 + n) % n], p1 = rs[k], p2 = rs[(k + 2) % n];
      var a1 = Math.atan2((p1[1] - p0[1]) * ar, p1[0] - p0[0]), a2 = Math.atan2((p2[1] - p1[1]) * ar, p2[0] - p1[0]), da = Math.abs(a2 - a1);
      if (da > Math.PI) da = 2 * Math.PI - da;
      turn.push(da > 0.9);
    }
    var corners = 0;
    for (var m = 0; m < n; m++) if (turn[m] && !turn[(m - 1 + n) % n]) corners++;
    if (corners === 0 && turn[0]) corners = 1;
    return corners <= 1 ? "round" : corners <= 3 ? "pointy" : "square";
  }
  function drawEvents(length) {
    var L = loopLen(), step = L / DCOLS, base = [];
    st.strokes.forEach(function (sk) {
      if (sk.shape) {
        var b = bbox(sk.pts), name = sk.shape === "round" ? "tom" : sk.shape === "pointy" ? "cowbell" : "snare";
        base.push({ t: Math.min(DCOLS - 1, Math.floor(b.cx * DCOLS)) * step, k: "drum", name: name, amp: 0.9, rate: sk.shape === "round" ? Math.max(0.6, Math.min(1.6, 1.5 - 2 * Math.max(b.w, b.h))) : 1, pan: (b.cx - 0.5) * 0.6, fx: [] });
        return;
      }
      var cols = {};
      sk.pts.forEach(function (p) { var c = Math.min(DCOLS - 1, Math.max(0, Math.floor(p[0] * DCOLS))); (cols[c] = cols[c] || []).push(p[1]); });
      var keys = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; }), cur = null;
      function flush() { if (cur) base.push({ t: cur.c * step, k: "note", notes: [cur.p], synth: st.dsynth, amp: 0.5, a: 0.01, s: Math.max(0, (cur.n - 0.6) * step), r: step * 1.6, pan: ((cur.c + cur.n / 2) / DCOLS - 0.5) * 0.6, fx: [{ k: "reverb", mix: 0.3 }] }); cur = null; }
      keys.forEach(function (c) {
        var ys = cols[c], y = ys.reduce(function (a, b) { return a + b; }, 0) / ys.length, p = pitchAt(y);
        if (cur && cur.p === p && cur.c + cur.n === c) cur.n++; else { flush(); cur = { c: c, p: p, n: 1 }; }
      });
      flush();
    });
    var ev = [];
    for (var lt = 0; lt < length; lt += L) base.forEach(function (e) { if (lt + e.t < length) { var c = {}; for (var k in e) c[k] = e[k]; c.t = lt + e.t; ev.push(c); } });
    ev.sort(function (a, b) { return a.t - b.t; });
    return ev;
  }
  function drawCanvas(sec) {
    if (!cv) return;
    var W = cv.width, H = cv.height, dpr = cv._dpr || 1, ph = sec >= 0 ? (sec % loopLen()) / loopLen() : -1;
    cx.clearRect(0, 0, W, H); cx.fillStyle = "#fff"; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "#eef1f6"; cx.lineWidth = 1 * dpr;
    for (var g = 1; g < 8; g++) { cx.beginPath(); cx.moveTo(0, g * H / 8); cx.lineTo(W, g * H / 8); cx.stroke(); }
    for (var v = 1; v < 8; v++) { cx.beginPath(); cx.moveTo(v * W / 8, 0); cx.lineTo(v * W / 8, H); cx.stroke(); }
    cx.fillStyle = "#8a97ad"; cx.font = (13 * dpr) + "px system-ui,sans-serif"; cx.fillText("↑ " + t("high"), 6 * dpr, 16 * dpr); cx.fillText("↓ " + t("low"), 6 * dpr, H - 7 * dpr);
    var all = st.strokes.concat(drawing ? [drawing] : []);
    all.forEach(function (sk) {
      var pts = sk.pts; if (!pts.length) return;
      var b = bbox(pts), hue = hueAt(sk.shape ? b.cy : pts[0][1]);
      var on = ph >= 0 && (sk.shape ? Math.abs(ph - Math.floor(b.cx * DCOLS) / DCOLS) < 0.03 : ph >= b.x0 - 0.01 && ph <= b.x1 + 0.01);
      cx.lineJoin = cx.lineCap = "round";
      cx.beginPath(); cx.moveTo(pts[0][0] * W, pts[0][1] * H);
      for (var i = 1; i < pts.length; i++) cx.lineTo(pts[i][0] * W, pts[i][1] * H);
      if (pts.length === 1) cx.lineTo(pts[0][0] * W + 0.1, pts[0][1] * H);
      if (sk.shape) {
        cx.closePath(); cx.fillStyle = "hsla(" + hue + ",80%,60%," + (on ? 0.95 : 0.7) + ")"; cx.fill();
        cx.strokeStyle = "hsl(" + hue + ",70%,35%)"; cx.lineWidth = (on ? 6 : 4) * dpr; cx.stroke();
        var ex = Math.max(3, Math.min(b.w * W, b.h * H) * 0.09), ox = b.w * W * 0.16;
        cx.fillStyle = "#222"; [-1, 1].forEach(function (sgn) { cx.beginPath(); cx.arc(b.cx * W + sgn * ox, b.cy * H - ex, ex, 0, 7); cx.fill(); });
        cx.beginPath(); cx.lineWidth = 2.5 * dpr; cx.strokeStyle = "#222";
        if (on) { cx.arc(b.cx * W, b.cy * H + ex * 1.6, ex * 1.4, 0, 7); cx.stroke(); } else { cx.arc(b.cx * W, b.cy * H + ex * 0.8, ex * 1.6, 0.2, Math.PI - 0.2); cx.stroke(); }
      } else {
        cx.strokeStyle = "hsl(" + hue + ",75%," + (on ? 42 : 50) + "%)"; cx.lineWidth = (on ? 14 : 9) * dpr; cx.stroke();
      }
    });
    if (ph >= 0) { cx.fillStyle = "rgba(29,39,51,.25)"; cx.fillRect(ph * W - 2 * dpr, 0, 4 * dpr, H); }
  }
  function sizeCanvas() {
    if (!cv) return;
    var w = cv.parentNode.clientWidth || 600, h = Math.round(Math.min(w * 0.55, (window.innerHeight || 800) * 0.62)), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = w + "px"; cv.style.height = h + "px"; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv._dpr = dpr;
    drawCanvas(-1);
  }
  window.addEventListener("resize", function () { if (cv) sizeCanvas(); });
  function renderDraw() {
    root.appendChild(el("p", { class: "help1" }, esc(t("drawHelp"))));
    var bar = el("div", { class: "bar" });
    speedCtl(bar); soundCtl(bar, "dsynth", KID ? KID_SOUNDS : SYNTH_OPTS);
    var ub = el("button", { type: "button" }, esc(t("undo"))); ub.onclick = function () { st.strokes.pop(); save(); drawCanvas(-1); }; bar.appendChild(ub);
    var cb = el("button", { type: "button" }, esc(t("clear"))); cb.onclick = function () { if (st.strokes.length && !confirm(t("clearQ"))) return; st.strokes = []; save(); drawCanvas(-1); }; bar.appendChild(cb);
    root.appendChild(bar);
    var wrap = el("div", { class: "cvw" });
    cv = el("canvas", { role: "img", "aria-label": t("drawLabel") }); cx = cv.getContext("2d");
    wrap.appendChild(cv); root.appendChild(wrap);
    function pos(e) { var r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } drawing = { pts: [pos(e)], shape: null, id: e.pointerId }; if (!playing) drawCanvas(-1); });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing || e.pointerId !== drawing.id) return; e.preventDefault();
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      evs.forEach(function (ce) { var p = pos(ce), l = drawing.pts[drawing.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.004) drawing.pts.push(p); });
      if (!playing) drawCanvas(-1);
    });
    function end(e) {
      if (!drawing || e.pointerId !== drawing.id) return;
      var sk = drawing; drawing = null;
      var r = cv.getBoundingClientRect(); sk.shape = classify(sk.pts, r.height / r.width || 0.55);
      sk.pts = sk.pts.map(function (p) { return [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000]; });
      delete sk.id; st.strokes.push(sk); if (st.strokes.length > 200) st.strokes.shift(); save();
      if (!playing) { drawCanvas(-1); previewStroke(sk); }
    }
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    setTimeout(sizeCanvas, 0);
  }
  function previewStroke(sk) {
    if (!AC) return;
    audioOn();
    var mx = new MM.Mixer(actx, 3, { inOn: false, outOn: false }, st.vol), b = bbox(sk.pts), t0 = actx.currentTime + 0.02;
    if (sk.shape) MM.scheduleEvent(mx, { t: 0, k: "drum", name: sk.shape === "round" ? "tom" : sk.shape === "pointy" ? "cowbell" : "snare", amp: 0.9, rate: 1, pan: 0, fx: [] }, t0, st.bpm);
    else MM.scheduleEvent(mx, { t: 0, k: "note", notes: [pitchAt(sk.pts[0][1])], synth: st.dsynth, amp: 0.5, a: 0.01, s: 0.1, r: 0.5, pan: 0, fx: [] }, t0, st.bpm);
    setTimeout(function () { try { mx.out.disconnect(); } catch (e) { } }, 2500);
  }

  function renderCode() {
    var bar = el("div", { class: "bar" });
    var exl = el("label", null, esc(t("examples"))); var exs = el("select");
    ["ex1", "ex2", "ex3", "ex4", "ex5"].forEach(function (k) { exs.appendChild(el("option", { value: k }, esc(t(k)))); });
    exl.appendChild(exs); bar.appendChild(exl);
    var exb = el("button", { type: "button" }, esc(t("loadEx"))); exb.onclick = function () { if (confirm(t("exQ"))) { st.code = EX[exs.value]; codeEl.value = st.code; save(); } }; bar.appendChild(exb);
    root.appendChild(bar);
    codeEl = el("textarea", { spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": t("codeTab") });
    codeEl.value = st.code;
    codeEl.addEventListener("input", function () { st.code = codeEl.value; save(); });
    codeEl.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); var s = codeEl.selectionStart, en = codeEl.selectionEnd; codeEl.value = codeEl.value.slice(0, s) + "  " + codeEl.value.slice(en); codeEl.selectionStart = codeEl.selectionEnd = s + 2; st.code = codeEl.value; save(); }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); play(); }
      if (e.key === "Escape" && playing) { e.preventDefault(); stop(); }
    });
    root.appendChild(codeEl);
    root.appendChild(el("p", { class: "note" }, "Ctrl + Enter = " + esc(t("play")) + " · Esc = " + esc(t("stop")) + " · Tab = 2 spaces"));
    var d = el("details"); d.appendChild(el("summary", null, "📖 " + esc(t("help"))));
    var ul = el("ul", { class: "help" }); HELP.forEach(function (h) { ul.appendChild(el("li", null, "<code>" + esc(h[0]) + "</code> — " + esc(tt(h[1])))); }); d.appendChild(ul);
    root.appendChild(d);
  }

  render();
})();
