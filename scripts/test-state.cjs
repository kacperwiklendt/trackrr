// Application-state integration checks in a minimal DOM harness (not a browser test).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const elements=new Map(),storage=new Map();let rejectWrites=false;
const element=id=>{if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',dataset:{},open:false,addEventListener(){},querySelector:()=>element('child'),querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},replaceChildren(){},classList:{add(){},remove(){}}});return elements.get(id)};
const context=vm.createContext({console,Date,JSON,Number,Math,Set,Map,Promise,Object,Array,String,RegExp,structuredClone,crypto,URL,Blob,AbortSignal,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(rejectWrites)throw Error('QuotaExceeded');storage.set(k,String(v))}},document:{documentElement:{dataset:{storage:'local'}},body:{dataset:{},classList:{add(){},remove(){}}},getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener(){}},navigator:{onLine:true},matchMedia:()=>({matches:false,addEventListener(){}}),window:{addEventListener(){}},TrackrrVault:{remember:()=>Promise.resolve()}});
for(const f of ['i18n.js','model.js','features.js','design.js','mobile.js','app.js'])vm.runInContext(fs.readFileSync('public/'+f,'utf8'),context,{filename:f});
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
// Unit switching must preserve stored minute values and handle fractions.
assert.equal(run("durationMinutes('1.5','h')"),90);
assert.equal(run("durationMinutes('90','min')"),90);
assert.equal(run("durationMinutes('0','h')"),0);
assert.ok(Number.isNaN(run("durationMinutes('-1','h')")));
assert.equal(run('formatDuration(90)'), '1 godz. 30 min');
assert.equal(run('clockLabel(5400)'), '1:30:00');
assert.equal(run('clockLabel(59)'), '00:59');
assert.equal(run('Object.keys(appearances).length'),5);
assert.equal(run("drawerIntent(-90,5,true)"),'horizontal');
assert.equal(run("drawerIntent(90,5,true)"),'pending');
assert.equal(run("drawerIntent(5,90,true)"),'vertical');
assert.equal(run("drawerIntent(90,5,false)"),'horizontal');
// A nested dialog must keep the underlying workspace locked until the last close.
let openDialog=null,locked=false;
const oldQuery=context.document.querySelector;
context.document.querySelector=s=>s==='dialog[open]'?openDialog:element(s);
context.document.body.classList={add:()=>{locked=true},remove:()=>{locked=false}};
element('main').scrollTop=246;
element('sidebar').showModal=()=>{element('sidebar').open=true;openDialog=element('sidebar')};
run("presentDialog($('sidebar'))");assert.equal(locked,true);
run('releaseModal()');assert.equal(locked,true);
openDialog=null;element('sidebar').open=false;element('main').scrollTop=0;
run('releaseModal()');assert.equal(locked,false);assert.equal(element('main').scrollTop,246);
context.document.querySelector=oldQuery;
console.log('Duration conversion, gesture direction and modal scroll-lock regressions passed');
