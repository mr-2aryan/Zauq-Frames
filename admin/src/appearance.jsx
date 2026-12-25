import { CssBaseline, ThemeProvider } from '@mui/material';
import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { makeTheme } from './theme.js';

const KEY = 'zauq-admin:appearance'; // public/appearance.js reads the same key
const THEMES = { light: makeTheme('light'), dark: makeTheme('dark') };
const BAR = { light: '#e9ebef', dark: '#0e0f13' };

const AppearanceContext = createContext(null);
const asks = (query) => window.matchMedia?.(query).matches ?? false;

/** The slowly drifting colour behind the glass, and the light that follows the pointer. */
function Background() {
  useEffect(() => {
    if (!asks('(hover: hover) and (pointer: fine)') || asks('(prefers-reduced-motion: reduce)')) return undefined;
    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        root.style.setProperty('--lx', `${x}px`);
        root.style.setProperty('--ly', `${y}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="zq-bg" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className={`zq-blob b${n}`} />
      ))}
      <div className="zq-light" />
    </div>
  );
}

/** Light or dark for the whole admin: the MUI theme, the glass variables and the background. */
export function AppearanceProvider({ children }) {
  const [mode, setMode] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[mode]);
  }, [mode]);

  /** Switches appearance; the new one spreads in a circle from `button`. */
  const toggle = useCallback(
    (button) => {
      const next = mode === 'dark' ? 'light' : 'dark';
      const apply = () => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        flushSync(() => setMode(next));
      };
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // A private window: the choice just isn't remembered.
      }
      if (!document.startViewTransition || asks('(prefers-reduced-motion: reduce)')) {
        apply();
        return;
      }
      const box = button?.getBoundingClientRect?.();
      const x = box ? box.left + box.width / 2 : window.innerWidth - 60;
      const y = box ? box.top + box.height / 2 : 40;
      const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      document
        .startViewTransition(apply)
        .ready.then(() =>
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
            { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {}); // The browser skipped the animation (hidden tab, a second click): the switch itself is done.
    },
    [mode],
  );

  const value = useMemo(() => ({ mode, toggle }), [mode, toggle]);
  return (
    <AppearanceContext value={value}>
      <ThemeProvider theme={THEMES[mode]}>
        <CssBaseline />
        <Background />
        {children}
      </ThemeProvider>
    </AppearanceContext>
  );
}

/** { mode: 'light' | 'dark', toggle(button) } */
export const useAppearance = () => use(AppearanceContext);
