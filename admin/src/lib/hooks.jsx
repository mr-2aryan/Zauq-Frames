import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PriorityHighRoundedIcon from '@mui/icons-material/PriorityHighRounded';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Snackbar } from '@mui/material';
import { createContext, use, useCallback, useEffect, useRef, useState } from 'react';
import { glass, motion } from '../design/tokens.js';
import { api } from './api.js';

/**
 * Loads `path` from the admin API (and again when `path` changes or `reload()`
 * is called). Returns { data, error, loading, reload, setData }.
 */
export function useData(path) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState((s) => ({ ...s, error, loading: false }));
      });
    return () => controller.abort();
  }, [path, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), []);
  return { ...state, reload, setData };
}

/** Keeps a value only after the user has stopped typing for `ms`. */
export function useDebounced(value, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

// ---------- Notifications (snackbar) and confirmations ----------

const UiContext = createContext(null);

const TOAST = {
  success: { icon: CheckRoundedIcon, fill: '#2a9d46' },
  error: { icon: PriorityHighRoundedIcon, fill: '#d8323a' },
  warning: { icon: PriorityHighRoundedIcon, fill: '#c4661a' },
  info: { icon: InfoOutlinedIcon, fill: '#2f7fe0' },
};

/** A dark glass capsule that springs up from the bottom of the screen. */
function Toast({ message, severity, onClose }) {
  const { icon: Icon, fill } = TOAST[severity] ?? TOAST.info;
  return (
    <Box role={severity === 'error' ? 'alert' : 'status'} sx={{ ...glass.smoke, display: 'flex', alignItems: 'center', gap: 1.25, p: '9px 8px 9px 11px', maxWidth: 560, borderRadius: '24px', fontSize: 14, fontWeight: 500, lineHeight: 1.4, animation: `zq-toast .65s ${motion.spring} backwards` }}>
      <Box sx={{ width: 24, height: 24, flex: 'none', borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: fill, color: '#fff' }}>
        <Icon sx={{ fontSize: 16 }} />
      </Box>
      <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{message}</Box>
      <IconButton size="small" onClick={onClose} aria-label="Dismiss" sx={{ color: 'rgba(255,255,255,.8)', '&:hover': { bgcolor: 'rgba(255,255,255,.14)' } }}>
        <CloseRoundedIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>
  );
}

export function UiProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const resolver = useRef(null);

  const notify = useCallback((message, severity = 'success') => setToast({ message, severity, key: Date.now() }), []);
  const ask = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setConfirm(typeof options === 'string' ? { title: options } : options);
      }),
    [],
  );
  const close = (answer) => {
    resolver.current?.(answer);
    setConfirm(null);
  };

  return (
    <UiContext value={{ notify, confirm: ask }}>
      {children}
      <Snackbar key={toast?.key} open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {/* Snackbar passes a ref to its child, so the toast sits in a plain box. */}
        <div>{toast && <Toast message={toast.message} severity={toast.severity} onClose={() => setToast(null)} />}</div>
      </Snackbar>
      <Dialog open={Boolean(confirm)} onClose={() => close(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{confirm?.title}</DialogTitle>
        {confirm?.text && (
          <DialogContent>
            <DialogContentText>{confirm.text}</DialogContentText>
          </DialogContent>
        )}
        <DialogActions>
          <Button variant="outlined" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button variant="contained" color={confirm?.danger ? 'error' : 'primary'} onClick={() => close(true)} autoFocus>
            {confirm?.confirmLabel ?? 'Yes'}
          </Button>
        </DialogActions>
      </Dialog>
    </UiContext>
  );
}

/** { notify(message, severity?), confirm({ title, text?, danger?, confirmLabel? }) → Promise<boolean> } */
export const useUi = () => use(UiContext);
