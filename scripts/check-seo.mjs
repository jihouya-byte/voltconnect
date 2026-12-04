// Run after an actual production build, not just against metadata fixtures.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pages,route,metadata} from '../src/content.js';
import {head,indexable,canonical,sitemap,robots,escape} from './seo.mjs';
import {base,preview} from './build-config.mjs';
for(const p of pages){
  const filename=path.join('dist',route(p.lang,p.kind),'index.html');
  const html=await fs.readFile(filename,'utf8');
  assert.ok(html.includes(`<html lang="${p.lang}"`),filename+' lang');
  assert.equal((html.match(/<h1(?:\s|>)/gi)||[]).length,1,filename+' H1');
  assert.ok(html.includes('<main'),filename+' prerender');
  assert.ok(html.includes(head(p,{preview,base})),filename+' metadata');
  assert.ok(html.includes(`<title>${escape(metadata(p).title)}</title>`),filename+' title');
  assert.doesNotMatch(html,/<!--SEO-->|<!--APP-->/,filename+' unresolved placeholders');
  // All internal HTML links must resolve to an existing static page.
  for(const m of html.matchAll(/<a\b[^>]*\bhref="(\/(?!\/)[^"#?]*)"/g)){
    const href=m[1];
    assert.ok(href.startsWith(base), filename+' link outside base: '+href);
    await fs.access(path.join('dist',href.slice(base.length),'index.html'));
  }
  for(const [,url] of html.matchAll(/(?:src|href)="(\/(?!\/)[^"#?]*)"/g)) {
    assert.ok(url.startsWith(base), filename+' URL outside base: '+url);
    await fs.access(path.join('dist',url.slice(base.length)));
  }
  if(preview) {
    assert.doesNotMatch(html, /rel="canonical"|hreflang=|application\/ld\+json/);
  }
  if(!preview) assert.ok(html.includes(`href="${canonical(p)}"`));
}
assert.equal(await fs.readFile('dist/robots.txt','utf8'),robots(preview));
if(!preview) assert.equal(await fs.readFile('dist/sitemap.xml','utf8'),sitemap());
else await assert.rejects(fs.access('dist/sitemap.xml'));
await fs.access('dist/favicon.png');
assert.match(await fs.readFile('dist/404.html','utf8'),/noindex,follow/);
console.log(`SEO check passed: ${pages.length} prerendered pages, ${preview?0:pages.filter(indexable).length} sitemap entries.`);
