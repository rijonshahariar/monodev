type CacheEntry<T> = {
    value: T;
    expiresAt: number;
};

const cache = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

export const getCachedData = <T>(key: string): T | undefined => {
    const entry = cache.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt <= Date.now()) {
        cache.delete(key);
        return undefined;
    }

    return entry.value as T;
};

export const setCachedData = <T>(
    key: string,
    value: T,
    ttlMs: number
) => {
    cache.set(key, {
        value,
        expiresAt: Date.now() + ttlMs,
    });
};

export const fetchCachedData = async <T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number
): Promise<T> => {
    const cached = getCachedData<T>(key);
    if (cached !== undefined) return cached;

    const pending = inflight.get(key) as Promise<T> | undefined;
    if (pending) return pending;

    let request: Promise<T>;
    request = fetcher()
        .then((value) => {
            if (inflight.get(key) === request) {
                setCachedData(key, value, ttlMs);
            }
            return value;
        })
        .finally(() => {
            if (inflight.get(key) === request) {
                inflight.delete(key);
            }
        });

    inflight.set(key, request);
    return request;
};

export const invalidateCachedData = (prefix: string) => {
    for (const key of cache.keys()) {
        if (key.startsWith(prefix)) cache.delete(key);
    }

    for (const key of inflight.keys()) {
        if (key.startsWith(prefix)) inflight.delete(key);
    }
};
