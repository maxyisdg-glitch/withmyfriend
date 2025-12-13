import { useState, useEffect, useCallback } from 'react';
import {
  deviceDetection,
  hapticFeedback,
  notifications,
  nativeShare,
  pwaInstall,
  clipboard,
  wakeLock,
  appBadge
} from '../utils/nativeFeatures';

// Hook pour détecter l'appareil
export const useDevice = () => {
  const device = {
    isMobile: deviceDetection.isMobile(),
    isIOS: deviceDetection.isIOS(),
    isAndroid: deviceDetection.isAndroid(),
    isWindows: deviceDetection.isWindows(),
    isPWA: deviceDetection.isPWA(),
    hasTouch: deviceDetection.hasTouch()
  };

  return device;
};

// Hook pour le mode hors ligne
export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
};

// Hook pour les notifications
export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );

  const requestPermission = useCallback(async () => {
    const result = await notifications.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const showNotification = useCallback(async (title: string, options?: NotificationOptions) => {
    return await notifications.show(title, options);
  }, []);

  return { permission, requestPermission, showNotification };
};

// Hook pour le partage natif
export const useNativeShare = () => {
  const share = useCallback(async (data: ShareData) => {
    return await nativeShare.share(data);
  }, []);

  return {
    share,
    canShare: nativeShare.canShare()
  };
};

// Hook pour l'installation PWA
export const usePWAInstall = () => {
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      pwaInstall.deferredPrompt = e;
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    const result = await pwaInstall.prompt();
    if (result) {
      setCanInstall(false);
    }
    return result;
  }, []);

  return { canInstall, promptInstall };
};

// Hook pour le clipboard
export const useClipboard = () => {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string) => {
    const success = await clipboard.copy(text);
    if (success) {
      setCopied(true);
      hapticFeedback.success();
      setTimeout(() => setCopied(false), 2000);
    }
    return success;
  }, []);

  const paste = useCallback(async () => {
    return await clipboard.paste();
  }, []);

  return { copy, paste, copied };
};

// Hook pour les gestes tactiles (swipe)
export const useSwipe = (
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  onSwipeUp?: () => void,
  onSwipeDown?: () => void,
  minSwipeDistance = 50
) => {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return;

    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    const isLeftSwipe = distanceX > minSwipeDistance;
    const isRightSwipe = distanceX < -minSwipeDistance;
    const isUpSwipe = distanceY > minSwipeDistance;
    const isDownSwipe = distanceY < -minSwipeDistance;

    if (isLeftSwipe && onSwipeLeft) {
      onSwipeLeft();
      hapticFeedback.light();
    }
    if (isRightSwipe && onSwipeRight) {
      onSwipeRight();
      hapticFeedback.light();
    }
    if (isUpSwipe && onSwipeUp) {
      onSwipeUp();
      hapticFeedback.light();
    }
    if (isDownSwipe && onSwipeDown) {
      onSwipeDown();
      hapticFeedback.light();
    }
  }, [touchStart, touchEnd, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, minSwipeDistance]);

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd
  };
};

// Hook pour le pull-to-refresh
export const usePullToRefresh = (onRefresh: () => Promise<void>) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      setTouchStart(e.touches[0].clientY);
    }
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStart > 0 && window.scrollY === 0) {
      const currentTouch = e.touches[0].clientY;
      const distance = currentTouch - touchStart;
      
      if (distance > 0 && distance < 150) {
        setPullDistance(distance);
        setIsPulling(distance > 80);
      }
    }
  }, [touchStart]);

  const onTouchEnd = useCallback(async () => {
    if (isPulling) {
      hapticFeedback.medium();
      await onRefresh();
    }
    setTouchStart(0);
    setPullDistance(0);
    setIsPulling(false);
  }, [isPulling, onRefresh]);

  return {
    isPulling,
    pullDistance,
    onTouchStart,
    onTouchMove,
    onTouchEnd
  };
};

// Hook pour le Wake Lock
export const useWakeLock = () => {
  const [isActive, setIsActive] = useState(false);

  const request = useCallback(async () => {
    const success = await wakeLock.request();
    setIsActive(success);
    return success;
  }, []);

  const release = useCallback(() => {
    wakeLock.release();
    setIsActive(false);
  }, []);

  useEffect(() => {
    return () => {
      wakeLock.release();
    };
  }, []);

  return { isActive, request, release };
};

// Hook pour le badge d'application
export const useAppBadge = () => {
  const setBadge = useCallback(async (count: number) => {
    return await appBadge.set(count);
  }, []);

  const clearBadge = useCallback(async () => {
    return await appBadge.clear();
  }, []);

  return { setBadge, clearBadge };
};

// Hook pour le feedback haptique
export const useHaptic = () => {
  return {
    light: hapticFeedback.light,
    medium: hapticFeedback.medium,
    heavy: hapticFeedback.heavy,
    success: hapticFeedback.success,
    error: hapticFeedback.error
  };
};
