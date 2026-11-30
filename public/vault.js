/* Local recovery snapshots, separate from the primary atomic localStorage record. */
const TrackrrVault=(()=>{
 let database,queue=Promise.resolve();
 function open(){return database??=new Promise((resolve,reject)=>{if(!globalThis.indexedDB){reject(Error('IndexedDB unavailable'));return}const r=indexedDB.open('trackrr-recovery',1);r.onupgradeneeded=()=>r.result.createObjectStore('snapshots',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Database blocked'))})}
 async function transaction(mode,action){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots');let result;action(store,v=>result=v);tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Aborted'))})}
 function remember(state,date){const snapshot=structuredClone(state);queue=queue.catch(()=>{}).then(()=>transaction('readwrite',(s)=>{const r=s.get(date);r.onsuccess=()=>{if(!r.result)s.put({id:date,state:snapshot});const keys=s.getAllKeys();keys.onsuccess=()=>{for(const key of keys.result.sort().slice(0,-7))s.delete(key)}}}));return queue}
 return {remember,list:()=>transaction('readonly',(s,set)=>{const r=s.getAllKeys();r.onsuccess=()=>set(r.result.sort().reverse().map(id=>({id})))}),read:id=>transaction('readonly',(s,set)=>{const r=s.get(id);r.onsuccess=()=>set(r.result?.state)})};
})();
