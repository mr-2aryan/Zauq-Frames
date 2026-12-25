import FilterFramesOutlinedIcon from '@mui/icons-material/FilterFramesOutlined';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import { Avatar, Box, Button, ButtonBase, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import { useLayoutEffect, useRef, useState } from 'react';
import { avatarFill, color, font, glass, motion, radius, tones } from '../design/tokens.js';
import { ORDER_STATUS } from '../lib/format.js';

/** The title row of a page, with optional actions on the right. */
export function PageHeader({ title, subtitle, actions, eyebrow }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: { xs: 2.5, md: 3 }, px: 0.75, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', animation: `zq-rise .9s ${motion.ease} backwards` }}>
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography variant="overline" sx={{ color: tones.terra.ink, display: 'block', mb: 0.5 }}>
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography component="div" color="textSecondary" sx={{ mt: 0.75, maxWidth: 680 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1, flex: { sm: 'none' }, maxWidth: '100%', alignItems: 'flex-end' }}>
          {actions}
        </Stack>
      )}
    </Stack>
  );
}

/** A glass card with an optional heading. */
export function Section({ title, subtitle, action, children, sx, contentSx }) {
  return (
    <Card sx={sx}>
      <CardContent sx={{ p: { xs: 2, sm: 2.75 }, '&:last-child': { pb: { xs: 2, sm: 2.75 } }, ...contentSx }}>
        {(title || action) && (
          <Stack direction="row" sx={{ mb: 2, alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ minWidth: 0 }}>
              {title && <Typography variant="h3">{title}</Typography>}
              {subtitle && (
                <Typography variant="body2" color="textSecondary" sx={{ mt: 0.25 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {action}
          </Stack>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

/**
 * A segmented control: a few choices in a capsule, with a thumb that springs to
 * the chosen one. `options` are [value, label] pairs.
 */
export function Segmented({ value, onChange, options, label, fullWidth = false, sx }) {
  const track = useRef(null);
  const [thumb, setThumb] = useState(null);

  // The thumb takes the chosen button's own place and width, so labels can be any length.
  useLayoutEffect(() => {
    const el = track.current;
    const place = () => {
      const on = el?.querySelector('[aria-pressed="true"]');
      setThumb(on ? { x: on.offsetLeft, width: on.offsetWidth } : null);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(el);
    return () => watch.disconnect();
  }, [value, options.length]);

  return (
    <Box sx={{ maxWidth: '100%', overflowX: 'auto', scrollbarWidth: 'none', borderRadius: 99, ...sx }}>
      <Box ref={track} role="group" aria-label={label} sx={{ position: 'relative', display: fullWidth ? 'flex' : 'inline-flex', p: '3px', borderRadius: 99, bgcolor: 'var(--seg)' }}>
        {thumb && (
          <Box
            aria-hidden="true"
            sx={{ position: 'absolute', top: 3, bottom: 3, left: 0, borderRadius: 99, background: 'var(--thumb)', boxShadow: 'var(--thumb-shadow)', transition: `transform .6s ${motion.spring}, width .6s ${motion.spring}` }}
            style={{ width: thumb.width, transform: `translateX(${thumb.x}px)` }}
          />
        )}
        {options.map(([key, text]) => {
          const on = key === value;
          return (
            <ButtonBase
              key={key}
              aria-pressed={on}
              onClick={() => !on && onChange(key)}
              sx={{ position: 'relative', flex: fullWidth ? '1 1 0' : 'none', height: 34, px: 1.75, borderRadius: 99, fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap', color: on ? color.ink : color.inkMuted, transition: `color ${motion.base}`, '&:hover': { color: color.ink }, '&.Mui-focusVisible': { boxShadow: 'var(--focus)' } }}
            >
              {text}
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}

/** A tab's name with how many things are in it. */
export function TabLabel({ label, count }) {
  return (
    <Stack component="span" direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
      <span>{label}</span>
      {count != null && (
        <Box component="span" className="tabular" sx={{ fontSize: 12, color: color.inkFaint }}>
          {count}
        </Box>
      )}
    </Stack>
  );
}

const STATUS_TONE = { pending: tones.orange, confirmed: tones.blue, in_production: tones.purple, shipped: tones.indigo, delivered: tones.green, cancelled: tones.gray };

/** An order status, as a tinted chip with a coloured dot. */
export function StatusChip({ status, size = 'small' }) {
  const tone = STATUS_TONE[status] ?? tones.gray;
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, height: size === 'small' ? 24 : 28, px: size === 'small' ? 1.25 : 1.5, borderRadius: 99, fontSize: size === 'small' ? 12.5 : 13.5, fontWeight: 600, whiteSpace: 'nowrap', color: tone.ink, bgcolor: tone.tint, flex: 'none' }}>
      <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: tone.dot }} />
      {ORDER_STATUS[status]?.label ?? status}
    </Box>
  );
}

/** A person's initials on a colour that stays theirs. */
export function Person({ name, size = 36, sx }) {
  const initials = String(name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? '')
    .join('')
    .toUpperCase();
  return (
    <Avatar aria-hidden="true" sx={{ width: size, height: size, flex: 'none', fontSize: size * 0.36, background: avatarFill(name), ...sx }}>
      {initials || '?'}
    </Avatar>
  );
}

/** An icon (or a figure) on a tinted tile. */
export function IconTile({ tone = 'olive', size = 36, children, sx }) {
  const { ink, tint } = tones[tone] ?? tones.olive;
  return (
    <Box className="tabular" sx={{ minWidth: size, height: size, flex: 'none', borderRadius: `${Math.round(size * 0.3)}px`, display: 'grid', placeItems: 'center', bgcolor: tint, color: ink, ...sx }}>
      {children}
    </Box>
  );
}

/** Shimmering placeholders while something loads (the shape of a page of cards). */
export function Loading({ label = 'Loading…', rows = 3 }) {
  return (
    <Stack spacing={2} aria-busy="true" aria-label={label} sx={{ py: 1 }}>
      {Array.from({ length: rows }, (_, i) => (
        <Box key={i} sx={{ p: { xs: 2, sm: 2.75 }, borderRadius: `${radius.lg}px`, ...glass.well }}>
          <Skeleton width="32%" height={22} />
          <Skeleton width="88%" height={16} sx={{ mt: 1.5 }} />
          <Skeleton width="72%" height={16} />
          <Skeleton width="54%" height={16} />
        </Box>
      ))}
    </Stack>
  );
}

/** What a page looks like while its code loads. */
export function PageSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Loading the page">
      <Skeleton width={240} height={44} />
      <Skeleton width={360} height={20} sx={{ mb: 3, maxWidth: '100%' }} />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, mb: 2 }}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={110} />
        ))}
      </Box>
      <Skeleton variant="rounded" height={320} />
    </Box>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <Card sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
      <IconTile tone="red" size={52} sx={{ width: 52, mx: 'auto', mb: 1.5 }}>
        <ReportGmailerrorredIcon />
      </IconTile>
      <Typography variant="h3">That didn’t load</Typography>
      <Typography color="textSecondary" sx={{ mt: 0.5, mb: onRetry ? 2 : 0 }}>
        {error?.message ?? 'Something went wrong.'}
      </Typography>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Card>
  );
}

export function EmptyState({ title, text, action, icon: Icon = FilterFramesOutlinedIcon }) {
  return (
    <Stack spacing={1} sx={{ py: 6, px: 2, alignItems: 'center', textAlign: 'center', color: 'text.secondary' }}>
      <Box sx={{ width: 56, height: 56, mb: 0.5, borderRadius: '18px', display: 'grid', placeItems: 'center', bgcolor: color.tile, boxShadow: '0 10px 24px -12px rgba(0,0,0,.4), var(--well-shadow)', color: color.accent }}>
        <Icon />
      </Box>
      <Typography variant="h3" color="textPrimary">
        {title}
      </Typography>
      {text && (
        <Typography variant="body2" sx={{ maxWidth: 420 }}>
          {text}
        </Typography>
      )}
      {action && <Box sx={{ pt: 1 }}>{action}</Box>}
    </Stack>
  );
}

/** Shows loading / error states, then `children(data)`. */
export function Loader({ query, children, label }) {
  if (query.error && !query.data) return <ErrorState error={query.error} onRetry={query.reload} />;
  if (!query.data) return <Loading label={label} />;
  return children(query.data);
}

/** Frame colours other than black, as the shop's custom frame builder shows them. */
const FRAME_FACES = {
  'dark brown': 'linear-gradient(135deg, #6b4227 0%, #3b2112 45%, #5a351e 70%, #2f190d 100%)',
  'golden gloss': 'linear-gradient(135deg, #cfa856 0%, #bd9140 38%, #cda654 56%, #b78a3a 80%, #a97d31 100%)',
};

/** A small framed picture, the way the shop shows a piece (in its frame colour, optional white mat). */
export function Framed({ src, size = 44, mat = false, landscape = false, finish }) {
  const w = landscape ? size * 1.25 : size;
  const h = landscape ? size : size * 1.25;
  return (
    <Box sx={{ width: w, height: h, flex: 'none', background: FRAME_FACES[finish] ?? color.frame, p: size > 50 ? '4px' : '3px', borderRadius: '3px', boxShadow: '0 6px 14px -6px rgba(0,0,0,.55), 0 0 0 .5px rgba(255,255,255,.12)' }}>
      <Box sx={{ width: '100%', height: '100%', bgcolor: color.mat, p: mat ? '4px' : 0 }}>
        {src ? <Box component="img" src={src} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
      </Box>
    </Box>
  );
}

/** A big number with a label, for dashboards and summaries. */
export function Stat({ label, value, hint, icon: Icon, tone = 'olive' }) {
  return (
    <Card sx={{ p: 2.25, height: '100%', '&:hover': { transform: 'translateY(-3px)' } }}>
      <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
          {label}
        </Typography>
        {Icon && (
          <IconTile tone={tone}>
            <Icon sx={{ fontSize: 19 }} />
          </IconTile>
        )}
      </Stack>
      <Typography className="tabular" sx={{ fontFamily: font.display, fontWeight: 700, fontSize: { xs: 24, sm: 30 }, letterSpacing: '-0.03em', lineHeight: 1.2, mt: 0.5 }}>
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5 }}>
          {hint}
        </Typography>
      )}
    </Card>
  );
}

/** The capsule of glass that stays at the bottom of a form, ringed when there is something to save. */
export function SaveBar({ dirty, note, children }) {
  return (
    <Box
      sx={{
        ...glass.bar,
        position: 'sticky',
        bottom: { xs: 8, sm: 16 },
        zIndex: 5,
        mt: 3,
        pl: 2.75,
        pr: 1.25,
        py: 1.25,
        borderRadius: { xs: `${radius.lg}px`, sm: '99px' },
        boxShadow: dirty ? 'var(--glass-shadow), 0 0 0 1.5px color-mix(in srgb, var(--accent) 50%, transparent)' : 'var(--glass-shadow)',
        transition: `box-shadow .4s ${motion.ease}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', flex: 'none', bgcolor: dirty ? tones.orange.dot : tones.green.dot, transition: `background-color ${motion.base}` }} />
        <Typography variant="body2" sx={{ fontWeight: 600, color: dirty ? 'text.primary' : 'text.secondary' }}>
          {note}
        </Typography>
      </Stack>
      <Stack direction="row" spacing={1}>
        {children}
      </Stack>
    </Box>
  );
}
