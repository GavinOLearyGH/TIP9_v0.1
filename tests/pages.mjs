import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const base='https://gavinolearygh.github.io/TIP9_v0.1/';
const want=readFileSync('index.html');let served=false;
for(let i=0;i<32;i++){
 try{const r=await fetch(base+'?verification='+Date.now(),{cache:'no-store'});if(r.ok&&Buffer.from(await r.arrayBuffer()).equals(want)){served=true;break;}}catch{}
 await new Promise(resolve=>setTimeout(resolve,10000));
}
assert.ok(served,'Public Pages did not serve this commit index.html');
console.log('PASS public index.html bytes match release commit');
const files=[
 ['daily-touch.js',/javascript/],...JSON.parse(readFileSync('vendor/tipcore-0.6.0/PIN.json')).files.map(f=>[f.path,/javascript/]),['tip9_data.js',/javascript/],['practice-experience.js',/javascript/],['coach-handoff.js',/javascript/],['design-v1.1/practice-experience.css',/text\/css/],['vendor/tipcore-0.1.4/design/focus.css',/text\/css/],['design-v1.1/design.css',/text\/css/],['design-v1.1/tip-shell-v1.1.css',/text\/css/],['design-v1.1/tip9.css',/text\/css/],['design-v1.1/product-nav.js',/javascript/],['design-v1.1/tip9-shell.js',/javascript/],['identity/favicon.ico',/image\/(x-icon|vnd.microsoft.icon)/],...['favicon-32.png','favicon-48.png','apple-touch-icon.png','master-crest.png','icon-192.png','icon-512.png','icon-maskable-512.png','tip9-share.png'].map(f=>['identity/'+f,/image\/png/])
];
for(const [file,mime] of files){const r=await fetch(base+file+'?verification='+Date.now(),{cache:'no-store'});assert.equal(r.status,200,file);assert.match(r.headers.get('content-type')||'',mime,file);assert.ok(Buffer.from(await r.arrayBuffer()).equals(readFileSync(file)),file+' bytes differ');console.log('PASS 200 exact bytes MIME '+file+' '+r.headers.get('content-type'));}
