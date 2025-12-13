/**
 * Hook pour gérer les sons du jeu de Pique
 */
import { useCallback, useEffect, useRef } from 'react';

interface SoundEffects {
  cardPlay: () => void;
  cardShuffle: () => void;
  trickWin: () => void;
  gameWon: () => void;
  gameLost: () => void;
  bid: () => void;
  chat: () => void;
  error: () => void;
  playerJoin: () => void;
  yourTurn: () => void;
}

const soundFiles = {
  cardPlay: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj4qL',
  cardShuffle: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVg',
  trickWin: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAhZCQkJCQkJCQkJCQkJCQ',
  gameWon: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAhZCkpaWlpaWlpaWlpaWl',
  gameLost: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAhYqGhoaGhoaGhoaGhoaG',
  bid: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVg',
  chat: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVg',
  error: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAhYaGhoaGhoaGhoaGhoaG',
  playerJoin: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVg',
  yourTurn: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqQkJCQkJCQkJCQkJCQ',
};

export function useSpadeSounds(enabled: boolean = true): SoundEffects {
  const audioContext = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (enabled && !audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    return () => {
      if (audioContext.current) {
        audioContext.current.close();
        audioContext.current = null;
      }
    };
  }, [enabled]);

  const playSound = useCallback((soundKey: keyof typeof soundFiles, volume: number = 0.3) => {
    if (!enabled || !audioContext.current) return;

    try {
      const ctx = audioContext.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Différentes fréquences selon le type de son
      const frequencies: Record<keyof typeof soundFiles, number> = {
        cardPlay: 300,
        cardShuffle: 200,
        trickWin: 600,
        gameWon: 800,
        gameLost: 200,
        bid: 400,
        chat: 500,
        error: 150,
        playerJoin: 450,
        yourTurn: 550,
      };

      oscillator.frequency.value = frequencies[soundKey];
      oscillator.type = soundKey === 'error' ? 'sawtooth' : 'sine';

      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch (error) {
      console.warn('Erreur lors de la lecture du son:', error);
    }
  }, [enabled]);

  return {
    cardPlay: useCallback(() => playSound('cardPlay', 0.2), [playSound]),
    cardShuffle: useCallback(() => playSound('cardShuffle', 0.3), [playSound]),
    trickWin: useCallback(() => playSound('trickWin', 0.4), [playSound]),
    gameWon: useCallback(() => playSound('gameWon', 0.5), [playSound]),
    gameLost: useCallback(() => playSound('gameLost', 0.4), [playSound]),
    bid: useCallback(() => playSound('bid', 0.3), [playSound]),
    chat: useCallback(() => playSound('chat', 0.2), [playSound]),
    error: useCallback(() => playSound('error', 0.3), [playSound]),
    playerJoin: useCallback(() => playSound('playerJoin', 0.3), [playSound]),
    yourTurn: useCallback(() => playSound('yourTurn', 0.4), [playSound]),
  };
}
