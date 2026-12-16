import { Check, Lock, Plus, RotateCcw } from 'lucide-react';
import { Player, TARGET_SCORE } from '../types';

interface PlayerCardProps {
  player: Player;
  isLeader: boolean;
  onOpenScoreEntry: (playerId: string) => void;
  onConfirmScore: (playerId: string) => void;
  onUndo: (playerId: string) => void;
}

function LeaderCrown({ color }: { color: string }) {
  return (
    <svg
      className="leader-crown"
      viewBox="0 0 64 64"
      fill={color}
      aria-label="Current leader"
      role="img"
    >
      <circle cx="11" cy="24" r="5.5" />
      <circle cx="32" cy="14" r="5.5" />
      <circle cx="53" cy="24" r="5.5" />
      <path d="M12 27 L24 36 L32 18 L40 36 L52 27 L47 46 C46.6 47.4 45.4 48 44 48 H20 C18.6 48 17.4 47.4 17 46 Z" />
      <rect x="17" y="51" width="30" height="5" rx="2.5" />
    </svg>
  );
}

export function PlayerCard({
  player,
  isLeader,
  onOpenScoreEntry,
  onConfirmScore,
  onUndo,
}: PlayerCardProps) {
  const canUndo = player.undoStack.length > 0;

  return (
    <article
      className={`player-card ${player.confirmed ? 'is-confirmed' : ''}`}
      style={{ color: player.color }}
      aria-label={`${player.name} scorecard`}
    >
      <div className="player-card-header">
        <div className="player-card-name-group">
          <span className="player-card-name" title={player.name}>
            {player.name}
          </span>
          {isLeader && <LeaderCrown color={player.color} />}
        </div>

        {player.confirmed && (
          <span className="locked-badge" title="Score locked for this round">
            <Lock size={10} strokeWidth={2.6} />
            Locked
          </span>
        )}
      </div>

      <div className="player-card-score-block">
        <p className="player-total-score">
          {player.totalScore}/{TARGET_SCORE}
        </p>
        <p className="player-round-score">
          Round: {player.pendingScore > 0 ? `+${player.pendingScore}` : '0'}
        </p>
      </div>

      <div className="player-card-actions">
        <button
          type="button"
          className="card-icon-btn"
          disabled={!canUndo}
          aria-label={`Undo last score action for ${player.name}`}
          title="Undo"
          onClick={() => onUndo(player.id)}
        >
          <RotateCcw size={21} strokeWidth={2.4} />
        </button>

        <button
          type="button"
          className="card-icon-btn"
          disabled={player.confirmed}
          aria-label={`Add or enter round points for ${player.name}`}
          title="Add points"
          onClick={() => onOpenScoreEntry(player.id)}
        >
          <span className="card-add-box">
            <Plus size={16} strokeWidth={2.8} />
          </span>
        </button>

        <button
          type="button"
          className="card-icon-btn"
          disabled={player.confirmed}
          aria-label={`Confirm round score for ${player.name}`}
          title={player.confirmed ? 'Score confirmed' : 'Confirm round score'}
          onClick={() => onConfirmScore(player.id)}
        >
          <span
            className={`card-confirm-circle ${
              player.confirmed ? 'is-confirmed' : ''
            }`}
          >
            <Check
              size={15}
              strokeWidth={3}
              color={player.confirmed ? '#ffffff' : 'currentColor'}
            />
          </span>
        </button>
      </div>
    </article>
  );
}
