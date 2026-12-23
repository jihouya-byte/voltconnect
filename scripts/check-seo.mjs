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
  const board=html.match(/<figure class="switchboard"[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  assert.equal(Boolean(board),p.kind==='services',filename+' distribution board');
  if(board){
    const zones=p.lang==='fr' ? ['Général','Séjour','Étage','Jardin'] : ['Main','Lounge','Upstairs','Garden'];
    const breakers=[...board.matchAll(/role="switch" aria-checked="true"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(breakers.map(([,text])=>text.replace(/<[^>]+>/g,'')),zones,filename+' breakers');
    assert.equal((board.match(/data-live="true"/g)||[]).length,3,filename+' powered circuits');
    assert.ok(board.includes(base+'images/maison-544.webp'));
    assert.doesNotMatch(board,/maison-off\.webp/);
  }
  const products=[...html.matchAll(/<article class="product-card" id="([^"]+)">([\s\S]*?)<\/article>/g)];
  const count=p.kind==='services' ? 6 : ['home','about'].includes(p.kind) ? 3 : 0;
  assert.equal(products.length,count,filename+' service cards');
  assert.equal(new Set(products.map(([,id])=>id)).size,count,filename+' unique anchors');
  assert.doesNotMatch(html,/-vues\.webp/,filename+' defer rotation frames');
  for(const [,id,card] of products){
    const href=base+(board ? route(p.lang,'contact').slice(1) : route(p.lang,'services').slice(1)+'#'+id);
    assert.ok(card.includes(`href="${href}"`),filename+' link for '+id);
    assert.ok(card.includes(`src="${base}images/objets/${id}.webp"`),filename+' poster for '+id);
    assert.match(card,/<img [^>]+loading="lazy"[^>]+alt="[^"]+"/);
    assert.ok(card.includes(p.lang==='fr' ? 'Faire pivoter en 3D' : 'Rotate in 3D'));
    await fs.access(`dist/images/objets/${id}-vues.webp`);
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
