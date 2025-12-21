import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'
import { Timer } from './components/Timer'
import { ScrambleDisplay } from './components/ScrambleDisplay'
import { generateScramble } from './utils/scramble'
import { calculateAO5, calculateAO12 } from './utils/statistics'
import { formatTime } from './utils/formatTime'

type BgMode = 'dark' | 'green' | 'transparent';

interface Solve {
  id: number;
  time: number;
  scramble: string;
  date: number;
}

interface BroadcastState {
  type: 'UPDATE';
  scramble: string;
  time: number;
  isRunning: boolean;
  isReady: boolean;
  ao5: number | null;
  ao12: number | null;
}

function App() {
  const [isOverlay] = useState(() => new URLSearchParams(window.location.search).get('mode') === 'overlay');
  const [scramble, setScramble] = useState(() => {
    return new URLSearchParams(window.location.search).get('mode') === 'overlay' ? '' : generateScramble();
  });
  const [bgMode, setBgMode] = useState<BgMode>(() =>
    new URLSearchParams(window.location.search).get('mode') === 'overlay' ? 'transparent' : 'dark'
  );
  const [solves, setSolves] = useState<Solve[]>([]);

  // Overlay specific state
  const [overlayTime, setOverlayTime] = useState(0);
  const [overlayIsRunning, setOverlayIsRunning] = useState(false);
  const [overlayIsReady, setOverlayIsReady] = useState(false);
  const [overlayAO5, setOverlayAO5] = useState<number | null>(null);
  const [overlayAO12, setOverlayAO12] = useState<number | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    try {
      channelRef.current = new BroadcastChannel('rc-tool-sync');

      if (isOverlay) {
        channelRef.current.onmessage = (event) => {
          const data = event.data as BroadcastState;
          if (data && data.type === 'UPDATE') {
            setScramble(data.scramble || '');
            setOverlayIsRunning(data.isRunning);
            setOverlayIsReady(data.isReady);
            setOverlayAO5(data.ao5);
            setOverlayAO12(data.ao12);
            setOverlayTime(data.time);
          }
        };
      }
    } catch (e) {
      console.error("BroadcastChannel not supported or failed:", e);
    }

    return () => {
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, [isOverlay]);

  // Main Window Logic
  // Initial scramble is handled in useState

  const broadcastState = useCallback((
    currentScramble: string,
    currentTime: number,
    running: boolean,
    ready: boolean,
    currentSolves: Solve[]
  ) => {
    if (isOverlay) return;

    const currentState: BroadcastState = {
      type: 'UPDATE',
      scramble: currentScramble,
      time: currentTime,
      isRunning: running,
      isReady: ready,
      ao5: calculateAO5(currentSolves.map(s => s.time)),
      ao12: calculateAO12(currentSolves.map(s => s.time)),
    };

    if (channelRef.current) {
      try {
        channelRef.current.postMessage(currentState);
      } catch (e) {
        console.warn("Broadcast failed:", e);
      }
    }
  }, [isOverlay]);

  const handleTimerStop = (time: number) => {
    const newSolve: Solve = {
      id: Date.now(),
      time,
      scramble,
      date: Date.now(),
    };
    const newSolves = [...solves, newSolve];
    setSolves(newSolves);

    const newScramble = generateScramble();
    setScramble(newScramble);

    // Broadcast final state
    broadcastState(newScramble, time, false, false, newSolves);
  };

  const handleTimerStateChange = useCallback((running: boolean, ready: boolean, time: number) => {
    broadcastState(scramble, time, running, ready, solves);
  }, [broadcastState, scramble, solves]);

  const openOverlay = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'overlay');
    window.open(url.toString(), 'RC Overlay', 'width=600,height=400');
  };

  const getBgColor = () => {
    switch (bgMode) {
      case 'green': return '#00b140';
      case 'transparent': return 'transparent';
      case 'dark': default: return '#1a1a1a';
    }
  };

  const ao5 = isOverlay ? overlayAO5 : calculateAO5(solves.map(s => s.time));
  const ao12 = isOverlay ? overlayAO12 : calculateAO12(solves.map(s => s.time));

  if (isOverlay) {
    return (
      <div className="container" style={{ backgroundColor: 'transparent' }}>
        <ScrambleDisplay scramble={scramble} />
        <Timer
          onTimerStop={() => { }}
          isOverlay={true}
          externalTime={overlayTime}
          externalIsRunning={overlayIsRunning}
          externalIsReady={overlayIsReady}
        />
        <div className="stats" style={{ marginTop: '1rem', color: 'white', textAlign: 'center', textShadow: '1px 1px 2px black' }}>
          <span style={{ marginRight: '1rem' }}>AO5: {ao5 ? formatTime(ao5) : '-'}</span>
          <span>AO12: {ao12 ? formatTime(ao12) : '-'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ backgroundColor: getBgColor() }}>
      <div className="settings">
        <button
          onClick={openOverlay}
        >
          Open Overlay
        </button>
        <button
          className={bgMode === 'dark' ? 'active' : ''}
          onClick={() => setBgMode('dark')}
        >
          Dark
        </button>
        <button
          className={bgMode === 'green' ? 'active' : ''}
          onClick={() => setBgMode('green')}
        >
          Green
        </button>
      </div>

      <ScrambleDisplay scramble={scramble} />

      <Timer
        onTimerStop={handleTimerStop}
        onStateChange={handleTimerStateChange}
      />

      <div className="stats" style={{ marginTop: '2rem', color: 'white', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', gap: '2rem', justifyContent: 'center' }}>
          <div>AO5: {ao5 ? formatTime(ao5) : '-'}</div>
          <div>AO12: {ao12 ? formatTime(ao12) : '-'}</div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', opacity: 0.8 }}>
          {solves.slice(-5).map((solve, i) => (
            <div key={solve.id} style={{ display: 'flex', flexDirection: 'column', fontSize: '0.9rem' }}>
              <span style={{ opacity: 0.5 }}>{solves.length > 5 ? solves.length - 5 + i + 1 : i + 1}</span>
              <span>{formatTime(solve.time)}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        marginTop: '2rem',
        color: 'rgba(255,255,255,0.5)',
        fontSize: '0.8rem'
      }}>
        Press Space to Start/Stop
      </div>
    </div>
  )
}

export default App
