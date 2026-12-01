import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'native/www');
fs.mkdirSync(out,{recursive:true});
for(const f of fs.readdirSync(path.join(root,'public')))if(/\.(html|css|js|png|svg|ttf|webmanifest)$/.test(f))fs.copyFileSync(path.join(root,'public',f),path.join(out,f));
let html=fs.readFileSync(path.join(out,'index.html'),'utf8').replace('<html lang="pl">','<html lang="pl" data-storage="local" data-native="true">');fs.writeFileSync(path.join(out,'index.html'),html);
// iOS owns the bundled app shell. A service worker must never serve an older native bundle.
let app=fs.readFileSync(path.join(out,'app.js'),'utf8').replace("if('serviceWorker'in navigator)","if(!window.Capacitor?.isNativePlatform?.()&&'serviceWorker'in navigator)");fs.writeFileSync(path.join(out,'app.js'),app);
console.log('Native web assets prepared; bundled offline, no remote server URL.');
