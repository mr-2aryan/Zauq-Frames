import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/app/App';
import { prefetchPages, router } from '@/app/router';
import '@/styles/global.css';
import { initMotion } from '@/utils/motion';
import { savesData, whenQuiet } from '@/utils/network';

const container = document.getElementById('root');

function start() {
  // Before the first render, so every image and revealed element is caught.
  initMotion({ instant: container.childElementCount > 0 && window.scrollY < 40 });

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  // The other main pages, so moving on is immediate.
  if (!savesData()) whenQuiet(prefetchPages);
}

// The server's plain page stays on screen until this page's own code is in.
if (router.state.initialized) start();
else {
  const stop = router.subscribe((state) => {
    if (!state.initialized) return;
    stop();
    start();
  });
}
