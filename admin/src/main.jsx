import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App.jsx';
import { AppearanceProvider } from './appearance.jsx';
import { AuthProvider } from './auth.jsx';
import { UiProvider } from './lib/hooks.jsx';
import './design/glass.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppearanceProvider>
      <UiProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </UiProvider>
    </AppearanceProvider>
  </StrictMode>,
);
