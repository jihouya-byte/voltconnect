import React from 'react';
import {copy,site,route as pageRoute} from './content.js';
import './styles.css';
import House from './house/House.jsx';

const base = import.meta.env.BASE_URL;
const route = (lang, kind) => base + pageRoute(lang, kind).slice(1);
const paths={bolt:'M13 2 3 14h8l-1 8 11-12h-8l1-8Z',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',phone:'M5 3h4l2 5-3 2c2 4 4 6 8 8l2-3 5 2v4c-9 3-23-11-18-18Z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',arrow:'M3 12h17m-6-6 6 6-6 6',check:'m5 12 4 4L19 6',menu:'M4 6h16M4 12h16M4 18h16',mail:'M3 5h18v14H3Z M3 6l9 7 9-7',shield:'m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z m-4 9 3 3 5-5',wifi:'M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 3h.01',calendar:'M4 5h16v16H4Zm0 5h16M8 3v4m8-4v4',leaf:'M20 3C8 3 3 8 5 15s15 6 15-12ZM4 21l11-11',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-4m-5-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m5-4a4 4 0 0 1 0 8'};
export function Icon({name,size=24}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>}
function Brand(){return <span className="brand"><img src={base + "images/mark.png"} alt="" width="48" height="54"/><span><span className="brand-name"><span>Volt</span><strong>Connect</strong></span><small>Services Électriques &amp; Solutions</small></span></span>}
const navKinds=['home','about','services','contact'];
const icons=['shield','wifi','pin'];
const pictures=['electricite','domotique','renovation'];
const heroImages = {
  about: ['Illustration d’un électricien devant un coffret électrique', 'Illustration of an electrician inspecting an electrical cabinet'],
  services: ['Illustration d’un tableau électrique et d’une commande domotique murale', 'Illustration of an electrical panel and wall-mounted smart home control'],
  contact: ['Illustration de plans de maison consultés autour d’une table', 'Illustration of house plans being reviewed at a table'],
};
const imageAlts={fr:['Illustration d’un tableau électrique avec disjoncteurs','Illustration d’un écran de contrôle domotique mural','Illustration d’un éclairage intérieur à spots encastrés'],en:['Illustration of an electrical distribution board with circuit breakers','Illustration of a wall-mounted smart home control panel','Illustration of recessed interior lighting']};
function SectionHeading({children,description}){return <div className="section-heading"><h2><i aria-hidden="true"/>{children}</h2>{description&&<p>{description}</p>}</div>}
function Buttons({lang,t}){return <div className="flex flex-wrap gap-3 hero-buttons"><a className="btn primary" href={route(lang,'contact')}><Icon name="bolt" size={19}/>{t.quote}<Icon name="arrow" size={18}/></a><a className="btn secondary" href={`tel:${site.tel}`}><Icon name="phone" size={18}/>{t.call}</a></div>}
function Hero({lang, t, title, highlight, sub, description, image, label}) {
  const head = highlight && title.endsWith(highlight)
    ? <>{title.slice(0, -highlight.length)}<span>{highlight}</span></> : title;
  return (
    <section className={image ? 'hero inner-hero' : 'hero home-hero'}>
      <div className="hero-copy">
        <p className="eyebrow"><i/>{label || t.label}</p>
        <h1>{head}</h1>
        {sub && <h2 className="hero-sub">{sub}</h2>}
        {description && <p className="lead">{description}</p>}
        <Buttons lang={lang} t={t}/>
      </div>
      {image ? (
        <figure className="hero-art">
          <div className="hero-frame">
            <img src={`${base}images/${image}.webp`} width="633" height="378"
              alt={heroImages[image][lang === 'fr' ? 0 : 1]} fetchPriority="high"/>
          </div>
          <figcaption>{t.imageNote}</figcaption>
        </figure>
      ) : <House lang={lang}/>}
    </section>
  );
}

function FeatureCards({items,which=icons,descriptions}){return <div className="content-grid feature-grid">{items.map(([name,desc],i)=><article className="feature-card" key={name}><span className="icon-tile"><Icon name={which[i]} size={31}/></span><div><h3>{name}</h3><p>{descriptions?.[i]||desc}</p></div></article>)}</div>}
function ServiceCards({lang,t,full=false}){return <div className="content-grid service-grid">{t.features.map(([name,desc],i)=><article className="service-card" key={name}><img src={`${base}images/${pictures[i]}.webp`} width="390" height="135" loading="lazy" decoding="async" alt={imageAlts[lang][i]}/><div className="service-body"><span className="icon-tile"><Icon name={icons[i]}/></span><h3>{name}</h3><p>{full?t.serviceDescriptions[i]:desc}</p><a className="text-link" href={route(lang,full?'contact':'services')} aria-label={`${full?t.call:t.more} — ${name}`}>{full?t.call:t.more}<Icon name="arrow" size={17}/></a></div></article>)}</div>}
function CTA({lang,t}){return <section className="wrap cta-wrap"><div className="cta"><img src={base + "images/mark.png"} width="72" height="83" alt=""/><div><h2>{lang==='fr'?'Un projet électrique ?':'Have an electrical project?'}</h2><p>{t.serviceCtaText}</p></div><a className="btn primary" href={route(lang,'contact')}>{t.quote}<Icon name="arrow" size={18}/></a></div></section>}
class ContactForm extends React.Component{state={status:'idle'};submit=async(e)=>{e.preventDefault();const form=e.currentTarget;const key=import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;if(!key){this.setState({status:'missing'});return}const data=new FormData(form);if(data.get('botcheck')){this.setState({status:'error'});return}this.setState({status:'sending'});try{data.append('access_key',key);data.append('subject','VoltConnect — nouvelle demande / new enquiry');data.append('from_name','VoltConnect.fr');const r=await fetch('https://api.web3forms.com/submit',{method:'POST',body:data});const result=await r.json();if(!r.ok||!result.success)throw Error('send');form.reset();this.setState({status:'sent'})}catch{this.setState({status:'error'})}};render(){const {lang,t}=this.props,{status}=this.state;return <form className="form-card" onSubmit={this.submit}><h2>{t.formTitle}</h2><div className="grid sm:grid-cols-2 gap-5"><label>{t.name} *<input name="name" autoComplete="name" required maxLength={100}/></label><label>{t.email} *<input name="email" type="email" autoComplete="email" required maxLength={200}/></label></div><label>{t.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label><label>{t.message} *<textarea name="message" required rows={6} maxLength={4000}/></label><input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off"/><label className="consent"><input type="checkbox" name="consent" required value="yes"/><span>{t.consent} * <a href={route(lang,'privacy')}>{t.privacyLink}</a></span></label><p className="small muted">{t.required}</p><button className="btn primary w-full" disabled={status==='sending'}>{status==='sending'?t.sending:t.send}<Icon name="arrow" size={19}/></button><p className="form-status" role="status" aria-live="polite">{status==='idle'?'':t[status]}</p></form>}}
function Contact({lang,t}){return <section id="contact" className="wrap section contact-grid"><div><SectionHeading>{lang==='fr'?'Nos coordonnées':'Contact details'}</SectionHeading><div className="contact-links">{[['phone',t.phone,site.phone,`tel:${site.tel}`],['mail',t.email,site.email,`mailto:${site.email}`],['pin',t.address,site.address,null]].map(([icon,label,value,href])=><div className="contact-card" key={label}><span className="icon-tile"><Icon name={icon}/></span><div><h3>{label}</h3>{href?<a href={href}>{value}</a>:<p>{value}</p>}</div></div>)}</div></div><ContactForm lang={lang} t={t}/></section>}
function Footer({lang,t}) {
  const directions = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(site.address);
  const links = [
    {icon:'phone', href:`tel:${site.tel}`, text:site.phone},
    {icon:'mail', href:`mailto:${site.email}`, text:site.email},
    {icon:'pin', href:directions, text:site.address},
  ];

  return (
    <footer id="footer">
      <div className="wrap footer-grid">
        <div>
          <a className="footer-brand" href={route(lang)}><Brand/></a>
          <p className="muted">{t.area}</p>
        </div>
        <div>
          <h2>{lang==='fr'?'Coordonnées':'Contact details'}</h2>
          <address>
            {links.map(({icon,href,text}) => (
              <a className="footer-contact-link" key={icon} href={href}>
                <Icon name={icon} size={17}/><span>{text}</span>
              </a>
            ))}
          </address>
        </div>
        <nav aria-labelledby="footer-navigation">
          <h2 id="footer-navigation">Navigation</h2>
          {t.nav.map((name,i) => <a key={navKinds[i]} href={route(lang,navKinds[i])}>{name}</a>)}
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} VoltConnect. {t.rights}</span>
        <div className="footer-legal">
          <a href={route(lang,'legal')}>{t.legal}</a>
          <a href={route(lang,'privacy')}>{t.privacyLink}</a>
        </div>
      </div>
    </footer>
  );
}

export default class App extends React.Component{state={dark:false,menu:false};componentDidMount(){this.setState({dark:document.documentElement.classList.contains('dark')})}toggle=()=>{const next=!document.documentElement.classList.contains('dark');document.documentElement.classList.toggle('dark',next);this.setState({dark:next});try{localStorage.setItem('theme',next?'dark':'light')}catch{}};render(){const {lang,kind}=this.props.page,t=copy[lang],{dark,menu}=this.state;return <><a href="#main" className="skip">{t.skip}</a><a href="#navigation" className="skip">{t.skipNav}</a><a href="#footer" className="skip">{t.skipFooter}</a><header><div className="topbar"><div className="wrap flex items-center justify-between gap-3"><span className="flex items-center gap-2"><Icon name="pin" size={15}/>{t.area}</span><div className="flex items-center gap-3"><a lang="fr" href={route('fr',kind)} aria-current={lang==='fr'?'page':undefined}>FR</a><span className="opacity-40">/</span><a lang="en" href={route('en',kind)} aria-current={lang==='en'?'page':undefined}>EN</a><button type="button" className="theme-toggle" onClick={this.toggle} aria-label={t.theme} aria-pressed={dark}><span className="sun"><Icon name="sun" size={17}/></span><span className="switch-track"><i/></span><span className="moon"><Icon name="moon" size={17}/></span></button></div></div></div><div className="wrap nav"><a href={route(lang)} aria-label="VoltConnect"><Brand/></a><nav id="navigation" aria-label={lang==='fr'?'Navigation principale':'Main navigation'} className={'navlinks '+(menu?'open':'')}>{t.nav.map((n,i)=><a key={n} href={route(lang,navKinds[i])} aria-current={kind===navKinds[i]?'page':undefined}>{n}</a>)}</nav><div className="nav-actions"><a className="btn secondary nav-phone" href={`tel:${site.tel}`}><Icon name="phone" size={17}/>{site.phone}</a><a href={route(lang,'contact')} className="btn primary nav-cta">{t.quote}<Icon name="arrow" size={17}/></a></div><button className="menu-button" onClick={()=>this.setState({menu:!menu})} aria-expanded={menu} aria-controls="navigation" aria-label={t.menu}><Icon name="menu" size={28}/></button></div></header><main id="main" className={kind==='home'?'home':undefined}>{kind==='home'?<><Hero lang={lang} t={t} title={t.headline} highlight={t.highlight} sub={t.sub} description={t.hero}/><div className="wrap"><div className="benefit-strip">{t.stats.map((s,i)=><div key={s}><Icon name={['calendar','shield','pin'][i]} size={32}/><span>{i===0&&<strong>10+</strong>}{s}</span></div>)}</div></div><section className="wrap section"><SectionHeading description={t.whyIntro}>{t.why} <span className="wordmark"><span>Volt</span><strong>Connect</strong></span></SectionHeading><FeatureCards items={t.features}/></section><section className="section band"><div className="wrap"><SectionHeading>{t.serviceTitle}</SectionHeading><ServiceCards lang={lang} t={t}/></div></section><CTA lang={lang} t={t}/></>:kind==='about'?<><Hero lang={lang} t={t} title={t.about} description={t.aboutIntro} image="about" label={t.nav[1]}/><section className="wrap section"><SectionHeading description={t.valuesIntro}>{t.valuesTitle}</SectionHeading><FeatureCards items={t.values} which={['shield','users','leaf']}/></section><section className="section band"><div className="wrap"><SectionHeading>{t.aboutExpertise}</SectionHeading><ServiceCards lang={lang} t={t}/></div></section><CTA lang={lang} t={t}/></>:kind==='services'?<><Hero lang={lang} t={t} title={t.serviceHeading} description={t.serviceIntro} image="services" label={t.nav[2]}/><section className="wrap section"><SectionHeading>{t.serviceExpertise}</SectionHeading><ServiceCards lang={lang} t={t} full/></section><CTA lang={lang} t={t}/></>:kind==='contact'?<><Hero lang={lang} t={t} title={t.contactHeading} description={t.contactTitle} image="contact" label={t.nav[3]}/><Contact lang={lang} t={t}/></>:<section className="wrap section legal"><p className="eyebrow"><i/>VoltConnect</p><h1>{kind==='privacy'?t.privacyLink:t.legal}</h1><p className="lead">{kind==='privacy'?t.privacyText:t.legalText}</p><p className="draft-notice">{t.draft}</p><a className="text-link" href={`mailto:${site.email}`}>{site.email}</a></section>}</main><Footer lang={lang} t={t}/></>}}
