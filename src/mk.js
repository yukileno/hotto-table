// node mk.js [final] : three.js + モデル + app.js を1つのHTMLにまとめる
const fs=require('fs'),fin=process.argv[2]==='final',T=process.env.THREE_DIR||'../dl/three/package/';
const strip=s=>s.replace(/^[ \t]*\/\*(?!\*?\s*\n \* @license)(?:(?!\*\/)[\s\S])*\*\/[ \t]*\n/gm,'').replace(/^[ \t]*\/\/.*\n/gm,'').replace(/^[ \t]+/gm,'').replace(/\n{2,}/g,'\n');
const spec=(s,imp)=>s.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.split(/\s+as\s+/);return m[1]?(imp?`${m[0]}:${m[1]}`:`${m[1]}:${m[0]}`):x}).join(',');
const c=strip(fs.readFileSync(T+'build/three.core.js','utf8')).replace(/^export \{([\s\S]*?)\};?\s*$/m,(_,a)=>`return {${spec(a)}};`),
m=strip(fs.readFileSync(T+'build/three.module.js','utf8')).replace(/^import \{([^}]*)\} from '\.\/three\.core\.js';/m,(_,a)=>`const {${spec(a,1)}}=__c;`).replace(/^export \{[^}]*\} from '\.\/three\.core\.js';/m,'').replace(/^export \{([\s\S]*?)\};?\s*$/m,(_,a)=>`return {${spec(a)}};`),
l=strip(fs.readFileSync(T+'examples/jsm/loaders/GLTFLoader.js','utf8')).replace(/^import \{([\s\S]*?)\} from 'three';/m,(_,a)=>`const {${spec(a,1)}}=THREE;`).replace(/^import .*toTrianglesDrawMode.*$/m,'const toTrianglesDrawMode=g=>g;').replace(/^import .*clone.*$/m,'const clone=o=>o.clone();').replace(/^export \{ GLTFLoader \};?/m,'return GLTFLoader;');
if(/^(import|export) /m.test(c+m+l))throw 'module left';
const three=`const THREE=(()=>{const __c=(()=>{${c}})();const __m=(()=>{${m}})();return Object.assign({},__c,__m)})();THREE.GLTFLoader=(()=>{${l}})();`;
const cfg=JSON.parse(fs.readFileSync('models.json','utf8')),D=process.env.GLB_DIR||'cat/models/',glb={},src=[];
for(const k in cfg.use){const id=cfg.use[k];glb[k]=fs.readFileSync(`${D}${id}.glb`).toString('base64');src.push([id,JSON.parse(fs.readFileSync(`${D}${id}.simready.json`,'utf8')).license.source])}
let a=fs.readFileSync('app.js','utf8');if(fin)a=a.replace(/\/\*TEST\*\/[\s\S]*?\/\*END\*\//g,'');
const esc=s=>s.replace(/<\/script/gi,'<\\/script');
const h=fs.readFileSync('page.html','utf8').replace('/*THREE*/',()=>esc(three)).replace('/*PACK*/',()=>JSON.stringify({glb,src,fix:cfg.fix,forkRot:cfg.forkRot,mugRot:cfg.mugRot})).replace('/*APP*/',()=>esc(a));
const o=process.env.OUT||'out/';fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'index.html',h);
console.log('models',JSON.stringify(glb).length>>10,'KB total',h.length>>10,'KB gz',require('zlib').gzipSync(h).length>>10,'KB',fin?'final':'test');
