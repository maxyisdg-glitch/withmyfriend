import { AuthProvider, useAuth } from './AuthContext'
import MockupGallery from './MockupGallery'
import LoginPage from './LoginPage'
import InstallPrompt from './InstallPrompt'
import NativeStatusBar from './components/NativeStatusBar'
import { useEffect } from 'react'
import { initNativeFeatures } from './utils/nativeFeatures'

console.log('📦 App.tsx chargé');

function AppContent() {
  const { currentUser, loading } = useAuth();
  
  useEffect(() => {
    // Initialiser les fonctionnalités natives
    initNativeFeatures();
  }, []);
  
  console.log('👤 User:', currentUser?.email, 'Loading:', loading);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-semibold">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <NativeStatusBar />
      {currentUser ? <MockupGallery /> : <LoginPage />}
      <InstallPrompt />
    </>
  );
}

function App() {
  console.log('🎯 App component rendering');
  
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App
