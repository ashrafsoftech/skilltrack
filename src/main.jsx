/* Entry point: create one store backed by real browser localStorage and render the app. */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { createStorageAdapter } from './storage/adapter.js';
import { AppStoreContext, createAppStore } from './store/useAppStore.js';
import './styles/index.css';

const adapter = createStorageAdapter(() => window.localStorage);
const store = createAppStore(adapter);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppStoreContext.Provider value={store}>
      <App />
    </AppStoreContext.Provider>
  </StrictMode>
);
