import { chips, title } from '../components/ui.js';
import { SCENE_EN, SCENES, THEMES } from '../core/constants.js';
import { blobUrl, get, state } from '../core/store.js';
import { esc, tint } from '../core/utils.js';

export function SettingsPage(p) {
  const f = (k, i, v, l) =>
    `<div class="row"><input id="s-${k}${i ?? ''}" data-set="${k}" ${i == null ? '' : `data-i="${i}"`} value="${esc(v)}" maxlength="80" aria-label="${l}"></div>`;
  const c = tint(p);
  const sc = get('ui').scene || '';

  return `${title('Settings')}<div class="grid"><section class="card"><h2>Profile</h2><label class="mute">Display name</label>${f('name', null, p.name, 'Name')}<label class="mute">Word of 2027</label>${f('word', null, p.word, 'Word')}</section>
  <section class="card"><h2>Climber avatar</h2><div class="row">${p.avatar ? `<img class="ava" src="${blobUrl(p.avatar)}" alt="Your climber photo"><button id="noava" data-noava="1">Remove photo</button>` : '<p class="mute">Your photo becomes the climber’s face on the mountain.</p>'}</div><div class="row"><input type="file" id="avatar" accept="image/*" aria-label="Upload avatar photo"></div></section>
  <section class="card"><h2>Theme</h2><div class="chips">${THEMES.map(([n, a, b]) => `<button id="th-${n}" data-theme2="${n}" aria-pressed="${c.theme1 === a && c.theme2 === b}"><span class="sw" style="background:linear-gradient(135deg,${a},${b})"></span>${n}</button>`).join('')}</div><p class="mute">Or mix your own two colours</p><div class="row">${Object.entries(c).map(([k, v]) => `<input type="color" id="s-${k}" data-set="${k}" value="${esc(v)}" aria-label="Theme colour" style="height:48px">`).join('')}</div></section>
  <section class="card"><h2>Mountain scene</h2>${chips('scene', ['auto', ...Object.keys(SCENES)], sc || 'auto', v => v === 'auto' ? 'Auto (follows time)' : SCENE_EN[v])}</section>
  <section class="card"><h2>Goals</h2>${[0, 1, 2].map(i => f('goals', i, p.goals?.[i], 'Goal ' + (i + 1))).join('')}</section>
  <section class="card"><h2>Backup and restore</h2><p class="mute">Your planner syncs automatically between your MacBook and phone via Supabase. A backup file is a spare copy.</p><div class="row"><button class="main" id="export" data-export="1">Export backup (JSON)</button><button id="logout" data-logout="1">Log out</button></div><label class="mute" for="import">Import backup (JSON)</label><input type="file" id="import" accept=".json,application/json"><p class="mute" role="status">${esc(state.backupMsg)}</p>${state.pendingImport ? '<div class="row"><button class="main" id="doimport" data-doimport="1">Replace with this backup</button><button id="noimport" data-noimport="1">Cancel</button></div>' : ''}</section></div>`;
}
