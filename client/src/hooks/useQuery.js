import { useCallback, useEffect, useRef, useState } from 'react';
import { peekPageData, takePageData } from '@/services/apiClient';

const LOADING = { status: 'loading', data: null, error: null };

/**
 * Loads data with an abortable fetcher and re-runs when `key` changes.
 *
 * With `path` (the API address the fetcher asks), an answer the server already sent
 * inside the page is used from the very first render, without a request.
 *
 * @template T
 * @param {(options: { signal: AbortSignal }) => Promise<T>} fetcher
 * @param {string} key A string that changes whenever the request should re-run.
 * @param {string} [path]
 * @returns {{ status: 'loading' | 'success' | 'error', data: T | null, error: Error | null, reload: () => void }}
 */
export function useQuery(fetcher, key, path) {
  const [state, setState] = useState(() => {
    const data = path ? peekPageData(path) : undefined;
    return data === undefined ? LOADING : { status: 'success', data, error: null };
  });
  const [attempt, setAttempt] = useState(0);
  const [trackedKey, setTrackedKey] = useState(key);
  /** The key whose data came with the page, until its (skipped) first request. */
  const readyKey = useRef(state.status === 'success' ? key : null);

  // A new request shows the loading state straight away (no stale data from the previous key).
  if (key !== trackedKey) {
    setTrackedKey(key);
    setState(LOADING);
  }

  useEffect(() => {
    if (readyKey.current === key) {
      readyKey.current = null;
      takePageData(path);
      return undefined;
    }
    const controller = new AbortController();
    fetcher({ signal: controller.signal })
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ status: 'error', data: null, error });
      });
    return () => controller.abort();
    // `key` stands in for the fetcher's inputs.
  }, [key, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => {
    setState(LOADING);
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, reload };
}
