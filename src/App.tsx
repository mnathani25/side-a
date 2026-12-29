import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_QUEUE,
  type Listener,
  type QueueItem,
  TRACK_CATALOG,
  type Track,
  formatTime,
  otherListener,
} from './data/tracks';
import { insertAlternatingPick, removeUpcomingItem } from './lib/queue';
import { SleeveArt } from './components/SleeveArt';
import { PickSheet } from './components/PickSheet';
import { QueueDrawer } from './components/QueueDrawer';
import {
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  SwapIcon,
  UndoIcon,
} from './components/Icons';

const STORAGE_KEY = 'side-a-room-v1';
const SLEEVE_MS = 200;

interface UndoSnapshot {
  queue: QueueItem[];
  currentIndex: number;
  turnOwner: Listener;
  label: string;
}

interface PersistedState {
  queue: QueueItem[];
  currentIndex: number;
  turnOwner: Listener;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      Array.isArray(parsed.queue) &&
      parsed.queue.length > 0 &&
      typeof parsed.currentIndex === 'number' &&
      parsed.currentIndex >= 0 &&
      parsed.currentIndex < parsed.queue.length &&
      (parsed.turnOwner === 'Ada' || parsed.turnOwner === 'Jo')
    ) {
      return {
        queue: parsed.queue,
        currentIndex: parsed.currentIndex,
        turnOwner: parsed.turnOwner,
      };
    }
  } catch {
    // Ignore storage issues and fall back to default seeded queue
  }
  return {
    queue: INITIAL_QUEUE,
    currentIndex: 0,
    turnOwner: 'Ada',
  };
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [queue, setQueue] = useState<QueueItem[]>(initial.queue);
  const [currentIndex, setCurrentIndex] = useState<number>(initial.currentIndex);
  const [turnOwner, setTurnOwner] = useState<Listener>(initial.turnOwner);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(48);

  const [isPickOpen, setIsPickOpen] = useState<boolean>(false);
  const [isQueueOpen, setIsQueueOpen] = useState<boolean>(false);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [lastInsertedUid, setLastInsertedUid] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; canUndo?: boolean } | null>(null);

  // Track sleeve transition animation (200 ms slide, respects reduced motion)
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [exitingItem, setExitingItem] = useState<QueueItem | null>(null);
  const [transitionKey, setTransitionKey] = useState<number>(0);

  const exitTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const insertHighlightTimerRef = useRef<number | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef<boolean>(false);

  const currentItem = queue[currentIndex] ?? queue[0];
  const currentDuration = currentItem.track.durationSec;

  // Next three picks displayed below the cover
  const nextThree = useMemo(
    () => queue.slice(currentIndex + 1, currentIndex + 4),
    [queue, currentIndex],
  );

  const queuedTrackIds = useMemo(
    () => new Set(queue.slice(currentIndex).map((item) => item.track.id)),
    [queue, currentIndex],
  );

  const progressPct = Math.min(100, Math.max(0, (elapsedSec / currentDuration) * 100));

  // Persist local room state
  useEffect(() => {
    try {
      const payload: PersistedState = { queue, currentIndex, turnOwner };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Safe no-op if storage is unavailable
    }
  }, [queue, currentIndex, turnOwner]);

  const showToast = useCallback((message: string, canUndo = false) => {
    setToast({ message, canUndo });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const changeTrack = useCallback(
    (targetIndex: number, dir: 'next' | 'prev') => {
      if (targetIndex < 0 || targetIndex >= queue.length || targetIndex === currentIndex) {
        return;
      }
      const prevItem = queue[currentIndex];
      setSlideDir(dir);
      setTransitionKey((k) => k + 1);
      if (!prefersReducedMotion()) {
        setExitingItem(prevItem);
        if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = window.setTimeout(() => {
          setExitingItem(null);
        }, SLEEVE_MS);
      } else {
        setExitingItem(null);
      }
      setCurrentIndex(targetIndex);
      setElapsedSec(0);
    },
    [queue, currentIndex],
  );

  const handleNext = useCallback(() => {
    const nextIdx = currentIndex + 1 < queue.length ? currentIndex + 1 : 0;
    changeTrack(nextIdx, 'next');
  }, [currentIndex, queue.length, changeTrack]);

  const handlePrev = useCallback(() => {
    if (elapsedSec > 4) {
      setElapsedSec(0);
      return;
    }
    const prevIdx = currentIndex - 1 >= 0 ? currentIndex - 1 : queue.length - 1;
    changeTrack(prevIdx, 'prev');
  }, [elapsedSec, currentIndex, queue.length, changeTrack]);

  // Silent simulated progress ticker
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      if (isScrubbingRef.current) return;
      setElapsedSec((prev) => {
        if (prev + 1 >= currentDuration) {
          // Advance on the next tick cleanly
          window.setTimeout(() => {
            handleNext();
          }, 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, currentDuration, handleNext]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (insertHighlightTimerRef.current) window.clearTimeout(insertHighlightTimerRef.current);
    };
  }, []);

  // Pass the turn: switch who can pick, then open the compact selection sheet
  const handlePassTurn = useCallback(() => {
    const nextPicker = otherListener(turnOwner);
    setTurnOwner(nextPicker);
    setIsQueueOpen(false);
    setIsPickOpen(true);
  }, [turnOwner]);

  // Insert a chosen fictional track into the alternating queue order
  const handlePickTrack = useCallback(
    (track: Track) => {
      const uid = `pick-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setUndoStack((prev) => [
        ...prev,
        {
          queue,
          currentIndex,
          turnOwner,
          label: `${track.title} (${turnOwner})`,
        },
      ]);

      const { nextQueue } = insertAlternatingPick(queue, currentIndex, track, turnOwner, uid);
      setQueue(nextQueue);
      setIsPickOpen(false);
      setLastInsertedUid(uid);

      if (insertHighlightTimerRef.current) {
        window.clearTimeout(insertHighlightTimerRef.current);
      }
      insertHighlightTimerRef.current = window.setTimeout(() => {
        setLastInsertedUid(null);
      }, 1500);

      showToast(`Queued “${track.title}” for ${turnOwner}`, true);
    },
    [queue, currentIndex, turnOwner, showToast],
  );

  // Undo last pick (or removal)
  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setQueue(last.queue);
      setCurrentIndex(last.currentIndex);
      setTurnOwner(last.turnOwner);
      setLastInsertedUid(null);
      showToast(`Undid ${last.label}`, false);
      return prev.slice(0, -1);
    });
  }, [showToast]);

  const handleRemoveUpcoming = useCallback(
    (uid: string) => {
      const target = queue.find((i) => i.uid === uid);
      if (!target) return;
      setUndoStack((prev) => [
        ...prev,
        {
          queue,
          currentIndex,
          turnOwner,
          label: `removal of ${target.track.title}`,
        },
      ]);
      const updated = removeUpcomingItem(queue, currentIndex, uid);
      setQueue(updated);
      showToast(`Removed “${target.track.title}”`, true);
    },
    [queue, currentIndex, turnOwner, showToast],
  );

  const handleResetRoom = useCallback(() => {
    setQueue(INITIAL_QUEUE);
    setCurrentIndex(0);
    setTurnOwner('Ada');
    setElapsedSec(48);
    setIsPlaying(true);
    setUndoStack([]);
    setIsQueueOpen(false);
    setIsPickOpen(false);
    setExitingItem(null);
    showToast('Room reset to initial Side A stack', false);
  }, [showToast]);

  // Scrubbing handlers
  const updateScrubFromClientX = useCallback(
    (clientX: number) => {
      const rail = railRef.current;
      if (!rail) return;
      const rect = rail.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      setElapsedSec(Math.round(ratio * currentDuration));
    },
    [currentDuration],
  );

  const handlePointerDownScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateScrubFromClientX(e.clientX);
  };

  const handlePointerMoveScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    updateScrubFromClientX(e.clientX);
  };

  const handlePointerUpScrub = () => {
    isScrubbingRef.current = false;
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setElapsedSec((s) => Math.min(currentDuration, s + 10));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setElapsedSec((s) => Math.max(0, s - 10));
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (isPickOpen) setIsPickOpen(false);
        if (isQueueOpen) setIsQueueOpen(false);
        return;
      }

      if (isTyping) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.code === 'Space' && !isPickOpen && !isQueueOpen) {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 'p' && !isQueueOpen) {
        e.preventDefault();
        handlePassTurn();
      } else if (e.key.toLowerCase() === 'z' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'ArrowRight' && !isPickOpen && !isQueueOpen) {
        handleNext();
      } else if (e.key === 'ArrowLeft' && !isPickOpen && !isQueueOpen) {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPickOpen, isQueueOpen, handleUndo, handlePassTurn, handleNext, handlePrev]);

  const nextUpPicker = otherListener(turnOwner);

  return (
    <div className="page-shell">
      {/* Understated editorial framing on wider viewports */}
      <aside className="editorial-rail" aria-label="About Side A">
        <span className="editorial-eyebrow">
          <span className="listener-dot ada" />
          <span className="listener-dot jo" />
          Interactive prototype
        </span>
        <h2 className="editorial-title">Side A</h2>
        <p className="editorial-caption">
          What if a music queue felt like passing a record back and forth?
        </p>

        <div className="editorial-swatches" aria-label="Color palette">
          <span className="swatch">
            <span className="swatch-dot" style={{ background: 'var(--coral)' }} />
            Ada · Coral
          </span>
          <span className="swatch">
            <span className="swatch-dot" style={{ background: 'var(--peach)' }} />
            Peach
          </span>
          <span className="swatch">
            <span className="swatch-dot" style={{ background: 'var(--cobalt)' }} />
            Jo · Cobalt
          </span>
        </div>

        <div className="editorial-divider" />

        <div className="shortcut-list" aria-label="Keyboard shortcuts">
          <span className="kbd">Space</span>
          <span>Play / pause silent preview</span>
          <span className="kbd">P</span>
          <span>Pass the turn &amp; pick a track</span>
          <span className="kbd">Z</span>
          <span>Undo last pick</span>
          <span className="kbd">← →</span>
          <span>Slide previous / next sleeve</span>
        </div>
      </aside>

      {/* Primary 390 × 844 listening room */}
      <div className="room-frame">
        <header className="room-header">
          <div className="brand-group">
            <h1 className="wordmark">Side A</h1>
            <span className="room-subtitle">A listening room for two</span>
          </div>

          <button
            type="button"
            className="turn-badge"
            onClick={handlePassTurn}
            title={`Currently ${turnOwner}'s pick — tap to pass the turn`}
            aria-label={`Currently ${turnOwner}'s turn. Tap to pass turn to ${nextUpPicker}.`}
          >
            <span className="duo-dots" aria-hidden="true">
              <span className={`listener-dot ada ${turnOwner === 'Ada' ? '' : 'inactive'}`} />
              <span className={`listener-dot jo ${turnOwner === 'Jo' ? '' : 'inactive'}`} />
            </span>
            <span>{turnOwner}’s turn</span>
          </button>
        </header>

        <main className="room-main">
          {/* Generative square cover sleeve with 200 ms slide transition */}
          <div className="sleeve-stage">
            <button
              type="button"
              id="sleeve-toggle-play"
              className="sleeve-button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? `Pause ${currentItem.track.title}` : `Play ${currentItem.track.title}`}
            >
              {exitingItem && (
                <div
                  key={`exit-${exitingItem.uid}-${transitionKey}`}
                  className={`sleeve-slide ${slideDir === 'next' ? 'exit-next' : 'exit-prev'}`}
                >
                  <SleeveArt seed={exitingItem.track.artSeed} size="cover" className="sleeve-svg" />
                </div>
              )}
              <div
                key={`enter-${currentItem.uid}-${transitionKey}`}
                className={`sleeve-slide ${
                  transitionKey === 0 ? '' : slideDir === 'next' ? 'enter-next' : 'enter-prev'
                }`}
              >
                <SleeveArt
                  seed={currentItem.track.artSeed}
                  title={currentItem.track.title}
                  size="cover"
                  className="sleeve-svg"
                />
              </div>
            </button>

            <span className="sleeve-picker-chip">
              <span className={`listener-dot ${currentItem.pickedBy.toLowerCase()}`} />
              Picked by {currentItem.pickedBy}
            </span>

            <span
              className={`sleeve-state-chip ${!isPlaying ? 'visible' : ''}`}
              aria-hidden="true"
            >
              {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
            </span>
          </div>

          {/* Track heading + compact transport */}
          <section className="now-playing" aria-label="Now playing">
            <div className="track-heading-row">
              <div className="track-meta">
                <h2 className="track-title" title={currentItem.track.title}>
                  {currentItem.track.title}
                </h2>
                <p className="track-artist">
                  {currentItem.track.artist}
                  <span className="dot-sep" aria-hidden="true">·</span>
                  {currentItem.track.record}
                </p>
              </div>

              <div className="transport-compact" role="group" aria-label="Playback controls">
                <button
                  type="button"
                  id="prev-track-btn"
                  className="icon-btn"
                  onClick={handlePrev}
                  aria-label="Previous track"
                >
                  <PrevIcon size={16} />
                </button>
                <button
                  type="button"
                  id="play-pause-btn"
                  className="play-btn"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
                </button>
                <button
                  type="button"
                  id="next-track-btn"
                  className="icon-btn"
                  onClick={handleNext}
                  aria-label="Next track"
                >
                  <NextIcon size={16} />
                </button>
              </div>
            </div>

            {/* Silent simulated progress bar */}
            <div className="progress-block">
              <div
                ref={railRef}
                className="progress-rail"
                role="slider"
                tabIndex={0}
                aria-label="Track progress"
                aria-valuemin={0}
                aria-valuemax={currentDuration}
                aria-valuenow={elapsedSec}
                aria-valuetext={`${formatTime(elapsedSec)} of ${formatTime(currentDuration)}`}
                onPointerDown={handlePointerDownScrub}
                onPointerMove={handlePointerMoveScrub}
                onPointerUp={handlePointerUpScrub}
                onPointerCancel={handlePointerUpScrub}
                onKeyDown={handleScrubKeyDown}
              >
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                  <div className="progress-thumb" style={{ left: `${progressPct}%` }} />
                </div>
              </div>
              <div className="progress-times">
                <span>{formatTime(elapsedSec)}</span>
                <span className="progress-status-note">
                  {isPlaying ? 'Silent preview' : 'Paused'}
                </span>
                <span>{formatTime(currentDuration)}</span>
              </div>
            </div>
          </section>

          {/* Next three picks alternating between Ada and Jo */}
          <section className="queue-section" aria-label="Up next">
            <div className="section-header">
              <h3 className="section-label">Up next</h3>
              <button
                type="button"
                id="see-all-queue-btn"
                className="text-link"
                onClick={() => setIsQueueOpen(true)}
              >
                See all ({Math.max(0, queue.length - currentIndex - 1)})
              </button>
            </div>

            <ul className="up-next-list">
              {nextThree.length === 0 ? (
                <li className="empty-state" style={{ padding: '12px 0' }}>
                  End of Side A — pass the turn to add a record.
                </li>
              ) : (
                nextThree.map((item, offset) => {
                  const targetIdx = currentIndex + 1 + offset;
                  const isNew = item.uid === lastInsertedUid;
                  return (
                    <li key={item.uid}>
                      <button
                        type="button"
                        className={`queue-row ${isNew ? 'just-inserted' : ''}`}
                        onClick={() => changeTrack(targetIdx, 'next')}
                        aria-label={`Play ${item.track.title} picked by ${item.pickedBy}`}
                      >
                        <div className="thumb-wrap">
                          <SleeveArt seed={item.track.artSeed} size="thumb" className="sleeve-svg" />
                        </div>
                        <div className="row-info">
                          <span className="row-title">{item.track.title}</span>
                          <span className="row-artist">{item.track.artist}</span>
                        </div>
                        <div className="row-picker">
                          <span className="picker-tag">
                            <span className={`listener-dot ${item.pickedBy.toLowerCase()}`} />
                            {item.pickedBy}
                          </span>
                          <span className="row-duration">{formatTime(item.track.durationSec)}</span>
                        </div>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </section>
        </main>

        {/* Primary controls: Pass the turn + Undo */}
        <footer className="room-footer">
          <div className="action-row">
            <button
              type="button"
              id="pass-turn-btn"
              className="pass-turn-btn"
              onClick={handlePassTurn}
            >
              <SwapIcon size={15} />
              <span>Pass the turn</span>
              <span className="pass-turn-sub">· {nextUpPicker} picks</span>
            </button>
            <button
              type="button"
              id="undo-pick-btn"
              className="undo-btn"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              aria-label={
                undoStack.length > 0
                  ? `Undo last action: ${undoStack[undoStack.length - 1].label}`
                  : 'Undo last pick (nothing to undo)'
              }
              title={
                undoStack.length > 0
                  ? `Undo ${undoStack[undoStack.length - 1].label}`
                  : 'Nothing to undo yet'
              }
            >
              <UndoIcon size={15} />
              <span>Undo</span>
            </button>
          </div>
        </footer>

        {/* Transient status toast */}
        {toast && (
          <div className="toast-bar" role="status" aria-live="polite">
            <span>{toast.message}</span>
            {toast.canUndo && undoStack.length > 0 && (
              <button type="button" className="toast-action" onClick={handleUndo}>
                Undo
              </button>
            )}
          </div>
        )}

        {/* Compact selection sheet triggered by Pass the turn */}
        <PickSheet
          isOpen={isPickOpen}
          picker={turnOwner}
          catalog={TRACK_CATALOG}
          queuedTrackIds={queuedTrackIds}
          onSelect={handlePickTrack}
          onClose={() => setIsPickOpen(false)}
        />

        {/* Full queue drawer */}
        <QueueDrawer
          isOpen={isQueueOpen}
          queue={queue}
          currentIndex={currentIndex}
          onJumpTo={(idx) => changeTrack(idx, idx >= currentIndex ? 'next' : 'prev')}
          onRemove={handleRemoveUpcoming}
          onReset={handleResetRoom}
          onClose={() => setIsQueueOpen(false)}
        />
      </div>
    </div>
  );
}

export default App;
