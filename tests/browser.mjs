import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
const baseline=execFileSync('git',['show','4f7b7f1dc1349422699c286c292386601aae4eef:index.html'],{encoding:'utf8'});
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.ico':'image/x-icon'};
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const f=u==='/'?'index.html':u.slice(1);res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');res.end(f==='baseline.html'?baseline:readFileSync(f));}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const viewports=[[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]];
const refs={TIP7:'https://gavinolearygh.github.io/TIP7_v0.1/',TIPCoach:'https://gavinolearygh.github.io/TIPOS_V3.0/'};
const rows=[],errors=[];
mkdirSync('test-artifacts',{recursive:true});
const watch=(page,name)=>{page.on('pageerror',e=>errors.push(name+': '+e));page.on('response',r=>{if(r.status()>=400)errors.push(name+': '+r.status()+' '+r.url());});page.on('requestfailed',r=>errors.push(name+': '+r.url()+' '+r.failure()?.errorText));};
const near=(a,b,t=1)=>assert.ok(Math.abs(a-b)<=t,a+' vs '+b);
const snap=(page,label)=>page.screenshot({path:'test-artifacts/'+label+'.png'});
const normal=page=>page.evaluate(()=>{
 const sel=s=>document.querySelector(s), rect=s=>{const r=sel(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom}},cs=s=>getComputedStyle(sel(s)),row=rect('.tip-app-header__row'),main=rect('main');
 return {row,mark:rect('.tip-app-header__mark'),title:rect('.tip-app-header__name'),titleFont:cs('.tip-app-header__name').fontSize,weight:cs('.tip-app-header__name').fontWeight,descriptor:rect('.tip-app-header__descriptor'),descriptorFont:cs('.tip-app-header__descriptor').fontSize,menu:rect('.tip-app-header__menu'),identity:rect('.tip-app-header__identity'),main,gutter:cs('.tip-app-header__row').paddingLeft,gap:cs('.tip-app-header__identity').gap,contentGap:main.y+parseFloat(cs('main').paddingTop)-row.bottom,firstContent:main.y+parseFloat(cs('main').paddingTop),overflow:document.documentElement.scrollWidth>innerWidth,version:document.documentElement.dataset.tipDesignVersion};
});
const checkHeader=(a)=>{near(a.row.h,64);near(a.row.w,Math.min(a.row.w,560));near(a.mark.w,36);near(a.mark.h,36);near(a.menu.w,48);near(a.menu.h,48);assert.ok(a.identity.h>=48);assert.equal(a.titleFont,'20px');assert.equal(a.weight,'800');assert.equal(a.descriptorFont,'12px');assert.equal(a.gutter,'16px');assert.equal(a.gap,'8px');near(a.contentGap,24);near(a.firstContent,88);assert.equal(a.version,'1.1.0');assert.equal(a.overflow,false);};
const compare=(a,b)=>{for(const el of ['row','mark','menu'])for(const key of ['x','y','w','h'])near(a[el][key],b[el][key]);for(const el of ['title','descriptor'])for(const key of ['x','y','h'])near(a[el][key],b[el][key]);near(a.firstContent,b.firstContent);};
const visible=async(page,id)=>assert.ok(await page.locator('#'+id).isVisible(),'missing '+id);
const layout=async(page,label)=>{
 const result=await page.evaluate(()=>{
   const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
   const items=[...document.querySelectorAll('button,.tip-product-nav__link,.tip-app-header__identity')].filter(visible).map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.dataset.score||e.innerText.slice(0,45),x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,scroll:e.scrollWidth,client:e.clientWidth}});
   const overflow=document.documentElement.scrollWidth>innerWidth;
   const clipping=[...document.querySelectorAll('.tip-card,.tip-tab,.tip-button,.tip-product-nav__link')].filter(visible).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.innerText.slice(0,55));
   return {overflow,clipping,controls:items,viewport:innerWidth};
 });
 assert.equal(result.overflow,false,label+' horizontal page overflow');assert.deepEqual(result.clipping,[],label+' clipped card/control');for(const r of result.controls){assert.ok(r.x>=-1&&r.right<=result.viewport+1,label+' offscreen '+JSON.stringify(r));assert.ok(r.w>=47&&r.h>=47,label+' small target '+JSON.stringify(r));}
 return result;
};
async function screenshotComparison(pages,label,width){
 const imgs=await Promise.all(pages.map(async p=>(await p.locator('.tip-app-header__row').screenshot()).toString('base64')));
 const q=await browser.newPage({viewport:{width:Math.min(width,560)*3,height:110},deviceScaleFactor:1});
 await q.setContent('<html><body style="margin:0;background:#0c1914;color:#9fb0a7;font:14px system-ui;display:flex">'+imgs.map((img,i)=>'<div style="width:'+Math.min(width,560)+'px;box-sizing:border-box"><div style="padding:6px 16px">'+['TIPCoach','TIP7','TIP9'][i]+'</div><img style="display:block;width:100%" src="data:image/png;base64,'+img+'"></div>').join('')+'</body></html>');
 await snap(q,label+'-header-comparison');await q.close();
}
const linksExpected=["https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/","https://www.theirishpar.com/DailyChallenge/","https://gavinolearygh.github.io/TIPWars/","https://gavinolearygh.github.io/TIPDots/","https://gavinolearygh.github.io/TIPPuzzle/","https://gavinolearygh.github.io/TIPStudio/","https://gavinolearygh.github.io/TIPOS_V3.0/","https://gavinolearygh.github.io/TIP7_v0.1/"];
async function skill(page, label){
 await page.locator('#browse').click();await visible(page,'library');await page.locator('[data-filter="SKILL"]').click();assert.equal(await page.locator('#libraryCount').innerText(),'18 practices');await layout(page,label+' library');
 await page.locator('[data-practice="SK01"]').click();await visible(page,'setup');assert.match(await page.locator('#setupUnits').innerText(),/9 balls/);await layout(page,label+' setup');await snap(page,label+'-setup');
 await page.locator('#begin').click();await visible(page,'play');assert.equal(await page.locator('#tip-products-toggle').isVisible(),false);assert.match(await page.locator('#balls').getAttribute('aria-label'),/^0 of 9 balls/);await layout(page,label+' play');await snap(page,label+'-play');
 await page.locator('[data-score="3"]').click();await visible(page,'transition');assert.equal(await page.locator('#transitionProgress').innerText(),'3 of 9 balls complete');assert.equal(await page.locator('#tip-products-toggle').isVisible(),false);await layout(page,label+' transition');await snap(page,label+'-transition');await page.locator('#ready').click();
 await page.locator('[data-score="2"]').click();assert.equal(await page.locator('#transitionProgress').innerText(),'6 of 9 balls complete');await page.locator('#ready').click();await page.locator('[data-score="2"]').click();
 await visible(page,'complete');assert.equal(await page.locator('#result').innerText(),'7/9');assert.match(await page.locator('#unlock').innerText(),/Level 2 unlocked/);await layout(page,label+' complete');await snap(page,label+'-complete');await page.locator('#done').click();await visible(page,'home');assert.equal(await page.locator('#tip-products-toggle').isVisible(),true);await page.reload();assert.equal(await page.locator('#total').innerText(),'1 TIP9 completed');
}
try {
 for(const [width,height] of viewports){
  const label=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
  const page=await ctx.newPage(),old=await ctx.newPage(),tip7=await ctx.newPage(),coach=await ctx.newPage();watch(page,'TIP9 '+label);watch(old,'baseline '+label);
  await Promise.all([page.goto(base),old.goto(base+'/baseline.html'),tip7.goto(refs.TIP7,{waitUntil:'domcontentloaded'}),coach.goto(refs.TIPCoach,{waitUntil:'domcontentloaded'})]);
  await Promise.all([tip7.locator('.tip-app-header__row').waitFor(),coach.locator('.tip-app-header__row').waitFor()]);
  const before=await old.evaluate(()=>{const row=document.querySelector('.brand').getBoundingClientRect();const mark=document.querySelector('.tip-crest').getBoundingClientRect();return {rowHeight:row.height,mark:[mark.width,mark.height],title:getComputedStyle(document.querySelector('.logo')).fontSize,firstContent:document.querySelector('#welcome').getBoundingClientRect().top};});
  const [a,b,c]=await Promise.all([normal(page),normal(tip7),normal(coach)]);for(const x of [a,b,c])checkHeader(x);near(a.row.w,Math.min(width,560));compare(a,b);compare(a,c);
  await screenshotComparison([coach,tip7,page],label,width);await snap(old,label+'-before');await snap(page,label+'-fresh-home');await layout(page,label+' fresh home');
  await page.locator('[data-tipcore="0.4.0"]').waitFor({state:'attached'});const menu=page.locator('#tip-products-toggle');await menu.focus();await page.keyboard.press('Enter');assert.equal(await menu.getAttribute('aria-expanded'),'true');assert.match(await page.locator('[aria-current="page"]').innerText(),/TIP9[\s\S]*Swing & Skill[\s\S]*Current/);assert.deepEqual(await page.locator('#tip-product-navigation a[data-tip-external]').evaluateAll(xs=>xs.map(x=>x.href)),linksExpected);await layout(page,label+' menu');await snap(page,label+'-menu');await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');assert.equal(await page.evaluate(()=>document.activeElement.id),'tip-products-toggle');
  await menu.click();await page.locator('#tip-products-close').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'tip-products-toggle');
  await visible(page,'home');await layout(page,label+' home');await snap(page,label+'-home');
  await page.locator('#startPractice').click();await page.locator('[data-context="range"]').click();await visible(page,'recommend');await layout(page,label+' recommendation');await page.locator('#tipHomeLink').click();await visible(page,'home');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');await layout(page,label+' 200% home');assert.ok((await page.locator('.tip-app-header__row').boundingBox()).height>=64);await menu.click();await layout(page,label+' 200% menu');await page.keyboard.press('Escape');await page.evaluate(()=>document.documentElement.style.fontSize='');
  await skill(page,label);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2')));assert.equal(saved.practice.SK01.level,2);assert.equal(saved.practice.SK01.best,7);
  rows.push({width,height,before,TIP9:a,TIP7:b,TIPCoach:c,completedSkill:true,zoom:true,status:'PASS'});console.log('PASS '+label+' all three real header comparisons, navigation and full Skill journey');writeFileSync('test-artifacts/results.json',JSON.stringify({rows,errors},null,2));await ctx.close();
 }
 // Existing fixture and full No Ball Swing journey, abort/cancel, persistence and real cross-product link.
 const ctx=await browser.newContext({viewport:{width:390,height:844}});const page=await ctx.newPage();watch(page,'legacy');
 const initial={seen:true,total:12,practice:{SK01:{level:2,best:8,last:7,feel:null},SW02:{level:1,best:6,last:4,feel:'Keep Working'}},recent:{range:'SW03'}};
 await page.addInitScript(seed=>{if(location.hostname==='127.0.0.1'&&!localStorage.getItem('tip9StateV2'))localStorage.setItem('tip9StateV2',JSON.stringify(seed));},initial);
 await page.goto(base);assert.equal(await page.locator('#total').innerText(),'12 TIP9s completed');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2'))),initial);
 await page.locator('#startPractice').click();await page.locator('[data-context="noball"]').click();assert.match(await page.locator('#recUnits').innerText(),/9 reps/);await page.locator('#browseHere').click();await page.locator('[data-filter="SKILL"]').click();assert.equal(await page.locator('#libraryCount').innerText(),'0 practices');await page.locator('[data-filter="SWING"]').click();await page.locator('[data-practice="SW02"]').click();assert.match(await page.locator('#setupUnits').innerText(),/9 reps/);await page.locator('#begin').click();
 page.once('dialog',d=>d.dismiss());await page.locator('#end').click();await visible(page,'play');assert.equal(await page.locator('#tip-products-toggle').isVisible(),false);
 await page.locator('[data-score="0"]').click();assert.equal(await page.locator('#transitionTitle').innerText(),'RESET');await page.locator('#ready').click();
 await page.locator('[data-score="1"]').click();assert.equal(await page.locator('#transitionTitle').innerText(),'REINFORCE');await page.locator('#ready').click();
 await page.locator('[data-score="3"]').click();assert.equal(await page.locator('#result').innerText(),'9 reps');assert.equal(await page.locator('#done').isVisible(),false);await page.locator('[data-feel="Felt Good"]').click();assert.equal(await page.locator('[data-feel="Felt Good"]').getAttribute('aria-pressed'),'true');await snap(page,'390x844-swing-complete');await page.locator('#done').click();await page.reload();assert.equal(await page.locator('#total').innerText(),'13 TIP9s completed');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2')));assert.equal(saved.practice.SW02.feel,'Felt Good');assert.deepEqual(saved.practice.SK01,initial.practice.SK01);
 await page.locator('#startPractice').click();await page.locator('[data-context="green"]').click();await page.locator('#recStart').click();await page.locator('#begin').click();await page.locator('[data-score="2"]').click();page.once('dialog',d=>d.accept());await page.locator('#transitionEnd').click();assert.equal(await page.locator('#total').innerText(),'13 TIP9s completed');
 for(const filename of ['favicon.ico','favicon-32.png','favicon-48.png','apple-touch-icon.png','master-crest.png','icon-192.png','icon-512.png','icon-maskable-512.png','tip9-share.png']){const r=await page.request.get(base+'/identity/'+filename);assert.equal(r.status(),200);assert.ok(r.headers()['content-type'].startsWith('image/'));assert.deepEqual(await r.body(),readFileSync('identity/'+filename));}
 assert.deepEqual(errors,[]);await page.locator('#tip-products-toggle').click();await page.locator('a[href="'+refs.TIP7+'"]').click();await page.waitForURL(refs.TIP7);assert.match(await page.title(),/TIP7/);await page.goBack();assert.equal(await page.locator('#total').innerText(),'13 TIP9s completed');
 writeFileSync('test-artifacts/results.json',JSON.stringify({rows,errors,legacySaved:true,swingComplete:true,skillComplete:true,abortCancel:true,navigation:true,assets:true},null,2));
 console.log('PASS 8 viewports, deployed TIP7 and TIPCoach header comparison, 200% root enlargement, all local practice interactions, legacy storage and assets.');
} finally {await browser.close();server.close();}
