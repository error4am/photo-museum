export function createUI() {
  const app = document.getElementById('app');

  /* ------------------------------- welcome ------------------------------- */

  const welcome = document.createElement('div');
  welcome.className = 'overlay welcome';
  welcome.innerHTML = `
    <div class="welcome__card">
      <p class="welcome__eyebrow">A private collection</p>
      <h1 class="welcome__title">Personal Photography Museum</h1>
      <p class="welcome__lede">
        A quiet room built to hold your memories. Bring your own photographs and
        hang them in frames that are waiting for them.
      </p>

      <ul class="welcome__controls">
        <li><span class="key">W A S D</span> Walk</li>
        <li><span class="key">Mouse</span> Look around</li>
        <li><span class="key">Shift</span> Walk faster</li>
        <li><span class="key">Esc</span> Release the cursor</li>
      </ul>

      <p class="welcome__note">
        Photographs stay in your browser. Nothing is uploaded anywhere.<br />
        Selections are not saved yet — they reset when you refresh.
      </p>

      <button class="btn btn--primary" id="enter-museum" type="button">
        Enter the museum
      </button>
    </div>
  `;
  app.appendChild(welcome);

  /* ------------------------------ crosshair ------------------------------ */

  const crosshair = document.createElement('div');
  crosshair.className = 'crosshair';
  crosshair.setAttribute('aria-hidden', 'true');
  app.appendChild(crosshair);

  /* --------------------------------- HUD --------------------------------- */

  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = `
    <div class="hud__top">
      <div class="hud__panel">
        <span class="hud__title">Gallery I</span>
        <span class="hud__count" id="photo-count">0 / 8 photographs</span>
      </div>
      <div class="hud__actions">
        <button class="btn btn--ghost" id="add-photos" type="button">Add photographs</button>
        <button class="btn btn--ghost" id="clear-photos" type="button">Clear all</button>
      </div>
    </div>

    <div class="hud__bottom">
      <p class="hud__hint" id="hud-hint"></p>
      <p class="hud__status" id="hud-status"></p>
      <p class="hud__resume" id="resume-hint" hidden>Click to resume exploring</p>
    </div>
  `;
  app.appendChild(hud);

  /* -------------------------------- viewer ------------------------------- */

  const viewer = document.createElement('div');
  viewer.className = 'overlay viewer';
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="viewer__backdrop"></div>
    <div class="viewer__panel" role="dialog" aria-modal="true" aria-label="Photograph viewer">
      <button class="viewer__close" data-action="close" type="button" aria-label="Close">×</button>

      <div class="viewer__stage">
        <img class="viewer__image" alt="" />
        <p class="viewer__empty">No photograph in this frame yet.</p>
      </div>

      <div class="viewer__meta">
        <input class="viewer__caption" type="text" maxlength="64"
               placeholder="Add a caption…" aria-label="Caption" />
        <input class="viewer__date" type="text" maxlength="32"
               placeholder="Date, e.g. Summer 2019" aria-label="Date" />
      </div>

      <div class="viewer__actions">
        <button class="btn btn--primary" data-action="replace" type="button">Choose photograph</button>
        <button class="btn btn--danger" data-action="remove" type="button">Remove</button>
        <button class="btn btn--ghost" data-action="close" type="button">Back to the gallery</button>
      </div>

      <p class="viewer__hint">Press Esc to return to the gallery.</p>
    </div>
  `;
  app.appendChild(viewer);

  /* ------------------------------ file input ----------------------------- */

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.multiple = true;
  fileInput.className = 'visually-hidden';
  fileInput.setAttribute('aria-hidden', 'true');
  app.appendChild(fileInput);

  /* -------------------------------- wiring ------------------------------- */

  const countEl = hud.querySelector('#photo-count');
  const hintEl = hud.querySelector('#hud-hint');
  const statusEl = hud.querySelector('#hud-status');
  const resumeEl = hud.querySelector('#resume-hint');
  const enterButton = welcome.querySelector('#enter-museum');
  const addButton = hud.querySelector('#add-photos');
  const clearButton = hud.querySelector('#clear-photos');

  let statusTimer = null;

  const ui = {
    welcome,
    hud,
    crosshair,
    viewer,
    fileInput,

    onEnter: null,
    onAddPhotos: null,
    onClearAll: null,

    get welcomeVisible() {
      return !welcome.hidden;
    },

    get viewerVisible() {
      return !viewer.hidden;
    },

    hideWelcome() {
      welcome.hidden = true;
    },

    setPhotoCount(filled, total) {
      countEl.textContent = `${filled} / ${total} photograph${total === 1 ? '' : 's'}`;
    },

    setHint(text) {
      hintEl.textContent = text || '';
      hintEl.classList.toggle('is-visible', Boolean(text));
    },

    setResumeHint(visible) {
      resumeEl.hidden = !visible;
    },

    flashStatus(message) {
      statusEl.textContent = message;
      statusEl.classList.add('is-visible');
      if (statusTimer) clearTimeout(statusTimer);
      statusTimer = window.setTimeout(() => {
        statusEl.classList.remove('is-visible');
      }, 3200);
    }
  };

  enterButton.addEventListener('click', () => ui.onEnter?.());
  addButton.addEventListener('click', () => ui.onAddPhotos?.());
  clearButton.addEventListener('click', () => ui.onClearAll?.());

  return ui;
}