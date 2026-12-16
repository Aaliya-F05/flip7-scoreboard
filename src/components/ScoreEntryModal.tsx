import { CSSProperties, FormEvent, useEffect, useState } from 'react';
import { AlertTriangle, Plus, X } from 'lucide-react';
import { Player } from '../types';

interface ScoreEntryModalProps {
  player: Player;
  onAddCardPoints: (playerId: string, points: number) => void;
  onSetManualTotal: (playerId: string, total: number) => void;
  onClose: () => void;
}

type EntryMode = 'add' | 'manual';

interface ViewportRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function readVisualViewport(): ViewportRect {
  const vv = window.visualViewport;
  if (vv) {
    return {
      top: vv.offsetTop,
      left: vv.offsetLeft,
      width: vv.width,
      height: vv.height,
    };
  }
  return {
    top: 0,
    left: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

export function ScoreEntryModal({
  player,
  onAddCardPoints,
  onSetManualTotal,
  onClose,
}: ScoreEntryModalProps) {
  const [mode, setMode] = useState<EntryMode>('add');
  const [cardInput, setCardInput] = useState('');
  const [manualInput, setManualInput] = useState(
    player.pendingScore > 0 ? String(player.pendingScore) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportRect>(readVisualViewport);

  useEffect(() => {
    const scrollY = window.scrollY;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevOverflow = document.body.style.overflow;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    const syncViewport = () => {
      setViewport(readVisualViewport());
    };

    syncViewport();

    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);

      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
    };
  }, []);

  const handleInputFocus = () => {
    const sync = () => setViewport(readVisualViewport());
    requestAnimationFrame(sync);
    window.setTimeout(sync, 120);
    window.setTimeout(sync, 300);
  };

  const handleModeSwitch = (nextMode: EntryMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode === 'manual') {
      setManualInput(player.pendingScore > 0 ? String(player.pendingScore) : '');
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = cardInput.trim();
    if (trimmed === '') {
      setError('Enter card points to add.');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 0) {
      setError('Please enter a whole number (0 or higher).');
      return;
    }
    setError(null);
    onAddCardPoints(player.id, parsed);
    setCardInput('');
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = manualInput.trim();
    if (trimmed === '') {
      setError('Enter the complete round score.');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 0) {
      setError('Please enter a whole number (0 or higher).');
      return;
    }
    setError(null);
    onSetManualTotal(player.id, parsed);
    onClose();
  };

  const backdropStyle = {
    top: `${viewport.top}px`,
    left: `${viewport.left}px`,
    width: `${viewport.width}px`,
    height: `${viewport.height}px`,
    '--vv-offset-top': `${viewport.top}px`,
  } as CSSProperties;

  const isCompactHeight = viewport.height < 430;

  return (
    <div
      className="modal-backdrop score-modal-backdrop"
      style={backdropStyle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="score-modal-title"
      onClick={onClose}
    >
      <div
        className={`modal-panel score-modal-panel ${
          isCompactHeight ? 'is-compact-height' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2
            id="score-modal-title"
            className="modal-title"
            style={{ color: player.color }}
          >
            {player.name}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close score entry"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div
          className="modal-score-summary"
          style={{ color: player.color }}
        >
          <span className="modal-score-label">Current Round Score</span>
          <span className="modal-score-value">{player.pendingScore}</span>
        </div>

        <div className="mode-tabs" role="tablist" aria-label="Score entry mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'add'}
            className={`mode-tab ${mode === 'add' ? 'is-active' : ''}`}
            onClick={() => handleModeSwitch('add')}
          >
            Add Card Points
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'manual'}
            className={`mode-tab ${mode === 'manual' ? 'is-active' : ''}`}
            onClick={() => handleModeSwitch('manual')}
          >
            Enter Total
          </button>
        </div>

        {error && (
          <div className="warning-banner" role="alert">
            <AlertTriangle size={18} strokeWidth={2.4} />
            <span>{error}</span>
          </div>
        )}

        {mode === 'add' ? (
          <form onSubmit={handleAddSubmit}>
            <p className="modal-helper-text">
              Enter a card&rsquo;s points and tap Add. You can add multiple cards in
              a row.
            </p>
            <div className="score-input-row">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                className="score-number-input"
                style={{ color: player.color, caretColor: player.color }}
                placeholder="Points"
                value={cardInput}
                onFocus={handleInputFocus}
                onChange={(e) => {
                  setCardInput(e.target.value);
                  if (error) setError(null);
                }}
              />
              <button type="submit" className="btn-primary modal-submit-btn">
                <Plus size={17} strokeWidth={2.8} />
                <span>Add</span>
              </button>
              <button
                type="button"
                className="btn-primary modal-submit-btn"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleManualSubmit}>
            <p className="modal-helper-text">
              Replaces the current pending round score ({player.pendingScore})
              instead of adding on top.
            </p>
            <div className="score-input-row">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                className="score-number-input"
                style={{ color: player.color, caretColor: player.color }}
                placeholder="Total round score"
                value={manualInput}
                onFocus={handleInputFocus}
                onChange={(e) => {
                  setManualInput(e.target.value);
                  if (error) setError(null);
                }}
              />
              <button type="submit" className="btn-primary modal-submit-btn">
                Set Score
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
