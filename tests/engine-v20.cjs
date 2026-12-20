// Synthetic regression tests only. Run: node tests/engine-v20.cjs
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const root={fetch(){throw Error("Network should not be used by a unit test")},addEventListener(){}};
const doc={getElementById:()=>({addEventListener(){}}),querySelectorAll:()=>[]};
for(const script of scripts.slice(0,-1))new Function("window","globalThis","document","TextEncoder","module",script)(root,root,doc,TextEncoder,undefined);

const X=root.AT_ENTERPRISE,S=root.AT_STATS,K=root.AT_ACTIONS,I=root.AT_INVESTIGATION;
const today='2026-12-20',storeA='Magasin A',storeB='Magasin B',slip='Glissade / chute de plain-pied',floor='Surface de vente',stock='Réserve / stockage',handle='Manutention / effort physique';
const days=n=>K.dayOffset(today,n);
const row=(id,store,date=today,zone=floor,mechanism=slip,type='AT',sector='Épicerie')=>({id,store,date,zone,mechanism,type,sector});
const rows=[row('a',storeA),row('a',storeA),row('b',storeA,days(-30),floor,slip,'Bénin'),row('a',storeB),row('old',storeA,days(-90)),row('edge',storeA,days(-89)),row('unknown',storeA,today,'Autre','Autre'),row('bad',storeA,'2026-02-31'),row('future',storeA,days(1)),row('hidden','Magasin hors périmètre'),row('demo-test',storeA)];
let count=0;const test=(message,pass)=>{assert.ok(pass,message);count++;};
const model=X.regional({stores:[{name:storeA},{name:storeB},{name:storeA}],rows,today});
test('authorization and per-store deduplication',model.comparison.length===2&&model.total===5&&!JSON.stringify(model).includes('hors périmètre'));
test('common hazard across distinct stores',model.shared.length===1&&model.shared[0].stores===2&&model.shared[0].total===4);
test('unknown/future/invalid excluded',model.undated===2&&model.comparison[0].unclassified===1);
test('inclusive 90-day boundaries',model.start===days(-89)&&model.comparison[0].recent===2&&model.comparison[0].prior===1);
test('declaration types kept distinct',model.comparison[0].AT===3&&model.comparison[0]['Bénin']===1);
let single=X.regional({stores:[storeA],rows,today});
test('single store cannot be a shared pattern',!single.shared.length&&single.patterns.length===1);
test('single-store workbook retains its pattern',X.regionalTable(single).some(x=>x[0]===floor&&x[1]===slip));
const sim=X.similar({rows,store:storeA,zone:floor,mechanism:slip,excludeId:'a',anchor:today,sector:'Épicerie'});
test('comparable scope excludes current and other stores',sim.total===2&&sim.counts['Bénin']===1&&sim.sectorMatches===2);
test('ambiguous categories abstain',X.similar({rows,store:storeA,zone:floor,mechanism:'Non renseigné',anchor:today})===null);
test('an earlier reference date ignores later events',X.similar({rows,store:storeA,zone:floor,mechanism:slip,anchor:days(-31)}).total===2);
const actions=[
 {id:'late',incident:'a',status:'En cours',effect:'À vérifier',owner:'À attribuer',due:days(-1),category:K.CATEGORIES[0]},
 {id:'soon',incident:'a',status:'À traiter',effect:'À vérifier',owner:K.ROLES[0],due:days(7),category:K.CATEGORIES[0]},
 {id:'next',incident:'a',status:'À traiter',effect:'À vérifier',owner:K.ROLES[0],due:days(8),category:K.CATEGORIES[0]},
 {id:'verify',incident:'a',status:'Réalisée',effect:'À vérifier',owner:K.ROLES[0],due:days(10),category:K.CATEGORIES[0]},
 {id:'verified',incident:'a',status:'Réalisée',effect:'Efficace',owner:K.ROLES[0],due:days(10),category:K.CATEGORIES[0]},
 {id:'newer',incident:'b',status:'Clôturée',effect:'Efficace',owner:K.ROLES[0],due:days(-5),category:K.CATEGORIES[0]},
 {id:'hidden',incident:'hidden',status:'En cours',effect:'À vérifier',owner:K.ROLES[0],due:days(-1),category:K.CATEGORIES[0]}
];
let ag=X.agenda([...actions,actions[0]],rows,storeA,today);
test('action scope, dedup and overdue rank',ag.entries.length===6&&ag.overdue===1&&ag.entries[0].id==='late');
test('7-day due window inclusive',ag.dueSoon===1&&ag.until===days(7));
test('only unverified realized actions',ag.verify===1&&ag.entries.find(e=>e.id==='verify').verify&&!ag.entries.find(e=>e.id==='verified').verify);
test('unassigned open action',ag.unassigned===1);
test('newer comparable declaration on previous closed action',ag.newer===1&&ag.entries.find(e=>e.id==='newer').newer);
test('different mechanism not a recurrence',X.agenda([{...actions[5],incident:'x'}],[row('x',storeA,days(-3),stock,handle),row('y',storeA)],storeA,today).newer===0);
let q=X.quality({facts:'Un carton est tombé sur le salarié en rayon.',known:'Non renseigné'},{accident:['08:00','09:00']},{facts:{kind:'suggéré'},known:{kind:'suggéré'}},'AT');
test('quality separates unknown from extracted suggestions',q.unknown.includes('known')&&q.inferred.includes('facts')&&!q.inferred.includes('known')&&q.contested.includes('accident'));
test('upstream factors are questions, not established causes',q.qs.some(x=>x.id==='fallobject-upstream-v20'&&x.question.includes('avant')));
const upstream=q.qs.find(x=>x.id==='fallobject-upstream-v20'),cause=I.upsert('',upstream,'unknown','');
test('existing structured investigation saves and retrieves new question',I.parse(cause,upstream).status==='unknown'&&!X.quality({facts:'Un carton est tombé sur le salarié en rayon.',cause},{},{},'AT').qs.some(x=>x.id===upstream.id));
test('UTF8 text normalizes line endings',X.importText('declaration.txt','\uFEFFNom : Exemple\r\nAccident : glissade')==='Nom : Exemple\nAccident : glissade');
const rejects=(name,text)=>{try{X.importText(name,text);return false;}catch{return true;}};
test('binaries, unsupported documents and oversized text rejected',rejects('x.pdf','texte')&&rejects('x.txt','abc\u0000')&&rejects('x.txt','a'.repeat(200001)));
test('no text imported on empty or corrupt content',rejects('x.txt',' ')&&rejects('x.txt','abc\uFFFD'));
const bytes=root.AT_XLSX.tableWorkbook(X.regionalTable(model),'Observatoire AT CONNECT');
const raw=Array.from(bytes,x=>String.fromCharCode(x)).join('');
test('xlsx ZIP signature and numeric cells',bytes[0]===80&&bytes[1]===75&&bytes[2]===3&&bytes[3]===4&&raw.includes('xl/worksheets/sheet1.xml')&&raw.includes('<c r="B2"><v>4</v></c>'));
test('export contains aggregates only',!raw.includes('Magasin hors')&&!raw.includes('demo-test')&&!raw.includes('incident_id')&&raw.includes('Observatoire AT CONNECT'));
const ui=scripts[scripts.length-1],start=ui.indexOf('function v20RegionalHTML('),end=ui.indexOf('function v20SimilarHTML(',start);
const view=new Function('esc','dateLabel',ui.slice(start,end)+';return v20RegionalHTML;')(v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),v=>v.split('-').reverse().join('/'));
test('regional render shows shared pattern and export controls',view(model,storeA).includes('Enseignements partagés')&&view(model,storeA).includes('v20-region-xlsx'));
test('escape untrusted store names',view(X.regional({stores:['<img src=x>'],rows:[],today}),'').includes('&lt;img src=x&gt;')&&!view(X.regional({stores:['<img src=x>'],rows:[],today}),'').includes('<img src=x>'));
test('sector cartography excludes unauthorized stores and unknown classes',model.sectorPatterns.length===1&&model.sectorPatterns[0].sector==='Épicerie'&&model.sectorPatterns[0].total===4);
test('day counts reconcile with dated declarations',model.weekdays.reduce((a,b)=>a+b,0)===model.total);
test('accent-insensitive category search with multiple words',X.searchStats([row('a',storeA),row('b',storeA,today,stock,handle)],'EPICERIE glissade').length===1);
test('search dates and excludes irrelevant result',X.searchStats([row('a',storeA),row('b',storeA,days(-1))],'20/12/2026').length===1);
test('search does not read identity or narratives',X.searchStats([{...row('a',storeA),identity:'Secret personnel',facts:'secret personnel'}],'secret personnel').length===0);
for(const script of scripts)new Function(script);
console.log('PASS: '+count+' synthetic V20 checks.');
