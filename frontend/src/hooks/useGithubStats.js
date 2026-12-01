import { useEffect, useState } from 'react';
import { apiFetch, hasConfiguredApi } from '../lib/api';

export function useGithubStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(hasConfiguredApi);
  const [failed, setFailed] = useState(!hasConfiguredApi);

  useEffect(() => {
    if (!hasConfiguredApi) return undefined;
    let active = true;

    apiFetch('/api/github/stats', { timeoutMs: 20000 })
      .then((data) => {
        if (!active) return;
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { stats, loading, failed };
}
