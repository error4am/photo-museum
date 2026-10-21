export class PhotoViewer {
  constructor(root, callbacks = {}) {
    this.root = root;
    this.callbacks = callbacks;
    this.frame = null;

    this.image = root.querySelector('.viewer__image');
    this.empty = root.querySelector('.viewer__empty');
    this.captionInput = root.querySelector('.viewer__caption');
    this.dateInput = root.querySelector('.viewer__date');
    this.removeButton = root.querySelector('[data-action="remove"]');
    this.replaceButton = root.querySelector('[data-action="replace"]');
    this.closeButton = root.querySelector('[data-action="close"]');
    this.backdrop = root.querySelector('.viewer__backdrop');

    this._onCaptionInput = () => this._pushMeta();
    this._onDateInput = () => this._pushMeta();
    this._onRemove = () => {
      if (this.frame) this.callbacks.onRemove?.(this.frame);
    };
    this._onReplace = () => {
      if (this.frame) this.callbacks.onReplace?.(this.frame);
    };
    this._onClose = () => this.callbacks.onClose?.();

    this.captionInput.addEventListener('input', this._onCaptionInput);
    this.dateInput.addEventListener('input', this._onDateInput);
    this.removeButton.addEventListener('click', this._onRemove);
    this.replaceButton.addEventListener('click', this._onReplace);
    this.closeButton.addEventListener('click', this._onClose);
    this.backdrop.addEventListener('click', this._onClose);
  }

  open(frame) {
    this.frame = frame;
    this.root.hidden = false;
    this.root.classList.add('is-open');
    this.refresh();
    this.replaceButton.focus({ preventScroll: true });
  }

  close() {
    this.root.classList.remove('is-open');
    this.root.hidden = true;
    this.frame = null;
  }

  refresh() {
    const frame = this.frame;
    if (!frame) return;

    const photo = frame.photo;

    if (photo) {
      this.image.src = photo.url;
      this.image.alt = photo.caption || photo.name || 'Photograph';
      this.image.hidden = false;
      this.empty.hidden = true;
      this.removeButton.disabled = false;
      this.captionInput.disabled = false;
      this.dateInput.disabled = false;
    } else {
      this.image.removeAttribute('src');
      this.image.hidden = true;
      this.empty.hidden = false;
      this.removeButton.disabled = true;
      this.captionInput.disabled = true;
      this.dateInput.disabled = true;
    }

    this.captionInput.value = photo ? photo.caption || '' : '';
    this.dateInput.value = photo ? photo.date || '' : '';
  }

  _pushMeta() {
    const frame = this.frame;
    if (!frame || !frame.photo) return;

    frame.photo.caption = this.captionInput.value;
    frame.photo.date = this.dateInput.value;
    frame.setCaption(frame.photo.caption, frame.photo.date);

    this.callbacks.onMeta?.(frame, frame.photo.caption, frame.photo.date);
  }

  dispose() {
    this.captionInput.removeEventListener('input', this._onCaptionInput);
    this.dateInput.removeEventListener('input', this._onDateInput);
    this.removeButton.removeEventListener('click', this._onRemove);
    this.replaceButton.removeEventListener('click', this._onReplace);
    this.closeButton.removeEventListener('click', this._onClose);
    this.backdrop.removeEventListener('click', this._onClose);
  }
}