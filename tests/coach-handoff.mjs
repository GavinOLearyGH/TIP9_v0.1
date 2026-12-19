import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
const baseline=execFileSync('git',['show','1b61d6543ffa9a4c7ea19b11a5fe62226d989ac2:index.html'],{encoding:'utf8'});
const html=readFileSync('index.html','utf8');
const script=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
assert.equal(script(html),script(baseline),'Original product engine remains byte-for-byte');
assert.equal(readFileSync('tip9_data.js','utf8'),execFileSync('git',['show','1b61d6543ffa9a4c7ea19b11a5fe62226d989ac2:tip9_data.js'],{encoding:'utf8'}),'Original 26 practice family dataset unchanged');
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const f=u==='/'?'index.html':u.slice(1);res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');res.end(readFileSync(f));}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',error=>errors.push(error.message));
const visit=async hash=>{await page.goto(base+hash);await page.reload();};
try {
 await visit('#coach=SK01&context=green');
 assert.equal(await page.locator('#setupName').innerText(),'Start Line');
 assert.equal(await page.locator('#coach9Intro').isVisible(),true);
 assert.equal(await page.locator('#coach9ReturnSetup').isVisible(),true);
 assert.equal(await page.locator('#play').isVisible(),false);
 assert.equal(await page.evaluate(()=>localStorage.getItem('tip9StateV2')),null,'Arrival does not save or start');
 const seeded={seen:true,total:12,practice:{SK01:{level:2,best:8,last:7,feel:null}},recent:{green:'SK03'},custom:'preserve'};
 await page.evaluate(s=>localStorage.setItem('tip9StateV2',JSON.stringify(s)),seeded);
 await visit('#coach=SK01&context=green');
 assert.match(await page.locator('#setupLevel').innerText(),/Level 2/);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2'))),seeded);
 for(const [id,name,contexts] of [["SW02","Tempo",["range","bay","noball"]],["SW03","Low Point",["range"]],["SW04","Start Direction",["range","bay"]],["SW05","Balance & Finish",["range","bay","noball"]],["SW06","Face Awareness",["range","bay"]],["SW08","Transition",["range","bay","noball"]],["SK01","Start Line",["green"]],["SK02","Lag Putting",["green"]],["SK03","Short Putting",["green"]],["SK04","Speed Ladder",["green"]],["SK05","Read & Commit",["green"]],["SK06","Playable Tee Ball",["range","bay"]],["SK07","Wedge Distance",["range","bay"]],["SK08","Approach Window",["range","bay"]],["SK09","Trajectory",["range","bay"]],["SK10","Curve Awareness",["range","bay"]],["SK13","Recovery Window",["range","bay"]],["SK14","Basic Chip",["short"]],["SK15","Pitch Control",["short","range"]],["SK16","Bunker Exit",["short"]],["SK17","Landing Spot",["short"]],["SK18","Up & Down",["short"]]]){
  for(const c of contexts){
   await visit('#coach='+id+'&context='+c);assert.equal(await page.locator('#setupName').innerText(),name);
   assert.equal(await page.locator('[data-setup-context="'+c+'"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#coach9Intro').isVisible(),true);
  }
 }
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2'))),seeded,'All handoff arrivals preserve state');
 await visit('#coach=SK01&context=bay');assert.equal(await page.locator('#home').isVisible(),true);
 await visit('#coach=invalid&context=green');assert.equal(await page.locator('#home').isVisible(),true);
 await visit('#coach=SW03&context=range');await page.locator('#setupBack').click();assert.equal(await page.locator('#home').isVisible(),true);
 await visit('#coach=SK01&context=green');
 await page.locator('#begin').click();
 for(let i=0;i<3;i++){await page.locator('[data-score="3"]').click();if(i<2)await page.locator('#ready').click();}
 assert.equal(await page.locator('#complete').isVisible(),true);
 assert.equal(await page.locator('#coach9ReturnComplete').isVisible(),true);
 assert.equal(await page.locator('#coach9ReturnComplete').getAttribute('href'),'https://gavinolearygh.github.io/TIPOS_V3.0/#/home');
 const completed=await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2')));assert.equal(completed.total,13);assert.equal(completed.practice.SK01.level,3);assert.equal(completed.custom,'preserve');assert.deepEqual(completed.recent,seeded.recent);
 await page.locator('#done').click();assert.equal(await page.locator('#home').isVisible(),true);
 await visit('');assert.equal(await page.locator('#home').isVisible(),true);
 console.log('PASS: original engine/data, every mapped practice/context, invalid links, no implicit writes, existing level, normal completion and return.');
 for(const width of [320,375,390,430,768]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow');}
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
