export type MenuCollection = 'biriyani' | 'savouries' | 'sweets';
const sweetIds = new Set(['kesari', 'sukhiyan', 'kozhukatta', 'ela-ada']);

/** Presentation collections retain the original business/menu categories. */
export function getMenuCollection(item: { id: string; category: string }): MenuCollection {
  if (item.category === 'biriyani') return 'biriyani';
  return sweetIds.has(item.id) ? 'sweets' : 'savouries';
}

export const featuredDishes = {
  savouries: ['pazham-pori', 'parippu-vada', 'egg-puffs'],
  sweets: ['ela-ada', 'kozhukatta', 'kesari'],
} as const;
