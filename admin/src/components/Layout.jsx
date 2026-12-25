import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Badge, Box, ButtonBase, Divider, Drawer, IconButton, ListItemIcon, Menu, MenuItem, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAppearance } from '../appearance.jsx';
import { useAuth } from '../auth.jsx';
import { color, font, glass, motion, radius, tones } from '../design/tokens.js';
import { api } from '../lib/api.js';
import { ago, money, SHOP_URL } from '../lib/format.js';
import { NAV, NAV_ITEMS } from '../nav.js';
import { CommandPalette } from './CommandPalette.jsx';
import { BellIcon, LockIcon, MenuIcon, SearchIcon, ShopIcon, SignOutIcon } from './icons.jsx';
import { PageSkeleton, Person } from './ui.jsx';

const SIDEBAR = 248;
const GAP = 12;
const SEEN_KEY = 'zauq-admin:orders-seen-at';

/** Order, message and review counts for the sidebar, and the latest orders for the bell; refreshed every minute and on focus. */
function useLiveCounts() {
  const [state, setState] = useState({ counts: {}, latest: [] });
  useEffect(() => {
    let live = true;
    const load = () =>
      Promise.all([api('/dashboard/counts').catch(() => null), api('/dashboard/latest-orders').catch(() => null)]).then(([counts, latest]) => {
        if (live) setState((s) => ({ counts: counts ?? s.counts, latest: latest?.items ?? s.latest }));
      });
    load();
    const timer = setInterval(load, 60_000);
    window.addEventListener('focus', load);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, []);
  return state;
}

function Logo() {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
      <Box sx={{ width: 34, height: 34, borderRadius: '10px', display: 'grid', placeItems: 'center', background: 'linear-gradient(180deg, #617534, #3f4c1d)', color: '#fff', fontWeight: 800, fontSize: 15, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.3), 0 6px 14px -6px rgba(63,76,29,.7)' }}>Z</Box>
      <Box sx={{ lineHeight: 1.2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.25, color: color.ink }}>Zauq Frames</Typography>
        <Typography sx={{ fontSize: 12, lineHeight: 1.3, color: color.inkMuted }}>Studio admin</Typography>
      </Box>
    </Stack>
  );
}

const navItem = {
  position: 'relative',
  zIndex: 1,
  width: '100%',
  height: 37,
  justifyContent: 'flex-start',
  gap: 1.4,
  px: 1.5,
  borderRadius: `${radius.sm}px`,
  color: color.inkMuted,
  fontFamily: 'inherit',
  fontSize: 14.5,
  fontWeight: 500,
  letterSpacing: '-0.01em',
  transition: `color ${motion.base}, background-color ${motion.base}`,
  '&:hover': { color: color.ink, backgroundColor: 'var(--hover-soft)' },
  '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
  '&.active': { color: color.ink, fontWeight: 600, backgroundColor: 'transparent', '& .nav-icon': { color: color.accent } },
};

function NavItem({ item, count, onNavigate }) {
  const Icon = item.icon;
  return (
    <ButtonBase component={NavLink} to={item.path} end={item.path === '/'} onClick={onNavigate} sx={navItem}>
      <Icon className="nav-icon" sx={{ fontSize: 19, transition: `color ${motion.base}` }} />
      <Box component="span" sx={{ flex: 1, textAlign: 'left' }}>
        {item.label}
      </Box>
      {count > 0 && (
        <Box component="span" className="tabular" sx={{ minWidth: 20, height: 20, px: 0.75, borderRadius: 99, display: 'grid', placeItems: 'center', fontSize: 11.5, fontWeight: 700, bgcolor: '#d70015', color: '#fff' }}>
          {count > 99 ? '99+' : count}
        </Box>
      )}
    </ButtonBase>
  );
}

/** The groups of pages, with a glass pill that springs to the page you're on. */
function Nav({ counts, onNavigate }) {
  const nav = useRef(null);
  const { pathname } = useLocation();
  const [pill, setPill] = useState(null);
  useLayoutEffect(() => {
    const on = nav.current?.querySelector('a.active');
    setPill(on ? { y: on.offsetTop, height: on.offsetHeight } : null);
  }, [pathname]);
  return (
    <Box ref={nav} component="nav" aria-label="Main" sx={{ position: 'relative' }}>
      {pill && (
        <Box
          aria-hidden="true"
          sx={{ position: 'absolute', left: 0, right: 0, top: 0, borderRadius: `${radius.sm}px`, background: 'var(--pill)', boxShadow: 'var(--pill-shadow)', transition: `transform .65s ${motion.spring}` }}
          style={{ height: pill.height, transform: `translateY(${pill.y}px)` }}
        />
      )}
      {NAV.map((section) => (
        <Box key={section.group} sx={{ '& + &': { mt: 1 } }}>
          <Typography sx={{ px: 1.5, pt: 0.75, pb: 0.25, fontSize: 11, lineHeight: '18px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: color.inkFaint }}>{section.group}</Typography>
          <Stack spacing={0.125}>
            {section.items.map((item) => (
              <NavItem key={item.path} item={item} count={item.badge ? counts[item.badge] : 0} onNavigate={onNavigate} />
            ))}
          </Stack>
        </Box>
      ))}
    </Box>
  );
}

function Sidebar({ counts, onNavigate }) {
  const { admin, logout } = useAuth();
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2.75, pt: 2.25, pb: 1.5 }}>
        <Link to="/" onClick={onNavigate} style={{ textDecoration: 'none' }} aria-label="Zauq Frames, dashboard">
          <Logo />
        </Link>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 1.5, pb: 1.5 }}>
        <Nav counts={counts} onNavigate={onNavigate} />
      </Box>
      <Box sx={{ mx: 1.5, py: 1.25, borderTop: `1px solid ${color.line}` }}>
        <ButtonBase component="a" href={SHOP_URL} target="_blank" rel="noopener" sx={navItem}>
          <ShopIcon sx={{ fontSize: 19 }} /> View the shop
        </ButtonBase>
        <Stack direction="row" spacing={1.25} sx={{ mt: 0.75, p: 1.25, borderRadius: `${radius.md}px`, alignItems: 'center', ...glass.well }}>
          <Person name={admin?.name} size={34} sx={{ boxShadow: 'var(--avatar-ring)' }} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap sx={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.3 }}>
              {admin?.name}
            </Typography>
            <Typography noWrap sx={{ fontSize: 12, lineHeight: 1.35, color: color.inkMuted }}>
              {admin?.email}
            </Typography>
          </Box>
          <Tooltip title="Sign out">
            <IconButton size="small" onClick={() => logout()} aria-label="Sign out">
              <SignOutIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );
}

/** The moon and sun in the top bar: the new appearance spreads out from the button. */
export function AppearanceSwitch() {
  const { mode, toggle } = useAppearance();
  const label = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <Tooltip title={label}>
      <IconButton className="zq-theme" onClick={(e) => toggle(e.currentTarget)} aria-label={label} sx={{ width: 40, height: 40 }}>
        <svg className="moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
        <svg className="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
      </IconButton>
    </Tooltip>
  );
}

function OrderBell({ latest }) {
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const [seenAt, setSeenAt] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY) ?? new Date().toISOString();
    } catch {
      return new Date().toISOString();
    }
  });
  const unread = latest.filter((o) => o.createdAt > seenAt).length;
  const [openedAt, setOpenedAt] = useState(seenAt); // orders newer than the last look keep an orange dot while the list is open
  const open = (e) => {
    setAnchor(e.currentTarget);
    const now = new Date().toISOString();
    setOpenedAt(seenAt);
    setSeenAt(now);
    try {
      localStorage.setItem(SEEN_KEY, now);
    } catch {
      // A private window: the bell just counts from now.
    }
  };
  return (
    <>
      <Tooltip title="Latest orders">
        <IconButton onClick={open} aria-label={`${unread} new orders`}>
          <Badge badgeContent={unread} max={9}>
            <BellIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { width: 360, maxWidth: '92vw' } } }}>
        <Stack direction="row" sx={{ px: 1.5, pt: 0.75, pb: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h4">Latest orders</Typography>
          <Typography
            component={Link}
            to="/orders"
            onClick={() => setAnchor(null)}
            sx={{ fontSize: 13, fontWeight: 600, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            All orders
          </Typography>
        </Stack>
        {latest.length === 0 && (
          <Typography color="textSecondary" sx={{ px: 1.5, py: 2, fontSize: 14 }}>
            No orders yet.
          </Typography>
        )}
        {latest.slice(0, 8).map((o) => (
          <MenuItem
            key={o.id}
            onClick={() => {
              setAnchor(null);
              navigate(`/orders/${o.id}`);
            }}
          >
            <Box sx={{ width: 8, height: 8, mr: 1.5, borderRadius: '50%', flex: 'none', bgcolor: o.createdAt > openedAt ? tones.orange.dot : 'var(--track)' }} />
            <Stack sx={{ flex: 1, minWidth: 0, py: 0.25 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2 }}>
                <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>
                  {o.name}
                </Typography>
                <Typography className="tabular" sx={{ fontWeight: 600, fontSize: 14 }}>
                  {money(o.total)}
                </Typography>
              </Stack>
              <Typography variant="caption" color="textSecondary">
                {o.id} · {o.city} · {ago(o.createdAt)}
              </Typography>
            </Stack>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

function AccountMenu() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="Your account" sx={{ p: 0.5 }}>
        <Person name={admin?.name} size={34} sx={{ boxShadow: 'var(--avatar-ring)' }} />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { minWidth: 240 } } }}>
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{admin?.name}</Typography>
          <Typography variant="caption" color="textSecondary">
            {admin?.email}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            navigate('/account');
          }}
        >
          <ListItemIcon>
            <LockIcon sx={{ fontSize: 18 }} />
          </ListItemIcon>
          Change password
        </MenuItem>
        <MenuItem onClick={() => logout()}>
          <ListItemIcon>
            <SignOutIcon sx={{ fontSize: 18 }} />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
    </>
  );
}

function SearchButton({ onOpen, compact }) {
  const mac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform);
  if (compact) {
    return (
      <IconButton onClick={onOpen} aria-label="Search">
        <SearchIcon />
      </IconButton>
    );
  }
  return (
    <ButtonBase
      onClick={onOpen}
      sx={{
        gap: 1,
        height: 38,
        width: { md: 280, lg: 320 },
        pl: 1.5,
        pr: 0.75,
        borderRadius: 99,
        justifyContent: 'flex-start',
        fontFamily: 'inherit',
        color: 'text.secondary',
        fontSize: 14,
        background: 'var(--search)',
        boxShadow: 'var(--search-ring)',
        transition: `background ${motion.base} ${motion.ease}, transform .45s ${motion.spring}`,
        '&:hover': { background: 'var(--search-hover)' },
        '&:active': { transform: 'scale(.98)' },
        '&.Mui-focusVisible': { boxShadow: 'var(--focus)' },
      }}
    >
      <SearchIcon sx={{ fontSize: 18 }} />
      <Box component="span" sx={{ flex: 1, textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        Search pages, orders, products…
      </Box>
      <Box component="kbd" sx={{ fontFamily: font.body, fontSize: 11.5, fontWeight: 600, px: 1, py: 0.25, borderRadius: '99px', bgcolor: 'var(--kbd)', boxShadow: 'var(--kbd-ring)' }}>
        {mac ? '⌘K' : 'Ctrl K'}
      </Box>
    </ButtonBase>
  );
}

/** True once the page has been scrolled a little: the top bar slims down. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
}

export function Layout() {
  const desktop = useMediaQuery('(min-width:1000px)');
  const wide = useMediaQuery('(min-width:760px)');
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const location = useLocation();
  const { counts, latest } = useLiveCounts();
  const scrolled = useScrolled();
  const current = NAV_ITEMS.find((i) => (i.path === '/' ? location.pathname === '/' : location.pathname.startsWith(i.path)));
  const close = useCallback(() => setOpen(false), []);

  // Ctrl+K / ⌘K opens the quick search from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Box sx={{ minHeight: '100dvh' }}>
      {desktop ? (
        <Box component="aside" sx={{ ...glass.bar, position: 'fixed', top: GAP, left: GAP, bottom: GAP, width: SIDEBAR, zIndex: 1200, borderRadius: `${radius.xl}px`, animation: `zq-rise .9s ${motion.ease} backwards` }}>
          <Sidebar counts={counts} />
        </Box>
      ) : (
        <Drawer open={open} onClose={close} slotProps={{ paper: { sx: { ...glass.thick, m: `${GAP}px`, height: `calc(100% - ${GAP * 2}px)`, width: SIDEBAR + 16, borderRadius: `${radius.xl}px` } } }}>
          <Sidebar counts={counts} onNavigate={close} />
        </Drawer>
      )}

      <Box sx={{ ml: desktop ? `${SIDEBAR + GAP * 2}px` : 0, minWidth: 0 }}>
        {/* Top bar */}
        <Box sx={{ position: 'sticky', top: 0, zIndex: 1100, pl: desktop ? 0 : 1.5, pr: 1.5, pt: `${GAP}px` }}>
          <Stack
            component="header"
            direction="row"
            spacing={0.75}
            sx={{ ...glass.bar, borderRadius: `${radius.lg}px`, height: scrolled ? 52 : 60, px: 1.25, alignItems: 'center', maxWidth: 1400, mx: 'auto', transition: `height .5s ${motion.spring}`, animation: `zq-rise .9s ${motion.ease} .05s backwards` }}
          >
            {!desktop && (
              <IconButton onClick={() => setOpen(true)} aria-label="Open menu">
                <MenuIcon />
              </IconButton>
            )}
            <Stack direction="row" spacing={0.5} sx={{ flex: 1, minWidth: 0, alignItems: 'center', pl: desktop ? 1.25 : 0 }}>
              {current?.group && wide && (
                <>
                  <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>{current.group}</Typography>
                  <ChevronRightIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                </>
              )}
              <Typography noWrap sx={{ fontWeight: 600, fontSize: 14.5 }}>
                {current?.label ?? (location.pathname === '/account' ? 'Your account' : 'Zauq Admin')}
              </Typography>
            </Stack>
            <SearchButton onOpen={() => setSearching(true)} compact={!wide} />
            <AppearanceSwitch />
            <OrderBell latest={latest} />
            <AccountMenu />
          </Stack>
        </Box>

        <Box component="main" sx={{ pl: desktop ? 0 : { xs: 1.5, sm: 2 }, pr: { xs: 1.5, sm: desktop ? 1.5 : 2 }, pt: { xs: 3, md: 3.5 }, pb: 8 }}>
          <Box
            key={location.pathname}
            sx={{
              maxWidth: 1400,
              mx: 'auto',
              // Each card floats up by itself, one just after the other. (Fading the
              // whole page would switch the glass off until the fade ends.)
              '& .MuiCard-root, & .MuiAccordion-root': { animation: `zq-rise .8s ${motion.ease} .08s backwards` },
              ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((n) => [`& .MuiCard-root:nth-of-type(${n})`, { animationDelay: `${0.08 + (n - 1) * 0.05}s` }])),
              '& .MuiCard-root:nth-of-type(n + 9)': { animationDelay: '.45s' },
            }}
          >
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </Box>
        </Box>
      </Box>

      <CommandPalette open={searching} onClose={() => setSearching(false)} />
    </Box>
  );
}
