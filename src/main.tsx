import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import ErrorBoundary from './ErrorBoundary'
import './index.css'

console.log('🚀 Application démarrage...', new Date().toISOString());

// Cacher le loader
const hideLoader = () => {
  const loader = document.getElementById('loading-fallback');
  if (loader) {
    loader.style.display = 'none';
    console.log('✅ Loader caché');
  }
};

const rootElement = document.getElementById('root');
console.log('📍 Root element:', rootElement);

if (rootElement) {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>,
    );
    console.log('✅ React monté avec succès');
    hideLoader();
  } catch (error) {
    console.error('❌ Erreur lors du montage React:', error);
    hideLoader();
    document.body.innerHTML = `
      <div style="padding: 40px; text-align: center; font-family: Arial;">
        <h1 style="color: #e11d48;">Erreur de chargement</h1>
        <p>${error}</p>
        <button onclick="location.reload()" style="padding: 12px 24px; background: #e11d48; color: white; border: none; border-radius: 8px; cursor: pointer;">
          Rafraîchir
        </button>
      </div>
    `;
  }
} else {
  console.error('❌ Élément root non trouvé !');
  hideLoader();
  document.body.innerHTML = `
    <div style="padding: 40px; text-align: center; font-family: Arial;">
      <h1 style="color: #e11d48;">Erreur: Élément root manquant</h1>
      <p>L'élément #root n'a pas été trouvé dans le DOM.</p>
    </div>
  `;
}
