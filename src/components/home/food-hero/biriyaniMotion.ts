export type BiriyaniIngredient = 'rice' | 'chicken' | 'sides';
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);
const positions = { chicken: [[-15, -15], [15, 14]], sides: [[-23, 35], [23, 35]] } as const;

export function biriyaniPose(progress: number, kind: BiriyaniIngredient, index = 0) {
  const start = kind === 'rice' ? .755 : kind === 'chicken' ? .82 + index * .025 : .905 + index * .018;
  const duration = kind === 'rice' ? .07 : kind === 'chicken' ? .065 : .04;
  const t = clamp((progress - start) / duration);
  const settled = easeOut(t);
  const target = kind === 'rice' ? [0, 0] : positions[kind][index];
  const angle = kind === 'rice' ? 0 : kind === 'chicken' ? [-35, 30][index] : [-6, 6][index];
  return {
    x: target[0] + (kind === 'rice' ? 0 : index === 0 ? -16 : 20) * (1 - settled),
    y: target[1] + (kind === 'rice' ? -22 : kind === 'chicken' ? -60 : 16) * (1 - settled),
    rotate: angle + (index === 0 ? -24 : 35) * (1 - settled),
    scale: 1 + (kind === 'rice' ? -.22 : kind === 'sides' ? -.12 : .18) * (1 - settled),
    opacity: clamp(t / .22),
  };
}

// Fractions of the sticky scroll distance. Leave room for the first departure and a short final hold.
export const FOOD_TOUR_VALUES = [.181, .38, .56, .61, .755, .91, .98, .98];
export const FOOD_TOUR_TIMES = [0, .26, .46, .52, .63, .82, .95, 1];
