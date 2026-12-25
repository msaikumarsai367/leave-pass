import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

try {
  registerSW({ immediate: true });
} catch {
  // Ignore service worker registration errors in restricted contexts
}

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    rootEl.textContent = `App failed to render: ${message}`;
  }
}
