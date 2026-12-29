import React from 'react';
import { type QueueItem, formatTime } from '../data/tracks';
import { SleeveArt } from './SleeveArt';
import { CloseIcon, TrashIcon } from './Icons';

interface QueueDrawerProps {
  isOpen: boolean;
  queue: QueueItem[];
  currentIndex: number;
  onJumpTo: (index: number) => void;
  onRemove: (uid: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export const QueueDrawer: React.FC<QueueDrawerProps> = ({
  isOpen,
  queue,
  currentIndex,
  onJumpTo,
  onRemove,
  onReset,
  onClose,
}) => {
  if (!isOpen) return null;

  const totalSec = queue.reduce((sum, item) => sum + item.track.durationSec, 0);

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="queue-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-header">
          <div className="sheet-title-group">
            <span className="sheet-eyebrow">
              {queue.length} tracks · {Math.round(totalSec / 60)} min session
            </span>
            <h2 id="queue-drawer-title" className="sheet-title">
              Full stack
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close full queue"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <ul className="sheet-list" aria-label="Full listening queue">
          {queue.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            const isUpcoming = idx > currentIndex;
            return (
              <li
                key={item.uid}
                className={`queue-drawer-row ${isCurrent ? 'current' : ''}`}
              >
                <button
                  type="button"
                  className="queue-jump-btn"
                  onClick={() => {
                    onJumpTo(idx);
                    onClose();
                  }}
                >
                  <div className="thumb-wrap">
                    <SleeveArt seed={item.track.artSeed} size="thumb" className="sleeve-svg" />
                  </div>
                  <div className="row-info" style={{ flex: 1 }}>
                    <span className="row-title">
                      {isCurrent ? '♪ ' : ''}
                      {item.track.title}
                    </span>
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
                {isUpcoming ? (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onRemove(item.uid)}
                    aria-label={`Remove ${item.track.title}`}
                    title="Remove from queue"
                  >
                    <TrashIcon size={14} />
                  </button>
                ) : (
                  <span style={{ width: 34 }} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>

        <div className="sheet-footer">
          <span className="room-subtitle">Local demo state — saved in browser</span>
          <button type="button" className="text-link" onClick={onReset}>
            Reset room
          </button>
        </div>
      </div>
    </div>
  );
};
