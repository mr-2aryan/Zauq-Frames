/** True on a very slow connection, or when the visitor asked their browser to save data. */
export function savesData() {
  const { connection } = navigator;
  return Boolean(connection && (connection.saveData || /2g/.test(connection.effectiveType ?? '')));
}

/**
 * Runs a job once the page has loaded and the browser has a quiet moment, so it never
 * competes with what the visitor is waiting for. Returns a function that cancels it.
 */
export function whenQuiet(job) {
  let idle = 0;
  let timer = 0;
  const wait = () => {
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(job, { timeout: 2000 });
    else timer = window.setTimeout(job, 300);
  };
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait, { once: true });
  return () => {
    window.removeEventListener('load', wait);
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}
