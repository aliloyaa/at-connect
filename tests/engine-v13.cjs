// Synthetic regression tests only. Run: node tests/engine-v13.cjs
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const root={fetch(){throw Error("Network should not be used by a unit test")},addEventListener(){}};
const doc={getElementById:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
for(const script of scripts.slice(0,-1))new Function("window","globalThis","document","TextEncoder","module",script)(root,root,doc,TextEncoder,undefined);
const cases=[
  [
    "Au quai de livraison, le salarié soulevait un carton de boissons de 12 kg. Il signale une gêne au bas du dos. Le SST a posé un pansement.",
    {
      "activity": {
        "re": "soulevait",
        "flags": ""
      },
      "goods": "Oui",
      "goodsDetail": {
        "re": "12 kg",
        "flags": ""
      },
      "body": {
        "re": "bas du dos",
        "flags": "i"
      },
      "aid": {
        "re": "pansement",
        "flags": ""
      }
    },
    []
  ],
  [
    "Le salarié se rendait au travail en scooter lorsqu'un véhicule a heurté son deux-roues dans un rond-point. Il indique une gêne au poignet droit. Aucun témoin direct n'est identifié.",
    {
      "activity": {
        "re": "scooter$",
        "flags": ""
      },
      "place": {
        "re": "rond-point",
        "flags": "i"
      },
      "injury": {
        "re": "gêne",
        "flags": "i"
      },
      "body": {
        "re": "poignet droit",
        "flags": "i"
      },
      "witness": "Non renseigné"
    },
    []
  ],
  [
    "Dans le bureau, une salariée s'est fait une petite éraflure à la main gauche. Le SST a posé un pansement. Aucun secours extérieur.",
    {
      "place": {
        "re": "bureau",
        "flags": "i"
      },
      "injury": {
        "re": "éraflure",
        "flags": "i"
      },
      "body": {
        "re": "main gauche",
        "flags": "i"
      },
      "aid": {
        "re": "pansement",
        "flags": "i"
      },
      "rescue": "Non"
    },
    []
  ],
  [
    "En réserve, un transpalette électrique en manœuvre a heurté le pied droit du salarié. La circulation des engins a été interrompue.",
    {
      "equipment": "Transpalette électrique",
      "immediate": {
        "re": "interrompue",
        "flags": "i"
      }
    },
    [
      "injury",
      "body"
    ]
  ],
  [
    "En caisse, un client a bousculé le salarié. Une collègue a directement assisté à la scène.",
    {
      "third": "Oui – externe",
      "witness": "Oui – interne"
    },
    []
  ],
  [
    "Le salarié était au rayon. Un collègue a déclaré une douleur au bras.",
    {},
    [
      "injury",
      "body"
    ]
  ],
  [
    "Le salarié se déplaçait vers la réserve. Un collègue a ressenti une gêne à la cheville.",
    {},
    [
      "injury",
      "body",
      "activity"
    ]
  ],
  [
    "Le salarié portait un carton hier, avant l'accident.",
    {},
    [
      "activity",
      "goods",
      "goodsDetail"
    ]
  ],
  [
    "Le salarié ne portait pas de carton. La zone n'a pas été sécurisée. Aucun secours extérieur. Un client n'a pas frappé le salarié.",
    {
      "rescue": "Non"
    },
    [
      "activity",
      "goods",
      "immediate",
      "third"
    ]
  ],
  [
    "Le salarié serait tombé de l’escabeau. Un SST devrait le prendre en charge.",
    {},
    [
      "equipment",
      "injury",
      "aid"
    ]
  ],
  [
    "Pendant que son collègue rangeait les marchandises, le salarié a chuté.",
    {},
    [
      "goods",
      "goodsDetail",
      "activity"
    ]
  ],
  [
    "Le salarié rangeait une caisse vide. Il a chuté.",
    {
      "activity": {
        "re": "caisse vide",
        "flags": ""
      }
    },
    [
      "goods",
      "goodsDetail"
    ]
  ],
  [
    "Le salarié a heurté le genou sans douleur. Aucun témoin identifié.",
    {
      "witness": "Non renseigné"
    },
    [
      "injury",
      "body"
    ]
  ],
  [
    "Témoin : Non\nCirconstances : Un collègue a directement assisté à la scène.",
    {
      "witness": "Non"
    },
    []
  ],
  [
    "Le salarié a chuté. Il signale une gêne au genou gauche. Il a été indiqué qu’une gêne au genou droit serait possible.",
    {
      "body": {
        "re": "genou gauche",
        "flags": "i"
      },
      "injury": {
        "re": "gêne",
        "flags": "i"
      }
    },
    []
  ],
  [
    "Il y a un incident. Aucune information connue.",
    {},
    [
      "place",
      "activity",
      "equipment",
      "goods",
      "injury",
      "body",
      "aid",
      "witness",
      "third"
    ]
  ],
  [
    "Le 20/12/2026 à 09h10, dans la réserve, une employée portait une caisse de 8 kg quand elle a trébuché et chuté. Elle indique une gêne au genou gauche. Le SST a posé un pansement. Aucun secours extérieur. Un collègue a directement assisté à la scène.",
    {
      "place": {
        "re": "réserve",
        "flags": "i"
      },
      "goods": "Oui",
      "goodsDetail": {
        "re": "8 kg",
        "flags": ""
      },
      "injury": {
        "re": "gêne",
        "flags": "i"
      },
      "body": {
        "re": "genou gauche",
        "flags": "i"
      },
      "rescue": "Non",
      "witness": "Oui – interne"
    },
    []
  ]
];
const rewrites=[
  [
    "facts",
    "Le salarié il en train de transporter un carton de 11 kg",
    "Le salarié transportait un carton de 11 kg."
  ],
  [
    "facts",
    "La salariée c'est couper le doigt gauche",
    "La salariée s'est coupé le doigt gauche."
  ],
  [
    "facts",
    "Le salarié soulevait un carton de 15 kg quand une caisse est tombée sur son pied droit.",
    "Alors que le salarié soulevait un carton de 15 kg, une caisse est tombée sur son pied droit."
  ],
  [
    "facts",
    "Le salarié se plein d'une douleur",
    "Le salarié signale une douleur."
  ],
  [
    "injury",
    "gêne musculaire avant-bras droit",
    "Gêne musculaire à l'avant-bras droit."
  ],
  [
    "aid",
    "SST intervenu vers 10h45",
    "Intervention du SST vers 10h45."
  ],
  [
    "aid",
    "pansement fait par un SST",
    "Un pansement a été posé par un SST."
  ],
  [
    "immediate",
    "zone sécurisée et cartons repositionnés",
    "La zone a été sécurisée et les cartons ont été repositionnés."
  ],
  [
    "facts",
    "Selon la salariée, elle aurait chuté sans témoin. Aucune douleur gauche ni droite.",
    "Selon la salariée, elle aurait chuté sans témoin. Aucune douleur gauche ni droite."
  ],
  [
    "facts",
    "Le salarié indique : \"je ne suis pas tombé\".",
    "Le salarié indique : \"je ne suis pas tombé\"."
  ]
];
for(const [raw,expected,absent] of cases){
 const result=root.AT_SMART.analyze(raw);
 for(const [id,value] of Object.entries(expected)){
  if(typeof value==="string")assert.equal(result.data[id],value,id+" : "+raw);
  else assert.match(String(result.data[id]||""),new RegExp(value.re,value.flags),id+" : "+raw);
 }
 for(const id of absent)assert.ok(!result.data[id],id+" must remain unknown : "+raw);
 assert.deepEqual(Object.keys(result.conflicts),[]);
}
for(const [id,raw,expected] of rewrites)assert.equal(root.AT_DRAFT.professional(id,raw),expected,raw);
assert.equal(root.AT_TRAINING.CORPUS.length,50);
const coverage=root.AT_TRAINING.CORPUS.reduce((n,c)=>n+Object.keys(root.AT_SMART.analyze(c.text).data).filter(k=>k!=="facts").length,0);
assert.ok(coverage>=111,"Synthetic extraction coverage regressed");
console.log("PASS: "+cases.length+" extraction tests, "+rewrites.length+" rewrite tests; "+coverage+" complementary fields on 50 synthetic cases.");
