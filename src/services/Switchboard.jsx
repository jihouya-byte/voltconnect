import React, { useEffect, useRef, useState } from 'react';
import './switchboard.css';

const images = import.meta.env.BASE_URL + 'images/';
const copy = {
  fr: {
    title: 'Tableau électrique interactif',
    zones: ['Général', 'Séjour', 'Étage', 'Jardin'],
    cover: ['Fermer le capot', 'Ouvrir le capot'],
    alt: 'Maison témoin avec éclairage du séjour, de l’étage et du jardin',
    hint: 'Actionnez un disjoncteur pour voir son effet sur la maison.',
    closed: 'Ouvrez le capot pour accéder aux disjoncteurs.',
    mainOff: 'Le général coupe les trois circuits et garde vos réglages.',
    mainOn: 'Les circuits reprennent leur état précédent.',
    messages: [
      ['Le séjour s’éteint. Les autres circuits restent indépendants.', 'Le séjour s’éclaire derrière la baie vitrée.'],
      ['La chambre s’éteint sans modifier le rez-de-chaussée.', 'La chambre s’éclaire derrière le balcon.'],
      ['Les appliques et les bornes du jardin s’éteignent.', 'Les appliques et les bornes du jardin s’allument.'],
    ],
  },
  en: {
    title: 'Interactive distribution board',
    zones: ['Main', 'Lounge', 'Upstairs', 'Garden'],
    cover: ['Close cover', 'Open cover'],
    alt: 'Model home with living room, upstairs and garden lighting',
    hint: 'Flip a breaker to see its effect on the house.',
    closed: 'Open the cover to access the circuit breakers.',
    mainOff: 'The main switch cuts all power and keeps your settings.',
    mainOn: 'The circuits return to their previous settings.',
    messages: [
      ['The living room goes dark. Other circuits stay independent.', 'The living room lights up behind the glass doors.'],
      ['The bedroom goes dark without affecting the ground floor.', 'The bedroom lights up behind the balcony.'],
      ['The wall lights and garden lights go out.', 'The wall lights and garden lights come on.'],
    ],
  },
};

const symbols = [
  'M12 2v10 M6 5a9 9 0 1 0 12 0',
  'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3 M7 14h10v-2a2 2 0 0 1 4 0v6H3v-6a2 2 0 0 1 4 0v2ZM6 18v2m12-2v2',
  'M3 19V5m0 11h18v3m-12-3V9h8a4 4 0 0 1 4 4v3M6 9a1.5 1.5 0 1 0 .1 0',
  'M3 20h18M10 20v-6m4 6v-6M6 14l-2-7h16l-2 7ZM4 7l8-5 8 5',
];

function Glyph({ path }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path}/>
  </svg>;
}

// The two window masks follow the same façade as the home page.
function ModelHome({ living, upstairs, garden, alt }) {
  const lit = images + 'maison-544.webp';
  const dim = images + 'maison-off.webp';
  return <div className="demo-villa">
    <img width="544" height="340" src={lit} alt={alt} fetchPriority="high"/>
    {!garden && <img width="544" height="340" src={dim} alt=""/>}
    {living !== garden && <img className="lounge" src={living ? lit : dim} alt=""/>}
    {upstairs !== garden && <img className="bedroom" src={upstairs ? lit : dim} alt=""/>}
  </div>;
}

function Breaker({ label, index, enabled, checked, onChange }) {
  return <button className="breaker" type="button" role="switch" aria-checked={checked}
    disabled={!enabled} onClick={onChange}>
    <span className="terminal" aria-hidden="true"/>
    <span className="handle-slot" aria-hidden="true">
      <span className="rocker"><i/></span>
    </span>
    <span className="handle-label"><Glyph path={symbols[index]}/>{label}</span>
  </button>;
}

const wires = ['M0 50H34L57 23H100','M0 100H100','M0 150H34L57 177H100'];

function Switchboard({ lang }) {
  const t = copy[lang];
  const panel = useRef(null);
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);
  const [switches, setSwitches] = useState([true, true, true, true]);
  const [last, setLast] = useState(null);
  useEffect(() => {
    setReady(true);
    const element = panel.current;
    const observer = new IntersectionObserver(([entry]) => {
      element.classList.toggle('in-view', entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [master, living, upstairs, garden] = switches;
  const powered = [upstairs, living, garden].map(on => master && on);
  const message = closed ? t.closed : !master ? t.mainOff : last === null ? t.hint :
    last === 0 ? t.mainOn : t.messages[last - 1][Number(switches[last])];

  function toggle(index) {
    setSwitches(previous => previous.map((state, i) => i === index ? !state : state));
    setLast(index);
  }

  return <figure ref={panel} className="switchboard" aria-label={t.title}>
    <div className="board-scene">
      <div className="cabinet" data-closed={closed}>
        <div className="cabinet-face">
          <div className="cabinet-name" aria-hidden="true">
            <span>Volt<strong>Connect</strong></span>
            <i data-lit={master}/>
          </div>
          <div className="breaker-rail" id="breaker-controls" role="group" aria-label={t.title}>
            {t.zones.map((zone, i) =>
              <Breaker key={zone} label={zone} index={i} checked={switches[i]}
                enabled={ready && !closed && (i === 0 || master)} onChange={() => toggle(i)}/>
            )}
          </div>
          <span className="cabinet-vents" aria-hidden="true"/>
          <label className="cabinet-door" htmlFor="cover-toggle" aria-hidden="true"><i/></label>
        </div>
      </div>
      <svg className="connections" aria-hidden="true" viewBox="0 0 100 200" preserveAspectRatio="none">
        {wires.map((path, i) =>
          <g key={path} data-live={powered[i]}>
            <path d={path}/>
            <circle className="flow" r="2.6"/>
          </g>
        )}
      </svg>
      <ModelHome living={master && living} upstairs={master && upstairs} garden={master && garden} alt={t.alt}/>
    </div>
    <figcaption className="board-caption" aria-hidden={!ready}>
      <button type="button" id="cover-toggle" disabled={!ready} aria-label={t.cover[Number(closed)]}
        aria-expanded={!closed} aria-controls="breaker-controls"
        onClick={() => setClosed(value => !value)}>
        <Glyph path="M4 20V4l12-2v20L4 20Zm12-16h4v16h-4m-4-8h.1"/>
        {t.cover[Number(closed)]}
      </button>
      <span role="status">{message}</span>
    </figcaption>
  </figure>;
}

export default React.memo(Switchboard);
