/* Trackrr interface primitives. No framework; no data persistence in this layer. */
const ui=(pl,en)=>lang==='pl'?pl:en;
const iconPaths={
 calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',
 focus:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
 goals:'<path d="M5 21V4m0 0c5-5 9 5 15 0v11c-6 5-10-5-15 0"/>',
 progress:'<path d="M4 4v16h16M8 14l4-5 4 3 4-7"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
 arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 habit:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 8a7 7 0 0 1 11-2l4 4M4 14l4 4a7 7 0 0 0 11-2"/>',
 task:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="m8 12 3 3 5-6"/>',
 graph:'<path d="m6 7 12 3M6 7l4 12m0 0 8-9"/><circle cx="6" cy="7" r="3"/><circle cx="18" cy="10" r="3"/><circle cx="10" cy="19" r="3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 undo:'<path d="M4 5v6h6M4 11a8 8 0 1 1 1 7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 leaf:'<path d="M20 4C8 2 2 9 7 16s15 1 13-12ZM5 20l10-10"/>',
 project:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 5V3h8v2M3 11h18"/>'
};
function icon(name){return `<svg class="uiIcon" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]||iconPaths.task}</svg>`}
function progressRing(pct,size=76){return `<svg class="progressDial" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><circle class="dialTrack" cx="50" cy="50" r="42"/><circle class="dialValue" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${Math.max(0,Math.min(100,pct))} 100"/></svg>`}
let lastPage='',paletteItems=[],paletteIndex=0;
function renderChrome(){
 const names=['calendar','focus','list','stats'],icons=['calendar','focus','goals','progress'];
 document.querySelector('nav').innerHTML=[1,0,2,3].map(i=>`<button data-tab="${i}" class="${tab===i?'active':''}" ${tab===i?'aria-current="page"':''}>${icon(icons[i])}<span>${tr(names[i])}</span>${i===1?`<small>${activeItems().filter(t=>availableToday(t,dayKey())&&!complete(t,dayKey())).length}</small>`:''}</button>`).join('');
 $('add').innerHTML=icon('plus')+tr('new');$('menu').innerHTML=icon('settings')+`<span>${tr('settings')}</span>`;
 document.querySelector('.skipLink').textContent=ui('Przejdź do treści','Skip to content');$('workspaceLabel').textContent=ui('Twoja przestrzeń','Your workspace');$('breadcrumb').textContent=tr(names[tab]);
 $('commandOpen').setAttribute('aria-label',ui('Szukaj w Trackrr','Search Trackrr'));$('commandOpen').innerHTML=icon('search')+`<span>${ui('Szukaj lub przejdź do…','Search or jump to…')}</span><kbd>Ctrl / ⌘ K</kbd>`;
 $('themeToggle').innerHTML=icon(document.documentElement.dataset.active==='dark'?'sun':'moon');$('themeToggle').setAttribute('aria-label',ui('Zmień jasny / ciemny motyw','Toggle light / dark theme'));
 $('localLabel').textContent=ui('Twoje tempo. Twój postęp.','Your pace. Your progress.');
 $('subtitle').textContent=[ui('Zrób miejsce na to, co ważne.','Make room for what matters.'),ui('Małe kroki. Duże możliwości.','Small steps. Big possibilities.'),ui('Połącz codzienne kroki z większym celem.','Connect daily steps to a bigger goal.'),ui('Zobacz, jak daleko już jesteś.','See how far you have come.')][tab];
 const w=weeklyResult(tasks(),week,data.rests);
 $('heroStat').innerHTML=`<div class="heroDial">${progressRing(w.pct)}<strong>${w.pct}<small>%</small></strong></div><div><span class="eyebrow">${ui('Postęp tygodnia','Weekly progress')}</span><b>${w.done}<small> / ${w.total}</small></b><span>${ui('wykonanych działań','actions completed')} </span></div>`;
 $('heroStat').setAttribute('aria-label',`${ui('Postęp tygodnia','Weekly progress')}: ${w.pct}%. ${tr('stats')}`);
 $('desktopSwitch').innerHTML=undoState?`<button data-action="undoLast">${icon('undo')}${tr('undoLast')}</button>`:'';
 document.querySelector('nav').setAttribute('aria-label',ui('Nawigacja główna','Main navigation'));
 const page=tab+':'+(tab===3?progressView:'');
 if(lastPage!==page){document.querySelector('main').scrollTop=0;if(lastPage&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('content').animate?.([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});lastPage=page}
}
function commandMatches(q){
 const term=q.trim().toLocaleLowerCase();
 const commands=[
 {name:tr('focus'),type:ui('Widok','View'),icon:'focus',run:()=>switchTab(1)},
 {name:tr('calendar'),type:ui('Widok','View'),icon:'calendar',run:()=>switchTab(0)},
 {name:tr('list'),type:ui('Widok','View'),icon:'goals',run:()=>switchTab(2)},
 {name:tr('stats'),type:ui('Widok','View'),icon:'progress',run:()=>{progressView='overview';switchTab(3)}},
 {name:tr('graph'),type:ui('Widok','View'),icon:'graph',run:()=>{progressView='graph';switchTab(3)}},
 {name:tr('new'),type:ui('Akcja','Action'),icon:'plus',run:()=>editor()},
 {name:tr('settings'),type:ui('Akcja','Action'),icon:'settings',run:()=>sidebar()},
 {name:tr('templates'),type:ui('Akcja','Action'),icon:'project',run:()=>templatesDialog()}
 ];
 return [...commands,...activeItems().map(t=>({name:t.name,type:tr(kindOf(t)),icon:kindOf(t)==='goal'?'goals':kindOf(t),run:()=>editor(t)}))].filter(c=>(c.name+' '+c.type).toLocaleLowerCase().includes(term)).slice(0,24);
}
function paintCommands(){
 paletteItems=commandMatches($('commandInput').value);paletteIndex=0;
 $('commandResults').innerHTML=paletteItems.map((c,i)=>`<button type="button" class="commandResult" data-command="${i}" role="option" id="commandOption${i}" aria-selected="${i===0}">${icon(c.icon)}<span>${esc(c.name)}<small>${esc(c.type)}</small></span></button>`).join('')||`<p class="empty">${ui('Brak wyników. Spróbuj innej nazwy.','No results. Try another name.')}</p>`;
 $('commandCount').textContent=`${paletteItems.length} ${ui('wyników','results')}`;setCommandIndex(0);
}
function setCommandIndex(i){paletteIndex=Math.max(0,Math.min(paletteItems.length-1,i));document.querySelectorAll('[data-command]').forEach((b,j)=>b.setAttribute('aria-selected',String(j===paletteIndex)));if(paletteItems.length){$('commandInput').setAttribute('aria-activedescendant','commandOption'+paletteIndex);$('commandOption'+paletteIndex)?.scrollIntoView?.({block:'nearest'})}else $('commandInput').removeAttribute('aria-activedescendant')}
function runCommand(i){const c=paletteItems[i];if(c){$('commandDialog').close();c.run()}}
function openCommands(){
 if(document.querySelector('dialog[open]'))return;
 $('commandTitle').textContent=ui('Szukaj w Trackrr','Search Trackrr');$('commandInput').placeholder=ui('Szukaj zadań, celów i widoków…','Search tasks, goals and views…');$('commandInput').setAttribute('aria-label',ui('Szukaj poleceń i zadań','Search commands and tasks'));$('commandHelp').textContent=ui('↑ ↓ wybierz · Enter otwórz · Esc zamknij','↑ ↓ navigate · Enter open · Esc close');$('commandClose').setAttribute('aria-label',tr('cancel'));$('commandInput').value='';presentDialog($('commandDialog'));paintCommands();$('commandInput').focus();
}
function designEvents(){
 $('commandOpen').addEventListener('click',openCommands);
 $('commandClose').addEventListener('click',()=>$('commandDialog').close());
 $('commandInput').addEventListener('input',paintCommands);
 $('commandResults').addEventListener('click',e=>{const b=e.target.closest('[data-command]');if(b)runCommand(Number(b.dataset.command))});
 $('commandInput').addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')runCommand(paletteIndex);else setCommandIndex(paletteIndex+(e.key==='ArrowDown'?1:-1))}});
 $('themeToggle').addEventListener('click',()=>{theme=document.documentElement.dataset.active==='dark'?'light':'dark';localStorage.setItem('goal-trackr.theme',theme);updateTheme();renderChrome()});
 document.addEventListener('keydown',e=>{if(e.isComposing)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if($('commandDialog').open)$('commandDialog').close();else openCommands();return}if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable=true]')||document.querySelector('dialog[open]'))return;if(e.key.toLowerCase()==='n'){e.preventDefault();editor()}else if(e.key==='/'){e.preventDefault();openCommands()}});
 // Animate only the completed action, after the synchronous data save has succeeded.
 document.addEventListener('click',e=>{const b=e.target.closest('[data-action=check]');if(!b)return;const id=b.closest('[data-id]')?.dataset.id;const row=[...document.querySelectorAll('.row.done')].find(x=>x.dataset.id===id);if(row&&!writeFailed&&!matchMedia('(prefers-reduced-motion: reduce)').matches)row.querySelector('.check')?.animate?.([{transform:'scale(.85)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'})});
}
