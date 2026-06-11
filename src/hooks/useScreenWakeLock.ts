import { useCallback, useEffect, useRef, useState } from 'react';

type WakeLockSentinel = EventTarget & {
  released: boolean;
  release: () => Promise<void>;
};

type WakeLockNavigator = Navigator & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinel>;
  };
};

export type WakeLockStatus = 'idle' | 'active' | 'unsupported' | 'failed';

export function useScreenWakeLock(shouldRestore: boolean) {
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const [status, setStatus] = useState<WakeLockStatus>('idle');

  const releaseWakeLock = useCallback(async () => {
    const lock = lockRef.current;
    lockRef.current = null;

    if (!lock || lock.released) {
      setStatus('idle');
      return;
    }

    try {
      await lock.release();
    } finally {
      setStatus('idle');
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined') return;

    const wakeLock = (navigator as WakeLockNavigator).wakeLock;
    if (!wakeLock) {
      setStatus('unsupported');
      return;
    }

    if (document.visibilityState !== 'visible') return;

    try {
      const lock = await wakeLock.request('screen');
      lockRef.current = lock;
      setStatus('active');
      lock.addEventListener('release', () => {
        if (lockRef.current === lock) {
          lockRef.current = null;
          setStatus('idle');
        }
      });
    } catch {
      setStatus('failed');
    }
  }, []);

  useEffect(() => {
    if (!shouldRestore) return;

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        void requestWakeLock();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [requestWakeLock, shouldRestore]);

  useEffect(() => {
    return () => {
      void releaseWakeLock();
    };
  }, [releaseWakeLock]);

  return {
    requestWakeLock,
    releaseWakeLock,
    wakeLockStatus: status
  };
}
