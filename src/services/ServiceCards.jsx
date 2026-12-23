import React, { useEffect, useRef, useState } from 'react';
import { route } from '../content.js';
import './cards.css';

const base = import.meta.env.BASE_URL;
const catalogue = [
  {
    id: 'electricite',
    fr: ['Électricité générale', 'Tableau électrique', 'Du tableau aux prises, une installation électrique adaptée à votre logement et conforme aux normes.'],
    en: ['Electrical installations', 'Distribution board', 'From the distribution board to the sockets, an installation tailored to your home and built to applicable standards.'],
  },
  {
    id: 'domotique',
    fr: ['Domotique', 'Écran de commande', 'Regroupez les commandes de votre maison et programmez des scénarios pour le départ, le retour ou la nuit.'],
    en: ['Home automation', 'Touchscreen controller', 'Bring your home controls together and set up routines for leaving, coming home or going to bed.'],
  },
  {
    id: 'eclairage',
    fr: ['Éclairage connecté', 'Ampoule LED', 'Réglez la lumière pièce par pièce et adaptez l’ambiance à vos activités, du travail à la détente.'],
    en: ['Smart lighting', 'LED bulb', 'Adjust lighting room by room to create the right atmosphere for work or relaxation.'],
  },
  {
    id: 'chauffage',
    fr: ['Chauffage connecté', 'Thermostat', 'Programmez la température en fonction de vos horaires et ajustez le chauffage pendant vos absences.'],
    en: ['Smart heating', 'Thermostat', 'Set temperatures around your daily routine and adjust the heating while you are away.'],
  },
  {
    id: 'securite',
    fr: ['Sécurité', 'Détecteur de présence', 'Associez détection de présence et éclairage pour sécuriser les accès à votre habitation.'],
    en: ['Security', 'Motion sensor', 'Combine motion detection and lighting to make the entrances to your home safer.'],
  },
  {
    id: 'energie',
    fr: ['Gestion de l’énergie', 'Compteur d’énergie', 'Suivez votre consommation pour repérer les usages les plus importants et adapter vos réglages.'],
    en: ['Energy management', 'Energy meter', 'Monitor consumption to see where you use the most energy and adjust your settings.'],
  },
];

// A contact sheet of 24 Blender views, six across. The standalone poster
// matches view 19. Only fetch the other angles on deliberate interaction.
function Product({ id, label, lang, ready }) {
  const atlas = useRef(null);
  const url = base + 'images/objets/' + id;

  async function rotate(event) {
    const hover = event.type === 'pointerenter';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hover && (event.pointerType !== 'mouse' || reduced)) return;
    const image = atlas.current;
    if (image.getAnimations().length) return;
    if (!image.src) image.src = url + '-vues.webp';
    try {
      await image.decode();
    } catch {
      image.removeAttribute('src');
      return;
    }
    if (!image.isConnected || image.getAnimations().length) return;
    if (reduced) {
      image.hidden = !image.hidden;
      return;
    }
    const views = Array.from({ length: 20 }, (_, i) => 19 - i);
    const turn = views.concat(views.slice().reverse(), [20,21,22,23,22,21,20,19]);
    image.hidden = false;
    const animation = image.animate(turn.map(i => ({
      transform: `translate(${-(i % 6) * 100 / 6}%, ${-Math.floor(i / 6) * 25}%)`,
      easing: 'steps(1, end)',
    })), { duration: 1450 });
    animation.onfinish = () => { image.hidden = true; };
  }

  return <button type="button" className="product" disabled={!ready}
    aria-label={lang === 'fr' ? 'Faire pivoter en 3D — ' + label : 'Rotate in 3D — ' + label}
    onPointerEnter={rotate} onClick={rotate}>
    <span className="product-view">
      <img ref={atlas} className="product-turn" hidden alt=""/>
      <img width="288" height="252" src={url + '.webp'} loading="lazy" decoding="async" alt={label}/>
    </span>
    <span className="turn-icon" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 17c-3-1-5-3-5-5 0-3 4-5.5 10-5.5S22 9 22 12c0 3-4 5.5-10 5.5m3-3-3 3 3 3"/>
      </svg>3D
    </span>
  </button>;
}

function ServiceCards({ lang, t, full = false }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const target = base + route(lang, full ? 'contact' : 'services').slice(1);
  const action = full ? t.call : t.more;
  return <div className={full ? "catalogue catalogue-full" : "catalogue"}>
    {(full ? catalogue : catalogue.slice(0, 3)).map(item => {
      const [name, object, description] = item[lang];
      return <article className="product-card" id={item.id} key={item.id}>
        <Product ready={ready} id={item.id} lang={lang} label={object}/>
        <div className="product-copy">
          <h3>{name}</h3>
          <p>{description}</p>
          <a className="text-link" href={full ? target : target + '#' + item.id}
            aria-label={action + ' — ' + name}>
            {action}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h17m-6-6 6 6-6 6"/>
            </svg>
          </a>
        </div>
      </article>;
    })}
  </div>;
}

export default React.memo(ServiceCards);
