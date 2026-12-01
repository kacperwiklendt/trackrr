// Application-state integration checks in a minimal DOM harness (not a browser test).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const elements=new Map(),storage=new Map();let rejectWrites=false;
const element=id=>{if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',dataset:{},open:false,addEventListener(){},querySelector:()=>element('child'),querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},replaceChildren(){},classList:{add(){},remove(){}}});return elements.get(id)};
const context=vm.createContext({console,Date,JSON,Number,Math,Set,Map,Promise,Object,Array,String,RegExp,structuredClone,crypto,URL,Blob,AbortSignal,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(rejectWrites)throw Error('QuotaExceeded');storage.set(k,String(v))}},document:{documentElement:{dataset:{storage:'local'}},body:{dataset:{}},getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener(){}},navigator:{onLine:true},matchMedia:()=>({matches:false,addEventListener(){}}),window:{addEventListener(){}},TrackrrVault:{remember:()=>Promise.resolve()}});
for(const f of ['i18n.js','model.js','features.js','design.js','app.js'])vm.runInContext(fs.readFileSync('public/'+f,'utf8'),context,{filename:f});
const run=s=>vm.runInContext(s,context);assert.ok(element('content').innerHTML.includes('captureForm'));
run("data.tasks.push({id:'integration',name:'Test',category:'Work',date:dayKey(),schedule:'once',kind:'task',target:1,logs:{}});save()");
const key='goal-trackr.data.v3';assert.ok(JSON.parse(storage.get(key)).tasks.some(t=>t.id==='integration'));
const saved=storage.get(key);rejectWrites=true;assert.equal(run("data.tasks[0].name='Must not persist';save()"),false);assert.equal(storage.get(key),saved);assert.notEqual(run('data.tasks[0].name'),'Must not persist');assert.ok(element('toast').textContent.includes('Nie zapisano'));
rejectWrites=false;const external=JSON.parse(saved);external.profile='Other tab';storage.set(key,JSON.stringify(external));assert.equal(run("data.profile='Stale tab';save()"),false);assert.equal(run('data.profile'),'Other tab');
run("tab=2;render()");assert.ok(element('content').innerHTML.includes('all'));
run("tab=3;progressView='overview';render()");assert.ok(element('content').innerHTML.includes('reviewForm'));
run("data.tasks[0].logs[dayKey()]={value:1,rule:snapshotRule(data.tasks[0])};save()");const before=run('undoState.tasks[0].logs[dayKey()]');assert.equal(before,undefined);
console.log('Application boot, views, atomic save failure, undo and stale-tab conflict checks passed');

// Palette search uses live records, excludes archived items, and never injects names as markup.
run("data.tasks.push({id:'search-case',name:'Unique <img src=x onerror=alert(1)>',kind:'task',category:'Work',logs:{}})");
assert.equal(run("commandMatches('UNIQUE').length"),1);
assert.equal(run("commandMatches('unique')[0].name"),'Unique <img src=x onerror=alert(1)>');
element('commandInput').value='unique';run('paintCommands()');
assert.ok(element('commandResults').innerHTML.includes('&lt;img'));
assert.ok(!element('commandResults').innerHTML.includes('<img'));
run("data.tasks.find(t=>t.id==='search-case').archivedAt=dayKey()");
assert.equal(run("commandMatches('unique').length"),0);
assert.equal(run("commandMatches(' no such item xyz ').length"),0);
run("commandMatches(tr('calendar')).find(c=>c.type===ui('Widok','View')).run()");
assert.equal(run('tab'),0);
run('tab=1;render()');
assert.ok(element('content').innerHTML.includes('focusGrid'));
assert.ok(element('content').innerHTML.includes('planningTools'));
console.log('Command search, archive filtering, escaped results and view routing passed');
