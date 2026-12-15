// The three scenes and every hidden difference in them.
//
// A difference is a place where the right-hand picture disagrees with the
// left-hand one. Each entry names the spot in scene coordinates (the panel is
// 596x372), the click radius that counts as finding it, and a plain label the
// win screen uses to recap what was hiding where. The art in scene-art.js
// reads the same ids: when it draws the right panel it flips exactly these
// details, so the list here and the pictures can never drift apart.

export const PANEL_WIDTH = 596;
export const PANEL_HEIGHT = 372;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    tagline: 'Dusk on the pier. Seven things are not as they were.',
    timeSeconds: 180,
    hints: 3,
    differences: [
      { id: 'moon-notch', x: 508, y: 58, r: 30, label: 'The moon lost its notch' },
      { id: 'lighthouse-window', x: 74, y: 106, r: 26, label: 'The lighthouse window went dark' },
      { id: 'sail-stripe', x: 272, y: 186, r: 34, label: 'A stripe left the big sail' },
      { id: 'lantern-color', x: 367, y: 100, r: 26, label: 'One lantern changed its colour' },
      { id: 'third-bird', x: 452, y: 128, r: 28, label: 'The third gull flew away' },
      { id: 'cat-collar', x: 158, y: 318, r: 26, label: 'The pier cat lost its bell collar' },
      { id: 'crate-star', x: 522, y: 322, r: 28, label: 'The star faded off the crate' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Steam, spice and string lights. Nine swaps hide in the crowd.',
    timeSeconds: 210,
    hints: 3,
    differences: [
      { id: 'awning-stripes', x: 118, y: 118, r: 36, label: 'The left awning swapped its stripes' },
      { id: 'sign-lantern', x: 298, y: 66, r: 26, label: 'The round sign lantern turned teal' },
      { id: 'melon-count', x: 126, y: 264, r: 28, label: 'One melon rolled away' },
      { id: 'jar-lids', x: 294, y: 242, r: 44, label: 'The spice jar lids changed colour' },
      { id: 'cat-tail', x: 348, y: 322, r: 30, label: 'The market cat curled its tail the other way' },
      { id: 'umbrella-dots', x: 452, y: 132, r: 36, label: 'The umbrella lost its dots' },
      { id: 'fish-sign', x: 512, y: 216, r: 28, label: 'The fish sign flipped to face the stalls' },
      { id: 'bulb-out', x: 388, y: 80, r: 24, label: 'One string bulb went out' },
      { id: 'basket-flowers', x: 540, y: 318, r: 28, label: 'The flower basket traded pink for white' },
    ],
  },
  {
    id: 'garden',
    name: 'Observatory Garden',
    tagline: 'Fireflies and brass. Eleven quiet changes, if you can find them.',
    timeSeconds: 240,
    hints: 3,
    differences: [
      { id: 'dome-slit', x: 147, y: 128, r: 30, label: 'The dome slit slid shut' },
      { id: 'telescope-angle', x: 214, y: 182, r: 36, label: 'The telescope tilted to a new star' },
      { id: 'owl-eyes', x: 472, y: 116, r: 26, label: 'The owl opened both eyes' },
      { id: 'pond-moon', x: 318, y: 322, r: 32, label: 'The moon left the pond' },
      { id: 'bench-book', x: 262, y: 282, r: 26, label: 'The bench book changed its cover' },
      { id: 'firefly-swarm', x: 398, y: 196, r: 30, label: 'Three fireflies drifted off' },
      { id: 'gate-lantern', x: 540, y: 238, r: 26, label: 'The gate lantern burned blue' },
      { id: 'rose-color', x: 84, y: 300, r: 28, label: 'The roses traded red for gold' },
      { id: 'constellation', x: 356, y: 62, r: 30, label: 'A star joined the constellation' },
      { id: 'fence-rail', x: 492, y: 300, r: 28, label: 'A fence rail went missing' },
      { id: 'mushrooms', x: 168, y: 346, r: 26, label: 'A third mushroom sprouted' },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function differenceById(level, id) {
  return level.differences.find((d) => d.id === id) ?? null;
}
