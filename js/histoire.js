/* Histoire 5H et 7H (PER romand, canton de Fribourg) : le temps qui passe, autrefois, Fribourg au Moyen Âge, les châteaux, la préhistoire, les Romains, la naissance de la Suisse */
(function () {
  "use strict";
  var T = window.THEMES = window.THEMES || [];
  var R = U.R, pick = U.pick, shuffle = U.shuffle, big = U.big;
  // chaque thème est rangé à la fin de son chapitre (la carte d'aventure reste en ordre)
  function add(grade, chapter, o) {
    o.grade = grade; o.subject = "histoire"; o.chapter = chapter;
    var at = -1; T.forEach(function (t, i) { if (t.grade === grade && t.subject === "histoire" && t.chapter === chapter) at = i; });
    if (at < 0) T.push(o); else T.splice(at + 1, 0, o);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function rows(a) { return a.map(function (s) { return s.split("|"); }); }
  function bankQ(B, d) {
    var ok = B.filter(function (r) { var l = +r[0]; return l === d || l === d - 1; }), r = pick(ok.length ? ok : B);
    return U.choice(r[1], r[2], r[3].split(","), { steps: (r[4] ? [r[4]] : []).concat(["Réponse : <b>" + r[2] + "</b>"]) });
  }

  /* ---------- Le temps : siècles, chiffres romains, dates ---------- */
  function roman(n) {
    var V = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]], s = "";
    V.forEach(function (v) { while (n >= v[0]) { s += v[1]; n -= v[0]; } });
    return s;
  }
  function century(y) { return y > 0 ? Math.floor((y - 1) / 100) + 1 : Math.floor((-y - 1) / 100) + 1; }
  function sAr(c, neg) { return c + (c === 1 ? "er" : "e") + " siècle" + (neg ? " av. J.-C." : ""); }
  function sRo(c, neg) { return roman(c) + (c === 1 ? "er" : "e") + " siècle" + (neg ? " av. J.-C." : ""); }
  function yr(y) { return y < 0 ? (-y) + " av. J.-C." : String(y); }
  // Des événements : année | ce qui s'est passé
  var EV = rows(["-4000|Des villages sont construits au bord des lacs suisses (palafittes)", "-58|Jules César bat les Helvètes à Bibracte", "70|Avenches (Aventicum) devient une grande ville romaine",
    "612|Le moine Gall s'installe près du lac de Constance", "1157|Le duc Berthold IV de Zähringen fonde Fribourg", "1291|Uri, Schwytz et Unterwald signent le Pacte fédéral",
    "1315|Bataille de Morgarten", "1386|Bataille de Sempach", "1476|Bataille de Morat contre Charles le Téméraire", "1481|Fribourg entre dans la Confédération", "1492|Christophe Colomb arrive en Amérique",
    "1848|La Suisse a sa première Constitution fédérale", "1882|Ouverture du tunnel ferroviaire du Gothard", "1969|Le premier homme marche sur la Lune", "1971|Les Suissesses obtiennent le droit de vote",
    "1979|Le Jura devient le 26e canton", "2016|Ouverture du tunnel de base du Gothard"]);
  EV.forEach(function (e) { e.y = +e[0]; });
  function frise(list) {
    var s = '<div class="frise">';
    list.forEach(function (e) { s += '<div class="fev"><b>' + yr(e.y) + "</b><span>" + e[1] + "</span></div>"; });
    return s + "</div>";
  }

  var H5A = "Le temps qui passe", H5B = "Fribourg au Moyen Âge";
  var H7A = "La préhistoire et l'Antiquité", H7B = "Le Moyen Âge", H7C = "La naissance de la Suisse";

  /* ============================ 5H ============================ */
  add(5, H5A, {
    id: "h5-frise", icon: "📅", title: "La frise du temps",
    desc: "Ranger des événements, les siècles, calculer des durées.",
    learn: [
      { t: "La frise chronologique", h: "Sur une frise, on range les événements dans l'<b>ordre</b> où ils se sont passés : du plus <b>ancien</b> (à gauche) au plus <b>récent</b> (à droite)." + frise([EV[4], EV[5], EV[9], EV[11]]) },
      { t: "Les siècles", h: "Un <b>siècle</b> = 100 ans.<br>De l'an 1 à l'an 100 : le 1er siècle.<br>De 1901 à 2000 : le 20e siècle.<br>Nous vivons au <b>21e siècle</b> (depuis 2001).<small>Truc : pour 1481, je prends les 2 premiers chiffres (14) et j'ajoute 1 → 15e siècle.</small>" },
      { t: "Calculer une durée", h: "Fribourg est fondée en 1157 et entre dans la Confédération en 1481.<br>Combien d'années entre les deux ?" + big("1481 − 1157 = 324 ans") }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["age", "order", "sc"]) : d === 2 ? pick(["age", "order", "sc", "dur"]) : pick(["order", "sc", "dur"]);
      if (k === "age") {
        var who = pick([["Mamie", "née"], ["Papi", "né"], ["Le grand-oncle Paul", "né"], ["Tante Julie", "née"]]), b = R(1940, 1990), now = 2026;
        return U.num(who[0] + " est " + who[1] + " en <b>" + b + "</b>.<br>Quel âge aura-t-" + (who[1] === "née" ? "elle" : "il") + " en <b>" + now + "</b> ?", now - b, { unit: "ans", steps: ["Je calcule l'écart entre les deux années :", now + " − " + b + " = <b>" + (now - b) + " ans</b>"] });
      }
      if (k === "dur") {
        var e = shuffle(EV.filter(function (x) { return x.y > 0; })).slice(0, 2).sort(function (a, b) { return a.y - b.y; });
        return U.num("Combien d'années se sont écoulées entre ces deux événements ?<br>• " + e[0].y + " : " + e[0][1] + "<br>• " + e[1].y + " : " + e[1][1], e[1].y - e[0].y, { unit: "ans", steps: ["On soustrait la date la plus ancienne de la plus récente.", e[1].y + " − " + e[0].y + " = <b>" + (e[1].y - e[0].y) + " ans</b>"] });
      }
      if (k === "sc") {
        var y = R(2, 20) * 100 + R(1, 99), c = century(y);
        return U.choice("En quel siècle est l'année <b>" + y + "</b> ?", sAr(c), [sAr(c - 1), sAr(c + 1), sAr(Math.floor(y / 100) === c ? c - 2 : Math.floor(y / 100))].filter(function (x) { return x !== sAr(c); }),
          { steps: ["Je prends les 2 premiers chiffres : " + String(y).slice(0, -2) + ", et j'ajoute 1.", y + " → <b>" + sAr(c) + "</b>."] });
      }
      var list = shuffle(EV.filter(function (x) { return x.y > 1000; })).slice(0, d === 1 ? 3 : 4).sort(function (a, b) { return a.y - b.y; });
      return U.orderItems("Range ces événements du plus <b>ancien</b> au plus <b>récent</b>.", list.map(function (e) { return e.y + " · " + e[1]; }), "", { sep: " → ", steps: ["Je compare les années : la plus petite est la plus ancienne.", list.map(function (e) { return e.y; }).join(" → ")] });
    }
  });

  var OBJ = rows(["la lampe à pétrole|la lampe électrique", "le téléphone à cadran|le smartphone", "la machine à écrire|l'ordinateur", "le lavoir|la machine à laver", "la diligence|le train", "la plume et l'encrier|le stylo à bille",
    "le disque vinyle|la musique sur internet", "le poêle à bois|le chauffage central", "le moulin à café à manivelle|la machine à café électrique", "l'appareil photo à pellicule|l'appareil photo numérique", "la glacière avec un bloc de glace|le réfrigérateur"]);
  var AUTREFOIS = rows(["1|Comment appelle-t-on les traces qui nous renseignent sur le passé ?|les sources|les rumeurs,les jeux,les recettes|Les <b>sources</b> : objets, écrits, photos, témoignages, bâtiments.",
    "1|Qui peut nous raconter comment c'était il y a 60 ans ?|nos grands-parents|un bébé,un chat,personne|Les <b>témoins</b> du passé, comme nos grands-parents, sont une source.", "2|Une vieille photo de classe est…|une source historique|une invention,une légende,un conte|Une photo est une <b>source</b> : elle montre comment c'était.",
    "2|Il y a 100 ans, comment la plupart des gens se déplaçaient-ils à la campagne ?|à pied, à cheval ou en char|en avion,en trottinette électrique,en voiture électrique|Les voitures étaient très rares : on marchait ou on prenait le <b>cheval</b>.",
    "2|Il y a 100 ans, beaucoup d'enfants de la campagne…|aidaient à la ferme|jouaient aux jeux vidéo,regardaient la télévision,avaient un téléphone portable|Les enfants <b>aidaient</b> aux travaux des champs et s'occupaient des animaux.",
    "3|Quelle source est un écrit ?|une vieille lettre|une épée,une poterie,un château|Les <b>écrits</b> : lettres, journaux, registres. Les objets et les bâtiments sont d'autres sources.",
    "3|Où peut-on voir des objets anciens ?|dans un musée|dans un supermarché,à la piscine,au cinéma|Le <b>musée</b> garde et montre les traces du passé.", "3|Avant l'électricité, comment éclairait-on les maisons le soir ?|avec des bougies et des lampes à huile|avec des lampes de poche,avec des écrans,on ne voyait jamais rien|<b>Bougies</b>, lampes à huile ou à pétrole."]);
  add(5, H5A, {
    id: "h5-autrefois", icon: "🕰️", title: "Autrefois et aujourd'hui",
    desc: "La vie d'avant, les objets anciens, les traces du passé.",
    learn: [
      { t: "Comment c'était avant ?", h: "Au temps de nos arrière-grands-parents, il n'y avait ni télévision, ni ordinateur, ni téléphone portable.<br>On lavait le linge au <b>lavoir</b>, on se chauffait avec un <b>poêle à bois</b>, on écrivait à la <b>plume</b>." },
      { t: "Les sources", h: "Pour connaître le passé, on cherche des <b>traces</b> :<br>🏺 des objets · 📜 des écrits · 📷 des photos · 👵 des témoignages · 🏰 des bâtiments" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 1) || d === 1 && R(0, 3) === 0) return bankQ(AUTREFOIS, d);
      var o = pick(OBJ), oth = shuffle(OBJ.filter(function (x) { return x !== o; }));
      if (R(0, 1)) return U.choice("Lequel de ces objets est le plus <b>ancien</b> ?", o[0], oth.slice(0, 3).map(function (x) { return x[1]; }), { steps: [cap(o[0]) + " date d'autrefois.", "Aujourd'hui, on utilise plutôt " + o[1] + "."] });
      return U.choice("Autrefois on utilisait <b>" + o[0] + "</b>.<br>Qu'utilise-t-on aujourd'hui à la place ?", o[1], oth.slice(0, 3).map(function (x) { return x[1]; }), { steps: [cap(o[0]) + " → aujourd'hui <b>" + o[1] + "</b>."] });
    }
  });

  var FRIB = rows(["1|Qui a fondé la ville de Fribourg ?|le duc Berthold IV de Zähringen|Jules César,Guillaume Tell,Charles le Téméraire|En <b>1157</b>, le duc <b>Berthold IV de Zähringen</b> fonde Fribourg.", "1|En quelle année Fribourg a-t-elle été fondée ?|1157|1291,1481,1848|Fribourg a été fondée en <b>1157</b>.",
    "1|Quelle rivière entoure la vieille ville de Fribourg ?|la Sarine|le Rhône,l'Aar,le Rhin|La <b>Sarine</b> fait une grande boucle autour de la vieille ville.", "1|Pourquoi Fribourg a-t-elle été construite sur un rocher au-dessus de la Sarine ?|pour être facile à défendre|pour avoir une belle vue,pour pêcher,par hasard|La falaise et la rivière <b>protègent</b> la ville des attaques.",
    "2|Quelle grande église gothique domine la vieille ville ?|la cathédrale Saint-Nicolas|la cathédrale de Lausanne,le Grossmünster,la basilique Saint-Pierre|La <b>cathédrale Saint-Nicolas</b> et sa tour de 74 m.", "2|De quoi la ville était-elle entourée pour se protéger ?|de remparts avec des tours et des portes|d'une forêt,d'un grand lac,de rien du tout|Des <b>remparts</b> : on voit encore des tours (tour Rouge, tour des Chats…) et des portes.",
    "2|Comment s'appellent les quartiers en bas, au bord de la Sarine ?|la Basse-Ville|le Plateau,la Haute-Ville,les Alpes|L'<b>Auge</b> et la <b>Neuveville</b> forment la Basse-Ville, au bord de la Sarine.", "2|Quel pont couvert en bois traverse la Sarine dans l'Auge ?|le pont de Berne|le pont du Mont-Blanc,le pont de la Poya,le pont Chauderon|Le <b>pont de Berne</b> est un vieux pont couvert en bois.",
    "3|En quelle année Fribourg entre-t-elle dans la Confédération ?|1481|1157,1291,1815|En <b>1481</b>, avec Soleure.", "3|Quelle bataille célèbre a eu lieu en 1476 près de Fribourg ?|la bataille de Morat|la bataille de Morgarten,la bataille de Sempach,la bataille de Marignan|À <b>Morat</b>, les Confédérés battent Charles le Téméraire, duc de Bourgogne.",
    "3|Que raconte la légende du tilleul de Fribourg ?|un messager a couru de Morat à Fribourg avec un rameau de tilleul|un roi a planté un arbre d'or,un chevalier a dormi sous un arbre,un dragon vivait dans un arbre|Le messager annonce la victoire, tombe épuisé ; son rameau planté devient un <b>tilleul</b>. La course Morat-Fribourg rappelle cette légende !",
    "3|Au Moyen Âge, de quoi vivaient beaucoup d'artisans de Fribourg ?|du travail du cuir et du drap (tissu)|du pétrole,des ordinateurs,du tourisme|Les tanneurs (cuir) et les drapiers (tissu) travaillaient au bord de la <b>Sarine</b>."]);
  add(5, H5B, {
    id: "h5-fribourg", icon: "⛪", title: "La fondation de Fribourg",
    desc: "Berthold de Zähringen, la ville au-dessus de la Sarine.",
    learn: [
      { t: "Une ville neuve", h: "En <b>1157</b>, le duc <b>Berthold IV de Zähringen</b> fonde Fribourg sur un rocher, dans une boucle de la <b>Sarine</b>.<br>La rivière et les falaises protègent la ville." },
      { t: "Une ville fortifiée", h: "Au Moyen Âge, la ville s'entoure de <b>remparts</b>, de <b>tours</b> et de <b>portes</b>.<br>On construit la <b>cathédrale Saint-Nicolas</b>.<br>Les artisans travaillent le cuir et le tissu dans la Basse-Ville." },
      { t: "Fribourg devient suisse", h: "En <b>1476</b>, les Confédérés gagnent la bataille de <b>Morat</b>.<br>En <b>1481</b>, Fribourg entre dans la Confédération." }
    ],
    gen: function (d) { return bankQ(FRIB, d); }
  });

  // Un château fort dessiné avec ses parties numérotées
  var CPARTS = [["le donjon", 160, 62], ["une tour", 260, 140], ["les créneaux", 105, 103], ["le pont-levis", 160, 203], ["les douves", 62, 205]];
  var CROLE = rows(["le donjon|la plus haute tour, où vit le seigneur et où l'on se réfugie en dernier", "les créneaux|les « dents » en haut des murs, pour se cacher et tirer", "le pont-levis|le pont qu'on remonte pour fermer l'entrée",
    "les douves|le fossé rempli d'eau autour du château", "les remparts|les murs épais qui entourent le château", "la herse|la grille en fer qui descend devant la porte"]);
  function castle() {
    var s = '<svg class="pic" viewBox="0 0 320 240" style="width:52vh;height:39vh"><rect width="320" height="240" fill="#bcd3e6" opacity=".25"/><rect x="0" y="192" width="320" height="26" fill="#5aaee8"/><rect x="0" y="218" width="320" height="22" fill="#6aa55a"/>';
    function crenel(x0, x1, y) { var t = ""; for (var x = x0; x < x1; x += 16) t += '<rect x="' + x + '" y="' + (y - 10) + '" width="9" height="10" fill="#8b929c"/>'; return t; }
    s += '<rect x="130" y="30" width="60" height="90" fill="#9aa0a8"/>' + crenel(130, 190, 30) + '<line x1="160" y1="20" x2="160" y2="0" stroke="#333" stroke-width="2"/><polygon points="160,0 182,6 160,12" fill="#e5484d"/>';
    s += '<rect x="60" y="110" width="200" height="82" fill="#a9afb7"/>' + crenel(60, 260, 110);
    s += '<rect x="35" y="80" width="45" height="112" fill="#9aa0a8"/>' + crenel(35, 80, 80) + '<rect x="240" y="80" width="45" height="112" fill="#9aa0a8"/>' + crenel(240, 285, 80);
    s += '<path d="M145 192 L145 165 Q160 148 175 165 L175 192 Z" fill="#3b3b3b"/><polygon points="145,192 175,192 180,216 140,216" fill="#8a5a2b"/>';
    CPARTS.forEach(function (p, i) { s += '<circle cx="' + p[1] + '" cy="' + p[2] + '" r="12" fill="#ffc94a" stroke="#222" stroke-width="2"/><text x="' + p[1] + '" y="' + (p[2] + 6) + '" font-size="16" font-weight="800" text-anchor="middle" fill="#222">' + (i + 1) + "</text>"; });
    return s + "</svg>";
  }
  var MAQ = rows(["1|Qui vivait dans le château fort ?|le seigneur et sa famille|les paysans,les moines,personne|Le <b>seigneur</b> vivait au château avec sa famille, ses soldats et ses serviteurs.",
    "1|Qui travaillait la terre du seigneur ?|les paysans|les chevaliers,les moines,les rois|Les <b>paysans</b> cultivaient les champs et donnaient une partie de leur récolte au seigneur.",
    "1|Qui protégeait le château avec une armure et une épée ?|les chevaliers|les paysans,les marchands,les enfants|Les <b>chevaliers</b> combattaient à cheval.", "2|Qui copiait les livres à la main au Moyen Âge ?|les moines|les chevaliers,les paysans,les imprimeurs|Dans les monastères, les <b>moines</b> copiaient les livres à la main.",
    "2|Pourquoi construisait-on les châteaux sur des collines ?|pour voir arriver l'ennemi de loin|pour avoir moins froid,pour être près du lac,pour faire joli|En hauteur, on <b>surveille</b> la région et on se défend mieux.",
    "2|Que faisaient les paysans quand le château était attaqué ?|ils se réfugiaient derrière les remparts|ils partaient en vacances,ils allaient au cinéma,ils restaient dans les champs|Le château <b>protégeait</b> aussi les gens des alentours.",
    "3|Quel château célèbre de notre canton domine une petite cité médiévale ?|le château de Gruyères|le château de Chillon,le château de Versailles,le château de Thoune|Le <b>château de Gruyères</b> appartenait aux comtes de Gruyère.",
    "3|Comment devenait-on chevalier ?|lors d'une cérémonie appelée l'adoubement|en achetant un cheval,en allant à l'école,en gagnant à la loterie|L'<b>adoubement</b> : le jeune homme recevait ses armes."]);
  add(5, H5B, {
    id: "h5-chateau", icon: "🏰", title: "Le château fort",
    desc: "Les parties du château, seigneurs, chevaliers et paysans.",
    learn: [
      { t: "Le château fort", h: '<div class="lrow">' + castle() + "<div>1. le <b>donjon</b><br>2. une <b>tour</b><br>3. les <b>créneaux</b><br>4. le <b>pont-levis</b><br>5. les <b>douves</b></div></div>" },
      { t: "Qui vit autour du château ?", h: "👑 Le <b>seigneur</b> commande la région.<br>⚔️ Les <b>chevaliers</b> la défendent.<br>🌾 Les <b>paysans</b> cultivent la terre.<br>⛪ Les <b>moines</b> prient et copient les livres." }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["num", "num", "role"]) : pick(["num", "role", "bank", "bank"]);
      if (k === "bank") return bankQ(MAQ, d);
      if (k === "num") {
        var i = R(0, 4), p = CPARTS[i];
        return R(0, 1) ? U.choice("Quelle partie du château porte le numéro <b>" + (i + 1) + "</b> ?" + castle(), p[0], shuffle(CPARTS.filter(function (x) { return x !== p; }).map(function (x) { return x[0]; })), { steps: ["Le numéro " + (i + 1) + " montre <b>" + p[0] + "</b>."] })
          : U.choice("Quel numéro montre <b>" + p[0] + "</b> ?" + castle(), String(i + 1), shuffle(["1", "2", "3", "4", "5"].filter(function (x) { return x !== String(i + 1); })), { steps: [cap(p[0]) + " : numéro <b>" + (i + 1) + "</b>."] });
      }
      var r = pick(CROLE);
      return U.choice("Comment s'appelle " + r[1] + " ?", r[0], shuffle(CROLE.filter(function (x) { return x !== r; }).map(function (x) { return x[0]; })), { steps: [cap(r[0]) + " : " + r[1] + "."] });
    }
  });

  /* ============================ 7H ============================ */
  var PREQ = rows(["1|Comment vivaient les premiers humains ?|ils chassaient et cueillaient en se déplaçant|ils vivaient dans des immeubles,ils cultivaient des champs de blé,ils allaient au supermarché|Ce sont des <b>chasseurs-cueilleurs nomades</b> : ils suivent les animaux.",
    "1|Quelle découverte a changé la vie des hommes préhistoriques ?|la maîtrise du feu|l'électricité,la roue de vélo,le téléphone|Le <b>feu</b> : pour se chauffer, cuire la viande, éloigner les animaux.", "1|Où les hommes préhistoriques ont-ils peint des animaux ?|sur les parois des grottes|sur des feuilles de papier,sur des écrans,sur des châteaux|Les <b>peintures rupestres</b>, comme à Lascaux (France).",
    "1|Avec quelle pierre fabriquaient-ils des outils tranchants ?|le silex|le marbre,le sable,la craie|Le <b>silex</b> taillé fait des lames, des pointes de flèches, des grattoirs.", "2|Au néolithique, les humains deviennent…|agriculteurs et éleveurs|chasseurs nomades,chevaliers,marins|Ils cultivent les champs, élèvent des animaux et vivent dans des <b>villages</b> (sédentaires).",
    "2|Comment appelle-t-on les villages construits au bord des lacs suisses ?|les palafittes|les châteaux forts,les oppidums,les chalets|Les <b>palafittes</b> (villages lacustres), sur pilotis, au bord des lacs de Neuchâtel, Morat, Bienne…",
    "2|Quel animal a été apprivoisé en premier ?|le chien|le cheval,le chat,la vache|Le <b>chien</b>, descendant du loup, aide à la chasse depuis très longtemps.", "2|Quelle invention du néolithique sert à cuire et conserver les aliments ?|la poterie|le réfrigérateur,le verre,la conserve en métal|Les <b>poteries</b> en argile cuite.",
    "3|Quel métal (cuivre + étain) a donné son nom à un âge ?|le bronze|le fer,l'or,l'aluminium|L'<b>âge du bronze</b>, puis l'âge du fer.", "3|Qu'est-ce qui marque la fin de la préhistoire ?|l'invention de l'écriture|la découverte du feu,la fin des dinosaures,la naissance de la Suisse|Avec l'<b>écriture</b> (vers 3300 av. J.-C.) commence l'histoire.",
    "3|Qui est Ötzi ?|un homme de la préhistoire retrouvé dans un glacier des Alpes|un roi romain,un chevalier,un dinosaure|<b>Ötzi</b>, « l'homme des glaces », a vécu il y a plus de 5000 ans.", "3|Les hommes préhistoriques ont-ils vu des dinosaures ?|non, les dinosaures avaient disparu depuis longtemps|oui, ils les chassaient,oui, ils les élevaient,seulement en Suisse|Les dinosaures ont disparu il y a <b>66 millions d'années</b>, bien avant les humains."]);
  var AGES = ["le paléolithique (chasseurs-cueilleurs)", "le néolithique (premiers agriculteurs)", "l'âge du bronze", "l'âge du fer"];
  add(7, H7A, {
    id: "h7-prehistoire", icon: "🔥", title: "La préhistoire",
    desc: "Chasseurs-cueilleurs, premiers agriculteurs, palafittes.",
    learn: [
      { t: "Le paléolithique", h: "🦣 Les humains sont <b>chasseurs-cueilleurs</b> et <b>nomades</b>.<br>🔥 Ils maîtrisent le <b>feu</b>, taillent le <b>silex</b>, peignent dans les grottes." },
      { t: "Le néolithique", h: "🌾 Ils deviennent <b>agriculteurs</b> et <b>éleveurs</b>, et vivent dans des villages.<br>🏺 Ils inventent la <b>poterie</b>.<br>En Suisse, ils construisent des <b>palafittes</b> au bord des lacs." },
      { t: "Les âges des métaux", h: "Puis on apprend à travailler le métal : l'<b>âge du bronze</b>, puis l'<b>âge du fer</b>.<br>La préhistoire se termine avec l'invention de l'<b>écriture</b>." }
    ],
    gen: function (d) {
      if (d === 3 && R(0, 2) === 0) return U.orderItems("Range ces périodes de la plus <b>ancienne</b> à la plus <b>récente</b>.", AGES, "", { sep: " → ", steps: [AGES.join(" → ")] });
      return bankQ(PREQ, d);
    }
  });

  var ROMQ = rows(["1|Quel peuple celte vivait sur le Plateau suisse avant les Romains ?|les Helvètes|les Vikings,les Grecs,les Égyptiens|Les <b>Helvètes</b>. C'est pour ça que la Suisse s'appelle aussi « Helvetia » (CH = Confoederatio Helvetica).",
    "1|Quelle langue parlaient les Romains ?|le latin|le grec,l'allemand,l'anglais|Le <b>latin</b>.", "1|Quelle grande ville romaine se trouve près du lac de Morat ?|Avenches (Aventicum)|Zurich,Lugano,Genève|<b>Aventicum</b> était la capitale des Helvètes à l'époque romaine.",
    "2|Quel général romain a battu les Helvètes en 58 av. J.-C. ?|Jules César|Néron,Napoléon,Charlemagne|<b>Jules César</b> les a battus à Bibracte (en France actuelle).", "2|Dans quel monument d'Avenches assistait-on aux combats de gladiateurs ?|l'amphithéâtre|la cathédrale,le château fort,le donjon|L'<b>amphithéâtre</b> d'Avenches pouvait accueillir 16'000 personnes.",
    "2|Quelle autre ville romaine se trouve près de Bâle ?|Augusta Raurica|Pompéi,Rome,Athènes|<b>Augusta Raurica</b> (Augst) a un grand théâtre romain.", "2|Qu'ont construit les Romains pour voyager et transporter des marchandises ?|des routes pavées|des autoroutes,des aéroports,des voies ferrées|Les <b>routes romaines</b> reliaient tout l'Empire.",
    "3|Comment les Romains amenaient-ils l'eau dans les villes ?|par des aqueducs|par des tuyaux en plastique,par camion,avec des seaux|Les <b>aqueducs</b> transportaient l'eau sur de longues distances.", "3|Comment s'appelaient les bains publics romains ?|les thermes|les piscines,les fontaines,les arènes|Aux <b>thermes</b>, on se lavait, on se reposait et on discutait.",
    "3|Quelles langues viennent du latin ?|le français, l'italien et le romanche|l'allemand et l'anglais,le chinois,le russe|Ce sont des langues <b>romanes</b>, filles du latin."]);
  var ROMN = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 19, 20, 21, 40, 50, 90, 100, 500, 1000];
  add(7, H7A, {
    id: "h7-romains", icon: "🏛️", title: "Les Helvètes et les Romains",
    desc: "Les Helvètes, Jules César, Aventicum, les chiffres romains.",
    learn: [
      { t: "Les Helvètes", h: "Avant les Romains, des <b>Celtes</b> vivent sur le Plateau : les <b>Helvètes</b>.<br>En <b>58 av. J.-C.</b>, ils veulent partir vers l'ouest, mais <b>Jules César</b> les bat et les renvoie chez eux." },
      { t: "Les Romains en Suisse", h: "Les Romains construisent des <b>villes</b> (Aventicum = Avenches, Augusta Raurica), des <b>routes</b>, des <b>thermes</b>, des <b>amphithéâtres</b>.<br>On parle <b>latin</b>, la langue d'où vient le français." },
      { t: "Les chiffres romains", h: "I = 1 · V = 5 · X = 10 · L = 50 · C = 100 · D = 500 · M = 1000" + big("XIV = 10 + 4 = 14") + "<small>Un petit chiffre <b>avant</b> un grand se soustrait : IV = 4, IX = 9, XL = 40.</small>" }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) {
        var n = d === 2 ? pick(ROMN.slice(0, 17)) : pick(ROMN.concat([R(22, 99), R(1100, 2030)]));
        return R(0, 1) ? U.num("Quel nombre est écrit en chiffres romains ?" + big(roman(n)), n, { steps: ["I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.", roman(n) + " = <b>" + n + "</b>"] })
          : U.choice("Comment écrit-on <b>" + n + "</b> en chiffres romains ?", roman(n), [roman(n + 1), roman(Math.max(1, n - 1)), roman(n + 10), roman(n + 5)].filter(function (x) { return x !== roman(n); }), { steps: [n + " = <b>" + roman(n) + "</b>"] });
      }
      return bankQ(ROMQ, d);
    }
  });

  var MAQ7 = rows(["1|Au Moyen Âge, qui possède les terres et protège les paysans ?|le seigneur|le moine,le marchand,le paysan|Le <b>seigneur</b> protège les paysans ; en échange, ils travaillent pour lui.",
    "1|Quand se passe à peu près le Moyen Âge ?|entre l'an 500 et l'an 1500|il y a 10'000 ans,entre 1900 et 2000,avant les Romains|Le Moyen Âge dure environ <b>1000 ans</b>, de 500 à 1500.", "2|Au Moyen Âge, on disait que la société avait trois groupes. Lesquels ?|ceux qui prient, ceux qui combattent, ceux qui travaillent|les riches, les pauvres, les enfants,les rois, les reines, les princes,les Romains, les Helvètes, les Celtes|Le <b>clergé</b> prie, la <b>noblesse</b> combat, les <b>paysans</b> travaillent.",
    "2|Quel monastère suisse est célèbre pour sa très ancienne bibliothèque ?|l'abbaye de Saint-Gall|le château de Chillon,la cathédrale de Lausanne,le Grütli|La bibliothèque de l'<b>abbaye de Saint-Gall</b> a des livres de plus de 1000 ans.", "2|Comment s'appelle la cérémonie où l'on devient chevalier ?|l'adoubement|le baptême,le couronnement,le mariage|L'<b>adoubement</b>.",
    "2|Que devaient donner les paysans au seigneur ?|une partie de leurs récoltes et des journées de travail|tout leur argent de poche,leurs enfants,rien|Ils payaient des <b>impôts</b> en nature et faisaient des corvées.", "3|Quelle terrible maladie a tué un tiers des Européens vers 1348 ?|la peste noire|la grippe,la varicelle,le rhume|La <b>peste noire</b>, transmise par les puces des rats.",
    "3|Au Moyen Âge, les artisans d'un même métier se regroupaient en…|corporations (ou abbayes à Fribourg)|syndicats,partis politiques,clubs de foot|Les <b>corporations</b> organisaient le travail des boulangers, tanneurs, cordonniers…",
    "3|Quelle invention, vers 1450, a permis de faire beaucoup de livres rapidement ?|l'imprimerie|l'ordinateur,la photocopieuse,le stylo à bille|L'<b>imprimerie</b> de Gutenberg : la fin du Moyen Âge approche."]);
  add(7, H7B, {
    id: "h7-moyenage", icon: "⚔️", title: "La vie au Moyen Âge",
    desc: "Seigneurs, paysans, moines, chevaliers, villes.",
    learn: [
      { t: "Un temps très long", h: "Le <b>Moyen Âge</b> dure environ mille ans : de l'an <b>500</b> à l'an <b>1500</b>.<br>On construit des châteaux forts, des églises, des monastères et des villes entourées de remparts." },
      { t: "Trois groupes", h: "⛪ Ceux qui <b>prient</b> : le clergé (prêtres, moines)<br>⚔️ Ceux qui <b>combattent</b> : la noblesse (seigneurs, chevaliers)<br>🌾 Ceux qui <b>travaillent</b> : les paysans (la plupart des gens)" },
      { t: "Le château fort", h: castle() + "<small>1 donjon · 2 tour · 3 créneaux · 4 pont-levis · 5 douves</small>" }
    ],
    gen: function (d) {
      if (d === 1 && R(0, 2) === 0) { var i = R(0, 4), p = CPARTS[i]; return U.choice("Quelle partie du château porte le numéro <b>" + (i + 1) + "</b> ?" + castle(), p[0], shuffle(CPARTS.filter(function (x) { return x !== p; }).map(function (x) { return x[0]; })), { steps: ["N° " + (i + 1) + " : <b>" + p[0] + "</b>."] }); }
      return bankQ(MAQ7, d);
    }
  });

  // Entrée des cantons dans la Confédération
  var JOIN = rows(["Uri|1291", "Schwytz|1291", "Unterwald|1291", "Lucerne|1332", "Zurich|1351", "Glaris|1352", "Zoug|1352", "Berne|1353", "Fribourg|1481", "Soleure|1481", "Bâle|1501", "Schaffhouse|1501", "Appenzell|1513",
    "Saint-Gall|1803", "Grisons|1803", "Argovie|1803", "Thurgovie|1803", "Tessin|1803", "Vaud|1803", "Valais|1815", "Neuchâtel|1815", "Genève|1815", "Jura|1979"]);
  var CHQ = rows(["1|En quelle année les premiers cantons ont-ils fait alliance ?|1291|1157,1515,1848|Le <b>Pacte fédéral</b> date du début d'août <b>1291</b>.", "1|Quels sont les trois premiers cantons ?|Uri, Schwytz et Unterwald|Berne, Zurich et Lucerne,Fribourg, Vaud et Genève,Bâle, Soleure et Argovie|Les trois « cantons primitifs » : <b>Uri, Schwytz et Unterwald</b>.",
    "1|Quel héros légendaire a tiré une flèche dans une pomme posée sur la tête de son fils ?|Guillaume Tell|Winkelried,Jules César,Berthold de Zähringen|<b>Guillaume Tell</b>, obligé par le bailli Gessler. C'est une légende !", "1|Quand fête-t-on la naissance de la Suisse ?|le 1er août|le 14 juillet,le 1er janvier,le 25 décembre|Le <b>1er août</b>, en souvenir du Pacte de 1291.",
    "2|Sur quelle prairie, selon la légende, a eu lieu le serment des trois cantons ?|le Grütli|le Moléson,la Gruyère,le Gothard|La prairie du <b>Grütli</b> (Rütli), au bord du lac des Quatre-Cantons.", "2|Contre quelle puissante famille les premiers Confédérés se sont-ils battus ?|les Habsbourg|les Romains,les Zähringen,les Médicis|Les <b>Habsbourg</b> voulaient contrôler la région et la route du Gothard.",
    "2|Quelle bataille les Confédérés ont-ils gagnée en 1315 ?|Morgarten|Morat,Marignan,Waterloo|À <b>Morgarten</b>, ils battent l'armée des Habsbourg.", "2|Quel héros légendaire de la bataille de Sempach (1386) a ouvert une brèche dans les lances ennemies ?|Arnold Winkelried|Guillaume Tell,Charles le Téméraire,Napoléon|<b>Winkelried</b>, selon la légende, s'est sacrifié pour faire passer ses compagnons.",
    "3|Contre qui les Confédérés se battent-ils à Morat en 1476 ?|Charles le Téméraire, duc de Bourgogne|les Habsbourg,Jules César,Napoléon|Les Confédérés battent <b>Charles le Téméraire</b> à Grandson et à Morat.", "3|Combien de cantons la Confédération compte-t-elle en 1513 ?|13|3,8,26|Avec Appenzell en 1513, on arrive à <b>13 cantons</b>.",
    "3|En quelle année la Suisse devient-elle un État fédéral avec une Constitution ?|1848|1291,1515,1971|En <b>1848</b> : une Constitution, un Parlement, et Berne comme ville fédérale.", "3|Pourquoi le col du Gothard était-il si important ?|c'était un passage commercial entre le nord et le sud des Alpes|il y avait de l'or,c'était la plus haute montagne,il y avait un grand lac|La route du <b>Gothard</b> enrichissait Uri et les cantons voisins."]);
  add(7, H7C, {
    id: "h7-confederation", icon: "🇨🇭", title: "La naissance de la Confédération",
    desc: "1291, Guillaume Tell, Morgarten, Morat, les 13 cantons.",
    learn: [
      { t: "Le Pacte de 1291", h: "Début août <b>1291</b>, <b>Uri, Schwytz et Unterwald</b> promettent de s'entraider contre ceux qui les attaquent.<br>Selon la légende, ils prêtent serment sur la prairie du <b>Grütli</b>.<br>🍎 La légende de <b>Guillaume Tell</b> raconte la lutte contre le bailli Gessler." },
      { t: "Des batailles", h: "⚔️ <b>1315</b> Morgarten · <b>1386</b> Sempach : victoires contre les <b>Habsbourg</b>.<br>⚔️ <b>1476</b> Grandson et Morat : victoires contre <b>Charles le Téméraire</b>." },
      { t: "La Confédération grandit", h: "1291 : 3 cantons → 1353 : 8 cantons → 1513 : <b>13 cantons</b> (Fribourg en 1481) → 1815 : 22 cantons → 1979 : le Jura, 26e canton.<br>En <b>1848</b>, la Suisse devient un <b>État fédéral</b>." }
    ],
    gen: function (d) {
      if (d >= 2 && R(0, 2) === 0) {
        var four = shuffle(JOIN).slice(0, 4), first = four.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
        if (four.filter(function (x) { return x[1] === first[1]; }).length === 1)
          return U.choice("Lequel de ces cantons est entré le <b>premier</b> dans la Confédération ?", first[0], four.filter(function (x) { return x !== first; }).map(function (x) { return x[0]; }), { steps: [four.map(function (x) { return x[0] + " : " + x[1]; }).join(" · "), "Le premier : <b>" + first[0] + "</b> (" + first[1] + ")."] });
      }
      return bankQ(CHQ, d);
    }
  });

  add(7, H7C, {
    id: "h7-temps", icon: "⏳", title: "Siècles et frise chronologique",
    desc: "Siècles en chiffres romains, avant J.-C., durées, frises.",
    learn: [
      { t: "Avant et après J.-C.", h: "On compte les années à partir de la naissance de Jésus-Christ (l'an 1).<br>Avant, on compte à l'envers : <b>58 av. J.-C.</b> est plus ancien que 10 av. J.-C." + frise([EV[0], EV[1], EV[2], EV[4]]) },
      { t: "Les siècles en chiffres romains", h: "Les historiens écrivent les siècles en chiffres romains :" + big("1291 → XIIIe siècle") + "1481 → XVe · 1848 → XIXe · 2026 → XXIe siècle" }
    ],
    gen: function (d) {
      var k = d === 1 ? pick(["sc", "order"]) : pick(["sc", "order", "dur", "avjc"]);
      if (k === "sc") {
        var e = pick(EV), c = century(e.y), neg = e.y < 0;
        return U.choice("En quel siècle s'est passé cet événement ?" + big(yr(e.y)) + "<small>" + e[1] + "</small>", sRo(c, neg), [sRo(c + 1, neg), sRo(Math.max(1, c - 1), neg), sRo(c, !neg)].filter(function (x) { return x !== sRo(c, neg); }),
          { steps: [neg ? "Avant J.-C. : de 1 à 100 av. J.-C. = Ier siècle av. J.-C., etc." : "Je prends les centaines et j'ajoute 1 : " + Math.floor(e.y / 100) + " + 1 = " + c + ".", c + " en chiffres romains : <b>" + roman(c) + "</b>.", yr(e.y) + " → <b>" + sRo(c, neg) + "</b>"] });
      }
      if (k === "dur") {
        var a = pick(EV.filter(function (x) { return x.y < 0; })), b = pick(EV.filter(function (x) { return x.y > 0 && x.y < 1500; }));
        return U.num("Combien d'années entre <b>" + yr(a.y) + "</b> et <b>" + b.y + "</b> ?<br><small>(Il n'y a pas d'année 0 : on peut l'ignorer ici et additionner.)</small>", b.y - a.y, { unit: "ans", steps: ["Avant J.-C., puis après : on additionne.", (-a.y) + " + " + b.y + " = <b>" + (b.y - a.y) + " ans</b>"] });
      }
      if (k === "avjc") {
        var ys = shuffle([-4000, -3300, -800, -58, -15, 70, 612, 1157]).slice(0, 4).sort(function (x, y) { return x - y; });
        return U.choice("Quelle date est la plus <b>ancienne</b> ?", yr(ys[0]), ys.slice(1).map(yr), { steps: ["Plus le nombre avant J.-C. est grand, plus c'est ancien.", "La plus ancienne : <b>" + yr(ys[0]) + "</b>."] });
      }
      var list = shuffle(EV).slice(0, 4).sort(function (x, y) { return x.y - y.y; }), withDates = d < 3;
      return U.orderItems("Range ces événements du plus <b>ancien</b> au plus <b>récent</b>." + (withDates ? "" : "<br><small>Sans les dates : à toi de t'en souvenir !</small>"), list.map(function (e) { return (withDates ? yr(e.y) + " · " : "") + e[1]; }), "",
        { sep: " → ", steps: list.map(function (e) { return yr(e.y) + " : " + e[1]; }) });
    }
  });
})();
