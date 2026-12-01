import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {gzipSync} from 'node:zlib';
for(const f of ['app.js','features.js','design.js','mobile.js','vault.js','model.js','i18n.js','sw.js'])new vm.Script(fs.readFileSync('public/'+f,'utf8'),{filename:f});
const ctx=vm.createContext({localStorage:{getItem:()=>null}});vm.runInContext(fs.readFileSync('public/i18n.js','utf8')+fs.readFileSync('public/features.js','utf8')+`;for(const d of Object.values(dictionary))for(const [k,v]of Object.entries(d))if(!v)throw Error(k)`,ctx);
await import('../public/graph.js');
const html=fs.readFileSync('public/index.html','utf8');assert.ok(html.includes('<title>Trackrr</title>'));
const app=fs.readFileSync('public/app.js','utf8');assert.ok(app.includes('<details class=advanced>'));assert.ok(app.includes("['day','agenda','board','month']"));
const files=['app.js','features.js','design.js','mobile.js','vault.js','model.js','i18n.js','style.css','mobile.css','index.html','public-sans.ttf','icon-iris.svg','icon-iris.png'];let total=0;for(const f of files){const bytes=fs.readFileSync('public/'+f);const size=f.endsWith('.png')||f.endsWith('.ttf')?bytes.length:gzipSync(bytes).length;total+=size}assert.ok(total<250000,'Initial assets exceed 250 kB budget');console.log('Syntax, translations, UI contracts and asset budget passed: '+Math.round(total/1024)+' KiB (text gzip; binary raw). Not a runtime/Lighthouse score.');

assert.ok(gzipSync(fs.readFileSync('public/graph.js')).length<30000,'Lazy graph module exceeds 30 kB budget');
