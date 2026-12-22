import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function hideNativeSplash(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {
    // Ignore when plugin unavailable
  }
}

export async function syncNativeStatusBar(hexColor: string, isDarkSurface: boolean): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    if (/^#[0-9a-fA-F]{6}$/.test(hexColor)) {
      await StatusBar.setBackgroundColor({ color: hexColor });
    }
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setStyle({ style: isDarkSurface ? Style.Dark : Style.Light });
  } catch {
    // Ignore when plugin unavailable
  }
}

export function subscribeNativeNetwork(onChange: (connected: boolean) => void): () => void {
  if (!isNativePlatform()) {
    return () => {};
  }
  let handle: { remove: () => Promise<void> } | null = null;
  let cancelled = false;

  Network.getStatus()
    .then((status) => {
      if (!cancelled) onChange(status.connected);
    })
    .catch(() => {});

  Network.addListener('networkStatusChange', (status) => {
    if (!cancelled) onChange(status.connected);
  })
    .then((listener) => {
      if (cancelled) {
        listener.remove().catch(() => {});
      } else {
        handle = listener;
      }
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    handle?.remove().catch(() => {});
  };
}

export function registerAndroidBackButton(onBack: () => boolean): () => void {
  if (!isNativePlatform()) {
    return () => {};
  }
  let handle: { remove: () => Promise<void> } | null = null;
  let cancelled = false;

  CapApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      CapApp.exitApp().catch(() => {});
    }
  })
    .then((listener) => {
      if (cancelled) {
        listener.remove().catch(() => {});
      } else {
        handle = listener;
      }
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    handle?.remove().catch(() => {});
  };
}
