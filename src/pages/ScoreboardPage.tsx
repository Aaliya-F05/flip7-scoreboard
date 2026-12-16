import { useState } from 'react';
import { ArrowLeft, History, RotateCcw, X } from 'lucide-react';
import { PlayerCard } from '../components/PlayerCard';
import { RoundHistory } from '../components/RoundHistory';
import { ScoreEntryModal } from '../components/ScoreEntryModal';
import { Player, RoundRecord } from '../types';

interface ScoreboardPageProps {
  players: Player[];
  currentRound: number;
  roundHistory: RoundRecord[];
  onBack: () => void;
  onAddCardPoints: (playerId: string, points: number) => void;
  onSetManualTotal: (playerId: string, total: number) => void;
  onConfirmScore: (playerId: string) => void;
  onUndo: (playerId: string) => void;
  onNextRound: () => void;
  onResetGame: () => void;
}

export function ScoreboardPage({
  players,
  currentRound,
  roundHistory,
  onBack,
  onAddCardPoints,
  onSetManualTotal,
  onConfirmScore,
  onUndo,
  onNextRound,
  onResetGame,
}: ScoreboardPageProps) {
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const allConfirmed = players.length > 0 && players.every((p) => p.confirmed);
  const highestScore = Math.max(...players.map((p) => p.totalScore), 0);
  const activePlayer = players.find((p) => p.id === activePlayerId) ?? null;

  return (
    <main className="page-shell">
      <header className="scoreboard-top-bar">
        <button
          type="button"
          className="back-icon-btn"
          aria-label="Back to player setup"
          onClick={onBack}
        >
          <ArrowLeft size={30} strokeWidth={2.4} />
        </button>

        <h1 className="scoreboard-heading">SCOREBOARD</h1>

        <div className="scoreboard-utility-actions">
          <button
            type="button"
            className="utility-icon-btn"
            aria-label="View round history"
            title="Round History"
            onClick={() => setShowHistory(true)}
          >
            <History size={18} strokeWidth={2.3} />
          </button>
          <button
            type="button"
            className="utility-icon-btn reset-btn"
            aria-label="Reset game"
            title="Reset Game"
            onClick={() => setShowResetConfirm(true)}
          >
            <RotateCcw size={17} strokeWidth={2.3} />
          </button>
        </div>
      </header>

      <div className="round-control-row">
        <h2 className="round-label">ROUND {currentRound}</h2>
        <button
          type="button"
          className="btn-primary next-round-btn"
          disabled={!allConfirmed}
          title={
            allConfirmed
              ? 'Proceed to the next round'
              : 'Confirm all player scores to unlock Next Round'
          }
          onClick={onNextRound}
        >
          Next Round
        </button>
      </div>

      <section className="scoreboard-grid" aria-label="Player scorecards">
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            isLeader={highestScore > 0 && player.totalScore === highestScore}
            onOpenScoreEntry={setActivePlayerId}
            onConfirmScore={onConfirmScore}
            onUndo={onUndo}
          />
        ))}
      </section>

      {activePlayer && !activePlayer.confirmed && (
        <ScoreEntryModal
          player={activePlayer}
          onAddCardPoints={onAddCardPoints}
          onSetManualTotal={onSetManualTotal}
          onClose={() => setActivePlayerId(null)}
        />
      )}

      {showHistory && (
        <RoundHistory
          roundHistory={roundHistory}
          onClose={() => setShowHistory(false)}
        />
      )}

      {showResetConfirm && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          onClick={() => setShowResetConfirm(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 id="reset-dialog-title" className="modal-title">
                Reset Game?
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close reset confirmation"
                onClick={() => setShowResetConfirm(false)}
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>
            <p className="modal-helper-text">
              This will clear all scores, players, and round history and return to
              the welcome screen.
            </p>
            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn-primary modal-submit-btn"
                onClick={() => setShowResetConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger modal-submit-btn"
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetGame();
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
