import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { attemptChunkErrorReloadOnce, isChunkLoadError } from './components/ErrorBoundary';
import { initPwa } from './pwa/pwa';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    attemptChunkErrorReloadOnce();
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isChunkLoadError(event.reason)) {
      attemptChunkErrorReloadOnce();
    }
  });
}

initPwa();

createRoot(document.getElementById('root')!).render(<App />);
