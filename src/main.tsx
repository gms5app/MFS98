import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import {isNativePlatform} from './lib/capacitorBridge';
import App from './App.tsx';
import './index.css';

// Register the PWA service worker only in web browsers (not inside the Capacitor Android WebView,
// where Capacitor serves bundled assets directly from https://localhost).
if (typeof window !== 'undefined' && !isNativePlatform() && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError(error) {
      console.warn('Service worker registration skipped:', error);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
