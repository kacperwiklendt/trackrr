/* Trackrr domain model. Dates are local calendar dates, never UTC midnights. */
const iso=d=>[String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parse=s=>new Date(s+'T12:00:00');
const plus=(d,n)=>{const v=new Date(d);v.setDate(v.getDate()+n);return v};
const mon=d=>plus(d,-((d.getDay()+6)%7));
const dayNumber=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(+parse(s))&&iso(parse(s))===s;
const kindOf=t=>t.kind||((t.schedule||'once')==='once'?'task':'habit');
const isAction=t=>['task','habit'].includes(kindOf(t));
const ruleFields=['date','schedule','frequency','weekdays','target','upper','comparison','measure','unit','baseline'];
function ruleOf(t,date){const h=(t.rules||[]).filter(r=>r.since<=date).sort((a,b)=>a.since.localeCompare(b.since));return h.length?{...t,...h.at(-1)}:t}
function snapshotRule(t){return Object.fromEntries(ruleFields.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]))}
function preserveHistory(old,next,from){if(!old||kindOf(old)==='project')return next;const rules=structuredClone(old.rules||[{since:isAction(old)?old.date||'0001-01-01':'0001-01-01',...snapshotRule(old)}]);if(ruleFields.some(k=>JSON.stringify(old[k])!==JSON.stringify(next[k]))){next.rules=rules.filter(r=>r.since<from);next.rules.push({since:from,...snapshotRule(next)})}else next.rules=rules;return next}
function due(t,date){
 if(!isAction(t)||!validDate(date)||t.archivedAt&&date>=t.archivedAt||(t.pauses||[]).some(p=>date>=p.start&&(!p.end||date<p.end)))return false;
 if(kindOf(t)==='task'&&complete(t,date))return true;
 const r=ruleOf(t,date);if(!r.date||date<r.date)return false;
 const day=parse(date).getDay();switch(r.schedule||'once'){
 case'once':return date===r.date;
 case'weekdays':return day>0&&day<6;
 case'custom':return (r.weekdays||[]).includes(day);
 case'alternate':return (dayNumber(date)-dayNumber(r.date))%2===0;
 case'monthly':return parse(date).getDate()===Math.min(parse(r.date).getDate(),new Date(parse(date).getFullYear(),parse(date).getMonth()+1,0).getDate());
 default:return true;
 }
}
function entry(t,date){return t.logs?.[date]||((t.schedule||'once')==='once'&&t.date===date&&t.done?{value:t.target??1}:null)}
function meets(value,rule){if(!Number.isFinite(value))return false;const target=Number(rule.target??1);return rule.comparison==='atMost'?value<=target:rule.comparison==='between'?value>=target&&value<=Number(rule.upper??target):value>=target}
function complete(t,date){const e=entry(t,date),r=e?.rule||ruleOf(t,date);return !!e&&e.skipped!==true&&(kindOf(t)==='goal'&&Number(r.target)<Number(r.baseline||0)?e.value<=r.target:meets(e.value,r))}
function weeklyResult(tasks,start,rests=[],until=null){let total=0,done=0;const dates=Array.from({length:7},(_,i)=>iso(plus(start,i)));for(const t of tasks){if(!isAction(t))continue;const eligible=dates.filter(d=>(!until||d<=until)&&due(t,d)&&(!rests.includes(d)||complete(t,d)));const count=eligible.filter(d=>complete(t,d)).length,r=ruleOf(t,eligible.at(-1)||dates[0]);const max=kindOf(t)==='task'?Math.min(1,eligible.length):r.schedule==='weeklyN'?Math.min(r.frequency||3,eligible.length):eligible.length;total+=max;done+=Math.min(max,count)}return {done,total,pct:total?Math.round(done/total*100):0}}
function streak(tasks,rests,now){let n=0,date=now;const active=d=>tasks.some(t=>isAction(t)&&complete(t,d));if(!active(iso(date))&&!rests.includes(iso(date)))date=plus(date,-1);for(let i=0;i<3660;i++,date=plus(date,-1)){const key=iso(date);if(active(key))n++;else if(!rests.includes(key))break}return n}
function onPause(t,date){return (t.pauses||[]).some(p=>date>=p.start&&(!p.end||date<p.end))}
function availableToday(t,date){if(!isAction(t)||t.archivedAt||onPause(t,date))return false;if(kindOf(t)==='task')return (!t.date||t.date<=date)&&!Object.keys(t.logs||{}).some(d=>d<=date&&complete(t,d))&&!t.done;if(!due(t,date))return false;const r=ruleOf(t,date);return r.schedule!=='weeklyN'||complete(t,date)||weeklyResult([t],mon(parse(date))).done<(r.frequency||3)}
function goalProgress(t,all,asOf='9999-12-31',seen=new Set()){
 if(seen.has(t.id))return {pct:0,value:0,total:0};seen=new Set(seen).add(t.id);
 if(kindOf(t)==='project'){const children=all.filter(x=>x.parentId===t.id&&(!x.archivedAt||x.archivedAt>asOf)&&['task','project'].includes(kindOf(x)));const sum=children.reduce((n,c)=>n+goalProgress(c,all,asOf,seen).pct,0);return {pct:children.length?Math.round(sum/children.length):0,value:children.filter(c=>goalProgress(c,all,asOf,seen).pct===100).length,total:children.length}}
 if(kindOf(t)==='task'){const done=Object.keys(t.logs||{}).some(d=>d<=asOf&&complete(t,d))||t.done&&t.date<=asOf;return {pct:done?100:0,value:done?1:0,total:1}}
 const logs=Object.entries(t.logs||{}).filter(([d,v])=>d<=asOf&&Number.isFinite(v.value)).sort(([a],[b])=>a.localeCompare(b));const rule=ruleOf(t,asOf),value=logs.at(-1)?.[1].value??Number(rule.baseline||0),base=Number(rule.baseline||0),target=Number(rule.target??1);const pct=target===base?(value===target?100:0):Math.max(0,Math.min(100,(value-base)/(target-base)*100));return {pct:Math.round(pct),value,total:target,hasValue:logs.length>0};
}
function hasPath(all,start,target,field='parentId',seen=new Set()){if(start===target)return true;if(!start||seen.has(start))return false;seen.add(start);const t=all.find(x=>x.id===start);return !!t&&hasPath(all,t[field],target,field,seen)}
function migrateData(state){const next=structuredClone(state);next.schema=5;next.reviews??={};for(const t of next.tasks){t.kind??=kindOf(t);t.logs??={};if(t.done&&t.date&&!t.logs[t.date])t.logs[t.date]={value:t.target??1};t.done=false;if(t.kind==='goal'&&t.rules?.length===1&&t.rules[0].since===t.date)t.rules[0].since='0001-01-01';t.comparison??='atLeast';t.estimate??=15;t.goalIds??=[];for(const log of Object.values(t.logs))log.rule??=snapshotRule(t);if(kindOf(t)!=='project')t.rules??=[{since:isAction(t)?t.date||'0001-01-01':'0001-01-01',...snapshotRule(t)}]}return next}
function validateBackup(data){
 const text=(s,n)=>typeof s==='string'&&s.length<=n,date=s=>s===''||validDate(s),photo=v=>!v||(text(v,1500000)&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v));
 const rule=r=>r&&(!r.since||validDate(r.since))&&(!r.date||validDate(r.date))&&(!r.schedule||['once','daily','weekdays','alternate','weeklyN','custom','monthly'].includes(r.schedule))&&(r.target===undefined||Number.isFinite(r.target))&&(r.upper===undefined||Number.isFinite(r.upper))&&(!r.comparison||['atLeast','atMost','between'].includes(r.comparison))&&(!r.weekdays||Array.isArray(r.weekdays)&&r.weekdays.every(d=>Number.isInteger(d)&&d>=0&&d<=6));
 if(!data||data.version!==3||!Array.isArray(data.tasks)||data.tasks.length>5000||!Array.isArray(data.rests)||!data.rests.every(validDate)||data.profile&&!text(data.profile,200))return false;
 if(data.capacity!==undefined&&(!Number.isFinite(data.capacity)||data.capacity<0||data.capacity>1440))return false;
 const ids=new Set();for(const t of data.tasks){if(!t||!text(t.id,100)||!t.id||ids.has(t.id)||!text(t.name,200)||!text(t.category,100)||!date(t.date)||!rule(t)||!photo(t.photo))return false;ids.add(t.id);
 if(t.quickStep!==undefined&&(!Number.isFinite(t.quickStep)||t.quickStep<=0)||t.time!==undefined&&(typeof t.time!=='string'||t.time!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)))return false;
 if(t.kind&&!['task','habit','goal','project'].includes(t.kind)||t.frequency!==undefined&&(!Number.isInteger(t.frequency)||t.frequency<1||t.frequency>7)||t.estimate!==undefined&&(!Number.isFinite(t.estimate)||t.estimate<0||t.estimate>1440)||t.baseline!==undefined&&!Number.isFinite(t.baseline))return false;
 if(t.parentId&&!text(t.parentId,100)||t.blockedBy&&!text(t.blockedBy,100)||t.archivedAt&&!validDate(t.archivedAt)||t.goalIds&&(!Array.isArray(t.goalIds)||!t.goalIds.every(s=>text(s,100))))return false;
 if(t.pauses&&(!Array.isArray(t.pauses)||!t.pauses.every(p=>p&&validDate(p.start)&&(!p.end||validDate(p.end)&&p.end>=p.start))))return false;
 if(t.rules&&(!Array.isArray(t.rules)||!t.rules.every(rule)))return false;
 if(t.steps&&(!Array.isArray(t.steps)||!t.steps.every(s=>s&&text(s.name,500))))return false;
 if(t.logs&&(typeof t.logs!=='object'||Array.isArray(t.logs)||!Object.entries(t.logs).every(([d,v])=>validDate(d)&&v&&Number.isFinite(v.value)&&photo(v.photo)&&(!v.note||text(v.note,5000))&&(!v.rule||rule(v.rule)))))return false;
 }
 for(const t of data.tasks){for(const field of ['parentId','blockedBy'])if(t[field]&&(!ids.has(t[field])||hasPath(data.tasks,t[field],t.id,field)))return false;if((t.goalIds||[]).some(id=>!data.tasks.some(g=>g.id===id&&kindOf(g)==='goal')))return false}
 if(data.reviews&&(typeof data.reviews!=='object'||Array.isArray(data.reviews)||!Object.entries(data.reviews).every(([d,r])=>validDate(d)&&r&&text(r.win||'',3000)&&text(r.next||'',3000))))return false;
 return true;
}
if(typeof module!=='undefined')module.exports={iso,parse,plus,mon,dayNumber,validDate,kindOf,isAction,ruleOf,snapshotRule,preserveHistory,due,entry,meets,complete,weeklyResult,streak,onPause,availableToday,goalProgress,hasPath,migrateData,validateBackup};
