export type Screen = 'welcome' | 'players' | 'scoreboard';

export interface UndoSnapshot {
  pendingScore: number;
  confirmed: boolean;
}

export interface Player {
  id: string;
  name: string;
  color: string;
  totalScore: number;
  pendingScore: number;
  confirmed: boolean;
  undoStack: UndoSnapshot[];
}

export interface RoundPlayerRecord {
  playerId: string;
  playerName: string;
  playerColor: string;
  roundScore: number;
  cumulativeScore: number;
}

export interface RoundRecord {
  roundNumber: number;
  records: RoundPlayerRecord[];
}

export interface GameState {
  screen: Screen;
  players: Player[];
  currentRound: number;
  roundHistory: RoundRecord[];
}

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const TARGET_SCORE = 200;

export const PLAYER_COLORS: readonly string[] = [
  '#a39e85', // Player 1
  '#d7e336', // Player 2
  '#dc546c', // Player 3
  '#48c5b0', // Player 4
  '#3cb04d', // Player 5
  '#ab59a0', // Player 6
  '#d77f7b', // Player 7
  '#b5d781', // Player 8
  '#f5952f', // Player 9
  '#e72230', // Player 10
];

export const STORAGE_KEY = 'flip7_scoreboard_state_v1';

export function createInitialPlayers(count = MIN_PLAYERS): Player[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `player-${Date.now()}-${index + 1}`,
    name: `Player ${index + 1}`,
    color: PLAYER_COLORS[index],
    totalScore: 0,
    pendingScore: 0,
    confirmed: false,
    undoStack: [],
  }));
}

export function createInitialGameState(): GameState {
  return {
    screen: 'welcome',
    players: createInitialPlayers(MIN_PLAYERS),
    currentRound: 1,
    roundHistory: [],
  };
}
