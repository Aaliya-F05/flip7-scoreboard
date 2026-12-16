import { useEffect, useState } from 'react';
import { PlayersPage } from './pages/PlayersPage';
import { ScoreboardPage } from './pages/ScoreboardPage';
import { WelcomePage } from './pages/WelcomePage';
import {
  createInitialGameState,
  GameState,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PLAYER_COLORS,
  Player,
  RoundRecord,
  STORAGE_KEY,
} from './types';

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;

    const validScreen =
      parsed.screen === 'welcome' ||
      parsed.screen === 'players' ||
      parsed.screen === 'scoreboard';

    if (
      !validScreen ||
      !Array.isArray(parsed.players) ||
      parsed.players.length < MIN_PLAYERS ||
      parsed.players.length > MAX_PLAYERS ||
      typeof parsed.currentRound !== 'number' ||
      parsed.currentRound < 1 ||
      !Array.isArray(parsed.roundHistory)
    ) {
      return createInitialGameState();
    }

    const sanitizedPlayers: Player[] = parsed.players.map((p, idx) => ({
      id: typeof p.id === 'string' ? p.id : `player-${Date.now()}-${idx + 1}`,
      name: typeof p.name === 'string' ? p.name : `Player ${idx + 1}`,
      color:
        typeof p.color === 'string'
          ? p.color
          : PLAYER_COLORS[idx % PLAYER_COLORS.length],
      totalScore: typeof p.totalScore === 'number' ? p.totalScore : 0,
      pendingScore: typeof p.pendingScore === 'number' ? p.pendingScore : 0,
      confirmed: Boolean(p.confirmed),
      undoStack: Array.isArray(p.undoStack) ? p.undoStack : [],
    }));

    return {
      screen: parsed.screen!,
      players: sanitizedPlayers,
      currentRound: parsed.currentRound,
      roundHistory: parsed.roundHistory,
    };
  } catch {
    return createInitialGameState();
  }
}

export function App() {
  const [gameState, setGameState] = useState<GameState>(loadSavedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [gameState]);

  const handleGoToPlayers = () => {
    setGameState((prev) => ({ ...prev, screen: 'players' }));
  };

  const handleAddPlayer = () => {
    setGameState((prev) => {
      if (prev.players.length >= MAX_PLAYERS) return prev;
      const usedColors = new Set(prev.players.map((p) => p.color));
      const nextColor =
        PLAYER_COLORS.find((color) => !usedColors.has(color)) ??
        PLAYER_COLORS[prev.players.length % PLAYER_COLORS.length];

      const newPlayer: Player = {
        id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: `Player ${prev.players.length + 1}`,
        color: nextColor,
        totalScore: 0,
        pendingScore: 0,
        confirmed: false,
        undoStack: [],
      };

      return {
        ...prev,
        players: [...prev.players, newPlayer],
      };
    });
  };

  const handleRemovePlayer = (playerId?: string) => {
    setGameState((prev) => {
      if (prev.players.length <= MIN_PLAYERS) return prev;
      const updatedPlayers = playerId
        ? prev.players.filter((p) => p.id !== playerId)
        : prev.players.slice(0, -1);
      return {
        ...prev,
        players: updatedPlayers,
      };
    });
  };

  const handleRenamePlayer = (playerId: string, name: string) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, name } : p
      ),
    }));
  };

  const handleStartGame = () => {
    setGameState((prev) => ({
      ...prev,
      screen: 'scoreboard',
      players: prev.players.map((p, index) => ({
        ...p,
        name: p.name.trim() || `Player ${index + 1}`,
      })),
    }));
  };

  const handleAddCardPoints = (playerId: string, points: number) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId || p.confirmed) return p;
        return {
          ...p,
          undoStack: [
            ...p.undoStack,
            { pendingScore: p.pendingScore, confirmed: p.confirmed },
          ],
          pendingScore: p.pendingScore + points,
        };
      }),
    }));
  };

  const handleSetManualTotal = (playerId: string, total: number) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId || p.confirmed) return p;
        return {
          ...p,
          undoStack: [
            ...p.undoStack,
            { pendingScore: p.pendingScore, confirmed: p.confirmed },
          ],
          pendingScore: total,
        };
      }),
    }));
  };

  const handleConfirmScore = (playerId: string) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId || p.confirmed) return p;
        return {
          ...p,
          undoStack: [
            ...p.undoStack,
            { pendingScore: p.pendingScore, confirmed: false },
          ],
          totalScore: p.totalScore + p.pendingScore,
          confirmed: true,
        };
      }),
    }));
  };

  const handleUndo = (playerId: string) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId || p.undoStack.length === 0) return p;
        const previousSnapshot = p.undoStack[p.undoStack.length - 1];
        const nextStack = p.undoStack.slice(0, -1);

        // If reversing a confirmed score, remove this round's contribution from cumulative total
        const adjustedTotal =
          p.confirmed && !previousSnapshot.confirmed
            ? Math.max(0, p.totalScore - p.pendingScore)
            : p.totalScore;

        return {
          ...p,
          totalScore: adjustedTotal,
          pendingScore: previousSnapshot.pendingScore,
          confirmed: previousSnapshot.confirmed,
          undoStack: nextStack,
        };
      }),
    }));
  };

  const handleNextRound = () => {
    setGameState((prev) => {
      if (!prev.players.every((p) => p.confirmed)) return prev;

      const completedRound: RoundRecord = {
        roundNumber: prev.currentRound,
        records: prev.players.map((p) => ({
          playerId: p.id,
          playerName: p.name,
          playerColor: p.color,
          roundScore: p.pendingScore,
          cumulativeScore: p.totalScore,
        })),
      };

      const resetAndSortedPlayers = [...prev.players]
        .map((p) => ({
          ...p,
          pendingScore: 0,
          confirmed: false,
          undoStack: [],
        }))
        .sort((a, b) => b.totalScore - a.totalScore);

      return {
        ...prev,
        currentRound: prev.currentRound + 1,
        players: resetAndSortedPlayers,
        roundHistory: [...prev.roundHistory, completedRound],
      };
    });
  };

  const handleResetGame = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setGameState(createInitialGameState());
  };

  if (gameState.screen === 'welcome') {
    return <WelcomePage onStart={handleGoToPlayers} />;
  }

  if (gameState.screen === 'players') {
    return (
      <PlayersPage
        players={gameState.players}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
        onRenamePlayer={handleRenamePlayer}
        onStartGame={handleStartGame}
      />
    );
  }

  return (
    <ScoreboardPage
      players={gameState.players}
      currentRound={gameState.currentRound}
      roundHistory={gameState.roundHistory}
      onBack={handleGoToPlayers}
      onAddCardPoints={handleAddCardPoints}
      onSetManualTotal={handleSetManualTotal}
      onConfirmScore={handleConfirmScore}
      onUndo={handleUndo}
      onNextRound={handleNextRound}
      onResetGame={handleResetGame}
    />
  );
}

export default App;
