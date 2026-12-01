// Run after an actual production build, not just against metadata fixtures.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pages,route,metadata} from '../src/content.js';
import {head,indexable,canonical,sitemap,robots,escape} from './seo.mjs';
const preview=process.env.SEO_MODE==='preview';
for(const p of pages){
  const filename=path.join('dist',route(p.lang,p.kind),'index.html');
  const html=await fs.readFile(filename,'utf8');
  assert.ok(html.includes(`<html lang="${p.lang}"`),filename+' lang');
  assert.equal((html.match(/<h1(?:\s|>)/gi)||[]).length,1,filename+' H1');
  assert.ok(html.includes('<main'),filename+' prerender');
  assert.ok(html.includes(head(p,{preview})),filename+' metadata');
  assert.ok(html.includes(`<title>${escape(metadata(p).title)}</title>`),filename+' title');
  assert.doesNotMatch(html,/<!--SEO-->|<!--APP-->/,filename+' unresolved placeholders');
  // All internal HTML links must resolve to an existing static page.
  for(const m of html.matchAll(/<a\b[^>]*\bhref="(\/(?!\/)[^"#?]*)"/g)){
    const href=m[1]; await fs.access(path.join('dist',href,'index.html'));
  }
  if(!preview) assert.ok(html.includes(`href="${canonical(p)}"`));
}
assert.equal(await fs.readFile('dist/robots.txt','utf8'),robots(preview));
if(!preview) assert.equal(await fs.readFile('dist/sitemap.xml','utf8'),sitemap());
else await assert.rejects(fs.access('dist/sitemap.xml'));
await fs.access('dist/favicon.png');
assert.match(await fs.readFile('dist/404.html','utf8'),/noindex,follow/);
console.log(`SEO check passed: ${pages.length} prerendered pages, ${preview?0:pages.filter(indexable).length} sitemap entries.`);
