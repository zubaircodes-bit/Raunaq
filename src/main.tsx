import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { supabaseConfigError } from './lib/supabase';

const rootElement = document.getElementById('root')!;

if (supabaseConfigError) {
  ReactDOM.createRoot(rootElement).render(
    <div className="config-error" role="alert" aria-live="polite">
      <h1>Supabase not configured</h1>
      <p>{supabaseConfigError}</p>
    </div>
  );
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
}
