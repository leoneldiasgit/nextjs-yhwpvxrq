export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PCPart {
  id: string;
  name: string;
  description: string;
  image: string;
  color: string;
  category: 'hardware' | 'storage' | 'power' | 'cooling' | 'connectivity';
  dropZoneId: string;
  funFact: string;
}

export interface DropZoneType {
  id: string;
  label: string;
  acceptsPartId: string;
  filled: boolean;
  correct: boolean | null;
}

export interface GameState {
  parts: PCPart[];
  dropZones: DropZoneType[];
  score: number;
  xp: number;
  lives: number;
  combo: number;
  maxCombo: number;
  phase: 'playing' | 'success' | 'failed' | 'completed';
  difficulty: Difficulty;
  hintsUsed: number;
  attempts: number;
}
