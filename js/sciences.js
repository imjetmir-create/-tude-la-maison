/* Sciences 5H et 7H (PER romand, MSN) : le corps, les animaux, les plantes, l'eau, la Terre et le ciel, les chaînes alimentaires, le système solaire, la lumière, l'électricité, la forêt */
(function () {
  "use strict";
  var T = window.THEMES = window.THEMES || [];
  var R = U.R, pick = U.pick, shuffle = U.shuffle, big = U.big;
  // chaque thème est rangé à la fin de son chapitre (la carte d'aventure reste en ordre)
  function add(grade, chapter, o) {
    o.grade = grade; o.subject = "sciences"; o.chapter = chapter;
    var at = -1; T.forEach(function (t, i) { if (t.grade === grade && t.subject === "sciences" && t.chapter === chapter) at = i; });
    if (at < 0) T.push(o); else T.splice(at + 1, 0, o);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function rows(a) { return a.map(function (s) { return s.split("|"); }); }
  // Banque de questions : "niveau|question|bonne réponse|pièges|explication"
  function bankQ(B, d) {
    var ok = B.filter(function (r) { var l = +r[0]; return l === d || l === d - 1; }), r = pick(ok.length ? ok : B);
    return U.choice(r[1], r[2], r[3].split(","), { steps: (r[4] ? [r[4]] : []).concat(["Réponse : <b>" + r[2] + "</b>"]) });
  }
  function others(list, good, key) { var out = []; list.forEach(function (x) { var v = key ? x[key] : x; if (v && v !== good && out.indexOf(v) < 0) out.push(v); }); return shuffle(out); }

  var S5A = "Mon corps", S5B = "Le monde vivant", S5C = "L'eau, la Terre et le ciel";
  var S7A = "Le corps humain", S7B = "Les êtres vivants et leur milieu", S7C = "L'Univers", S7D = "Lumière et électricité";

  /* ============================ 5H ============================ */
  var SENS = [["👁️", "la vue", "les yeux"], ["👂", "l'ouïe", "les oreilles"], ["👃", "l'odorat", "le nez"], ["👅", "le goût", "la langue"], ["✋", "le toucher", "la peau"]];
  var SITU = rows(["Je regarde un arc-en-ciel.|la vue", "Je lis un livre.|la vue", "Je vois que le feu est rouge.|la vue", "J'entends la sonnerie de l'école.|l'ouïe", "J'écoute de la musique.|l'ouïe", "J'entends le chien aboyer.|l'ouïe",
    "Je sens l'odeur du gâteau dans le four.|l'odorat", "Je respire le parfum d'une rose.|l'odorat", "Ça sent la fumée !|l'odorat", "Le citron est acide.|le goût", "Ma soupe est trop salée.|le goût", "Le chocolat est sucré.|le goût",
    "La neige est froide sur mes mains.|le toucher", "Le chat a un poil tout doux.|le toucher", "Le radiateur est brûlant.|le toucher", "Je sens une écharde piquer mon doigt.|le toucher"]);
  var SENSQ = rows(["2|Avec quel sens peut-on être en danger si on ne fait pas attention aux odeurs de gaz ou de fumée ?|l'odorat|le goût,la vue,le toucher|Le nez nous <b>prévient</b> d'un danger : fumée, gaz, nourriture pourrie.",
    "2|Combien avons-nous de sens ?|5|3,4,7|Vue, ouïe, odorat, goût, toucher : <b>5 sens</b>.", "2|Quels sont les 4 goûts de base ?|sucré, salé, acide, amer|sucré, piquant, froid, doux,salé, chaud, mou, dur,rouge, vert, jaune, bleu|La langue reconnaît le <b>sucré, le salé, l'acide et l'amer</b>.",
    "3|Pourquoi un aliment a-t-il moins de goût quand on est enrhumé ?|parce que le nez est bouché|parce que la langue dort,parce que les yeux sont fermés,parce qu'on a froid|Le goût et l'<b>odorat</b> travaillent ensemble : nez bouché = moins de goût.",
    "3|Quelle partie de l'œil laisse entrer la lumière ?|la pupille|les cils,le sourcil,la paupière|La <b>pupille</b> est le petit rond noir : elle grandit dans le noir et rétrécit à la lumière.",
    "3|Les personnes aveugles lisent avec…|le toucher (le braille)|l'odorat,le goût,l'ouïe seulement|Le <b>braille</b> : des petits points en relief qu'on touche avec les doigts.",
    "3|Pourquoi faut-il éviter la musique trop forte dans les écouteurs ?|elle peut abîmer l'ouïe|elle rend aveugle,elle donne faim,elle fait grandir|Un bruit trop fort peut abîmer les <b>oreilles</b> pour toujours."]);
  add(5, S5A, {
    id: "s5-sens", icon: "👀", title: "Les cinq sens",
    desc: "Voir, entendre, sentir, goûter, toucher.",
    learn: [
      { t: "Mes 5 sens", h: SENS.map(function (s) { return s[0] + " <b>" + cap(s[1]) + "</b> : avec " + s[2]; }).join("<br>") + "<small>Les sens envoient des messages au cerveau, qui les comprend.</small>" },
      { t: "Ils me protègent", h: "👃 L'odeur de fumée m'avertit d'un incendie.<br>👂 J'entends une voiture arriver.<br>✋ Je retire ma main d'une casserole chaude.<br>👅 Je recrache un aliment pourri." }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) return bankQ(SENSQ, d);
      if (d === 1 && R(0, 1)) {
        var s = pick(SENS);
        return R(0, 1) ? U.choice("Avec quoi utilise-t-on <b>" + s[1] + "</b> ?" + big(s[0]), s[2], others(SENS, s[2], 2), { steps: [cap(s[1]) + " : avec <b>" + s[2] + "</b>."] })
          : U.choice("Quel sens utilise-t-on avec <b>" + s[2] + "</b> ?", s[1], others(SENS, s[1], 1), { steps: ["Avec " + s[2] + " : <b>" + s[1] + "</b>."] });
      }
      var x = pick(SITU), sn = SENS.filter(function (s) { return s[1] === x[1]; })[0];
      return U.choice("Quel sens j'utilise ?" + big(x[0]), x[1], others(SENS, x[1], 1), { steps: [sn[0] + " C'est avec " + sn[2] + " : <b>" + x[1] + "</b>."] });
    }
  });

  // Aliments : emoji | nom | groupe
  var GROUPS = ["les boissons", "les fruits et légumes", "les féculents", "les produits laitiers", "la viande, le poisson, les œufs", "les huiles et les noix", "les sucreries"];
  var FOOD = rows(["💧|l'eau|0", "🍎|la pomme|1", "🥕|la carotte|1", "🥦|le brocoli|1", "🍌|la banane|1", "🍊|l'orange|1", "🍞|le pain|2", "🍝|les pâtes|2", "🍚|le riz|2", "🥔|les pommes de terre|2",
    "🥛|le lait|3", "🧀|le fromage|3", "🍦|le yogourt glacé|6", "🍗|le poulet|4", "🐟|le poisson|4", "🥚|l'œuf|4", "🥜|les cacahuètes|5", "🌰|les noisettes|5", "🍫|le chocolat|6", "🍬|les bonbons|6", "🍩|le beignet|6", "🥤|le soda|6"]);
  var FOODQ = rows(["1|Quelle est la meilleure boisson quand on a soif ?|l'eau|le soda,le sirop,le thé froid sucré|L'<b>eau</b> : sans sucre, et notre corps en est fait aux 2/3 !",
    "1|Combien de portions de fruits et légumes faut-il par jour ?|5|1,2,10|On conseille <b>5 portions</b> par jour, de toutes les couleurs.", "2|À quoi servent surtout les féculents (pain, pâtes, riz) ?|à donner de l'énergie|à rendre les dents blanches,à mieux voir,à rien|Les féculents sont le « carburant » du corps : de l'<b>énergie</b> pour bouger et réfléchir.",
    "2|À quoi servent les produits laitiers ?|à avoir des os et des dents solides|à avoir chaud,à mieux entendre,à rien|Le lait et le fromage apportent du <b>calcium</b> pour les os et les dents.", "2|Que faut-il manger le moins souvent ?|les sucreries|les légumes,les fruits,le pain|Les <b>sucreries</b> sont au sommet de la pyramide : un petit plaisir, pas tous les jours.",
    "3|À quoi servent la viande, le poisson et les œufs ?|à construire les muscles|à avoir les cheveux bouclés,à mieux dormir,à avoir moins soif|Ils apportent des <b>protéines</b> qui construisent les muscles.", "3|Que se passe-t-il si on mange trop de sucre ?|on peut avoir des caries et prendre trop de poids|on grandit plus vite,on voit mieux la nuit,rien du tout|Trop de sucre : <b>caries</b> et risque de <b>surpoids</b>.",
    "3|Quel repas est le plus équilibré ?|pâtes, légumes, poisson, une pomme|frites, saucisse, soda, gâteau,chips, bonbons, chocolat,pain, pain, pain|Un repas équilibré a un <b>féculent</b>, des <b>légumes</b>, des <b>protéines</b> et un fruit."]);
  function pyramid() {
    var C = ["#5aaee8", "#7cc46b", "#e8c25a", "#f2f2f2", "#e5845a", "#c9a77c", "#e5484d"], L = ["Boissons", "Fruits et légumes", "Féculents", "Lait", "Viande, poisson, œufs", "Huiles, noix", "Sucreries"];
    var s = '<svg class="pic" viewBox="0 0 400 300" style="width:52vh;height:39vh">', lv = [[0], [1], [2], [3, 4], [5], [6]], h = 46;
    lv.forEach(function (row, i) {
      var y = 290 - (i + 1) * h, w0 = 380 - i * 60, x0 = 200 - w0 / 2, w = w0 / row.length;
      row.forEach(function (g, j) {
        s += '<rect x="' + (x0 + j * w + 2) + '" y="' + y + '" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="6" fill="' + C[g] + '"/><text x="' + (x0 + j * w + w / 2) + '" y="' + (y + h / 2 + 4) + '" font-size="' + (w < 120 ? 12 : 15) + '" font-weight="700" text-anchor="middle" fill="#222">' + L[g] + "</text>";
      });
    });
    return s + "</svg>";
  }
  add(5, S5A, {
    id: "s5-aliments", icon: "🥦", title: "Bien manger",
    desc: "Les familles d'aliments et la pyramide alimentaire.",
    learn: [
      { t: "La pyramide alimentaire", h: pyramid() + "<small>En bas : ce qu'il faut beaucoup (eau, fruits et légumes). En haut : ce qu'il faut un peu.</small>" },
      { t: "Chaque famille a un rôle", h: "🍞 Féculents → l'<b>énergie</b><br>🥛 Produits laitiers → les <b>os</b> et les <b>dents</b><br>🍗 Viande, poisson, œufs → les <b>muscles</b><br>🍎 Fruits et légumes → les <b>vitamines</b><br>💧 L'eau → boire souvent !" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) return bankQ(FOODQ, d);
      var f = pick(FOOD), g = GROUPS[+f[2]];
      return U.choice("Dans quelle famille d'aliments range-t-on <b>" + f[1] + "</b> ?" + big(f[0]), g, shuffle(GROUPS.filter(function (x) { return x !== g; })), { steps: [f[0] + " " + cap(f[1]) + " → <b>" + g + "</b>."] });
    }
  });

  // Animaux : emoji | nom | classe | régime | milieu | corps couvert de
  var ANIM = rows(["🐄|la vache|mammifère|herbivore|la ferme|poils", "🐇|le lapin|mammifère|herbivore|la prairie|poils", "🦌|le cerf|mammifère|herbivore|la forêt|poils", "🐺|le loup|mammifère|carnivore|la forêt|poils",
    "🦁|le lion|mammifère|carnivore|la savane|poils", "🦒|la girafe|mammifère|herbivore|la savane|poils", "🐻|l'ours|mammifère|omnivore|la forêt|poils", "🐗|le sanglier|mammifère|omnivore|la forêt|poils",
    "🐬|le dauphin|mammifère|carnivore|la mer|", "🦇|la chauve-souris|mammifère|carnivore||poils", "🦅|l'aigle|oiseau|carnivore|la montagne|plumes", "🦉|la chouette|oiseau|carnivore|la forêt|plumes",
    "🐔|la poule|oiseau|omnivore|la ferme|plumes", "🐧|le manchot|oiseau|carnivore|la banquise|plumes", "🐟|la truite|poisson|carnivore|la rivière|écailles", "🦈|le requin|poisson|carnivore|la mer|écailles",
    "🐍|le serpent|reptile|carnivore||écailles", "🦎|le lézard|reptile|carnivore||écailles", "🐊|le crocodile|reptile|carnivore|le fleuve|écailles", "🐸|la grenouille|amphibien|carnivore|l'étang|peau nue",
    "🦋|le papillon|insecte|herbivore|la prairie|", "🐝|l'abeille|insecte|herbivore|la prairie|", "🐞|la coccinelle|insecte|carnivore|le jardin|"]);
  var CLASSES = ["mammifère", "oiseau", "poisson", "reptile", "amphibien", "insecte"];
  var CLASS_TIP = { "mammifère": "Les mammifères ont des <b>poils</b> et les petits boivent le <b>lait</b> de leur mère.", oiseau: "Les oiseaux ont des <b>plumes</b>, un bec, et pondent des œufs.",
    poisson: "Les poissons vivent dans l'eau, respirent avec des <b>branchies</b> et ont des nageoires.", reptile: "Les reptiles ont des <b>écailles</b> et pondent des œufs.",
    amphibien: "Les amphibiens ont une <b>peau nue</b> ; les petits (têtards) vivent dans l'eau.", insecte: "Les insectes ont <b>6 pattes</b> et un corps en 3 parties." };
  var REGIME = { herbivore: "mange des plantes", carnivore: "mange d'autres animaux", omnivore: "mange de tout : plantes et animaux" };
  var ANIMQ = rows(["2|Combien de pattes a un insecte ?|6|4,8,10|Les insectes ont toujours <b>6 pattes</b>.", "2|L'araignée est-elle un insecte ?|non, elle a 8 pattes|oui, comme la fourmi,oui, car elle est petite,non, elle a 6 pattes|L'araignée a <b>8 pattes</b> : c'est un arachnide.",
    "2|Le dauphin est-il un poisson ?|non, c'est un mammifère|oui,non, c'est un reptile,non, c'est un oiseau|Le dauphin respire de l'air et allaite ses petits : c'est un <b>mammifère</b>.", "2|Comment s'appelle le petit de la grenouille ?|le têtard|la larve,le poussin,le girino|Le <b>têtard</b> vit dans l'eau, puis devient grenouille.",
    "3|Que fait la marmotte en hiver ?|elle hiberne|elle part en Afrique,elle change de couleur,elle chasse|La marmotte <b>hiberne</b> : elle dort tout l'hiver dans son terrier.", "3|Que fait l'hirondelle en automne ?|elle migre vers l'Afrique|elle hiberne,elle creuse un terrier,elle change ses plumes en poils|L'hirondelle <b>migre</b> vers les pays chauds.",
    "3|Dans quel ordre se transforme le papillon ?|œuf, chenille, chrysalide, papillon|chenille, œuf, papillon, chrysalide,œuf, papillon, chenille, chrysalide,chrysalide, œuf, chenille, papillon|C'est la <b>métamorphose</b> : œuf → chenille → chrysalide → papillon.",
    "3|La chauve-souris est un…|mammifère|oiseau,insecte,reptile|Elle vole, mais elle a des poils et allaite ses petits : c'est un <b>mammifère</b>."]);
  add(5, S5B, {
    id: "s5-animaux", icon: "🦊", title: "Les animaux",
    desc: "Classer les animaux, ce qu'ils mangent, où ils vivent.",
    learn: [
      { t: "Les grandes familles", h: CLASSES.map(function (c) { return "<b>" + cap(c) + "</b> : " + CLASS_TIP[c].replace(/^Les [a-zé]+ /, ""); }).join("<br>") },
      { t: "Que mangent-ils ?", h: "🐄 <b>Herbivore</b> : mange des plantes<br>🐺 <b>Carnivore</b> : mange d'autres animaux<br>🐻 <b>Omnivore</b> : mange de tout" }
    ],
    gen: function (d) {
      if (d === 3 && R(0, 2) === 0 || d === 2 && R(0, 4) === 0) return bankQ(ANIMQ, d);
      var a = pick(ANIM), kinds = ["cl", "rg"];
      if (a[4]) kinds.push("mi"); if (a[5] && d >= 2) kinds.push("co");
      var k = pick(kinds), n = cap(a[1]);
      if (k === "cl") return U.choice(n + " " + a[0] + " est un…", a[2], shuffle(CLASSES.filter(function (c) { return c !== a[2]; })), { steps: [CLASS_TIP[a[2]], n + " est un <b>" + a[2] + "</b>."] });
      if (k === "rg") return U.choice("Comment se nourrit " + a[1] + " " + a[0] + " ?", a[3], ["herbivore", "carnivore", "omnivore"].filter(function (x) { return x !== a[3]; }), { steps: [n + " " + REGIME[a[3]] + " : il est <b>" + a[3] + "</b>."] });
      if (k === "mi") return U.choice("Où vit " + a[1] + " " + a[0] + " ?", a[4], others(ANIM, a[4], 4).slice(0, 3), { steps: [n + " : <b>" + a[4] + "</b>."] });
      return U.choice("Le corps " + (/^l'/.test(a[1]) ? "de " + a[1] : a[1].replace(/^le /, "du ").replace(/^la /, "de la ")) + " " + a[0] + " est couvert de…", a[5], ["poils", "plumes", "écailles", "peau nue"].filter(function (x) { return x !== a[5]; }), { steps: [CLASS_TIP[a[2]]] });
    }
  });

  // Une plante avec ses parties numérotées
  var PARTS = [["la fleur", 150, 52], ["une feuille", 205, 132], ["la tige", 158, 175], ["les racines", 150, 262]];
  var ROLE = rows(["les racines|puisent l'eau dans le sol et tiennent la plante", "la tige|transporte la sève et tient la plante debout", "les feuilles|fabriquent la nourriture grâce à la lumière",
    "la fleur|sert à faire des graines (la reproduction)", "le fruit|protège les graines", "la graine|peut donner une nouvelle plante"]);
  function plant(nums) {
    var s = '<svg class="pic" viewBox="0 0 300 300" style="width:36vh;height:36vh"><rect x="0" y="215" width="300" height="85" fill="#8a6a45"/>';
    s += '<path d="M150 215 L150 300 M150 230 L120 270 M150 240 L180 285 M150 250 L130 295 M150 225 L185 255" stroke="#f0e2c0" stroke-width="5" fill="none" stroke-linecap="round"/>';
    s += '<path d="M150 215 L150 70" stroke="#3f9a3f" stroke-width="9"/><ellipse cx="190" cy="130" rx="38" ry="14" fill="#4fb54f" transform="rotate(-25 190 130)"/><ellipse cx="110" cy="160" rx="38" ry="14" fill="#4fb54f" transform="rotate(25 110 160)"/>';
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; s += '<circle cx="' + (150 + 20 * Math.cos(a)).toFixed(1) + '" cy="' + (58 + 20 * Math.sin(a)).toFixed(1) + '" r="15" fill="#ff7fc8"/>'; }
    s += '<circle cx="150" cy="58" r="12" fill="#ffd94a"/>';
    if (nums) PARTS.forEach(function (p, i) { var x = i === 2 ? 185 : p[1] + (i === 1 ? 45 : 50), y = p[2]; s += '<line x1="' + p[1] + '" y1="' + p[2] + '" x2="' + x + '" y2="' + y + '" stroke="#fff" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="13" fill="#ffc94a" stroke="#222" stroke-width="2"/><text x="' + x + '" y="' + (y + 6) + '" font-size="17" font-weight="800" text-anchor="middle" fill="#222">' + (i + 1) + "</text>"; });
    return s + "</svg>";
  }
  var PLANTQ = rows(["1|De quoi une plante a-t-elle besoin pour vivre ?|d'eau, de lumière et d'air|de sucre et de lait,de musique,de rien du tout|Une plante a besoin d'<b>eau</b>, de <b>lumière</b> et d'<b>air</b> (et de sels minéraux).",
    "1|Que devient une graine qu'on arrose ?|elle germe|elle fond,elle disparaît,elle devient un caillou|La graine <b>germe</b> : une petite racine et une petite tige sortent.", "2|Qu'arrive-t-il à une plante laissée dans le noir ?|elle jaunit et dépérit|elle pousse plus vite,elle devient bleue,rien|Sans <b>lumière</b>, la plante ne peut pas fabriquer sa nourriture.",
    "2|Quel insecte aide les fleurs à faire des fruits en transportant le pollen ?|l'abeille|la fourmi,le moustique,la mouche|L'<b>abeille</b> transporte le pollen de fleur en fleur : c'est la pollinisation.", "3|Dans quel ordre pousse une plante ?|graine, pousse, plante, fleur, fruit|fleur, graine, fruit, pousse, plante,fruit, plante, graine, fleur, pousse,pousse, fruit, graine, plante, fleur|Graine → germination → pousse → plante → fleur → fruit (avec de nouvelles graines).",
    "3|Les feuilles des arbres comme le chêne tombent en…|automne|printemps,été,hiver|En <b>automne</b>, les feuilles changent de couleur et tombent.", "3|Où se trouvent les graines de la pomme ?|à l'intérieur du fruit|dans les racines,dans les feuilles,sur la tige|Les pépins (graines) sont <b>dans le fruit</b>."]);
  add(5, S5B, {
    id: "s5-plantes", icon: "🌱", title: "Les plantes",
    desc: "Les parties d'une plante et ce dont elle a besoin.",
    learn: [
      { t: "Les parties d'une plante", h: '<div class="lrow">' + plant(true) + "<div>1. la <b>fleur</b><br>2. une <b>feuille</b><br>3. la <b>tige</b><br>4. les <b>racines</b></div></div>" },
      { t: "À quoi servent-elles ?", h: ROLE.map(function (r) { return "<b>" + cap(r[0]) + "</b> " + r[1]; }).join("<br>") }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["num", "num", "role"]) : pick(["num", "role", "role", "bank"]);
      if (k === "bank") return bankQ(PLANTQ, d);
      if (k === "num") {
        var i = R(0, 3), p = PARTS[i];
        return R(0, 1) ? U.choice("Quelle partie de la plante porte le numéro <b>" + (i + 1) + "</b> ?" + plant(true), p[0], PARTS.filter(function (x) { return x !== p; }).map(function (x) { return x[0]; }), { steps: ["Le numéro " + (i + 1) + " montre <b>" + p[0] + "</b>."] })
          : U.choice("Quel numéro montre <b>" + p[0] + "</b> ?" + plant(true), String(i + 1), ["1", "2", "3", "4"].filter(function (x) { return x !== String(i + 1); }), { steps: [cap(p[0]) + " : numéro <b>" + (i + 1) + "</b>."] });
      }
      var r = pick(ROLE);
      return R(0, 1) ? U.choice("À quoi " + (/^les/.test(r[0]) ? "servent " : "sert ") + r[0] + " ?", r[1], shuffle(others(ROLE, r[1], 1)), { steps: [cap(r[0]) + " " + r[1] + "."] })
        : U.choice("Quelle partie de la plante " + r[1] + " ?", r[0], shuffle(others(ROLE, r[0], 0)), { steps: [cap(r[0]) + " " + r[1] + "."] });
    }
  });

  var STATES = ["solide (glace)", "liquide", "gazeuse (vapeur)"];
  var CHANGES = rows(["la glace fond et devient de l'eau|la fusion", "l'eau gèle et devient de la glace|la solidification", "l'eau chauffe et devient de la vapeur|l'évaporation", "la vapeur refroidit et redevient de l'eau|la condensation"]);
  var EAUQ = rows(["1|À quelle température l'eau gèle-t-elle ?|0 °C|100 °C,10 °C,−20 °C|L'eau gèle à <b>0 °C</b>.", "1|À quelle température l'eau bout-elle ?|100 °C|0 °C,50 °C,1000 °C|L'eau bout à <b>100 °C</b>.",
    "2|Que sont les nuages ?|des gouttelettes d'eau|de la fumée,du coton,de la neige toujours|Les nuages sont faits de minuscules <b>gouttelettes d'eau</b> (ou de cristaux de glace).", "2|Pourquoi le linge sèche-t-il dehors ?|l'eau s'évapore|l'eau gèle,le vent mange l'eau,l'eau tombe par terre|Avec le soleil et le vent, l'eau <b>s'évapore</b>.",
    "2|Pourquoi des gouttes apparaissent-elles sur un verre très froid ?|la vapeur de l'air se condense|le verre transpire,il pleut dans la cuisine,le verre fond|La vapeur d'eau de l'air touche le verre froid et <b>se condense</b> en gouttes.", "3|D'où vient l'énergie qui fait tourner le cycle de l'eau ?|du Soleil|de la Lune,du vent seulement,des volcans|Le <b>Soleil</b> chauffe l'eau des mers et des lacs, qui s'évapore.",
    "3|Quelle quantité d'eau douce sur Terre peut-on boire facilement ?|très peu (moins de 1 %)|la moitié,presque toute,les 3/4|La plupart de l'eau est salée (mers) ou gelée : <b>très peu</b> est buvable. Il faut l'économiser !"]);
  var CYCLE = ["l'eau des lacs et des mers s'évapore", "la vapeur forme des nuages", "il pleut ou il neige", "l'eau coule dans les rivières jusqu'aux lacs"];
  add(5, S5C, {
    id: "s5-eau", icon: "💧", title: "L'eau dans tous ses états",
    desc: "Glace, eau, vapeur et le cycle de l'eau.",
    learn: [
      { t: "Trois états", h: "🧊 <b>Solide</b> : la glace (en dessous de 0 °C)<br>💧 <b>Liquide</b> : l'eau (entre 0 et 100 °C)<br>♨️ <b>Gazeux</b> : la vapeur d'eau (quand elle bout, à 100 °C, ou en s'évaporant)" },
      { t: "Les changements d'état", h: CHANGES.map(function (c) { return "<b>" + cap(c[1]) + "</b> : " + c[0]; }).join("<br>") },
      { t: "Le cycle de l'eau", h: "☀️ " + CYCLE.join("<br>➜ ") + "<br>… et ça recommence !" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["temp", "temp", "bank"]) : d === 2 ? pick(["temp", "chg", "bank"]) : pick(["chg", "cycle", "bank", "temp"]);
      if (k === "bank") return bankQ(EAUQ, d);
      if (k === "temp") {
        var t = pick([-15, -8, -3, 5, 20, 37, 60, 85, 110, 130]), st = t < 0 ? 0 : t < 100 ? 1 : 2;
        return U.choice("À <b>" + (t < 0 ? "−" + (-t) : t) + " °C</b>, l'eau pure est…", STATES[st], STATES.filter(function (x, i) { return i !== st; }), { steps: ["En dessous de 0 °C : solide. Entre 0 et 100 °C : liquide. Au-dessus de 100 °C : gazeuse.", "À " + t + " °C : <b>" + STATES[st] + "</b>."] });
      }
      if (k === "chg") { var c = pick(CHANGES); return U.choice("Comment s'appelle ce changement ?" + big(cap(c[0]) + "."), c[1], others(CHANGES, c[1], 1), { steps: [cap(c[0]) + " : c'est <b>" + c[1] + "</b>."] }); }
      return U.orderItems("Remets les étapes du <b>cycle de l'eau</b> dans l'ordre.", CYCLE, "", { sep: " → ", steps: ["Le Soleil chauffe l'eau, qui s'évapore ; la vapeur forme des nuages ; il pleut ; l'eau revient aux lacs et aux mers.", CYCLE.join(" → ")] });
    }
  });

  var SEASONS = ["le printemps", "l'été", "l'automne", "l'hiver"];
  var MONTHS = [["janvier", 3], ["février", 3], ["avril", 0], ["mai", 0], ["juillet", 1], ["août", 1], ["octobre", 2], ["novembre", 2]];
  var CIELQ = rows(["1|Pourquoi y a-t-il le jour et la nuit ?|parce que la Terre tourne sur elle-même|parce que le Soleil s'éteint,parce que la Lune cache le Soleil,parce que les nuages cachent le Soleil|La Terre fait un tour sur elle-même en <b>24 heures</b> : le côté éclairé a le jour, l'autre la nuit.",
    "1|Combien de temps met la Terre pour faire un tour sur elle-même ?|24 heures|1 heure,1 semaine,1 an|Un tour = <b>un jour et une nuit</b> = 24 heures.", "2|Combien de temps met la Terre pour faire le tour du Soleil ?|1 an|1 jour,1 mois,10 ans|Un tour du Soleil = <b>une année</b> (365 jours).",
    "2|Qu'est-ce que la Lune ?|un satellite qui tourne autour de la Terre|une étoile,une planète comme la Terre,un nuage|La <b>Lune</b> tourne autour de la Terre en un mois environ.", "2|La Lune produit-elle sa propre lumière ?|non, elle est éclairée par le Soleil|oui, comme une lampe,oui, seulement la nuit,non, elle est éclairée par la Terre|La Lune <b>renvoie</b> la lumière du Soleil.",
    "2|En été, les journées sont…|longues|courtes,toujours de 12 heures,sans soleil|En été, il fait jour <b>longtemps</b> (jusqu'à 21 h 30 environ en Suisse).", "3|Qu'est-ce que le Soleil ?|une étoile|une planète,un satellite,une comète|Le Soleil est une <b>étoile</b> : une immense boule de gaz très chaude.",
    "3|Pourquoi la Lune change-t-elle de forme ?|on voit plus ou moins sa partie éclairée|elle se casse et se répare,des nuages la cachent,elle grandit et rétrécit|Ce sont les <b>phases</b> de la Lune : pleine lune, croissant…", "3|Le jour le plus court de l'année est en…|décembre|juin,mars,septembre|Vers le <b>21 décembre</b> (solstice d'hiver)."]);
  add(5, S5C, {
    id: "s5-ciel", icon: "🌍", title: "Le jour, la nuit et les saisons",
    desc: "La Terre tourne : jours, nuits, saisons et la Lune.",
    learn: [
      { t: "Le jour et la nuit", h: "🌍 La Terre <b>tourne sur elle-même</b> en 24 heures.<br>☀️ Le côté tourné vers le Soleil : c'est le <b>jour</b>.<br>🌙 L'autre côté : c'est la <b>nuit</b>." },
      { t: "Les saisons", h: "La Terre fait le <b>tour du Soleil</b> en un an. On a 4 saisons :<br>🌷 printemps (mars → juin) · ☀️ été (juin → septembre)<br>🍂 automne (septembre → décembre) · ❄️ hiver (décembre → mars)" }
    ],
    gen: function (d) {
      if (R(0, 1) || d === 3) return bankQ(CIELQ, d);
      if (R(0, 1)) { var m = pick(MONTHS); return U.choice("En quelle saison est le mois de <b>" + m[0] + "</b> ?", SEASONS[m[1]], SEASONS.filter(function (x, i) { return i !== m[1]; }), { steps: ["Printemps : mars à juin · été : juin à septembre · automne : septembre à décembre · hiver : décembre à mars.", m[0] + " → <b>" + SEASONS[m[1]] + "</b>."] }); }
      var i = R(0, 3);
      return U.choice("Quelle saison vient après <b>" + SEASONS[i] + "</b> ?", SEASONS[(i + 1) % 4], SEASONS.filter(function (x, j) { return j !== (i + 1) % 4; }), { steps: ["Printemps → été → automne → hiver → printemps…", "Après " + SEASONS[i] + " : <b>" + SEASONS[(i + 1) % 4] + "</b>."] });
    }
  });

  /* ============================ 7H ============================ */
  // Organes : nom | rôle | système
  var ORG = rows(["le cœur|pompe le sang dans tout le corps|la circulation", "les poumons|font entrer l'oxygène dans le sang|la respiration", "l'estomac|brasse et digère les aliments|la digestion",
    "l'intestin grêle|fait passer les nutriments des aliments dans le sang|la digestion", "le cerveau|commande le corps, pense et se souvient|le système nerveux", "les reins|nettoient le sang et fabriquent l'urine|l'excrétion",
    "le squelette|soutient le corps et protège les organes|le mouvement", "les muscles|font bouger les os|le mouvement"]);
  var CORPSQ = rows(["1|Combien d'os a un adulte ?|206|26,100,1000|Un adulte a environ <b>206 os</b>.", "1|Quel os protège le cerveau ?|le crâne|les côtes,le fémur,la colonne vertébrale|Le <b>crâne</b> est une boîte solide qui protège le cerveau.",
    "1|Que protègent les côtes ?|le cœur et les poumons|le cerveau,l'estomac seulement,les jambes|La <b>cage thoracique</b> (les côtes) protège le cœur et les poumons.", "2|Quel est l'os le plus long du corps ?|le fémur|le tibia,l'humérus,la colonne vertébrale|Le <b>fémur</b>, l'os de la cuisse.",
    "2|Comment s'appelle l'endroit où deux os se rejoignent et bougent ?|une articulation|un muscle,un tendon,une veine|Le genou, le coude, l'épaule sont des <b>articulations</b>.", "2|Quel gaz nos poumons prennent-ils dans l'air ?|l'oxygène|le gaz carbonique,l'hélium,la vapeur|On <b>inspire</b> l'oxygène et on <b>expire</b> le gaz carbonique.",
    "2|Que sent-on en mettant deux doigts sur le poignet ?|le pouls (les battements du cœur)|les os,la digestion,la respiration|Le <b>pouls</b> : à chaque battement, le cœur envoie du sang.", "3|Dans quel ordre passent les aliments ?|bouche, œsophage, estomac, intestins|estomac, bouche, intestins, œsophage,bouche, estomac, œsophage, intestins,œsophage, bouche, intestins, estomac|Bouche → <b>œsophage</b> → estomac → intestin grêle → gros intestin.",
    "3|Pourquoi le cœur bat-il plus vite quand on court ?|les muscles ont besoin de plus d'oxygène|le cœur a peur,il fait plus chaud,on a faim|Les muscles travaillent : il leur faut plus de <b>sang et d'oxygène</b>.", "3|Que font les dents ?|elles coupent et broient les aliments|elles digèrent le sucre,elles font respirer,elles protègent le cerveau|Les <b>dents</b> commencent la digestion en coupant et broyant."]);
  add(7, S7A, {
    id: "s7-corps", icon: "🦴", title: "Le squelette et les organes",
    desc: "Os, muscles, cœur, poumons, digestion.",
    learn: [
      { t: "Bouger", h: "🦴 Le <b>squelette</b> (206 os) soutient le corps et protège les organes.<br>💪 Les <b>muscles</b> tirent sur les os pour les faire bouger.<br>Les os bougent aux <b>articulations</b> (genou, coude…)." },
      { t: "Les organes", h: ORG.slice(0, 6).map(function (o) { return "<b>" + cap(o[0]) + "</b> " + o[1] + "."; }).join("<br>") },
      { t: "Le trajet des aliments", h: "👄 bouche → œsophage → estomac → intestin grêle → gros intestin<small>Dans l'intestin grêle, les bonnes choses passent dans le sang, qui les apporte partout dans le corps.</small>" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["fn", "org", "bank"]) : pick(["fn", "org", "sys", "bank", "bank"]);
      if (k === "bank") return bankQ(CORPSQ, d);
      var o = pick(ORG);
      if (k === "fn") return U.choice("Quel est le rôle " + (/^les/.test(o[0]) ? "des " + o[0].slice(4) : /^l'/.test(o[0]) ? "de " + o[0] : "du " + o[0].slice(3)) + " ?", o[1], others(ORG, o[1], 1), { steps: [cap(o[0]) + " " + o[1] + "."] });
      if (k === "org") return U.choice("Quel organe " + o[1] + " ?", o[0], others(ORG, o[0], 0), { steps: [cap(o[0]) + " " + o[1] + "."] });
      return U.choice("À quelle fonction du corps participe" + (/^les/.test(o[0]) ? "nt " : " ") + o[0] + " ?", o[2], others(ORG, o[2], 2), { steps: [cap(o[0]) + " " + o[1] + " : c'est " + o[2] + "."] });
    }
  });

  var CHAINS = [["🌿 l'herbe", "🐇 le lapin", "🦊 le renard"], ["🌾 les graines", "🐭 la souris", "🦉 la chouette"], ["🍃 les feuilles", "🐛 la chenille", "🐦 la mésange", "🦅 l'épervier"],
    ["🌿 l'herbe", "🦗 la sauterelle", "🐸 la grenouille", "🐍 le serpent"], ["🌱 les algues", "🐠 le petit poisson", "🐟 le brochet"], ["🌿 les plantes", "🦌 le chevreuil", "🐺 le loup"],
    ["🌰 les noisettes", "🐿️ l'écureuil", "🦅 l'aigle"]];
  function chainTxt(c) { return '<div class="big">' + c.join(" → ") + "</div>"; }
  var CHAINQ = rows(["1|D'où vient toute l'énergie d'une chaîne alimentaire ?|du Soleil|de la pluie,du renard,de la terre|Les plantes utilisent la lumière du <b>Soleil</b> pour fabriquer leur nourriture.",
    "2|Que veut dire la flèche → dans une chaîne alimentaire ?|« est mangé par »|« mange »,« habite chez »,« a peur de »|L'herbe → le lapin : l'herbe <b>est mangée par</b> le lapin.", "2|Qui sont les décomposeurs ?|les vers de terre, les champignons, les bactéries|les lions et les loups,les fleurs,les oiseaux|Les <b>décomposeurs</b> transforment les feuilles mortes et les cadavres en terre riche.",
    "2|Pourquoi les plantes sont-elles appelées « producteurs » ?|elles fabriquent leur propre nourriture|elles produisent du lait,elles mangent des insectes,elles font du bruit|Grâce à la lumière, à l'eau et à l'air, les plantes <b>fabriquent</b> leur nourriture.",
    "3|Si tous les renards disparaissent, que se passe-t-il pour les lapins ?|ils deviennent trop nombreux|ils disparaissent aussi,rien ne change,ils deviennent carnivores|Sans prédateur, les lapins se multiplient… et mangent trop d'herbe ! Tout est <b>lié</b>.",
    "3|Plusieurs chaînes alimentaires reliées entre elles forment…|un réseau alimentaire|une pyramide,un troupeau,un cycle de l'eau|Dans la nature, les chaînes se croisent : c'est un <b>réseau alimentaire</b>.",
    "3|Un animal qui chasse d'autres animaux est un…|prédateur|proie,producteur,décomposeur|Le <b>prédateur</b> chasse ; l'animal chassé est sa <b>proie</b>."]);
  add(7, S7B, {
    id: "s7-chaines", icon: "🦊", title: "Les chaînes alimentaires",
    desc: "Qui mange qui ? Producteurs, herbivores, carnivores.",
    learn: [
      { t: "Une chaîne alimentaire", h: chainTxt(CHAINS[0]) + "La flèche veut dire « <b>est mangé par</b> ».<br>🌿 L'herbe est le <b>producteur</b> : elle fabrique sa nourriture avec la lumière.<br>🐇 Le lapin est un <b>herbivore</b> (consommateur 1).<br>🦊 Le renard est un <b>carnivore</b> (consommateur 2)." },
      { t: "Les décomposeurs", h: "🐛 Vers de terre, 🍄 champignons et bactéries transforment les feuilles mortes et les restes en <b>terre riche</b>, qui nourrit à nouveau les plantes." }
    ],
    gen: function (d) {
      var c = pick(CHAINS), k = d === 1 ? pick(["prod", "eat", "bank"]) : d === 2 ? pick(["eat", "role", "order", "bank"]) : pick(["order", "role", "bank", "bank"]);
      if (k === "bank") return bankQ(CHAINQ, d);
      if (k === "order") return U.orderItems("Remets la chaîne alimentaire dans l'ordre (la flèche veut dire « est mangé par »).", c, "", { sep: " → ", steps: ["On commence par le <b>producteur</b> (la plante).", c.join(" → ")] });
      var all = []; CHAINS.forEach(function (x) { x.forEach(function (y) { if (all.indexOf(y) < 0) all.push(y); }); });
      if (k === "prod") return U.choice("Dans cette chaîne, qui est le <b>producteur</b> ?" + chainTxt(c), c[0], c.slice(1), { steps: ["Le producteur est la <b>plante</b> : elle fabrique sa nourriture.", "Ici : <b>" + c[0] + "</b>."] });
      if (k === "eat") { var i = R(0, c.length - 2); return U.choice("Dans cette chaîne, qui mange <b>" + c[i].replace(/^\S+ /, "") + "</b> ?" + chainTxt(c), c[i + 1], c.filter(function (x, j) { return j !== i + 1; }), { steps: ["La flèche part de celui qui est mangé et va vers celui qui mange.", c[i] + " → <b>" + c[i + 1] + "</b>."] }); }
      var j = R(1, c.length - 1), good = j === 1 ? "herbivore" : "carnivore";
      return U.choice("Dans cette chaîne, " + c[j] + " est…" + chainTxt(c), good, ["herbivore", "carnivore", "producteur"].filter(function (x) { return x !== good; }), { steps: [j === 1 ? "Il mange la plante : c'est un <b>herbivore</b>." : "Il mange un autre animal : c'est un <b>carnivore</b>."] });
    }
  });

  // Arbres : nom | feuillu ou conifère | fruit
  var TREES = rows(["le chêne|feuillu|le gland", "le hêtre|feuillu|la faine", "l'érable|feuillu|la samare (« l'hélicoptère »)", "le châtaignier|feuillu|la châtaigne", "le noisetier|feuillu|la noisette", "le marronnier|feuillu|le marron",
    "le sapin blanc|conifère|un cône dressé", "l'épicéa|conifère|un cône pendant", "le pin|conifère|la pomme de pin", "le mélèze|conifère|un petit cône"]);
  var FORETQ = rows(["1|Quel est l'arbre le plus répandu dans les forêts suisses ?|l'épicéa|le palmier,le baobab,l'olivier|L'<b>épicéa</b> (souvent appelé « sapin rouge »).", "1|Un arbre qui a des aiguilles est un…|conifère|feuillu,buisson,champignon|Aiguilles et cônes : c'est un <b>conifère</b>.",
    "2|Quel conifère perd ses aiguilles en hiver ?|le mélèze|l'épicéa,le sapin blanc,le pin|Le <b>mélèze</b> devient tout doré en automne, puis perd ses aiguilles.", "2|Comment connaître l'âge d'un arbre coupé ?|en comptant les cernes du tronc|en mesurant les feuilles,en comptant les branches,en le pesant|Chaque année, l'arbre fabrique un <b>cerne</b> (un anneau) dans le tronc.",
    "2|À la montagne, pourquoi la forêt est-elle si importante ?|elle protège des avalanches et des glissements de terrain|elle fait de l'ombre aux skieurs,elle empêche la neige de tomber,elle fait peur aux loups|La forêt <b>retient</b> la neige et la terre : c'est une forêt protectrice.",
    "3|Quels sont les étages de la forêt, du bas vers le haut ?|mousses, herbes, buissons, arbres|arbres, buissons, herbes, mousses,herbes, arbres, mousses, buissons,buissons, mousses, arbres, herbes|Ce sont les <b>strates</b> de la forêt.", "3|Quel gaz les arbres rejettent-ils pour nous ?|l'oxygène|le gaz carbonique,la fumée,l'hélium|Les arbres absorbent le gaz carbonique et rejettent de l'<b>oxygène</b>.",
    "3|Que font les champignons dans la forêt ?|ils décomposent les feuilles et le bois mort|ils mangent les écureuils,ils fabriquent les glands,ils font pousser les aiguilles|Ce sont des <b>décomposeurs</b> : ils transforment les feuilles mortes en terre."]);
  add(7, S7B, {
    id: "s7-foret", icon: "🌲", title: "La forêt et ses arbres",
    desc: "Feuillus, conifères, fruits des arbres, rôle de la forêt.",
    learn: [
      { t: "Feuillus et conifères", h: "🌳 <b>Feuillus</b> : des feuilles larges, qui tombent en automne (chêne, hêtre, érable…).<br>🌲 <b>Conifères</b> : des aiguilles et des cônes, verts toute l'année (épicéa, sapin, pin…) — sauf le <b>mélèze</b> !" },
      { t: "Les fruits des arbres", h: TREES.slice(0, 6).map(function (t) { return cap(t[0]) + " → <b>" + t[2] + "</b>"; }).join("<br>") },
      { t: "La forêt nous aide", h: "🌬️ Elle fabrique de l'<b>oxygène</b>.<br>⛰️ Elle protège des <b>avalanches</b>.<br>🌲 Elle donne du <b>bois</b>.<br>🦌 Elle abrite les <b>animaux</b>." }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["type", "fruit", "bank"]) : pick(["type", "fruit", "bank", "bank"]);
      if (k === "bank") return bankQ(FORETQ, d);
      var t = pick(TREES);
      if (k === "type") return U.choice(cap(t[0]) + " est un…", t[1], ["feuillu", "conifère"].filter(function (x) { return x !== t[1]; }).concat(["buisson"]), { steps: [t[1] === "feuillu" ? "Il a des feuilles larges : c'est un <b>feuillu</b>." : "Il a des aiguilles et des cônes : c'est un <b>conifère</b>."] });
      var ft = TREES.filter(function (x) { return x[1] === "feuillu"; }), f = pick(ft);
      return U.choice("De quel arbre vient <b>" + f[2] + "</b> ?", f[0], others(ft, f[0], 0), { steps: [cap(f[2]) + " est le fruit " + (/^l'/.test(f[0]) ? "de " + f[0] : "du " + f[0].slice(3)) + "."] });
    }
  });

  var PLANETS = [["Mercure", "#b5a58c", 7], ["Vénus", "#e8c27a", 11], ["la Terre", "#4a90d9", 11], ["Mars", "#d0623a", 9], ["Jupiter", "#d9a36a", 26], ["Saturne", "#e3cf8f", 22], ["Uranus", "#8fd3e0", 16], ["Neptune", "#4a6fd9", 16]];
  function solar(nums) {
    var s = '<svg class="pic" viewBox="0 0 515 140" style="width:100%;height:auto;max-height:30vh"><circle cx="-40" cy="70" r="85" fill="#ffc94a"/>', x = 70;
    PLANETS.forEach(function (p, i) {
      x += p[2] + 12;
      if (i === 5) s += '<ellipse cx="' + x + '" cy="70" rx="' + (p[2] + 12) + '" ry="6" fill="none" stroke="#c9b37a" stroke-width="3"/>';
      s += '<circle cx="' + x + '" cy="70" r="' + p[2] + '" fill="' + p[1] + '"/>';
      s += '<text x="' + x + '" y="' + (nums ? 128 : 125) + '" font-size="' + (nums ? 20 : 13) + '" font-weight="700" text-anchor="middle" fill="#fff">' + (nums ? i + 1 : p[0].replace("la ", "")) + "</text>";
      x += p[2] + 12;
    });
    return s + "</svg>";
  }
  var SOLQ = rows(["1|Quelle est la plus grande planète ?|Jupiter|la Terre,Mars,Mercure|<b>Jupiter</b> est si grande qu'on pourrait y mettre plus de 1000 Terres !", "1|Quelle planète est entourée de beaux anneaux ?|Saturne|Mars,Vénus,la Terre|Les anneaux de <b>Saturne</b> sont faits de glace et de cailloux.",
    "1|Quelle planète appelle-t-on la planète rouge ?|Mars|Jupiter,Neptune,Vénus|Le sol de <b>Mars</b> est rouge (de la rouille !).", "2|Combien y a-t-il de planètes dans le système solaire ?|8|9,7,12|<b>8 planètes</b> (Pluton est une planète naine).",
    "2|Quelle est la planète la plus chaude ?|Vénus|Mercure,Mars,Jupiter|<b>Vénus</b> : son épais nuage garde la chaleur (plus de 450 °C).", "2|Quelle planète est la plus proche du Soleil ?|Mercure|Vénus,la Terre,Neptune|<b>Mercure</b> est la 1re planète.",
    "3|Qu'est-ce qui fait tenir les planètes autour du Soleil ?|la gravitation (l'attraction)|le vent,des câbles invisibles,la lumière|Le Soleil <b>attire</b> les planètes : c'est la gravitation.", "3|Combien de temps met la lumière du Soleil pour arriver sur Terre ?|environ 8 minutes|1 seconde,1 jour,1 an|Environ <b>8 minutes</b>, alors qu'elle va à 300'000 km par seconde !",
    "3|Quelles planètes sont faites surtout de gaz ?|Jupiter, Saturne, Uranus, Neptune|Mercure, Vénus, la Terre, Mars,la Terre et la Lune,aucune|Les 4 planètes <b>géantes</b> sont gazeuses ; les 4 premières sont rocheuses."]);
  var PN = PLANETS.map(function (p) { return p[0]; });
  add(7, S7C, {
    id: "s7-systeme", icon: "🌞", title: "Le système solaire",
    desc: "Le Soleil, les 8 planètes, la Lune.",
    learn: [
      { t: "Les 8 planètes", h: solar(false) + "Depuis le Soleil : Mercure, Vénus, la Terre, Mars, Jupiter, Saturne, Uranus, Neptune.<small>Truc : « <b>M</b>e <b>V</b>oici <b>T</b>oute <b>M</b>ouillée, <b>J</b>'ai <b>S</b>uivi <b>U</b>n <b>N</b>uage. »</small>" },
      { t: "Rocheuses et gazeuses", h: "⛰️ Les 4 premières sont <b>rocheuses</b> (petites, avec un sol).<br>☁️ Les 4 dernières sont <b>gazeuses</b> (géantes).<br>🌙 La <b>Lune</b> est le satellite de la Terre." }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["num", "bank", "next"]) : d === 2 ? pick(["num", "next", "bank", "rank"]) : pick(["order", "bank", "rank", "next"]);
      if (k === "bank") return bankQ(SOLQ, d);
      var i = R(0, 7);
      if (k === "num") return U.choice("Quelle planète porte le numéro <b>" + (i + 1) + "</b> ?" + solar(true), PN[i], shuffle(PN.filter(function (x, j) { return j !== i && Math.abs(j - i) <= 3; })), { steps: ["On compte depuis le Soleil.", "N° " + (i + 1) + " : <b>" + PN[i] + "</b>."] });
      if (k === "rank") return U.num("En partant du Soleil, " + PN[i] + " est la planète numéro… ?", i + 1, { steps: [PN.join(", ") + ".", PN[i] + " est la <b>" + (i + 1) + (i ? "e" : "re") + "</b>."] });
      if (k === "next") { i = R(0, 6); return U.choice("Quelle planète vient juste après <b>" + PN[i] + "</b> (en s'éloignant du Soleil) ?", PN[i + 1], shuffle(PN.filter(function (x, j) { return j !== i + 1 && j !== i; })), { steps: [PN.join(" → "), "Après " + PN[i] + " : <b>" + PN[i + 1] + "</b>."] }); }
      var pick4 = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort(function (a, b) { return a - b; });
      return U.orderItems("Range ces planètes de la plus <b>proche</b> à la plus <b>éloignée</b> du Soleil.", pick4.map(function (j) { return PN[j]; }), "", { sep: " → ", steps: [PN.join(" → ")] });
    }
  });

  var MATS = rows(["une vitre|transparent", "un verre d'eau|transparent", "une bouteille en plastique transparent|transparent", "du papier calque|translucide", "une vitre de douche dépolie|translucide", "un abat-jour en tissu fin|translucide",
    "un livre|opaque", "une planche en bois|opaque", "un carton|opaque", "une porte|opaque", "un mur|opaque", "une cuillère en métal|opaque"]);
  var MAT_TIP = { transparent: "La lumière passe et on voit <b>clairement</b> à travers.", translucide: "La lumière passe un peu, mais on ne voit pas nettement à travers.", opaque: "La lumière ne passe <b>pas du tout</b> : derrière, il y a une ombre." };
  var LUMQ = rows(["1|Laquelle est une source de lumière ?|une bougie allumée|la Lune,un miroir,une vitre|La bougie <b>produit</b> sa lumière. La Lune et le miroir la renvoient seulement.", "1|À midi, quand le soleil est haut, les ombres sont…|courtes|très longues,invisibles,bleues|Soleil <b>haut</b> = ombre <b>courte</b>. Le soir, soleil bas = ombre longue.",
    "2|Comment se déplace la lumière ?|en ligne droite|en zigzag,en tournant en rond,seulement vers le bas|La lumière va <b>tout droit</b> : c'est pour ça qu'il y a des ombres.", "2|Que faut-il pour avoir une ombre ?|une source de lumière et un objet opaque|seulement de l'eau,un objet transparent,le noir complet|Un objet <b>opaque</b> bloque la lumière : derrière lui, il y a l'ombre.",
    "2|Si j'approche ma main de la lampe, son ombre sur le mur devient…|plus grande|plus petite,toute ronde,invisible|Plus l'objet est <b>près</b> de la lampe, plus son ombre est <b>grande</b>.", "3|Combien de couleurs voit-on dans un arc-en-ciel ?|7|3,5,12|Rouge, orange, jaune, vert, bleu, indigo, violet : <b>7 couleurs</b>.",
    "3|Pourquoi voit-on la Lune la nuit ?|elle renvoie la lumière du Soleil|elle brûle comme le Soleil,elle a des lampes,elle brille grâce aux étoiles|La Lune est un objet <b>éclairé</b>, pas une source.", "3|À quelle vitesse va la lumière ?|environ 300'000 km par seconde|100 km/h,1000 km par heure,aussi vite que le son|Elle est bien plus rapide que le son : on voit l'éclair <b>avant</b> d'entendre le tonnerre !"]);
  var OPP = { "à l'est": "à l'ouest", "à l'ouest": "à l'est", "au sud": "au nord" };
  add(7, S7D, {
    id: "s7-lumiere", icon: "🔦", title: "La lumière et les ombres",
    desc: "Sources de lumière, ombres, transparent ou opaque.",
    learn: [
      { t: "Les sources de lumière", h: "☀️ 💡 🕯️ Une <b>source</b> produit de la lumière : le Soleil, une lampe, une bougie.<br>🌙 Les autres objets sont <b>éclairés</b> : ils renvoient la lumière (la Lune, un miroir)." },
      { t: "Les ombres", h: "La lumière va en <b>ligne droite</b>. Un objet <b>opaque</b> la bloque : derrière, c'est l'ombre.<br>L'ombre est toujours du côté <b>opposé</b> à la lumière.<small>Le matin, le soleil est à l'est : les ombres vont vers l'ouest.</small>" },
      { t: "Transparent, translucide, opaque", h: "🔍 <b>Transparent</b> : on voit à travers (vitre).<br>📄 <b>Translucide</b> : la lumière passe un peu (papier calque).<br>📕 <b>Opaque</b> : la lumière ne passe pas (bois, carton)." }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["mat", "bank", "shadow"]) : pick(["mat", "bank", "bank", "shadow"]);
      if (k === "bank") return bankQ(LUMQ, d);
      if (k === "mat") { var m = pick(MATS); return U.choice(cap(m[0]) + ", c'est…", m[1], ["transparent", "translucide", "opaque"].filter(function (x) { return x !== m[1]; }), { steps: [MAT_TIP[m[1]]] }); }
      var sun = pick([["le matin", "à l'est"], ["le soir", "à l'ouest"], ["à midi", "au sud"]]);
      return U.choice("En Suisse, " + sun[0] + ", le soleil est " + sun[1] + ".<br>De quel côté est l'ombre d'un arbre ?", OPP[sun[1]], ["à l'est", "à l'ouest", "au sud", "au nord"].filter(function (x) { return x !== OPP[sun[1]]; }), { steps: ["L'ombre est toujours du côté <b>opposé</b> au soleil.", "Soleil " + sun[1] + " → ombre <b>" + OPP[sun[1]] + "</b>."] });
    }
  });

  // Électricité : un circuit dessiné (pile, ampoule, interrupteur, et parfois un objet dans le circuit)
  var COND = rows(["une clé en métal|1", "un trombone|1", "une pièce de monnaie|1", "une cuillère en métal|1", "une mine de crayon|1", "du papier aluminium|1",
    "une gomme|0", "un bâton en bois|0", "une règle en plastique|0", "un élastique|0", "un morceau de verre|0", "une feuille de papier|0", "un bouchon en liège|0"]);
  function circuit(closed, obj) {
    var s = '<svg class="pic" viewBox="0 0 340 220" style="width:70vh;height:45vh"><g stroke="#e8ecf8" stroke-width="5" fill="none" stroke-linecap="round">';
    s += '<path d="M60 40 L140 40 M180 40 L260 40 L260 85 M260 135 L260 180 ' + (obj ? "L195 180 M125 180 L60 180" : "L60 180") + ' L60 125 M60 95 L60 40"/></g>';
    s += '<line x1="40" y1="95" x2="80" y2="95" stroke="#e8ecf8" stroke-width="5"/><line x1="50" y1="125" x2="70" y2="125" stroke="#e8ecf8" stroke-width="10"/><text x="92" y="100" font-size="18" fill="#ffc94a" font-weight="800">+</text><text x="20" y="116" font-size="15" fill="#c9d3ee">pile</text>';
    s += '<circle cx="160" cy="40" r="20" fill="#2a3352" stroke="#e8ecf8" stroke-width="4"/><path d="M148 40 Q154 28 160 40 Q166 52 172 40" stroke="#ffc94a" stroke-width="3" fill="none"/><text x="160" y="80" font-size="15" fill="#c9d3ee" text-anchor="middle">ampoule</text>';
    s += '<circle cx="260" cy="85" r="5" fill="#e8ecf8"/><circle cx="260" cy="135" r="5" fill="#e8ecf8"/><line x1="260" y1="135" x2="' + (closed ? 260 : 232) + '" y2="' + (closed ? 85 : 95) + '" stroke="#ffc94a" stroke-width="5" stroke-linecap="round"/><text x="272" y="116" font-size="13" fill="#c9d3ee">inter-</text><text x="272" y="131" font-size="13" fill="#c9d3ee">rupteur</text>';
    if (obj) s += '<rect x="125" y="168" width="70" height="24" rx="6" fill="' + (obj === "∅" ? "none" : "#55618a") + '" stroke="' + (obj === "∅" ? "none" : "#e8ecf8") + '"/><text x="160" y="212" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">' + (obj === "∅" ? "fil coupé" : obj) + "</text>";
    return s + "</svg>";
  }
  var ELECQ = rows(["1|Peut-on jouer avec une prise électrique de la maison ?|non, jamais : c'est très dangereux|oui, avec un trombone,oui, si on a les mains mouillées,oui, si c'est la nuit|Le courant de la maison (230 volts) peut <b>tuer</b>. On n'y touche jamais !",
    "1|Qu'est-ce qui fournit l'électricité dans un circuit de classe ?|la pile|l'ampoule,l'interrupteur,le fil|La <b>pile</b> est le générateur du circuit.", "2|À quoi sert l'interrupteur ?|à ouvrir ou fermer le circuit|à rendre la lumière plus forte,à recharger la pile,à changer la couleur|Interrupteur fermé : le courant passe. Ouvert : il ne passe plus.",
    "2|Pourquoi les fils électriques sont-ils entourés de plastique ?|le plastique est isolant et nous protège|pour faire joli,pour que le courant aille plus vite,pour que le fil soit plus lourd|Le métal conduit le courant ; le <b>plastique</b>, isolant, nous protège.", "2|Que faut-il pour que l'ampoule s'allume ?|un circuit fermé|un circuit ouvert,un fil coupé,une gomme dans le circuit|Le courant doit pouvoir faire <b>tout le tour</b> : le circuit doit être fermé.",
    "3|Que faire si on voit un câble électrique tombé par terre ?|ne pas toucher et appeler un adulte|le ramasser,marcher dessus,l'arroser|<b>Ne jamais toucher</b> et prévenir un adulte.", "3|Où ne faut-il jamais utiliser un sèche-cheveux branché ?|près de la baignoire pleine|dans la chambre,au salon,dans le couloir|Eau + électricité = <b>danger</b> d'électrocution.",
    "3|Les piles usagées vont…|au point de collecte des piles|à la poubelle normale,dans le lac,dans le compost|Les piles contiennent des produits <b>toxiques</b> : on les rapporte au magasin."]);
  add(7, S7D, {
    id: "s7-electricite", icon: "💡", title: "L'électricité",
    desc: "Le circuit électrique, conducteurs et isolants, la sécurité.",
    learn: [
      { t: "Un circuit électrique", h: '<div class="lrow">' + circuit(true) + "<div>Une <b>pile</b>, des <b>fils</b>, une <b>ampoule</b> et un <b>interrupteur</b>.<br>Si le circuit est <b>fermé</b> (une boucle sans trou), le courant passe : l'ampoule s'allume.</div></div>" },
      { t: "Conducteurs et isolants", h: "⚡ <b>Conducteurs</b> : le courant passe → les métaux (fer, cuivre, aluminium), la mine de crayon.<br>🚫 <b>Isolants</b> : le courant ne passe pas → plastique, bois, verre, caoutchouc, papier." },
      { t: "Attention, danger !", h: "La pile de classe est sans danger. Mais le courant des <b>prises</b> (230 V) peut <b>tuer</b>.<br>Jamais de doigts ou d'objets dans une prise, jamais d'appareil près de l'eau !" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["sw", "cond", "bank"]) : pick(["obj", "cond", "bank", "sw", "obj"]);
      if (k === "bank") return bankQ(ELECQ, d);
      if (k === "cond") {
        var c = pick(COND), good = c[1] === "1" ? "conducteur" : "isolant";
        return U.choice("Le courant électrique passe-t-il dans <b>" + c[0] + "</b> ?", good === "conducteur" ? "oui, c'est un conducteur" : "non, c'est un isolant", [good === "conducteur" ? "non, c'est un isolant" : "oui, c'est un conducteur"],
          { steps: [c[1] === "1" ? "C'est du métal (ou du graphite) : le courant passe, c'est un <b>conducteur</b>." : "Le courant ne passe pas : c'est un <b>isolant</b>."] });
      }
      var closed = k === "sw" ? R(0, 1) === 1 : R(0, 3) > 0, o = k === "obj" ? pick(COND.concat([["∅", "0"]])) : null;
      var on = closed && (!o || o[1] === "1");
      var why = !closed ? "L'interrupteur est <b>ouvert</b> : le courant ne peut pas faire le tour." : o && o[0] === "∅" ? "Le fil est <b>coupé</b> : le circuit est ouvert." : o && o[1] === "0" ? cap(o[0]) + " est un <b>isolant</b> : le courant ne passe pas." : o ? cap(o[0]) + " est un <b>conducteur</b> et l'interrupteur est fermé : le circuit est fermé." : "L'interrupteur est <b>fermé</b> : le courant fait tout le tour.";
      return U.yesno("L'ampoule s'allume-t-elle ?" + circuit(closed, o ? o[0] : null), on, { steps: [why, on ? "L'ampoule <b>s'allume</b>." : "L'ampoule <b>ne s'allume pas</b>."] });
    }
  });
})();
