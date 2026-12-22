import { useEffect, useState } from 'react';
import { isNativePlatform } from './capacitorBridge';

export type PlatformShell = 'android' | 'desktop';

function detectForcedPlatform(): PlatformShell | null {
  const envPlatform = (import.meta.env.VITE_APP_PLATFORM || '').toLowerCase();
  if (envPlatform === 'android') return 'android';
  if (envPlatform === 'desktop' || envPlatform === 'windows') return 'desktop';

  if (isNativePlatform()) {
    return 'android';
  }

  if (typeof navigator !== 'undefined' && /\bElectron\//i.test(navigator.userAgent)) {
    return 'desktop';
  }

  return null;
}

export function getInitialPlatformShell(): PlatformShell {
  const forced = detectForcedPlatform();
  if (forced) return forced;
  if (typeof window !== 'undefined') {
    return window.innerWidth >= 768 ? 'desktop' : 'android';
  }
  return 'desktop';
}

/**
 * Returns 'android' inside the Capacitor APK (or narrow mobile browsers)
 * and 'desktop' inside the Electron Windows EXE (or wide PC/laptop browsers).
 */
export function usePlatformShell(): PlatformShell {
  const [shell, setShell] = useState<PlatformShell>(getInitialPlatformShell);

  useEffect(() => {
    const forced = detectForcedPlatform();
    if (forced) {
      setShell(forced);
      return;
    }

    const onResize = () => {
      setShell(window.innerWidth >= 768 ? 'desktop' : 'android');
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return shell;
}
