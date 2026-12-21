// Synthetic regression tests only. Run: node tests/engine-v20.1.cjs
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const root={fetch(){throw Error("Network should not be used by a unit test")},addEventListener(){}};
const doc={getElementById:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
for(const script of scripts.slice(0,-1))new Function("window","globalThis","document","TextEncoder","module",script)(root,root,doc,TextEncoder,undefined);
const cases=[
  {
    "id": "EVAL-1",
    "type": "AT",
    "text": "L'employée a dérapé sur des feuilles de salade tombées par terre devant les fruits et légumes. Elle s'est rattrapée au mobilier.",
    "mechanism": "Glissade / chute de plain-pied"
  },
  {
    "id": "EVAL-2",
    "type": "AT",
    "text": "En avançant dans l'allée, le salarié a accroché sa chaussure dans un morceau de feuillard et a trébuché.",
    "mechanism": "Glissade / chute de plain-pied"
  },
  {
    "id": "EVAL-3",
    "type": "ATJ",
    "text": "Sur le chemin du travail, elle a glissé en passant sur les dalles rendues glissantes par le givre.",
    "mechanism": "Glissade / chute de plain-pied"
  },
  {
    "id": "EVAL-4",
    "type": "Bénin",
    "text": "En réserve le collaborateur a marché sur un sol mouillé et a glissé ; gêne à la cheville.",
    "mechanism": "Glissade / chute de plain-pied"
  },
  {
    "id": "EVAL-5",
    "type": "AT",
    "text": "Le salarié a repris un pack d'eau au ras du sol pour le mettre en rayon; une douleur lombaire est apparue en le soulevant.",
    "mechanism": "Manutention / effort physique"
  },
  {
    "id": "EVAL-6",
    "type": "AT",
    "text": "Pendant la traction d'une charge sur le plan de travail, la salariée a ressenti une gêne de l'épaule.",
    "mechanism": "Manutention / effort physique"
  },
  {
    "id": "EVAL-7",
    "type": "AT",
    "text": "Après une série de gestes de mise en rayon, une gêne au poignet apparaît au cours du travail répétitif.",
    "mechanism": "Manutention / effort physique"
  },
  {
    "id": "EVAL-8",
    "type": "Bénin",
    "text": "Gêne dans le dos au moment de déplacer à la main un sac de 12 kg.",
    "mechanism": "Manutention / effort physique"
  },
  {
    "id": "EVAL-9",
    "type": "AT",
    "text": "En déballant des conserves, le salarié a eu une coupure sur l'index à cause d'un bord métallique coupant.",
    "mechanism": "Coupure / piqûre"
  },
  {
    "id": "EVAL-10",
    "type": "AT",
    "text": "Un fragment de verre brisé a entaillé la paume de la salariée pendant le nettoyage.",
    "mechanism": "Coupure / piqûre"
  },
  {
    "id": "EVAL-11",
    "type": "AT",
    "text": "Le couteau de préparation a glissé de la planche et a coupé un doigt.",
    "mechanism": "Coupure / piqûre"
  },
  {
    "id": "EVAL-12",
    "type": "Bénin",
    "text": "Le bord pointu d'une barquette rigide a entaillé le pouce de l'employée.",
    "mechanism": "Coupure / piqûre"
  },
  {
    "id": "EVAL-13",
    "type": "AT",
    "text": "Un pot est tombé du haut du rayonnage pendant le réassort et a heurté le salarié.",
    "mechanism": "Choc / collision"
  },
  {
    "id": "EVAL-14",
    "type": "AT",
    "text": "Le collaborateur reculait et s'est cogné l'épaule contre un montant fixe du meuble.",
    "mechanism": "Choc / collision"
  },
  {
    "id": "EVAL-15",
    "type": "AT",
    "text": "La porte du local de réception s'est refermée et a heurté le bras de l'employée.",
    "mechanism": "Choc / collision"
  },
  {
    "id": "EVAL-16",
    "type": "Bénin",
    "text": "Une petite boîte a basculé de l'étagère et est tombée sur sa main.",
    "mechanism": "Choc / collision"
  },
  {
    "id": "EVAL-17",
    "type": "AT",
    "text": "En quittant le deuxième niveau d'une plateforme, l'opérateur a chuté jusqu'au sol.",
    "mechanism": "Chute de hauteur"
  },
  {
    "id": "EVAL-18",
    "type": "AT",
    "text": "La personne est tombée de l'échelon d'une échelle utilisée pour ranger le stock.",
    "mechanism": "Chute de hauteur"
  },
  {
    "id": "EVAL-19",
    "type": "ATJ",
    "text": "En allant au travail, elle est tombée depuis le haut des marches de la station jusqu'au palier.",
    "mechanism": "Chute de hauteur"
  },
  {
    "id": "EVAL-20",
    "type": "Bénin",
    "text": "Le salarié a perdu l'équilibre sur un marchepied; il a atterri sur le sol en contrebas.",
    "mechanism": "Chute de hauteur"
  },
  {
    "id": "EVAL-21",
    "type": "AT",
    "text": "Le gerbeur électrique reculait lorsque l'engin a heurté un piéton au quai.",
    "mechanism": "Engin / équipement"
  },
  {
    "id": "EVAL-22",
    "type": "AT",
    "text": "Le salarié s'est coincé un doigt dans le mouvement du capot d'une machine de conditionnement.",
    "mechanism": "Engin / équipement"
  },
  {
    "id": "EVAL-23",
    "type": "AT",
    "text": "Une roue du transpalette a écrasé l'avant du pied pendant un déplacement de palette.",
    "mechanism": "Engin / équipement"
  },
  {
    "id": "EVAL-24",
    "type": "Bénin",
    "text": "En déplaçant un roll chargé, la salariée a pincé sa main entre le cadre et la paroi.",
    "mechanism": "Engin / équipement"
  },
  {
    "id": "EVAL-25",
    "type": "AT",
    "text": "En sortant un moule du four, l'opérateur a touché le métal brûlant et a signalé une brûlure.",
    "mechanism": "Brûlure"
  },
  {
    "id": "EVAL-26",
    "type": "AT",
    "text": "De la vapeur est sortie de l'appareil de cuisson et a brûlé le bras du salarié.",
    "mechanism": "Brûlure"
  },
  {
    "id": "EVAL-27",
    "type": "AT",
    "text": "Pendant la récupération d'un panier de friture, de l'huile chaude a éclaboussé le poignet et l'a brûlé.",
    "mechanism": "Brûlure"
  },
  {
    "id": "EVAL-28",
    "type": "Bénin",
    "text": "La main a effleuré le bord d'un plateau très chaud ; rougeur localisée.",
    "mechanism": "Brûlure"
  },
  {
    "id": "EVAL-29",
    "type": "AT",
    "text": "À la caisse, un client a asséné un coup au collaborateur pendant un différend.",
    "mechanism": "Agression / violence"
  },
  {
    "id": "EVAL-30",
    "type": "AT",
    "text": "Le salarié relate des menaces et insultes proférées par un client à l'accueil.",
    "mechanism": "Agression / violence"
  },
  {
    "id": "EVAL-31",
    "type": "ATJ",
    "text": "La personne a déclaré avoir été agressée par un inconnu sur le chemin du domicile vers le magasin.",
    "mechanism": "Agression / violence"
  },
  {
    "id": "EVAL-32",
    "type": "Bénin",
    "text": "Un tiers a bousculé volontairement l'employée au cours d'une altercation.",
    "mechanism": "Agression / violence"
  },
  {
    "id": "EVAL-33",
    "type": "ATJ",
    "text": "La cycliste rejoignait le magasin lorsqu'une camionnette a percuté son vélo au carrefour.",
    "mechanism": "Circulation / trajet"
  },
  {
    "id": "EVAL-34",
    "type": "ATJ",
    "text": "Sur la route du retour, une voiture a embouti le véhicule du salarié arrêté à un feu.",
    "mechanism": "Circulation / trajet"
  },
  {
    "id": "EVAL-35",
    "type": "ATJ",
    "text": "Dans un tramway se rendant vers le lieu de travail, un arrêt brusque a fait heurter la salariée contre un siège.",
    "mechanism": "Circulation / trajet"
  },
  {
    "id": "EVAL-36",
    "type": "ATJ",
    "text": "La moto du salarié est entrée en collision avec un véhicule alors qu'il roulait vers le travail.",
    "mechanism": "Circulation / trajet"
  },
  {
    "id": "EVAL-37",
    "type": "AT",
    "text": "Une éclaboussure du bidon de nettoyage a atteint l'œil lors du transvasement.",
    "mechanism": "Autre"
  },
  {
    "id": "EVAL-38",
    "type": "AT",
    "text": "Le salarié a signalé une décharge électrique au contact d'une prise détériorée.",
    "mechanism": "Autre"
  },
  {
    "id": "EVAL-39",
    "type": "AT",
    "text": "Une substance non identifiée est entrée en contact avec la peau lors de la manipulation et a causé une irritation signalée.",
    "mechanism": "Autre"
  },
  {
    "id": "EVAL-40",
    "type": "Bénin",
    "text": "La poussière projetée pendant le dépoussiérage a atteint l'œil de la salariée.",
    "mechanism": "Autre"
  },
  {
    "id": "INCERTAIN-1",
    "type": "AT",
    "text": "Un accident est évoqué, mais les circonstances ne sont pas connues.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-2",
    "type": "AT",
    "text": "Le salarié aurait glissé sur une flaque ; aucune chute confirmée.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-3",
    "type": "AT",
    "text": "Il faudrait éviter les coupures avec le cutter et changer la lame.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-4",
    "type": "AT",
    "text": "Aucun heurt ni collision avec un chariot n'a été constaté.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-5",
    "type": "AT",
    "text": "Le collaborateur n'est pas tombé de l'escabeau. On ne connaît pas les faits.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-6",
    "type": "AT",
    "text": "Une brûlure pourrait être possible mais aucun contact chaud n'est établi.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-7",
    "type": "AT",
    "text": "L'origine de la blessure est inconnue. Le témoignage est attendu.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-8",
    "type": "AT",
    "text": "Il était prévu de déplacer un carton, mais aucun événement n'est rapporté.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-9",
    "type": "AT",
    "text": "Une agression aurait été signalée. La situation reste à confirmer.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-10",
    "type": "AT",
    "text": "Une collision en voiture n'est pas confirmée ; personne ne sait ce qui s'est passé.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-11",
    "type": "AT",
    "text": "Le sol humide représente un risque de chute à prévenir, sans accident décrit.",
    "mechanism": null
  },
  {
    "id": "INCERTAIN-12",
    "type": "AT",
    "text": "Le produit chimique devrait être remplacé pour éviter une projection oculaire.",
    "mechanism": null
  }
];
const T=root.AT_TRAINING,M=root.AT_SMART;
assert.equal(T.CORPUS.length,50);
assert.equal(T.TRAINING_CORPUS.length,150);
assert.equal(new Set(T.TRAINING_CORPUS.map(c=>c.id)).size,150);
assert.ok(cases.every(c=>T.TRAINING_CORPUS.every(r=>r.text!==c.text)));
function measure(model) {
 const stats={top:0,proposed:0,correct:0,unknown:0};
 for(const c of cases){
  const p=T.predict(c.text,model),yes=T.confident(c.text,p);
  if(c.mechanism){stats.top+=Number(p.first.mechanism===c.mechanism);stats.proposed+=Number(yes);stats.correct+=Number(yes&&p.first.mechanism===c.mechanism);}
  else stats.unknown+=Number(!yes);
 }
 return stats;
}
assert.deepEqual(measure(T.fit(T.CORPUS)),{top:34,proposed:18,correct:18,unknown:12});
assert.deepEqual(measure(T.MODEL),{top:37,proposed:22,correct:22,unknown:12});
let proposals=0,correct=0,extra=0,alternative=0;
for(const c of cases){
 const d=M.analyze(c.text).data;
 const baseline=M.classify(d,c.type);
 const s=T.suggest(d,c.type,baseline),a=T.alternative(d,c.type,baseline);
 for(const p of [s,a].filter(Boolean)){proposals++;correct+=Number(p.mechanism===c.mechanism);}
 extra+=Number(!!s);alternative+=Number(!!a);
}
assert.deepEqual({proposals,correct,extra,alternative},{proposals:14,correct:14,extra:13,alternative:1});
console.log("PASS: 52 independent synthetic cases; 37/40 top ranks; 22/22 confident proposals; 12/12 abstentions; 14/14 integrated proposals.");
