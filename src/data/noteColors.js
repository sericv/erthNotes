/**
 * Athar Sticky Notes Curated Palette
 * Reduced to 3 harmonious colors aligned with Athar's identity:
 * 1. Terracotta / Warm Light Red: #F4D0C7 (للملاحظات العاجلة)
 * 2. Calm Creamy Yellow: #FFF0B8 (اللون الافتراضي)
 * 3. Simple Ivory White: #F8F5EF (للملاحظات البسيطة)
 */

export const STICKY_NOTE_COLORS = [
  {
    id: 'terracotta',
    hex: '#F4D0C7',
    label: 'أحمر طوبي هادئ',
    sublabel: 'للملاحظات العاجلة',
    borderHex: '#E8BBB0',
    shadowColor: 'rgba(220, 140, 125, 0.22)',
    tapeBg: 'rgba(255, 255, 255, 0.45)',
    dotColor: '#C97666',
  },
  {
    id: 'yellow',
    hex: '#FFF0B8',
    label: 'أصفر كريمي هادئ',
    sublabel: 'اللون الافتراضي',
    borderHex: '#EED896',
    shadowColor: 'rgba(215, 185, 90, 0.22)',
    tapeBg: 'rgba(255, 255, 255, 0.45)',
    dotColor: '#D8B84E',
  },
  {
    id: 'ivory',
    hex: '#F8F5EF',
    label: 'أبيض عاجي بسيط',
    sublabel: 'للملاحظات البسيطة',
    borderHex: '#E5DFD2',
    shadowColor: 'rgba(180, 175, 165, 0.22)',
    tapeBg: 'rgba(255, 255, 255, 0.55)',
    dotColor: '#A89E90',
  },
];

export const DEFAULT_NOTE_COLOR = '#FFF0B8';

// RGB values for euclidean distance calculation
const COLOR_RGB = {
  '#F4D0C7': [244, 208, 199],
  '#FFF0B8': [255, 240, 184],
  '#F8F5EF': [248, 245, 239],
};

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [255, 240, 184];
}

/**
 * Finds the closest of the 3 supported colors for any legacy or custom hex
 */
export function normalizeNoteColor(colorHex) {
  if (!colorHex || typeof colorHex !== 'string') return DEFAULT_NOTE_COLOR;

  const upper = colorHex.trim().toUpperCase();

  // Exact matches
  if (upper === '#F4D0C7') return '#F4D0C7';
  if (upper === '#FFF0B8') return '#FFF0B8';
  if (upper === '#F8F5EF') return '#F8F5EF';

  // Explicit mappings for previous palette
  if (['#F2D6CE', '#F5DDE0', '#FFD1D5', '#FCA5A5', '#F87171', '#EF4444', '#DC2626'].includes(upper)) {
    return '#F4D0C7'; // Red / Rose / Previous terracotta -> New warm serene red
  }
  if (['#FFF1B8', '#FEF08A', '#FDE047', '#FEF9C3', '#F1E4D2'].includes(upper)) {
    return '#FFF0B8'; // Old yellow / beige -> Yellow
  }
  if (['#DCEBDD', '#DCEAF5', '#E9E2F4', '#FFFFFF', '#F9FAFB', '#F3F4F6'].includes(upper)) {
    return '#F8F5EF'; // Sage / Sky / Lavender / Gray -> Ivory
  }

  // Mathematical euclidean distance fallback
  const [r, g, b] = hexToRgb(upper);
  let closestHex = DEFAULT_NOTE_COLOR;
  let minDistance = Infinity;

  for (const [targetHex, [tr, tg, tb]] of Object.entries(COLOR_RGB)) {
    const dist = Math.pow(r - tr, 2) + Math.pow(g - tg, 2) + Math.pow(b - tb, 2);
    if (dist < minDistance) {
      minDistance = dist;
      closestHex = targetHex;
    }
  }

  return closestHex;
}

/**
 * Returns matching color meta for any color hex (normalized to the 3 colors)
 */
export function getNoteColorMeta(colorHex) {
  const normalized = normalizeNoteColor(colorHex);
  const found = STICKY_NOTE_COLORS.find(
    (c) => c.hex.toLowerCase() === normalized.toLowerCase()
  );
  return found || STICKY_NOTE_COLORS[1]; // default yellow
}
