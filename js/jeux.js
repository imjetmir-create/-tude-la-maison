/* Jeux pour se divertir : le grand quiz familial, 4 alignés, les petits chevaux, le mot mystère.
   Écrit en JavaScript « ancien » (ES5) pour le navigateur de la TV. app.js appelle JEUX(api) au démarrage. */
window.JEUX = function (A) {
  "use strict";
  var R = U.R, pick = U.pick, shuffle = U.shuffle, btn = A.btn;
  var KEYCOL = ["red", "green", "yellow", "blue"];
  function S() { return A.state(); }
  function cfg() { return A.data.jx || (A.data.jx = {}); }
  // Lance f plus tard, seulement si on est toujours sur le même écran de jeu
  function later(st, ms, f) { setTimeout(function () { if (S() === st) f(); }, ms); }
  function dot(col) { return '<span class="jdot" style="background:' + col + '"></span>'; }

  var GAMES = [
    { v: "jmset", icon: "🎈", name: "Le mot mystère", cat: 1 },
    { v: "j4set", icon: "🔴", name: "4 alignés", cat: 2 },
    { link: "echecs/", icon: "♞", name: "Les échecs", cat: 2 },
    { v: "jqset", icon: "🧠", name: "Le grand quiz", cat: 3, init: function () { return qset(); } },
    { v: "jpset", icon: "🐴", name: "Les petits chevaux", cat: 3, init: function () { return jpset(); } }
  ];

  /* =====================================================================
     1. Le grand quiz familial : chacun son tour, chacun à son niveau
     ===================================================================== */
  var LV = [
    { name: "Personne", icon: "➖" },
    { name: "Graine de star", icon: "🌟", lab: "4 ans" },
    { name: "L'Artiste", icon: "🎨", lab: "5H" },
    { name: "Le Tempétueux", icon: "⚡", lab: "7H" },
    { name: "Adulte", icon: "🎓", lab: "expert" }
  ];
  var PCOL = ["#ff8a5c", "#c38bff", "#5fd3ff", "#ff8fc7"];
  var KG = ["combien", "chiffre", "plus", "couleurs", "formes", "taille", "intrus", "lettre", "son", "rime", "suite", "avec", "ombre", "cris", "corps", "emotions", "meteo"];
  var SUBJ = ["maths", "francais", "allemand", "geo", "sciences", "histoire"];

  function kidQ() {
    var games = KG.filter(function (g) { return window.KIDS && KIDS.games[g]; }), k = KIDS.gen(pick(games), R(1, 2));
    return { kid: true, key: k.cap + k.choices.join(""), text: '<div class="kcap">' + k.cap + "</div>" + (k.show ? '<div class="kshow">' + k.show + "</div>" : ""),
      choices: k.choices, answer: k.ok, say: k.say, after: k.after };
  }
  // Une réponse à taper devient une question à choix (avec des nombres proches)
  function numToChoice(q) {
    var a = q.answer, u = q.unit ? " " + q.unit : "", dec = U.decs(a);
    var st = dec ? (dec > 1 ? 0.01 : 0.1) : a < 20 ? 1 : a < 200 ? 10 : a < 2000 ? 100 : 1000, s2 = dec ? st : Math.max(1, st / 10);
    var bad = U.near(a, [-st, st, 2 * st, -s2, s2]).slice(0, 3);
    if (bad.length < 2) return null;
    var c = U.choice(q.text, U.fmt(a) + u, bad.map(function (x) { return x + u; }));
    c.steps = q.steps; c.visual = q.visual; c.vis = q.vis; c.sayQ = q.sayQ; c.sayA = q.sayA;
    return c;
  }
  function schoolQ(lv) {
    var g = lv === 2 ? 5 : 7, d = lv === 2 ? R(1, 2) : lv === 3 ? R(2, 3) : 3, sub = pick(SUBJ);
    var list = A.themes.filter(function (t) { return t.grade === g && t.subject === sub && !t.long && t.gen; });
    if (!list.length) return null;
    var t = pick(list), q;
    try { q = t.gen(d); } catch (e) { return null; }
    if (q && q.type === "num") q = numToChoice(q);
    if (!q || q.type !== "choice" || q.choices.length < 2) return null;
    q.key = q.text + q.choices.join("|"); q.tag = t.icon + " " + t.title;
    return q;
  }
  function qFor(lv, seen) {
    var q = null, tries = 0;
    while (tries++ < 40) { q = lv === 1 ? kidQ() : schoolQ(lv); if (q && !seen[q.key]) break; }
    seen[q.key] = 1;
    return q;
  }
  function qsay(q) { if (q.kid) KSAY.play(q.say); else if (q.sayQ) DE.speak(q.sayQ); }
  function qturn(s) { s.q = qFor(s.P[s.t].lv, s.seen); s.fb = null; s.tried = []; return s; }

  function qset() { var c = cfg(); return { v: "jqset", jg: "🧠 Le grand quiz", pl: (c.qpl || [2, 3, 4, 0]).slice(), n: c.qn || 5 }; }
  function qstart(again) {
    var s = S(), P = [], cnt = {}, seen = {};
    if (again) P = s.P.map(function (x) { return { lv: x.lv, name: x.name, icon: x.icon, col: x.col, sc: 0 }; });
    else {
      s.pl.forEach(function (l) { if (l) cnt[l] = (cnt[l] || 0) + 1; });
      s.pl.forEach(function (l, i) {
        if (!l) return;
        seen[l] = (seen[l] || 0) + 1;
        P.push({ lv: l, name: LV[l].name + (cnt[l] > 1 ? " " + seen[l] : ""), icon: LV[l].icon, col: PCOL[i], sc: 0 });
      });
      if (!P.length) { A.toast("Choisis au moins un joueur 🙂"); return; }
      var c = cfg(); c.qpl = s.pl.slice(); c.qn = s.n; A.save();
    }
    var st = qturn({ v: "jquiz", jg: "🧠 Le grand quiz", P: P, n: again ? s.n : s.n, r: 0, t: 0, seen: {} });
    if (again) A.set(st); else A.go(st);
    qsay(st.q);
  }
  function qanswer(i) {
    var s = S(), q = s.q, p = s.P[s.t];
    if (s.fb || i >= q.choices.length || s.tried.indexOf(i) >= 0) return;
    var ok = i === q.answer;
    // les petits ont droit à un deuxième essai
    if (!ok && q.kid && !s.tried.length) { s.tried.push(i); A.render(); KSAY.play([KSAY.oops()]); return; }
    s.fb = ok ? "ok" : "ko"; s.picked = i;
    if (ok) p.sc++;
    s.msg = ok ? pick(["✅ Bravo !", "🎉 Super !", "⭐ Génial !", "👏 Bien joué !", "🚀 Trop fort !"]) : pick(["❌ Raté !", "🤔 Presque !", "😅 Pas cette fois !"]);
    A.set(s);
    if (q.kid) KSAY.play(ok ? (q.after || []).concat([KSAY.praise()]) : q.after || []);
    else if (q.sayA || q.sayQ) DE.speak(q.sayA || q.sayQ);
    if (ok) later(s, q.kid ? 2600 : 1800, qnext);
  }
  function qnext() {
    var s = S();
    if (s.v !== "jquiz" || !s.fb) return;
    s.t++;
    if (s.t >= s.P.length) { s.t = 0; s.r++; }
    if (s.r >= s.n) { A.set({ v: "jqend", jg: s.jg, P: s.P, n: s.n }); A.confetti(); return; }
    A.set(qturn(s));
    qsay(s.q);
  }

  /* =====================================================================
     2. 4 alignés : 7 colonnes, 6 rangées
     ===================================================================== */
  var C4 = ["#e5484d", "#f5c542"], ORDER = [3, 2, 4, 1, 5, 0, 6];
  var WIN4 = (function () {
    var w = [], r, c, d, D = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (r = 0; r < 6; r++) for (c = 0; c < 7; c++) for (d = 0; d < 4; d++) {
      var r3 = r + 3 * D[d][0], c3 = c + 3 * D[d][1];
      if (r3 < 6 && c3 >= 0 && c3 < 7) w.push([0, 1, 2, 3].map(function (k) { return (r + k * D[d][0]) * 7 + c + k * D[d][1]; }));
    }
    return w;
  })();
  function j4name(s, p) { return s.mode ? (p === 1 ? "🙂 Toi" : "🤖 L'ordi") : p === 1 ? "Rouge" : "Jaune"; }
  function j4new(mode, starter, sc) {
    var b = [];
    for (var i = 0; i < 42; i++) b.push(0);
    return { v: "j4", jg: "🔴 4 alignés", mode: mode, b: b, turn: starter, starter: starter, win: null, full: false, last: -1, sc: sc || [0, 0] };
  }
  function j4row(b, c) { for (var r = 5; r >= 0; r--) if (!b[r * 7 + c]) return r; return -1; }
  function j4line(b, i) {
    var p = b[i], r0 = Math.floor(i / 7), c0 = i % 7, D = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var d = 0; d < 4; d++) {
      var cells = [i];
      for (var sg = -1; sg <= 1; sg += 2) {
        var r = r0 + sg * D[d][0], c = c0 + sg * D[d][1];
        while (r >= 0 && r < 6 && c >= 0 && c < 7 && b[r * 7 + c] === p) { cells.push(r * 7 + c); r += sg * D[d][0]; c += sg * D[d][1]; }
      }
      if (cells.length >= 4) return cells;
    }
    return null;
  }
  function j4play(s, c) {
    var r = j4row(s.b, c);
    if (r < 0) return false;
    var i = r * 7 + c, w;
    s.b[i] = s.turn; s.last = i;
    w = j4line(s.b, i);
    if (w) { s.win = { p: s.turn, cells: w }; s.sc[s.turn - 1]++; if (!s.mode || s.turn === 1) A.confetti(); }
    else if (s.b.indexOf(0) < 0) s.full = true;
    else s.turn = 3 - s.turn;
    return true;
  }
  // L'ordi : il gagne s'il peut, bloque s'il doit, sinon il réfléchit quelques coups à l'avance
  function j4eval(b, p) {
    var v = 0, o = 3 - p;
    for (var r = 0; r < 6; r++) { if (b[r * 7 + 3] === p) v += 3; else if (b[r * 7 + 3] === o) v -= 3; }
    for (var k = 0; k < WIN4.length; k++) {
      var w = WIN4[k], a = 0, e = 0;
      for (var j = 0; j < 4; j++) { var x = b[w[j]]; if (x === p) a++; else if (x === o) e++; }
      if (a && !e) v += a === 3 ? 6 : a === 2 ? 2 : 0;
      else if (e && !a) v -= e === 3 ? 7 : e === 2 ? 2 : 0;
    }
    return v;
  }
  function j4nega(b, depth, alpha, beta, p) {
    var best = -1e9, any = false;
    for (var k = 0; k < 7; k++) {
      var c = ORDER[k], r = j4row(b, c);
      if (r < 0) continue;
      any = true;
      var i = r * 7 + c, v;
      b[i] = p;
      if (j4line(b, i)) v = 1000 + depth;
      else if (depth === 0) v = j4eval(b, p);
      else v = -j4nega(b, depth - 1, -beta, -alpha, 3 - p);
      b[i] = 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return any ? best : 0;
  }
  function j4wins(b, c, p) { var r = j4row(b, c); if (r < 0) return false; var i = r * 7 + c, w; b[i] = p; w = !!j4line(b, i); b[i] = 0; return w; }
  function j4ai(b, lvl) {
    var moves = ORDER.filter(function (c) { return j4row(b, c) >= 0; }), k;
    for (k = 0; k < moves.length; k++) if (j4wins(b, moves[k], 2)) return moves[k];
    for (k = 0; k < moves.length; k++) if (j4wins(b, moves[k], 1) && (lvl > 1 || Math.random() < 0.6)) return moves[k];
    if (lvl === 1) return Math.random() < 0.4 ? moves[0] : pick(moves);
    var depth = lvl === 2 ? 2 : 5, best = [], bv = -1e9;
    moves.forEach(function (c) {
      var r = j4row(b, c), i = r * 7 + c, v;
      b[i] = 2; v = -j4nega(b, depth, -1e9, 1e9, 1); b[i] = 0;
      if (lvl === 2) v += Math.random() * 6;
      if (v > bv + 1e-9) { bv = v; best = [c]; } else if (Math.abs(v - bv) < 1e-9) best.push(c);
    });
    return best[0];
  }
  function j4kick(s) {
    if (s.win || s.full || !s.mode || s.turn !== 2) return;
    s.busy = true;
    later(s, 500, function () { var c = j4ai(s.b.slice(), s.mode); s.busy = false; j4play(s, c); if (s.win || s.full) A.set(s); else A.render(); });
  }
  function j4drop(c) {
    var s = S();
    if (s.win || s.full || s.busy || (s.mode && s.turn === 2)) return;
    if (!j4play(s, c)) { A.toast("Cette colonne est pleine !"); return; }
    if (s.win || s.full) A.set(s); else A.render();
    j4kick(s);
  }

  /* =====================================================================
     3. Les petits chevaux : plateau en croix de 15 × 15 cases
     ===================================================================== */
  var PC = ["#e5484d", "#2fb36b", "#f5c542", "#3d8bfd"], PN = ["Rouge", "Vert", "Jaune", "Bleu"];
  var START = [1, 14, 27, 40], FINAL = 56;
  // Le tour du plateau (52 cases), dans le sens des aiguilles d'une montre
  var LOOP = (function () {
    var L = [], i;
    for (i = 0; i <= 5; i++) L.push([6, i]);
    for (i = 5; i >= 0; i--) L.push([i, 6]);
    L.push([0, 7]);
    for (i = 0; i <= 5; i++) L.push([i, 8]);
    for (i = 9; i <= 14; i++) L.push([6, i]);
    L.push([7, 14]);
    for (i = 14; i >= 9; i--) L.push([8, i]);
    for (i = 9; i <= 14; i++) L.push([i, 8]);
    L.push([14, 7]);
    for (i = 14; i >= 9; i--) L.push([i, 6]);
    for (i = 5; i >= 0; i--) L.push([8, i]);
    L.push([7, 0]);
    return L;
  })();
  function homeCell(c, k) { return [[7, 1 + k], [1 + k, 7], [7, 13 - k], [13 - k, 7]][c]; }
  var CENTER = [[7, 6], [6, 7], [7, 8], [8, 7]], YARD = [[0, 0], [0, 9], [9, 9], [9, 0]], SLOT = [[2, 2], [2, 3], [3, 2], [3, 3]];
  // pos : -1 = à l'écurie, 0 à 50 = sur le tour, 51 à 55 = l'escalier de sa couleur, 56 = arrivé
  function cellOf(c, pos, hi) {
    if (pos < 0) return [YARD[c][0] + SLOT[hi][0], YARD[c][1] + SLOT[hi][1]];
    if (pos <= 50) return LOOP[(START[c] + pos) % 52];
    if (pos < FINAL) return homeCell(c, pos - 51);
    return CENTER[c];
  }
  function loopAt(c, pos) { return (START[c] + pos) % 52; }
  function legal(pos, d) { return pos < 0 ? d === 6 : pos < FINAL && pos + d <= FINAL; }
  function isSafeFor(L, c) { var k = START.indexOf(L); return k >= 0 && k !== c; }
  function dice(n) {
    var P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] }[n || 6];
    var h = '<svg class="jdice" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fbfaf6" stroke="#1a1a1a" stroke-width="4"/>';
    P.forEach(function (p) { h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#1a1a1a"/>'; });
    return h + "</svg>";
  }
  function threats(s, p, L) {
    if (START.indexOf(L) >= 0) return 0;
    var n = 0;
    s.P.forEach(function (o) {
      if (o === p) return;
      o.h.forEach(function (op) {
        if (op < 0 || op > 50) return;
        var dist = (L - loopAt(o.c, op) + 52) % 52;
        if (dist >= 1 && dist <= 6 && op + dist <= 50) n++;
      });
    });
    return n;
  }
  function victims(s, p, L) {
    var n = 0;
    if (isSafeFor(L, p.c)) return 0;
    s.P.forEach(function (o) { if (o !== p) o.h.forEach(function (op) { if (op >= 0 && op <= 50 && loopAt(o.c, op) === L) n++; }); });
    return n;
  }
  function jpBest(s) {
    var p = s.P[s.t], d = s.die, best = s.moves[0], bv = -1e9;
    s.moves.forEach(function (hi) {
      var pos = p.h[hi], np = pos < 0 ? 0 : pos + d, v = Math.random() * 3;
      if (np === FINAL) v += 100;
      if (pos < 0) v += 60;
      if (np <= 50) {
        var L = loopAt(p.c, np);
        v += 80 * victims(s, p, L) - 25 * threats(s, p, L);
        if (START.indexOf(L) >= 0) v += 10;
      } else v += 40;
      if (pos >= 0 && pos <= 50) v += 20 * threats(s, p, loopAt(p.c, pos));
      v += np * 0.3;
      if (v > bv) { bv = v; best = hi; }
    });
    return best;
  }
  function jpset() {
    var c = cfg();
    return { v: "jpset", jg: "🐴 Les petits chevaux", ty: (c.pty || [1, 2, 1, 2]).slice(), nh: c.pnh || 4 };
  }
  function jpstart(again) {
    var s = S(), ty = again ? s.ty : s.ty, nh = s.nh, P = [];
    ty.forEach(function (t, c) {
      if (!t) return;
      var h = [];
      for (var i = 0; i < nh; i++) h.push(-1);
      P.push({ c: c, ai: t === 2, h: h });
    });
    if (P.length < 2) { A.toast("Il faut au moins 2 couleurs en jeu 🙂"); return; }
    if (!again) { var cf = cfg(); cf.pty = ty.slice(); cf.pnh = nh; A.save(); }
    var st = { v: "jp", jg: "🐴 Les petits chevaux", ty: ty.slice(), nh: nh, P: P, t: 0, die: 0, ph: "roll", moves: [], msg: "Pour sortir un cheval de l'écurie, il faut faire un 6 !" };
    if (again) A.set(st); else A.go(st);
    if (P[0].ai) later(st, 900, function () { jpRoll(st); });
  }
  function jpRoll(s) {
    if (s.ph !== "roll") return;
    s.ph = "rolling"; s.msg = "";
    var k = 0;
    (function spin() {
      if (S() !== s) return;
      var n; do { n = R(1, 6); } while (n === s.die);
      s.die = n; A.render();
      if (++k < 8) setTimeout(spin, 70); else jpRolled(s);
    })();
  }
  function jpRolled(s) {
    var p = s.P[s.t], d = s.die;
    s.moves = [];
    p.h.forEach(function (pos, i) { if (legal(pos, d)) s.moves.push(i); });
    if (!s.moves.length) {
      s.ph = "wait";
      s.msg = p.h.every(function (x) { return x < 0; }) ? "Pas de 6… les chevaux restent à l'écurie." : "Aucun cheval ne peut avancer de " + d + ".";
      A.set(s);
      later(s, 1600, function () { jpNext(s, false); });
      return;
    }
    s.ph = "move";
    if (!p.ai) {
      // on ne garde qu'un cheval sélectionnable par case (deux chevaux sur la même case font le même coup)
      var seenPos = {};
      s.moves = s.moves.filter(function (i) { var key = p.h[i] < 0 ? "y" : p.h[i]; if (seenPos[key]) return false; seenPos[key] = 1; return true; });
    }
    if (p.ai || s.moves.length === 1) {
      s.msg = p.ai ? "" : "Un seul cheval peut bouger : c'est parti !";
      A.set(s);
      later(s, p.ai ? 700 : 1000, function () { jpMove(s, p.ai ? jpBest(s) : s.moves[0]); });
    } else { s.msg = "Choisis le cheval à faire avancer."; A.set(s); }
  }
  function jpMove(s, hi) {
    if (s.ph !== "move" || s.moves.indexOf(hi) < 0) return;
    var p = s.P[s.t], left = s.die;
    s.ph = "anim"; s.sel = hi; s.msg = "";
    if (p.h[hi] < 0) { p.h[hi] = 0; A.set(s); later(s, 400, function () { jpLand(s, hi); }); return; }
    A.set(s);
    (function step() {
      if (S() !== s) return;
      p.h[hi]++; left--; A.render();
      if (left > 0) setTimeout(step, 210); else later(s, 300, function () { jpLand(s, hi); });
    })();
  }
  function jpLand(s, hi) {
    var p = s.P[s.t], pos = p.h[hi], got = 0;
    if (pos <= 50) {
      var L = loopAt(p.c, pos);
      if (!isSafeFor(L, p.c)) s.P.forEach(function (o) {
        if (o === p) return;
        o.h.forEach(function (op, j) { if (op >= 0 && op <= 50 && loopAt(o.c, op) === L) { o.h[j] = -1; got++; } });
      });
    }
    s.sel = -1;
    s.msg = got ? "💥 " + PN[p.c] + " renvoie " + (got > 1 ? got + " chevaux" : "un cheval") + " à l'écurie !" : pos === FINAL ? "🏁 Un cheval " + PN[p.c].toLowerCase() + " est arrivé !" : "";
    if (p.h.every(function (x) { return x === FINAL; })) { s.ph = "end"; s.win = s.t; A.set(s); A.confetti(); return; }
    jpNext(s, s.die === 6);
  }
  function jpNext(s, again) {
    if (again) s.msg = (s.msg ? s.msg + "<br>" : "") + "🎲 Un 6 : " + PN[s.P[s.t].c] + " rejoue !";
    else s.t = (s.t + 1) % s.P.length;
    s.ph = "roll"; s.moves = [];
    A.set(s);
    if (s.P[s.t].ai) later(s, 1000, function () { jpRoll(s); });
  }

  /* =====================================================================
     4. Le mot mystère : chaque erreur fait éclater un ballon
     ===================================================================== */
  var MAXM = 7, BCOL = ["#ff5d73", "#ffb020", "#4cd38a", "#5fd3ff", "#c38bff", "#ff8fc7", "#ffd84a"];
  var BPOS = [[150, 60], [104, 78], [196, 78], [62, 112], [238, 112], [124, 128], [176, 128]];
  var MW = [
    [1, "🐾 Un animal", "CHAT LOUP LION OURS VACHE POULE LAPIN SINGE TIGRE ZÈBRE CANARD MOUTON CHÈVRE COCHON RENARD SOURIS"],
    [1, "🍎 Un fruit ou un légume", "POMME POIRE KIWI FRAISE CITRON MELON CERISE PÊCHE RADIS CHOU"],
    [1, "✏️ À l'école", "STYLO LIVRE GOMME COLLE CRAIE CAHIER TABLE CLASSE"],
    [1, "🚗 Pour voyager", "VÉLO TRAIN AVION BUS BATEAU MOTO FUSÉE TRAM"],
    [1, "🌳 Dans la nature", "ARBRE FLEUR NEIGE PLUIE SOLEIL LUNE LAC FORÊT"],
    [1, "🏠 À la maison", "LIT PORTE TAPIS LAMPE BOL VERRE"],
    [2, "🐾 Un animal", "GIRAFE PAPILLON DAUPHIN HÉRISSON ÉCUREUIL CHEVAL HIBOU BALEINE ESCARGOT GRENOUILLE ABEILLE TORTUE"],
    [2, "🍎 Un fruit ou un légume", "CAROTTE ABRICOT TOMATE BANANE ANANAS POIREAU COURGETTE FRAMBOISE"],
    [2, "✏️ À l'école", "CARTABLE CRAYON RÈGLE CISEAUX TABLEAU MAÎTRESSE PUPITRE"],
    [2, "🌳 Dans la nature", "MONTAGNE RIVIÈRE NUAGE ORAGE PRAIRIE ÉTOILE"],
    [2, "🏠 À la maison", "CUISINE FENÊTRE ESCALIER ARMOIRE CANAPÉ OREILLER"],
    [2, "👕 Un vêtement", "BONNET ÉCHARPE PANTALON CHAUSSETTE PULL MANTEAU PYJAMA"],
    [2, "🎵 La musique", "PIANO GUITARE TAMBOUR VIOLON FLÛTE TROMPETTE"],
    [3, "🐾 Un animal", "RHINOCÉROS HIPPOPOTAME CHAUVE-SOURIS CROCODILE KANGOUROU PERROQUET COCCINELLE MARMOTTE BOUQUETIN"],
    [3, "🍎 À manger", "PAMPLEMOUSSE ARTICHAUT AUBERGINE CROISSANT SPAGHETTIS CONFITURE FONDUE RACLETTE CHOCOLAT"],
    [3, "✏️ À l'école", "DICTIONNAIRE CALCULATRICE GÉOGRAPHIE ORTHOGRAPHE MULTIPLICATION"],
    [3, "🌍 Le monde", "VOLCAN CASCADE GLACIER DÉSERT ARC-EN-CIEL PLANÈTE ASTRONAUTE"],
    [3, "🏔️ En Suisse", "FRIBOURG GRUYÈRES SARINE MOLÉSON BERNE GENÈVE LAUSANNE NEUCHÂTEL"],
    [3, "🚀 Les machines", "ORDINATEUR HÉLICOPTÈRE MONTGOLFIÈRE TÉLÉPHÉRIQUE LOCOMOTIVE"],
    [3, "🎵 La musique", "ACCORDÉON XYLOPHONE CLARINETTE TROMBONE"]
  ];
  var MDE = ("HUND:le chien|KATZE:le chat|MAUS:la souris|PFERD:le cheval|VOGEL:l'oiseau|FISCH:le poisson|APFEL:la pomme|BIRNE:la poire|BROT:le pain|" +
    "KÄSE:le fromage|MILCH:le lait|WASSER:l'eau|SCHULE:l'école|BUCH:le livre|HEFT:le cahier|TISCH:la table|STUHL:la chaise|HAUS:la maison|" +
    "FENSTER:la fenêtre|AUTO:la voiture|ZUG:le train|SONNE:le soleil|MOND:la lune|STERN:l'étoile|BAUM:l'arbre|BLUME:la fleur|ROT:rouge|BLAU:bleu|" +
    "GRÜN:vert|GELB:jaune|MUTTER:la mère|VATER:le père|BRUDER:le frère|SCHWESTER:la sœur|FREUND:l'ami|SOMMER:l'été|WINTER:l'hiver|MONTAG:lundi|KOPF:la tête|HAND:la main").split("|");
  var ACC = { "À": "A", "Â": "A", "Ä": "A", "É": "E", "È": "E", "Ê": "E", "Ë": "E", "Î": "I", "Ï": "I", "Ô": "O", "Ö": "O", "Ù": "U", "Û": "U", "Ü": "U", "Ç": "C" };
  function base(ch) { return ACC[ch] || ch; }
  function isL(ch) { return /[A-Z]/.test(base(ch)); }
  var usedW = {};
  function jmWord(lv) {
    var list = [], w;
    if (lv === 4) MDE.forEach(function (x) { var p = x.split(":"); list.push([p[0], "💬 En allemand, ça veut dire : « " + p[1] + " »"]); });
    else MW.forEach(function (g) { if (g[0] === lv) g[2].split(" ").forEach(function (x) { list.push([x, g[1]]); }); });
    var fresh = list.filter(function (x) { return !usedW[x[0]]; });
    if (!fresh.length) { list.forEach(function (x) { delete usedW[x[0]]; }); fresh = list; }
    w = pick(fresh); usedW[w[0]] = 1;
    return w;
  }
  function jmNew(lv, wins) {
    var st = { v: "jm", jg: "🎈 Le mot mystère", lv: lv, got: {}, bad: {}, miss: 0, wins: wins || 0, ph: "play" };
    if (lv === 5) { st.ph = "enter"; st.entry = ""; st.peek = false; st.w = ""; st.hint = "👥 Un mot choisi par un joueur"; }
    else { var w = jmWord(lv); st.w = w[0]; st.hint = w[1]; }
    return st;
  }
  function jmDone(s) { for (var i = 0; i < s.w.length; i++) { var ch = s.w.charAt(i); if (isL(ch) && !s.got[base(ch)]) return false; } return true; }
  function jmGuess(L) {
    var s = S();
    if (s.ph === "enter") { if (s.entry.length < 14) s.entry += L; A.render(); return; }
    if (s.ph !== "play") return;
    if (s.got[L] || s.bad[L]) { A.toast("La lettre " + L + " est déjà essayée"); return; }
    var inW = false;
    for (var i = 0; i < s.w.length; i++) if (base(s.w.charAt(i)) === L) inW = true;
    s.pop = -1;
    if (inW) {
      s.got[L] = 1;
      if (jmDone(s)) { s.ph = "win"; s.wins++; A.set(s); A.confetti(); return; }
    } else {
      s.bad[L] = 1; s.miss++; s.pop = s.miss - 1;
      if (s.miss >= MAXM) { s.ph = "lose"; s.wins = 0; A.set(s); return; }
    }
    A.render();
  }
  function balloons(s) {
    var off = s.miss * 12, h = '<svg class="jballoons" viewBox="0 0 300 360">';
    h += '<rect x="0" y="330" width="300" height="30" rx="8" fill="#2f6b4f"/>';
    h += '<g transform="translate(0,' + off + ')">';
    for (var i = MAXM - 1; i >= 0; i--) {
      var p = BPOS[i];
      if (i >= s.miss) {
        h += '<path d="M150 200 Q' + ((p[0] + 150) / 2 + (i % 2 ? 8 : -8)) + " " + (p[1] + 100) + " " + p[0] + " " + (p[1] + 32) + '" stroke="#d7dbe6" stroke-width="1.6" fill="none"/>';
        h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="26" ry="32" fill="' + BCOL[i] + '"/>';
        h += '<ellipse cx="' + (p[0] - 9) + '" cy="' + (p[1] - 12) + '" rx="6" ry="9" fill="rgba(255,255,255,.45)"/>';
        h += '<polygon points="' + (p[0] - 5) + "," + (p[1] + 35) + " " + (p[0] + 5) + "," + (p[1] + 35) + " " + p[0] + "," + (p[1] + 29) + '" fill="' + BCOL[i] + '"/>';
      } else if (i === s.pop) h += '<text class="jpop" x="' + p[0] + '" y="' + (p[1] + 14) + '" font-size="44" text-anchor="middle">💥</text>';
    }
    h += '<text x="150" y="238" font-size="56" text-anchor="middle">🐻</text>';
    return h + "</g></svg>";
  }

  /* =====================================================================
     Écrans
     ===================================================================== */
  var views = {
    jmenu: function () {
      var h = '<div class="jmenu2">', first = true;
      [[1, "🧍 Seul"], [2, "👥 À deux"], [3, "🎉 À plusieurs"]].forEach(function (c) {
        h += '<div class="jcat"><div class="jcl">' + c[1] + '</div><div class="jcards">';
        GAMES.forEach(function (g, i) {
          if (g.cat !== c[0]) return;
          h += btn('<div class="ji">' + g.icon + '</div><div class="jn">' + g.name + "</div>", g.link ? "link|" + g.link : "jgo|" + i, { cls: "card jcard", def: first, k: "g" + i });
          first = false;
        });
        h += "</div></div>";
      });
      return h + "</div>";
    },

    jqset: function () {
      var s = S(), h = '<div class="hero"><h1>🧠 Le grand quiz</h1><div class="sub">Chacun répond à son tour, avec des questions de son niveau.<br>' + U.rc("Appuie sur <b>OK</b> sur une ligne pour changer le joueur.", "Touche une ligne pour changer le joueur.") + '</div><div class="jset">';
      s.pl.forEach(function (l, i) {
        var L = LV[l];
        h += btn('<span class="jnum" style="background:' + PCOL[i] + '">' + (i + 1) + "</span>" + L.icon + " " + L.name + (L.lab ? " <small>" + L.lab + "</small>" : ""),
          "jqpl|" + i, { cls: "btn jrow" + (l ? "" : " off"), def: i === 0, k: "pl" + i });
      });
      h += btn("🔁 Questions pour chacun : <b>" + s.n + "</b>", "jqn", { cls: "btn jrow", k: "qn" });
      return h + '</div><div class="bar center">' + btn("▶ C'est parti !", "jqgo", { cls: "btn big2 ok", k: "go" }) + "</div></div>";
    },
    jquiz: function () {
      var s = S(), q = s.q, p = s.P[s.t], h = '<div class="jscore">';
      s.P.forEach(function (x, i) { h += '<div class="jchip' + (i === s.t ? " on" : "") + '" style="border-color:' + x.col + '"><span>' + x.icon + " " + x.name + "</span><b>" + x.sc + "</b></div>"; });
      h += '</div><div class="jturn" style="color:' + p.col + '">' + p.icon + " À toi, " + p.name + " ! <small>question " + (s.r + 1) + " / " + s.n + "</small></div>";
      h += '<div class="quiz jq' + (q.kid ? " jkid" : "") + '"><div class="qcard">' + (q.kid || q.sayQ ? btn("🔊", "jqsay", { cls: "btn dsay" }) : "") + (q.tag ? '<div class="qtag">' + q.tag + "</div>" : "") + q.text + '</div><div class="qside">';
      if (s.fb) {
        h += '<div class="fb ' + (s.fb === "ok" ? "good" : "bad") + '">' + s.msg + "</div>";
        if (s.fb === "ko") h += '<div class="ans">La bonne réponse : <b class="jans">' + q.choices[q.answer] + "</b></div>" + (q.steps && q.steps.length ? '<div class="expl small">' + A.stepsHTML(q) + "</div>" : "");
        h += btn("Suivant ▶", "jqnext", { def: true });
      } else {
        h += '<div class="choices">';
        q.choices.forEach(function (c, i) {
          h += btn('<span class="kb ' + KEYCOL[i] + '"></span>' + c, "jqa|" + i, { cls: "btn choice" + (s.tried.indexOf(i) >= 0 ? " nope" : ""), def: i === 0, k: "c" + i });
        });
        h += "</div>" + U.rc('<div class="hint">Flèches et <b>OK</b>, ou les touches de couleur.</div>', "");
      }
      return h + "</div></div>";
    },
    jqend: function () {
      var s = S(), P = s.P.slice().sort(function (a, b) { return b.sc - a.sc; }), top = P[0].sc, wins = P.filter(function (x) { return x.sc === top; });
      var h = '<div class="hero"><h1>' + (P.length === 1 ? "🏁 " + P[0].sc + " bonnes réponses sur " + s.n + " !" : wins.length > 1 ? "🤝 Égalité !" : "🏆 " + wins[0].name + " gagne !") + '</h1><div class="jpodium">';
      var rank = 0, prev = null;
      P.forEach(function (x, i) {
        if (x.sc !== prev) { rank = i; prev = x.sc; }
        h += '<div class="jprow" style="border-color:' + x.col + '"><span class="jmed">' + (["🥇", "🥈", "🥉"][rank] || "🎖️") + "</span>" + x.icon + " " + x.name + "<b>" + x.sc + " / " + s.n + "</b></div>";
      });
      return h + '</div><div class="bar center">' + btn("🔄 Rejouer", "jqagain", { def: true }) + btn("👥 Changer les joueurs", "back") + "</div></div>";
    },

    j4set: function () {
      var h = '<div class="hero"><h1>🔴 4 alignés</h1><div class="sub">Chacun son tour, on lâche un jeton dans une colonne.<br>Le premier qui aligne <b>4 jetons</b> (en ligne, en colonne ou en diagonale) gagne !</div><div class="jset">';
      h += btn("👥 À deux joueurs", "j4go|0", { cls: "btn jrow", def: true });
      h += btn("🤖 Contre l'ordi · 🙂 facile", "j4go|1", { cls: "btn jrow" });
      h += btn("🤖 Contre l'ordi · 😐 moyen", "j4go|2", { cls: "btn jrow" });
      h += btn("🤖 Contre l'ordi · 😈 très fort", "j4go|3", { cls: "btn jrow" });
      return h + "</div></div>";
    },
    j4: function () {
      var s = S(), over = s.win || s.full, h = '<div class="j4wrap"><div class="j4board">';
      for (var c = 0; c < 7; c++) {
        var col = "";
        for (var r = 0; r < 6; r++) {
          var i = r * 7 + c, v = s.b[i];
          col += '<div class="j4cell">' + (v ? '<i class="' + (i === s.last ? "new" : "") + (s.win && s.win.cells.indexOf(i) >= 0 ? " w" : "") + '" style="background:' + C4[v - 1] + '"></i>' : "") + "</div>";
        }
        h += btn(col, "j4d|" + c, { cls: "j4col" + (over ? " over" : ""), k: "c" + c, def: !over && c === 3 });
      }
      h += '</div><div class="j4side">';
      if (s.win) h += '<div class="jbig">🏆 ' + j4name(s, s.win.p) + (s.mode && s.win.p === 1 ? " as gagné !" : " gagne !") + "</div>";
      else if (s.full) h += '<div class="jbig">🤝 Match nul !</div>';
      else h += '<div class="jbig">' + dot(C4[s.turn - 1]) + (s.mode && s.turn === 2 ? "🤖 L'ordi réfléchit…" : "À " + (s.mode ? "toi" : j4name(s, s.turn)) + " de jouer") + "</div>";
      h += '<div class="j4sc"><div>' + dot(C4[0]) + j4name(s, 1) + "<b>" + s.sc[0] + "</b></div><div>" + dot(C4[1]) + j4name(s, 2) + "<b>" + s.sc[1] + "</b></div></div>";
      if (over) h += btn("🔄 Nouvelle partie", "j4again", { cls: "btn big2", def: true });
      else h += '<div class="hint">' + U.rc("◀ ▶ pour choisir la colonne,<br><b>OK</b> pour lâcher le jeton.<br>(ou les chiffres 1 à 7)", "Touche une colonne pour y lâcher ton jeton.") + "</div>";
      return h + "</div></div>";
    },

    jpset: function () {
      var s = S(), T = ["➖ Pas en jeu", "🙂 Un joueur", "🤖 L'ordi"];
      var h = '<div class="hero"><h1>🐴 Les petits chevaux</h1><div class="sub">Fais un <b>6</b> pour sortir un cheval, fais le tour du plateau et monte l\'escalier de ta couleur.<br>Si tu tombes sur un cheval adverse, il retourne à l\'écurie ! ' + U.rc("<b>OK</b> sur une couleur pour la changer.", "Touche une couleur pour la changer.") + '</div><div class="jset">';
      s.ty.forEach(function (t, c) { h += btn(dot(PC[c]) + "<b>" + PN[c] + "</b> : " + T[t], "jppl|" + c, { cls: "btn jrow" + (t ? "" : " off"), def: c === 0, k: "pl" + c }); });
      h += btn("🐴 Chevaux par couleur : <b>" + s.nh + "</b>" + (s.nh === 2 ? " (partie rapide)" : ""), "jpnh", { cls: "btn jrow", k: "nh" });
      return h + '</div><div class="bar center">' + btn("▶ C'est parti !", "jpgo", { cls: "btn big2 ok", k: "go" }) + "</div></div>";
    },
    jp: function () {
      var s = S(), p = s.P[s.t], h = '<div class="jpwrap"><div class="jpboard">', i, k, c;
      YARD.forEach(function (o, c) { h += '<div class="jyard" style="grid-row:' + (o[0] + 1) + " / span 6;grid-column:" + (o[1] + 1) + " / span 6;background:" + PC[c] + '"><div class="jyin"></div></div>'; });
      for (i = 0; i < LOOP.length; i++) {
        k = START.indexOf(i);
        h += '<div class="jpc' + (k >= 0 ? " st" : "") + '" style="grid-row:' + (LOOP[i][0] + 1) + ";grid-column:" + (LOOP[i][1] + 1) + (k >= 0 ? ";background:" + PC[k] : "") + '">' + (k >= 0 ? "★" : "") + "</div>";
      }
      for (c = 0; c < 4; c++) for (k = 0; k < 5; k++) { var hc = homeCell(c, k); h += '<div class="jpc hm" style="grid-row:' + (hc[0] + 1) + ";grid-column:" + (hc[1] + 1) + ";background:" + PC[c] + '">' + (k + 1) + "</div>"; }
      h += '<div class="jcen"><svg viewBox="0 0 30 30" preserveAspectRatio="none"><polygon points="0,0 15,15 0,30" fill="' + PC[0] + '"/><polygon points="0,0 30,0 15,15" fill="' + PC[1] +
        '"/><polygon points="30,0 30,30 15,15" fill="' + PC[2] + '"/><polygon points="0,30 30,30 15,15" fill="' + PC[3] + '"/></svg></div>';
      // les chevaux, regroupés par case
      var groups = {}, order = [], first = true, human = s.ph === "move" && !p.ai;
      s.P.forEach(function (pl, pi) {
        pl.h.forEach(function (pos, hi) {
          var rc = cellOf(pl.c, pos, hi), key = rc[0] + "," + rc[1];
          if (!groups[key]) { groups[key] = { rc: rc, per: {}, n: 0 }; order.push(key); }
          (groups[key].per[pi] = groups[key].per[pi] || []).push(hi);
          groups[key].n++;
        });
      });
      order.forEach(function (key) {
        var g = groups[key], nb = 0;
        for (var x in g.per) nb++;
        h += '<div class="jtg' + (nb > 1 ? " two" : "") + '" style="grid-row:' + (g.rc[0] + 1) + ";grid-column:" + (g.rc[1] + 1) + '">';
        for (var pi in g.per) {
          var list = g.per[pi], pl = s.P[pi], can = -1, mine = +pi === s.t;
          if (mine && human) list.forEach(function (hi) { if (can < 0 && s.moves.indexOf(hi) >= 0) can = hi; });
          var inner = "🐴" + (list.length > 1 ? "<b>" + list.length + "</b>" : ""), sel = mine && list.indexOf(s.sel) >= 0 ? " sel" : "";
          if (can >= 0) { h += '<div class="f jtok can' + (first ? " def" : "") + '" data-a="jpm|' + can + '" data-k="h' + can + '" style="background:' + PC[pl.c] + '">' + inner + "</div>"; first = false; }
          else h += '<div class="jtok' + sel + '" style="background:' + PC[pl.c] + '">' + inner + "</div>";
        }
        h += "</div>";
      });
      h += '</div><div class="jpside">';
      if (s.ph === "end") h += '<div class="jbig" style="color:' + PC[s.P[s.win].c] + '">🏆 ' + PN[s.P[s.win].c] + " a gagné !</div>";
      else h += '<div class="jbig" style="color:' + PC[p.c] + '">' + (p.ai ? "🤖 " : "🙂 ") + "Au tour de " + PN[p.c] + "</div>";
      if (s.ph === "roll" && !p.ai) h += btn(dice(s.die) + "<span>Lancer le dé</span>", "jproll", { cls: "btn jdie", def: true, k: "die" });
      else if (s.ph !== "end") h += '<div class="f jdie' + (s.ph === "rolling" ? " spin" : "") + ' def" data-a="jpnop" data-k="die">' + dice(s.die) + "<span>" + (s.ph === "rolling" ? "…" : p.ai && s.ph === "roll" ? "L'ordi lance…" : s.die ? "Tu as fait " + s.die : "") + "</span></div>";
      h += '<div class="jmsg">' + (s.msg || "") + "</div>";
      if (s.ph === "end") h += '<div class="bar center">' + btn("🔄 Rejouer", "jpagain", { def: true }) + btn("⚙ Changer", "back") + "</div>";
      h += '<div class="jplist">';
      s.P.forEach(function (pl, pi) {
        var home = pl.h.filter(function (x) { return x === FINAL; }).length;
        h += '<div class="' + (pi === s.t && s.ph !== "end" ? "on" : "") + '">' + dot(PC[pl.c]) + (pl.ai ? "🤖 " : "🙂 ") + PN[pl.c] + "<b>🏁 " + home + " / " + pl.h.length + "</b></div>";
      });
      return h + "</div></div></div>";
    },

    jmset: function () {
      var h = '<div class="hero"><h1>🎈 Le mot mystère</h1><div class="sub">Devine le mot lettre par lettre. Chaque lettre qui n\'est pas dans le mot fait éclater un ballon.<br>Trouve le mot avant que l\'ourson touche le sol !</div><div class="jset">';
      h += btn("⭐ Facile · mots courts", "jmgo|1", { cls: "btn jrow", def: true });
      h += btn("⭐⭐ Moyen", "jmgo|2", { cls: "btn jrow" });
      h += btn("⭐⭐⭐ Difficile · mots longs", "jmgo|3", { cls: "btn jrow" });
      h += btn("💬 Des mots en allemand", "jmgo|4", { cls: "btn jrow" });
      h += btn("👥 À deux : un joueur choisit le mot", "jmgo|5", { cls: "btn jrow" });
      return h + "</div></div>";
    },
    jm: function () {
      var s = S(), h = '<div class="jmwrap"><div class="jmleft">' + balloons(s) + '</div><div class="jmright">', i, ch;
      if (s.ph === "enter") {
        h += '<div class="jbig">👥 Joueur 1 : écris le mot secret</div><div class="sub">L\'autre joueur ne regarde pas ! 🙈</div><div class="jword">';
        for (i = 0; i < s.entry.length; i++) h += '<span class="jl on">' + (s.peek ? s.entry.charAt(i) : "●") + "</span>";
        if (!s.entry.length) h += '<span class="jl">?</span>';
        h += "</div>";
      } else {
        h += '<div class="jhint">' + s.hint + (s.wins > 1 ? ' <span class="jstreak">🔥 ' + s.wins + " mots de suite</span>" : "") + '</div><div class="jword">';
        for (i = 0; i < s.w.length; i++) {
          ch = s.w.charAt(i);
          if (!isL(ch)) h += '<span class="jl sp">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
          else if (s.got[base(ch)]) h += '<span class="jl on">' + ch + "</span>";
          else h += '<span class="jl' + (s.ph === "lose" ? " miss" : "") + '">' + (s.ph === "lose" ? ch : "&nbsp;") + "</span>";
        }
        h += "</div>";
      }
      if (s.ph === "win") h += '<div class="jbig good">🎉 Bravo, tu as trouvé !</div><div class="bar center">' + btn("▶ Un autre mot", "jmnew", { def: true }) + btn("⚙ Changer de niveau", "back") + "</div>";
      else if (s.ph === "lose") h += '<div class="jbig bad">Oh non ! L\'ourson a touché le sol.</div><div class="bar center">' + btn("▶ Un autre mot", "jmnew", { def: true }) + btn("⚙ Changer de niveau", "back") + "</div>";
      else {
        h += '<div class="jkeys">';
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (L) {
          var st = s.ph === "play" ? (s.got[L] ? " yes" : s.bad[L] ? " no" : "") : "";
          h += btn(L, "jml|" + L, { cls: "btn jkey" + st, k: "L" + L, def: L === "A" });
        });
        h += "</div>";
        if (s.ph === "enter") h += '<div class="bar center">' + btn("⌫ Effacer", "jmdel", { k: "del" }) + btn(s.peek ? "🙈 Cacher" : "👁 Voir", "jmeye", { k: "eye" }) + btn("✔ C'est mon mot", "jmok", { cls: "btn ok", k: "ok" }) + "</div>";
        else h += '<div class="jballs">🎈 × ' + (MAXM - s.miss) + (Object.keys(s.bad).length ? ' <span class="jbad">' + Object.keys(s.bad).join(" ") + "</span>" : "") + "</div>";
      }
      return h + "</div></div>";
    }
  };

  // Les autres jeux (js/jeux2.js) utilisent les mêmes outils
  var J2 = window.JEUX2 ? JEUX2(A, { later: later, dot: dot, dice: dice, cfg: cfg, PCOL: PCOL, KEYCOL: KEYCOL, MW: MW, qFor: qFor, qsay: qsay }) : null;
  if (J2) {
    GAMES = GAMES.concat(J2.games);
    for (var jv in J2.views) views[jv] = J2.views[jv];
  }

  /* =====================================================================
     Actions (renvoie true si l'action concerne les jeux)
     ===================================================================== */
  function act(name, arg) {
    var s = S();
    if (J2 && J2.act(name, arg)) return true;
    if (name === "jeux") A.go({ v: "jmenu", jg: "🎲 Jeux" });
    else if (name === "jgo") { var g = GAMES[+arg]; A.go(g.init ? g.init() : { v: g.v, jg: g.icon + " " + g.name }); }
    // quiz
    else if (name === "jqpl") { s.pl[+arg] = (s.pl[+arg] + 1) % LV.length; A.render(); }
    else if (name === "jqn") { s.n = s.n === 3 ? 5 : s.n === 5 ? 10 : 3; A.render(); }
    else if (name === "jqgo") qstart(false);
    else if (name === "jqagain") qstart(true);
    else if (name === "jqa") qanswer(+arg);
    else if (name === "jqnext") qnext();
    else if (name === "jqsay") qsay(s.q);
    // 4 alignés
    else if (name === "j4go") { var st = j4new(+arg, 1); A.go(st); }
    else if (name === "j4d") { if (s.win || s.full) act("j4again"); else j4drop(+arg); }
    else if (name === "j4again") { var n4 = j4new(s.mode, 3 - s.starter, s.sc); A.set(n4); j4kick(n4); }
    // petits chevaux
    else if (name === "jppl") { var c = +arg; s.ty[c] = s.ty[c] === 1 ? 2 : s.ty[c] === 2 ? 0 : 1; A.render(); }
    else if (name === "jpnh") { s.nh = s.nh === 4 ? 2 : 4; A.render(); }
    else if (name === "jpgo") jpstart(false);
    else if (name === "jpagain") jpstart(true);
    else if (name === "jproll") { if (!s.P[s.t].ai) jpRoll(s); }
    else if (name === "jpm") jpMove(s, +arg);
    else if (name === "jpnop") { }
    // mot mystère
    else if (name === "jmgo") A.go(jmNew(+arg));
    else if (name === "jmnew") A.set(jmNew(s.lv, s.wins));
    else if (name === "jml") jmGuess(arg);
    else if (name === "jmdel") { s.entry = s.entry.slice(0, -1); A.render(); }
    else if (name === "jmeye") { s.peek = !s.peek; A.render(); }
    else if (name === "jmok") {
      if (s.entry.length < 2) { A.toast("Écris un mot d'au moins 2 lettres 🙂"); return true; }
      s.w = s.entry; s.ph = "play"; s.got = {}; s.bad = {}; A.set(s);
    }
    else return false;
    return true;
  }

  // Touches spéciales : couleurs pour le quiz, lettres du clavier pour le mot mystère, chiffres 1-7 pour 4 alignés
  function key(k) {
    var s = S();
    if (!s) return false;
    if (J2 && J2.key(k)) return true;
    if (s.v === "jquiz" && k >= 403 && k <= 406) { if (!s.fb) qanswer(k - 403); return true; }
    if (s.v === "jm") {
      if (k >= 65 && k <= 90) { jmGuess(String.fromCharCode(k)); return true; }
      if (k === 8 && s.ph === "enter") { act("jmdel"); return true; }
    }
    if (s.v === "j4" && ((k >= 49 && k <= 55) || (k >= 97 && k <= 103))) { var c = k >= 97 ? k - 97 : k - 49; A.focus("c" + c); if (s.win || s.full) act("j4again"); else j4drop(c); return true; }
    return false;
  }

  return { views: views, act: act, key: key, _t: { j4ai: j4ai, qFor: qFor, LOOP: LOOP, jmWord: jmWord, MW: MW } };
};
