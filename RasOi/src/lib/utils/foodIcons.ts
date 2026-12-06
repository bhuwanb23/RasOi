/** Presentation-only slug → emoji map (Phase B shell icons). Not data; no meaning beyond the glyph. */
const MAP: Record<string, string> = {
  tomato: '🍅', onion: '🧅', potato: '🥔', 'coriander-leaves': '🌿', 'curry-leaves': '🍃',
  'green-chilli': '🌶️', drumstick: '🥒', brinjal: '🍆', okra: '🥒', 'bottle-gourd': '🥒',
  'snake-gourd': '🥒', 'ridge-gourd': '🥒', carrot: '🥕', 'french-beans': '🫘', cabbage: '🥬',
  cauliflower: '🥦', beetroot: '🟣', 'raw-banana': '🍌', coconut: '🥥', ginger: '🫚',
  banana: '🍌', mango: '🥭', papaya: '🍈', lemon: '🍋', guava: '🍏', pomegranate: '🍎',
  apple: '🍎', grapes: '🍇', 'raw-rice': '🍚', 'toor-dal': '🫘', 'urad-dal': '🫘', 'moong-dal': '🫘',
  milk: '🥛', curd: '🥛', paneer: '🧀', eggs: '🥚', 'wheat-flour': '🌾', 'idli-batter': '🥣',
  'coconut-oil': '🫙', jaggery: '🟤', 'cooked-rice': '🍚', sambar: '🍲', rasam: '🍲',
  'veg-curry': '🍛', chutney: '🥣', poriyal: '🍳', 'dal-paruppu': '🍲', 'idli-leftover': '🍥',
  'dosa-batter': '🥣', 'chapati-leftover': '🫓',
};
export function foodIcon(slug?: string | null): string {
  return (slug && MAP[slug]) || '🍽️';
}
