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
