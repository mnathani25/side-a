import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LISTENER_META,
  type Listener,
  type Mood,
  type Track,
  formatTime,
} from '../data/tracks';
import { SleeveArt } from './SleeveArt';
import { CloseIcon } from './Icons';

interface PickSheetProps {
  isOpen: boolean;
  picker: Listener;
  catalog: Track[];
  queuedTrackIds: Set<string>;
  onSelect: (track: Track) => void;
  onClose: () => void;
}

const MOODS: Array<'All' | Mood> = ['All', 'Late night', 'Warm synth', 'Acoustic', 'Bossa'];

export const PickSheet: React.FC<PickSheetProps> = (props) => {
  if (!props.isOpen) return null;
  return <PickSheetContent {...props} />;
};

const PickSheetContent: React.FC<PickSheetProps> = ({
  picker,
  catalog,
  queuedTrackIds,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeMood, setActiveMood] = useState<'All' | Mood>('All');
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      searchRef.current?.focus();
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((track) => {
      const moodOk = activeMood === 'All' || track.mood === activeMood;
      const queryOk =
        !q ||
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.mood.toLowerCase().includes(q);
      return moodOk && queryOk;
    });
  }, [catalog, query, activeMood]);

  const meta = LISTENER_META[picker];
  const dotClass = picker.toLowerCase();

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pick-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-header">
          <div className="sheet-title-group">
            <span className="sheet-eyebrow">
              <span className={`listener-dot ${dotClass}`} />
              {meta.name}’s turn to pick · {meta.tagline}
            </span>
            <h2 id="pick-sheet-title" className="sheet-title">
              Slip a record in
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close track picker"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="sheet-controls">
          <input
            ref={searchRef}
            id="track-search-input"
            type="search"
            className="search-input"
            placeholder="Search fictional tracks or artists…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tracks"
          />
          <div className="chip-row" role="tablist" aria-label="Filter by mood">
            {MOODS.map((mood) => (
              <button
                key={mood}
                type="button"
                role="tab"
                aria-selected={activeMood === mood}
                className={`filter-chip ${activeMood === mood ? 'active' : ''}`}
                onClick={() => setActiveMood(mood)}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>

        <ul className="sheet-list" aria-label="Available tracks">
          {filtered.length === 0 ? (
            <li className="empty-state">No tracks match “{query}”. Try another mood.</li>
          ) : (
            filtered.map((track) => {
              const alreadyQueued = queuedTrackIds.has(track.id);
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    className="catalog-row"
                    onClick={() => onSelect(track)}
                  >
                    <div className="catalog-thumb">
                      <SleeveArt seed={track.artSeed} size="thumb" className="sleeve-svg" />
                    </div>
                    <div className="row-info">
                      <span className="row-title">{track.title}</span>
                      <span className="row-artist">
                        {track.artist} · {track.mood} · {formatTime(track.durationSec)}
                      </span>
                    </div>
                    <span className="add-pill">
                      {alreadyQueued ? 'Add again' : 'Insert'}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
};
