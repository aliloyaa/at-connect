// Synthetic regression tests only. Run: node tests/engine-v14.cjs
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
    "Le salarié a chuté en réserve le 19/12/2026 à 10h15. Le responsable a été informé à 10h20. Le SST est intervenu à 10h22. Les pompiers ont été appelés à 10h25, sont arrivés à 10h35 et sont repartis à 10h50 avec la victime vers le centre hospitalier de Montreuil.",
    {
      "accident": "19/12/2026 10:15",
      "known": {
        "re": "^10:20",
        "flags": ""
      },
      "rescue": "Oui",
      "rescueCall": "10:25",
      "rescueArrival": "10:35",
      "rescueDeparture": "10:50 ; avec la victime",
      "hospital": "centre hospitalier de Montreuil"
    },
    [],
    {}
  ],
  [
    "À 10h40 le responsable a été informé de la chute. L'heure de l'accident reste inconnue.",
    {
      "known": {
        "re": "^10:40",
        "flags": ""
      }
    },
    [
      "accident"
    ],
    {}
  ],
  [
    "Le 19/12/2026 à 23h50, le salarié a chuté. Les secours ont été appelés à 23h58. Le 20/12/2026 à 00h10, les pompiers sont arrivés. Ils sont repartis à 00h35 avec la victime.",
    {
      "accident": "19/12/2026 23:50",
      "rescueCall": "23:58",
      "rescueArrival": "20/12/2026 00:10",
      "rescueDeparture": "00:35 ; avec la victime"
    },
    [
      "hospital"
    ],
    {}
  ],
  [
    "Les pompiers auraient été appelés à 10h30. Ils ne sont pas intervenus.",
    {},
    [
      "accident",
      "rescue",
      "rescueCall",
      "rescueArrival"
    ],
    {}
  ],
  [
    "Le 19 décembre 2026 à 9h, le salarié a chuté. Les pompiers ont été appelés à 9h10 et sont arrivés à 9h20.",
    {
      "accident": "19/12/2026 09:00",
      "rescueCall": "09:10",
      "rescueArrival": "09:20"
    },
    [],
    {}
  ],
  [
    "Le salarié a chuté à 14h10. Les pompiers ont été appelés à 14h20. Le SAMU a été appelé à 14h25.",
    {
      "accident": {
        "re": "^14:10",
        "flags": ""
      },
      "rescue": "Oui"
    },
    [
      "rescueCall"
    ],
    {
      "rescueCall": [
        "14:20",
        "14:25"
      ]
    }
  ],
  [
    "Le salarié a glissé. Le SST a informé le responsable à 10h45. Aucun secours extérieur.",
    {
      "known": {
        "re": "^10:45",
        "flags": ""
      },
      "rescue": "Non"
    },
    [
      "accident",
      "rescueCall",
      "rescueArrival"
    ],
    {}
  ],
  [
    "Le salarié a chuté. Les secours sont arrivés vers 11h20, sans évacuation.",
    {
      "rescue": "Oui",
      "rescueArrival": "vers 11:20"
    },
    [
      "accident",
      "rescueCall",
      "rescueDeparture",
      "hospital"
    ],
    {}
  ],
  [
    "Le salarié a chuté après 2h30 de travail.",
    {},
    [
      "accident"
    ],
    {}
  ],
  [
    "Le salarié a glissé hier vers 9h.",
    {
      "accident": "19/12/2026 vers 09:00 ; date relative à confirmer"
    },
    [],
    {}
  ],
  [
    "À 10h30, il a glissé.",
    {
      "accident": {
        "re": "^10:30",
        "flags": ""
      }
    },
    [],
    {}
  ],
  [
    "Le salarié a glissé. À 11h20, il a consulté son médecin.",
    {},
    [
      "accident",
      "rescue",
      "hospital"
    ],
    {}
  ],
  [
    "Le salarié a glissé. Le SST est arrivé à 11h20.",
    {},
    [
      "accident",
      "rescue",
      "rescueArrival"
    ],
    {}
  ],
  [
    "Le salarié a glissé à 10h10. Les pompiers n'ont pas été appelés à 10h25.",
    {
      "accident": {
        "re": "^10:10",
        "flags": ""
      }
    },
    [
      "rescueCall"
    ],
    {}
  ],
  [
    "Date et heure de l'accident : 19/12/2026 09:00\nCirconstances : Le salarié a glissé à 10h10.",
    {
      "accident": {
        "re": "19\\/12\\/2026 09:00",
        "flags": ""
      }
    },
    [],
    {}
  ],
  [
    "Le salarié a chuté le 31/02/2026 à 10h15.",
    {},
    [
      "accident"
    ],
    {}
  ],
  [
    "Le salarié a chuté. Les pompiers ont été appelés à 10h20. Le salarié a été conduit par un collègue à l'hôpital.",
    {
      "rescueCall": "10:20"
    },
    [
      "hospital"
    ],
    {}
  ]
];
const checks=[
  [
    {
      "accident": "19/12/2026 10:00",
      "facts": "Le salarié a chuté le 19/12/2026 à 10h15."
    },
    {
      "re": "Accident : la date ou l’heure",
      "flags": ""
    }
  ],
  [
    {
      "accident": "19/12/2026 10:00",
      "facts": "Le salarié a chuté vers 10h15."
    },
    null
  ],
  [
    {
      "body": "genou droit",
      "facts": "Le salarié a chuté. Il signale une gêne au genou gauche."
    },
    {
      "re": "Latéralité",
      "flags": ""
    }
  ],
  [
    {
      "body": "genou droit",
      "facts": "Le salarié a chuté. Il signale une gêne au poignet gauche."
    },
    null
  ],
  [
    {
      "facts": "Le salarié a chuté à 14h10. Les pompiers ont été appelés à 14h20. Le SAMU a été appelé à 14h25."
    },
    {
      "re": "Appel des secours : plusieurs",
      "flags": ""
    }
  ],
  [
    {
      "rescueArrival": "10:30",
      "facts": "Le salarié a chuté. Les pompiers sont arrivés à 10h40."
    },
    {
      "re": "Arrivée des secours : la date ou l’heure",
      "flags": ""
    }
  ]
];

const now=new Date("2026-12-20T12:00Z");
for(const [raw,expected,absent,conflicts] of cases){
 const r=root.AT_SMART.analyze(raw,now);
 for(const [id,v] of Object.entries(expected)){
  if(typeof v==="string")assert.equal(r.data[id],v,id+" "+raw);
  else assert.match(String(r.data[id]||""),new RegExp(v.re,v.flags),id+" "+raw);
 }
 for(const id of absent)assert.ok(!r.data[id],id+" must remain unknown: "+raw);
 assert.deepEqual(r.conflicts,conflicts,raw);
}
for(const [data,re] of checks){
 const warnings=root.AT_SMART.crossChecks(data);
 if(re)assert.ok(warnings.some(x=>new RegExp(re.re,re.flags).test(x)),JSON.stringify(warnings));
 else assert.deepEqual(warnings,[]);
}
for(const script of scripts)new Function(script);
console.log("PASS: "+cases.length+" chronology and "+checks.length+" consistency checks.");
