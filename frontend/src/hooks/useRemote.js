import { useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

/**
 * Loads `path` from the API and reloads when it changes.
 * `initial` is what `data` holds before the first answer (an empty list by default).
 */
export function useRemote(path, initial = []) {
  const [data, setData] = useState(initial),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(true);
  const load = useCallback(
    async signal => {
      setError('');
      setLoading(true);
      try {
        const result = await api(path, { signal });
        if (!signal?.aborted) setData(result);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [path]
  );
  useEffect(() => {
    // Abort the previous request so a slow answer for an old page never replaces a newer one.
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);
  return { data, error, loading, load: () => load() };
}
