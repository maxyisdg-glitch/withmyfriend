import React, { useEffect, useState } from 'react';
import { X, Smartphone, Monitor, Download, Share2, WifiOff } from 'lucide-react';
import {
  useDevice,
  useOnlineStatus,
  usePWAInstall,
  useNativeShare,
  useHaptic
} from '../hooks/useNativeFeatures';

const NativeStatusBar: React.FC = () => {
  const device = useDevice();
  const isOnline = useOnlineStatus();
  const { canInstall, promptInstall } = usePWAInstall();
  const { share, canShare } = useNativeShare();
  const haptic = useHaptic();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Afficher la bannière d'installation seulement sur mobile et si pas déjà en PWA
    if (device.isMobile && canInstall && !device.isPWA) {
      setTimeout(() => setShowBanner(true), 3000);
    }
  }, [device.isMobile, canInstall, device.isPWA]);

  const handleInstall = async () => {
    haptic.medium();
    const success = await promptInstall();
    if (success) {
      setShowBanner(false);
    }
  };

  const handleShare = async () => {
    haptic.light();
    await share({
      title: 'With My Friend',
      text: 'Rejoins-moi sur With My Friend !',
      url: window.location.href
    });
  };

  const closeBanner = () => {
    haptic.light();
    setShowBanner(false);
  };

  return (
    <>
      {/* Indicateur de connexion */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-red-500 text-white py-2 px-4 flex items-center justify-center gap-2 z-50 safe-area-inset-top">
          <WifiOff className="w-4 h-4" />
          <span className="text-sm font-medium">Mode hors ligne</span>
        </div>
      )}

      {/* Bannière d'installation PWA */}
      {showBanner && !device.isPWA && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4 shadow-lg z-50 safe-area-inset-bottom animate-slide-up">
          <div className="max-w-md mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              {device.isMobile ? (
                <Smartphone className="w-6 h-6 flex-shrink-0" />
              ) : (
                <Monitor className="w-6 h-6 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-semibold text-sm">Installer l'application</p>
                <p className="text-xs opacity-90">
                  Accès rapide et expérience native
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInstall}
                className="bg-white text-pink-600 px-4 py-2 rounded-lg font-medium text-sm hover:bg-pink-50 transition-colors flex items-center gap-2 touch-feedback"
              >
                <Download className="w-4 h-4" />
                Installer
              </button>
              <button
                onClick={closeBanner}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors touch-feedback"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bouton de partage flottant (seulement si en PWA) */}
      {device.isPWA && canShare && (
        <button
          onClick={handleShare}
          className="fixed bottom-20 right-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all touch-feedback z-40 safe-area-inset-bottom"
          aria-label="Partager"
        >
          <Share2 className="w-6 h-6" />
        </button>
      )}

      {/* Indicateur de mode PWA */}
      {device.isPWA && (
        <div className="fixed top-2 right-2 bg-green-500/90 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 z-40 safe-area-inset-top">
          {device.isMobile ? (
            <Smartphone className="w-3 h-3" />
          ) : (
            <Monitor className="w-3 h-3" />
          )}
          <span>App</span>
        </div>
      )}
    </>
  );
};

export default NativeStatusBar;
