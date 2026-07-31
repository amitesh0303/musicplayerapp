import { useEffect, useState } from 'react';
import { getCachedCoverUrl, resolveCoverUrl } from '../lib/objectUrlCache';

export function useCoverUrl(coverKey: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => getCachedCoverUrl(coverKey) ?? null);

  useEffect(() => {
    const cached = getCachedCoverUrl(coverKey);
    if (cached) {
      setUrl(cached);
      return;
    }
    setUrl(null);
    if (!coverKey) return;
    let cancelled = false;
    resolveCoverUrl(coverKey).then((resolved) => {
      if (!cancelled) setUrl(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [coverKey]);

  return url;
}
