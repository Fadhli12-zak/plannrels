import { SCENE_EN, SCENES } from '../core/constants.js';
import { blobUrl, get, habits, state } from '../core/store.js';

export const climberTransform = t => {
  const x = 95 + t * 135;
  return `translate(${x}px,${180 - (x - 60) * 145 / 170}px)`;
};

export function renderMountainHero(p, d) {
  const h = habits(p);
  const done = h.filter(([, i]) => d.habits?.[i]).length;
  const now = new Date().getHours();
  const sc = get('ui').scene || (now < 11 ? 'Pagi' : now < 15 ? 'Siang' : now < 18 ? 'Sore' : 'Malam');
  const [top, low, far, near, pine, orb] = SCENES[sc];
  const night = sc === 'Malam';

  const tree = (x, y, k) =>
    `<path fill="${pine}" d="M${x} ${y - 30 * k}l${9 * k} ${14 * k}h${-4 * k}l${8 * k} ${12 * k}h${-26 * k}l${8 * k} ${-12 * k}h${-4 * k}z"/>`;

  const cloud = (y, k, off) =>
    `<g class="cloud" style="animation-delay:-${(Date.now() / 1000 + off) % 60}s"><g transform="translate(0 ${y}) scale(${k})" fill="#fff" opacity="${night ? 0.25 : 0.85}"><ellipse cx="30" cy="10" rx="30" ry="9"/><ellipse cx="24" cy="5" rx="13" ry="10"/><ellipse cx="42" cy="6" rx="11" ry="8"/></g></g>`;

  return `<section class="card hero"><svg viewBox="0 0 400 190" role="img" aria-label="Climber on a mountain, ${done} of ${h.length} habits done"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect x="-300" width="1000" height="190" fill="url(#sky)"/>
  ${night ? [[30, 25], [80, 50], [130, 18], [170, 45], [290, 22], [360, 60], [320, 75], [55, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('') : ''}
  <circle cx="330" cy="${sc === 'Sore' ? 70 : 40}" r="17" fill="${orb}"/>${night ? `<circle cx="337" cy="34" r="15" fill="${top}"/>` : ''}
  ${cloud(20, 1, 0)}${cloud(55, 0.7, 27)}${cloud(34, 0.55, 44)}
  <path fill="${far}" opacity=".7" d="M-300 170L-190 90l90 60 60-35 40 35 75-70 45 40 40-35 80 75 70-80 90 90 60-55 80 60 70-45 100 75v20H-300z"/>
  <path fill="${near}" d="M60 180L230 35l160 145z"/><path fill="#fff" opacity="${night ? 0.7 : 0.95}" d="M230 35l-26 22 13-3 10 10 12-9 17 8z"/>
  <path fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 6" opacity=".7" d="M95 150L230 35"/>
  <path stroke="#3a2f3f" stroke-width="2" d="M230 35V14"/><path fill="#ef5d6c" d="M231 14l18 6-18 6z"/>
  <path fill="${pine}" d="M-300 165q150-25 300-3 100-22 210 6t190-8q150-18 300 5v25H-300z"/>
  ${tree(120, 172, 1)}${tree(142, 178, 0.7)}${tree(300, 170, 0.9)}${tree(345, 166, 1.2)}${tree(372, 172, 0.8)}
  <g transform="translate(34 140)"><path fill="#f3e3cf" d="M0 14h30v20H0z"/><path fill="#b9544f" d="M-4 15L15 0l19 15z"/><path fill="#7a4b3a" d="M6 22h7v12H6z"/><path fill="${night || sc === 'Sore' ? '#ffd45e' : '#9cc7e8'}" d="M18 20h8v7h-8z"/></g>
  <g class="climber" id="climber" style="transform:${climberTransform(state.lastT)}"><circle cx="0" cy="-20" r="5" fill="#ffd2ae"/><path fill="#ef5d6c" d="M-6 -25a6 5 0 0 1 12 0z"/><rect x="-10" y="-15" width="7" height="11" rx="3" fill="#f2b01e"/><rect x="-5" y="-15" width="10" height="12" rx="4" fill="#d9415a"/><path stroke="#2a2233" stroke-width="3" stroke-linecap="round" d="M-2 -4l-3 6M3 -4l3 3"/><path stroke="#fff" stroke-width="1.500" d="M5 -10L11 1"/>${p.avatar ? `<clipPath id="face"><circle cx="0" cy="-23" r="11"/></clipPath><circle cx="0" cy="-23" r="12.500" fill="#fff"/><image href="${blobUrl(p.avatar)}" x="-11" y="-34" width="22" height="22" preserveAspectRatio="xMidYMid slice" clip-path="url(#face)"/>` : ''}</g></svg>
  <div class="hbar"><b>${done} of ${h.length} done${done && done === h.length ? ' · Summit reached!' : ''}</b><div class="scenes">${Object.keys(SCENES).map(k => `<button id="sc-${k}" data-scene="${k}" aria-pressed="${k === sc}">${SCENE_EN[k]}</button>`).join('')}</div></div></section>`;
}
