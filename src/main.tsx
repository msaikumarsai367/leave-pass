import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    rootEl.textContent = `App failed to render: ${message}`;
  }
}
