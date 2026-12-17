const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=require('node:path'), crypto=require('node:crypto'), {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const base=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):execFileSync('git',['show','ec9b97eba4ba6d5ed307a05ecc3bf0de2e251708:index.html'],{cwd:root,encoding:'utf8'});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),data=fs.readFileSync(path.join(root,'tip9_data.js'),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const shared=s=>s.split('/* TIP Design System 1.0.0')[1].split(/\/\* TIP[79] — Phase 1/)[0].trim();
assert.equal(sha(shared(html)),'a451566f897a301bee9dab8a9ca4529a4b6d0b2cc190466280109853a7bf3699','shared CSS exact equality');
assert.equal(sha(html.match(/<svg class="tip-crest".*?<\/svg>/)[0]),'dc917768e29cd1d7d00ef018f1c216b14ce4fe8142f608dc7daf58b95a0c19e7','exact crest');
const js=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
new vm.Script(js(html)); new vm.Script(data);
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
