/**
 * Zauq admin design tokens: liquid glass.
 *
 * The values live in design/glass.css as CSS variables, once for light and once
 * for dark; these names point at them, so nothing in the pages has to know which
 * appearance is on. Don't put fixed colours in a page: use a token, or `tones`
 * for the coloured chips, icons and banners.
 *
 * Surfaces, in order of height: `glass.well` (set into a card), `glass.card`
 * (content), `glass.bar` (sidebar, top bar, save bar: things that content slides
 * under), `glass.thick` (menus, dialogs), `glass.smoke` (tooltips, toasts).
 */

export const color = {
  accent: 'var(--accent)',
  ink: 'var(--label)',
  inkMuted: 'var(--label2)',
  inkFaint: 'var(--label3)',
  line: 'var(--sep)',
  hover: 'var(--hover)',
  pick: 'var(--pick)',
  tile: 'var(--tile)',
  frame: '#141414', // the shop's black frame, the same in both appearances
  mat: '#fbfaf6',
};

/** A tinted fill, the ink that reads on it, and the bright dot of the same colour. */
const tone = (name, dot) => ({ ink: `var(--${name}-ink)`, tint: `var(--${name}-tint)`, dot });
export const tones = {
  olive: tone('olive', '#8aa34a'),
  terra: tone('terra', '#d77a4e'),
  brass: tone('brass', '#c9a45c'),
  orange: tone('orange', '#ff9500'),
  blue: tone('blue', '#007aff'),
  purple: tone('purple', '#af52de'),
  indigo: tone('indigo', '#5856d6'),
  green: tone('green', '#34c759'),
  red: tone('red', '#ff3b30'),
  gray: tone('gray', '#8e8e93'),
};

export const radius = { xs: 10, sm: 12, md: 16, lg: 22, xl: 26 };

export const motion = {
  fast: '200ms',
  base: '300ms',
  slow: '600ms',
  ease: 'var(--smooth)',
  spring: 'var(--spring)',
};
export const transition = (...props) => props.map((p) => `${p} ${motion.base} ${motion.ease}`).join(', ');

const blur = (px) => ({ WebkitBackdropFilter: `blur(${px}px) saturate(190%)`, backdropFilter: `blur(${px}px) saturate(190%)` });

/**
 * The edge of the glass: a bright rim that catches the pointer's light, and a
 * soft glow under the content. The light follows --lx/--ly (see appearance.jsx).
 */
const edge = {
  position: 'relative',
  isolation: 'isolate',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    padding: '1px',
    pointerEvents: 'none',
    backgroundImage: 'radial-gradient(240px circle at var(--lx, -999px) var(--ly, -999px), var(--rim-light), transparent 70%), var(--rim)',
    backgroundAttachment: 'fixed, scroll',
    WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    pointerEvents: 'none',
    zIndex: -1,
    background: 'radial-gradient(420px circle at var(--lx, -999px) var(--ly, -999px), var(--glow), transparent 62%) fixed',
  },
};

/** Glass surfaces. Spread into `sx`. */
export const glass = {
  // Only the soft background is ever behind a card, and that is already a blur:
  // lifting its colour looks the same as blurring it and costs far less to draw.
  card: { ...edge, background: 'var(--glass)', WebkitBackdropFilter: 'saturate(190%)', backdropFilter: 'saturate(190%)', boxShadow: 'var(--glass-shadow)' },
  bar: { ...edge, background: 'var(--bar)', ...blur(30), boxShadow: 'var(--glass-shadow)' },
  thick: { background: 'var(--thick)', ...blur(40), boxShadow: 'var(--thick-shadow)' },
  smoke: { background: 'var(--smoke)', ...blur(24), color: '#fff', boxShadow: 'var(--smoke-shadow)' },
  well: { background: 'var(--well)', boxShadow: 'var(--well-shadow)' },
};

/** The avatar gradients. The name picks one, so a person always has the same colour. */
const AVATARS = ['#8aa34a, #4b5a26', '#6aa2e8, #2f6fc0', '#c58ae0, #8d4bb3', '#8f8ee6, #5452c4', '#e8a17a, #b0532c', '#4fb7a8, #22766b'];
export const avatarFill = (name = '') => {
  let n = 0;
  for (const ch of String(name)) n = (n * 31 + ch.codePointAt(0)) >>> 0;
  return `linear-gradient(180deg, ${AVATARS[n % AVATARS.length]})`;
};

const SYSTEM = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif";
export const font = {
  display: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, system-ui, sans-serif",
  body: SYSTEM,
  mono: "ui-monospace, 'SF Mono', 'Cascadia Mono', Menlo, Consolas, monospace",
};
