/* Dyson-Mills Text to speech. Everything runs in this browser: the text is never sent anywhere.
   Engine and voices are downloaded once from ndovu.org.uk and kept in this browser. */
(function () {
  "use strict";
  var root = document.querySelector(".dm-tts");
  if (!root) return;
  var UP = "https://ndovu.org.uk/cs/wp-content/uploads/2026/12/";
  var ENGINE = UP + "dm-tts-engine-1.zip", LAME = UP + "dm-lamejs-1.2.1.txt", CACHE = "dm-tts-1";
  var FILES = {
    alba: { url: UP + "dm-voice-en_GB-alba-medium-1.zip", mb: 32, credit: "Alba (Piper voice, CC BY 4.0)" },
    nem: { url: UP + "dm-voice-en_GB-northern_english_male-medium-1.zip", mb: 32, credit: "Northern English Male (Piper voice, CC BY-SA 4.0)" },
    vctk: { url: UP + "dm-voice-en_GB-vctk-medium-1.zip", mb: 39, credit: "VCTK voices, University of Edinburgh (Piper voice, CC BY 4.0)" },
    kerstin: { url: UP + "dm-voice-de_DE-kerstin-medium-1.zip", mb: 32, credit: "Kerstin (Piper voice, CC0)" },
    thorsten: { url: UP + "dm-voice-de_DE-thorsten-medium-1.zip", mb: 32, credit: "Thorsten (Piper voice, CC0)" },
    siwis: { url: UP + "dm-voice-fr_FR-siwis-medium-1.zip", mb: 32, credit: "Siwis (Piper voice, CC BY 4.0)" },
    gilles: { url: UP + "dm-voice-fr_FR-gilles-medium-1.zip", mb: 32, credit: "Gilles (Piper voice, CC0)" },
    marylux: { url: UP + "dm-voice-lb_LU-marylux-medium-1.zip", mb: 32, credit: "Marylux (Piper voice, CC BY-NC-SA 4.0)" }
  };
  function W(en, fr, de, lb) { return [en, fr, de, lb]; }
  var F = W("woman", "femme", "Frau", "Fra"), M = W("man", "homme", "Mann", "Mann");
  function V(id, file, spk, name, who, where) { return { id: id, file: file, spk: spk, name: name, who: who, where: where }; }
  var VOICES = {
    en: [
      V("alba", "alba", null, "Alba", F, W("Scotland", "Écosse", "Schottland", "Schottland")),
      V("nem", "nem", null, "Joe", M, W("Northern England", "nord de l'Angleterre", "Nordengland", "Nordengland")),
      V("p225", "vctk", "p225", "Amy", F, W("Southern England", "sud de l'Angleterre", "Südengland", "Südengland")),
      V("p276", "vctk", "p276", "Beth", F, W("Oxford", "Oxford", "Oxford", "Oxford")),
      V("p267", "vctk", "p267", "Cara", F, W("Yorkshire", "Yorkshire", "Yorkshire", "Yorkshire")),
      V("p236", "vctk", "p236", "Dee", F, W("Manchester", "Manchester", "Manchester", "Manchester")),
      V("p269", "vctk", "p269", "Ella", F, W("Newcastle", "Newcastle", "Newcastle", "Newcastle")),
      V("p226", "vctk", "p226", "Finn", M, W("Surrey", "Surrey", "Surrey", "Surrey")),
      V("p243", "vctk", "p243", "Gus", M, W("London", "Londres", "London", "London")),
      V("p256", "vctk", "p256", "Hal", M, W("Birmingham", "Birmingham", "Birmingham", "Birmingham")),
      V("p270", "vctk", "p270", "Ian", M, W("Yorkshire", "Yorkshire", "Yorkshire", "Yorkshire")),
      V("p286", "vctk", "p286", "Jack", M, W("Newcastle", "Newcastle", "Newcastle", "Newcastle")),
      V("p227", "vctk", "p227", "Ken", M, W("Cumbria", "Cumbria", "Cumbria", "Cumbria"))
    ],
    de: [V("kerstin", "kerstin", null, "Kerstin", F, W("Germany", "Allemagne", "Deutschland", "Däitschland")), V("thorsten", "thorsten", null, "Thorsten", M, W("Germany", "Allemagne", "Deutschland", "Däitschland"))],
    fr: [V("siwis", "siwis", null, "Siwis", F, W("France", "France", "Frankreich", "Frankräich")), V("gilles", "gilles", null, "Gilles", M, W("France", "France", "Frankreich", "Frankräich"))],
    lb: [V("marylux", "marylux", null, "Marylux", F, W("Luxembourg", "Luxembourg", "Luxemburg", "Lëtzebuerg"))]
  };
  var LANGS = ["en", "fr", "de", "lb"], ui = "en";
  var T = {
    title: W("Text to speech", "Synthèse vocale", "Text zu Sprache", "Text zu Sprooch"),
    intro: W("Type or paste your poem, choose a voice, listen, then download an MP3 to edit in Audacity.", "Tape ou colle ton poème, choisis une voix, écoute, puis télécharge un MP3 à modifier dans Audacity.", "Tippe oder füge dein Gedicht ein, wähle eine Stimme, hör zu und lade dann eine MP3 herunter, um sie in Audacity zu bearbeiten.", "Tipp oder pech däi Gedicht an, wiel eng Stëmm, lauschter, an da lued en MP3 erof, fir en am Audacity ze beaarbechten."),
    privacy: W("Your text never leaves this computer. The voice is downloaded once from this website, then everything happens here.", "Ton texte ne quitte jamais cet ordinateur. La voix est téléchargée une fois depuis ce site, puis tout se passe ici.", "Dein Text verlässt nie diesen Computer. Die Stimme wird einmal von dieser Website geladen, danach passiert alles hier.", "Däin Text verléisst ni dëse Computer. D'Stëmm gëtt eemol vun dëser Websäit erofgelueden, duerno geschitt alles hei."),
    lang: W("Language of the poem", "Langue du poème", "Sprache des Gedichts", "Sprooch vum Gedicht"),
    voice: W("Voice", "Voix", "Stimme", "Stëmm"),
    speed: W("Speed", "Vitesse", "Tempo", "Tempo"),
    slow: W("slower", "plus lent", "langsamer", "méi lues"), fast: W("faster", "plus rapide", "schneller", "méi séier"),
    pause: W("Pause between lines (seconds)", "Pause entre les lignes (secondes)", "Pause zwischen den Zeilen (Sekunden)", "Paus tëscht den Zeilen (Sekonnen)"),
    text: W("Your text", "Ton texte", "Dein Text", "Däin Text"),
    ph: W("Paste your poem here. Each line gets a short pause.", "Colle ton poème ici. Chaque ligne a une petite pause.", "Füge dein Gedicht hier ein. Jede Zeile bekommt eine kurze Pause.", "Pech däi Gedicht hei an. All Zeil kritt eng kleng Paus."),
    listen: W("▶ Listen", "▶ Écouter", "▶ Anhören", "▶ Lauschteren"),
    stop: W("■ Stop", "■ Arrêter", "■ Stopp", "■ Stopp"),
    mp3: W("⬇ Download MP3", "⬇ Télécharger le MP3", "⬇ MP3 herunterladen", "⬇ MP3 eroflueden"),
    wav: W("⬇ WAV", "⬇ WAV", "⬇ WAV", "⬇ WAV"),
    sample: W("Try this voice", "Essayer cette voix", "Stimme ausprobieren", "Stëmm ausprobéieren"),
    sampleText: W("Hello! This is how I sound.", "Bonjour ! Voici ma voix.", "Hallo! So klinge ich.", "Moien! Sou klingen ech."),
    getting: W("Getting the voice ready…", "Préparation de la voix…", "Die Stimme wird vorbereitet…", "D'Stëmm gëtt preparéiert…"),
    loadingEngine: W("Getting the speech engine ready…", "Préparation du moteur vocal…", "Die Sprach-Engine wird vorbereitet…", "De Sprooch-Motor gëtt preparéiert…"),
    starting: W("Starting the voice…", "Démarrage de la voix…", "Die Stimme startet…", "D'Stëmm start…"),
    ready: W("Ready", "Prêt", "Bereit", "Prett"),
    readyMore: W("This computer is ready to turn text into speech.", "Cet ordinateur est prêt à transformer le texte en voix.", "Dieser Computer ist bereit, Text in Sprache umzuwandeln.", "Dëse Computer ass prett, Text a Sprooch ëmzewandelen."),
    failed: W("The voice could not be downloaded. Check the internet connection, then press Try again.", "La voix n'a pas pu être téléchargée. Vérifie la connexion internet, puis appuie sur Réessayer.", "Die Stimme konnte nicht geladen werden. Prüfe die Internetverbindung und drücke dann Nochmal versuchen.", "D'Stëmm konnt net erofgeluede ginn. Kuck d'Internetverbindung no an dréck dann op Nach eng Kéier."),
    retry: W("Try again", "Réessayer", "Nochmal versuchen", "Nach eng Kéier"),
    notReady: W("Wait until the strip at the top is green.", "Attends que la bande en haut soit verte.", "Warte, bis der Streifen oben grün ist.", "Waart, bis de Sträif uewen gréng ass."),
    empty: W("Type or paste some text first.", "Tape ou colle d'abord du texte.", "Tippe oder füge zuerst einen Text ein.", "Tipp oder pech als éischt en Text an."),
    making: W("Making speech: line {a} of {b}", "Création de la voix : ligne {a} sur {b}", "Sprache wird gemacht: Zeile {a} von {b}", "Sprooch gëtt gemaach: Zeil {a} vu {b}"),
    encoding: W("Making the MP3… {p}%", "Création du MP3… {p}%", "MP3 wird gemacht… {p}%", "MP3 gëtt gemaach… {p}%"),
    saved: W("Done! Look in your Downloads folder, then open the file in Audacity (File > Import > Audio).", "C'est fait ! Regarde dans ton dossier Téléchargements, puis ouvre le fichier dans Audacity (Fichier > Importer > Audio).", "Fertig! Schau in deinen Download-Ordner und öffne die Datei in Audacity (Datei > Importieren > Audio).", "Fäerdeg! Kuck an dengem Download-Dossier an maach de Fichier am Audacity op (Fichier > Importéieren > Audio)."),
    length: W("Length: {s} seconds", "Durée : {s} secondes", "Länge: {s} Sekunden", "Längt: {s} Sekonnen"),
    tooLong: W("That is a lot of text: it will take a while. Shorter pieces are quicker.", "C'est beaucoup de texte : cela prendra un moment. Des morceaux plus courts vont plus vite.", "Das ist viel Text: Das dauert eine Weile. Kürzere Stücke gehen schneller.", "Dat ass vill Text: dat dauert e bëssen. Méi kuerz Stécker gi méi séier."),
    mp3Fail: W("The MP3 maker could not load. Try again, or download the WAV: Audacity opens both.", "Le créateur de MP3 n'a pas pu se charger. Réessaie, ou télécharge le WAV : Audacity ouvre les deux.", "Der MP3-Macher konnte nicht laden. Versuch es nochmal oder lade die WAV-Datei: Audacity öffnet beide.", "Den MP3-Maacher konnt net lueden. Probéier nach eng Kéier oder lued de WAV erof: Audacity mécht allebéid op."),
    oops: W("Something went wrong. Try a shorter text, or reload the page.", "Un problème est survenu. Essaie un texte plus court, ou recharge la page.", "Etwas ist schiefgegangen. Probiere einen kürzeren Text oder lade die Seite neu.", "Eppes ass schifgaang. Probéier e méi kuerzen Text oder lued d'Säit nei."),
    credit: W("Credit the voice in your project, for example: \"Voice: {v}, made with Dyson-Mills Text to speech\".", "Cite la voix dans ton projet, par exemple : « Voix : {v}, faite avec Dyson-Mills Synthèse vocale ».", "Nenne die Stimme in deinem Projekt, zum Beispiel: „Stimme: {v}, gemacht mit Dyson-Mills Text zu Sprache“.", "Nenn d'Stëmm an dengem Projet, zum Beispill: „Stëmm: {v}, gemaach mat Dyson-Mills Text zu Sprooch“."),
    licences: W("Credits and licences", "Crédits et licences", "Quellen und Lizenzen", "Quellen a Lizenzen"),
    clear: W("Clear", "Effacer", "Leeren", "Läschen"),
    clearQ: W("Delete the text in the box?", "Effacer le texte de la zone ?", "Den Text im Feld löschen?", "Den Text an der Këscht läschen?"),
    noSupport: W("This browser is too old for text to speech. Use Chrome or Edge.", "Ce navigateur est trop ancien. Utilise Chrome ou Edge.", "Dieser Browser ist zu alt. Nimm Chrome oder Edge.", "Dëse Browser ass ze al. Huel Chrome oder Edge."),
    mb: W("{n} MB, downloaded once", "{n} Mo, téléchargé une seule fois", "{n} MB, wird nur einmal geladen", "{n} MB, gëtt eemol erofgelueden"),
    saved2: W("(saved on this computer)", "(enregistrée sur cet ordinateur)", "(auf diesem Computer gespeichert)", "(op dësem Computer gespäichert)")
  };
  var LNAME = { en: W("English", "anglais", "Englisch", "Englesch"), fr: W("French", "français", "Französisch", "Franséisch"), de: W("German", "allemand", "Deutsch", "Däitsch"), lb: W("Luxembourgish", "luxembourgeois", "Luxemburgisch", "Lëtzebuergesch") };
  function t(k, d) { var v = T[k]; var s = v ? (v[LANGS.indexOf(ui)] || v[0]) : k; if (d) s = s.replace(/\{(\w+)\}/g, function (_, x) { return d[x] !== undefined ? d[x] : ""; }); return s; }
  function tt(a) { return a[LANGS.indexOf(ui)] || a[0]; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html !== undefined) e.innerHTML = html; return e; }

  /* ---------- Saved settings (this browser only) ---------- */
  var KEY = "dm-tts-v1", st = { lang: "en", voice: "alba", speed: 1, pause: 0.5, text: "" };
  try { var s0 = JSON.parse(localStorage.getItem(KEY) || "null"); if (s0) for (var k0 in s0) st[k0] = s0[k0]; } catch (e) { }
  try { var L0 = localStorage.getItem("dm-tts-ui"); if (LANGS.indexOf(L0) >= 0) ui = L0; else { var nl = (navigator.language || "en").slice(0, 2); if (LANGS.indexOf(nl) >= 0) ui = nl; } } catch (e) { }
  var saveT = null;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }, 300); }
  function voiceObj(id) { for (var l in VOICES) for (var i = 0; i < VOICES[l].length; i++) if (VOICES[l][i].id === id) return VOICES[l][i]; return VOICES.en[0]; }
  if (!VOICES[st.lang]) st.lang = "en";
  if (VOICES[st.lang].indexOf(voiceObj(st.voice)) < 0) st.voice = VOICES[st.lang][0].id;

  /* ---------- Downloads with progress, kept in the browser cache ---------- */
  function cacheOpen() { try { return window.caches ? caches.open(CACHE) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }
  function getFile(url, onProgress) {
    return cacheOpen().then(function (c) {
      return (c ? c.match(url) : Promise.resolve(null)).then(function (hit) {
        if (hit) { onProgress && onProgress(1, true); return hit.arrayBuffer(); }
        return fetch(url, { credentials: "omit", cache: "no-store" }).then(function (r) {
          if (!r.ok) throw new Error("http " + r.status);
          var total = +r.headers.get("content-length") || 0;
          if (!r.body || !r.body.getReader) return r.arrayBuffer();
          var rd = r.body.getReader(), parts = [], got = 0;
          function pump() {
            return rd.read().then(function (x) {
              if (x.done) { var b = new Uint8Array(got), p = 0; parts.forEach(function (q) { b.set(q, p); p += q.length; }); return b.buffer; }
              parts.push(x.value); got += x.value.length; if (total) onProgress && onProgress(got / total, false);
              return pump();
            });
          }
          return pump();
        }).then(function (buf) {
          if (c) c.put(url, new Response(buf, { headers: { "content-type": "application/zip" } })).catch(function () { });
          return buf;
        });
      });
    });
  }
  function isCached(url) { return cacheOpen().then(function (c) { return c ? c.match(url).then(function (h) { return !!h; }) : false; }).catch(function () { return false; }); }
  function readZip(buf) {
    var b = new Uint8Array(buf), dv = new DataView(buf), out = {}, p = 0, jobs = [];
    while (p + 30 <= b.length && dv.getUint32(p, true) === 0x04034b50) {
      var m = dv.getUint16(p + 8, true), cs = dv.getUint32(p + 18, true), nl = dv.getUint16(p + 26, true), xl = dv.getUint16(p + 28, true);
      var name = new TextDecoder().decode(b.subarray(p + 30, p + 30 + nl)), s = p + 30 + nl + xl, d = b.subarray(s, s + cs);
      (function (name, d, m) {
        if (m === 8) jobs.push(new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer().then(function (a) { out[name] = new Uint8Array(a); }));
        else out[name] = d;
      })(name, d, m);
      p = s + cs;
    }
    return Promise.all(jobs).then(function () { return out; });
  }

  /* ---------- Engine ---------- */
  var engineP = null, ort = null, makePhonemizer = null, phWasmURL = null, phData = null;
  function loadEngine(onProgress) {
    if (engineP) return engineP;
    engineP = getFile(ENGINE, onProgress).then(readZip).then(function (z) {
      var dec = new TextDecoder();
      ort = new Function(dec.decode(z["ort.wasm.min.js"]) + "\n;return ort;")();
      ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
      ort.env.wasm.wasmPaths = { "ort-wasm-simd.wasm": URL.createObjectURL(new Blob([z["ort-wasm-simd.wasm"]], { type: "application/wasm" })) };
      var mod = { exports: {} };
      makePhonemizer = new Function("module", "exports", "define", dec.decode(z["piper_phonemize.js"]) + "\n;return createPiperPhonemize;")(mod, mod.exports, undefined);
      phWasmURL = URL.createObjectURL(new Blob([z["piper_phonemize.wasm"]], { type: "application/wasm" }));
      phData = z["piper_phonemize.data"];
    });
    engineP.catch(function () { engineP = null; });
    return engineP;
  }
  function phonemize(text, voice) {
    return new Promise(function (resolve, reject) {
      var lines = [];
      makePhonemizer({
        print: function (d) { try { lines.push(JSON.parse(d).phoneme_ids); } catch (e) { } },
        printErr: function () { },
        locateFile: function (u) { return u.indexOf(".wasm") >= 0 ? phWasmURL : u; },
        getPreloadedPackage: function () { return phData.slice().buffer; }
      }).then(function (m) {
        try { m.callMain(["-l", voice, "--input", JSON.stringify([{ text: text }]), "--espeak_data", "/espeak-ng-data"]); } catch (e) { }
        resolve(lines);
      }).catch(reject);
    });
  }
  var sessions = {}, cfgs = {};
  function loadVoiceFile(fid, onProgress) {
    if (sessions[fid]) return sessions[fid];
    var f = FILES[fid];
    sessions[fid] = getFile(f.url, onProgress).then(readZip).then(function (z) {
      cfgs[fid] = JSON.parse(new TextDecoder().decode(z["model.onnx.json"]));
      return ort.InferenceSession.create(z["model.onnx"].buffer.byteLength === z["model.onnx"].length ? z["model.onnx"].buffer : z["model.onnx"].slice().buffer);
    });
    sessions[fid].catch(function () { delete sessions[fid]; });
    return sessions[fid];
  }
  function synthLine(v, ids) {
    var cfg = cfgs[v.file], inf = cfg.inference || {};
    var feeds = {
      input: new ort.Tensor("int64", BigInt64Array.from(ids.map(function (x) { return BigInt(x); })), [1, ids.length]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from([inf.noise_scale || 0.667, (inf.length_scale || 1) / st.speed, inf.noise_w || 0.8]), [3])
    };
    if (v.spk) feeds.sid = new ort.Tensor("int64", BigInt64Array.from([BigInt(cfg.speaker_id_map[v.spk] || 0)]), [1]);
    return sessions[v.file].then(function (s) { return s.run(feeds); }).then(function (o) { return o.output.data; });
  }
  function synth(text, onLine) {
    var v = voiceObj(st.voice), cfg = cfgs[v.file], sr = cfg.audio.sample_rate;
    var lines = text.replace(/\r/g, "").split("\n"), chunks = [], i = 0, spoken = lines.filter(function (x) { return x.trim(); }).length, n = 0;
    function gap(sec) { chunks.push(new Float32Array(Math.round(sr * sec))); }
    gap(0.3);
    function next() {
      if (i >= lines.length) { gap(0.5); return Promise.resolve(); }
      var line = lines[i++].trim();
      if (!line) { gap(st.pause); return next(); }
      n++; onLine && onLine(n, spoken);
      return new Promise(function (r) { setTimeout(r, 20); }).then(function () { return phonemize(line, cfg.espeak.voice); }).then(function (sents) {
        var j = 0;
        function one() {
          if (j >= sents.length) { gap(st.pause); return next(); }
          var ids = sents[j++]; if (!ids || !ids.length) return one();
          return synthLine(v, ids).then(function (pcm) { chunks.push(Float32Array.from(pcm)); if (j < sents.length) gap(0.25); return one(); });
        }
        return one();
      });
    }
    return next().then(function () {
      var len = 0; chunks.forEach(function (c) { len += c.length; });
      var out = new Float32Array(len), p = 0, peak = 0; chunks.forEach(function (c) { out.set(c, p); p += c.length; });
      for (var k = 0; k < len; k++) { var a = Math.abs(out[k]); if (a > peak) peak = a; }
      var g = peak > 0 ? Math.min(4, 0.9 / peak) : 1; for (k = 0; k < len; k++) out[k] *= g;
      return { pcm: out, sr: sr };
    });
  }
  function wav(pcm, sr) {
    var n = pcm.length, b = new ArrayBuffer(44 + n * 2), d = new DataView(b);
    function s(o, x) { for (var i = 0; i < x.length; i++) d.setUint8(o + i, x.charCodeAt(i)); }
    s(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, "data"); d.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) { var v = Math.max(-1, Math.min(1, pcm[i])); d.setInt16(44 + i * 2, v < 0 ? v * 32768 : v * 32767, true); }
    return new Blob([b], { type: "audio/wav" });
  }
  var lameP = null;
  function loadLame() {
    if (!lameP) lameP = fetch(LAME, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("lame"); return r.text(); }).then(function (src) { return new Function(src + "\n;return lamejs;")(); });
    lameP.catch(function () { lameP = null; });
    return lameP;
  }
  function mp3(pcm, sr, onP) {
    return loadLame().then(function (L) {
      return new Promise(function (resolve, reject) {
        var enc = new L.Mp3Encoder(1, sr, 96), n = pcm.length, i = 0, out = [], BL = 1152 * 20;
        (function step() {
          try {
            var end = Math.min(n, i + BL * 10);
            for (; i < end; i += BL) { var b = Math.min(n, i + BL), q = new Int16Array(b - i); for (var k = i; k < b; k++) { var v = Math.max(-1, Math.min(1, pcm[k])); q[k - i] = v < 0 ? v * 32768 : v * 32767; } var m = enc.encodeBuffer(q); if (m.length) out.push(new Uint8Array(m)); }
            if (i < n) { onP(Math.round(100 * i / n)); setTimeout(step, 0); return; }
            var f = enc.flush(); if (f.length) out.push(new Uint8Array(f));
            resolve(new Blob(out, { type: "audio/mpeg" }));
          } catch (e) { reject(e); }
        })();
      });
    });
  }

  /* ---------- Style ---------- */
  var css = ".dm-tts{--ink:#1b2a4a;--acc:#2a6fdb;--soft:#eef3fb;--ok:#1f7a3a;--bad:#b3261e;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);max-width:900px;margin:0 auto;line-height:1.45}" +
    ".dm-tts h1{font-size:1.9em;margin:.2em 0}.dm-tts .langs{float:right}.dm-tts .langs button{margin-left:4px}" +
    ".dm-tts button{font:inherit;border:2px solid var(--ink);background:#fff;color:var(--ink);border-radius:8px;padding:.35em .8em;cursor:pointer}.dm-tts button:disabled{opacity:.45;cursor:not-allowed}.dm-tts button.pri{background:var(--acc);border-color:var(--acc);color:#fff}" +
    ".dm-tts button:focus-visible,.dm-tts select:focus-visible,.dm-tts textarea:focus-visible,.dm-tts input:focus-visible{outline:3px solid #ffb000;outline-offset:2px}" +
    ".dm-tts .strip{position:sticky;top:0;z-index:5;border-radius:10px;padding:.7em 1em;margin:.6em 0;font-weight:700;font-size:1.25em;display:flex;align-items:center;gap:.8em;flex-wrap:wrap}" +
    ".dm-tts .strip.wait{background:#fff1d6;color:#7a4a00;border:3px solid #f0a500}.dm-tts .strip.go{background:#dff5e6;color:var(--ok);border:3px solid #2e9e55}.dm-tts .strip.err{background:#fdecea;color:var(--bad);border:3px solid var(--bad)}" +
    ".dm-tts .bar{flex:1;min-width:160px;height:16px;background:#fff;border-radius:8px;overflow:hidden;border:2px solid currentColor}.dm-tts .bar i{display:block;height:100%;background:currentColor;width:0;transition:width .2s}" +
    ".dm-tts .priv{background:#e9f7ee;border-left:5px solid var(--ok);padding:.5em .8em;border-radius:6px;margin:.6em 0}" +
    ".dm-tts .row{display:flex;flex-wrap:wrap;gap:.6em 1.2em;align-items:end;background:var(--soft);padding:.8em;border-radius:10px;margin:.8em 0}.dm-tts label{display:flex;flex-direction:column;font-size:.92em;gap:.2em}" +
    ".dm-tts select,.dm-tts input[type=number]{font:inherit;padding:.25em;border:2px solid #9aa8c0;border-radius:6px}" +
    ".dm-tts textarea{width:100%;box-sizing:border-box;min-height:260px;font:17px/1.55 system-ui,sans-serif;border:2px solid #9aa8c0;border-radius:8px;padding:.6em}" +
    ".dm-tts .acts{display:flex;flex-wrap:wrap;gap:.6em;align-items:center;margin:.8em 0}.dm-tts .msg{margin:.5em 0;padding:.5em .8em;border-radius:6px}.dm-tts .msg.ok{background:#e9f7ee;color:var(--ok)}.dm-tts .msg.bad{background:#fdecea;color:var(--bad);font-weight:600}" +
    ".dm-tts details{background:var(--soft);border-radius:8px;padding:.5em .8em;margin:.6em 0;font-size:.92em}.dm-tts .note{font-size:.92em;color:#4a5878}.dm-tts audio{width:100%;margin-top:.5em}";
  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  /* ---------- Page ---------- */
  var stripEl, barEl, stripTxt, retryBtn, msgEl, txt, btns = [], audioEl, lastAudio = null, busy = false, readyNow = false, loadToken = 0;
  function setStrip(kind, text, frac) {
    stripEl.className = "strip " + kind; stripTxt.textContent = (kind === "go" ? "🟢 " : kind === "err" ? "🔴 " : "🟠 ") + text;
    barEl.parentNode.style.display = kind === "wait" ? "" : "none"; barEl.style.width = Math.round((frac || 0) * 100) + "%";
    retryBtn.hidden = kind !== "err";
    readyNow = kind === "go"; btns.forEach(function (b) { b.disabled = !readyNow || busy; });
  }
  function msg(text, bad) { msgEl.className = "msg " + (bad ? "bad" : "ok"); msgEl.textContent = text; msgEl.hidden = !text; }
  function prepare() {
    var my = ++loadToken, v = voiceObj(st.voice), f = FILES[v.file], ePart = 0.12;
    if (!window.DecompressionStream || !window.WebAssembly || typeof BigInt64Array === "undefined") { setStrip("err", t("noSupport")); retryBtn.hidden = true; return; }
    setStrip("wait", t("loadingEngine") + " 0%", 0);
    loadEngine(function (fr) { if (my === loadToken) setStrip("wait", t("loadingEngine") + " " + Math.round(fr * 100) + "%", fr * ePart); })
      .then(function () {
        if (my !== loadToken) return;
        setStrip("wait", t("getting") + " 0%", ePart);
        return loadVoiceFile(v.file, function (fr, hit) { if (my === loadToken) setStrip("wait", hit ? t("starting") : t("getting") + " " + Math.round(fr * 100) + "%", ePart + fr * (1 - ePart) * 0.95); });
      })
      .then(function () { if (my === loadToken) { setStrip("go", t("ready") + " — " + t("readyMore")); updateSaved(); } })
      .catch(function () { if (my === loadToken) setStrip("err", t("failed")); });
  }
  var savedEl = null;
  function updateSaved() { if (!savedEl) return; var v = voiceObj(st.voice), f = FILES[v.file]; isCached(f.url).then(function (h) { savedEl.textContent = h ? t("saved2") : t("mb", { n: f.mb }); }); }
  function fileName(ext) { var v = voiceObj(st.voice); return "speech-" + v.name.toLowerCase() + "-" + new Date().toISOString().slice(0, 10) + "." + ext; }
  function saveBlob(blob, name) { var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); }
  function run(kind, text) {
    if (!readyNow) { msg(t("notReady"), true); return; }
    text = (text === undefined ? txt.value : text);
    if (!text.trim()) { msg(t("empty"), true); return; }
    stopAudio(); busy = true; btns.forEach(function (b) { b.disabled = true; });
    if (text.length > 3000) msg(t("tooLong"), false); else msg("", false);
    synth(text, function (a, b) { msg(t("making", { a: a, b: b }), false); })
      .then(function (r) {
        var secs = (r.pcm.length / r.sr).toFixed(1);
        if (kind === "listen") { var w = wav(r.pcm, r.sr); lastAudio = URL.createObjectURL(w); audioEl.src = lastAudio; audioEl.hidden = false; audioEl.play().catch(function () { }); msg(t("length", { s: secs }), false); return; }
        if (kind === "wav") { saveBlob(wav(r.pcm, r.sr), fileName("wav")); msg(t("saved"), false); return; }
        return mp3(r.pcm, r.sr, function (p) { msg(t("encoding", { p: p }), false); }).then(function (b) { saveBlob(b, fileName("mp3")); msg(t("saved"), false); }, function () { msg(t("mp3Fail"), true); });
      })
      .catch(function () { msg(t("oops"), true); })
      .then(function () { busy = false; btns.forEach(function (b) { b.disabled = !readyNow; }); });
  }
  function stopAudio() { try { audioEl.pause(); } catch (e) { } if (lastAudio) { URL.revokeObjectURL(lastAudio); lastAudio = null; } }

  function render() {
    root.innerHTML = ""; root.setAttribute("lang", ui); btns = [];
    var langs = el("div", { class: "langs" });
    LANGS.forEach(function (l) { var b = el("button", { type: "button", "aria-pressed": String(l === ui) }, l.toUpperCase()); b.onclick = function () { ui = l; try { localStorage.setItem("dm-tts-ui", l); } catch (e) { } var keepTxt = txt ? txt.value : st.text; st.text = keepTxt; render(); prepareKeep(); }; langs.appendChild(b); });
    root.appendChild(langs);
    root.appendChild(el("h1", null, "🗣️ " + esc(t("title"))));
    stripEl = el("div", { class: "strip wait", role: "status", "aria-live": "polite" });
    stripTxt = el("span"); var bw = el("span", { class: "bar" }); barEl = el("i"); bw.appendChild(barEl);
    retryBtn = el("button", { type: "button" }, esc(t("retry"))); retryBtn.hidden = true; retryBtn.onclick = prepare;
    stripEl.appendChild(stripTxt); stripEl.appendChild(bw); stripEl.appendChild(retryBtn);
    root.appendChild(stripEl);
    root.appendChild(el("p", null, esc(t("intro"))));
    root.appendChild(el("p", { class: "priv" }, "🔒 " + esc(t("privacy"))));

    var row = el("div", { class: "row" });
    var ll = el("label", null, esc(t("lang"))), ls = el("select");
    LANGS.forEach(function (l) { var o = el("option", { value: l }, esc(tt(LNAME[l]))); if (l === st.lang) o.selected = true; ls.appendChild(o); });
    ls.onchange = function () { st.lang = ls.value; st.voice = VOICES[st.lang][0].id; save(); st.text = txt.value; render(); prepare(); };
    ll.appendChild(ls); row.appendChild(ll);
    var vl = el("label", null, esc(t("voice"))), vs = el("select");
    VOICES[st.lang].forEach(function (v) { var o = el("option", { value: v.id }, esc(v.name + " — " + tt(v.who) + ", " + tt(v.where))); if (v.id === st.voice) o.selected = true; vs.appendChild(o); });
    vs.onchange = function () { var oldF = voiceObj(st.voice).file; st.voice = vs.value; save(); updateCredit(); if (voiceObj(st.voice).file !== oldF) prepare(); else updateSaved(); };
    vl.appendChild(vs); savedEl = el("span", { class: "note" }); vl.appendChild(savedEl); row.appendChild(vl);
    var sl = el("label", null, esc(t("speed")) + " <span class=note>(" + esc(t("slow")) + " ↔ " + esc(t("fast")) + ")</span>"), si = el("input", { type: "range", min: "0.6", max: "1.5", step: "0.05", value: String(st.speed) });
    si.oninput = function () { st.speed = +si.value; save(); }; sl.appendChild(si); row.appendChild(sl);
    var pl = el("label", null, esc(t("pause"))), pi = el("input", { type: "number", min: "0", max: "3", step: "0.25", value: String(st.pause) });
    pi.onchange = function () { st.pause = Math.max(0, Math.min(3, +pi.value || 0)); pi.value = st.pause; save(); }; pl.appendChild(pi); row.appendChild(pl);
    var sb = el("button", { type: "button" }, "🔊 " + esc(t("sample"))); sb.onclick = function () { run("listen", T.sampleText[LANGS.indexOf(st.lang)]); }; btns.push(sb); row.appendChild(sb);
    root.appendChild(row);

    var tl = el("label", { for: "dm-tts-text" }, "<strong>" + esc(t("text")) + "</strong>"); root.appendChild(tl);
    txt = el("textarea", { id: "dm-tts-text", placeholder: t("ph"), spellcheck: "true", lang: st.lang });
    txt.value = st.text || ""; txt.addEventListener("input", function () { st.text = txt.value; save(); });
    root.appendChild(txt);

    var acts = el("div", { class: "acts" });
    var lb = el("button", { type: "button", class: "pri" }, esc(t("listen"))); lb.onclick = function () { run("listen"); };
    var stb = el("button", { type: "button" }, esc(t("stop"))); stb.onclick = stopAudio;
    var mb = el("button", { type: "button", class: "pri" }, esc(t("mp3"))); mb.onclick = function () { run("mp3"); };
    var wb = el("button", { type: "button" }, esc(t("wav"))); wb.onclick = function () { run("wav"); };
    var cb = el("button", { type: "button" }, esc(t("clear"))); cb.onclick = function () { if (confirm(t("clearQ"))) { txt.value = ""; st.text = ""; save(); } };
    btns.push(lb, mb, wb); [lb, stb, mb, wb, cb].forEach(function (b) { acts.appendChild(b); });
    root.appendChild(acts);
    msgEl = el("div", { class: "msg", role: "status", "aria-live": "polite" }); msgEl.hidden = true; root.appendChild(msgEl);
    audioEl = el("audio", { controls: "" }); audioEl.hidden = true; root.appendChild(audioEl);
    var cr = el("p", { class: "note", id: "dm-tts-credit" }); root.appendChild(cr);
    var d = el("details"); d.appendChild(el("summary", null, esc(t("licences"))));
    var ul = el("ul"); for (var fid in FILES) ul.appendChild(el("li", null, esc(FILES[fid].credit)));
    ul.appendChild(el("li", null, "Piper text to speech (MIT), ONNX Runtime Web (MIT), eSpeak NG (GPL-3.0), lamejs (LGPL-3.0). " + esc("https://github.com/rhasspy/piper")));
    d.appendChild(ul); root.appendChild(d);
    updateCredit(); updateSaved();
    if (readyNow) setStrip("go", t("ready") + " — " + t("readyMore"));
  }
  function updateCredit() { var v = voiceObj(st.voice), e = document.getElementById("dm-tts-credit"); if (e) var c = FILES[v.file].credit; e.textContent = "🎬 " + t("credit", { v: c.indexOf(v.name) === 0 ? c : v.name + " (" + c + ")" }); }
  function prepareKeep() { prepare(); }

  render(); prepare();
})();
