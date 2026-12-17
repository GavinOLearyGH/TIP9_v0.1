const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=require('node:path'), crypto=require('node:crypto'), {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const base=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):execFileSync('git',['show','ec9b97eba4ba6d5ed307a05ecc3bf0de2e251708:index.html'],{cwd:root,encoding:'utf8'});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),data=fs.readFileSync(path.join(root,'tip9_data.js'),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
assert.equal(sha(fs.readFileSync(path.join(root,'design-v1.1/design.css'))),'cdbf032c8d8f34aa8e3de65c40438e79dbdfe033b3a0a23ad31ba3d8c4f25e0a','TIP7 shared exact: design-v1.1/design.css');
assert.equal(sha(fs.readFileSync(path.join(root,'design-v1.1/tip-shell-v1.1.css'))),'26cd2fe98722a7c3c1018743017346c052a2fe1326d81e5bcdae9bea9f5a7202','TIP7 shared exact: design-v1.1/tip-shell-v1.1.css');
assert.equal(sha(fs.readFileSync(path.join(root,'design-v1.1/product-nav.js'))),'26c6db4fe83d2188725bd3ef04a1ced3edd590a0d3f905a2bb828f540903657d','TIP7 shared exact: design-v1.1/product-nav.js');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/favicon.ico'))),'18aef2656c7efc22875b2d805b4e230921a3bba50f573c60ae354bdf6c9d5df7','TIP7 shared exact: identity/favicon.ico');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/favicon-32.png'))),'555a65fb961f5649ba11d61413bdfb350cba9089ac69ed501063a2380ae3b30b','TIP7 shared exact: identity/favicon-32.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/favicon-48.png'))),'ca1e12a9a51992a9dcca671af5f7c498d6e2eeb2fb06cc10d1726f3fbecc2c0b','TIP7 shared exact: identity/favicon-48.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/apple-touch-icon.png'))),'40bfb30f3794e0fe8fca7046b4994733fb22447b8396be6ed1ca4916dd0bf1bc','TIP7 shared exact: identity/apple-touch-icon.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/master-crest.png'))),'6762ea33f9edc230c98ba3f7c2d002d1f4b2020bbe19546a6e77003feb7d57d9','TIP7 shared exact: identity/master-crest.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/icon-192.png'))),'cd04ea7d2ac2d46a93ff940978f0baf48d4f3ef41245cd5563235dcec97b1c2d','TIP7 shared exact: identity/icon-192.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/icon-512.png'))),'a512524a0c14b05d60f63a4528061b91a9e736bd3f5db5d73562d193844447e9','TIP7 shared exact: identity/icon-512.png');
assert.equal(sha(fs.readFileSync(path.join(root,'identity/icon-maskable-512.png'))),'861fea61aa865ac1bfb80fdea64afbe58f1ad3b0ddead5ff00a77de5613d8af9','TIP7 shared exact: identity/icon-maskable-512.png');
assert.equal(sha(data),'5e477936c8dc46ddf94b04bbd508dbdff4f1af415f4224357f3d17529f2a8f3d','exact original practice catalog');
assert.match(html,/data-tip-design-version="1.1.0"/);
assert.match(html,/M3 2.5 Q7.5 5.2 12 2.5 Q16.5 5.2 21 2.5 V13 C21 17.8 18.3 20.2 12 24 C5.7 20.2 3 17.8 3 13 Z/);
const js=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
new vm.Script(js(html)); new vm.Script(data);
assert.equal(sha(js(html)),'6dd95d8d8567a83a70ca2bb74c146a6f4d7e2dfa155afc79e685bc68a6f23d91','V0.3 engine byte-for-byte');
new vm.Script(fs.readFileSync(path.join(root,'design-v1.1/tip9-shell.js'),'utf8'));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'unique IDs');
for(const m of js(html).matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(m[1]),m[1]);
let passed=0;
const check=(name,fn)=>{fn();passed++;console.log('PASS '+name)};
function env(markup,stored,accept=true){
  class Element {
    constructor(id=''){this.id=id;this.style={};this.dataset={};this.attrs={};this.children=[];this.textContent='';this._html='';this.classes=new Set();this.classList={toggle:(c,b)=>b?this.classes.add(c):this.classes.delete(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),contains:c=>this.classes.has(c)};}
    set innerHTML(h){this._html=h;this.children=[];} get innerHTML(){return this._html;}
    setAttribute(k,v){this.attrs[k]=v;}
    appendChild(b){this.children.push(b);}
    querySelector(q){if(q==='h1')return new Element();return this.children.find(b=>q.includes(b.dataset.setupContext))||null;}
    focus(){}
    click(){if(this.onclick)this.onclick();}
  }
  const map={};
  for(const m of markup.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g))map[m[1]]=new Element(m[1]);
  const sections=[...markup.matchAll(/<section id="([^"]+)"/g)].map(m=>map[m[1]]);
  const elements=(key,values)=>values.map(v=>{const e=new Element();e.dataset[key]=v;return e;});
  const byClass={
    '.context':elements('context',['range','bay','green','short','noball']),
    '.score':elements('score',['0','1','2','3']),
    '.filter':elements('filter',['all','SWING','SKILL']),
    '.feeling':elements('feel',['Felt Good','Keep Working'])
  };byClass['[data-filter]']=byClass['.filter'];
  let saved=stored?JSON.stringify(stored):null, reload=false, confirmAccept=accept;
  const ctx=vm.createContext({document:{getElementById:id=>map[id]||null,querySelectorAll:q=>q==='main>section'?sections:byClass[q]||[],createElement:()=>new Element()},localStorage:{getItem:()=>saved,setItem:(k,v)=>{assert.equal(k,'tip9StateV2');saved=v},removeItem:k=>{assert.equal(k,'tip9StateV2');saved=null}},scrollTo(){},confirm:()=>confirmAccept,location:{reload(){reload=true}},console});
  ctx.window=ctx;vm.runInContext(data,ctx);vm.runInContext(js(markup),ctx);
  return {run:s=>vm.runInContext(s,ctx),click:id=>map[id].click(),map,sections,byClass,saved:()=>saved?JSON.parse(saved):null,confirm:b=>confirmAccept=b,reload:()=>reload};
}
const json=o=>JSON.parse(JSON.stringify(o));
const initial={seen:true,total:12,practice:{SK01:{level:2,best:8,last:7,feel:null},SW02:{level:1,best:6,last:4,feel:'Keep Working'}},recent:{range:'SW03'}};
let e=env(html,initial);
check('existing storage honored, no migration',()=>{assert.deepEqual(e.saved(),initial);assert.equal(e.map.total.textContent,'12 TIP9s completed')});
check('first-time onboarding and how-to return',()=>{let x=env(html);assert(x.sections.find(s=>s.id==='home').classes.has('hidden'));x.click('startTip9');assert.equal(x.saved().seen,true);x.click('how');assert.equal(x.saved().seen,true);x.click('startTip9');assert.equal(x.run('screen'),'home')});
const catalog=json(e.run('TIP9_PRACTICES'));
check('26 original practice families and 4 rehearsal variants',()=>{assert.equal(catalog.length,26);assert.equal(catalog.filter(p=>p.type==='SWING').length,8);assert.equal(catalog.filter(p=>p.noBall).length,4)});
for(const c of ['range','bay','green','short','noball']){
  check('eligible recommendation and another: '+c,()=>{e=env(html,initial);e.run(`recommend('${c}')`);let id=e.run('current');assert(catalog.find(p=>p.id===id).contexts.includes(c));assert.notEqual(id,initial.recent[c]);e.click('another');assert.notEqual(e.run('current'),id);e.click('browseHere');assert.equal(e.map.list.children.length,catalog.filter(p=>p.contexts.includes(c)).length)});
}
check('all-library filter and empty No Ball skill filter',()=>{e=env(html,initial);e.click('browse');assert.equal(e.map.list.children.length,26);e.byClass['[data-filter]'][1].click();assert.equal(e.map.list.children.length,8);e.byClass['[data-filter]'][2].click();assert.equal(e.map.list.children.length,18);e.run("renderLibrary('noball','SKILL')");assert.equal(e.map.libraryCount.textContent,'0 practices');assert.equal(e.map.list.children[0].textContent,'No practices match this filter. Choose another practice type.')});
check('all-library context bug corrected and back retains filter',()=>{e=env(html,initial);e.click('browse');e.run("openPractice('SW02','library')");e.run("context='noball';renderSetup()");assert(e.map.setupUnits.textContent.startsWith('9 reps'));e.click('setupBack');e.run("openPractice('SK01','library')");assert.equal(e.run('context'),'green');assert(e.map.setupUnits.textContent.startsWith('9 balls'));e.click('setupBack');assert.equal(e.map.list.children.length,26)});
check('context switching changes instructions with compatible choices only',()=>{e=env(html,initial);e.run("renderLibrary(null);openPractice('SW02','library')");const orig=e.map.setupInstruction.textContent;e.map.setupContexts.children.find(x=>x.dataset.setupContext==='noball').click();assert.notEqual(e.map.setupInstruction.textContent,orig);assert.equal(e.map.setupContexts.children.find(x=>x.dataset.setupContext==='noball').attrs['aria-pressed'],'true');assert.equal(e.run('context'),'noball');});
check('exit confirmation: cancel and accept, no completion',()=>{e=env(html,initial,false);e.run("context='green';openPractice('SK01');buildBlocks()");e.click('end');assert.equal(e.run('screen'),'play');e.run('transition(2)');e.click('transitionEnd');assert.equal(e.run('screen'),'transition');e.confirm(true);e.click('transitionEnd');assert.equal(e.run('screen'),'home');assert.equal(e.saved().total,12);});
check('reset confirm and cancel',()=>{e=env(html,initial,false);e.click('reset');assert.deepEqual(e.saved(),initial);e.confirm(true);e.click('reset');assert.equal(e.saved(),null);assert(e.reload())});
let paths=0;
for(const p of catalog)for(const c of p.contexts)for(const lvl of [1,2,3])for(const scores of [[0,1,2],[3,2,2],[3,3,3]]){
  const seed={seen:true,total:2,practice:{[p.id]:{level:lvl,best:4,last:4,feel:null}},recent:{}};
  let old=env(base,seed),next=env(html,seed);
  for(const x of [old,next]){x.run(`context='${c}';openPractice('${p.id}');buildBlocks()`);}
  assert.deepEqual(json(old.run('blocks')),json(next.run('blocks')),p.id+' '+c+' '+lvl+' block definitions');
  for(let i=0;i<3;i++){
    for(const x of [old,next])x.run(`transition(${scores[i]})`);
    if(i<2){assert.equal(old.map.response.textContent,next.map.response.textContent);for(const x of [old,next])x.click('ready');}
  }
  if(p.type==='SWING'){for(const x of [old,next])x.byClass['.feeling'][0].click();}
  assert.deepEqual(old.saved(),next.saved(),p.id+' '+c+' '+lvl+' parity');
  assert.equal(next.run('screen'),'complete');
  assert.equal(next.saved().total,3);
  const oldSaved=next.saved();next.run('transition(3)');assert.deepEqual(next.saved(),oldSaved,'duplicate completion prevented');
  paths++;
}
check(`all ${paths} drill/context/level/outcome paths match baseline blocks, feedback, scores, unlocks and storage`,()=>{assert(paths>300)});
check('a completed session survives reload',()=>{e=env(html,initial);e.run("context='green';openPractice('SK01');buildBlocks();transition(3)");e.click('ready');e.run('transition(2)');e.click('ready');e.run('transition(2)');const saved=e.saved();const r=env(html,saved);assert.equal(r.map.total.textContent,'13 TIP9s completed');assert.equal(r.saved().practice.SK01.level,3)});
console.log(`PASS ${passed} QA groups; ${paths} parity paths; syntax, unique IDs, exact shared CSS and crest checked.`);

 // The unchanged live URL is the no-script and non-Pages fallback; Pages gets the test build only.
 {
  const code=html.match(/<script data-tip-preview-navigation>([\s\S]*?)<\/script>/)[1];
  const live='https://www.theirishpar.com/DailyChallenge/',preview='https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/';
  for(const [hostname,expected] of [['gavinolearygh.github.io',preview],['www.theirishpar.com',live],['theirishpar.com',live],['localhost',live],['gavinolearygh.github.io.example.net',live]]){
   const link={href:live,setAttribute(key,value){if(key!=='href')throw Error(key);this.href=value;}};
   new Function('location','document',code)({hostname},{querySelector:selector=>{
     if(selector!=='#tip-product-navigation a[data-tip-external][href="'+live+'"]')throw Error(selector);
     return link;
   }});
   if(link.href!==expected)throw Error('Incorrect TIPDaily navigation for '+hostname);
  }
  console.log('PASS TIPDaily Pages-only preview link and production fallback');
 }
