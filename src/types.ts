export interface UserProfile {
  uid: string;
  displayName: string;
  className: string;
  score: number;
  completedWords: string[];
  updatedAt: number;
  currentLevel?: number;
  dailyChallengeCompletedDate?: string;
  dailyStreak?: number;
  photoURL?: string;
}

export type Direction = "across" | "down";

export interface WordData {
  id: string;
  answer: string;
  clue: string;
  direction: Direction;
  x: number;
  y: number;
  number: number;
}

export interface PuzzleLevel {
  id: number;
  title: string;
  gridWidth: number;
  gridHeight: number;
  words: WordData[];
}

export interface GridCell {
  x: number;
  y: number;
  letter: string;
  wordIds: string[];
  number?: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  threshold: number;
  description: string;
}

