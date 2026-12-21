import React, { useEffect, useRef, useState } from 'react';
import { createScene } from './scene.js';
import './house.css';

const images = import.meta.env.BASE_URL + 'images/';
const labels = {
  fr: {
    title: 'Maison contemporaine en 3D avec éclairages interactifs',
    controls: 'Commandes de la maison', inside: 'Intérieur', outside: 'Extérieur',
    circuit: 'Circuits', rotate: 'Faire pivoter la maison', reset: 'Recentrer la vue 3D',
    left: 'Tourner à gauche', right: 'Tourner à droite',
  },
  en: {
    title: '3D model of a contemporary home with interactive lighting',
    controls: 'House controls', inside: 'Indoor', outside: 'Outdoor',
    circuit: 'Circuits', rotate: 'Rotate the house', reset: 'Reset 3D view',
    left: 'Rotate left', right: 'Rotate right',
  },
};

const symbols = {
  inside: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm0 3h6m-5 3h4',
  outside: 'M5 8h14l-2 9H7L5 8Zm-1 0 8-5 8 5m-8-5V1m0 16v5m-4 0h8M2 12H1m22 0h-1',
  circuit: 'M3 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 6v8l4 4v4M17 20a2 2 0 1 0 4 0 2 2 0 1 0-4 0m2-2v-8l-4-4V2m-5 0v7l4 4v9',
  left: 'm15 6-6 6 6 6', right: 'm9 6 6 6-6 6',
};

function ControlIcon({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" width="20" height="20" aria-hidden="true">
    <path d={symbols[name]}/>
  </svg>;
}

// Routes run in the same perspective as the base of the model.
const wires = [
  [[540,690],[232,858],[68,829],[-76,907]],
  [[431,660],[185,794],[-16,759],[-154,834]],
  [[258,650],[135,717],[-58,683],[-100,630]],
  [[212,550],[63,524],[-55,588],[-152,571]],
  [[270,462],[84,429],[18,347],[-104,325]],
  [[995,716],[1261,763],[1360,709],[1570,746]],
  [[1084,639],[1238,666],[1377,590],[1560,622]],
  [[1170,520],[1320,547],[1500,449],[1580,463]],
  [[1108,385],[1315,272],[1434,293],[1560,224]],
  [[849,746],[1047,901],[1224,932],[1342,868]],
];

const wireClass = i => i % 3 === 1 ? 'wire-green' : 'wire-blue';
// Translate the sparks on their own layers so the traces never need repainting.
function position([x,y]) {
  return `translate(${(x / 14.4).toFixed(2)}%, ${(y / 9).toFixed(2)}%)`;
}

const Circuits = React.memo(function Circuits() {
  return <div className="circuits" aria-hidden="true">
    <svg viewBox="-216 -135 1872 1170">
      {wires.map((points, i) => <g key={i} className={wireClass(i)}>
        <polyline points={points.join(' ')}/>
        <circle cx={points[1][0]} cy={points[1][1]} r="7"/>
      </g>)}
    </svg>
    {wires.map(([a,b,c,d], i) => <i key={i} className={wireClass(i)} style={{
      '--start': position(a), '--bend': position(b), '--turn': position(c), '--end': position(d),
      animationDelay: -i * .71 + 's',
    }}/>)}
  </div>;
});

function House({ lang }) {
  const t = labels[lang];
  const [power, setPower] = useState({inside: true, outside: true, circuit: true});
  const [ready, setReady] = useState(false);
  const model = useRef(null);
  const scene = useRef(null);

  useEffect(() => {
    const view = createScene(model.current, images + 'maison-off.webp');
    scene.current = view;
    setReady(true);
    return () => view.destroy();
  }, []);

  useEffect(() => {
    scene.current.lights(power.inside, power.outside).then(applied => {
      if (applied === false) setPower(state => ({...state, inside: true, outside: true}));
    });
  }, [power.inside, power.outside]);

  return <figure className="house" data-powered={power.circuit}>
    <div className="house-stage">
      <Circuits/>
      <div className="house-model" ref={model}>
        <img src={images + 'maison-800.webp'} width="1440" height="900" alt={t.title}
          srcSet={[544,800,1440].map(w => `${images}maison-${w}.webp ${w}w`).join(', ')}
          sizes="(max-width: 760px) min(100vw, 546px), (max-width: 1600px) 52.3vw, 836px"
          fetchPriority="high" draggable="false"/>
        <canvas className="house-lights" aria-hidden="true" hidden/>
        <canvas className="house-view" aria-hidden="true" hidden/>
      </div>
      <div className="orbit" role="group" aria-label={t.rotate} hidden={!ready}>
        {['left','reset','right'].map((key, i) =>
          <button type="button" key={key} aria-label={t[key]} title={t[key]}
            onClick={() => scene.current.turn(i - 1)}>
            {i === 1 ? '3D' : <ControlIcon name={key}/>}
          </button>)}
      </div>
    </div>
    <div className="house-controls" role="group" aria-label={t.controls} hidden={!ready}>
      {Object.keys(power).map(key =>
        <button type="button" key={key} role="switch" aria-checked={power[key]}
          onClick={() => setPower(state => ({...state, [key]: !state[key]}))}>
          <ControlIcon name={key}/>{t[key]}<span aria-hidden="true"/>
        </button>)}
    </div>
  </figure>;
}

export default React.memo(House);
