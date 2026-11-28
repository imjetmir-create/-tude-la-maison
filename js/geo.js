/* Géographie 5H et 7H (PER romand, canton de Fribourg) : s'orienter, lire un plan, le canton de Fribourg, la Suisse, les cantons, le relief et les eaux */
(function () {
  "use strict";
  var T = window.THEMES = window.THEMES || [];
  var R = U.R, pick = U.pick, shuffle = U.shuffle, big = U.big, f = U.fmt;
  // chaque thème est rangé à la fin de son chapitre (la carte d'aventure reste en ordre)
  function add(grade, chapter, o) {
    o.grade = grade; o.subject = "geo"; o.chapter = chapter;
    var at = -1; T.forEach(function (t, i) { if (t.grade === grade && t.subject === "geo" && t.chapter === chapter) at = i; });
    if (at < 0) T.push(o); else T.splice(at + 1, 0, o);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function rows(a) { return a.map(function (s) { return s.split("|"); }); }
  // Banque de questions : "niveau|question|bonne réponse|pièges|explication"
  function bankQ(B, d, pre) {
    var ok = B.filter(function (r) { var l = +r[0]; return l === d || l === d - 1; }), r = pick(ok.length ? ok : B);
    return U.choice((pre || "") + r[1], r[2], r[3].split(","), { steps: (r[4] ? [r[4]] : []).concat(["Réponse : <b>" + r[2] + "</b>"]) });
  }
  var LET = ["A", "B", "C", "D"];

  /* ===================== Les cartes (dessinées à partir des longitudes et latitudes) ===================== */
  var CH = [[5.96, 46.14], [6.10, 46.14], [6.25, 46.2], [6.3, 46.3], [6.45, 46.38], [6.8, 46.39], [6.79, 46.3], [6.86, 46.24], [6.8, 46.14], [6.93, 46.06], [7.04, 45.93], [7.2, 45.87], [7.45, 45.93],
    [7.66, 45.97], [7.87, 45.92], [8.0, 46.0], [8.1, 46.1], [8.15, 46.18], [8.08, 46.26], [8.3, 46.4], [8.44, 46.46], [8.46, 46.3], [8.6, 46.13], [8.7, 46.1], [8.82, 46.07], [8.8, 45.98], [8.91, 45.92],
    [8.92, 45.83], [9.03, 45.82], [9.08, 45.9], [9.0, 46.03], [9.17, 46.17], [9.28, 46.33], [9.28, 46.5], [9.4, 46.48], [9.46, 46.38], [9.55, 46.3], [9.73, 46.35], [10.0, 46.25], [10.1, 46.23],
    [10.18, 46.25], [10.1, 46.42], [10.05, 46.55], [10.3, 46.55], [10.45, 46.54], [10.49, 46.62], [10.4, 46.7], [10.49, 46.85], [10.4, 46.95], [10.3, 46.92], [10.22, 46.88], [10.1, 46.85], [9.88, 46.92],
    [9.7, 47.0], [9.6, 47.06], [9.48, 47.06], [9.53, 47.27], [9.57, 47.35], [9.67, 47.4], [9.56, 47.5], [9.38, 47.58], [9.18, 47.66], [8.88, 47.66], [8.78, 47.72], [8.8, 47.76], [8.7, 47.8], [8.58, 47.8],
    [8.4, 47.7], [8.45, 47.58], [8.23, 47.62], [7.95, 47.55], [7.69, 47.54], [7.58, 47.59], [7.5, 47.52], [7.42, 47.45], [7.2, 47.5], [7.13, 47.5], [7.0, 47.49], [6.88, 47.38], [7.06, 47.35], [6.95, 47.24],
    [6.7, 47.06], [6.45, 46.95], [6.43, 46.78], [6.13, 46.59], [6.08, 46.42], [6.17, 46.36]];
  var LAKES = {
    "le Léman": [[6.15, 46.21], [6.22, 46.3], [6.35, 46.38], [6.5, 46.46], [6.63, 46.51], [6.78, 46.47], [6.92, 46.4], [6.85, 46.38], [6.75, 46.4], [6.6, 46.4], [6.45, 46.38], [6.33, 46.33], [6.22, 46.24]],
    "le lac de Neuchâtel": [[6.64, 46.78], [6.7, 46.82], [6.85, 46.92], [6.95, 46.99], [7.05, 47.02], [7.08, 46.98], [6.98, 46.91], [6.83, 46.82], [6.68, 46.76]],
    "le lac de Bienne": [[7.08, 47.04], [7.17, 47.12], [7.24, 47.15], [7.26, 47.12], [7.18, 47.07], [7.1, 47.02]],
    "le lac de Morat": [[7.04, 46.92], [7.08, 46.95], [7.14, 46.94], [7.11, 46.9], [7.06, 46.89]],
    "le lac de Thoune": [[7.62, 46.76], [7.68, 46.72], [7.78, 46.67], [7.85, 46.68], [7.8, 46.71], [7.7, 46.75], [7.64, 46.78]],
    "le lac de Brienz": [[7.88, 46.69], [7.95, 46.71], [8.05, 46.76], [8.07, 46.75], [7.98, 46.7], [7.9, 46.67]],
    "le lac des Quatre-Cantons": [[8.28, 47.06], [8.35, 47.03], [8.42, 46.98], [8.48, 47.0], [8.58, 46.98], [8.62, 46.94], [8.6, 46.89], [8.57, 46.94], [8.5, 46.96], [8.4, 46.95], [8.33, 46.99], [8.27, 47.03]],
    "le lac de Zurich": [[8.54, 47.36], [8.62, 47.3], [8.72, 47.23], [8.86, 47.21], [8.84, 47.19], [8.7, 47.21], [8.58, 47.28], [8.52, 47.34]],
    "le lac de Zoug": [[8.47, 47.18], [8.52, 47.17], [8.5, 47.07], [8.46, 47.1]],
    "le lac de Constance": [[8.93, 47.66], [9.05, 47.7], [9.17, 47.66], [9.38, 47.58], [9.52, 47.52], [9.65, 47.48], [9.72, 47.53], [9.6, 47.62], [9.35, 47.7], [9.1, 47.78], [8.95, 47.8], [8.88, 47.74]],
    "le lac Majeur": [[8.7, 46.18], [8.85, 46.17], [8.8, 46.1], [8.72, 46.0], [8.65, 45.9], [8.58, 45.82], [8.55, 45.9], [8.64, 46.05]],
    "le lac de Lugano": [[8.88, 46.02], [8.97, 46.03], [9.07, 46.03], [9.05, 45.99], [8.95, 45.98], [8.9, 45.92], [8.87, 45.97]],
    "le lac de la Gruyère": [[7.08, 46.62], [7.11, 46.66], [7.12, 46.71], [7.1, 46.73], [7.08, 46.69], [7.06, 46.64]]
  };
  var RIVERS = {
    "le Rhône": [[8.38, 46.57], [8.2, 46.47], [7.99, 46.32], [7.6, 46.3], [7.36, 46.23], [7.07, 46.1], [6.95, 46.25], [6.9, 46.38], [6.88, 46.4]],
    "le Rhône (Genève)": [[6.15, 46.21], [6.05, 46.18], [5.97, 46.14]],
    "le Rhin": [[8.7, 46.62], [8.85, 46.7], [9.2, 46.78], [9.53, 46.85], [9.5, 47.1], [9.53, 47.3], [9.6, 47.48]],
    "le Rhin (Bâle)": [[8.86, 47.66], [8.63, 47.68], [8.45, 47.58], [8.23, 47.6], [7.79, 47.55], [7.59, 47.56], [7.55, 47.62]],
    "l'Aar": [[8.33, 46.57], [8.1, 46.73], [8.05, 46.76], [7.88, 46.69], [7.62, 46.77], [7.45, 46.95], [7.27, 47.04], [7.24, 47.15], [7.54, 47.21], [7.9, 47.35], [8.04, 47.39], [8.21, 47.48], [8.23, 47.6]],
    "la Reuss": [[8.57, 46.62], [8.6, 46.8], [8.6, 46.89], [8.31, 47.05], [8.35, 47.2], [8.25, 47.4], [8.22, 47.48]],
    "l'Inn": [[9.69, 46.4], [9.84, 46.5], [10.1, 46.7], [10.3, 46.8], [10.47, 46.88]],
    "le Tessin": [[8.45, 46.48], [8.61, 46.53], [8.8, 46.45], [8.97, 46.36], [9.02, 46.19], [8.85, 46.16]],
    "la Sarine": [[7.3, 46.38], [7.28, 46.47], [7.13, 46.48], [7.08, 46.58], [7.09, 46.66], [7.11, 46.72], [7.16, 46.8], [7.18, 46.88], [7.24, 46.95], [7.27, 47.02]]
  };
  var RIVER_PARTS = { "le Rhône": ["le Rhône", "le Rhône (Genève)"], "le Rhin": ["le Rhin", "le Rhin (Bâle)"] };
  var JURA = [[5.8, 46.2], [6.0, 46.45], [6.3, 46.75], [6.6, 47.05], [6.9, 47.4], [7.2, 47.6], [7.7, 47.65], [8.3, 47.62], [8.42, 47.5], [8.3, 47.45], [7.9, 47.32], [7.55, 47.25], [7.25, 47.12],
    [6.95, 46.92], [6.65, 46.72], [6.35, 46.55], [6.15, 46.35], [6.0, 46.25]];
  var ALPES = [[6.75, 46.4], [6.8, 46.48], [7.05, 46.57], [7.35, 46.7], [7.65, 46.8], [7.95, 46.88], [8.25, 46.98], [8.45, 47.07], [8.75, 47.12], [9.0, 47.18], [9.3, 47.3], [9.6, 47.42], [10.7, 47.4],
    [10.7, 45.7], [5.9, 45.7], [6.6, 45.7]];
  var FR_CANTON = [[6.74, 46.8], [6.82, 46.9], [6.92, 46.93], [7.02, 46.96], [7.12, 46.99], [7.2, 46.96], [7.27, 46.88], [7.36, 46.8], [7.38, 46.7], [7.33, 46.6], [7.25, 46.52], [7.15, 46.45],
    [7.0, 46.45], [6.86, 46.48], [6.8, 46.55], [6.84, 46.63], [6.8, 46.7]];
  var LEFT = ["Neuchâtel", "Soleure", "Lucerne"], LEFT_FR = ["Fribourg", "Châtel-Saint-Denis", "Estavayer", "Romont"];
  var COL = { land: "#efe8cf", plateau: "#d6eab0", jura: "#86c27e", alpes: "#c9a77c", water: "#5aaee8", edge: "#7a5c2e", dot: "#e5484d", text: "#1b1b1b" };

  // o : { fr: carte du canton de Fribourg ; dots: [[lon, lat, texte, couleur]] ; rivers: [noms] (true = toutes) ; hi: rivière en rouge ; lake: lac en rouge ;
  //       regions ; voisins ; marks: [[lon, lat, texte]] (lettres posées sur la carte) }
  function map(o) {
    var box = o.fr ? [6.62, 47.05, 7.5, 46.4] : [5.85, 47.88, 10.6, 45.75], K = o.fr ? 640 : 200, CX = 0.684;
    var W = Math.round((box[2] - box[0]) * CX * K), H = Math.round((box[1] - box[3]) * K);
    function x(p) { return ((p[0] - box[0]) * CX * K).toFixed(1); }
    function y(p) { return ((box[1] - p[1]) * K).toFixed(1); }
    function pts(a) { return a.map(function (p) { return x(p) + "," + y(p); }).join(" "); }
    var fs = o.fr ? 17 : 15, id = "c" + R(1, 1e6);
    var s = '<svg class="gmap" viewBox="0 0 ' + W + " " + H + '" xmlns="http://www.w3.org/2000/svg"><clipPath id="' + id + 'b"><rect width="' + W + '" height="' + H + '"/></clipPath><g clip-path="url(#' + id + 'b)"><rect width="' + W + '" height="' + H + '" fill="#bcd3e6" opacity=".35"/>';
    var shape = o.fr ? FR_CANTON : CH;
    s += '<defs><clipPath id="' + id + '"><polygon points="' + pts(shape) + '"/></clipPath></defs>';
    s += '<polygon points="' + pts(shape) + '" fill="' + (o.regions ? COL.plateau : COL.land) + '"/>';
    if (o.regions) s += '<g clip-path="url(#' + id + ')"><polygon points="' + pts(JURA) + '" fill="' + COL.jura + '"/><polygon points="' + pts(ALPES) + '" fill="' + COL.alpes + '"/></g>';
    s += '<polygon points="' + pts(shape) + '" fill="none" stroke="' + COL.edge + '" stroke-width="3" stroke-linejoin="round"/>';
    for (var l in LAKES) s += '<polygon points="' + pts(LAKES[l]) + '" fill="' + (o.lake === l ? COL.dot : COL.water) + '" stroke="#2c7fbf" stroke-width="1"/>';
    if (o.fr) s += '<circle cx="' + x([7.285, 46.67]) + '" cy="' + y([7.285, 46.67]) + '" r="6" fill="' + COL.water + '"/>';
    var rv = o.rivers === true ? Object.keys(RIVERS) : (o.rivers || []);
    if (o.fr) rv = ["la Sarine"];
    if (o.hi) rv = rv.concat(RIVER_PARTS[o.hi] || [o.hi]);
    rv.forEach(function (r) {
      var hi = o.hi && (RIVER_PARTS[o.hi] || [o.hi]).indexOf(r) >= 0;
      s += '<polyline points="' + pts(RIVERS[r]) + '" fill="none" stroke="' + (hi ? COL.dot : "#2c7fbf") + '" stroke-width="' + (hi ? 6 : o.fr ? 4 : 3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    if (o.voisins) {
      var V = o.fr ? [[6.7, 46.62, "VAUD"], [7.42, 46.98, "BERNE"], [6.7, 47.02, "NEUCHÂTEL"]] : [[6.25, 47.3, "FRANCE"], [8.3, 47.82, "ALLEMAGNE"], [10.2, 47.4, "AUTRICHE"], [8.3, 45.88, "ITALIE"]];
      V.forEach(function (v) { s += '<text x="' + x(v) + '" y="' + y(v) + '" font-size="' + (fs + 1) + '" font-weight="700" fill="#4a5a7a" text-anchor="middle" letter-spacing="2">' + v[2] + "</text>"; });
      if (!o.fr) s += '<circle cx="' + x([9.55, 47.15]) + '" cy="' + y([9.55, 47.15]) + '" r="5" fill="#4a5a7a"/><text x="' + x([9.64, 47.1]) + '" y="' + y([9.64, 47.1]) + '" font-size="' + (fs - 2) + '" font-weight="700" fill="#4a5a7a">LIECHT.</text>';
    }
    (o.marks || []).forEach(function (m) {
      s += '<circle cx="' + x(m) + '" cy="' + y(m) + '" r="16" fill="#ffc94a" stroke="#222" stroke-width="2"/><text x="' + x(m) + '" y="' + (+y(m) + 7) + '" font-size="20" font-weight="800" text-anchor="middle" fill="#222">' + m[2] + "</text>";
    });
    (o.dots || []).forEach(function (d) {
      var big = d[2] && d[2].length === 1;
      s += '<circle cx="' + x(d) + '" cy="' + y(d) + '" r="' + (big ? 7 : 5.5) + '" fill="' + (d[3] || COL.dot) + '" stroke="#fff" stroke-width="2"/>';
      if (d[2]) {
        var left = !big && (d[0] > box[2] - (box[2] - box[0]) * 0.2 || (o.fr ? LEFT_FR : LEFT).indexOf(d[2]) >= 0);
        s += '<text x="' + (+x(d) + (left ? -9 : 9)) + '" y="' + (+y(d) - 6) + '" font-size="' + (big ? 22 : fs) + '" font-weight="800" fill="' + COL.text + '" stroke="#fff" stroke-width="4" paint-order="stroke"' + (left ? ' text-anchor="end"' : "") + ">" + d[2] + "</text>";
      }
    });
    return s + "</g></svg>";
  }
  function far(a, b, min) { var dx = (a[0] - b[0]) * 0.684, dy = a[1] - b[1]; return Math.sqrt(dx * dx + dy * dy) >= min; }
  // « Où se trouve … ? » : 4 points A, B, C, D sur la carte
  function whereQ(text, list, good, o, steps) {
    var pool = shuffle(list.filter(function (c) { return c !== good; })), chosen = [good];
    pool.forEach(function (c) { if (chosen.length < 4 && chosen.every(function (k) { return far(k, c, o.fr ? 0.07 : 0.3); })) chosen.push(c); });
    chosen = shuffle(chosen);
    var at = chosen.indexOf(good), m = {}; for (var k in o) m[k] = o[k];
    m.dots = chosen.map(function (c, i) { return [c[0], c[1], LET[i]]; });
    return U.choice(text + map(m), LET[at], LET.filter(function (l, i) { return i !== at && i < chosen.length; }), { steps: (steps || []).concat(["C'est le point <b>" + LET[at] + "</b>."]) });
  }

  /* ===================== Les points cardinaux ===================== */
  var DIRS = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
  function dirName(dr, dc) { return (dr < 0 ? "nord" : dr > 0 ? "sud" : "") + (dc ? (dr ? "-" : "") + (dc > 0 ? "est" : "ouest") : ""); }
  function au(dn) { return (/^[eo]/.test(dn) ? "à l'" : "au ") + dn; }
  function rose(small) {
    var s = '<svg class="pic" viewBox="0 0 200 200" style="width:' + (small ? 22 : 30) + "vh;height:" + (small ? 22 : 30) + 'vh"><circle cx="100" cy="100" r="62" fill="none" stroke="#3a4566" stroke-width="3"/>';
    s += '<polygon points="100,22 112,100 100,178 88,100" fill="#ffc94a"/><polygon points="22,100 100,88 178,100 100,112" fill="#8fb3ff"/><polygon points="100,22 112,100 88,100" fill="#e5484d"/>';
    [["N", 100, 18], ["S", 100, 198], ["E", 192, 108], ["O", 8, 108]].forEach(function (t) { s += '<text x="' + t[1] + '" y="' + t[2] + '" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">' + t[0] + "</text>"; });
    if (!small) [["NE", 152, 52], ["SE", 152, 158], ["SO", 48, 158], ["NO", 48, 52]].forEach(function (t) { s += '<text x="' + t[1] + '" y="' + t[2] + '" font-size="15" font-weight="700" text-anchor="middle" fill="#c9d3ee">' + t[0] + "</text>"; });
    return s + "</svg>";
  }
  var THINGS = [["🌳", "l'arbre"], ["🏫", "l'école"], ["🚗", "la voiture"], ["🐄", "la vache"], ["⛪", "l'église"], ["🌻", "la fleur"], ["🏪", "le magasin"], ["🚲", "le vélo"], ["🐕", "le chien"],
    ["🎪", "le cirque"], ["🌲", "le sapin"], ["🚜", "le tracteur"], ["🎈", "le ballon"], ["🐴", "le cheval"]];
  function grid9(items) {
    var h = '<div class="gnorth">N ▲</div><table class="ggrid">';
    for (var r = 0; r < 3; r++) { h += "<tr>"; for (var c = 0; c < 3; c++) h += "<td>" + (r === 1 && c === 1 ? "🏠" : items[r * 3 + c][0]) + "</td>"; h += "</tr>"; }
    return h + "</table>";
  }
  var SUN = rows([
    "1|Le soleil se lève à l'…|est|ouest,nord,sud|Le matin, le soleil se lève à l'<b>est</b>.", "1|Le soleil se couche à l'…|ouest|est,nord,sud|Le soir, le soleil se couche à l'<b>ouest</b>.",
    "1|Sur une carte, le nord est en…|haut|bas,à droite,à gauche|Sur presque toutes les cartes, le <b>nord</b> est en haut.", "2|Sur une carte, l'est est…|à droite|à gauche,en haut,en bas|N en haut, E à droite, S en bas, O à gauche.",
    "2|À midi, en Suisse, le soleil est au…|sud|nord,est,ouest|À midi, le soleil est au <b>sud</b> : les ombres montrent le nord.", "2|Quel objet indique toujours le nord ?|la boussole|la montre,la règle,le thermomètre|L'aiguille de la <b>boussole</b> montre le nord.",
    "3|Quel est le contraire de « nord-est » ?|sud-ouest|sud-est,nord-ouest,ouest|Sur la rose des vents, le contraire est juste en face : nord-est ↔ <b>sud-ouest</b>.",
    "3|Entre le nord et l'ouest, on trouve le…|nord-ouest|nord-est,sud-ouest,sud-est|Entre N et O : <b>NO</b> (nord-ouest).", "3|Je marche vers le soleil couchant. Je vais vers l'…|ouest|est,nord,sud|Le soleil se couche à l'<b>ouest</b>."
  ]);

  /* ===================== 5H ===================== */
  var G5A = "S'orienter", G5B = "Mon canton de Fribourg", G5C = "La Suisse";

  add(5, G5A, {
    id: "g5-cardinaux", icon: "🧭", title: "Les points cardinaux",
    desc: "Nord, sud, est, ouest : trouver son chemin.",
    learn: [
      { t: "La rose des vents", h: '<div class="lrow">' + rose() + "<div>Les 4 <b>points cardinaux</b> :<br>⬆ <b>N</b>ord (en haut)<br>➡ <b>E</b>st (à droite)<br>⬇ <b>S</b>ud (en bas)<br>⬅ <b>O</b>uest (à gauche)</div></div>" },
      { t: "Le soleil m'aide", h: "☀️ Le soleil se lève à l'<b>est</b>.<br>☀️ À midi, il est au <b>sud</b>.<br>🌇 Il se couche à l'<b>ouest</b>.<small>Truc : le matin, si je regarde le soleil, j'ai l'est devant moi, le nord à ma gauche.</small>" },
      { t: "Entre deux points", h: "Entre le nord et l'est, c'est le <b>nord-est</b> (NE).<br>Il y a aussi le <b>sud-est</b> (SE), le <b>sud-ouest</b> (SO) et le <b>nord-ouest</b> (NO).<br>" + grid9(THINGS) + "<small>Le 🌳 est au nord-ouest de la maison, le 🐄 au nord-est.</small>" }
    ],
    gen: function (d) {
      if (R(0, 3) === 0) return bankQ(SUN, d);
      var items = shuffle(THINGS).slice(0, 9), cells = [];
      for (var i = 0; i < 9; i++) if (i !== 4) cells.push(i);
      if (d === 1) cells = [1, 3, 5, 7];
      var c = pick(cells), dn = dirName(Math.floor(c / 3) - 1, c % 3 - 1), it = items[c];
      var wrong = cells.filter(function (k) { return k !== c; }).map(function (k) { return items[k][1]; });
      if (d >= 2 && R(0, 1)) {
        var opts = d === 2 ? ["nord", "sud", "est", "ouest"] : DIRS;
        if (opts.indexOf(dn) < 0) opts = DIRS;
        return U.choice("Où se trouve <b>" + it[1] + "</b> " + it[0] + " par rapport à la maison 🏠 ?" + grid9(items), au(dn), shuffle(opts.filter(function (o) { return o !== dn; })).slice(0, 3).map(au),
          { steps: ["Le nord est en haut, le sud en bas, l'est à droite, l'ouest à gauche.", it[0] + " est " + au(dn) + " de la maison."] });
      }
      return U.choice("Qu'y a-t-il <b>" + au(dn) + "</b> de la maison 🏠 ?" + grid9(items), it[1], shuffle(wrong),
        { steps: ["Je pars de la maison au centre.", dn.indexOf("-") > 0 ? "« " + dn + " » : la case en diagonale." : "Je regarde la case " + { nord: "au-dessus", sud: "en dessous", est: "à droite", ouest: "à gauche" }[dn] + ".", "C'est " + it[1] + " " + it[0] + "."] });
    }
  });

  var PLACES = [["🏫", "l'école"], ["⛪", "l'église"], ["🏥", "l'hôpital"], ["🌳", "le parc"], ["🏪", "le magasin"], ["🚉", "la gare"], ["🏰", "le château"], ["🌲", "la forêt"], ["📮", "la poste"], ["🏊", "la piscine"]];
  var COLS = "ABCDE";
  function plan(pl) {
    var h = '<div class="gnorth">N ▲</div><table class="ggrid plan"><tr><th></th>' + COLS.split("").map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr>";
    for (var r = 1; r <= 5; r++) {
      h += "<tr><th>" + r + "</th>";
      for (var c = 0; c < 5; c++) { var e = ""; pl.forEach(function (p) { if (p.r === r && p.c === c) e = p.it[0]; }); h += "<td>" + e + "</td>"; }
      h += "</tr>";
    }
    return h + "</table>";
  }
  function cell(p) { return COLS.charAt(p.c) + p.r; }
  var LEGEND = rows([
    "1|Sur une carte, la couleur bleue montre…|l'eau (lacs et rivières)|les forêts,les routes,les villes|Bleu = <b>l'eau</b>.", "1|Sur une carte, la couleur verte montre souvent…|les forêts et les prés|l'eau,les routes,les maisons|Vert = <b>forêts et prés</b>.",
    "1|Où trouve-t-on l'explication des dessins d'une carte ?|dans la légende|dans le titre,dans l'échelle,au dos|La <b>légende</b> explique chaque symbole et chaque couleur.",
    "2|Un plan montre un lieu vu…|d'en haut|de côté,d'en bas,de très loin|Un plan, c'est comme une photo prise <b>du ciel</b>, d'en haut.",
    "2|Sur une carte, une ligne noire avec des petits traits montre…|le chemin de fer|une rivière,une forêt,une frontière|C'est le symbole du <b>chemin de fer</b> (les rails).",
    "2|Sur une carte de la Suisse, le brun foncé montre…|les montagnes|les lacs,les villes,les champs|Plus c'est foncé, plus c'est <b>haut</b> : les montagnes.",
    "3|À quoi sert l'échelle d'une carte ?|à connaître les vraies distances|à trouver le nord,à lire les couleurs,à connaître l'altitude|L'<b>échelle</b> dit combien de mètres ou de kilomètres vaut 1 cm sur la carte.",
    "3|Pour indiquer une case sur un plan, on donne…|la lettre et le chiffre|seulement la couleur,le nom de la rue,l'heure|Par exemple <b>C4</b> : colonne C, ligne 4."
  ]);
  add(5, G5A, {
    id: "g5-plan", icon: "🗺️", title: "Lire un plan",
    desc: "Les cases d'un plan quadrillé, la légende.",
    learn: [
      { t: "Un plan quadrillé", h: "Sur un plan, on trace des colonnes (<b>A, B, C…</b>) et des lignes (<b>1, 2, 3…</b>).<br>Chaque case a un nom : d'abord la <b>lettre</b>, puis le <b>chiffre</b>." +
        plan([{ it: ["🏫"], r: 2, c: 1 }, { it: ["🚉"], r: 4, c: 3 }]) + "<small>L'école 🏫 est en <b>B2</b>, la gare 🚉 en <b>D4</b>.</small>" },
      { t: "La légende", h: "La <b>légende</b> explique les dessins et les couleurs de la carte :<br>🟦 l'eau · 🟩 la forêt · 🟫 la montagne<br>━ la route · ┿ le chemin de fer<small>Sans légende, une carte est difficile à lire !</small>" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 3) === 0) return bankQ(LEGEND, d);
      var its = shuffle(PLACES).slice(0, 5), used = {}, pl = its.map(function (it) {
        var r, c; do { r = R(1, 5); c = R(0, 4); } while (used[r + "," + c]); used[r + "," + c] = 1; return { it: it, r: r, c: c };
      });
      var p = pick(pl);
      if (d === 1 || (d === 2 && R(0, 1))) {
        return U.choice("Qu'y a-t-il dans la case <b>" + cell(p) + "</b> ?" + plan(pl), p.it[1] + " " + p.it[0], pl.filter(function (q) { return q !== p; }).map(function (q) { return q.it[1] + " " + q.it[0]; }),
          { steps: ["Je cherche la colonne <b>" + COLS.charAt(p.c) + "</b>, puis je descends jusqu'à la ligne <b>" + p.r + "</b>.", "Dans la case " + cell(p) + ", il y a " + p.it[1] + " " + p.it[0] + "."] });
      }
      if (d === 3 && R(0, 1)) {
        var q = pick(pl.filter(function (k) { return k !== p && k.r !== p.r && k.c !== p.c; }).concat(pl.filter(function (k) { return k !== p; }))), dn = dirName(q.r - p.r, q.c - p.c);
        return U.choice("Où se trouve " + q.it[1] + " " + q.it[0] + " par rapport à " + p.it[1] + " " + p.it[0] + " ?" + plan(pl), au(dn), shuffle(DIRS.filter(function (o) { return o !== dn; })).slice(0, 3).map(au),
          { steps: [p.it[0] + " est en " + cell(p) + ", " + q.it[0] + " en " + cell(q) + ".", (q.r < p.r ? "Plus haut = vers le nord. " : q.r > p.r ? "Plus bas = vers le sud. " : "") + (q.c > p.c ? "Plus à droite = vers l'est." : q.c < p.c ? "Plus à gauche = vers l'ouest." : ""), q.it[0] + " est " + au(dn) + " de " + p.it[0] + "."] });
      }
      var bad = [COLS.charAt(p.c) + (6 - p.r), COLS.charAt(4 - p.c) + p.r, COLS.charAt((p.c + 1) % 5) + p.r, COLS.charAt(p.c) + (p.r % 5 + 1)].filter(function (x) { return x !== cell(p); });
      if (p.r <= 5 && COLS.charAt(p.r - 1)) bad.unshift(COLS.charAt(p.r - 1) + (p.c + 1)); // le piège : inverser lettre et chiffre
      return U.choice("Dans quelle case se trouve " + p.it[1] + " " + p.it[0] + " ?" + plan(pl), cell(p), shuffle(bad.filter(function (x) { return x !== cell(p); })),
        { steps: ["Je regarde en haut : la colonne est <b>" + COLS.charAt(p.c) + "</b>.", "Je regarde à gauche : la ligne est <b>" + p.r + "</b>.", "D'abord la lettre, puis le chiffre : <b>" + cell(p) + "</b>."] });
    }
  });

  // Le canton de Fribourg : district | chef-lieu | longitude | latitude | indice
  var DISTRICTS = rows(["la Sarine|Fribourg|7.16|46.8|Fribourg, la capitale du canton, est au bord de la Sarine.", "la Gruyère|Bulle|7.06|46.62|Bulle est au pied des montagnes de la Gruyère.",
    "la Glâne|Romont|6.92|46.69|Romont est sur une colline, avec son château.", "la Broye|Estavayer|6.85|46.85|Estavayer est au bord du lac de Neuchâtel.",
    "le Lac|Morat|7.12|46.93|Morat est au bord du lac de Morat.", "la Singine|Tavel|7.22|46.81|Tavel (Tafers en allemand) est tout près de Fribourg, à l'est.",
    "la Veveyse|Châtel-Saint-Denis|6.9|46.53|Châtel-Saint-Denis est tout au sud, près du canton de Vaud."]);
  DISTRICTS.forEach(function (r) { r.lon = +r[2]; r.lat = +r[3]; });
  function dpt(r, lab) { return [r.lon, r.lat, lab === undefined ? r[1] : lab]; }
  add(5, G5B, {
    id: "g5-districts", icon: "🏘️", title: "Les 7 districts",
    desc: "Les districts du canton et leurs chefs-lieux.",
    learn: [
      { t: "Le canton de Fribourg", h: "Notre canton est partagé en <b>7 districts</b>. Chaque district a une ville principale : son <b>chef-lieu</b>." + map({ fr: true, voisins: true, dots: DISTRICTS.map(function (r) { return dpt(r); }) }) },
      { t: "Districts et chefs-lieux", h: '<table class="ptab">' + DISTRICTS.map(function (r) { return "<tr><td>" + r[0].replace(/^(la |le )/, "") + "</td><td><b>" + r[1] + "</b></td></tr>"; }).join("") + "</table>" }
    ],
    gen: function (d) {
      var r = pick(DISTRICTS), o = DISTRICTS.filter(function (x) { return x !== r; });
      var k = d === 1 ? pick(["cl", "cl", "di"]) : d === 2 ? pick(["cl", "di", "map"]) : pick(["map", "map", "di"]);
      if (k === "cl") return U.choice("Quel est le chef-lieu du district de <b>" + r[0] + "</b> ?", r[1], shuffle(o).map(function (x) { return x[1]; }), { steps: [r[4], "Chef-lieu de " + r[0] + " : <b>" + r[1] + "</b>."] });
      if (k === "di") return U.choice("<b>" + r[1] + "</b> est le chef-lieu de quel district ?", r[0], shuffle(o).map(function (x) { return x[0]; }), { steps: [r[4], r[1] + " → district de <b>" + r[0] + "</b>."] });
      return whereQ("Où se trouve <b>" + r[1] + "</b> sur la carte du canton ?", DISTRICTS.map(function (x) { return dpt(x, ""); }), dpt(r, ""), { fr: true, voisins: true }, [r[4]]);
    }
  });

  var FRIB = rows([
    "1|Quelle est la capitale du canton de Fribourg ?|Fribourg|Bulle,Morat,Romont|La ville de <b>Fribourg</b> est le chef-lieu du canton.", "1|Quelles langues parle-t-on dans le canton de Fribourg ?|le français et l'allemand|le français et l'italien,seulement le français,l'allemand et le romanche|Fribourg est un canton <b>bilingue</b> : environ 2/3 parlent français, 1/3 allemand.",
    "1|Quelle rivière traverse la ville de Fribourg ?|la Sarine|le Rhône,l'Aar,le Rhin|La <b>Sarine</b> (Saane en allemand) coule du sud au nord du canton.", "1|Quel fromage porte le nom d'une région du canton ?|le Gruyère|l'Emmental,la Tête de Moine,le Sbrinz|Le <b>Gruyère</b> vient de la Gruyère, autour de Bulle.",
    "1|Combien de districts compte le canton de Fribourg ?|7|5,10,26|Sarine, Gruyère, Glâne, Broye, Lac, Singine, Veveyse : <b>7</b> districts.", "2|Comment s'appelle la célèbre montagne de la Gruyère (2002 m) ?|le Moléson|le Cervin,le Säntis,le Pilatus|Le <b>Moléson</b> domine la Gruyère.",
    "2|Quel lac a été créé par un barrage sur la Sarine ?|le lac de la Gruyère|le lac de Morat,le Léman,le lac de Neuchâtel|Le <b>lac de la Gruyère</b> est un lac de barrage (1948).", "2|Quels cantons touchent le canton de Fribourg ?|Vaud et Berne|Genève et Valais,Jura et Soleure,Tessin et Uri|Fribourg a pour voisins <b>Vaud</b> (à l'ouest et au sud) et <b>Berne</b> (à l'est). Il touche aussi le lac de Neuchâtel.",
    "2|Comment s'appelle le petit lac de montagne en Singine ?|le Lac Noir|le lac Majeur,le Léman,le lac de Zoug|Le <b>Lac Noir</b> (Schwarzsee) est un lieu de vacances apprécié.", "2|Dans quel district parle-t-on surtout allemand ?|la Singine|la Gruyère,la Glâne,la Veveyse|En <b>Singine</b> (Sense), on parle surtout allemand.",
    "3|Quelle fête d'automne fribourgeoise remercie pour les récoltes ?|la Bénichon|le Carnaval,la Fête-Dieu,l'Escalade|À la <b>Bénichon</b>, on mange la cuchaule, la moutarde de Bénichon et le gigot !", "3|Quel château célèbre se trouve en Gruyère ?|le château de Gruyères|le château de Chillon,le château de Thoune,le château d'Aigle|Le <b>château de Gruyères</b> domine la petite cité médiévale.",
    "3|En allemand, Fribourg se dit…|Freiburg|Friburg,Frauenfeld,Fribach|Fribourg = <b>Freiburg</b> (im Üechtland).", "3|La « montée à l'alpage » des vaches s'appelle…|la poya|la bénichon,la désalpe,la cuchaule|La <b>poya</b> : on monte les troupeaux à l'alpage au printemps. On la voit peinte sur les façades des fermes !"
  ]);
  add(5, G5B, {
    id: "g5-fribourg", icon: "🧀", title: "Mon canton, ses lieux et ses traditions",
    desc: "Langues, rivières, lacs, montagnes et fêtes du canton.",
    learn: [
      { t: "Un canton bilingue", h: "Dans le canton de Fribourg, on parle <b>français</b> et <b>allemand</b>. La ville de Fribourg se dit <b>Freiburg</b> en allemand.<br>Il y a environ 330'000 habitants." },
      { t: "Eaux et montagnes", h: map({ fr: true, voisins: true, dots: [[7.02, 46.55, "Moléson", "#7a5c2e"], [7.16, 46.8, "Fribourg"]] }) + "<small>En bleu : la <b>Sarine</b>, le lac de la Gruyère, le lac de Morat, le lac de Neuchâtel et le Lac Noir.</small>" },
      { t: "Traditions", h: "🧀 Le <b>Gruyère</b> et le vacherin fribourgeois<br>🐄 La <b>poya</b> : la montée à l'alpage<br>🍞 La <b>Bénichon</b> : la fête des récoltes, avec la cuchaule" }
    ],
    gen: function (d) { return bankQ(FRIB, d); }
  });

  var PAYS = rows([
    "1|Où trouve-t-on beaucoup d'immeubles, de magasins et de bus ?|en ville|à la campagne,à la montagne,au bord d'un lac|La <b>ville</b> a beaucoup d'habitants, d'immeubles et de services.", "1|Où voit-on surtout des champs, des fermes et des vaches ?|à la campagne|en ville,dans un centre commercial,à l'aéroport|À la <b>campagne</b>, on cultive les champs et on élève des animaux.",
    "1|Où peut-on skier en hiver ?|à la montagne|à la campagne,en ville,au bord du lac|On skie à la <b>montagne</b>, là où il y a de la neige.", "1|Un petit groupe de maisons à la campagne, c'est…|un village|une ville,une capitale,un quartier|Un <b>village</b> a peu d'habitants.",
    "2|Que trouve-t-on dans une ville, mais rarement dans un petit village ?|un hôpital|une ferme,une fontaine,une église|Les grandes villes ont des <b>hôpitaux</b>, des gares importantes, des musées…", "2|Pourquoi les maisons de montagne ont-elles un toit en pente ?|pour que la neige glisse|pour faire joli,pour les oiseaux,pour le soleil|La <b>neige</b> est lourde : le toit en pente la fait glisser.",
    "2|Que fait l'agriculteur au printemps ?|il sème les champs|il récolte le blé,il ramasse les feuilles,il fait du ski|Au <b>printemps</b>, on sème ; en été et en automne, on récolte.", "2|Comment s'appelle un pâturage en montagne où les vaches passent l'été ?|un alpage|un verger,une forêt,une vallée|L'<b>alpage</b> : les vaches y montent en été (la poya).",
    "3|Les personnes qui habitent à la campagne et travaillent en ville sont des…|pendulaires|touristes,agriculteurs,citadins|Les <b>pendulaires</b> font l'aller-retour chaque jour.", "3|Une vallée, c'est…|un creux entre des montagnes|un sommet,un lac,une forêt|Une <b>vallée</b> est entre les montagnes ; souvent une rivière y coule.",
    "3|Quelle ville est la plus grande du canton de Fribourg ?|Fribourg|Bulle,Morat,Romont|<b>Fribourg</b> (environ 40'000 habitants), puis Bulle."
  ]);
  add(5, G5B, {
    id: "g5-paysages", icon: "🏞️", title: "Ville, campagne et montagne",
    desc: "Les différents paysages et la vie de leurs habitants.",
    learn: [
      { t: "Trois paysages", h: "🏙️ <b>La ville</b> : immeubles, magasins, bus, beaucoup d'habitants.<br>🚜 <b>La campagne</b> : champs, fermes, villages.<br>🏔️ <b>La montagne</b> : forêts, alpages, sommets, neige." },
      { t: "Dans notre canton", h: "On trouve les trois ! La ville de <b>Fribourg</b>, la campagne de la <b>Broye</b> et de la <b>Glâne</b>, et les montagnes de la <b>Gruyère</b> et de la <b>Singine</b>." }
    ],
    gen: function (d) { return bankQ(PAYS, d); }
  });

  // Les villes : nom | longitude | latitude | indice
  var CITIES = rows(["Genève|6.14|46.2|tout à l'ouest, au bout du Léman", "Lausanne|6.63|46.52|au bord du Léman, au nord", "Sion|7.36|46.23|dans la vallée du Rhône, en Valais", "Fribourg|7.16|46.8|notre capitale, au bord de la Sarine",
    "Berne|7.45|46.95|la ville fédérale, au bord de l'Aar", "Neuchâtel|6.93|46.99|au bord du lac de Neuchâtel", "Bâle|7.59|47.56|tout au nord, au bord du Rhin, près de la France et de l'Allemagne",
    "Zurich|8.54|47.37|au bout du lac de Zurich", "Lucerne|8.31|47.05|au bord du lac des Quatre-Cantons", "Saint-Gall|9.38|47.42|au nord-est, près du lac de Constance", "Coire|9.53|46.85|à l'est, dans les Grisons, au bord du Rhin",
    "Lugano|8.95|46.0|au sud des Alpes, au Tessin, au bord du lac de Lugano"]);
  CITIES.forEach(function (c) { c.lon = +c[1]; c.lat = +c[2]; });
  function cpt(c, lab) { return [c.lon, c.lat, lab === undefined ? c[0] : lab]; }
  var SUISSE = rows([
    "1|Quelle est la ville fédérale (la capitale) de la Suisse ?|Berne|Zurich,Genève,Fribourg|Le gouvernement et le Parlement suisses sont à <b>Berne</b>.", "1|Combien de cantons compte la Suisse ?|26|7,12,20|La Suisse compte <b>26 cantons</b>.",
    "1|Combien de langues nationales a la Suisse ?|4|2,3,5|Allemand, français, italien et romanche : <b>4 langues</b>.", "1|Comment est le drapeau suisse ?|une croix blanche sur fond rouge|une croix rouge sur fond blanc,une étoile blanche sur fond rouge,trois bandes rouges et blanches|Le drapeau suisse : <b>croix blanche sur fond rouge</b>, et il est carré !",
    "2|Quelle est la plus grande ville de Suisse ?|Zurich|Berne,Genève,Bâle|<b>Zurich</b> a plus de 400'000 habitants.", "2|Quelles montagnes couvrent une grande partie de la Suisse ?|les Alpes|les Pyrénées,les Vosges,l'Himalaya|Les <b>Alpes</b> couvrent plus de la moitié de la Suisse.",
    "2|Quel pays se trouve au sud de la Suisse ?|l'Italie|la France,l'Allemagne,l'Autriche|Au sud : l'<b>Italie</b>. Au nord : l'Allemagne. À l'ouest : la France. À l'est : l'Autriche et le Liechtenstein.",
    "2|Quel pays se trouve au nord de la Suisse ?|l'Allemagne|l'Italie,la France,l'Autriche|Au nord : l'<b>Allemagne</b>.", "2|Quel pays se trouve à l'ouest de la Suisse ?|la France|l'Autriche,l'Italie,l'Allemagne|À l'ouest : la <b>France</b>.",
    "3|Quelle est la fête nationale suisse ?|le 1er août|le 14 juillet,le 1er mai,le 25 décembre|Le <b>1er août</b>, on fête la naissance de la Suisse (1291).", "3|Quel est le plus petit pays voisin de la Suisse ?|le Liechtenstein|l'Autriche,la France,l'Italie|Le <b>Liechtenstein</b>, à l'est, est tout petit.",
    "3|Dans quelle langue parle-t-on au Tessin ?|l'italien|l'allemand,le français,le romanche|Au <b>Tessin</b>, au sud des Alpes, on parle <b>italien</b>."
  ]);
  add(5, G5C, {
    id: "g5-suisse", icon: "🇨🇭", title: "La Suisse et ses voisins",
    desc: "Berne, les cantons, les langues et les pays voisins.",
    learn: [
      { t: "Notre pays", h: map({ voisins: true, dots: [cpt(CITIES[4]), cpt(CITIES[3])] }) + "<small>La Suisse a <b>26 cantons</b> et <b>4 langues</b>. Sa capitale (ville fédérale) est <b>Berne</b>.</small>" },
      { t: "Les pays voisins", h: "⬆ Au nord : l'<b>Allemagne</b><br>➡ À l'est : l'<b>Autriche</b> et le <b>Liechtenstein</b><br>⬇ Au sud : l'<b>Italie</b><br>⬅ À l'ouest : la <b>France</b>" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) {
        var P = [[6.25, 47.3, "la France"], [8.3, 47.82, "l'Allemagne"], [10.15, 47.25, "l'Autriche"], [8.3, 45.88, "l'Italie"]], g = pick(P);
        var m = { marks: [[g[0], g[1], "?"]] };
        return U.choice("Quel pays se trouve à la place du <b>?</b>" + map(m), g[2], P.filter(function (p) { return p !== g; }).map(function (p) { return p[2]; }), { steps: ["Nord : Allemagne · Est : Autriche · Sud : Italie · Ouest : France.", "Ici, c'est <b>" + g[2] + "</b>."] });
      }
      return bankQ(SUISSE, d);
    }
  });

  add(5, G5C, {
    id: "g5-villes", icon: "📍", title: "Les grandes villes sur la carte",
    desc: "Situer Genève, Berne, Zurich, Lugano… sur la carte.",
    learn: [
      { t: "Les grandes villes", h: map({ dots: CITIES.map(function (c) { return cpt(c); }) }) },
      { t: "Des repères", h: "Beaucoup de villes sont au bord d'un <b>lac</b> ou d'une <b>rivière</b> :<br>Genève et Lausanne → le Léman · Zurich → le lac de Zurich<br>Lucerne → le lac des Quatre-Cantons · Bâle → le Rhin · Berne → l'Aar" }
    ],
    gen: function (d) {
      var c = pick(CITIES);
      if (d === 1) {
        var o = shuffle(CITIES.filter(function (x) { return x !== c && far(cpt(x), cpt(c), 0.5); })).slice(0, 2);
        return U.choice("Quelle ville est marquée sur la carte ?" + map({ dots: [cpt(c, "?")] }), c[0], o.map(function (x) { return x[0]; }), { steps: [c[0] + " est " + c[3] + "."] });
      }
      return whereQ("Où se trouve <b>" + c[0] + "</b> ?", CITIES.map(function (x) { return cpt(x, ""); }), cpt(c, ""), {}, [c[0] + " est " + c[3] + "."]);
    }
  });

  /* ===================== 7H ===================== */
  var G7A = "Lire une carte", G7B = "Les cantons", G7C = "Relief et cours d'eau", G7D = "La Suisse et l'Europe";

  var SCALES = [[25000, "250 m", 0.25], [50000, "500 m", 0.5], [100000, "1 km", 1], [200000, "2 km", 2], [500000, "5 km", 5], [1000000, "10 km", 10]];
  function sc(n) { return "1 : " + f(n); }
  add(7, G7A, {
    id: "g7-echelle", icon: "📏", title: "L'échelle d'une carte",
    desc: "Calculer les vraies distances avec l'échelle.",
    learn: [
      { t: "Qu'est-ce que l'échelle ?", h: "Une carte est un dessin <b>réduit</b> de la réalité. L'échelle dit combien de fois :" + big("1 : 100'000") + "1 cm sur la carte = 100'000 cm en vrai = <b>1 km</b>." },
      { t: "Calculer une distance", h: "Échelle 1 : 50'000 → 1 cm = 50'000 cm = 500 m.<br>Sur la carte, 6 cm → 6 × 500 m = <b>3000 m = 3 km</b>.<small>Truc : pour passer des cm aux km, j'enlève 5 zéros (100'000 cm = 1 km).</small>" },
      { t: "Les échelles courantes", h: '<table class="ptab"><tr><th>Échelle</th><th>1 cm =</th></tr>' + SCALES.map(function (s) { return "<tr><td>" + sc(s[0]) + "</td><td>" + s[1] + "</td></tr>"; }).join("") + "</table>" }
    ],
    gen: function (d) {
      var s = d === 1 ? pick(SCALES.slice(2)) : pick(SCALES), cm = R(2, d === 1 ? 9 : 15);
      if (d === 1) return U.num("Sur cette carte, <b>1 cm = " + s[1] + "</b>.<br>Sur la carte, deux villages sont à <b>" + cm + " cm</b>.<br>Quelle est la vraie distance (en km) ?", U.round(cm * s[2]), { unit: "km", steps: [cm + " × " + s[1] + " = <b>" + f(U.round(cm * s[2])) + " km</b>"] });
      var k = d === 2 ? "fw" : pick(["fw", "bw", "1cm"]);
      if (k === "1cm") return U.choice("Sur une carte à l'échelle <b>" + sc(s[0]) + "</b>, 1 cm représente…", s[1], SCALES.filter(function (x) { return x !== s; }).map(function (x) { return x[1]; }), { steps: ["1 cm = " + f(s[0]) + " cm en vrai.", f(s[0]) + " cm = " + s[1] + "."] });
      if (k === "bw") {
        var km = U.round(cm * s[2]);
        return U.num("Carte à l'échelle <b>" + sc(s[0]) + "</b> (1 cm = " + s[1] + ").<br>Deux villes sont à <b>" + f(km) + " km</b> en vrai.<br>Combien de cm sur la carte ?", cm, { unit: "cm", steps: ["1 cm = " + s[1] + ".", f(km) + " km : " + s[1] + " = <b>" + cm + " cm</b>"] });
      }
      var m = cm * s[2] * 1000;
      if (s[2] < 1) return U.num("Carte à l'échelle <b>" + sc(s[0]) + "</b>.<br>Sur la carte, le chemin mesure <b>" + cm + " cm</b>.<br>Quelle est la vraie longueur (en m) ?", m, { unit: "m", steps: ["1 cm = " + f(s[0]) + " cm = " + s[1] + ".", cm + " × " + s[1] + " = <b>" + f(m) + " m</b>"] });
      return U.num("Carte à l'échelle <b>" + sc(s[0]) + "</b>.<br>Sur la carte, la route mesure <b>" + cm + " cm</b>.<br>Quelle est la vraie longueur (en km) ?", U.round(cm * s[2]), { unit: "km", steps: ["1 cm = " + f(s[0]) + " cm = " + s[1] + ".", cm + " × " + s[1] + " = <b>" + f(U.round(cm * s[2])) + " km</b>"] });
    }
  });

  // Les 26 cantons : abréviation | nom | chef-lieu | langue(s) | longitude | latitude
  var CANTONS = rows(["ZH|Zurich|Zurich|de|8.54|47.37", "BE|Berne|Berne|de,fr|7.45|46.95", "LU|Lucerne|Lucerne|de|8.31|47.05", "UR|Uri|Altdorf|de|8.64|46.88", "SZ|Schwytz|Schwytz|de|8.65|47.02",
    "OW|Obwald|Sarnen|de|8.25|46.9", "NW|Nidwald|Stans|de|8.37|46.96", "GL|Glaris|Glaris|de|9.07|47.04", "ZG|Zoug|Zoug|de|8.52|47.17", "FR|Fribourg|Fribourg|fr,de|7.16|46.8", "SO|Soleure|Soleure|de|7.54|47.21",
    "BS|Bâle-Ville|Bâle|de|7.59|47.56", "BL|Bâle-Campagne|Liestal|de|7.73|47.48", "SH|Schaffhouse|Schaffhouse|de|8.63|47.7", "AR|Appenzell Rhodes-Extérieures|Herisau|de|9.28|47.39",
    "AI|Appenzell Rhodes-Intérieures|Appenzell|de|9.41|47.33", "SG|Saint-Gall|Saint-Gall|de|9.38|47.42", "GR|Grisons|Coire|de,rm,it|9.53|46.85", "AG|Argovie|Aarau|de|8.04|47.39", "TG|Thurgovie|Frauenfeld|de|8.9|47.56",
    "TI|Tessin|Bellinzone|it|9.02|46.19", "VD|Vaud|Lausanne|fr|6.63|46.52", "VS|Valais|Sion|fr,de|7.36|46.23", "NE|Neuchâtel|Neuchâtel|fr|6.93|46.99", "GE|Genève|Genève|fr|6.14|46.2", "JU|Jura|Delémont|fr|7.34|47.36"]);
  CANTONS.forEach(function (c) { c.lon = +c[4]; c.lat = +c[5]; });
  function kpt(c, lab) { return [c.lon, c.lat, lab === undefined ? c[2] : lab]; }
  function ct(c) { return /^[AEIOU]/.test(c[1]) ? "d'" + c[1] : "de " + c[1]; }
  var DIFF = CANTONS.filter(function (c) { return c[1] !== c[2]; });
  add(7, G7B, {
    id: "g7-chefslieux", icon: "🏛️", title: "Les 26 cantons et leurs chefs-lieux",
    desc: "Chaque canton, son chef-lieu et son abréviation.",
    learn: [0, 13].map(function (st) {
      return { t: "Les cantons (" + (st ? "2" : "1") + "/2)", h: '<table class="ptab small2"><tr><th></th><th>Canton</th><th>Chef-lieu</th></tr>' + CANTONS.slice(st, st + 13).map(function (c) { return "<tr><td><b>" + c[0] + "</b></td><td>" + c[1] + "</td><td>" + c[2] + "</td></tr>"; }).join("") + "</table>" };
    }).concat([{ t: "Les pièges", h: "Souvent, le chef-lieu a le même nom que le canton (Zurich, Berne, Fribourg…). Mais pas toujours !<br>Uri → <b>Altdorf</b> · Grisons → <b>Coire</b> · Tessin → <b>Bellinzone</b> · Vaud → <b>Lausanne</b> · Valais → <b>Sion</b> · Jura → <b>Delémont</b> · Argovie → <b>Aarau</b> · Thurgovie → <b>Frauenfeld</b>" }]),
    gen: function (d) {
      var c = pick(d === 1 ? CANTONS : DIFF), o = shuffle(CANTONS.filter(function (x) { return x !== c; }));
      var k = d === 1 ? "cl" : d === 2 ? pick(["cl", "ca"]) : pick(["cl", "ca", "ab", "ba"]);
      var st = ["Canton " + ct(c) + " (" + c[0] + ") → chef-lieu : <b>" + c[2] + "</b>."];
      if (k === "cl") return U.choice("Quel est le chef-lieu du canton <b>" + ct(c) + "</b> ?", c[2], o.map(function (x) { return x[2]; }), { steps: st });
      if (k === "ca") return U.choice("<b>" + c[2] + "</b> est le chef-lieu de quel canton ?", c[1], o.map(function (x) { return x[1]; }), { steps: st });
      if (k === "ab") return U.choice("Quel canton a l'abréviation <b>" + c[0] + "</b> ?", c[1], o.map(function (x) { return x[1]; }), { steps: st.concat(["On voit ces lettres sur les plaques des voitures !"]) });
      return U.choice("Quelle est l'abréviation du canton <b>" + ct(c) + "</b> ?", c[0], o.map(function (x) { return x[0]; }), { steps: st });
    }
  });

  var EXTREMES = rows(["2|Quel canton est le plus à l'ouest ?|Genève|Vaud,Jura,Neuchâtel|Genève est tout au bout, à l'ouest.", "2|Quel canton est le plus au sud ?|Tessin|Valais,Grisons,Uri|Le Tessin est au sud des Alpes.",
    "2|Quel canton est le plus au nord ?|Schaffhouse|Bâle-Ville,Thurgovie,Zurich|Schaffhouse est de l'autre côté du Rhin.", "2|Quel canton est le plus à l'est ?|Grisons|Saint-Gall,Tessin,Glaris|Les Grisons sont tout à l'est.",
    "3|Quel est le plus grand canton ?|Grisons|Berne,Valais,Vaud|Les <b>Grisons</b> sont le plus grand canton (7105 km²).", "3|Quel est le plus petit canton ?|Bâle-Ville|Zoug,Genève,Appenzell Rhodes-Intérieures|<b>Bâle-Ville</b> : 37 km² seulement.",
    "3|Quel canton a le plus d'habitants ?|Zurich|Berne,Vaud,Genève|<b>Zurich</b> : plus de 1,5 million d'habitants.", "3|Quel est le plus jeune canton ?|Jura|Genève,Tessin,Argovie|Le <b>Jura</b> est devenu un canton en 1979.",
    "2|Quels cantons sont autour du lac des Quatre-Cantons ?|Lucerne, Uri, Schwytz, Unterwald|Vaud, Valais, Genève, Fribourg|Les 4 cantons : <b>Lucerne, Uri, Schwytz et Unterwald</b> (Obwald et Nidwald)."]);
  add(7, G7B, {
    id: "g7-carte-cantons", icon: "📍", title: "Les cantons sur la carte",
    desc: "Situer les chefs-lieux des cantons.",
    learn: [
      { t: "Les chefs-lieux", h: map({ dots: CANTONS.filter(function (c) { return ["AI", "NW", "OW", "ZG", "BL", "AR", "SZ"].indexOf(c[0]) < 0; }).map(function (c) { return kpt(c); }) }) + "<small>Petits cantons du centre (non écrits) : Zoug, Schwytz, Obwald, Nidwald. Au nord-est : Appenzell.</small>" },
      { t: "Ouest, est, nord, sud", h: "Le plus à l'<b>ouest</b> : Genève · à l'<b>est</b> : les Grisons<br>Le plus au <b>nord</b> : Schaffhouse · au <b>sud</b> : le Tessin" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) return bankQ(EXTREMES, d);
      var list = d === 1 ? CANTONS.filter(function (c) { return ["AI", "NW", "OW", "ZG", "BL", "AR", "SZ", "GL", "SO"].indexOf(c[0]) < 0; }) : CANTONS, c = pick(list);
      return whereQ("Où se trouve <b>" + c[2] + "</b>, chef-lieu du canton " + ct(c) + " ?", list.map(function (x) { return kpt(x, ""); }), kpt(c, ""), {}, []);
    }
  });

  var LANG = { de: "allemand", fr: "français", it: "italien", rm: "romanche" };
  function langs(c) { var l = c[3].split(",").map(function (x) { return LANG[x]; }); return l.length === 1 ? l[0] : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }
  var LANGQ = rows([
    "1|Quelle langue est parlée par le plus de Suisses ?|l'allemand|le français,l'italien,le romanche|Environ <b>6 Suisses sur 10</b> parlent allemand (souvent le suisse allemand).", "1|Dans quel canton parle-t-on romanche ?|Grisons|Tessin,Valais,Uri|Le <b>romanche</b> se parle seulement aux Grisons.",
    "2|Environ combien de Suisses parlent français ?|2 sur 10|6 sur 10,1 sur 10,5 sur 10|Environ <b>23 %</b> : un peu plus de 2 Suisses sur 10.", "2|Comment appelle-t-on la partie de la Suisse où l'on parle français ?|la Suisse romande|la Suisse alémanique,le Tessin,la Rhétie|Suisse <b>romande</b> (français) · Suisse <b>alémanique</b> (allemand) · Suisse <b>italienne</b>.",
    "2|Quels cantons sont bilingues français–allemand ?|Fribourg, Berne et Valais|Vaud, Genève et Jura,Zurich, Bâle et Argovie,Tessin, Uri et Grisons|<b>Fribourg, Berne et Valais</b> ont deux langues officielles.", "3|Quel canton est trilingue ?|Grisons|Berne,Fribourg,Valais|Aux <b>Grisons</b> : allemand, romanche et italien.",
    "3|Comment s'appelle, pour rire, la « frontière » entre Romands et Alémaniques ?|le Röstigraben|le Fonduegraben,la ligne Maginot,le Gothard|Le <b>Röstigraben</b> : le « fossé des röstis » !", "3|Où passe la frontière des langues dans le canton de Fribourg ?|entre la Sarine et la Singine|entre la Gruyère et la Veveyse,entre la Broye et la Glâne,il n'y en a pas|La Singine et une partie du Lac parlent allemand ; la ville de Fribourg est bilingue."
  ]);
  add(7, G7B, {
    id: "g7-langues", icon: "🗣️", title: "Les 4 langues nationales",
    desc: "Où parle-t-on allemand, français, italien, romanche ?",
    learn: [
      { t: "Quatre langues", h: "🟥 <b>Allemand</b> : environ 62 % (Suisse alémanique)<br>🟦 <b>Français</b> : environ 23 % (Suisse romande)<br>🟩 <b>Italien</b> : environ 8 % (Tessin, sud des Grisons)<br>🟨 <b>Romanche</b> : moins de 1 % (Grisons)" },
      { t: "Sur la carte", h: map({ dots: CANTONS.filter(function (c) { return ["AI", "NW", "OW", "ZG", "BL", "AR", "SZ", "GL"].indexOf(c[0]) < 0; }).map(function (c) { var l = c[3].split(","); return [c.lon, c.lat, c[0], l.length > 1 ? "#a35dd6" : { de: "#e5484d", fr: "#3b82f6", it: "#22a06b" }[l[0]]]; }) }) + "<small>🔴 allemand · 🔵 français · 🟢 italien · 🟣 plusieurs langues</small>" }
    ],
    gen: function (d) {
      if (R(0, 2) === 0) return bankQ(LANGQ, d);
      var pool = d === 1 ? CANTONS.filter(function (c) { return c[3].indexOf(",") < 0; }) : CANTONS, c = pick(pool), good = langs(c);
      var opts = ["allemand", "français", "italien", "français et allemand", "allemand et français", "allemand, romanche et italien"].filter(function (x) { return x !== good && !(c[3] === "de,fr" && x === "français et allemand") && !(c[3] === "fr,de" && x === "allemand et français"); });
      return U.choice("Quelle est la langue officielle du canton " + ct(c) + " ?", good, shuffle(opts), { steps: [c[1] + " (" + c[2] + ") : <b>" + good + "</b>."] });
    }
  });

  var REGQ = rows([
    "1|Quelle région couvre la plus grande partie de la Suisse ?|les Alpes|le Plateau,le Jura,les Préalpes|Les <b>Alpes</b> : environ 60 % du pays.", "1|Dans quelle région vit la plupart des Suisses ?|le Plateau|les Alpes,le Jura,le Tessin|Sur le <b>Plateau</b>, entre le Jura et les Alpes : grandes villes, routes, usines, champs.",
    "1|Quelle chaîne de montagnes est au nord-ouest de la Suisse ?|le Jura|les Alpes,les Vosges,les Pyrénées|Le <b>Jura</b> : des montagnes plus basses, arrondies, avec des forêts.", "2|Pourquoi la plupart des villes sont-elles sur le Plateau ?|c'est plat, facile pour construire et cultiver|il y a plus de neige,c'est plus haut,il y a des glaciers|Le Plateau est assez <b>plat</b> : on y construit facilement villes, routes et voies ferrées.",
    "2|Quel est le plus haut sommet de Suisse ?|la Pointe Dufour (4634 m)|le Cervin (4478 m),la Jungfrau (4158 m),le Moléson (2002 m)|La <b>Pointe Dufour</b>, dans le massif du Mont Rose (Valais).", "2|Quelle montagne en forme de pyramide est le symbole de Zermatt ?|le Cervin|le Säntis,le Pilatus,le Rigi|Le <b>Cervin</b> (Matterhorn), 4478 m.",
    "2|Quel col relie le canton d'Uri au Tessin ?|le Gothard|le Grand-Saint-Bernard,le Simplon,le Susten|Le <b>Gothard</b>, avec ses tunnels routier et ferroviaire.", "3|Quel est le plus long glacier des Alpes ?|le glacier d'Aletsch|le glacier du Rhône,la Mer de Glace,le glacier de Corbassière|Le <b>glacier d'Aletsch</b> (Valais) mesure environ 20 km.",
    "3|Le plus long tunnel ferroviaire du monde (57 km) est…|le tunnel de base du Gothard|le tunnel du Simplon,le tunnel du Lötschberg,le tunnel sous la Manche|Le <b>tunnel de base du Gothard</b> a ouvert en 2016.", "3|Comment s'appelle la région entre le Plateau et les Alpes, avec des montagnes moyennes comme le Moléson ?|les Préalpes|le Jura,les Hautes-Alpes,la plaine|Les <b>Préalpes</b> : la Gruyère en fait partie."
  ]);
  var REG_CITIES = rows(["Lausanne|Plateau", "Berne|Plateau", "Zurich|Plateau", "Fribourg|Plateau", "Genève|Plateau", "Aarau|Plateau", "Sion|Alpes", "Coire|Alpes", "Altdorf|Alpes", "Zermatt|Alpes", "Davos|Alpes",
    "Saint-Moritz|Alpes", "La Chaux-de-Fonds|Jura", "Delémont|Jura", "Le Locle|Jura", "Porrentruy|Jura", "Sainte-Croix|Jura"]);
  var R_LABEL = { Plateau: "le Plateau", Alpes: "les Alpes", Jura: "le Jura" };
  add(7, G7C, {
    id: "g7-regions", icon: "🏔️", title: "Jura, Plateau et Alpes",
    desc: "Les trois grandes régions naturelles et les sommets.",
    learn: [
      { t: "Trois régions", h: map({ regions: true, marks: [[6.75, 46.95, "J"], [7.7, 47.08, "P"], [8.5, 46.55, "A"]] }) + "<small><b>J</b> = Jura (10 %) · <b>P</b> = Plateau (30 %) · <b>A</b> = Alpes (60 %)</small>" },
      { t: "Leurs caractéristiques", h: "🌲 <b>Jura</b> : montagnes arrondies, forêts, pâturages, horlogerie.<br>🏙️ <b>Plateau</b> : collines, lacs, champs, la plupart des villes et des habitants.<br>🏔️ <b>Alpes</b> : hauts sommets, glaciers, vallées, tourisme." },
      { t: "Des sommets", h: "Pointe Dufour 4634 m (le plus haut) · Cervin 4478 m · Jungfrau 4158 m · Säntis 2502 m · Moléson 2002 m" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["map", "city", "bank"]) : pick(["map", "city", "bank", "bank"]);
      if (k === "bank") return bankQ(REGQ, d);
      if (k === "city") {
        var c = pick(REG_CITIES);
        return U.choice("Dans quelle région se trouve <b>" + c[0] + "</b> ?", R_LABEL[c[1]], ["le Plateau", "les Alpes", "le Jura"].filter(function (x) { return x !== R_LABEL[c[1]]; }), { steps: [c[0] + " est dans " + R_LABEL[c[1]] + "."] });
      }
      var M = [[6.75, 46.95, "le Jura"], [7.7, 47.08, "le Plateau"], [8.5, 46.55, "les Alpes"]], g = pick(M);
      return U.choice("Quelle région est marquée d'un <b>?</b> sur la carte ?" + map({ regions: true, marks: [[g[0], g[1], "?"]] }), g[2], M.filter(function (x) { return x !== g; }).map(function (x) { return x[2]; }),
        { steps: ["Vert foncé au nord-ouest : le Jura. Vert clair au milieu : le Plateau. Brun au sud : les Alpes.", "C'est <b>" + g[2] + "</b>."] });
    }
  });

  var RIV = rows(["le Rhône|Genève, Sion|la mer Méditerranée|naît au glacier du Rhône, traverse le Valais et le Léman", "le Rhin|Bâle, Coire, Schaffhouse|la mer du Nord|naît aux Grisons, traverse le lac de Constance, passe à Bâle",
    "l'Aar|Berne, Aarau, Soleure|la mer du Nord (avec le Rhin)|la plus longue rivière entièrement suisse (288 km)", "la Reuss|Lucerne, Altdorf|la mer du Nord (avec l'Aar et le Rhin)|traverse le lac des Quatre-Cantons",
    "l'Inn|Saint-Moritz|la mer Noire (avec le Danube)|coule en Engadine, vers l'Autriche", "le Tessin|Bellinzone|la mer Adriatique (avec le Pô)|coule vers le lac Majeur et l'Italie", "la Sarine|Fribourg|la mer du Nord (avec l'Aar et le Rhin)|traverse le canton de Fribourg"]);
  var LAKEQ = rows(["Genève|le Léman", "Lausanne|le Léman", "Neuchâtel|le lac de Neuchâtel", "Yverdon|le lac de Neuchâtel", "Lucerne|le lac des Quatre-Cantons", "Zurich|le lac de Zurich", "Lugano|le lac de Lugano",
    "Locarno|le lac Majeur", "Thoune|le lac de Thoune", "Bienne|le lac de Bienne", "Morat|le lac de Morat", "Zoug|le lac de Zoug", "Romanshorn|le lac de Constance"]);
  var WATERQ = rows(["2|Quel est le plus grand lac de Suisse ?|le Léman|le lac de Neuchâtel,le lac de Constance,le lac de Zurich|Le <b>Léman</b> (582 km²), partagé avec la France.",
    "2|Quel est le plus grand lac entièrement suisse ?|le lac de Neuchâtel|le Léman,le lac des Quatre-Cantons,le lac de Zurich|Le <b>lac de Neuchâtel</b> (218 km²) est tout en Suisse.", "3|Pourquoi appelle-t-on la Suisse le « château d'eau de l'Europe » ?|de grands fleuves y prennent leur source|il pleut tous les jours,il y a beaucoup de piscines,elle a la mer|Le Rhin, le Rhône, l'Inn et le Tessin <b>naissent</b> dans les Alpes suisses.",
    "3|Le massif du Gothard est la source de…|plusieurs grands fleuves|aucune rivière,un seul lac,la mer|Autour du Gothard naissent le <b>Rhin</b>, le <b>Rhône</b>, la <b>Reuss</b> et le <b>Tessin</b>."]);
  var RIVER_SHOWN = ["le Rhône", "le Rhin", "l'Aar", "la Reuss", "l'Inn", "le Tessin", "la Sarine"];
  add(7, G7C, {
    id: "g7-eaux", icon: "🌊", title: "Les lacs et les rivières",
    desc: "Le Rhône, le Rhin, l'Aar… et les grands lacs.",
    learn: [
      { t: "Les grands cours d'eau", h: map({ rivers: true }) + "<small>Le <b>Rhin</b> et le <b>Rhône</b> sont des fleuves : ils vont jusqu'à la mer.</small>" },
      { t: "Vers quatre mers", h: "Rhin, Aar, Reuss → <b>mer du Nord</b><br>Rhône → <b>Méditerranée</b><br>Tessin → (Pô) <b>mer Adriatique</b><br>Inn → (Danube) <b>mer Noire</b>" },
      { t: "Les lacs", h: "Le <b>Léman</b> (le plus grand), le lac de <b>Neuchâtel</b> (le plus grand entièrement suisse), le lac de <b>Constance</b>, le lac des <b>Quatre-Cantons</b>, le lac de <b>Zurich</b>, le lac <b>Majeur</b>…" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["lake", "rv", "showr"]) : d === 2 ? pick(["lake", "rv", "showr", "showl", "bank"]) : pick(["sea", "showl", "showr", "bank", "rv"]);
      if (k === "bank") return bankQ(WATERQ, d);
      if (k === "lake") {
        var c = pick(LAKEQ), ol = []; LAKEQ.forEach(function (x) { if (x[1] !== c[1] && ol.indexOf(x[1]) < 0) ol.push(x[1]); });
        return U.choice("Au bord de quel lac se trouve <b>" + c[0] + "</b> ?", c[1], shuffle(ol), { steps: [c[0] + " est au bord <b>" + c[1].replace(/^le /, "du ").replace(/^du lac/, "du lac") + "</b>."] });
      }
      var r = pick(RIV), others = shuffle(RIV.filter(function (x) { return x !== r; }));
      if (k === "rv") { var town = pick(r[1].split(", ")); return U.choice("Quelle rivière traverse <b>" + town + "</b> ?", r[0], others.filter(function (x) { return x[1].indexOf(town) < 0; }).map(function (x) { return x[0]; }), { steps: [town + " : " + r[0] + ". " + cap(r[0]) + " " + r[3] + "."] }); }
      if (k === "sea") { var seas = []; RIV.forEach(function (x) { var s = x[2].replace(/ \(.*/, ""); if (seas.indexOf(s) < 0) seas.push(s); }); var gs = r[2].replace(/ \(.*/, ""); return U.choice("Où finit l'eau " + (/^l'/.test(r[0]) ? "de " + r[0] : r[0].replace(/^le /, "du ").replace(/^la /, "de la ")) + " ?", gs, seas.filter(function (s) { return s !== gs; }), { steps: [cap(r[0]) + " " + r[3] + ".", "Son eau finit dans <b>" + r[2] + "</b>."] }); }
      if (k === "showr") { var rn = pick(RIVER_SHOWN); return U.choice("Quelle rivière est dessinée en <b>rouge</b> ?" + map({ hi: rn }), rn, shuffle(RIVER_SHOWN.filter(function (x) { return x !== rn; })), { steps: ["C'est <b>" + rn + "</b>."] }); }
      var ln = pick(["le Léman", "le lac de Neuchâtel", "le lac de Constance", "le lac des Quatre-Cantons", "le lac de Zurich", "le lac Majeur", "le lac de Thoune", "le lac de Lugano"]);
      return U.choice("Quel lac est colorié en <b>rouge</b> ?" + map({ lake: ln }), ln, shuffle(["le Léman", "le lac de Neuchâtel", "le lac de Constance", "le lac des Quatre-Cantons", "le lac de Zurich", "le lac Majeur", "le lac de Bienne"].filter(function (x) { return x !== ln; })), { steps: ["C'est <b>" + ln + "</b>."] });
    }
  });

  // Orientation sur la carte de Suisse : direction d'une ville par rapport à une autre
  function bearing(a, b) { var dx = (b.lon - a.lon) * 0.684, dy = b.lat - a.lat; return (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360; }
  add(7, G7A, {
    id: "g7-orientation", icon: "🧭", title: "S'orienter sur la carte de Suisse",
    desc: "Dans quelle direction se trouve une ville par rapport à une autre ?",
    learn: [
      { t: "La rose des vents", h: '<div class="lrow">' + rose() + "<div>Pour savoir où est B par rapport à A, je pars de <b>A</b> et je regarde dans quelle direction il faut aller pour arriver à <b>B</b>.</div></div>" },
      { t: "Un exemple", h: map({ dots: [cpt(CITIES[0]), cpt(CITIES[7])] }) + "<small>Pour aller de Genève à Zurich, je vais vers le haut et la droite : Zurich est au <b>nord-est</b> de Genève. Et Genève est au <b>sud-ouest</b> de Zurich.</small>" }
    ],
    gen: function (d) {
      var L = CANTONS.filter(function (c) { return ["AI", "NW", "OW", "AR", "BL", "SZ", "ZG"].indexOf(c[0]) < 0; }), a, b, ang, tries = 0;
      do {
        a = pick(L); b = pick(L); ang = bearing(a, b); tries++;
        var off = ang % 45, ok = a !== b && far(kpt(a), kpt(b), 0.6) && off > 9 && off < 36; // pas trop près d'une limite entre deux directions
        if (d === 1 && ok) { var dd = Math.round(ang / 45) % 8; ok = dd % 2 === 0; }
      } while (!ok && tries < 200);
      var dn = DIRS[Math.round(ang / 45) % 8], opp = DIRS[(Math.round(ang / 45) + 4) % 8];
      var bad = [opp].concat(shuffle(DIRS.filter(function (x) { return x !== dn && x !== opp; })));
      return U.choice("<b>" + b[2] + "</b> est à quel point cardinal de <b>" + a[2] + "</b> ?" + map({ dots: [kpt(a), kpt(b)] }), au(dn), bad.map(au),
        { steps: ["Je pars de " + a[2] + " et je regarde où il faut aller pour arriver à " + b[2] + ".", "Il faut aller vers " + (dn.indexOf("nord") >= 0 ? "le haut" : dn.indexOf("sud") >= 0 ? "le bas" : "") + (dn.indexOf("-") > 0 ? " et " : "") + (/est$/.test(dn) ? "la droite" : /ouest$/.test(dn) ? "la gauche" : "") + ".", b[2] + " est <b>" + au(dn) + "</b> de " + a[2] + "."] });
    }
  });

  var EUROPE = rows([
    "1|Quelle est la capitale de la France ?|Paris|Lyon,Berlin,Rome|<b>Paris</b>.", "1|Quelle est la capitale de l'Italie ?|Rome|Milan,Madrid,Vienne|<b>Rome</b>.", "1|Quelle est la capitale de l'Allemagne ?|Berlin|Munich,Vienne,Paris|<b>Berlin</b>.",
    "2|Quelle est la capitale de l'Autriche ?|Vienne|Salzbourg,Berlin,Berne|<b>Vienne</b>.", "2|Quelle est la capitale du Liechtenstein ?|Vaduz|Vienne,Berne,Coire|<b>Vaduz</b>.", "1|Combien de pays touchent la Suisse ?|5|3,4,7|France, Allemagne, Autriche, Liechtenstein, Italie : <b>5 pays</b>.",
    "2|Quel canton touche la France et l'Allemagne ?|Bâle-Ville|Genève,Tessin,Grisons|À <b>Bâle</b>, trois pays se touchent : la Suisse, la France et l'Allemagne.", "2|Le canton de Genève est presque entouré par…|la France|l'Italie,l'Allemagne,l'Autriche|Genève touche surtout la <b>France</b> (et un peu Vaud).",
    "2|Le canton du Tessin touche…|l'Italie|la France,l'Autriche,l'Allemagne|Le Tessin touche l'<b>Italie</b>.", "3|Quel canton touche l'Autriche, l'Italie et le Liechtenstein ?|Grisons|Saint-Gall,Tessin,Valais|Les <b>Grisons</b> touchent l'Italie, l'Autriche et le Liechtenstein.",
    "3|Sur quel continent se trouve la Suisse ?|l'Europe|l'Asie,l'Afrique,l'Amérique|La Suisse est au centre de l'<b>Europe</b>.", "3|Quelle monnaie utilise-t-on en Suisse ?|le franc suisse|l'euro,le dollar,la livre|En Suisse : le <b>franc</b>. Nos voisins (sauf le Liechtenstein) utilisent l'euro.",
    "3|La Suisse fait-elle partie de l'Union européenne ?|non|oui,seulement Genève,seulement le Tessin|La Suisse <b>n'est pas</b> dans l'Union européenne, mais elle travaille beaucoup avec elle."
  ]);
  add(7, G7D, {
    id: "g7-voisins", icon: "🌍", title: "Nos voisins en Europe",
    desc: "Les pays voisins, leurs capitales et les frontières.",
    learn: [
      { t: "Cinq voisins", h: map({ voisins: true }) + "<small>France (Paris) · Allemagne (Berlin) · Autriche (Vienne) · Liechtenstein (Vaduz) · Italie (Rome)</small>" },
      { t: "Les cantons frontières", h: "Genève, Vaud, Neuchâtel, Jura → la <b>France</b><br>Bâle, Argovie, Zurich, Schaffhouse, Thurgovie → l'<b>Allemagne</b><br>Saint-Gall, Grisons → l'<b>Autriche</b> et le <b>Liechtenstein</b><br>Valais, Tessin, Grisons → l'<b>Italie</b>" }
    ],
    gen: function (d) {
      if (R(0, 2) === 0) {
        var P = [[6.25, 47.3, "la France"], [8.3, 47.82, "l'Allemagne"], [10.15, 47.25, "l'Autriche"], [8.3, 45.88, "l'Italie"]], g = pick(P);
        return U.choice("Quel pays se trouve à la place du <b>?</b>" + map({ marks: [[g[0], g[1], "?"]] }), g[2], P.filter(function (p) { return p !== g; }).map(function (p) { return p[2]; }), { steps: ["Nord : Allemagne · Est : Autriche · Sud : Italie · Ouest : France.", "Ici : <b>" + g[2] + "</b>."] });
      }
      return bankQ(EUROPE, d);
    }
  });

  window.GEO = { map: map, CANTONS: CANTONS, CITIES: CITIES, DISTRICTS: DISTRICTS };
})();
