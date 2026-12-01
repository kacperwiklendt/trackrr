import fs from 'node:fs';
const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
const out='pages';fs.mkdirSync(out,{recursive:true});
const files=['index.html','app.js','features.js','design.js','mobile.js','mobile.css','vault.js','graph.js','model.js','i18n.js','style.css','trackrr-icon.png','trackrr-icon.svg','public-sans.ttf','Public-Sans-OFL.txt','manifest.webmanifest','sw.js'];
files.push(...fs.readdirSync('public').filter(f=>/^icon-(iris|classic|forest|midnight|ember)\.(svg|png)$|^manifest-(iris|classic|forest|midnight|ember)\.webmanifest$/.test(f)));
for(const file of files)fs.copyFileSync('public/'+file,out+'/'+file);
let html=fs.readFileSync(out+'/index.html','utf8').replace('<html lang="pl">','<html lang="en" data-storage="local">');html=html.replace(/(src|href)="([^"?]+\.(?:js|css))"/g,(_,attr,file)=>`${attr}="${file}?v=${version}"`);fs.writeFileSync(out+'/index.html',html);
let features=fs.readFileSync(out+'/features.js','utf8').replace("import('./graph.js')",`import('./graph.js?v=${version}')`);fs.writeFileSync(out+'/features.js',features);
let i18n=fs.readFileSync(out+'/i18n.js','utf8').replace("||'pl'","||'en'");fs.writeFileSync(out+'/i18n.js',i18n);
// Scope URLs to the repository subdirectory, not the github.io origin root.
let sw=fs.readFileSync(out+'/sw.js','utf8').replace("const CORE=", "const PATHS=");sw=sw.replace("self.addEventListener('install'", "const CORE=PATHS.map(p=>new URL(p==='/'?'./':'.'+p,self.registration.scope).pathname);\nself.addEventListener('install'");fs.writeFileSync(out+'/sw.js',sw);fs.writeFileSync(out+'/.nojekyll','');console.log('Built GitHub Pages edition in pages/');
