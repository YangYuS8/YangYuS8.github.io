// Each pair of cubic rails sweeps one ribbon. The two rails meet at the tips.
// Adjacent segments share tangents. The final rails are in the 1487 × 950 signature coordinate system.
type Rail = number[];
type Ribbon = [Rail, Rail];
const graphite: Ribbon = [
  [
    69, 471, 89, 330, 214, 224, 371, 224, 545, 224, 630, 320, 775, 435, 882, 520, 989, 591, 1110, 591, 1253,
    591, 1377, 530, 1410, 471,
  ],
  [
    69, 471, 113, 405, 232, 339, 366, 339, 497, 339, 594, 407, 705, 506, 842, 628, 942, 728, 1108, 728, 1262,
    728, 1382, 621, 1410, 471,
  ],
];
const silver: Ribbon = [
  [
    69, 471, 124, 533, 246, 598, 371, 598, 505, 598, 603, 508, 705, 419, 837, 304, 949, 228, 1104, 228, 1266,
    228, 1376, 326, 1410, 471,
  ],
  [
    69, 471, 98, 621, 209, 721, 356, 721, 523, 721, 641, 611, 775, 490, 888, 388, 974, 345, 1102, 345, 1224,
    345, 1340, 411, 1410, 471,
  ],
];

// Lower and upper edges are paired at the two bends, never across a counter.
// Rear loop and the return stroke of the right curl.
const returnStroke: Ribbon = [
  [
    495, 645, 528, 694, 680, 584, 780, 506, 796, 493, 811, 490, 825, 476, 941, 357, 1055, 348, 1072, 401,
    1076, 413, 1076, 422, 1073, 435,
  ],
  [
    414, 677, 449, 735, 636, 678, 797, 504, 809, 494, 819, 487, 830, 478, 911, 408, 983, 386, 1020, 403, 1033,
    409, 1044, 418, 1037, 434,
  ],
];
// Front arch, then the lower lip of the small loop.
const arch: Ribbon = [
  [
    414, 677, 372, 615, 457, 538, 533, 504, 643, 451, 735, 450, 854, 484, 906, 500, 942, 498, 991, 469, 1014,
    456, 1033, 448, 1037, 434,
  ],
  [
    414, 677, 403, 662, 411, 651, 426, 635, 501, 559, 668, 468, 822, 504, 883, 516, 945, 526, 990, 504, 1036,
    486, 1067, 459, 1073, 435,
  ],
];
const turn: Ribbon = [
  [495, 645, 471, 609, 589, 535, 665, 491],
  [414, 677, 383, 625, 512, 527, 665, 491],
];
// Split one cubic without changing its silhouette, matching sections by hand.
function split(p: Rail, t: number) {
  const a = p.slice(0, 2);
  const b = p.slice(-2);
  while (p.length > 2) {
    p = p.slice(2).map((x, i) => p[i] + (x - p[i]) * t);
    a.push(...p.slice(0, 2));
    if (p.length > 2) b.unshift(...p.slice(-2));
  }
  return a.concat(b);
}
const crown = split([562, 397, 581, 292, 748, 212, 898, 149], 0.38);
const nib: Ribbon = [
  [...crown.slice(0, 8), crown[6] + 2, crown[7] - 3, 716, 364, 714, 367, 712, 398, 727, 402, 750, 387],
  [562, 397, 573, 363, 616, 331, 653, 333, 705, 335, 666, 391, 661, 425, 652, 476, 705, 454, 750, 421],
];
const tip: Ribbon = [crown.slice(6), [714, 367, 718, 308, 793, 207, 898, 149]];
const arm: Ribbon = [
  [748, 388.27, 790, 362, 839, 330, 892, 296, 992, 232, 1104, 161, 1189, 119],
  [748, 422.42, 795, 389, 835, 363, 868, 344, 920, 308, 1025, 251, 1189, 119],
];
const stem: Ribbon = [
  split([1189, 119, 1009, 251, 759, 546, 569, 837], 0.47),
  [1189, 119, 1080, 184, 974, 253, 876, 333, 794, 474, 630, 704, 569, 837],
];
const wisp: Ribbon = [
  [104, 446, 349, 343, 429, 494, 739, 492, 965, 489, 1141, 676, 1372, 456],
  [104, 478, 349, 369, 429, 494, 739, 492, 965, 489, 1141, 604, 1372, 456],
];
export const strokes = [returnStroke, arch, turn, nib, tip, arm, stem, wisp];

function axis(rail: Rail, t: number, offset: number) {
  const segments = (rail.length - 2) / 6;
  const i = Math.min(segments - 1, Math.floor(t * segments));
  const k = 6 * i + offset;
  const b = t * segments - i;
  const a = 1 - b;
  return (
    a * a * a * rail[k] + 3 * a * a * b * rail[k + 2] + 3 * a * b * b * rail[k + 4] + b * b * b * rail[k + 6]
  );
}

// Pair equal travel distances along the two paths. A very short cubic at the
// bend otherwise carries the same number of vertices as half of the rear loop.
export function travel(layer: number, steps: number) {
  const fractions = Array.from({ length: steps + 1 }, (_, i) => i / steps);
  if (layer > 1) return fractions;
  const [a, b] = strokes[layer];
  const distance = [0];
  const mid = (t: number, k: number) => (axis(a, t, k) + axis(b, t, k)) / 2;
  for (let i = 1; i <= steps; i++) {
    const delta = (k: number) => mid(i / steps, k) - mid((i - 1) / steps, k);
    distance.push(distance[i - 1] + Math.hypot(delta(0), delta(1)));
  }
  let segment = 1;
  return fractions.map((t) => {
    const target = t * distance[steps];
    while (segment < steps && distance[segment] < target) segment++;
    const offset = (target - distance[segment - 1]) / (distance[segment] - distance[segment - 1]);
    return (segment - 1 + offset) / steps;
  });
}

export function rails(layer: number, t: number, edge: number, s = t) {
  const start = (layer === 1 ? graphite : silver)[edge];
  const end = strokes[layer][edge];
  return [axis(start, t, 0) - 744, axis(start, t, 1) - 478, axis(end, s, 0) - 744, axis(end, s, 1) - 478];
}

export function scale(width: number, height: number) {
  const x = width / 1487;
  const y = Math.min(x * 1.5, height / 734);
  return [x, y, Math.min(height / 734, width / 887)];
}
