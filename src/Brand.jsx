import React from 'react';
import './brand.css';

const mark = import.meta.env.BASE_URL + 'images/mark.png';

export function Emblem() {
  return <span className="emblem" aria-hidden="true" style={{'--symbol': `url("${mark}")`}}>
    <span className="emblem-depth">
      <img src={mark} crossOrigin="anonymous" alt="" width="48" height="54"/>
      <svg viewBox="0 0 117 138" fill="none">
        <path pathLength="100" d="M84 6 46 72 69 72 27 136"/>
      </svg>
    </span>
  </span>;
}

export default function Brand() {
  return <span className="brand">
    <Emblem/>
    <span>
      <span className="brand-name"><span>Volt</span><strong>Connect</strong></span>
      <small>Services Électriques &amp; Solutions</small>
    </span>
  </span>;
}
