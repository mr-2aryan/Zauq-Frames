/**
 * Site-wide motion, set up once from main.jsx:
 *
 * - Scroll reveal: elements with `data-reveal="fade-up | fade-down | fade-left |
 *   fade-right | zoom-in | fade"` animate in the first time they scroll into
 *   view. Add `--reveal-delay` (e.g. `style={{ '--reveal-delay': '120ms' }}`)
 *   to stagger them. Works for content rendered later (new pages, loaded
 *   products) without any per-component code.
 * - Image fade: images fade in once loaded instead of popping in.
 *
 * - A quick start: when the server's plain page is already on screen (`instant`), what
 *   replaces it appears in place, without fading or rising in again.
 *
 * Both are skipped when the visitor prefers reduced motion, and without
 * JavaScript everything simply shows.
 */

/** How long a quick start lasts: enough for the first render and its pictures. */
const INSTANT_MS = 1200;
let instantUntil = 0;

/** During a quick start an element takes its place without its animation (set on the element, so it never plays later). */
const placeInstantly = (element) => {
  if (performance.now() < instantUntil) element.style.animation = 'none';
};

const REVEAL_SELECTOR = '[data-reveal]:not([data-revealed])';

function initReveal(root) {
  root.classList.add('reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        placeInstantly(entry.target);
        entry.target.setAttribute('data-revealed', '');
        observer.unobserve(entry.target);
      });
    },
    // Start as soon as the element's top edge is a little way onto the screen.
    { rootMargin: '0px 0px -40px 0px', threshold: 0 },
  );

  const observeWithin = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches(REVEAL_SELECTOR)) observer.observe(node);
    node.querySelectorAll(REVEAL_SELECTOR).forEach((element) => observer.observe(element));
  };

  observeWithin(document.body);
  new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach(observeWithin));
  }).observe(document.body, { childList: true, subtree: true });
}

function initImageFade(root) {
  root.classList.add('image-fade');
  // `load` and `error` don't bubble, so listen in the capture phase.
  const markLoaded = (event) => {
    if (!(event.target instanceof HTMLImageElement)) return;
    placeInstantly(event.target);
    event.target.setAttribute('data-loaded', '');
  };
  document.addEventListener('load', markLoaded, true);
  document.addEventListener('error', markLoaded, true);
}

export function initMotion({ instant = false } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  if (instant) {
    instantUntil = performance.now() + INSTANT_MS;
    root.toggleAttribute('data-instant', true);
    window.setTimeout(() => {
      // Whatever shows already stays, also at the very bottom edge, which the observer below leaves for later.
      document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
        if (element.getBoundingClientRect().top >= window.innerHeight) return;
        element.style.animation = 'none';
        element.setAttribute('data-revealed', '');
      });
      root.toggleAttribute('data-instant', false);
    }, INSTANT_MS);
  }
  initImageFade(root);
  if ('IntersectionObserver' in window) initReveal(root);
}
