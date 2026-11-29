/* Encore des jeux : morpion, reversi, dames, bataille navale, sudoku, code secret, serpent, mots mêlés,
   jeu de l'oie, les 5 dés, memory à plusieurs. ES5 pour la TV. jeux.js appelle JEUX2(api, outils communs). */
window.JEUX2 = function (A, H) {
  "use strict";
  var R = U.R, pick = U.pick, shuffle = U.shuffle, btn = A.btn, later = H.later, dot = H.dot, PCOL = H.PCOL;
  function S() { return A.state(); }
  function fill(n, v) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; }
  function sgn(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
  // Écran de choix simple : une liste de boutons
  function menuView(title, sub, items) {
    var h = '<div class="hero"><h1>' + title + '</h1><div class="sub">' + sub + '</div><div class="jset">';
    items.forEach(function (it, i) { h += btn(it[0], it[1], { cls: "btn jrow", def: i === 0 }); });
    return h + "</div></div>";
  }
  // Panneau de côté des jeux à deux : à qui le tour, scores, nouvelle partie
  function duoSide(s, names, cols, msg, again, extra) {
    var h = '<div class="j4side"><div class="jbig">' + msg + "</div>" + (extra || "") + '<div class="j4sc">';
    for (var i = 0; i < 2; i++) h += "<div>" + dot(cols[i]) + names[i] + "<b>" + s.sc[i] + "</b></div>";
    h += "</div>";
    if (s.over) h += btn("🔄 Nouvelle partie", again, { cls: "btn big2", def: true });
    return h + "</div>";
  }
  function duoNames(mode, a, b) { return mode ? ["🙂 Toi", "🤖 L'ordi"] : [a, b]; }
  function turnMsg(s, names, cols) {
    if (s.mode && s.turn === 2) return dot(cols[1]) + "🤖 L'ordi réfléchit…";
    return dot(cols[s.turn - 1]) + "À " + (s.mode ? "toi" : names[s.turn - 1]) + " de jouer";
  }
  function winMsg(s, names, p) { return p ? "🏆 " + names[p - 1] + (s.mode && p === 1 ? " as gagné !" : " gagne !") : "🤝 Match nul !"; }

  /* =====================================================================
     Morpion
     ===================================================================== */
  var TL = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], TC = ["#e5484d", "#f5c542"];
  function tWin(b) { for (var k = 0; k < 8; k++) { var l = TL[k]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return l; } return null; }
  function tMini(b, p) {
    if (tWin(b)) return -1;
    if (b.indexOf(0) < 0) return 0;
    var best = -2;
    for (var i = 0; i < 9; i++) if (!b[i]) { b[i] = p; var v = -tMini(b, 3 - p); b[i] = 0; if (v > best) best = v; if (best === 1) break; }
    return best;
  }
  function tAI(b, lvl) {
    var free = [], i, best = [], bv = -9;
    for (i = 0; i < 9; i++) if (!b[i]) free.push(i);
    for (i = 0; i < free.length; i++) { b[free[i]] = 2; var w = tWin(b); b[free[i]] = 0; if (w) return free[i]; }
    if (lvl === 1) {
      for (i = 0; i < free.length; i++) { b[free[i]] = 1; var w2 = tWin(b); b[free[i]] = 0; if (w2 && Math.random() < 0.6) return free[i]; }
      return pick(free);
    }
    free.forEach(function (m) { b[m] = 2; var v = -tMini(b, 1); b[m] = 0; if (v > bv) { bv = v; best = [m]; } else if (v === bv) best.push(m); });
    return pick(best);
  }
  function mark(p) {
    return p === 1 ? '<svg viewBox="0 0 100 100" class="jmark"><path d="M22 22 L78 78 M78 22 L22 78" stroke="' + TC[0] + '" stroke-width="15" stroke-linecap="round"/></svg>' :
      '<svg viewBox="0 0 100 100" class="jmark"><circle cx="50" cy="50" r="30" fill="none" stroke="' + TC[1] + '" stroke-width="14"/></svg>';
  }
  function tNew(mode, starter, sc) { return { v: "jt", jg: "❌ Le morpion", mode: mode, b: fill(9, 0), turn: starter, starter: starter, sc: sc || [0, 0] }; }
  function tPlay(s, i) {
    if (s.b[i]) return false;
    s.b[i] = s.turn;
    var w = tWin(s.b);
    if (w) { s.over = true; s.line = w; s.wp = s.turn; s.sc[s.turn - 1]++; if (!s.mode || s.turn === 1) A.confetti(); }
    else if (s.b.indexOf(0) < 0) { s.over = true; s.wp = 0; }
    else s.turn = 3 - s.turn;
    return true;
  }
  function tKick(s) {
    if (s.over || !s.mode || s.turn !== 2) return;
    s.busy = true;
    later(s, 600, function () { s.busy = false; tPlay(s, tAI(s.b.slice(), s.mode)); if (s.over) A.set(s); else A.render(); });
  }

  /* =====================================================================
     Reversi
     ===================================================================== */
  var DIR8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], RC = ["#1d1d1d", "#f4f1ea"];
  var RW = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5,
    5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 1, 1, 1, 1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
  function rFlips(b, i, p) {
    if (b[i]) return [];
    var r0 = i >> 3, c0 = i & 7, out = [];
    DIR8.forEach(function (d) {
      var r = r0 + d[0], c = c0 + d[1], line = [];
      while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === 3 - p) { line.push(r * 8 + c); r += d[0]; c += d[1]; }
      if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === p) out = out.concat(line);
    });
    return out;
  }
  function rMoves(b, p) { var m = []; for (var i = 0; i < 64; i++) if (!b[i] && rFlips(b, i, p).length) m.push(i); return m; }
  function rCount(b, p) { var n = 0; for (var i = 0; i < 64; i++) if (b[i] === p) n++; return n; }
  function rEval(b, p) {
    var v = 0;
    for (var i = 0; i < 64; i++) { if (b[i] === p) v += RW[i]; else if (b[i]) v -= RW[i]; }
    return v + 4 * (rMoves(b, p).length - rMoves(b, 3 - p).length);
  }
  function rNega(b, d, a, be, p) {
    var ms = rMoves(b, p);
    if (!ms.length) {
      if (!rMoves(b, 3 - p).length) return 1000 * sgn(rCount(b, p) - rCount(b, 3 - p));
      return d ? -rNega(b, d - 1, -be, -a, 3 - p) : rEval(b, p);
    }
    if (!d) return rEval(b, p);
    var best = -1e9;
    for (var k = 0; k < ms.length; k++) {
      var m = ms[k], f = rFlips(b, m, p), j;
      b[m] = p; for (j = 0; j < f.length; j++) b[f[j]] = p;
      var v = -rNega(b, d - 1, -be, -a, 3 - p);
      b[m] = 0; for (j = 0; j < f.length; j++) b[f[j]] = 3 - p;
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= be) break;
    }
    return best;
  }
  function rAI(b, lvl) {
    var ms = rMoves(b, 2);
    if (lvl === 1) {
      if (Math.random() < 0.5) return pick(ms);
      var bm = ms[0]; ms.forEach(function (m) { if (rFlips(b, m, 2).length > rFlips(b, bm, 2).length) bm = m; });
      return bm;
    }
    var best = ms[0], bv = -1e9;
    ms.forEach(function (m) {
      var f = rFlips(b, m, 2), j;
      b[m] = 2; for (j = 0; j < f.length; j++) b[f[j]] = 2;
      var v = -rNega(b, 2, -1e9, 1e9, 1) + Math.random();
      b[m] = 0; for (j = 0; j < f.length; j++) b[f[j]] = 1;
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }
  function rNew(mode, sc) {
    var b = fill(64, 0);
    b[27] = 2; b[36] = 2; b[28] = 1; b[35] = 1;
    return { v: "jr", jg: "⚫ Reversi", mode: mode, b: b, turn: 1, sc: sc || [0, 0], msg: "" };
  }
  function rPlay(s, i) {
    var f = rFlips(s.b, i, s.turn);
    if (!f.length) return false;
    s.b[i] = s.turn; s.last = i;
    f.forEach(function (x) { s.b[x] = s.turn; });
    var nx = 3 - s.turn, names = duoNames(s.mode, "Noir", "Blanc");
    s.msg = "";
    if (rMoves(s.b, nx).length) s.turn = nx;
    else if (rMoves(s.b, s.turn).length) s.msg = names[nx - 1] + " ne peut pas jouer : " + names[s.turn - 1] + " rejoue.";
    else {
      s.over = true;
      var a = rCount(s.b, 1), c = rCount(s.b, 2);
      s.wp = a > c ? 1 : c > a ? 2 : 0;
      if (s.wp) s.sc[s.wp - 1]++;
      if (s.wp && (!s.mode || s.wp === 1)) A.confetti();
    }
    return true;
  }
  function rKick(s) {
    if (s.over || !s.mode || s.turn !== 2) return;
    s.busy = true;
    later(s, 700, function () { s.busy = false; rPlay(s, rAI(s.b.slice(), s.mode)); if (s.over) A.set(s); else { A.focus(null); A.render(); } rKick(s); });
  }

  /* =====================================================================
     Dames (8 × 8, règles simplifiées : la prise est obligatoire, la dame avance d'une case)
     ===================================================================== */
  var DD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], DC = ["#f4ead8", "#3a2a22"];
  function dOwn(x) { return x ? (x === 1 || x === 3 ? 1 : 2) : 0; }
  function dKing(x) { return x > 2; }
  function dCaps(b, from, piece, sq, caps, path, out) {
    var p = dOwn(piece), found = false, r0 = sq >> 3, c0 = sq & 7;
    for (var k = 0; k < 4; k++) {
      var d = DD[k], r2 = r0 + 2 * d[0], c2 = c0 + 2 * d[1];
      if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue;
      var mid = (r0 + d[0]) * 8 + c0 + d[1], to = r2 * 8 + c2;
      if (dOwn(b[mid]) === 3 - p && caps.indexOf(mid) < 0 && (b[to] === 0 || to === from)) {
        found = true;
        var np = path.concat([to]), nc = caps.concat([mid]);
        if (!dKing(piece) && (p === 1 ? r2 === 0 : r2 === 7)) out.push({ path: np, caps: nc });
        else dCaps(b, from, piece, to, nc, np, out);
      }
    }
    if (!found && caps.length) out.push({ path: path, caps: caps });
  }
  function dMoves(b, p) {
    var caps = [], simple = [];
    for (var i = 0; i < 64; i++) {
      var x = b[i];
      if (dOwn(x) !== p) continue;
      dCaps(b, i, x, i, [], [i], caps);
      for (var k = 0; k < 4; k++) {
        var d = DD[k];
        if (!dKing(x) && d[0] !== (p === 1 ? -1 : 1)) continue;
        var r = (i >> 3) + d[0], c = (i & 7) + d[1];
        if (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) simple.push({ path: [i, r * 8 + c], caps: [] });
      }
    }
    return caps.length ? caps : simple;
  }
  function dApply(b, m) {
    b = b.slice();
    var x = b[m.path[0]], end = m.path[m.path.length - 1];
    b[m.path[0]] = 0;
    m.caps.forEach(function (c) { b[c] = 0; });
    if (x === 1 && end >> 3 === 0) x = 3;
    if (x === 2 && end >> 3 === 7) x = 4;
    b[end] = x;
    return b;
  }
  function dEval(b, p) {
    var v = 0;
    for (var i = 0; i < 64; i++) {
      var x = b[i];
      if (!x) continue;
      var w = dKing(x) ? 30 : 10 + 0.5 * (dOwn(x) === 1 ? 7 - (i >> 3) : i >> 3);
      v += dOwn(x) === p ? w : -w;
    }
    return v;
  }
  function dNega(b, d, a, be, p) {
    var ms = dMoves(b, p);
    if (!ms.length) return -1000 - d;
    if (!d) return dEval(b, p);
    var best = -1e9;
    for (var k = 0; k < ms.length; k++) {
      var v = -dNega(dApply(b, ms[k]), d - 1, -be, -a, 3 - p);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= be) break;
    }
    return best;
  }
  function dAI(b, lvl) {
    var ms = dMoves(b, 2), best = ms[0], bv = -1e9;
    ms.forEach(function (m) {
      var v = -dNega(dApply(b, m), lvl === 1 ? 1 : 4, -1e9, 1e9, 1) + Math.random() * (lvl === 1 ? 12 : 1);
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }
  function daNew(mode, sc) {
    var b = fill(64, 0);
    for (var i = 0; i < 64; i++) { var r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) b[i] = 2; else if (r > 4) b[i] = 1; } }
    return { v: "jda", jg: "🏁 Les dames", mode: mode, b: b, turn: 1, sc: sc || [0, 0], ms: dMoves(b, 1), sel: -1, part: [], quiet: 0 };
  }
  function prefix(path, part) { for (var i = 0; i < part.length; i++) if (path[i] !== part[i]) return false; return true; }
  function daCommit(s, m) {
    s.b = dApply(s.b, m);
    s.last = m.path.slice();
    s.quiet = m.caps.length ? 0 : s.quiet + 1;
    s.sel = -1; s.part = [];
    var nx = 3 - s.turn, names = duoNames(s.mode, "Blancs", "Noirs");
    s.ms = dMoves(s.b, nx);
    if (!s.ms.length) { s.over = true; s.wp = s.turn; s.sc[s.turn - 1]++; if (!s.mode || s.turn === 1) A.confetti(); }
    else if (s.quiet >= 60) { s.over = true; s.wp = 0; }
    else s.turn = nx;
    s.msg = s.over ? "" : s.ms[0].caps.length ? "⚠️ " + (s.mode ? (s.turn === 1 ? "Tu dois" : "L'ordi doit") : names[s.turn - 1] + " doivent") + " prendre un pion !" : "";
  }
  function daKick(s) {
    if (s.over || !s.mode || s.turn !== 2) return;
    s.busy = true;
    later(s, 700, function () { s.busy = false; daCommit(s, dAI(s.b, s.mode)); A.set(s); });
  }
  function daClick(s, i) {
    if (s.over || s.busy || (s.mode && s.turn === 2)) return;
    if (s.part.length < 2 && dOwn(s.b[i]) === s.turn) {
      if (s.ms.some(function (m) { return m.path[0] === i; })) { s.sel = i; s.part = [i]; A.render(); }
      else A.toast(s.ms[0].caps.length ? "Tu dois prendre un pion avec un autre ! 😉" : "Ce pion ne peut pas bouger");
      return;
    }
    if (s.sel < 0) return;
    var cand = s.ms.filter(function (m) { return prefix(m.path, s.part) && m.path[s.part.length] === i; });
    if (!cand.length) { if (s.part.length > 1) A.toast("Continue la rafle avec le même pion !"); return; }
    s.part.push(i);
    var done = cand.filter(function (m) { return m.path.length === s.part.length; });
    if (done.length) { daCommit(s, done[0]); A.set(s); daKick(s); }
    else A.render();
  }

  /* =====================================================================
     Bataille navale (8 × 8, les bateaux ne se touchent pas)
     ===================================================================== */
  var FLEET = [4, 3, 3, 2, 2], BL = "ABCDEFGH";
  function bPlace() {
    for (;;) {
      var g = fill(64, 0), ships = [], ok = true;
      for (var k = 0; k < FLEET.length && ok; k++) {
        var L = FLEET[k], placed = false;
        for (var t = 0; t < 300 && !placed; t++) {
          var hz = Math.random() < 0.5, r = R(0, hz ? 7 : 8 - L), c = R(0, hz ? 8 - L : 7), cells = [], free = true;
          for (var j = 0; j < L; j++) cells.push((r + (hz ? 0 : j)) * 8 + c + (hz ? j : 0));
          cells.forEach(function (x) {
            for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
              var rr = (x >> 3) + dr, cc = (x & 7) + dc;
              if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && g[rr * 8 + cc]) free = false;
            }
          });
          if (free) { cells.forEach(function (x) { g[x] = k + 1; }); ships.push({ cells: cells, hits: 0 }); placed = true; }
        }
        if (!placed) ok = false;
      }
      if (ok) return { g: g, ships: ships };
    }
  }
  function bShoot(s, k, i) {
    var f = s.F[k], sh = s.sh[k];
    if (sh[i]) return null;
    var id = f.g[i];
    if (!id) { sh[i] = 1; return "miss"; }
    var ship = f.ships[id - 1];
    ship.hits++; sh[i] = 2;
    if (ship.hits < ship.cells.length) return "hit";
    ship.cells.forEach(function (x) {
      sh[x] = 3;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var rr = (x >> 3) + dr, cc = (x & 7) + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && !sh[rr * 8 + cc]) sh[rr * 8 + cc] = 1;
      }
    });
    return f.ships.every(function (x) { return x.hits === x.cells.length; }) ? "win" : "sunk";
  }
  function bAI(sh) {
    var hits = [], i, cand = [];
    for (i = 0; i < 64; i++) if (sh[i] === 2) hits.push(i);
    function free(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8 && !sh[r * 8 + c]; }
    if (hits.length) {
      if (hits.length > 1) {
        var hz = (hits[0] >> 3) === (hits[1] >> 3), a = hits[0], z = hits[hits.length - 1];
        if (hz) { if (free(a >> 3, (a & 7) - 1)) cand.push(a - 1); if (free(z >> 3, (z & 7) + 1)) cand.push(z + 1); }
        else { if (free((a >> 3) - 1, a & 7)) cand.push(a - 8); if (free((z >> 3) + 1, z & 7)) cand.push(z + 8); }
      }
      if (!cand.length) hits.forEach(function (x) {
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { if (free((x >> 3) + d[0], (x & 7) + d[1])) cand.push(x + d[0] * 8 + d[1]); });
      });
      if (cand.length) return pick(cand);
    }
    for (i = 0; i < 64; i++) if (!sh[i] && ((i >> 3) + (i & 7)) % 2 === 0) cand.push(i);
    if (!cand.length) for (i = 0; i < 64; i++) if (!sh[i]) cand.push(i);
    return pick(cand);
  }
  function bnNew(mode) { return { v: "jbn", jg: "🚢 La bataille navale", mode: mode, F: [bPlace(), bPlace()], sh: [fill(64, 0), fill(64, 0)], t: 0, msg: U.rc("Choisis une case et appuie sur OK pour tirer !", "Touche une case pour tirer !") }; }
  function bnName(s, k) { return s.mode === 1 ? (k === 0 ? "Toi" : "L'ordi") : "Joueur " + (k + 1); }
  var BMSG = { miss: "💧 Dans l'eau…", hit: "💥 Touché ! On rejoue.", sunk: "🔥 Touché, coulé ! On rejoue.", win: "🏆 Toute la flotte est coulée !" };
  function bnFire(s, i) {
    var target = 1 - s.t, res = bShoot(s, target, i);
    if (!res) { if (s.mode === 2 || s.t === 0) A.toast("Tu as déjà tiré sur cette case"); return false; }
    s.last = [target, i];
    s.msg = (s.mode === 1 && s.t === 0 ? "Tu tires" : bnName(s, s.t) + " tire") + " en " + BL.charAt(i & 7) + ((i >> 3) + 1) + " : " + BMSG[res];
    if (res === "win") { s.over = true; s.win = s.t; A.set(s); if (s.mode === 2 || s.t === 0) A.confetti(); return true; }
    s.busy = true; A.render();
    later(s, res === "miss" ? 1300 : 900, function () {
      s.busy = false;
      if (res === "miss") s.t = 1 - s.t;
      if (s.mode === 1 && s.t === 1) { s.msg = "🤖 L'ordi vise…"; A.render(); later(s, 700, function () { bnFire(s, bAI(s.sh[0])); }); }
      else { s.msg = "À " + (s.mode === 1 ? "toi" : bnName(s, s.t)) + " de tirer !"; A.render(); }
    });
    return true;
  }
  function bGrid(s, k, active, small) {
    var f = s.F[k], sh = s.sh[k], h = '<div class="jbg' + (small ? " small" : "") + '"><div class="jbl"></div>';
    for (var c = 0; c < 8; c++) h += '<div class="jbl">' + BL.charAt(c) + "</div>";
    for (var r = 0; r < 8; r++) {
      h += '<div class="jbl">' + (r + 1) + "</div>";
      for (c = 0; c < 8; c++) {
        var i = r * 8 + c, v = sh[i], show = small && f.g[i], cls = "jbc" + (show ? " ship" : "") + (v === 1 ? " miss" : v === 2 ? " hit" : v === 3 ? " sunk" : "") + (s.last && s.last[0] === k && s.last[1] === i ? " last" : "");
        var inner = v === 1 ? "•" : v === 2 ? "💥" : v === 3 ? "🔥" : "";
        if (active) h += btn(inner, "jbnf|" + i, { cls: cls, k: "b" + i, def: i === 27 });
        else h += '<div class="' + cls + '">' + inner + "</div>";
      }
    }
    return h + "</div>";
  }
  function bLeft(s, k) { return s.F[k].ships.filter(function (x) { return x.hits < x.cells.length; }).length; }

  /* =====================================================================
     Sudoku (4 × 4, 6 × 6, 9 × 9)
     ===================================================================== */
  function sdCount(g, br, bc, lim) {
    var N = br * bc, best = -1, bestC = null, i, v;
    for (i = 0; i < N * N; i++) {
      if (g[i]) continue;
      var r = Math.floor(i / N), c = i % N, used = {}, cands = [];
      for (var k = 0; k < N; k++) { used[g[r * N + k]] = 1; used[g[k * N + c]] = 1; }
      var r0 = r - r % br, c0 = c - c % bc;
      for (var a = 0; a < br; a++) for (var b = 0; b < bc; b++) used[g[(r0 + a) * N + c0 + b]] = 1;
      for (v = 1; v <= N; v++) if (!used[v]) cands.push(v);
      if (!cands.length) return 0;
      if (!bestC || cands.length < bestC.length) { best = i; bestC = cands; if (cands.length === 1) break; }
    }
    if (best < 0) return 1;
    var n = 0;
    for (v = 0; v < bestC.length && n < lim; v++) { g[best] = bestC[v]; n += sdCount(g, br, bc, lim - n); }
    g[best] = 0;
    return n;
  }
  function sdGen(br, bc, givens) {
    var N = br * bc, base = [], sol = [], r, c, i;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) base.push((bc * (r % br) + Math.floor(r / br) + c) % N + 1);
    function order(groups, size) { var o = []; shuffle(range(groups)).forEach(function (g) { shuffle(range(size)).forEach(function (k) { o.push(g * size + k); }); }); return o; }
    function range(n) { var a = []; for (var k = 0; k < n; k++) a.push(k); return a; }
    var rows = order(N / br, br), cols = order(N / bc, bc), dig = [0].concat(shuffle(range(N).map(function (x) { return x + 1; })));
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) sol.push(dig[base[rows[r] * N + cols[c]]]);
    var puz = sol.slice(), left = N * N, idx = shuffle(range(N * N));
    for (i = 0; i < idx.length && left > givens; i++) {
      var k = idx[i], save = puz[k];
      puz[k] = 0;
      if (sdCount(puz.slice(), br, bc, 2) !== 1) puz[k] = save; else left--;
    }
    return { sol: sol, puz: puz };
  }
  var SDL = [null, [2, 2, 6, "4 × 4"], [2, 3, 14, "6 × 6"], [3, 3, 36, "9 × 9 facile"], [3, 3, 27, "9 × 9 difficile"]];
  function suNew(lv) {
    var L = SDL[lv], g = sdGen(L[0], L[1], L[2]);
    return { v: "jsu", jg: "🧩 Sudoku", lv: lv, br: L[0], bc: L[1], N: L[0] * L[1], sol: g.sol, puz: g.puz, val: g.puz.slice(), sel: -1 };
  }
  function suBad(s) {
    var N = s.N, bad = {}, i, j;
    for (i = 0; i < N * N; i++) {
      if (!s.val[i]) continue;
      var r = Math.floor(i / N), c = i % N;
      for (j = 0; j < N * N; j++) {
        if (j === i || s.val[j] !== s.val[i]) continue;
        var r2 = Math.floor(j / N), c2 = j % N;
        if (r2 === r || c2 === c || (Math.floor(r / s.br) === Math.floor(r2 / s.br) && Math.floor(c / s.bc) === Math.floor(c2 / s.bc))) { bad[i] = 1; }
      }
    }
    return bad;
  }
  function suSet(s, i, d) {
    if (s.win || s.puz[i]) return;
    s.val[i] = d;
    if (s.val.indexOf(0) < 0 && s.val.join() === s.sol.join()) { s.win = true; A.render(); A.confetti(); return; }
    A.render();
  }

  /* =====================================================================
     Code secret : trouver la combinaison de couleurs
     ===================================================================== */
  var CC = ["#e5484d", "#3d8bfd", "#2fb36b", "#f5c542", "#c38bff", "#ff8a3d"], CMAX = 10;
  var CL = [null, [3, 4, false, "⭐ Facile : 3 pions, 4 couleurs"], [4, 6, false, "⭐⭐ Moyen : 4 pions, 6 couleurs"], [4, 6, true, "⭐⭐⭐ Difficile : une couleur peut revenir 2 fois"]];
  function coNew(lv) {
    var L = CL[lv], code = [];
    if (L[2]) for (var i = 0; i < L[0]; i++) code.push(R(0, L[1] - 1));
    else code = shuffle([0, 1, 2, 3, 4, 5].slice(0, L[1])).slice(0, L[0]);
    return { v: "jco", jg: "🔐 Le code secret", lv: lv, n: L[0], k: L[1], dup: L[2], code: code, rows: [], cur: fill(L[0], -1) };
  }
  function peg(c, cls) { return '<span class="jpeg ' + (cls || "") + '"' + (c >= 0 ? ' style="background:' + CC[c] + '"' : "") + "></span>"; }
  function coTry(s) {
    if (s.cur.indexOf(-1) >= 0) { A.toast("Mets une couleur sur chaque pion 🙂"); return; }
    if (!s.dup) { var seen = {}; for (var i = 0; i < s.n; i++) { if (seen[s.cur[i]]) { A.toast("Chaque couleur ne peut servir qu'une fois ici"); return; } seen[s.cur[i]] = 1; } }
    var ok = 0, near = 0, a = {}, b = {};
    s.cur.forEach(function (c, j) { if (c === s.code[j]) ok++; else { a[c] = (a[c] || 0) + 1; b[s.code[j]] = (b[s.code[j]] || 0) + 1; } });
    for (var c in a) near += Math.min(a[c], b[c] || 0);
    s.rows.push({ g: s.cur.slice(), ok: ok, near: near });
    if (ok === s.n) { s.over = "win"; A.set(s); A.confetti(); return; }
    if (s.rows.length >= CMAX) { s.over = "lose"; A.set(s); return; }
    A.render();
  }

  /* =====================================================================
     Le serpent (se joue avec les flèches, dessiné dans un canvas)
     ===================================================================== */
  var SW = 28, SHH = 16, CS = 40;
  function snNew(lv) {
    var s = { v: "jsn", jg: "🐍 Le serpent", lv: lv, ph: "ready", sn: [[6, 8], [5, 8], [4, 8]], dir: [1, 0], q: [], sc: 0 };
    snFood(s);
    return s;
  }
  function snFood(s) {
    var f, busy;
    do { f = [R(0, SW - 1), R(0, SHH - 1)]; busy = s.sn.some(function (p) { return p[0] === f[0] && p[1] === f[1]; }); } while (busy);
    s.food = f;
  }
  function snSpeed(s) { return Math.max(65, [0, 170, 130, 95][s.lv] - s.sc * 2); }
  function snBest(s) { var c = H.cfg(); return (c.snb || {})[s.lv] || 0; }
  function snDraw(s) {
    var cv = document.getElementById("jsnc");
    if (!cv || !cv.getContext) return;
    var x = cv.getContext("2d"), i;
    for (i = 0; i < SW * SHH; i++) { x.fillStyle = (i % SW + Math.floor(i / SW)) % 2 ? "#1f3b2a" : "#234430"; x.fillRect((i % SW) * CS, Math.floor(i / SW) * CS, CS, CS); }
    var f = s.food;
    x.fillStyle = "#e5484d"; x.beginPath(); x.arc(f[0] * CS + CS / 2, f[1] * CS + CS / 2 + 2, CS * 0.38, 0, 7); x.fill();
    x.fillStyle = "#4cd38a"; x.fillRect(f[0] * CS + CS / 2, f[1] * CS + 3, 7, 7);
    for (i = s.sn.length - 1; i >= 0; i--) {
      var p = s.sn[i];
      x.fillStyle = i ? (i % 2 ? "#3aa564" : "#46b872") : "#7be0a3";
      x.fillRect(p[0] * CS + 3, p[1] * CS + 3, CS - 6, CS - 6);
    }
    var h = s.sn[0], d = s.dir, ex = h[0] * CS + CS / 2, ey = h[1] * CS + CS / 2;
    x.fillStyle = "#111";
    [-1, 1].forEach(function (k) { x.beginPath(); x.arc(ex + d[0] * 6 + d[1] * 8 * k, ey + d[1] * 6 + d[0] * 8 * k, 4, 0, 7); x.fill(); });
    var sc = document.getElementById("jsnsc");
    if (sc) sc.innerHTML = s.sc;
  }
  function snTick(s) {
    if (S() !== s || s.ph !== "run") return;
    if (s.q.length) s.dir = s.q.shift();
    var h = s.sn[0], nx = h[0] + s.dir[0], ny = h[1] + s.dir[1];
    if (s.lv === 1) { nx = (nx + SW) % SW; ny = (ny + SHH) % SHH; }
    else if (nx < 0 || ny < 0 || nx >= SW || ny >= SHH) { snOver(s); return; }
    var eat = nx === s.food[0] && ny === s.food[1];
    for (var k = 0; k < s.sn.length - (eat ? 0 : 1); k++) if (s.sn[k][0] === nx && s.sn[k][1] === ny) { snOver(s); return; }
    s.sn.unshift([nx, ny]);
    if (eat) { s.sc++; snFood(s); } else s.sn.pop();
    snDraw(s);
    setTimeout(function () { snTick(s); }, snSpeed(s));
  }
  function snOver(s) {
    s.ph = "over";
    var c = H.cfg(); c.snb = c.snb || {};
    s.rec = s.sc > (c.snb[s.lv] || 0);
    if (s.rec) { c.snb[s.lv] = s.sc; A.save(); }
    A.set(s);
    if (s.rec && s.sc > 0) A.confetti();
  }
  function snGo(s) { s.ph = "run"; A.set(s); setTimeout(function () { snTick(s); }, snSpeed(s)); }
  function snDir(s, d) {
    var last = s.q.length ? s.q[s.q.length - 1] : s.dir;
    if ((d[0] === -last[0] && d[1] === -last[1]) || (d[0] === last[0] && d[1] === last[1])) { if (s.ph === "ready" && !(d[0] === -1)) snGo(s); return; }
    if (s.q.length < 3) s.q.push(d);
    if (s.ph === "ready") snGo(s);
  }

  /* =====================================================================
     Mots mêlés
     ===================================================================== */
  var ACC = { "À": "A", "Â": "A", "Ä": "A", "É": "E", "È": "E", "Ê": "E", "Ë": "E", "Î": "I", "Ï": "I", "Ô": "O", "Ö": "O", "Ù": "U", "Û": "U", "Ü": "U", "Ç": "C" };
  var MWC = ["#ff8a5c", "#5fd3ff", "#4cd38a", "#c38bff", "#ffc94a", "#ff8fc7", "#7fb2ff", "#b5e655", "#ff7a6b", "#4fd1c5"];
  function plain(w) { return w.split("").map(function (c) { return ACC[c] || c; }).join(""); }
  function mmGen(lv) {
    var size = [0, 8, 10, 12][lv], n = [0, 6, 8, 10][lv];
    var dirs = lv === 1 ? [[0, 1], [1, 0]] : lv === 2 ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
    var pool = [];
    H.MW.forEach(function (g) { if (g[0] <= Math.max(lv, 2)) g[2].split(" ").forEach(function (w) { w = plain(w); if (/^[A-Z]+$/.test(w) && w.length >= 3 && w.length <= size) pool.push(w); }); });
    for (;;) {
      var words = shuffle(pool).slice(0, n + 3).sort(function (a, b) { return b.length - a.length; }), g = fill(size * size, ""), W = [];
      words.forEach(function (w) {
        if (W.length >= n) return;
        for (var t = 0; t < 200; t++) {
          var d = pick(dirs), r = R(0, size - 1), c = R(0, size - 1), cells = [], ok = true;
          for (var j = 0; j < w.length && ok; j++) {
            var rr = r + d[0] * j, cc = c + d[1] * j;
            if (rr < 0 || cc < 0 || rr >= size || cc >= size) ok = false;
            else if (g[rr * size + cc] && g[rr * size + cc] !== w.charAt(j)) ok = false;
            else cells.push(rr * size + cc);
          }
          if (ok) { cells.forEach(function (x, j) { g[x] = w.charAt(j); }); W.push({ w: w, cells: cells, found: false }); return; }
        }
      });
      if (W.length < n) continue;
      var AL = "AAABCDEEEEFGHIIJLLMNNOOPRRSSSTTUUVZ";
      for (var i = 0; i < g.length; i++) if (!g[i]) g[i] = AL.charAt(R(0, AL.length - 1));
      W.sort(function (a, b) { return a.w < b.w ? -1 : 1; });
      W.forEach(function (x, k) { x.col = MWC[k % MWC.length]; });
      return { v: "jmm", jg: "🔍 Les mots mêlés", lv: lv, size: size, g: g, W: W, start: -1, hint: -1 };
    }
  }
  function mmClick(s, i) {
    if (s.win) return;
    if (s.start < 0) { s.start = i; s.hint = -1; A.render(); return; }
    if (s.start === i) { s.start = -1; A.render(); return; }
    var N = s.size, r0 = Math.floor(s.start / N), c0 = s.start % N, r1 = Math.floor(i / N), c1 = i % N, dr = r1 - r0, dc = c1 - c0;
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) { A.toast("Un mot est toujours en ligne droite 😉"); s.start = -1; A.render(); return; }
    var len = Math.max(Math.abs(dr), Math.abs(dc)) + 1, cells = [];
    for (var j = 0; j < len; j++) cells.push((r0 + sgn(dr) * j) * N + c0 + sgn(dc) * j);
    var key = cells.join(), rev = cells.slice().reverse().join(), hit = null;
    s.W.forEach(function (x) { if (!x.found && (x.cells.join() === key || x.cells.join() === rev)) hit = x; });
    s.start = -1;
    if (hit) {
      hit.found = true;
      if (s.W.every(function (x) { return x.found; })) { s.win = true; A.render(); A.confetti(); return; }
      A.toast("✅ " + hit.w + " !");
    } else A.toast("Ce n'est pas un mot de la liste… essaie encore !");
    A.render();
  }

  /* =====================================================================
     Réglage des joueurs (jeu de l'oie, 5 dés, memory)
     ===================================================================== */
  var OT = [{ n: "Personne", i: "➖" }, { n: "Graine de star", i: "🌟", lv: 1 }, { n: "L'Artiste", i: "🎨", lv: 2 }, { n: "Le Tempétueux", i: "⚡", lv: 3 }, { n: "Adulte", i: "🎓", lv: 4 }, { n: "L'ordi", i: "🤖", ai: true }];
  var PT = [{ n: "Personne", i: "➖" }, { n: "Joueur", i: "🙂" }, { n: "L'ordi", i: "🤖", ai: true }];
  var SETUP = {
    oie: { title: "🦢 Le jeu de l'oie", types: OT, def: [2, 3, 5, 0], sub: "Lance le dé et avance jusqu'à la case 40. Attention aux cases spéciales !<br>Sur les cases ⭐, une question de ton niveau : bonne réponse = 2 cases de plus." },
    dx: { title: "🎲 Les 5 dés", types: PT, def: [1, 2, 0, 0], sub: "Lance les 5 dés jusqu'à 3 fois, garde ceux que tu veux, puis choisis une ligne de la feuille de points.<br>13 tours : celui qui a le plus de points gagne !" },
    me: { title: "🃏 Le memory", types: PT, def: [1, 1, 0, 0], sub: "Retourne 2 cartes. Si elles sont pareilles, tu gagnes la paire et tu rejoues !", opt: [8, 12, 15], optName: "Nombre de paires" }
  };
  function plSet(game) {
    var c = H.cfg(), G = SETUP[game], saved = (c.pl || {})[game];
    return { v: "jxset", jg: G.title, game: game, ty: (saved ? saved.ty : G.def).slice(), opt: saved ? saved.opt : G.opt ? G.opt[1] : 0 };
  }
  function plStart(s) {
    var G = SETUP[s.game], P = [], cnt = {}, seen = {};
    s.ty.forEach(function (t) { if (t) cnt[t] = (cnt[t] || 0) + 1; });
    s.ty.forEach(function (t, i) {
      if (!t) return;
      var T = G.types[t];
      seen[t] = (seen[t] || 0) + 1;
      var name = T.n === "Joueur" ? "Joueur " + (i + 1) : T.n + (cnt[t] > 1 ? " " + seen[t] : "");
      P.push({ name: name, icon: T.i, col: PCOL[i], lv: T.lv || 0, ai: !!T.ai, slot: i });
    });
    if (P.length < (s.game === "dx" ? 1 : 2)) { A.toast(s.game === "dx" ? "Choisis au moins un joueur 🙂" : "Il faut au moins 2 joueurs 🙂"); return null; }
    if (!P.some(function (p) { return !p.ai; })) { A.toast("Il faut au moins un joueur qui n'est pas l'ordi 🙂"); return null; }
    var c = H.cfg(); c.pl = c.pl || {}; c.pl[s.game] = { ty: s.ty.slice(), opt: s.opt }; A.save();
    return P;
  }

  /* =====================================================================
     Le jeu de l'oie (40 cases)
     ===================================================================== */
  var PAWN = ["🦊", "🐼", "🐸", "🐯"], OEND = 40;
  var OIE = {
    3: ["🚀", "Fusée ! Avance de 3 cases.", 3], 7: ["⭐", "Question bonus !", "q"], 10: ["🐌", "Escargot… recule de 2 cases.", -2],
    12: ["🌉", "Le pont ! Va directement à la case 19.", "=19"], 15: ["⭐", "Question bonus !", "q"], 17: ["💤", "Petite sieste : tu passes ton prochain tour.", "zz"],
    20: ["🎁", "Cadeau : relance le dé !", "re"], 23: ["⭐", "Question bonus !", "q"], 26: ["🚀", "Fusée ! Avance de 3 cases.", 3],
    29: ["🌀", "Tourbillon ! Recule de 5 cases.", -5], 31: ["⭐", "Question bonus !", "q"], 33: ["💤", "Petite sieste : tu passes ton prochain tour.", "zz"],
    35: ["🐌", "Escargot… recule de 2 cases.", -2], 37: ["⭐", "Question bonus !", "q"], 38: ["🎁", "Cadeau : relance le dé !", "re"]
  };
  function oCell(n) { var r = Math.floor((n - 1) / 8), k = (n - 1) % 8; return [r, r % 2 ? 7 - k : k]; }
  function oiStart(s) {
    var P = plStart(s);
    if (!P) return;
    P.forEach(function (p, i) { p.pos = 0; p.zz = false; p.pawn = PAWN[p.slot]; });
    var st = { v: "joi", jg: "🦢 Le jeu de l'oie", P: P, t: 0, die: 0, ph: "roll", seen: {}, msg: "Le premier arrivé à la case 40 a gagné !" };
    A.go(st);
    if (P[0].ai) later(st, 900, function () { oiRoll(st); });
  }
  function oiRoll(s) {
    if (s.ph !== "roll") return;
    s.ph = "rolling"; s.msg = "";
    var k = 0;
    (function spin() {
      if (S() !== s) return;
      var n; do { n = R(1, 6); } while (n === s.die);
      s.die = n; A.render();
      if (++k < 8) setTimeout(spin, 70); else oiWalk(s, s.die);
    })();
  }
  function oiWalk(s, n) {
    var p = s.P[s.t];
    s.ph = "anim"; A.set(s);
    (function step() {
      if (S() !== s) return;
      p.pos++; n--; A.render();
      if (n > 0 && p.pos < OEND) setTimeout(step, 260); else later(s, 350, function () { oiLand(s); });
    })();
  }
  function oiWin(s) { s.ph = "end"; s.win = s.t; s.msg = ""; A.set(s); A.confetti(); }
  function oiLand(s) {
    var p = s.P[s.t], e = OIE[p.pos];
    if (p.pos >= OEND) { oiWin(s); return; }
    if (!e) { oiNext(s, false); return; }
    s.msg = e[0] + " " + e[1];
    if (e[2] === "q") {
      if (p.ai) {
        var ok = Math.random() < 0.7;
        s.msg += "<br>🤖 L'ordi " + (ok ? "trouve la réponse : +2 cases !" : "se trompe…");
        s.ph = "wait"; A.set(s);
        later(s, 1600, function () { if (ok) { p.pos = Math.min(OEND, p.pos + 2); if (p.pos >= OEND) { oiWin(s); return; } } oiNext(s, false); });
        return;
      }
      s.ph = "q"; s.q = H.qFor(p.lv, s.seen); s.fb = null; s.tried = [];
      A.set(s); H.qsay(s.q);
      return;
    }
    s.ph = "wait"; A.set(s);
    later(s, 1500, function () {
      if (typeof e[2] === "number") p.pos = Math.max(0, Math.min(OEND, p.pos + e[2]));
      else if (e[2].charAt(0) === "=") p.pos = +e[2].slice(1);
      else if (e[2] === "zz") p.zz = true;
      if (p.pos >= OEND) { oiWin(s); return; }
      oiNext(s, e[2] === "re");
    });
  }
  function oiAnswer(s, i) {
    var q = s.q, p = s.P[s.t];
    if (s.fb || i >= q.choices.length || s.tried.indexOf(i) >= 0) return;
    var ok = i === q.answer;
    if (!ok && q.kid && !s.tried.length) { s.tried.push(i); A.render(); KSAY.play([KSAY.oops()]); return; }
    s.fb = ok ? "ok" : "ko";
    if (ok) p.pos = Math.min(OEND, p.pos + 2);
    A.set(s);
    if (q.kid) KSAY.play(ok ? (q.after || []).concat([KSAY.praise()]) : q.after || []);
  }
  function oiNext(s, again) {
    if (again) s.msg = (s.msg ? s.msg + "<br>" : "") + "🎲 " + s.P[s.t].name + " rejoue !";
    else {
      s.t = (s.t + 1) % s.P.length;
      var p = s.P[s.t];
      if (p.zz) {
        p.zz = false; s.ph = "wait"; s.msg = "💤 " + p.name + " fait la sieste et passe son tour.";
        A.set(s); later(s, 1600, function () { oiNext(s, false); });
        return;
      }
    }
    s.ph = "roll"; s.q = null; A.set(s);
    if (s.P[s.t].ai) later(s, 1000, function () { oiRoll(s); });
  }

  /* =====================================================================
     Les 5 dés
     ===================================================================== */
  var DX = [
    { id: "1", n: "Les 1", f: 1 }, { id: "2", n: "Les 2", f: 2 }, { id: "3", n: "Les 3", f: 3 }, { id: "4", n: "Les 4", f: 4 }, { id: "5", n: "Les 5", f: 5 }, { id: "6", n: "Les 6", f: 6 },
    { id: "br", n: "Brelan", d: "3 pareils" }, { id: "ca", n: "Carré", d: "4 pareils" }, { id: "fu", n: "Full", d: "3 + 2 = 25" }, { id: "ps", n: "Petite suite", d: "4 qui se suivent = 30" },
    { id: "gs", n: "Grande suite", d: "5 qui se suivent = 40" }, { id: "c5", n: "5 pareils", d: "= 50" }, { id: "ch", n: "Chance", d: "le total" }
  ];
  var DXW = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, br: 7, ca: 5, fu: 8, ps: 9, gs: 10, c5: 4, ch: 12 };
  function dxCounts(d) { var c = [0, 0, 0, 0, 0, 0, 0]; d.forEach(function (x) { c[x]++; }); return c; }
  function dxScore(id, d) {
    var c = dxCounts(d), sum = d.reduce(function (a, b) { return a + b; }, 0), mx = Math.max.apply(null, c), str = "";
    for (var f = 1; f <= 6; f++) str += c[f] ? "1" : "0";
    if (/^[1-6]$/.test(id)) return c[+id] * +id;
    if (id === "br") return mx >= 3 ? sum : 0;
    if (id === "ca") return mx >= 4 ? sum : 0;
    if (id === "fu") return mx === 5 || (c.indexOf(3) > 0 && c.indexOf(2) > 0) ? 25 : 0;
    if (id === "ps") return /1111/.test(str) ? 30 : 0;
    if (id === "gs") return /11111/.test(str) ? 40 : 0;
    if (id === "c5") return mx === 5 ? 50 : 0;
    return sum;
  }
  function dxUp(p) { var u = 0; for (var f = 1; f <= 6; f++) u += p.sc[f] || 0; return u; }
  function dxTotal(p) { var t = 0; for (var k in p.sc) t += p.sc[k]; return t + (dxUp(p) >= 63 ? 35 : 0); }
  function dxStart(s) {
    var P = plStart(s);
    if (!P) return;
    P.forEach(function (p) { p.sc = {}; });
    var st = { v: "jdx", jg: "🎲 Les 5 dés", P: P, t: 0, round: 0, dice: [1, 2, 3, 4, 5], hold: fill(5, false), rolls: 0, msg: "" };
    A.go(st);
    dxAIgo(st);
  }
  function dxRoll(s, done) {
    if (s.rolls >= 3 || s.busy) return;
    s.busy = true; s.rolls++;
    var k = 0;
    (function spin() {
      if (S() !== s) return;
      for (var i = 0; i < 5; i++) if (!s.hold[i]) s.dice[i] = R(1, 6);
      A.render();
      if (++k < 7) setTimeout(spin, 70);
      else { s.busy = false; if (s.rolls >= 3 && !s.P[s.t].ai) A.focus(null); A.render(); if (done) done(); }
    })();
  }
  function dxChoose(s, id) {
    var p = s.P[s.t];
    if (!s.rolls || s.busy || p.sc[id] !== undefined) return;
    var v = dxScore(id, s.dice), cat = DX.filter(function (c) { return c.id === id; })[0];
    p.sc[id] = v;
    s.msg = p.name + " marque " + v + " point" + (v > 1 ? "s" : "") + " en « " + cat.n + " »" + (id === "c5" && v ? " 🎉" : "");
    s.t++;
    if (s.t >= s.P.length) { s.t = 0; s.round++; }
    s.rolls = 0; s.hold = fill(5, false);
    if (s.round >= DX.length) { s.over = true; A.set(s); A.confetti(); return; }
    A.set(s);
    dxAIgo(s);
  }
  function dxAIgo(s) {
    if (s.over || !s.P[s.t].ai) return;
    later(s, 900, function () { dxRoll(s, function () { later(s, 800, function () { dxAIthink(s); }); }); });
  }
  function dxAIthink(s) {
    var p = s.P[s.t], d = s.dice, c = dxCounts(d), open = function (id) { return p.sc[id] === undefined; };
    var best = dxBestCat(p, d);
    var done = s.rolls >= 3 || (open("c5") && dxScore("c5", d)) || (open("gs") && dxScore("gs", d)) || (open("fu") && dxScore("fu", d) && best.id === "fu");
    if (done) { dxChoose(s, best.id); return; }
    // on garde : une suite si on peut, sinon la valeur la plus fréquente
    var uniq = [], f, str = "";
    for (f = 1; f <= 6; f++) str += c[f] ? "1" : "0";
    var m = /1111/.exec(str);
    s.hold = fill(5, false);
    if (m && (open("gs") || open("ps"))) {
      var used = {};
      d.forEach(function (x, i) { if (x - 1 >= m.index && x - 1 < m.index + 4 && !used[x]) { s.hold[i] = true; used[x] = 1; } });
    } else {
      var bf = 6;
      for (f = 6; f >= 1; f--) if (c[f] > c[bf]) bf = f;
      d.forEach(function (x, i) { if (x === bf) s.hold[i] = true; });
    }
    A.render();
    later(s, 800, function () { dxRoll(s, function () { later(s, 800, function () { dxAIthink(s); }); }); });
  }
  function dxBestCat(p, d) {
    var best = null, bv = -1e9, c = dxCounts(d);
    DX.forEach(function (cat) {
      if (p.sc[cat.id] !== undefined) return;
      var sc = dxScore(cat.id, d), v = sc;
      if (cat.f) v = sc + (c[cat.f] >= 3 ? 10 : c[cat.f] <= 1 ? -6 : 0);
      if (cat.id === "ch") v = sc - 12;
      if (!sc) v = -DXW[cat.id];
      if (v > bv) { bv = v; best = cat; }
    });
    return best;
  }

  /* =====================================================================
     Memory à plusieurs
     ===================================================================== */
  function meStart(s) {
    var P = plStart(s);
    if (!P) return;
    P.forEach(function (p) { p.sc = 0; });
    var em = shuffle(KIDS.data.stickers).slice(0, s.opt), cards = shuffle(em.concat(em)).map(function (e) { return { e: e, open: false, done: false }; });
    var st = { v: "jme", jg: "🃏 Le memory", P: P, t: 0, cards: cards, first: -1, mem: {}, cols: s.opt === 8 ? 4 : 6, msg: "" };
    A.go(st);
    meAI(st);
  }
  function meFlip(s, i) {
    var c = s.cards[i];
    if (s.lock || c.open || c.done) return;
    c.open = true;
    if (Math.random() < 0.75) s.mem[i] = c.e;
    if (s.first < 0) { s.first = i; A.render(); return; }
    var a = s.cards[s.first], p = s.P[s.t];
    s.first = -1;
    if (a.e === c.e) {
      a.done = c.done = true; a.by = c.by = p.col; p.sc++;
      delete s.mem[i];
      s.msg = "✨ " + p.name + " trouve une paire et rejoue !";
      if (s.cards.every(function (x) { return x.done; })) { s.over = true; s.msg = ""; A.set(s); A.confetti(); return; }
      A.render(); meAI(s);
    } else {
      s.lock = true; s.msg = "Pas pareil…"; A.render();
      later(s, 1400, function () {
        a.open = c.open = false; s.lock = false;
        s.t = (s.t + 1) % s.P.length;
        s.msg = "À " + s.P[s.t].name + " !";
        A.set(s); meAI(s);
      });
    }
  }
  function meAI(s) {
    if (s.over || !s.P[s.t].ai) return;
    s.lock = true;
    var pickOne = function (avoid) {
      var known = {}, i, pair = null, free = [], unk = [];
      for (i = 0; i < s.cards.length; i++) {
        var c = s.cards[i];
        if (c.done || i === avoid) continue;
        free.push(i);
        if (s.mem[i] === undefined) unk.push(i);
        else if (!c.open) { if (known[s.mem[i]] !== undefined && pair === null) pair = [known[s.mem[i]], i]; known[s.mem[i]] = i; }
      }
      if (avoid >= 0) { var e = s.cards[avoid].e; for (i = 0; i < free.length; i++) if (s.mem[free[i]] === e) return free[i]; }
      else if (pair) return pair[0];
      return unk.length ? pick(unk) : pick(free);
    };
    later(s, 900, function () {
      s.lock = false; meFlip(s, pickOne(-1)); s.lock = true;
      later(s, 900, function () { s.lock = false; meFlip(s, pickOne(s.first)); });
    });
  }

  /* =====================================================================
     Écrans
     ===================================================================== */
  var views = {
    jtset: function () { return menuView("❌ Le morpion", "Aligne 3 croix ou 3 ronds : en ligne, en colonne ou en diagonale.", [["👥 À deux joueurs", "jtgo|0"], ["🤖 Contre l'ordi · 🙂 facile", "jtgo|1"], ["🤖 Contre l'ordi · 😈 imbattable", "jtgo|2"]]); },
    jt: function () {
      var s = S(), names = duoNames(s.mode, "Croix", "Rond"), h = '<div class="j4wrap"><div class="jtb">';
      for (var i = 0; i < 9; i++) h += btn(s.b[i] ? mark(s.b[i]) : "", "jtp|" + i, { cls: "jtc" + (s.line && s.line.indexOf(i) >= 0 ? " w" : ""), k: "t" + i, def: !s.over && i === 4 });
      return h + "</div>" + duoSide(s, names, TC, s.over ? winMsg(s, names, s.wp) : turnMsg(s, names, TC), "jtagain") + "</div>";
    },
    jrset: function () { return menuView("⚫ Reversi", "Pose un pion pour encadrer ceux de l'autre : ils changent de couleur !<br>À la fin, celui qui a le plus de pions gagne.", [["👥 À deux joueurs", "jrgo|0"], ["🤖 Contre l'ordi · 🙂 facile", "jrgo|1"], ["🤖 Contre l'ordi · 😈 fort", "jrgo|2"]]); },
    jr: function () {
      var s = S(), names = duoNames(s.mode, "Noir", "Blanc"), human = !s.over && !(s.mode && s.turn === 2), legal = human ? rMoves(s.b, s.turn) : [], h = '<div class="j4wrap"><div class="jrb">';
      for (var i = 0; i < 64; i++) {
        var v = s.b[i], inner = v ? '<i style="background:' + RC[v - 1] + '"></i>' : legal.indexOf(i) >= 0 ? '<u style="background:' + RC[s.turn - 1] + '"></u>' : "";
        h += btn(inner, "jrp|" + i, { cls: "jrc" + (i === s.last ? " last" : ""), k: "r" + i, def: human && i === legal[0] });
      }
      var count = '<div class="jrcount">' + dot(RC[0]) + rCount(s.b, 1) + " &nbsp; " + dot(RC[1]) + rCount(s.b, 2) + "</div>";
      return h + "</div>" + duoSide(s, names, RC, (s.over ? winMsg(s, names, s.wp) : turnMsg(s, names, RC)), "jragain", count + (s.msg ? '<div class="jmsg">' + s.msg + "</div>" : "")) + "</div>";
    },
    jdaset: function () { return menuView("🏁 Les dames", "Les pions avancent en diagonale. Saute par-dessus un pion adverse pour le prendre : la prise est obligatoire !<br>Un pion qui arrive au bout devient une dame (elle va dans tous les sens).", [["👥 À deux joueurs", "jdago|0"], ["🤖 Contre l'ordi · 🙂 facile", "jdago|1"], ["🤖 Contre l'ordi · 😈 fort", "jdago|2"]]); },
    jda: function () {
      var s = S(), names = duoNames(s.mode, "Blancs", "Noirs"), vb = s.b.slice(), gone = [], targets = [], movable = {}, human = !s.over && !(s.mode && s.turn === 2);
      if (s.part.length > 1) {
        vb[s.part[s.part.length - 1]] = vb[s.part[0]]; vb[s.part[0]] = 0;
        var m0 = s.ms.filter(function (m) { return prefix(m.path, s.part); })[0];
        if (m0) gone = m0.caps.slice(0, s.part.length - 1);
      }
      if (human && s.sel >= 0) s.ms.forEach(function (m) { if (prefix(m.path, s.part) && m.path.length > s.part.length) targets.push(m.path[s.part.length]); });
      if (human && s.sel < 0) s.ms.forEach(function (m) { movable[m.path[0]] = 1; });
      var cur = s.part.length ? s.part[s.part.length - 1] : -1, h = '<div class="j4wrap"><div class="jdab">', first = true;
      for (var i = 0; i < 64; i++) {
        var dark = ((i >> 3) + (i & 7)) % 2 === 1, x = vb[i], inner = "";
        if (x) inner = '<i class="' + (dKing(x) ? "king" : "") + (gone.indexOf(i) >= 0 ? " gone" : "") + '" style="background:' + DC[dOwn(x) - 1] + '"></i>';
        else if (targets.indexOf(i) >= 0) inner = "<u></u>";
        var cls = "jdac" + (dark ? " dk" : "") + (i === cur ? " sel" : "") + (movable[i] ? " mv" : "") + (s.last && s.last.indexOf(i) >= 0 ? " last" : "");
        var def = human && ((s.sel >= 0 && targets[0] === i) || (s.sel < 0 && movable[i] && first));
        if (def) first = false;
        h += btn(inner, "jdap|" + i, { cls: cls, k: "d" + i, def: def });
      }
      return h + "</div>" + duoSide(s, names, DC, s.over ? winMsg(s, names, s.wp) : turnMsg(s, names, DC), "jdaagain", s.msg ? '<div class="jmsg">' + s.msg + "</div>" : '<div class="hint">' + U.rc("OK sur un pion pour le choisir,<br>puis OK sur la case où il va.", "Touche un pion pour le choisir,<br>puis la case où il va.") + "</div>") + "</div>";
    },
    jbnset: function () { return menuView("🚢 La bataille navale", "Les bateaux sont cachés sur une grille de 8 × 8. Tire case par case pour les trouver.<br>Touché = on rejoue. Le premier qui coule toute la flotte de l'autre gagne !", [["🤖 Contre l'ordi", "jbngo|1"], ["👥 À deux (les bateaux sont placés au hasard et cachés pour les deux)", "jbngo|2"]]); },
    jbn: function () {
      var s = S(), h = '<div class="jbnwrap">', canShoot = !s.over;
      if (s.mode === 1) {
        h += '<div class="jbcol"><div class="jbt">🚢 Ma flotte <small>' + bLeft(s, 0) + " bateaux à flot</small></div>" + bGrid(s, 0, false, true) + "</div>";
        h += '<div class="jbcol"><div class="jbt">🎯 La flotte de l\'ordi <small>' + bLeft(s, 1) + " bateaux à flot</small></div>" + bGrid(s, 1, canShoot, false) + "</div>";
      } else for (var k = 1; k >= 0; k--) {
        h += '<div class="jbcol' + (s.t === 1 - k && !s.over ? " on" : "") + '"><div class="jbt">🎯 Tirs du joueur ' + (2 - k) + " <small>" + bLeft(s, k) + " bateaux à couler</small></div>" + bGrid(s, k, canShoot && s.t === 1 - k, false) + "</div>";
      }
      h += '</div><div class="jbmsg">' + (s.over ? "🏆 " + (s.mode === 1 ? (s.win === 0 ? "Tu as gagné !" : "L'ordi a gagné…") : "Le joueur " + (s.win + 1) + " a gagné !") : s.msg) + "</div>";
      if (s.over) h += '<div class="bar center">' + btn("🔄 Nouvelle partie", "jbnagain", { def: true }) + "</div>";
      return h;
    },
    jsuset: function () { return menuView("🧩 Sudoku", "Chaque ligne, chaque colonne et chaque carré doit contenir chaque chiffre une seule fois.", [["⭐ 4 × 4 · chiffres de 1 à 4", "jsugo|1"], ["⭐⭐ 6 × 6 · chiffres de 1 à 6", "jsugo|2"], ["⭐⭐⭐ 9 × 9 · facile", "jsugo|3"], ["⭐⭐⭐⭐ 9 × 9 · difficile", "jsugo|4"]]); },
    jsu: function () {
      var s = S(), N = s.N, bad = suBad(s), h = '<div class="j4wrap"><div class="jsub n' + N + '" style="grid-template-columns:repeat(' + N + ',' + { 4: 15, 6: 11.5, 9: 8.4 }[N] + 'vh)">', first = true;
      for (var i = 0; i < N * N; i++) {
        var r = Math.floor(i / N), c = i % N, giv = !!s.puz[i];
        var cls = "jsc" + (giv ? " giv" : "") + (bad[i] ? " bad" : "") + (i === s.sel ? " sel" : "") + (c % s.bc === s.bc - 1 && c < N - 1 ? " br" : "") + (r % s.br === s.br - 1 && r < N - 1 ? " bb" : "");
        var def = !giv && first && !s.win;
        if (def) first = false;
        h += btn(s.val[i] || "", "jsuc|" + i, { cls: cls, k: "s" + i, def: def });
      }
      h += '</div><div class="j4side">';
      if (s.win) h += '<div class="jbig good">🎉 Bravo, grille réussie !</div>' + btn("🔄 Nouvelle grille", "jsunew", { cls: "btn big2", def: true });
      else {
        h += '<div class="jsupad">';
        for (var d = 1; d <= N; d++) h += btn(d, "jsup|" + d, { cls: "btn jkey", k: "p" + d });
        h += btn("⌫", "jsup|0", { cls: "btn jkey", k: "p0" }) + "</div>";
        h += '<div class="hint">' + U.rc("OK sur une case, puis choisis le chiffre.<br>Tu peux aussi taper les chiffres de la télécommande.", "Touche une case, puis choisis le chiffre.") + (Object.keys(bad).length ? '<br><b style="color:var(--bad)">En rouge : un chiffre en double !</b>' : "") + "</div>";
      }
      return h + "</div></div>";
    },
    jcoset: function () { return menuView("🔐 Le code secret", "L'ordi cache une combinaison de couleurs. À toi de la trouver en " + CMAX + " essais !<br>Après chaque essai : ● = bonne couleur à la bonne place, ○ = bonne couleur mais pas à la bonne place.",
      [[CL[1][3], "jcogo|1"], [CL[2][3], "jcogo|2"], [CL[3][3], "jcogo|3"]]); },
    jco: function () {
      var s = S(), h = '<div class="jcowrap"><div class="jcorows">';
      s.rows.forEach(function (r, i) {
        h += '<div class="jcorow"><span class="jcon">' + (i + 1) + "</span>";
        r.g.forEach(function (c) { h += peg(c); });
        h += '<span class="jcofb">';
        for (var k = 0; k < r.ok; k++) h += '<span class="jfb ok"></span>';
        for (k = 0; k < r.near; k++) h += '<span class="jfb near"></span>';
        h += "</span><small>" + (r.ok ? "● " + r.ok + " bien placé" + (r.ok > 1 ? "s" : "") : "") + (r.ok && r.near ? " · " : "") + (r.near ? "○ " + r.near + " mal placé" + (r.near > 1 ? "s" : "") : "") + (!r.ok && !r.near ? "aucune bonne couleur" : "") + "</small></div>";
      });
      if (!s.rows.length) h += '<div class="hint">Tes essais apparaîtront ici.</div>';
      h += '</div><div class="j4side">';
      if (s.over) {
        h += '<div class="jbig ' + (s.over === "win" ? "good" : "bad") + '">' + (s.over === "win" ? "🎉 Trouvé en " + s.rows.length + " essai" + (s.rows.length > 1 ? "s" : "") + " !" : "Perdu ! Le code était :") + '</div><div class="jcocur">';
        s.code.forEach(function (c) { h += peg(c, "big"); });
        h += "</div>" + btn("🔄 Nouveau code", "jconew", { cls: "btn big2", def: true });
      } else {
        h += '<div class="jbig">Essai ' + (s.rows.length + 1) + " / " + CMAX + '</div><div class="jcocur">';
        s.cur.forEach(function (c, j) { h += btn(peg(c, "big"), "jcos|" + j, { cls: "jslot", k: "s" + j, def: j === 0 }); });
        h += "</div>" + btn("✔ Essayer", "jcot", { cls: "btn ok", k: "try" });
        h += '<div class="hint">' + U.rc("OK sur un pion pour changer sa couleur.", "Touche un pion pour changer sa couleur.") + '</div><div class="jcopal">';
        for (var c = 0; c < s.k; c++) h += peg(c);
        h += "</div>";
      }
      return h + "</div></div>";
    },
    jsnset: function () { return menuView("🐍 Le serpent", "Dirige le serpent " + U.rc("avec les flèches", "avec les flèches à l'écran ou en glissant le doigt") + " et mange les pommes pour grandir.<br>Attention à ne pas te mordre la queue !", [["🐢 Lent · on peut traverser les murs", "jsngo|1"], ["🐇 Moyen · attention aux murs", "jsngo|2"], ["🚀 Rapide · attention aux murs", "jsngo|3"]]); },
    jsn: function () {
      var s = S(), h = '<div class="j4wrap"><canvas id="jsnc" width="' + SW * CS + '" height="' + SHH * CS + '"></canvas><div class="jsnside"><div class="jsnsc">🍎 <b id="jsnsc">' + s.sc + "</b></div><div class=\"sub\">Record : " + Math.max(snBest(s), s.sc) + "</div>";
      var tip = U.rc('<div class="hint">Flèches ou chiffres <b>2 4 6 8</b> pour tourner.<br>Avec le pointeur : les boutons ci-dessous.</div>', "");
      if (s.ph === "ready") h += btn("▶ Commencer", "jsnrun", { cls: "btn big2", def: true }) + tip;
      else if (s.ph === "pause") h += '<div class="jbig">⏸ Pause</div>' + btn("▶ Reprendre", "jsnrun", { cls: "btn big2", def: true });
      else if (s.ph === "over") h += '<div class="jbig bad">💥 Aïe !</div>' + (s.rec && s.sc ? '<div class="jbig good">🏆 Nouveau record !</div>' : "") + btn("🔄 Rejouer", "jsnagain", { cls: "btn big2", def: true });
      else h += tip + '<div class="f def" data-a="jsnpause" data-k="run"></div>';
      if (s.ph !== "over") {
        h += '<div class="jsnpad"><i></i>' + btn("▲", "jsnd|1", { cls: "btn jsnk" }) + "<i></i>" + btn("◀", "jsnd|0", { cls: "btn jsnk" }) +
          (s.ph === "run" ? btn("⏸", "jsnpause", { cls: "btn jsnk" }) : "<i></i>") + btn("▶", "jsnd|2", { cls: "btn jsnk" }) + "<i></i>" + btn("▼", "jsnd|3", { cls: "btn jsnk" }) + "<i></i></div>";
      }
      setTimeout(function () { if (S() === s) snDraw(s); }, 0);
      return h + "</div></div>";
    },
    jmmset: function () { return menuView("🔍 Les mots mêlés", "Retrouve les mots cachés dans la grille.<br>" + U.rc("<b>OK</b> sur la première lettre, puis <b>OK</b> sur la dernière lettre du mot.", "Touche la première lettre, puis la dernière lettre du mot."), [["⭐ Facile · 8 × 8, mots → et ↓", "jmmgo|1"], ["⭐⭐ Moyen · 10 × 10, aussi en diagonale", "jmmgo|2"], ["⭐⭐⭐ Difficile · 12 × 12, dans tous les sens", "jmmgo|3"]]); },
    jmm: function () {
      var s = S(), N = s.size, own = {}, h;
      s.W.forEach(function (w) { if (w.found) w.cells.forEach(function (c) { own[c] = w.col; }); });
      h = '<div class="j4wrap"><div class="jmmg s' + N + '" style="grid-template-columns:repeat(' + N + ',' + { 8: 9, 10: 7.4, 12: 6.3 }[N] + 'vh)">';
      for (var i = 0; i < N * N; i++) {
        h += '<div class="f jmmc' + (i === s.start ? " sel" : "") + (i === s.hint ? " hint" : "") + (i === Math.floor(N * N / 2) && !s.win ? " def" : "") + '" data-a="jmmc|' + i + '" data-k="m' + i + '"' + (own[i] ? ' style="background:' + own[i] + ';color:#1a1a1a"' : "") + ">" + s.g[i] + "</div>";
      }
      h += '</div><div class="j4side"><div class="jmmw">';
      s.W.forEach(function (w) { h += '<span class="' + (w.found ? "ok" : "") + '"' + (w.found ? ' style="background:' + w.col + '"' : "") + ">" + w.w + "</span>"; });
      h += "</div>";
      if (s.win) h += '<div class="jbig good">🎉 Tous les mots sont trouvés !</div>' + btn("🔄 Nouvelle grille", "jmmnew", { cls: "btn big2", def: true });
      else h += '<div class="hint">' + (s.start >= 0 ? U.rc("Maintenant, <b>OK</b> sur la dernière lettre du mot.", "Maintenant, touche la dernière lettre du mot.") : U.rc("<b>OK</b> sur la première lettre d'un mot.", "Touche la première lettre d'un mot.")) + "</div>" + btn("💡 Un indice", "jmmhint", { k: "hint" });
      return h + "</div></div>";
    },

    jxset: function () {
      var s = S(), G = SETUP[s.game], h = '<div class="hero"><h1>' + G.title + '</h1><div class="sub">' + G.sub + "<br>" + U.rc("<b>OK</b> sur une ligne pour changer le joueur.", "Touche une ligne pour changer le joueur.") + '</div><div class="jset">';
      s.ty.forEach(function (t, i) {
        var T = G.types[t];
        h += btn('<span class="jnum" style="background:' + PCOL[i] + '">' + (i + 1) + "</span>" + T.i + " " + T.n, "jxpl|" + i, { cls: "btn jrow" + (t ? "" : " off"), def: i === 0, k: "pl" + i });
      });
      if (G.opt) h += btn("🔁 " + G.optName + " : <b>" + s.opt + "</b>", "jxopt", { cls: "btn jrow", k: "opt" });
      return h + '</div><div class="bar center">' + btn("▶ C'est parti !", "jxgo", { cls: "btn big2 ok", k: "go" }) + "</div></div>";
    },
    joi: function () {
      var s = S(), p = s.P[s.t], h = '<div class="jpwrap"><div class="joleft"><div class="jostart">🚩 Départ ';
      s.P.forEach(function (pl) { if (!pl.pos) h += '<span class="jopawn" style="background:' + pl.col + '">' + pl.pawn + "</span>"; });
      h += '</div><div class="job">';
      for (var n = 1; n <= OEND; n++) {
        var rc = oCell(n), e = OIE[n];
        h += '<div class="joc' + (e ? " sp" : "") + (n === OEND ? " end" : "") + '" style="grid-row:' + (rc[0] + 1) + ";grid-column:" + (rc[1] + 1) + '"><span class="jon">' + n + "</span>" + (n === OEND ? "🏁" : e ? e[0] : "") + '<div class="jops">';
        s.P.forEach(function (pl, i) { if (pl.pos === n) h += '<span class="jopawn' + (i === s.t ? " on" : "") + '" style="background:' + pl.col + '">' + pl.pawn + "</span>"; });
        h += "</div></div>";
      }
      h += "</div>";
      if (s.ph === "q") {
        var q = s.q;
        h += '<div class="joq' + (q.kid ? " jkid" : "") + '"><div class="qtag">⭐ Question pour ' + p.name + (q.tag ? " · " + q.tag : "") + "</div>" + q.text;
        if (s.fb) h += '<div class="fb ' + (s.fb === "ok" ? "good" : "bad") + '">' + (s.fb === "ok" ? "✅ Bravo ! +2 cases" : "❌ Raté !") + "</div>" + (s.fb === "ko" ? '<div class="ans">La bonne réponse : <b class="jans">' + q.choices[q.answer] + "</b></div>" : "");
        h += "</div>";
      }
      h += '</div><div class="jpside">';
      if (s.ph === "end") h += '<div class="jbig" style="color:' + s.P[s.win].col + '">🏆 ' + s.P[s.win].name + " a gagné !</div>";
      else h += '<div class="jbig" style="color:' + p.col + '">' + p.pawn + " Au tour de " + p.name + "</div>";
      if (s.ph === "q") {
        if (s.fb) h += btn("Continuer ▶", "joinext", { cls: "btn big2", def: true });
        else {
          h += '<div class="choices">';
          s.q.choices.forEach(function (c, i) { h += btn('<span class="kb ' + H.KEYCOL[i] + '"></span>' + c, "joa|" + i, { cls: "btn choice" + (s.tried.indexOf(i) >= 0 ? " nope" : ""), def: i === 0, k: "c" + i }); });
          h += "</div>" + (s.q.kid || s.q.sayQ ? btn("🔊", "joisay", { cls: "btn" }) : "");
        }
      } else if (s.ph === "roll" && !p.ai) h += btn(H.dice(s.die) + "<span>Lancer le dé</span>", "joiroll", { cls: "btn jdie", def: true, k: "die" });
      else if (s.ph !== "end") h += '<div class="f jdie' + (s.ph === "rolling" ? " spin" : "") + ' def" data-a="jpnop" data-k="die">' + H.dice(s.die) + "<span>" + (s.ph === "rolling" ? "…" : p.ai && s.ph === "roll" ? "L'ordi lance…" : s.die ? p.name + " a fait " + s.die : "") + "</span></div>";
      if (s.ph !== "q") h += '<div class="jmsg">' + (s.msg || "") + "</div>";
      if (s.ph === "end") h += '<div class="bar center">' + btn("⚙ Rejouer", "back", { def: true }) + "</div>";
      return h + "</div></div>";
    },
    jdx: function () {
      var s = S(), p = s.P[s.t], human = !s.over && !p.ai, h = '<div class="jdxwrap"><div class="jdxleft">';
      h += '<div class="jbig" style="color:' + (s.over ? "var(--accent)" : p.col) + '">' + (s.over ? dxEnd(s) : p.icon + " " + p.name + " <small>· tour " + (s.round + 1) + " / " + DX.length + "</small>") + "</div>";
      if (!s.over) {
        h += '<div class="jdxd">';
        for (var i = 0; i < 5; i++) {
          var inner = H.dice(s.dice[i]) + '<span class="jhold">' + (s.hold[i] ? "🔒 gardé" : "&nbsp;") + "</span>";
          if (human && s.rolls > 0 && s.rolls < 3) h += btn(inner, "jdxh|" + i, { cls: "jdxdie" + (s.hold[i] ? " held" : ""), k: "d" + i });
          else h += '<div class="jdxdie' + (s.hold[i] ? " held" : "") + (s.rolls ? "" : " off") + '">' + inner + "</div>";
        }
        h += "</div>";
        if (human && s.rolls < 3) h += btn("🎲 Lancer les dés <small>(" + (3 - s.rolls) + " restant" + (3 - s.rolls > 1 ? "s" : "") + ")</small>", "jdxr", { cls: "btn big2", k: "roll", def: true });
        else if (!human) h += '<div class="f def jdxwait" data-a="jpnop" data-k="roll">🤖 L\'ordi joue…</div>';
        h += '<div class="hint">' + (human ? (s.rolls === 0 ? "Lance les dés !" : s.rolls < 3 ? U.rc("OK sur", "Touche") + " un dé pour le garder, puis relance.<br>Ou choisis une ligne dans la feuille de points →" : "Choisis une ligne dans la feuille de points →") : "") + "</div>";
      } else h += '<div class="bar center">' + btn("🔄 Rejouer", "back", { def: true }) + "</div>";
      h += '<div class="jmsg">' + (s.msg || "") + '</div></div><table class="jdxt"><tr><th></th>';
      s.P.forEach(function (pl, j) { h += '<th style="color:' + pl.col + '"' + (j === s.t && !s.over ? ' class="on"' : "") + ">" + pl.icon + "<br>" + pl.name + "</th>"; });
      h += "</tr>";
      var row = function (label, f, cls) { h += '<tr class="' + (cls || "") + '"><td class="jdxn">' + label + "</td>"; s.P.forEach(function (pl, j) { h += f(pl, j); }); h += "</tr>"; };
      var firstOpen = null;
      DX.forEach(function (cat) { if (!firstOpen && p.sc[cat.id] === undefined) firstOpen = cat.id; });
      DX.forEach(function (cat, ci) {
        row(cat.n + (cat.d ? " <small>" + cat.d + "</small>" : ""), function (pl, j) {
          var v = pl.sc[cat.id];
          if (v !== undefined) return '<td class="' + (j === s.t && !s.over ? "on" : "") + '">' + v + "</td>";
          if (j === s.t && human && s.rolls > 0 && !s.busy) return "<td>" + btn(String(dxScore(cat.id, s.dice)), "jdxc|" + cat.id, { cls: "jdxpot", k: "c" + cat.id, def: s.rolls >= 3 && cat.id === firstOpen }) + "</td>";
          return '<td class="' + (j === s.t && !s.over ? "on" : "") + '"></td>';
        }, ci === 6 ? "sep" : "");
        if (ci === 5) row("Bonus <small>si 63 ou plus</small>", function (pl, j) { var u = dxUp(pl); return '<td class="' + (j === s.t && !s.over ? "on" : "") + '">' + (u >= 63 ? "35" : "<small>" + u + " / 63</small>") + "</td>"; }, "bonus");
      });
      row("Total", function (pl, j) { return '<td class="' + (j === s.t && !s.over ? "on" : "") + '"><b>' + dxTotal(pl) + "</b></td>"; }, "tot");
      return h + "</table></div>";
    },
    jme: function () {
      var s = S(), p = s.P[s.t], human = !s.over && !p.ai, h = '<div class="jpwrap"><div class="jmeg" style="grid-template-columns:repeat(' + s.cols + ',13vh)">', first = true;
      s.cards.forEach(function (c, i) {
        var up = c.open || c.done, cls = "jmec" + (up ? " up" : "") + (c.done ? " done" : ""), st = c.done ? ' style="border-color:' + c.by + '"' : "";
        if (human && !up && !s.lock) { h += '<div class="f ' + cls + (first ? " def" : "") + '" data-a="jmef|' + i + '" data-k="m' + i + '">🌟</div>'; first = false; }
        else h += '<div class="' + cls + '"' + st + ">" + (up ? c.e : "🌟") + "</div>";
      });
      h += '</div><div class="jpside">';
      if (s.over) {
        var top = Math.max.apply(null, s.P.map(function (x) { return x.sc; })), w = s.P.filter(function (x) { return x.sc === top; });
        h += '<div class="jbig">' + (w.length > 1 ? "🤝 Égalité !" : "🏆 " + w[0].name + " gagne !") + "</div>";
      } else h += '<div class="jbig" style="color:' + p.col + '">' + p.icon + " À " + p.name + " !</div>";
      if (!human && !s.over) h += '<div class="f def" data-a="jpnop" data-k="wait"></div>';
      h += '<div class="jmsg">' + (s.msg || "") + '</div><div class="jplist">';
      s.P.forEach(function (pl, i) { h += '<div class="' + (i === s.t && !s.over ? "on" : "") + '">' + dot(pl.col) + pl.icon + " " + pl.name + "<b>" + pl.sc + " paire" + (pl.sc > 1 ? "s" : "") + "</b></div>"; });
      h += "</div>" + (s.over ? '<div class="bar center">' + btn("🔄 Rejouer", "back", { def: true }) + "</div>" : "");
      return h + "</div></div>";
    }
  };
  function dxEnd(s) {
    var P = s.P.slice().sort(function (a, b) { return dxTotal(b) - dxTotal(a); });
    if (P.length === 1) return "🏁 " + dxTotal(P[0]) + " points !";
    return dxTotal(P[0]) === dxTotal(P[1]) ? "🤝 Égalité !" : "🏆 " + P[0].name + " gagne avec " + dxTotal(P[0]) + " points !";
  }

  /* =====================================================================
     Actions
     ===================================================================== */
  function act(name, arg) {
    var s = S(), n = +arg;
    if (name === "jtgo") { var t0 = tNew(n, 1); A.go(t0); }
    else if (name === "jtp") { if (s.over) act("jtagain"); else if (!s.busy && !(s.mode && s.turn === 2) && tPlay(s, n)) { if (s.over) A.set(s); else A.render(); tKick(s); } }
    else if (name === "jtagain") { var t1 = tNew(s.mode, 3 - s.starter, s.sc); A.set(t1); tKick(t1); }
    else if (name === "jrgo") A.go(rNew(n));
    else if (name === "jrp") {
      if (s.over || s.busy || (s.mode && s.turn === 2)) return true;
      if (!rPlay(s, n)) { A.toast("Tu ne peux pas jouer ici : il faut encadrer des pions de l'autre."); return true; }
      if (s.over) A.set(s); else { A.focus(null); A.render(); }
      rKick(s);
    }
    else if (name === "jragain") A.set(rNew(s.mode, s.sc));
    else if (name === "jdago") A.go(daNew(n));
    else if (name === "jdap") daClick(s, n);
    else if (name === "jdaagain") A.set(daNew(s.mode, s.sc));
    else if (name === "jbngo") A.go(bnNew(n));
    else if (name === "jbnf") { if (!s.over && !s.busy && !(s.mode === 1 && s.t === 1)) bnFire(s, n); }
    else if (name === "jbnagain") A.set(bnNew(s.mode));
    else if (name === "jsugo") A.go(suNew(n));
    else if (name === "jsunew") A.set(suNew(s.lv));
    else if (name === "jsuc") { if (s.puz[n]) { A.toast("Ce chiffre est donné au départ"); return true; } s.sel = n; A.focus("p1"); A.render(); }
    else if (name === "jsup") { if (s.sel < 0) { A.toast("Choisis d'abord une case 🙂"); return true; } var i = s.sel; A.focus("s" + i); suSet(s, i, n); }
    else if (name === "jcogo") A.go(coNew(n));
    else if (name === "jconew") A.set(coNew(s.lv));
    else if (name === "jcos") { s.cur[n] = (s.cur[n] + 1) % s.k; A.render(); }
    else if (name === "jcot") coTry(s);
    else if (name === "jsngo") A.go(snNew(n));
    else if (name === "jsnrun") snGo(s);
    else if (name === "jsnd") { if (s.ph === "run" || s.ph === "ready") snDir(s, [[-1, 0], [0, -1], [1, 0], [0, 1]][n]); }
    else if (name === "jsnpause") { if (s.ph === "run") { s.ph = "pause"; A.set(s); } }
    else if (name === "jsnagain") A.set(snNew(s.lv));
    else if (name === "jmmgo") A.go(mmGen(n));
    else if (name === "jmmnew") A.set(mmGen(s.lv));
    else if (name === "jmmc") mmClick(s, n);
    else if (name === "jmmhint") { var w = s.W.filter(function (x) { return !x.found; })[0]; if (w) { s.hint = w.cells[0]; s.start = -1; A.focus("m" + w.cells[0]); A.render(); } }
    else if (name === "jxpl") { s.ty[n] = (s.ty[n] + 1) % SETUP[s.game].types.length; A.render(); }
    else if (name === "jxopt") { var o = SETUP[s.game].opt; s.opt = o[(o.indexOf(s.opt) + 1) % o.length]; A.render(); }
    else if (name === "jxgo") { if (s.game === "oie") oiStart(s); else if (s.game === "dx") dxStart(s); else meStart(s); }
    else if (name === "joiroll") { if (!s.P[s.t].ai) oiRoll(s); }
    else if (name === "joa") oiAnswer(s, n);
    else if (name === "joisay") H.qsay(s.q);
    else if (name === "joinext") { if (s.P[s.t].pos >= OEND) oiWin(s); else oiNext(s, false); }
    else if (name === "jdxr") { if (!s.P[s.t].ai) dxRoll(s); }
    else if (name === "jdxh") { if (s.rolls > 0 && s.rolls < 3 && !s.busy) { s.hold[n] = !s.hold[n]; A.render(); } }
    else if (name === "jdxc") { if (!s.P[s.t].ai) dxChoose(s, arg); }
    else if (name === "jmef") { if (!s.P[s.t].ai) meFlip(s, n); }
    else return false;
    return true;
  }

  // Serpent sur tablette : on peut aussi glisser le doigt
  var tx = null;
  document.addEventListener("touchstart", function (e) { var s = S(); tx = s && s.v === "jsn" && e.touches.length ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    var s = S(), t = e.changedTouches && e.changedTouches[0];
    if (!tx || !t || !s || s.v !== "jsn" || (s.ph !== "run" && s.ph !== "ready")) { tx = null; return; }
    var dx = t.clientX - tx[0], dy = t.clientY - tx[1];
    tx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    snDir(s, Math.abs(dx) > Math.abs(dy) ? [sgn(dx), 0] : [0, sgn(dy)]);
  }, { passive: true });

  function key(k) {
    var s = S(), cur = A.cur() || "";
    if (s.v === "jsn") {
      if (k >= 37 && k <= 40 && (s.ph === "run" || s.ph === "ready")) { snDir(s, [[-1, 0], [0, -1], [1, 0], [0, 1]][k - 37]); return true; }
      var dg = { 50: 1, 98: 1, 52: 0, 100: 0, 54: 2, 102: 2, 56: 3, 104: 3 }[k];
      if (dg !== undefined && (s.ph === "run" || s.ph === "ready")) { snDir(s, [[-1, 0], [0, -1], [1, 0], [0, 1]][dg]); return true; }
      if ((k === 53 || k === 101) && s.ph === "run") { act("jsnpause"); return true; }
      if (k === 13 && s.ph === "run") { act("jsnpause"); return true; }
    }
    if (s.v === "jsu" && /^s\d+$/.test(cur) && ((k >= 48 && k <= 57) || (k >= 96 && k <= 105))) {
      var d = k >= 96 ? k - 96 : k - 48, i = +cur.slice(1);
      if (d <= s.N && !s.puz[i]) { s.sel = i; suSet(s, i, d); }
      return true;
    }
    if (s.v === "joi" && s.ph === "q" && !s.fb && k >= 403 && k <= 406) { oiAnswer(s, k - 403); return true; }
    return false;
  }

  var games = [
    { v: "jsuset", icon: "🧩", name: "Sudoku", cat: 1 },
    { v: "jcoset", icon: "🔐", name: "Le code secret", cat: 1 },
    { v: "jsnset", icon: "🐍", name: "Le serpent", cat: 1 },
    { v: "jmmset", icon: "🔍", name: "Les mots mêlés", cat: 1 },
    { v: "jtset", icon: "❌", name: "Le morpion", cat: 2 },
    { v: "jdaset", icon: "🏁", name: "Les dames", cat: 2 },
    { v: "jbnset", icon: "🚢", name: "La bataille navale", cat: 2 },
    { v: "jrset", icon: "⚫", name: "Reversi", cat: 2 },
    { v: "jxset", icon: "🦢", name: "Le jeu de l'oie", cat: 3, init: function () { return plSet("oie"); } },
    { v: "jxset", icon: "🎲", name: "Les 5 dés", cat: 3, init: function () { return plSet("dx"); } },
    { v: "jxset", icon: "🃏", name: "Le memory", cat: 3, init: function () { return plSet("me"); } }
  ];
  return { games: games, views: views, act: act, key: key, _t: { sdGen: sdGen, sdCount: sdCount, mmGen: mmGen, dMoves: dMoves, dAI: dAI, rAI: rAI, tAI: tAI, bPlace: bPlace, bAI: bAI, dxScore: dxScore } };
};
