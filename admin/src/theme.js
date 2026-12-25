import { createTheme } from '@mui/material/styles';
import { createElement } from 'react';
import { color, font, glass, motion, radius, tones, transition } from './design/tokens.js';

/**
 * The MUI theme for one appearance. Only the palette differs between light and
 * dark (MUI needs real colour values there); everything else reads the CSS
 * variables in design/glass.css and follows the appearance by itself.
 */
const PALETTES = {
  light: {
    primary: { main: '#4b5a26', dark: '#36421a', light: '#8aa34a', contrastText: '#ffffff' },
    secondary: { main: '#a84f28', dark: '#8c3f1d', contrastText: '#ffffff' },
    success: { main: '#1a7031', dark: '#14592a', contrastText: '#ffffff' },
    warning: { main: '#b85c0c', dark: '#8f4400', contrastText: '#ffffff' },
    error: { main: '#b3141a', dark: '#8f1015', contrastText: '#ffffff' },
    info: { main: '#0a57ad', dark: '#0a4a8f', contrastText: '#ffffff' },
    background: { default: '#e9ebef', paper: '#f8f8fa' },
    text: { primary: '#1d1d1f', secondary: '#56575c', disabled: '#6b6c71' },
    divider: 'rgba(60, 60, 67, 0.13)',
  },
  dark: {
    primary: { main: '#b5cf6a', dark: '#cbe08d', light: '#d3e69c', contrastText: '#14180a' },
    secondary: { main: '#ff9f6e', dark: '#ffb48c', contrastText: '#1f0f06' },
    success: { main: '#62d87e', dark: '#7fe39a', contrastText: '#06170b' },
    warning: { main: '#ffb340', dark: '#ffc266', contrastText: '#1d1202' },
    error: { main: '#ff7a70', dark: '#ff8f87', contrastText: '#1f0605' },
    info: { main: '#70b4ff', dark: '#8cc4ff', contrastText: '#04111f' },
    background: { default: '#0e0f13', paper: '#2b2d34' },
    text: { primary: '#f5f5f7', secondary: '#aeaeb2', disabled: '#98989d' },
    divider: 'rgba(255, 255, 255, 0.1)',
  },
};

/** Filled buttons: a colour that white text reads on, the same in both appearances. */
const FILL = {
  primary: 'var(--olive-fill)',
  secondary: 'linear-gradient(180deg, #c4683c, #9c4622)',
  success: 'linear-gradient(180deg, #2f8f49, #1d6f33)',
  warning: 'linear-gradient(180deg, #c4661a, #9c4c08)',
  error: 'linear-gradient(180deg, #d8323a, #b3141a)',
  info: 'linear-gradient(180deg, #2f7fe0, #0a57ad)',
};
const TONE = { primary: tones.olive, secondary: tones.terra, success: tones.green, warning: tones.orange, error: tones.red, info: tones.blue };

const check = (on) => createElement('span', { className: `zq-check${on ? ' on' : ''}` });
const banner = (tone) => ({ backgroundColor: tone.tint, color: color.ink, '& .MuiAlert-icon': { color: tone.ink } });

export const makeTheme = (mode) =>
  createTheme({
    palette: { mode, ...PALETTES[mode] },
    shape: { borderRadius: radius.sm },
    typography: {
      fontFamily: font.body,
      h1: { fontFamily: font.display, fontWeight: 700, fontSize: '2.1rem', lineHeight: 1.15, letterSpacing: '-0.025em' },
      h2: { fontFamily: font.display, fontWeight: 700, fontSize: '1.4rem', lineHeight: 1.2, letterSpacing: '-0.022em' },
      h3: { fontFamily: font.display, fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.3, letterSpacing: '-0.02em' },
      h4: { fontWeight: 650, fontSize: '0.97rem', letterSpacing: '-0.012em' },
      body1: { fontSize: '0.94rem', lineHeight: 1.5, letterSpacing: '-0.01em' },
      body2: { fontSize: '0.86rem', lineHeight: 1.5, letterSpacing: '-0.006em' },
      caption: { fontSize: '0.79rem', lineHeight: 1.45, letterSpacing: '-0.003em' },
      overline: { fontSize: '0.81rem', fontWeight: 600, letterSpacing: 0, lineHeight: 1.5, textTransform: 'none' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.01em' },
    },
    transitions: { easing: { easeInOut: 'cubic-bezier(.22,1,.36,1)', easeOut: 'cubic-bezier(.22,1,.36,1)' } },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { backgroundColor: 'var(--page)', scrollBehavior: 'smooth' },
          body: { backgroundColor: 'transparent', minHeight: '100dvh', fontFeatureSettings: '"cv11", "ss01"', WebkitFontSmoothing: 'antialiased' },
          '::selection': { backgroundColor: 'color-mix(in srgb, var(--accent) 32%, transparent)' },
          // Numbers line up in tables and stat cards.
          'td, .tabular': { fontVariantNumeric: 'tabular-nums' },
          '*': { scrollbarWidth: 'thin', scrollbarColor: 'var(--scroll) transparent' },
        },
      },

      // ---------- Surfaces ----------
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' }, rounded: { borderRadius: radius.lg } },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { ...glass.card, borderRadius: radius.xl, overflow: 'visible', transition: `transform .55s ${motion.spring}, box-shadow .4s ${motion.ease}, opacity ${motion.base}` } },
      },
      MuiPopover: { styleOverrides: { paper: { ...glass.thick, borderRadius: radius.md, marginTop: 6, animation: `zq-pop .5s ${motion.spring} backwards` } } },
      MuiMenu: {
        styleOverrides: {
          paper: { ...glass.thick, borderRadius: 18, marginTop: 6 },
          list: { padding: 6 },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: radius.xs,
            margin: '1px 0',
            minHeight: 38,
            fontSize: '0.9rem',
            transition: transition('background-color'),
            '&:hover, &.Mui-focusVisible': { backgroundColor: color.pick },
            '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': { backgroundColor: color.pick, color: color.accent, fontWeight: 600 },
          },
        },
      },
      MuiListItemIcon: { styleOverrides: { root: { color: 'inherit' } } },
      MuiAutocomplete: { styleOverrides: { paper: { ...glass.thick, borderRadius: 18, marginTop: 6 }, listbox: { padding: 6 }, option: { borderRadius: radius.xs } } },
      MuiDialog: {
        styleOverrides: {
          paper: { ...glass.thick, borderRadius: 28, animation: `zq-dialog .6s ${motion.spring} backwards` },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: 'var(--scrim)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' } },
        },
      },
      MuiDialogTitle: { styleOverrides: { root: { fontFamily: font.display, fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.022em', paddingTop: 24 } } },
      MuiDialogContentText: { styleOverrides: { root: { color: color.inkMuted } } },
      MuiDialogActions: { styleOverrides: { root: { padding: '14px 24px 22px', gap: 6 } } },
      MuiDrawer: { styleOverrides: { paper: { background: 'transparent', border: 0, boxShadow: 'none' } } },
      MuiAccordion: {
        defaultProps: { disableGutters: true, elevation: 0 },
        styleOverrides: {
          root: {
            ...glass.card,
            borderRadius: `${radius.lg}px !important`,
            marginBottom: 10,
            // MUI draws a divider with ::before and hides it on the first and open items; here it is the glass rim.
            '&::before': { ...glass.card['&::before'], height: 'auto', opacity: 1, backgroundColor: 'transparent', transition: 'none' },
            '&:first-of-type::before': { display: 'block' },
            '&.Mui-expanded::before': { opacity: 1 },
          },
        },
      },
      MuiAccordionSummary: { styleOverrides: { root: { borderRadius: radius.lg, minHeight: 60 } } },
      MuiTooltip: {
        defaultProps: { arrow: false, enterDelay: 350 },
        styleOverrides: { tooltip: { ...glass.smoke, borderRadius: radius.xs, fontSize: '0.78rem', fontWeight: 600, padding: '6px 10px' } },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 18, alignItems: 'flex-start', padding: '9px 16px', fontSize: '0.88rem', lineHeight: 1.5, border: 0 },
          message: { padding: '4px 0' },
          icon: { padding: '5px 0' },
          standard: {
            variants: [
              { props: { severity: 'success' }, style: banner(tones.green) },
              { props: { severity: 'info' }, style: banner(tones.blue) },
              { props: { severity: 'warning' }, style: banner(tones.orange) },
              { props: { severity: 'error' }, style: banner(tones.red) },
            ],
          },
        },
      },

      // ---------- Actions ----------
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 999,
            paddingInline: 17,
            minHeight: 38,
            fontSize: '0.88rem',
            whiteSpace: 'nowrap',
            transition: `transform .5s ${motion.spring}, box-shadow ${motion.base} ${motion.ease}, background-color ${motion.base} ${motion.ease}, filter ${motion.base}, opacity ${motion.base}`,
            '&:active': { transform: 'scale(0.95)' },
            '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
            '&.Mui-disabled': { opacity: 0.45 },
          },
          sizeSmall: { minHeight: 32, paddingInline: 13, fontSize: '0.82rem' },
          sizeLarge: { minHeight: 48, paddingInline: 24, fontSize: '1rem' },
          contained: ({ ownerState }) => ({
            color: '#fff',
            background: FILL[ownerState.color] ?? FILL.primary,
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,.28), inset 0 -1px 0 rgba(0,0,0,.15), 0 8px 18px -8px rgba(0,0,0,.45)',
            '&:hover': { background: FILL[ownerState.color] ?? FILL.primary, filter: 'brightness(1.08)', transform: 'translateY(-1px)' },
            '&:active': { transform: 'scale(0.95)' },
            '&.Mui-disabled': { color: '#fff' },
          }),
          outlined: ({ ownerState }) => {
            const tone = ownerState.color === 'error' ? tones.red : null;
            const plain = { background: 'var(--button)', boxShadow: 'var(--button-shadow)', color: ownerState.color && !['inherit', 'primary'].includes(ownerState.color) ? TONE[ownerState.color]?.ink : color.ink };
            const danger = { background: tone?.tint, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tone?.dot} 35%, transparent)`, color: tone?.ink };
            return {
              border: 0,
              ...(tone ? danger : plain),
              '&:hover': { border: 0, transform: 'translateY(-1px)', ...(tone ? { background: tone.tint, filter: 'brightness(1.15)' } : { background: 'var(--button-hover)' }) },
              '&:active': { transform: 'scale(0.95)' },
              '&.Mui-disabled': { border: 0, color: color.ink },
            };
          },
          text: ({ ownerState }) => ({
            color: ownerState.color === 'inherit' ? 'inherit' : (TONE[ownerState.color] ?? tones.olive).ink,
            '&:hover': { backgroundColor: (TONE[ownerState.color] ?? tones.olive).tint },
          }),
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: color.ink,
            transition: `background-color ${motion.base} ${motion.ease}, color ${motion.base}, transform .45s ${motion.spring}`,
            '&:hover': { backgroundColor: 'var(--icon-hover)' },
            '&:active': { transform: 'scale(0.9)' },
            '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
            '&.Mui-disabled': { color: color.inkFaint, opacity: 0.45 },
          },
          colorError: { color: tones.red.ink, '&:hover': { backgroundColor: tones.red.tint } },
        },
      },
      // Tabs are a segmented control: the indicator is the thumb that springs between them.
      MuiTabs: {
        styleOverrides: {
          root: { minHeight: 40, padding: 3, borderRadius: 999, backgroundColor: 'var(--seg)', width: 'fit-content', maxWidth: '100%' },
          indicator: { height: '100%', bottom: 0, borderRadius: 999, background: 'var(--thumb)', boxShadow: 'var(--thumb-shadow)', zIndex: 0, transition: `left .6s ${motion.spring}, width .6s ${motion.spring}` },
          scrollButtons: { borderRadius: 999, width: 30, '&.Mui-disabled': { opacity: 0.25 } },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            zIndex: 1,
            minHeight: 34,
            minWidth: 0,
            padding: '0 14px',
            fontWeight: 600,
            fontSize: '0.84rem',
            borderRadius: 999,
            color: color.inkMuted,
            transition: transition('color'),
            '&:hover': { color: color.ink },
            '&.Mui-selected': { color: color.ink },
            '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
          },
        },
      },
      MuiPaginationItem: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
            transition: `background-color ${motion.base}, transform .45s ${motion.spring}`,
            '&:hover': { backgroundColor: 'var(--icon-hover)' },
            '&:active': { transform: 'scale(0.9)' },
            '&.Mui-selected, &.Mui-selected:hover': { background: 'var(--olive-fill)', color: '#fff' },
          },
        },
      },
      MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { fontWeight: 600 } } },

      // ---------- Inputs: the label sits above a soft well ----------
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiInputLabel: {
        defaultProps: { shrink: true },
        styleOverrides: {
          root: {
            position: 'static',
            transform: 'none',
            maxWidth: 'none',
            marginBottom: 6,
            fontSize: '0.81rem',
            fontWeight: 600,
            lineHeight: 1.45,
            color: color.inkMuted,
            pointerEvents: 'auto',
            '&.Mui-focused': { color: color.inkMuted },
            '&.Mui-error': { color: tones.red.ink },
          },
        },
      },
      MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2, marginRight: 2, marginTop: 6, fontSize: '0.78rem', color: color.inkMuted, '&.Mui-error': { color: tones.red.ink } } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: 'var(--input)',
            boxShadow: 'var(--input-ring)',
            transition: transition('background-color', 'box-shadow'),
            borderRadius: 13,
            minHeight: 42,
            '& .MuiOutlinedInput-notchedOutline': { border: 0 },
            '&:hover:not(.Mui-disabled)': { boxShadow: 'var(--input-ring-hover)' },
            '&.Mui-focused, &.Mui-focused:hover:not(.Mui-disabled)': { backgroundColor: 'var(--input-focus)', boxShadow: 'var(--input-ring-focus)' },
            '&.Mui-error, &.Mui-error:hover:not(.Mui-disabled)': { boxShadow: 'var(--input-ring-error)' },
            '&.Mui-disabled': { opacity: 0.55 },
            '&.MuiInputBase-multiline': { paddingBlock: 10 },
          },
          input: {
            '&::placeholder': { color: color.inkFaint, opacity: 1 },
            // The browser's own fill colour would hide the glass (and the text, in dark).
            '&:-webkit-autofill': { WebkitTextFillColor: color.ink, caretColor: color.ink, transition: 'background-color 99999s', borderRadius: 13 },
          },
        },
      },
      MuiInputAdornment: { styleOverrides: { root: { color: color.inkMuted } } },
      MuiSwitch: {
        styleOverrides: {
          root: {
            width: 51,
            height: 31,
            padding: 0,
            margin: 6,
            '&:active .MuiSwitch-thumb': { width: 33 },
            '&:active .MuiSwitch-switchBase.Mui-checked': { transform: 'translateX(14px)' },
          },
          switchBase: {
            padding: 2,
            transition: `transform .5s ${motion.spring}`,
            '&:hover': { backgroundColor: 'transparent' },
            '&.Mui-checked': { transform: 'translateX(20px)', color: '#fff', '&:hover': { backgroundColor: 'transparent' }, '& + .MuiSwitch-track': { backgroundColor: 'var(--switch-on)', opacity: 1 } },
            '&.Mui-disabled + .MuiSwitch-track': { opacity: 0.45 },
            '&.Mui-focusVisible + .MuiSwitch-track': { boxShadow: 'var(--focus)' },
          },
          thumb: { width: 27, height: 27, borderRadius: 999, color: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,.15), 0 3px 1px rgba(0,0,0,.06)', transition: `width ${motion.base} ${motion.ease}` },
          track: { borderRadius: 999, backgroundColor: 'var(--switch)', opacity: 1, transition: `background-color .35s ${motion.ease}` },
        },
      },
      MuiCheckbox: {
        defaultProps: { icon: check(false), checkedIcon: check(true) },
        styleOverrides: { root: { '&:hover': { backgroundColor: 'transparent' }, '&.Mui-focusVisible .zq-check': { boxShadow: 'var(--focus)' }, '&.Mui-disabled': { opacity: 0.45 } } },
      },
      MuiFormControlLabel: { styleOverrides: { label: { fontSize: '0.9rem' } } },
      MuiRating: { styleOverrides: { root: { color: '#ffb340' }, iconEmpty: { color: color.inkFaint, opacity: 0.6 } } },

      // ---------- Data display ----------
      MuiTableContainer: { styleOverrides: { root: { borderRadius: radius.md } } },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${color.line}`, paddingTop: 12, paddingBottom: 12, fontSize: '0.88rem', letterSpacing: '-0.008em' },
          head: { fontWeight: 600, color: color.inkMuted, fontSize: '0.78rem', whiteSpace: 'nowrap', paddingTop: 10, paddingBottom: 10, backgroundColor: 'transparent' },
          stickyHeader: { background: 'var(--thick)', backdropFilter: 'blur(12px)' },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '& > td': { transition: transition('background-color') },
            '&.MuiTableRow-hover:hover': { backgroundColor: 'transparent' },
            '&.MuiTableRow-hover:hover > td': { backgroundColor: color.hover },
            '& > td:first-of-type': { borderTopLeftRadius: 14, borderBottomLeftRadius: 14 },
            '& > td:last-of-type': { borderTopRightRadius: 14, borderBottomRightRadius: 14 },
            '&:last-child td': { borderBottom: 0 },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: ({ ownerState }) => {
            const named = TONE[ownerState.color];
            const base = { borderRadius: 999, fontWeight: 600, fontSize: '0.78rem', letterSpacing: '-0.005em', border: 0 };
            // A chip to press is a choice: filled when it is the one chosen.
            if (ownerState.onClick) {
              const on = Boolean(named);
              return {
                ...base,
                transition: `background-color ${motion.base}, color ${motion.base}, box-shadow ${motion.base}, transform .45s ${motion.spring}`,
                color: on ? '#fff' : color.ink,
                background: on ? 'var(--olive-fill)' : 'var(--input)',
                boxShadow: on ? '0 6px 14px -6px rgba(0,0,0,.45)' : 'var(--input-ring)',
                '&:hover': { background: on ? 'var(--olive-fill)' : 'var(--icon-hover)' },
                '&:active': { transform: 'scale(0.94)' },
                '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
              };
            }
            const tone = named ?? tones.gray;
            const dot = named && !ownerState.icon ? { '&::before': { content: '""', flex: 'none', width: 6, height: 6, marginLeft: 10, marginRight: -4, borderRadius: '50%', backgroundColor: tone.dot } } : {};
            return { ...base, color: tone.ink, backgroundColor: tone.tint, ...dot };
          },
          sizeSmall: { height: 24 },
          label: { paddingInline: 10 },
          icon: { color: 'inherit', marginLeft: 8, marginRight: -5, fontSize: 15 },
        },
      },
      MuiAvatar: { styleOverrides: { root: { fontWeight: 700, color: '#fff', letterSpacing: 0 } } },
      MuiBadge: { styleOverrides: { badge: { fontWeight: 700, color: '#fff', backgroundColor: '#d70015', boxShadow: '0 0 0 2px var(--badge-ring)' } } },
      MuiLinearProgress: { styleOverrides: { root: { borderRadius: 999, height: 8, backgroundColor: 'var(--track)' }, bar: { borderRadius: 999, background: 'var(--meter)' } } },
      MuiSkeleton: {
        defaultProps: { animation: false },
        styleOverrides: { root: { background: 'var(--shimmer)', backgroundSize: '300% 100%', animation: 'zq-shimmer 1.6s ease-in-out infinite', borderRadius: radius.xs }, rounded: { borderRadius: radius.lg } },
      },
      MuiDivider: { styleOverrides: { root: { borderColor: color.line } } },
      MuiListItemButton: { styleOverrides: { root: { borderRadius: radius.sm, transition: transition('background-color', 'color'), '&:hover': { backgroundColor: color.hover } } } },
      MuiCircularProgress: { defaultProps: { thickness: 4.5 } },
    },
  });
