/**
 * Utilitaires pour les fonctionnalités natives (mobile et desktop)
 */

// Détection du type d'appareil
export const deviceDetection = {
  isMobile: () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
  isIOS: () => /iPad|iPhone|iPod/.test(navigator.userAgent),
  isAndroid: () => /Android/.test(navigator.userAgent),
  isWindows: () => /Windows/.test(navigator.userAgent),
  isPWA: () => window.matchMedia('(display-mode: standalone)').matches || 
               (window.navigator as any).standalone === true,
  hasTouch: () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  isOnline: () => navigator.onLine
};

// Vibration haptique
export const hapticFeedback = {
  light: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  },
  medium: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(20);
    }
  },
  heavy: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([30, 10, 30]);
    }
  },
  success: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([10, 50, 10]);
    }
  },
  error: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 50, 50]);
    }
  }
};

// Notifications Push
export const notifications = {
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.log('Notifications non supportées');
      return 'denied';
    }
    
    if (Notification.permission === 'granted') {
      return 'granted';
    }
    
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission;
    }
    
    return Notification.permission;
  },

  async show(title: string, options?: NotificationOptions) {
    const permission = await this.requestPermission();
    
    if (permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        ...options
      });
      
      return notification;
    }
    
    return null;
  }
};

// Partage natif
export const nativeShare = {
  async share(data: ShareData) {
    if (!navigator.share) {
      // Fallback pour les navigateurs qui ne supportent pas le partage natif
      console.log('Partage natif non supporté');
      return false;
    }

    try {
      await navigator.share(data);
      return true;
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Erreur lors du partage:', err);
      }
      return false;
    }
  },

  canShare: () => !!navigator.share
};

// Installation PWA
export const pwaInstall = {
  deferredPrompt: null as any,

  init() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
    });
  },

  async prompt() {
    if (!this.deferredPrompt) {
      return false;
    }

    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    
    return outcome === 'accepted';
  },

  canInstall() {
    return !!this.deferredPrompt;
  }
};

// Gestion du mode hors ligne
export const offlineMode = {
  isOnline: () => navigator.onLine,
  
  onOnline(callback: () => void) {
    window.addEventListener('online', callback);
    return () => window.removeEventListener('online', callback);
  },
  
  onOffline(callback: () => void) {
    window.addEventListener('offline', callback);
    return () => window.removeEventListener('offline', callback);
  }
};

// Orientation de l'écran
export const screenOrientation = {
  async lock(orientation: OrientationType) {
    if ('orientation' in screen && 'lock' in screen.orientation) {
      try {
        await (screen.orientation as any).lock(orientation);
        return true;
      } catch (err) {
        console.error('Erreur verrouillage orientation:', err);
        return false;
      }
    }
    return false;
  },

  unlock() {
    if ('orientation' in screen && 'unlock' in screen.orientation) {
      screen.orientation.unlock();
    }
  },

  onChange(callback: (orientation: string) => void) {
    if ('orientation' in screen) {
      screen.orientation.addEventListener('change', () => {
        callback(screen.orientation.type);
      });
    }
  }
};

// Clipboard (copier/coller)
export const clipboard = {
  async copy(text: string) {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        console.error('Erreur copie:', err);
        return false;
      }
    }
    
    // Fallback
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (err) {
      document.body.removeChild(textArea);
      return false;
    }
  },

  async paste() {
    if (navigator.clipboard) {
      try {
        return await navigator.clipboard.readText();
      } catch (err) {
        console.error('Erreur lecture:', err);
        return null;
      }
    }
    return null;
  }
};

// Wake Lock (empêcher la mise en veille)
export const wakeLock = {
  wakeLockSentinel: null as any,

  async request() {
    if ('wakeLock' in navigator) {
      try {
        this.wakeLockSentinel = await (navigator as any).wakeLock.request('screen');
        return true;
      } catch (err) {
        console.error('Erreur wake lock:', err);
        return false;
      }
    }
    return false;
  },

  release() {
    if (this.wakeLockSentinel) {
      this.wakeLockSentinel.release();
      this.wakeLockSentinel = null;
    }
  }
};

// Badging API (icône d'application)
export const appBadge = {
  async set(count: number) {
    if ('setAppBadge' in navigator) {
      try {
        await (navigator as any).setAppBadge(count);
        return true;
      } catch (err) {
        console.error('Erreur badge:', err);
        return false;
      }
    }
    return false;
  },

  async clear() {
    if ('clearAppBadge' in navigator) {
      try {
        await (navigator as any).clearAppBadge();
        return true;
      } catch (err) {
        console.error('Erreur clear badge:', err);
        return false;
      }
    }
    return false;
  }
};

// Initialisation des fonctionnalités natives
export const initNativeFeatures = () => {
  pwaInstall.init();
  
  // Log des capacités de l'appareil
  console.log('📱 Détection appareil:', {
    mobile: deviceDetection.isMobile(),
    iOS: deviceDetection.isIOS(),
    Android: deviceDetection.isAndroid(),
    Windows: deviceDetection.isWindows(),
    PWA: deviceDetection.isPWA(),
    touch: deviceDetection.hasTouch(),
    online: deviceDetection.isOnline()
  });
};
