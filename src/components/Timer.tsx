import React, { useEffect, useState, useCallback } from 'react';
import { useTimer } from '../hooks/useTimer';
import { formatTime } from '../utils/formatTime';

interface TimerProps {
  onTimerStop: (time: number) => void;
  onStateChange?: (isRunning: boolean, isReady: boolean, time: number) => void;
  isOverlay?: boolean;
  externalTime?: number;
  externalIsRunning?: boolean;
  externalIsReady?: boolean;
}

export const Timer: React.FC<TimerProps> = ({
  onTimerStop,
  onStateChange,
  isOverlay = false,
  externalTime,
  externalIsRunning,
  externalIsReady
}) => {
  const { time, isRunning, start, stop } = useTimer();
  const [isReady, setIsReady] = useState(false);
  const [isHolding, setIsHolding] = useState(false);

  // Notify parent of state changes
  useEffect(() => {
    if (!isOverlay && onStateChange) {
      onStateChange(isRunning, isReady, time);
    }
  }, [isRunning, isReady, time, isOverlay, onStateChange]);

  // If overlay, use external props
  const displayTime = isOverlay ? (externalTime ?? 0) : time;
  const displayIsRunning = isOverlay ? (externalIsRunning ?? false) : isRunning;
  const displayIsReady = isOverlay ? (externalIsReady ?? false) : isReady;

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (isOverlay) return; // Overlay doesn't handle input
    if (e.code !== 'Space') return;
    if (e.repeat) return; // Ignore key repeats to prevent immediate restart

    if (isRunning) {
      const finalTime = stop();
      onTimerStop(finalTime);
      return;
    }

    if (!isHolding) {
      setIsHolding(true);
      setIsReady(true);
    }
  }, [isRunning, isHolding, stop, onTimerStop, isOverlay]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    if (isOverlay) return;
    if (e.code !== 'Space') return;

    if (isReady && !isRunning) {
      start();
      setIsReady(false);
    }
    setIsHolding(false);
  }, [isReady, isRunning, start, isOverlay]);

  useEffect(() => {
    if (isOverlay) return;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp, isOverlay]);

  const getColor = () => {
    if (displayIsRunning) return 'white';
    if (displayIsReady) return '#4ade80'; // Green
    return 'white';
  };

  return (
    <div style={{
      fontSize: '8rem',
      fontFamily: 'monospace',
      fontWeight: 'bold',
      color: getColor(),
      textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
      userSelect: 'none'
    }}>
      {formatTime(displayTime)}
    </div>
  );
};
