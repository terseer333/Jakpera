import { useEffect, useState } from 'react';
import { apiFetch, hasConfiguredApi } from '../lib/api';
import { projects as bundledProjects, sortProjects } from '../lib/content';

export function useProjects() {
  const [projects, setProjects] = useState(() => sortProjects(bundledProjects));

  useEffect(() => {
    if (!hasConfiguredApi) return undefined;
    let active = true;

    apiFetch('/api/projects')
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setProjects(sortProjects(data));
        }
      })
      .catch(() => {
        // Backend may be offline or sleeping; keep bundled content silently.
      });

    return () => {
      active = false;
    };
  }, []);

  return { projects };
}
