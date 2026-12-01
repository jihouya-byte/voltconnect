import fs from 'node:fs/promises';
import path from 'node:path';
import {render,pages,route} from '../.ssr/entry-server.js';
import {renderDocument,sitemap,robots} from './seo.mjs';
const mode=process.env.SEO_MODE||'production';
if(!['production','preview'].includes(mode)) throw Error('SEO_MODE must be production or preview');
const preview=mode==='preview';
const template=await fs.readFile('dist/index.html','utf8');
for(const page of pages){
  const target=path.join('dist',route(page.lang,page.kind),'index.html');
  const html=renderDocument(template,page,render(page),{preview});
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,html);
}
if(preview) await fs.rm('dist/sitemap.xml',{force:true});
else await fs.writeFile('dist/sitemap.xml',sitemap());
await fs.writeFile('dist/robots.txt',robots(preview));
await fs.writeFile('dist/404.html',`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><title>404 | VoltConnect</title></head><body><main><h1>Page introuvable / Page not found</h1><a href="/">Accueil / Home</a></main></body></html>`);
console.log(`Generated ${pages.length} static pages — SEO ${mode}`);
