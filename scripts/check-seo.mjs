// Run after an actual production build, not just against metadata fixtures.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pages,route,metadata,site} from '../src/content.js';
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
  // Keep the responsive poster and localized controls in the static home page only.
  const house=html.match(/<figure class="house"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  assert.equal(Boolean(house),p.kind==='home',filename+' interactive house');
  if(house){
    const labels=p.lang==='fr' ? ['Intérieur','Extérieur','Circuits'] : ['Indoor','Outdoor','Circuits'];
    const switches=[...house.matchAll(/role="switch" aria-checked="true"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(switches.map(([,text])=>text.replace(/<[^>]+>/g,'')),labels,filename+' switches');
    assert.match(house,/<img [^>]+alt="[^"]+"[^>]+fetchPriority="high"/,filename+' poster');
    const srcSet=house.match(/srcSet="([^"]+)"/)?.[1];
    assert.equal(srcSet,[544,800,1440].map(w=>`${base}images/maison-${w}.webp ${w}w`).join(', '));
    for(const size of [544,800,1440,'off']) await fs.access(`dist/images/maison-${size}.webp`);
    assert.doesNotMatch(html,/maison-off\.webp|maison-[^"]+\.bin/,filename+' defer interactive assets');
  }
  const footer=html.match(/<footer id="footer">([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer,filename+' shared footer');
  const footerLinks=[...footer.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([,href])=>href);
  for(const href of [
    `tel:${site.tel}`,
    `mailto:${site.email}`,
    'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(site.address),
    ...pages.filter(page=>page.lang===p.lang).map(page=>base+route(page.lang,page.kind).slice(1))
  ]){
    assert.ok(footerLinks.includes(escape(href)),filename+' missing footer link: '+href);
  }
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
