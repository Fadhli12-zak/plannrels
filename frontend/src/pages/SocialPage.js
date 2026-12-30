import { field, numfield, title } from '../components/ui.js';
import { items, state } from '../core/store.js';
import { asDate, esc, fmt } from '../core/utils.js';

export function SocialPage() {
  const l = items('social');

  return `${title('Social progress')}<section class="card"><h2>Add an account</h2><form data-add="social" data-keep><div class="fields"><input id="social-title" placeholder="Account name" required maxlength="80" aria-label="Account name"><input id="social-niche" placeholder="Niche, e.g. beauty" maxlength="80" aria-label="Niche"><select id="social-platform" aria-label="Platform"><option>Instagram</option><option>TikTok</option><option>YouTube</option><option value="Lainnya">Other</option></select><input id="social-now" inputmode="numeric" placeholder="Followers now" required aria-label="Followers now"><input id="social-target" inputmode="numeric" placeholder="Target followers" aria-label="Target followers"></div><div class="row"><button class="main">Add account</button></div></form></section>
  <div class="grid3">${l.map(x => {
    const logs = Object.entries(x.logs || {}).sort();
    const last = logs.at(-1)?.[1] || 0;
    const diff = last - (logs[0]?.[1] || 0);
    const pc = x.target ? Math.min(100, Math.floor(last / x.target * 100)) : 0;
    return `<section class="card"><div class="row head">${field('social', x, 'title', 'Account name')}<button id="x${x.id}" data-drop="${x.id}">${state.armed === x.id ? 'Sure?' : '✕'}</button></div><p class="mute">${x.platform === 'Lainnya' ? 'Other' : esc(x.platform)}</p><div class="pct">${last.toLocaleString('id-ID')}</div><p class="mute">followers · ${diff >= 0 ? '+' : ''}${diff.toLocaleString('id-ID')} since first entry</p><div class="bar"><i style="width:${pc}%"></i></div><div class="fields"><label class="mute">Niche${field('social', x, 'niche', 'e.g. beauty')}</label><label class="mute">Target followers${numfield('social', x, 'target')}</label><label class="mute">Number of posts${numfield('social', x, 'posts')}</label><label class="mute">Latest views${numfield('social', x, 'views')}</label></div>
    <p class="mute"><b>Top performing content</b></p><div class="row">${field('social', x, 'top', 'Title or link of the post')}</div><label class="mute">Its views${numfield('social', x, 'topviews')}</label><form class="row" data-log="${x.id}" data-keep><input id="log${x.id}" inputmode="numeric" placeholder="Followers today" required aria-label="Followers today"><button class="main">Log</button></form>${logs.slice(-6).reverse().map(([d, v]) => `<div class="row between"><span class="mute">${fmt(asDate(d), { day: 'numeric', month: 'short', year: 'numeric' })}</span><b>${v.toLocaleString('id-ID')}</b><button data-unlog="${x.id}" data-d="${d}" aria-label="Delete entry">✕</button></div>`).join('')}</section>`;
  }).join('')}</div>`;
}
