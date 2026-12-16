import { X } from 'lucide-react';
import { RoundRecord, TARGET_SCORE } from '../types';

interface RoundHistoryProps {
  roundHistory: RoundRecord[];
  onClose: () => void;
}

export function RoundHistory({ roundHistory, onClose }: RoundHistoryProps) {
  const reversedHistory = [...roundHistory].reverse();

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="history-modal-title" className="modal-title">
            Round History
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close round history"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {reversedHistory.length === 0 ? (
          <p className="history-empty">
            No completed rounds yet. Confirm all players and tap Next Round to
            record Round 1.
          </p>
        ) : (
          <div className="history-list">
            {reversedHistory.map((round) => (
              <section
                key={round.roundNumber}
                className="history-round-card"
                aria-label={`Round ${round.roundNumber}`}
              >
                <h3 className="history-round-heading">
                  ROUND {round.roundNumber}
                </h3>
                {round.records.map((entry) => (
                  <div
                    key={entry.playerId}
                    className="history-player-row"
                    style={{ color: entry.playerColor }}
                  >
                    <span>{entry.playerName}</span>
                    <span className="history-player-scores">
                      <span>+{entry.roundScore}</span>
                      <span>
                        ({entry.cumulativeScore}/{TARGET_SCORE})
                      </span>
                    </span>
                  </div>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
