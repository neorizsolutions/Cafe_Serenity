import type { CafeMenuItem } from '@/types';

const varieties = [
  ['Hyderabadi', 'ഹൈദരാബാദി', 'An aromatic, rich choice for lunch.'],
  ['Thalappakatti', 'തലപ്പാക്കട്ടി', 'A bold Tamil Nadu style to try alongside Ambur.'],
  ['Chettinad', 'ചെട്ടിനാട്', 'A southern favourite for a more robust flavour.'],
  ['Ravuthar', 'റാവുത്തർ', 'A savoury style, also known as Rowther biriyani.'],
  ['Ambur', 'ആമ്പൂർ', 'A regional Tamil Nadu style named after Ambur.'],
  ['Dhilli Darbar', 'ഡൽഹി ദർബാർ', 'Rich, warming flavours for a hearty lunch.'],
  ['Kozhikode', 'കോഴിക്കോട്', 'A Kerala favourite from the Malabar coast.'],
  ['Malabar', 'മലബാർ', 'An aromatic biriyani from northern Kerala.'],
];

const snacks = [
  ['Cutlet', 'കട്ട്‌ലെറ്റ്', 'A crisp shell with a soft centre.'],
  ['Vada', 'വട', 'A crisp, ring-shaped medu vada for breakfast or with tea.'],
  ['Samosa', 'സമോസ', 'Flaky pastry folded around a savoury filling.'],
  ['Pazham Pori', 'പഴംപൊരി', 'Ripe banana in a light golden batter.'],
  ['Parippu Vada', 'പരിപ്പുവട', 'A crunchy lentil fritter to have with chaaya.'],
  ['Ulli Vada', 'ഉള്ളിവട', 'An onion fritter with crisp, irregular edges.'],
  ['Sukhiyan', 'സുഖിയൻ', 'A sweet green gram filling in a fried shell.'],
  ['Kozhukatta', 'കൊഴുക്കട്ട', 'A soft rice dumpling with a sweet centre.'],
  ['Ela Ada', 'ഇലയട', 'A steamed rice parcel wrapped in banana leaf.'],
  ['Mulaku Bajji', 'മുളക് ബജ്ജി', 'A long chilli fried in batter.'],
  ['Poricha Pathiri', 'പൊരിച്ച പത്തിരി', 'A fried rice bread with a soft middle.'],
  ['Egg Bajji', 'മുട്ട ബജ്ജി', 'A boiled egg in a savoury batter.'],
  ['Idli', 'ഇഡലി', 'Soft, steamed rice cakes. Ask about today’s chutney and sambar.'],
  ['Kesari', 'കേസരി', 'A soft, golden semolina sweet.'],
  ['Egg Puffs', 'മുട്ട പഫ്സ്', 'Layers of flaky pastry around an egg filling.'],
];

const aliases: Record<string, string[]> = {
  'ravuthar-biriyani': ['rowther', 'rawther', 'ravuther'],
  'thalappakatti-biriyani': ['thalapakkatti', 'thalappakkatti', 'thalapakatti'],
  'dhilli-darbar-biriyani': ['delhi darbar'],
  'kozhikode-biriyani': ['calicut'],
  'pazham-pori': ['banana fritter', 'ethakka appam'],
  'parippu-vada': ['dal vada', 'lentil fritter'],
  'ulli-vada': ['onion vada'],
  'ela-ada': ['ilayada', 'ela ada'],
  'sukhiyan': ['sugiyan', 'sukiyan'],
  'kozhukatta': ['kozhukattai'],
  idli: ['idly', 'iddli'],
  vada: ['medu vada', 'uzhunnu vada', 'ഉഴുന്നുവട'],
};

export const BIRIYANI_NAMES = varieties.map(([name]) => name + ' Biriyani');
export const BIRIYANI_PRICES = { half: 90, full: 150 };
export const BREAKFAST_IDS = ['idli', 'vada'];

function dish(name: string, malayalam: string, description: string, biriyani: boolean): CafeMenuItem {
  const id = name.toLowerCase().replaceAll(' ', '-');
  return {
    id, name, malayalam, description, aliases: aliases[id],
    category: biriyani ? 'biriyani' : 'snacks',
    price: biriyani ? BIRIYANI_PRICES.half : id === 'egg-puffs' ? 15 : 12,
    portions: biriyani ? BIRIYANI_PRICES : undefined,
  };
}

export const CAFE_ITEMS: CafeMenuItem[] = [
  ...varieties.map(([, local, description], index) => dish(BIRIYANI_NAMES[index], local + ' ബിരിയാണി', description, true)),
  ...snacks.map(([name, local, description]) => dish(name, local, description, false)),
];

// Keep tea as a separate enquiry until the counter confirms a price.
export const CHAAYA = { id: 'chaaya', name: 'Chaaya', malayalam: 'ചായ', aliases: ['tea', 'chai', 'chaya', 'chaaya', 'chayaa'] };

// The menu uses framed counter scenes. Other pages still need transparent artwork.
export function menuPhoto(id: string) {
  return {
    thumbnail: `/images/menu-photos/thumbs/${id}.webp`,
    preview: `/images/menu-photos/${id}.webp`,
  };
}

function normalise(value: string) {
  return value.normalize('NFC').toLowerCase()
    .replace(/biryani/g, 'biriyani')
    .replace(/ബിര്യാണി|ബിരിയാനി/g, 'ബിരിയാണി')
    .replace(/[\s\-\u200c\u200d]+/g, '');
}

export function matchesDish(item: Pick<CafeMenuItem, 'name' | 'malayalam' | 'aliases'>, query: string) {
  const needle = normalise(query);
  if (!needle) return !query.trim();
  return [item.name, item.malayalam ?? '', ...(item.aliases ?? [])].some(label => normalise(label).includes(needle));
}
