import { useState } from 'react';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { MAX_PLAYERS, MIN_PLAYERS, Player } from '../types';

interface PlayersPageProps {
  players: Player[];
  onAddPlayer: () => void;
  onRemovePlayer: (playerId?: string) => void;
  onRenamePlayer: (playerId: string, name: string) => void;
  onStartGame: () => void;
}

export function PlayersPage({
  players,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onStartGame,
}: PlayersPageProps) {
  const [warning, setWarning] = useState<string | null>(null);

  const handleAddClick = () => {
    if (players.length >= MAX_PLAYERS) {
      setWarning(`Maximum ${MAX_PLAYERS} players allowed.`);
      return;
    }
    setWarning(null);
    onAddPlayer();
  };

  const handleRemoveClick = (playerId?: string) => {
    if (players.length <= MIN_PLAYERS) {
      setWarning(`Minimum ${MIN_PLAYERS} players required.`);
      return;
    }
    setWarning(null);
    onRemovePlayer(playerId);
  };

  const handleNameChange = (playerId: string, value: string) => {
    if (warning) setWarning(null);
    onRenamePlayer(playerId, value);
  };

  const handleStartClick = () => {
    if (players.length < MIN_PLAYERS) {
      setWarning(`At least ${MIN_PLAYERS} players are required to start.`);
      return;
    }
    if (players.length > MAX_PLAYERS) {
      setWarning(`Maximum ${MAX_PLAYERS} players allowed.`);
      return;
    }
    const hasEmptyName = players.some((player) => player.name.trim() === '');
    if (hasEmptyName) {
      setWarning('Please enter a name for every player.');
      return;
    }
    setWarning(null);
    onStartGame();
  };

  return (
    <main className="page-shell">
      <header className="players-header">
        <div>
          <h1 className="players-title">Players</h1>
          <p className="players-subtitle">
            Min. {MIN_PLAYERS} players and Max. {MAX_PLAYERS} players
          </p>
        </div>

        <button
          type="button"
          className="btn-primary start-game-btn"
          onClick={handleStartClick}
        >
          <span>
            Start
            <br />
            Game
          </span>
        </button>
      </header>

      {warning && (
        <div className="warning-banner" role="alert">
          <AlertTriangle size={20} strokeWidth={2.4} />
          <span>{warning}</span>
        </div>
      )}

      <section className="players-list" aria-label="Player list">
        {players.map((player, index) => (
          <div key={player.id} className="player-row">
            <div
              className="player-number-circle"
              style={{ color: player.color }}
              aria-hidden="true"
            >
              {index + 1}
            </div>

            <input
              type="text"
              className="player-name-input"
              style={{ color: player.color }}
              value={player.name}
              placeholder={`Player ${index + 1}`}
              maxLength={24}
              aria-label={`Player ${index + 1} name`}
              onChange={(e) => handleNameChange(player.id, e.target.value)}
            />

            <button
              type="button"
              className="player-delete-btn"
              style={{ color: player.color }}
              aria-label={`Remove ${player.name || `Player ${index + 1}`}`}
              onClick={() => handleRemoveClick(player.id)}
            >
              <Trash2 size={24} strokeWidth={2.1} />
            </button>
          </div>
        ))}
      </section>

      <footer className="players-actions">
        <button
          type="button"
          className={`btn-danger players-action-btn ${
            players.length <= MIN_PLAYERS ? 'is-limit' : ''
          }`}
          aria-disabled={players.length <= MIN_PLAYERS}
          onClick={() => handleRemoveClick()}
        >
          <Minus size={18} strokeWidth={2.8} />
          <span>Remove</span>
        </button>

        <button
          type="button"
          className={`btn-primary players-action-btn ${
            players.length >= MAX_PLAYERS ? 'is-limit' : ''
          }`}
          aria-disabled={players.length >= MAX_PLAYERS}
          onClick={handleAddClick}
        >
          <Plus size={18} strokeWidth={2.8} />
          <span>Add Player</span>
        </button>
      </footer>
    </main>
  );
}
