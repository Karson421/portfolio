// Share touch handling across the project gallery and the magazine. Leave vertical
// scrolling and multi-touch gestures to the browser.
export function swipe(target, move) {
  let start;
  let swipedAt = 0;
  target.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  target.addEventListener('touchcancel', () => { start = null; });
  target.addEventListener('touchend', (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
      swipedAt = Date.now();
    }
  });
  // A swipe should not also count as a tap on whatever sits underneath.
  document.addEventListener('click', (event) => {
    if (Date.now() - swipedAt < 500) {
      event.preventDefault();
      event.stopPropagation();
      swipedAt = 0;
    }
  }, true);
}

function createViewer() {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Project screenshots');
  dialog.innerHTML = `
    <div class="viewer-bar">
      <strong></strong>
      <button id="zoom" aria-pressed="false">Zoom in</button>
      <button id="close" aria-label="Close preview" autofocus>×</button>
    </div>
    <div class="viewport">
      <img alt="" draggable="false">
      <p class="viewer-fallback" role="status" hidden>This preview could not load. <a target="_blank" rel="noopener">Open the image in a new tab ↗</a></p>
    </div>
    <div class="viewer-nav">
      <button id="prev" aria-label="Previous screenshot">←</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button id="next" aria-label="Next screenshot">→</button>
    </div>`;
  document.body.append(dialog);
  const find = (selector) => dialog.querySelector(selector);
  const stage = find('.viewport'), image = find('img'), zoom = find('#zoom');
  const fallback = find('.viewer-fallback');
  let gallery, drag;
  function magnify(on, event) {
    drag = null;
    const rect = image.getBoundingClientRect();
    const x = event ? (event.clientX - rect.left) / rect.width : 0.5;
    const y = event ? (event.clientY - rect.top) / rect.height : 0.5;
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Fit' : 'Zoom in';
    stage.classList.toggle('magnified', on);
    image.style.width = on ? Math.max(2 * rect.width, Math.min(1080, image.naturalWidth)) + 'px' : '';
    if (on) {
      stage.scrollLeft = image.offsetWidth * x - stage.clientWidth / 2;
      stage.scrollTop = image.offsetHeight * y - stage.clientHeight / 2;
    } else {
      stage.scrollTo(0, 0);
    }
  }
  function ready() {
    stage.classList.remove('failed');
    fallback.hidden = true;
    zoom.disabled = false;
  }
  function failed() {
    if (!dialog.open) return;
    magnify(false);
    zoom.disabled = true;
    stage.classList.add('failed');
    fallback.hidden = false;
    fallback.querySelector('a').href = image.currentSrc || image.src;
  }
  function show() {
    const item = gallery.items[gallery.current];
    magnify(false);
    zoom.disabled = true;
    stage.classList.remove('failed');
    fallback.hidden = true;
    dialog.setAttribute('aria-label', gallery.name + ' screenshots');
    find('strong').textContent = gallery.name;
    find('span').textContent = item.title + ' · ' + (gallery.current + 1) + ' / ' + gallery.items.length;
    image.alt = item.alt;
    image.src = item.src;
    if (image.complete && image.naturalWidth) ready();
  }
  function move(delta) {
    gallery.move(delta);
    show();
  }
  image.onload = ready;
  image.onerror = failed;
  zoom.onclick = () => magnify(!stage.classList.contains('magnified'));
  // Native overflow handles touch panning. A mouse can also grab the enlarged image.
  image.onpointerdown = (e) => {
    drag = null;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !stage.classList.contains('magnified')) return;
    drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    image.setPointerCapture(e.pointerId);
  };
  image.onpointermove = (e) => {
    if (!drag || !image.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (drag.moved) stage.scrollTo(drag.left - dx, drag.top - dy);
  };
  image.onclick = (e) => {
    if (!drag?.moved && !zoom.disabled) magnify(!stage.classList.contains('magnified'), e);
    drag = null;
  };
  find('#prev').onclick = () => move(-1);
  find('#next').onclick = () => move(1);
  find('#close').onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  dialog.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (stage.classList.contains('magnified')) {
      const offset = { ArrowDown: [0, 80], ArrowUp: [0, -80], ArrowLeft: [-80, 0], ArrowRight: [80, 0] }[e.key];
      if (!offset) return;
      e.preventDefault();
      stage.scrollBy(...offset);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  swipe(stage, (direction) => {
    if (!stage.classList.contains('magnified')) move(direction);
  });
  return (source, restoreFocus) => {
    gallery = source;
    dialog.onclose = () => {
      document.documentElement.classList.remove('viewer-open');
      document.documentElement.style.removeProperty('--scrollbar-comp');
      restoreFocus().focus({ preventScroll: true });
    };
    // Keep the page still when the scrollbar disappears behind the dialog.
    const gutter = innerWidth - document.documentElement.clientWidth;
    if (gutter > 0) document.documentElement.style.setProperty('--scrollbar-comp', gutter + 'px');
    document.documentElement.classList.add('viewer-open');
    show();
    dialog.showModal();
  };
}

let openViewer;
export function bindGallery({ name, items, buttons, surface, activeLink, enlarge, initial, render }) {
  const gallery = {
    name, items, current: initial,
    move(delta) {
      select((this.current + delta + items.length) % items.length);
    },
  };
  function select(index) {
    gallery.current = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    render(index);
  }
  buttons.forEach((button, index) => {
    button.onclick = () => select(index);
  });
  swipe(surface, (delta) => gallery.move(delta));
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) {
    if (enlarge) enlarge.onclick = () => activeLink().click();
    return;
  }
  openViewer ??= createViewer();
  surface.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openViewer(gallery, activeLink);
  });
  if (enlarge) enlarge.onclick = () => openViewer(gallery, () => enlarge);
}
