// Original vector marks, rasterized with resvg for PWA and native icon catalogs.
import fs from 'node:fs';import {createRequire} from 'node:module';const {Resvg}=createRequire(import.meta.url)('../native/node_modules/@resvg/resvg-js');
const designs={
 iris:{colors:['#8367e9','#34285b'],mark:'<path d="M300 525 445 665 735 355" fill="none" stroke="#fff" stroke-width="76" stroke-linecap="round" stroke-linejoin="round"/><path d="M306 330h205" stroke="#cfc3ff" stroke-width="36" stroke-linecap="round"/>',light:'#f7f8fa',dark:'#121315'},
 classic:{colors:['#527e83','#203c49'],mark:'<rect x="250" y="250" width="524" height="524" rx="160" fill="#d5e6ca" opacity=".1"/><path d="m330 520 132 130 230-295" fill="none" stroke="#d7e8ce" stroke-width="82" stroke-linecap="round" stroke-linejoin="round"/>',light:'#f4f2f6',dark:'#151517'},
 forest:{colors:['#7a9d65','#1d4b37'],mark:'<path d="M500 725V495" stroke="#e9f4d0" stroke-width="48" stroke-linecap="round"/><path d="M500 550C305 550 270 390 315 295c160 0 220 140 185 255Z" fill="#c6df9f"/><path d="M500 495c0-170 130-250 258-220 15 158-100 270-258 220Z" fill="#edf4d8"/>',light:'#f1f7f3',dark:'#101c18'},
 midnight:{colors:['#1e5187','#101d39'],mark:'<ellipse cx="512" cy="512" rx="295" ry="155" transform="rotate(-35 512 512)" fill="none" stroke="#6db9df" stroke-width="24"/><path d="m512 278 190 234-190 234-190-234Z" fill="#98dbff"/><path d="m425 510 64 66 117-140" fill="none" stroke="#14345a" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/><circle cx="762" cy="335" r="32" fill="#e2f5ff"/>',light:'#f0f5fd',dark:'#0b1425'},
 ember:{colors:['#bb6944','#572b27'],mark:'<circle cx="512" cy="512" r="224" fill="#f3bb84"/><path d="m405 515 80 80 145-180" fill="none" stroke="#703824" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M512 175v55m0 564v55M175 512h55m564 0h55M274 274l39 39m398 398 39 39M274 750l39-39m398-398 39-39" stroke="#f3bb84" stroke-width="25" stroke-linecap="round"/>',light:'#fcf5f2',dark:'#211614'}
};
for(const [id,d]of Object.entries(designs)){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${d.colors[0]}"/><stop offset="1" stop-color="${d.colors[1]}"/></linearGradient></defs><rect width="1024" height="1024" rx="224" fill="url(#g)"/>${d.mark}</svg>`;
 fs.writeFileSync(`public/icon-${id}.svg`,svg);
 fs.writeFileSync(`public/icon-${id}.png`,new Resvg(svg,{background:d.colors[1],fitTo:{mode:'width',value:512}}).render().asPng());
 const iconName=id==='iris'?'AppIcon':id[0].toUpperCase()+id.slice(1),directory=`native/ios/App/App/Assets.xcassets/${iconName}.appiconset`;
 fs.mkdirSync(directory,{recursive:true});
 fs.writeFileSync(`${directory}/icon.png`,new Resvg(svg.replace('rx="224"','rx="0"'),{background:d.colors[1]}).render().asPng());
 fs.writeFileSync(`${directory}/Contents.json`,JSON.stringify({images:[{filename:'icon.png',idiom:'universal',platform:'ios',size:'1024x1024'}],info:{author:'xcode',version:1}},null,2));
 const manifest={id:'./',name:'Trackrr',short_name:'Trackrr',lang:'pl',start_url:'./',scope:'./',display:'standalone',background_color:d.dark,theme_color:d.dark,icons:[{src:`icon-${id}.png`,sizes:'512x512',type:'image/png',purpose:'any maskable'}]};
 fs.writeFileSync(`public/manifest-${id}.webmanifest`,JSON.stringify(manifest));
}
fs.copyFileSync('public/manifest-iris.webmanifest','public/manifest.webmanifest');
