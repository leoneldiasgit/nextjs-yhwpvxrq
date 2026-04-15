import { create } from 'zustand';
import { GameState, PCPart, Difficulty, DropZoneType } from '../types';
import { PC_PARTS, DROP_ZONES } from '../data/parts';

interface GameStore extends GameState {
  draggedPart: PCPart | null;
  showFeedback: boolean;
  feedbackData: {
    correct: boolean;
    part: PCPart | null;
    message: string;
  } | null;
  setDraggedPart: (part: PCPart | null) => void;
  dropPart: (dropZoneId: string) => void;
  useHint: () => void;
  resetGame: (difficulty?: Difficulty) => void;
  hideFeedback: () => void;
}

const shuffleArray = <T>(arr: T[]): T[] =>
  [...arr].sort(() => Math.random() - 0.5);

const getInitialState = (difficulty: Difficulty = 'easy'): GameState => {
  const count = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
  const selectedParts = shuffleArray(PC_PARTS).slice(0, count);
  const selectedZones: DropZoneType[] = DROP_ZONES.filter((z) =>
    selectedParts.some((p) => p.dropZoneId === z.id)
  ).map((z) => ({ ...z, filled: false, correct: null }));

  return {
    parts: shuffleArray(selectedParts),
    dropZones: shuffleArray(selectedZones),
    score: 0,
    xp: 0,
    lives: 3,
    combo: 0,
    maxCombo: 0,
    phase: 'playing',
    difficulty,
    hintsUsed: 0,
    attempts: 0,
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...getInitialState(),
  draggedPart: null,
  showFeedback: false,
  feedbackData: null,

  setDraggedPart: (part) => set({ draggedPart: part }),

  dropPart: (dropZoneId) => {
    const { draggedPart, dropZones, parts, score, xp, lives, combo } = get();
    if (!draggedPart) return;

    const zone = dropZones.find((z) => z.id === dropZoneId);
    if (!zone || zone.filled) return;

    const isCorrect = zone.acceptsPartId === draggedPart.id;
    const newCombo = isCorrect ? combo + 1 : 0;
    const multiplier = newCombo > 1 ? newCombo : 1;
    const pointsGained = isCorrect ? 100 * multiplier : 0;
    const xpGained = isCorrect ? 20 * multiplier : 0;
    const newLives = isCorrect ? lives : lives - 1;

    const updatedZones = dropZones.map((z) =>
      z.id === dropZoneId ? { ...z, filled: isCorrect, correct: isCorrect } : z
    );
    const updatedParts = isCorrect
      ? parts.filter((p) => p.id !== draggedPart.id)
      : parts;

    const allCorrect = updatedZones.every((z) => z.filled && z.correct);
    const phase =
      newLives <= 0 ? 'failed' : allCorrect ? 'completed' : 'playing';

    const feedbackMessage = isCorrect
      ? newCombo > 1
        ? `🔥 COMBO x${newCombo}! +${pointsGained} pts`
        : `✅ Correto! +${pointsGained} pts`
      : `❌ Incorreto! -1 vida`;

    set({
      dropZones: updatedZones,
      parts: updatedParts,
      score: score + pointsGained,
      xp: xp + xpGained,
      lives: newLives,
      combo: newCombo,
      maxCombo: Math.max(get().maxCombo, newCombo),
      phase,
      attempts: get().attempts + 1,
      draggedPart: null,
      showFeedback: true,
      feedbackData: {
        correct: isCorrect,
        part: draggedPart,
        message: feedbackMessage,
      },
    });
  },

  useHint: () => {
    const { hintsUsed } = get();
    if (hintsUsed >= 3) return;
    set({ hintsUsed: hintsUsed + 1 });
  },

  hideFeedback: () => set({ showFeedback: false, feedbackData: null }),

  resetGame: (difficulty = 'easy') =>
    set({
      ...getInitialState(difficulty),
      draggedPart: null,
      showFeedback: false,
      feedbackData: null,
    }),
}));
