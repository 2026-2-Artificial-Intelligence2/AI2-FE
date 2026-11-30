import React, { useLayoutEffect, useRef } from 'react';

const margin = 12;
const gap = 12;
const ring = 4;
const bound = (value, min, max) => Math.max(min, Math.min(value, max));

function positionCoach(target, dialog, panel, spotlight) {
  const width = dialog.clientWidth;
  const height = dialog.clientHeight;
  let rect = target?.getBoundingClientRect();
  const visible = rect && rect.width && rect.height && rect.bottom > 0 && rect.top < height
    && rect.right > 0 && rect.left < width;
  spotlight.hidden = !visible;
  panel.removeAttribute('data-side');
  panel.style.removeProperty('max-height');
  const panelWidth = panel.offsetWidth;
  const panelHeight = panel.offsetHeight;
  if (!visible) {
    panel.style.left = Math.max(margin, (width - panelWidth) / 2) + 'px';
    panel.style.top = Math.max(margin, (height - panelHeight) / 2) + 'px';
    return;
  }

  const formInput = target.querySelector('#answer');
  if (formInput && Math.max(rect.top, height - rect.bottom) < 172 &&
      Math.max(rect.left, width - rect.right) < panelWidth + gap + margin) {
    const answer = formInput.getBoundingClientRect();
    if (answer.top >= 0 && answer.bottom <= height) rect = answer;
  }

  const left = bound(rect.left - ring, 0, width);
  const right = bound(rect.right + ring, 0, width);
  const top = bound(rect.top - ring, 0, height);
  const bottom = bound(rect.bottom + ring, 0, height);
  Object.assign(spotlight.style, {
    left: left + 'px', top: top + 'px', width: right - left + 'px', height: bottom - top + 'px',
  });

  const below = height - bottom - gap - margin;
  const above = top - gap - margin;
  const toRight = width - right - gap - margin;
  const toLeft = left - gap - margin;
  const side = below >= panelHeight ? 'below' : above >= panelHeight ? 'above'
    : toRight >= panelWidth ? 'right' : toLeft >= panelWidth ? 'left'
    : below >= above ? 'below' : 'above';
  const vertical = side === 'below' || side === 'above';
  const availableHeight = side === 'below' ? below : above;
  if (vertical && availableHeight < panelHeight) {
    panel.style.maxHeight = Math.min(height - 2 * margin, Math.max(148, availableHeight)) + 'px';
  }

  const panelX = bound(side === 'right' ? right + gap : side === 'left' ? left - panelWidth - gap
    : (left + right - panelWidth) / 2, margin, width - panelWidth - margin);
  const currentHeight = panel.offsetHeight;
  const panelY = bound(side === 'below' ? bottom + gap : side === 'above' ? top - currentHeight - gap
    : (top + bottom - currentHeight) / 2, margin, height - currentHeight - margin);
  const arrow = vertical ? bound((left + right) / 2 - panelX, margin, panelWidth - margin)
    : bound((top + bottom) / 2 - panelY, margin, currentHeight - margin);

  panel.style.left = panelX + 'px';
  panel.style.top = panelY + 'px';
  panel.style.setProperty('--tutorial-arrow', arrow + 'px');
  panel.dataset.side = side;
}

export function TutorialOverlay({ title, selector, children }) {
  const overlay = useRef(null);
  const coach = useRef(null);
  const highlight = useRef(null);

  useLayoutEffect(() => {
    const dialog = overlay.current;
    const target = selector ? document.querySelector(selector) : null;
    const panel = coach.current;
    const spotlight = highlight.current;
    target?.scrollIntoView({ block: 'center', inline: 'nearest' });
    dialog.showModal();
    const update = () => positionCoach(target, dialog, panel, spotlight);
    update();
    panel.querySelector('button.primary-action:not(:disabled)')?.focus({ preventScroll: true });

    const observer = new ResizeObserver(update);
    if (target) observer.observe(target);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      dialog.close();
    };
  }, [selector]);

  return <dialog ref={overlay} id="tutorial-dialog" className="tutorial-overlay"
    aria-labelledby="tutorial-dialog-title" onCancel={event => event.preventDefault()}>
    <div ref={highlight} className="tutorial-spotlight" aria-hidden="true" hidden />
    <section ref={coach} className="tutorial-coach panel">
      <h2 id="tutorial-dialog-title" className="shrink-0 px-4 pt-4 pb-2 font-bold">{title}</h2>
      {children}
    </section>
  </dialog>;
}
