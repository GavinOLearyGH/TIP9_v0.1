import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {participationDate,nextMidnightET,tip9Completion,createMemoryStore,dailyTouchRegistryVersion} from '../vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs';
const pin=JSON.parse(readFileSync('vendor/tipcore-0.6.0/PIN.json'));
assert.equal(pin.sourceCommit,'90742ca6af1aefd2ae278f22c191b10de22aaaf1');
assert.equal(pin.tipCoreVersion,'0.6.0');assert.equal(pin.dailyTouchVersion,'1.1.0');
assert.equal(pin.registryVersion,'2.0.0');assert.equal(dailyTouchRegistryVersion,'2.0.0');
const upstream=process.argv[2];
const manifest=upstream&&JSON.parse(readFileSync(resolve(upstream,'dist/bundle-manifest.json')));
for(const f of pin.files){
 const bytes=readFileSync(f.path);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,f.path);
 if(upstream){assert.deepEqual(bytes,readFileSync(resolve(upstream,f.upstreamPath)),f.path);assert.equal(manifest.sha256[f.upstreamPath],f.sha256,f.path);}
}
if(upstream){
 assert.equal(manifest.tipCoreVersion,'0.6.0');assert.equal(manifest.registryVersion,'2.0.0');
 assert.equal(manifest.dailyTouchVersion,'1.1.0');
}
if(process.env.GITHUB_ACTIONS){
 const base='171d33d28e2c305efcaeb0bcdda076df121c194b';
 const original=f=>execFileSync('git',['show',base+':'+f]);
 const before=original('index.html').toString();
 assert.equal(readFileSync('index.html','utf8').replace('<script src="./daily-touch.js?v=0.4.1"></script>\n',''),before);
 for(const f of ['tip9_data.js','coach-handoff.js','practice-experience.js','tipcore-panel.mjs','tipcore-entry.mjs','design-v1.1/tip9.css','design-v1.1/practice-experience.css'])assert.deepEqual(readFileSync(f),original(f),f);
}
for(const [before,after,day1,day2] of [
 ['2026-12-26T04:59:59.999Z','2026-12-26T05:00:00.000Z','2026-12-25','2026-12-26'],
 ['2027-07-01T03:59:59.999Z','2027-07-01T04:00:00.000Z','2027-06-30','2027-07-01'],
 ['2027-03-14T04:59:59.999Z','2027-03-14T05:00:00.000Z','2027-03-13','2027-03-14'],
 ['2027-11-07T03:59:59.999Z','2027-11-07T04:00:00.000Z','2027-11-06','2027-11-07']
]){assert.equal(participationDate(Date.parse(before)),day1);assert.equal(participationDate(Date.parse(after)),day2);assert.equal(nextMidnightET(Date.parse(before)),Date.parse(after));}
assert.equal(nextMidnightET(Date.parse('2027-03-14T05:00:00Z'))-Date.parse('2027-03-14T05:00:00Z'),23*3600000);
assert.equal(nextMidnightET(Date.parse('2027-11-07T04:00:00Z'))-Date.parse('2027-11-07T04:00:00Z'),25*3600000);
const now=Date.parse('2026-12-26T18:00:00Z');
const valid={directUserAction:true,newCompletion:true,normalExperience:true,persistedAndValidated:true,context:'noball',completedBlocks:3,recordedRepetitions:9,progressIncremented:true,completionKey:'synthetic-test-key',completedAt:new Date(now).toISOString()};
const event=await tip9Completion(valid,{now});assert.equal(event.contractVersion,'1.1.0');assert.equal(event.activityType,'practice-session-completed');
for(const [k,v] of Object.entries({directUserAction:false,newCompletion:false,normalExperience:false,persistedAndValidated:false,context:'invalid',completedBlocks:2,recordedRepetitions:6,progressIncremented:false}))assert.equal(await tip9Completion({...valid,[k]:v},{now}),null,k);
const store=createMemoryStore();assert.equal((await store.record(event,{now})).status,'recorded');assert.equal((await store.record(event,{now})).status,'duplicate');
console.log('PASS pinned Daily Touch bundle, unchanged product source (CI), strict adapter, deduplication, winter/summer midnight and 23/25-hour DST days');
