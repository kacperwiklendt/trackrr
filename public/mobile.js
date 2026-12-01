/* Mobile interaction, appearance and duration controls. Planning data stays in minutes. */
const appearances={
 iris:{name:['Iris','Iris'],description:['Spokojny fiolet i grafit','Quiet iris & graphite'],light:'#f7f8fa',dark:'#121315'},
 classic:{name:['Klasyczny','Classic'],description:['Poprzedni klimat Trackrr','The previous Trackrr atmosphere'],light:'#f4f2f6',dark:'#151517'},
 forest:{name:['Leśny','Forest'],description:['Zieleń, miękkie kształty','Green tones, soft shapes'],light:'#f1f7f3',dark:'#101c18'},
 midnight:{name:['Kosmos','Midnight'],description:['Granat, błękit i geometria','Navy, blue & geometry'],light:'#f0f5fd',dark:'#0b1425'},
 ember:{name:['Żar','Ember'],description:['Miedź i ciepła typografia','Copper & warm typography'],light:'#fcf5f2',dark:'#211614'}
};
let appearance=localStorage.getItem('trackrr.appearance')||'iris';if(!appearances[appearance])appearance='iris';
let durationUnit=localStorage.getItem('trackrr.duration-unit')==='h'?'h':'min';
function formatDuration(value){const n=Math.max(0,Math.round(Number(value)||0)),h=Math.floor(n/60),m=n%60;return h?`${h} ${ui('godz.','h')}${m?' '+m+' min':''}`:`${m} min`}
function durationMinutes(value,unit){const n=Number(value);return Number.isFinite(n)&&n>=0?Math.round(n*(unit==='h'?60:1)):NaN}
function durationControl(id,value,label){const unit=durationUnit,amount=unit==='h'?Number((value/60).toFixed(4)):value;return `<div class="durationControl"><label for="${id}">${label}</label><div><input id="${id}" type="number" min="0" max="${unit==='h'?24:1440}" step="any" inputmode="decimal" value="${amount}" data-duration-value="${value}"><select id="${id}Unit" data-duration-for="${id}" data-previous-unit="${unit}" aria-label="${ui('Jednostka czasu','Time unit')}: ${label}"><option value="min" ${unit==='min'?'selected':''}>${ui('minuty','minutes')}</option><option value="h" ${unit==='h'?'selected':''}>${ui('godziny','hours')}</option></select></div></div>`}
function readDuration(id){return durationMinutes($(id).value,$(id+'Unit').value)}
function appearancePicker(){return `<div class="appearancePicker" aria-label="${ui('Styl aplikacji','App appearance')}">${Object.entries(appearances).map(([id,a])=>`<button data-appearance="${id}" aria-pressed="${appearance===id}"><img src="icon-${id}.svg" alt=""><span><strong>${a.name[lang==='pl'?0:1]}</strong><small>${a.description[lang==='pl'?0:1]}</small></span>${appearance===id?icon('check'):''}</button>`).join('')}</div>`}
function applyAppearance(){
 document.documentElement.dataset.appearance=appearance;window.Capacitor?.Plugins?.TrackrrNative?.setAppearance({dark:document.documentElement.dataset.active!=='light'}).catch(()=>{});
 const path=`icon-${appearance}.svg`;
 document.querySelectorAll('.brandmark').forEach(e=>e.src=path);
 const favicon=document.querySelector('link[rel=icon]'),touchicon=document.querySelector('link[rel=apple-touch-icon]');if(favicon)favicon.href=path;if(touchicon)touchicon.href=`icon-${appearance}.png`;
 const manifest=document.querySelector('link[rel=manifest]');if(manifest)manifest.href=`manifest-${appearance}.webmanifest`;
 document.querySelector('meta[name="theme-color"]').content=appearances[appearance][document.documentElement.dataset.active==='light'?'light':'dark'];
}
let modalScroll=0,drawerGesture=null,drawerClosing=false;
function presentDialog(dialog){
 if(!document.querySelector('dialog[open]'))modalScroll=document.querySelector('main').scrollTop;
 document.body.classList.add('modalOpen');if(!dialog.open)dialog.showModal();
}
function releaseModal(){if(!document.querySelector('dialog[open]')){document.body.classList.remove('modalOpen');document.querySelector('main').scrollTop=modalScroll;$('menu').setAttribute('aria-expanded','false');if(document.body.dataset.input==='pointer')$('menu').blur?.()}}
function closeDrawer(animated=false){const d=$('sidebar');if(!d.open||drawerClosing)return;d.classList.remove('dragging');d.style.removeProperty('transform');if(animated&&!matchMedia('(prefers-reduced-motion: reduce)').matches){drawerClosing=true;d.classList.add('drawerClosing');setTimeout(()=>{d.close();d.classList.remove('drawerClosing');drawerClosing=false},180)}else d.close()}
function drawerIntent(dx,dy,opening){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx))return 'vertical';if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5&&(opening?dx<0:dx>0))return 'horizontal';return 'pending'}
function preventScrollEscape(e){
 const d=document.querySelector('dialog[open]');if(!d)return;
 if(!d.contains(e.target)){if(e.cancelable)e.preventDefault();return}
 const dy=e.type==='wheel'?e.deltaY:0;if(!dy)return;
 let node=e.target instanceof Element?e.target:null;
 while(node&&d.contains(node)){if(node.scrollHeight>node.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(node).overflowY)&&((dy<0&&node.scrollTop>0)||(dy>0&&node.scrollTop+node.clientHeight<node.scrollHeight-1)))return;node=node.parentElement}
 if(e.cancelable)e.preventDefault();
}
function mobileEvents(){
 applyAppearance();$('menu').setAttribute('aria-controls','sidebar');$('menu').setAttribute('aria-expanded','false');
 for(const id of ['sidebar','taskDialog','logDialog','commandDialog'])$(id).addEventListener('close',releaseModal);
 document.addEventListener('pointerdown',()=>{document.body.dataset.input='pointer'},{passive:true});document.addEventListener('keydown',()=>{document.body.dataset.input='keyboard'});
 document.addEventListener('wheel',preventScrollEscape,{passive:false});
 document.addEventListener('click',async e=>{const b=e.target.closest('button[data-appearance]');if(!b)return;appearance=b.dataset.appearance;localStorage.setItem('trackrr.appearance',appearance);applyAppearance();const scroll=$('sidebar').scrollTop;sidebar();$('sidebar').scrollTop=scroll;const native=window.Capacitor?.Plugins?.TrackrrNative;if(native)try{await native.setIcon({name:appearance})}catch{notice(ui('Motyw zapisany. System nie zmienił ikony.','Theme saved. The system could not change the icon.'))}});
 document.addEventListener('change',e=>{const s=e.target;if(!s.dataset.durationFor)return;const field=$(s.dataset.durationFor),minutes=durationMinutes(field.value,s.dataset.previousUnit||'min');s.dataset.previousUnit=s.value;durationUnit=s.value;localStorage.setItem('trackrr.duration-unit',durationUnit);field.value=s.value==='h'?Number((minutes/60).toFixed(4)):minutes;field.max=s.value==='h'?24:1440;});
 // Pinch and long press are reserved for the app's controls, not page zoom.
 for(const name of ['gesturestart','gesturechange'])document.addEventListener(name,e=>{if(matchMedia('(pointer: coarse)').matches&&e.cancelable)e.preventDefault()},{passive:false});
 document.addEventListener('touchstart',e=>{
  if(e.touches.length>1){drawerGesture=null;if(e.cancelable)e.preventDefault();return}
  if(!matchMedia('(max-width: 720px)').matches||drawerClosing)return;
  const t=e.touches[0],d=$('sidebar'),opening=!d.open;
  if(opening&&(document.querySelector('dialog[open]')||t.clientX<document.documentElement.clientWidth-24))return;
  if(!opening&&(!d.contains(e.target)||e.target.closest('input,textarea,select,.appearancePicker')))return;
  drawerGesture={x:t.clientX,y:t.clientY,opening,active:false,distance:0};
 },{passive:false});
 document.addEventListener('touchmove',e=>{
  if(e.touches.length>1){if(e.cancelable)e.preventDefault();return}
  const g=drawerGesture;if(!g){preventScrollEscape(e);return}const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(!g.active){const intent=drawerIntent(dx,dy,g.opening);if(intent==='vertical'){drawerGesture=null;return}if(intent!=='horizontal')return;g.active=true;if(g.opening)sidebar();$('sidebar').classList.add('dragging')}
  if(e.cancelable)e.preventDefault();const d=$('sidebar'),width=d.getBoundingClientRect().width;g.distance=Math.max(0,g.opening?-dx:dx);d.style.transform=`translateX(${g.opening?Math.max(0,width-g.distance):Math.min(width,g.distance)}px)`;
 },{passive:false});
 const finish=cancelled=>{const g=drawerGesture;drawerGesture=null;if(!g?.active)return;const d=$('sidebar');d.classList.remove('dragging');d.style.removeProperty('transform');const accepted=!cancelled&&g.distance>=70;if(g.opening?!accepted:accepted)closeDrawer(true)};
 document.addEventListener('touchend',()=>finish(false));document.addEventListener('touchcancel',()=>finish(true));
 // Native shells handle the web view's outer scroll; only main/dialog scroll inside it.
 if(window.Capacitor?.isNativePlatform?.())document.documentElement.dataset.native='true';
}
