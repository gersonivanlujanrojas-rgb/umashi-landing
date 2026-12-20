import { useCallback, useEffect, useRef, useState } from 'react';

const CLEANUP_THRESHOLD = 200;
const STALE_ENTRY_AGE_MS = 10_000;

/**
 * Leading-edge synchronous cooldown lock keyed by action ID.
 * Runs the first invocation immediately (0 ms delay) and blocks accidental
 * duplicate taps within `cooldownMs`.
 */
export function useActionCooldown() {
  const timestampsRef = useRef<Map<string, number>>(new Map());

  const runWithCooldown = useCallback(
    (key: string, cooldownMs: number, action: () => void): boolean => {
      const now =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      const last = timestampsRef.current.get(key) ?? -Infinity;

      if (now - last < cooldownMs) {
        return false;
      }

      if (timestampsRef.current.size > CLEANUP_THRESHOLD) {
        for (const [entryKey, entryTs] of timestampsRef.current.entries()) {
          if (now - entryTs > STALE_ENTRY_AGE_MS) {
            timestampsRef.current.delete(entryKey);
          }
        }
      }

      timestampsRef.current.set(key, now);
      action();
      return true;
    },
    []
  );

  return { runWithCooldown };
}

/**
 * Submit cooldown hook with both synchronous ref gating and reactive `isLocked`
 * UI state. If `action()` explicitly returns `false` (e.g. failed validation),
 * the lock is NOT engaged so the user can fix and retry immediately.
 */
export function useSubmitCooldown(cooldownMs = 1500) {
  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const trigger = useCallback(
    (action: () => boolean | void): boolean => {
      if (lockedRef.current) {
        return false;
      }

      const result = action();
      if (result === false) {
        return false;
      }

      lockedRef.current = true;
      setIsLocked(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        lockedRef.current = false;
        setIsLocked(false);
        timerRef.current = null;
      }, cooldownMs);

      return true;
    },
    [cooldownMs]
  );

  return { isLocked, trigger };
}
