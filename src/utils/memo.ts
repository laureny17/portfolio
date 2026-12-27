/**
 * Remember an async result in memory for `ttlMs`, sharing one call between
 * simultaneous requests. Unlike the CDN cache, it can't be skipped by adding
 * junk to the URL (?x=1). Failures are remembered for `errorTtlMs`.
 */
export function memo<T>(load: () => Promise<T>, ttlMs: number, errorTtlMs = ttlMs) {
  let cached: Promise<T> | null = null;
  let expires = 0;

  return () => {
    if (cached && Date.now() < expires) return cached;
    const current = load();
    cached = current;
    expires = Date.now() + ttlMs; // shared while loading, but a hung call can't block forever
    const keepFor = (ms: number) => () => {
      if (cached === current) expires = Date.now() + ms;
    };
    current.then(keepFor(ttlMs), keepFor(errorTtlMs));
    return current;
  };
}
