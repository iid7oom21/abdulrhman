// Pointer capture keeps the drag alive over the page's content frame. Coordinates are
// local to the visible viewport. No position, gesture or conversation is persisted.
export function attachPanelMove({panel, header, handle, reset, host = panel, right = () => false}) {
  const doc = panel.ownerDocument;
  const view = doc?.defaultView;
  if (!view || !panel.getBoundingClientRect) return;
  const listeners = [];
  const listen = (el, type, fn, options) => {
    if (!el) return;
    el.addEventListener(type, fn, options);
    listeners.push(() => el.removeEventListener(type, fn));
  };
  const viewport = view.visualViewport;
  const player = doc.querySelector('.site-player');
  let anchor, drag;
  const px = (key, val) => host.style.setProperty('--float-' + key, Math.round(val) + 'px');
  function render(point) {
    if (!panel.getClientRects().length || host.hidden) return;
    const left = (viewport?.offsetLeft || 0) + 8;
    const top = (viewport?.offsetTop || 0) + 8;
    const width = Math.max(0, (viewport?.width || view.innerWidth) - 16);
    const lower = top + (viewport?.height || view.innerHeight) - 16;
    const bottom = player?.offsetHeight ? Math.min(lower, player.getBoundingClientRect().top - 10) : lower;
    const height = Math.max(0, bottom - top);
    px('room', height);
    px('width', width);
    host.toggleAttribute('data-short', height < 484);
    host.setAttribute('data-window', '');
    const dx = Math.max(0, width - panel.offsetWidth);
    const dy = Math.max(0, height - panel.offsetHeight);
    const unit = x => Math.min(1, Math.max(0, x));
    // Fractions preserve the chosen corner when the keyboard opens or the phone turns.
    if (point) anchor = {
      x: dx ? unit((point.x - left) / dx) : anchor?.x ?? 0,
      y: dy ? unit((point.y - top) / dy) : anchor?.y ?? 1
    };
    const margin = Math.min(dx / 2, 4);
    const start = right() ? dx - margin : margin;
    px('x', left + (anchor ? dx * anchor.x : start));
    px('y', top + dy * (anchor?.y ?? 1));
    reset.hidden = !anchor;
  }
  function cancel() {
    if (!drag) return;
    const id = drag.id;
    drag = null;
    host.removeAttribute('data-dragging');
    if (header.hasPointerCapture(id)) header.releasePointerCapture(id);
  }
  function restore() {
    cancel();
    anchor = null;
    render();
    handle.focus({preventScroll:true});
  }
  listen(reset, 'click', restore);
  // After a viewport rotation a browser can deliver a complete touch sequence
  // but suppress its compatibility click. Handle a single in-bounds tap once.
  // A drag, cancellation, or multi-finger gesture must not activate a button.
  let tap;
  listen(header, 'touchstart', event => {
    const button = event.target.closest?.('button');
    tap = button && event.touches.length === 1 ? {button, start:event.touches[0]} : null;
  }, {passive:true});
  listen(header, 'touchcancel', () => { tap = null; });
  listen(header, 'touchend', event => {
    if (!tap) return;
    const {button, start} = tap;
    tap = null;
    if (!event.cancelable || event.defaultPrevented || event.touches.length || button.disabled) return;
    const end = event.changedTouches[0];
    if (!end || start.identifier !== end.identifier) return;
    const bounds = button.getBoundingClientRect();
    event.preventDefault();
    if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 12 ||
        end.clientX < bounds.left || end.clientX > bounds.right ||
        end.clientY < bounds.top || end.clientY > bounds.bottom) return;
    button.click();
  }, {passive:false});
  listen(header, 'pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0 || event.target.closest('button,a,input,select')) return;
    const rect = panel.getBoundingClientRect();
    if (!header.setPointerCapture) return;
    header.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX - rect.x, y:event.clientY - rect.y};
    host.setAttribute('data-dragging', '');
    event.preventDefault();
  });
  listen(header, 'pointermove', event => {
    if (event.pointerId === drag?.id) render({x:event.clientX - drag.x, y:event.clientY - drag.y});
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    listen(header, type, e => { if (drag?.id === e.pointerId) cancel(); });
  }
  listen(handle, 'keydown', event => {
    if (event.key === 'Home') { event.preventDefault(); restore(); return; }
    const direction = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (!direction) return;
    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 48 : 12;
    const rect = panel.getBoundingClientRect();
    render({x:rect.left + direction[0] * step, y:rect.top + direction[1] * step});
  });
  const reflow = () => render();
  listen(view, 'blur', cancel);
  listen(view, 'resize', reflow);
  listen(viewport, 'resize', reflow);
  listen(viewport, 'scroll', reflow);
  const observer = view.ResizeObserver && new view.ResizeObserver(reflow);
  observer?.observe(panel);
  if (player) observer?.observe(player);
  render();
  return {
    reflow,
    suspend() { cancel(); host.removeAttribute('data-window'); },
    destroy() { cancel(); observer?.disconnect(); listeners.forEach(remove => remove()); }
  };
}
