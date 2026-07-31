import { getCover } from './db';

const coverUrlCache = new Map<string, string>();
const pending = new Map<string, Promise<string | null>>();

/**
 * Resolves a coverKey to a stable, cached object URL. URLs are never revoked
 * during the session so <img> tags can reuse them freely across views.
 */
export async function resolveCoverUrl(coverKey: string | null | undefined): Promise<string | null> {
  if (!coverKey) return null;
  const cached = coverUrlCache.get(coverKey);
  if (cached) return cached;

  const inFlight = pending.get(coverKey);
  if (inFlight) return inFlight;

  const promise = (async () => {
    const blob = await getCover(coverKey);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    coverUrlCache.set(coverKey, url);
    return url;
  })();

  pending.set(coverKey, promise);
  try {
    return await promise;
  } finally {
    pending.delete(coverKey);
  }
}

export function getCachedCoverUrl(coverKey: string | null | undefined): string | undefined {
  if (!coverKey) return undefined;
  return coverUrlCache.get(coverKey);
}
