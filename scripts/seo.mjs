import {site,route,pages,metadata,copy} from '../src/content.js';

export const indexable = page => !['privacy','legal'].includes(page.kind);
export const canonical = page => site.url + route(page.lang,page.kind);
export const alternates = ({kind}) => [
  ['fr',site.url+route('fr',kind)],
  ['en',site.url+route('en',kind)],
  ['x-default',site.url+route('fr',kind)]
];
export const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll("'",'&#39;');
const tag=(name,value)=>`<meta name="${name}" content="${escape(value)}">`;
const og=(name,value)=>`<meta property="og:${name}" content="${escape(value)}">`;
const id=fragment=>`${site.url}/#${fragment}`;

export function schema(page) {
  const {lang,kind}=page;
  const {title,description}=metadata(page);
  const home=site.url+'/';
  const website={ '@type':'WebSite','@id':id('website'),url:home,name:'VoltConnect',alternateName:'Volt Connect',inLanguage:['fr','en'],publisher:{'@id':id('business')} };
  const business={ '@type':'Electrician','@id':id('business'),name:'VoltConnect',alternateName:'Volt Connect',url:home,logo:{'@type':'ImageObject',url:site.url+'/images/logo.png',width:351,height:183},telephone:site.tel,email:site.email,address:{'@type':'PostalAddress',streetAddress:'3 rue Condorcet',postalCode:'37520',addressLocality:'La Riche',addressRegion:'Centre-Val de Loire',addressCountry:'FR'},areaServed:[{'@type':'City',name:'La Riche'},{'@type':'City',name:'Tours'}] };
  const pageNode={'@type':kind==='about'?'AboutPage':kind==='contact'?'ContactPage':'WebPage','@id':canonical(page)+'#webpage',url:canonical(page),name:title,description,inLanguage:lang,isPartOf:{'@id':id('website')},about:{'@id':id('business')}};
  const graph=[website,business,pageNode];
  if(kind!=='home' && indexable(page)) {
    const breadcrumbId=canonical(page)+'#breadcrumb';
    const nav=copy[lang].nav;
    const label={about:nav[1],services:nav[2],contact:nav[3]}[kind];
    pageNode.breadcrumb={'@id':breadcrumbId};
    graph.push({
      '@type':'BreadcrumbList',
      '@id':breadcrumbId,
      itemListElement:[
        {'@type':'ListItem',position:1,name:nav[0],item:canonical({lang,kind:'home'})},
        {'@type':'ListItem',position:2,name:label,item:canonical(page)}
      ]
    });
  }
  if(kind==='services') {
    const labels=lang==='fr'?['Installations électriques','Installations domotiques sur mesure']:['Electrical installations','Bespoke home automation installations'];
    graph.push(...labels.map((name,i)=>({'@type':'Service','@id':canonical(page)+'#service-'+(i+1),name,serviceType:name,provider:{'@id':id('business')},areaServed:business.areaServed,url:canonical(page)})));
  }
  return {'@context':'https://schema.org','@graph':graph};
}

export function head(page,{preview=false,base='/'}={}) {
  const {title,description}=metadata(page);
  const allow=!preview&&indexable(page);
  const tags=[`<title>${escape(title)}</title>`,tag('description',description),tag('robots',allow?'index,follow,max-image-preview:large':'noindex,follow'),
    `<link rel="icon" href="${escape(base)}favicon.png" type="image/png" sizes="192x192">`];
  if(!preview) {
    tags.push(`<link rel="canonical" href="${escape(canonical(page))}">`);
    if(indexable(page)) tags.push(...alternates(page).map(([lang,url])=>`<link rel="alternate" hreflang="${lang}" href="${escape(url)}">`));
  }
  tags.push(og('site_name','VoltConnect'),og('title',title),og('description',description),og('type','website'),og('url',canonical(page)),og('locale',page.lang==='fr'?'fr_FR':'en_GB'),og('locale:alternate',page.lang==='fr'?'en_GB':'fr_FR'),og('image',site.url+'/images/hero.webp'),og('image:width','633'),og('image:height','378'),og('image:alt',page.lang==='fr'?'Illustration d’une maison contemporaine éclairée':'Illustration of a modern home with lighting'),tag('twitter:card','summary_large_image'),tag('twitter:title',title),tag('twitter:description',description),tag('twitter:image',site.url+'/images/hero.webp'));
  if(allow) tags.push(`<script type="application/ld+json">${JSON.stringify(schema(page)).replaceAll('<','\\u003c')}</script>`);
  return tags.join('\n');
}
export function sitemap(){
  const entries=pages.filter(indexable).map(page=>`  <url>\n    <loc>${escape(canonical(page))}</loc>\n${alternates(page).map(([lang,url])=>`    <xhtml:link rel="alternate" hreflang="${lang}" href="${escape(url)}"/>`).join('\n')}\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
}
// Do not block crawling of noindex pages: Google must be able to read noindex.
export function robots(preview=false){return `User-agent: *\nAllow: /\n${preview?'':`Sitemap: ${site.url}/sitemap.xml\n`}`;}
export function renderDocument(template,page,markup,options={}){
  if(!template.includes('<!--SEO-->')||!template.includes('<!--APP-->')) throw Error('Missing prerender markers in Vite output');
  return template.replace('lang="fr"',`lang="${page.lang}"`).replace('<!--SEO-->',()=>head(page,options)).replace('<!--APP-->',()=>markup);
}
