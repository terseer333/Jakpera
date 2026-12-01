import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export function useGithubStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch('/api/github/stats')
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
