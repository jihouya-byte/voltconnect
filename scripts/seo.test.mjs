import test from 'node:test';
import assert from 'node:assert/strict';
import {pages,route,metadata,site,getPage} from '../src/content.js';
import {head,indexable,canonical,alternates,schema,sitemap,robots,renderDocument} from './seo.mjs';

test('12 existing routes; 8 public URLs; no additional pages',()=>{
  assert.equal(pages.length,12);assert.equal(pages.filter(indexable).length,8);
  assert.deepEqual(pages.filter(p=>p.lang==='fr').map(p=>route(p.lang,p.kind)),['/','/a-propos/','/services/','/contact/','/politique-de-confidentialite/','/mentions-legales/']);
});
test('unique brand titles and descriptions; public pages target local search',()=>{
  const titles=pages.map(p=>metadata(p).title), descriptions=pages.map(p=>metadata(p).description);
  assert.equal(new Set(titles).size,12);assert.equal(new Set(descriptions).size,12);
  for(const p of pages){assert.match(metadata(p).title,/VoltConnect/);if(indexable(p)) assert.match(metadata(p).description,/La Riche/);}
});
test('production canonical, reciprocal language annotations and explicit robots',()=>{
  for(const p of pages){const h=head(p);assert.ok(h.includes(`href="${canonical(p)}"`));assert.ok(h.includes(indexable(p)?'index,follow,max-image-preview:large':'noindex,follow'));if(indexable(p)){for(const [lang,url] of alternates(p)) assert.ok(h.includes(`hreflang="${lang}" href="${url}"`));assert.equal(alternates(p)[0][1],canonical({...p,lang:'fr'}));assert.equal(alternates(p)[1][1],canonical({...p,lang:'en'}));}}
});
test('business and site schema: stable IDs, verified public contact, no reviews or unverified services',()=>{
  for(const p of pages.filter(indexable)){const h=head(p);const obj=JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);assert.deepEqual(obj,schema(p));const [website,business]=obj['@graph'];assert.equal(website.name,'VoltConnect');assert.equal(website.alternateName,'Volt Connect');assert.equal(business['@type'],'Electrician');assert.equal(business.telephone,site.tel);assert.equal(business.email,site.email);assert.doesNotMatch(JSON.stringify(obj),/aggregateRating|reviewRating|openingHours|priceRange/);}
});
test('sitemap only canonical public pages, reciprocal hreflang and default',()=>{const xml=sitemap();assert.equal((xml.match(/<loc>/g)||[]).length,8);for(const p of pages)assert.equal(xml.includes(`<loc>${canonical(p)}</loc>`),indexable(p));assert.equal((xml.match(/hreflang="x-default"/g)||[]).length,8);assert.match(robots(),/Sitemap: https:\/\/www\.voltconnect\.fr\/sitemap\.xml/);});
test('preview noindex; no canonical or sitemap advertisement; not blocked in robots',()=>{for(const p of pages){const h=head(p,{preview:true});assert.match(h,/noindex,follow/);assert.doesNotMatch(h,/rel="canonical"|hreflang=|application\/ld\+json/);}assert.doesNotMatch(robots(true),/Sitemap:|Disallow: \/\s/);});
test('template preserves exact markup, locale and literal replacement characters',()=>{const fixture='<html lang="fr"><head><!--SEO--></head><body><div id="root"><!--APP--></div></body></html>';const body='<main><h1>Price $&</h1></main>';const out=renderDocument(fixture,{lang:'en',kind:'home'},body);assert.match(out,/<html lang="en">/);assert.ok(out.includes(body));assert.doesNotMatch(out,/<!--SEO-->|<!--APP-->/);assert.throws(()=>renderDocument('',pages[0],body));});

test('browser paths resolve all pages under the GitHub Pages base', () => {
  for (const page of pages) {
    const pathname = '/voltconnect' + route(page.lang, page.kind);
    assert.deepEqual(getPage(pathname, '/voltconnect/'), page);
    assert.deepEqual(getPage(pathname.slice(0, -1), '/voltconnect/'), page);
  }
});

test('public inner pages have a breadcrumb in the same language with canonical URLs', () => {
  const fixtures = [
    {lang:'fr', kind:'about', labels:['Accueil','À Propos']},
    {lang:'fr', kind:'services', labels:['Accueil','Services']},
    {lang:'fr', kind:'contact', labels:['Accueil','Contact']},
    {lang:'en', kind:'about', labels:['Home','About']},
    {lang:'en', kind:'services', labels:['Home','Services']},
    {lang:'en', kind:'contact', labels:['Home','Contact']}
  ];
  for (const {lang,kind,labels} of fixtures) {
    const page = {lang,kind};
    const graph = schema(page)['@graph'];
    const breadcrumb = graph.find(node => node['@type'] === 'BreadcrumbList');
    assert.deepEqual(graph[2].breadcrumb, {'@id':breadcrumb['@id']});
    assert.deepEqual(breadcrumb.itemListElement.map(item => item.position), [1,2]);
    assert.deepEqual(breadcrumb.itemListElement.map(item => item.name), labels);
    assert.deepEqual(breadcrumb.itemListElement.map(item => item.item), [
      canonical({lang,kind:'home'}), canonical(page)
    ]);
  }
  for (const page of pages.filter(page => page.kind === 'home' || !indexable(page))) {
    assert.ok(!schema(page)['@graph'].some(node => node['@type'] === 'BreadcrumbList'));
  }
});
