import { title } from '../components/ui.js';
import { blobUrl, items, state } from '../core/store.js';
import { esc } from '../core/utils.js';

export function VisionBoardPage() {
  const l = items('vision');

  return `${title('Vision board')}<section class="card"><label class="mute" for="photo">Upload photos, then drag them where you like.</label><input type="file" id="photo" accept="image/*" multiple ${state.uploading ? 'disabled' : ''}><p class="mute" role="status">${esc(state.upmsg)}</p></section>
  <div class="board card" id="board">${l.map((x, i) => `<div class="pin" id="pin${x.id}" data-pin="${i}" tabindex="0" aria-label="Photo ${i + 1}, drag or use arrow keys" style="left:${+x.x}%;top:${+x.y}px"><img src="${blobUrl(x.asset)}" alt="Vision photo ${i + 1}" draggable="false"><button data-unpin="${x.id}" aria-label="Delete photo">✕</button></div>`).join('') || '<p class="mute">No photos yet.</p>'}</div>`;
}
