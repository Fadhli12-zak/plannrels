import { MOODS } from '../core/constants.js';
import { get, score } from '../core/store.js';
import { asDate, esc, fmt } from '../core/utils.js';

export const ring = (pc, text, cls = '') =>
  `<span class="ring ${cls}" style="--p:${Math.min(100, pc)}">${text}</span>`;

export const title = (t, stat) =>
  `<div class="title"><h1>${t}</h1>${stat ? `<span class="stat">${stat}</span>` : ''}</div>`;

export const chips = (attr, list, cur, label = x => x) =>
  `<div class="chips">${list.map(v => `<button type="button" id="${attr}-${String(v).replace(/\W/g, '')}" data-${attr}="${v}" aria-pressed="${v === cur}">${label(v)}</button>`).join('')}</div>`;

export const attrs = (k, x, f) =>
  `id="${f}-${x.id}" data-list="${k}" data-id="${x.id}" data-f="${f}"`;

export const field = (k, x, f, l) =>
  `<input ${attrs(k, x, f)} value="${esc(x[f])}" placeholder="${l}" aria-label="${l}" maxlength="200">`;

export const numfield = (k, x, f) =>
  `<input ${attrs(k, x, f)} data-num inputmode="numeric" value="${x[f] ? x[f].toLocaleString('id-ID') : ''}" placeholder="0">`;

export const pick = (k, x, f, opts, l) =>
  `<select ${attrs(k, x, f)} aria-label="${l}">${opts.map(([v, t]) => `<option value="${v}" ${x[f] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;

export const stars = (k, x) =>
  `<select ${attrs(k, x, 'rating')} data-num aria-label="Rating">${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${(x.rating || 0) === n ? 'selected' : ''}>${n ? '★'.repeat(n) : 'No rating'}</option>`).join('')}</select>`;

export const rm = (k, x) =>
  `<button data-rm="${k}" data-id="${x.id}" aria-label="Delete">✕</button>`;

export const moodChips = day =>
  `<div class="chips">${MOODS.map((m, i) => `<button id="m${i}" data-mood="${i}" data-d="${day}" aria-pressed="${get('d-' + day).mood === i}"><span class="sw" style="background:${m[1]}"></span>${m[0]}</button>`).join('')}</div>`;

export const planRow = (x, t) =>
  `<label class="plan ${x.date === t ? 'now' : ''}"><input type="checkbox" class="tick" id="pl-${x.k}" data-pl="${x.k}" ${x.done ? 'checked' : ''} ${x.date > t ? 'disabled' : ''}><b>${fmt(asDate(x.date), { weekday: 'short' })}</b><div><b>${x.name}</b><small>${x.info}</small></div></label>`;

export function renderBadges() {
  const s = score();
  return `<div class="badges"><span title="Day streak">🔥 ${s.streak} day streak</span><span title="Total points">⭐ ${s.pts} pts</span><span title="${100 - s.pts % 100} points to the next level">Level ${s.level}</span></div>`;
}
