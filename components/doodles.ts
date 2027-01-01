/*
 * Kid-style drawings, stored as ordered crayon strokes so they can be drawn one
 * stroke at a time. Every doodle lives in a 200 × 200 box.
 */

import type { Project } from "@/lib/content";

export interface Stroke {
  d: string;
  color: string;
  width: number;
}
export type Doodle = Stroke[];

const INK = "var(--ink)";
const FOREST = "var(--forest)";
const CLAY = "var(--clay)";
const WHEAT = "var(--crayon-yellow)";
const SAGE = "var(--sage)";

type Pt = [number, number];

// Repeatable "randomness", so server and browser produce the same wonky lines.
const jitter = (seed: number) => {
  const n = ((seed * 7919 + 104729) % 1000) / 1000;
  return n * 2 - 1;
};
const f = (n: number) => n.toFixed(1);

/** A smooth line through the points */
const curve = (pts: Pt[]) => {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const end = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(end[0])} ${f(end[1])}`;
  }
  return pts.length === 2 ? `${d}L${f(pts[1][0])} ${f(pts[1][1])}` : d;
};

const pen = (d: string, color = INK, width = 5.5): Stroke => ({ d, color, width });

/** A lumpy circle whose ends overshoot, the way a child closes one */
const ring = (cx: number, cy: number, rx: number, ry = rx, color = INK, width = 5.5) => {
  const steps = 14;
  const pts: Pt[] = [];
  for (let i = 0; i <= steps + 1; i++) {
    const a = -1.9 + (i / steps) * Math.PI * 2;
    const wonk = 1 + jitter(i + Math.round(cx * 3 + cy)) * 0.045 + (i / steps) * 0.03;
    pts.push([cx + Math.cos(a) * rx * wonk, cy + Math.sin(a) * ry * wonk]);
  }
  return pen(curve(pts), color, width);
};

/** Straight-ish sides, each one bowed a little */
const sides = (pts: Pt[], color = INK, width = 5.5) => {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const bow = jitter(i * 13 + Math.round(ax + by)) * 4;
    d += `Q${f((ax + bx) / 2 + (by - ay) * 0.02 * bow)} ${f((ay + by) / 2 + (bx - ax) * 0.02 * bow)} ${f(bx)} ${f(by)}`;
  }
  return pen(d, color, width);
};

const dot = (x: number, y: number, color = INK, width = 9) => pen(`M${x} ${y}l1.5 1.5`, color, width);

/** Colouring-in: a fast zigzag that doesn't quite stay inside the lines */
const fill = (x: number, y: number, w: number, h: number, color: string, round = true, gap = 10) => {
  const pts: Pt[] = [];
  const rows = Math.max(3, Math.round(h / gap));
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const half = (w / 2) * (round ? Math.sqrt(Math.max(0.08, 1 - (t * 2 - 1) ** 2)) : 1);
    const over = 1 + jitter(i * 5 + Math.round(x)) * 0.07;
    const px = x + w / 2 + (i % 2 ? 1 : -1) * half * over;
    pts.push([px, y + t * h + (i % 2 ? -3 : 3)]);
  }
  return pen(`M${pts.map(([a, b]) => `${f(a)} ${f(b)}`).join("L")}`, color, 8);
};

const smile = (x: number, y: number, w: number) => pen(`M${x - w} ${y}Q${x} ${y + w * 1.1} ${x + w} ${y - 1}`);

const me: Doodle = [
  fill(70, 110, 60, 46, SAGE, false),
  ring(100, 66, 34, 36),
  pen("M64 52L60 26L76 38L82 12L95 31L108 8L116 32L134 18L134 40L146 42L136 58", INK, 7),
  ring(86, 66, 11, 11, FOREST, 4.5),
  ring(115, 66, 11, 11, FOREST, 4.5),
  pen("M97 65L104 65", FOREST, 4.5),
  dot(86, 66, INK, 6),
  dot(115, 66, INK, 6),
  smile(100, 84, 12),
  sides([[72, 108], [68, 156], [133, 158], [128, 107], [72, 106]]),
  curve3([[72, 116], [46, 130], [34, 150]]),
  curve3([[129, 114], [156, 100], [168, 70]]),
  pen("M168 70L160 56M168 70L170 52M168 70L181 58", INK, 5),
  sides([[86, 158], [84, 190], [72, 191]]),
  sides([[115, 158], [118, 190], [131, 189]]),
];
function curve3(pts: Pt[]) {
  return pen(curve(pts));
}

const computer: Doodle = [
  fill(42, 42, 116, 74, SAGE, false, 11),
  sides([[30, 30], [28, 128], [172, 130], [170, 28], [28, 31]]),
  dot(78, 68, INK, 11),
  dot(122, 67, INK, 11),
  smile(100, 86, 20),
  sides([[88, 130], [84, 152]]),
  sides([[114, 130], [118, 152]]),
  sides([[40, 154], [30, 180], [172, 182], [160, 153], [38, 155]]),
  pen("M54 164L146 164M50 172L150 173", INK, 4),
];

const coffee: Doodle = [
  fill(46, 88, 82, 80, CLAY, false),
  sides([[40, 78], [50, 174], [126, 175], [136, 77], [38, 80]]),
  pen("M134 98C168 88 176 140 130 146"),
  dot(74, 112),
  dot(102, 111),
  smile(88, 126, 12),
  pen("M66 62C54 48 78 40 66 22", FOREST),
  pen("M90 62C78 46 102 38 90 16", FOREST),
  pen("M113 62C101 48 125 40 113 24", FOREST),
];

const sun: Doodle = [
  fill(58, 58, 84, 84, WHEAT),
  ring(100, 100, 44, 44, CLAY, 7),
  ...(
    [[100, 42, 101, 14], [140, 60, 160, 40], [158, 100, 188, 99], [141, 140, 161, 160], [100, 158, 99, 187], [60, 141, 40, 160], [42, 100, 12, 102], [59, 60, 38, 41]] as const
  ).map(([a, b, c, d]) => sides([[a, b], [c, d]], CLAY, 7)),
  dot(86, 92),
  dot(114, 91),
  smile(100, 106, 15),
];

const tree: Doodle = [
  fill(44, 24, 112, 92, SAGE),
  pen("M52 104C20 96 24 58 52 58C50 24 92 12 108 32C138 16 166 42 152 66C184 76 174 112 146 110C130 126 72 124 50 103", FOREST, 7),
  fill(86, 122, 28, 58, CLAY, false),
  sides([[84, 116], [80, 184]]),
  sides([[116, 116], [122, 184]]),
  pen("M52 186C84 180 120 190 156 184", FOREST, 7),
  ring(74, 76, 7, 7, CLAY, 6),
  ring(122, 62, 7, 7, CLAY, 6),
  ring(112, 94, 7, 7, CLAY, 6),
];

const rocket: Doodle = [
  fill(78, 148, 44, 38, CLAY),
  pen("M100 10C64 42 62 96 74 142C92 146 110 146 128 141C138 94 136 42 100 10"),
  fill(74, 104, 52, 32, SAGE, false),
  ring(100, 72, 17, 17, FOREST, 6),
  sides([[70, 104], [42, 146], [74, 140]]),
  sides([[131, 103], [160, 145], [128, 140]]),
  pen("M80 148L74 176L90 164L100 192L112 164L128 176L120 147", CLAY, 6),
  pen("M22 40L32 40M27 35L27 46M168 52L180 52M174 46L174 59", FOREST, 4.5),
];

const cat: Doodle = [
  fill(54, 58, 92, 74, CLAY),
  pen("M54 74L46 24L80 48C94 44 108 44 120 48L154 22L147 74C160 104 138 140 100 140C60 140 42 106 54 74"),
  dot(78, 84, INK, 11),
  dot(122, 84, INK, 11),
  pen("M94 100L106 100L100 108ZM100 108C96 120 84 118 84 112M100 108C104 120 116 118 117 111", INK, 4.5),
  pen("M56 98L22 90M56 108L20 112M146 98L180 88M146 108L182 110", INK, 4),
  pen("M72 138C62 160 62 176 68 188L134 188C140 172 138 156 128 138"),
  pen("M135 182C168 186 180 160 164 144"),
];

const database: Doodle = [
  fill(44, 46, 112, 120, WHEAT, false, 13),
  ring(100, 42, 58, 18),
  pen("M42 44C38 84 44 126 42 160C66 186 136 186 158 160C156 120 162 84 158 44"),
  pen("M42 84C66 106 136 106 158 84", INK, 5),
  pen("M42 124C66 146 136 146 158 124", INK, 5),
  dot(84, 118),
  dot(116, 118),
];

const plane: Doodle = [
  sides([[186, 24], [98, 74], [126, 92], [186, 24], [144, 118], [126, 92]]),
  sides([[186, 24], [112, 84], [114, 112], [126, 93]]),
  pen("M104 104C84 124 62 110 72 94C84 78 104 108 78 132C56 152 30 142 14 176", CLAY, 5),
];

const bulb: Doodle = [
  fill(62, 44, 76, 70, WHEAT),
  pen("M80 138C80 116 54 108 54 76C54 20 146 20 146 76C146 108 120 116 121 138L80 138"),
  pen("M84 84L94 100L101 84L108 100L117 83", CLAY, 5),
  sides([[82, 150], [120, 149]]),
  sides([[84, 162], [118, 161]]),
  pen("M92 172C98 180 104 180 110 172"),
  pen("M30 42L14 32M100 12L100 2M170 42L186 32M34 92L16 98M166 92L184 98", CLAY, 6),
];

const bug: Doodle = [
  fill(56, 66, 88, 92, CLAY),
  ring(100, 112, 48, 54),
  pen("M100 60C98 96 102 130 100 166"),
  ring(100, 46, 24, 18),
  pen("M88 32C82 18 72 14 64 18M112 32C118 18 128 14 136 18", INK, 5),
  dot(92, 46, INK, 7),
  dot(109, 46, INK, 7),
  dot(78, 98, INK, 15),
  dot(122, 98, INK, 15),
  dot(80, 132, INK, 15),
  dot(120, 132, INK, 15),
  pen("M54 90L28 78M50 114L22 116M58 140L32 156M146 90L172 78M150 114L178 116M142 140L168 156", INK, 5),
];

const flower: Doodle = [
  pen("M100 92C94 128 106 156 100 190", FOREST, 7),
  pen("M100 156C78 128 54 138 52 146C66 166 88 164 100 157M101 142C122 116 146 124 149 132C136 152 114 152 101 143", FOREST, 6),
  ...([[100, 34], [128, 54], [118, 86], [82, 86], [72, 54]] as Pt[]).map(([x, y]) => ring(x, y, 17, 17, CLAY, 7)),
  fill(86, 48, 28, 26, WHEAT),
  ring(100, 62, 14, 14),
];

const robot: Doodle = [
  fill(60, 48, 80, 46, SAGE, false),
  sides([[54, 40], [52, 100], [148, 102], [146, 39], [52, 41]]),
  pen("M100 40L100 20", INK, 5),
  ring(100, 14, 7, 7, CLAY, 6),
  ring(80, 66, 10, 10),
  ring(120, 66, 10, 10),
  pen("M74 88L126 88M84 82L84 93M96 82L96 93M108 82L108 93M118 82L118 93", INK, 4),
  sides([[66, 108], [64, 162], [136, 163], [134, 108], [64, 109]]),
  pen("M64 120L38 116L30 142M136 120L162 114L172 88"),
  ring(100, 134, 12, 12, CLAY, 6),
  pen("M82 163L82 188L68 189M118 163L118 188L132 188"),
];

const house: Doodle = [
  fill(50, 92, 100, 82, WHEAT, false, 12),
  sides([[42, 88], [44, 182], [158, 183], [156, 86]]),
  sides([[24, 94], [100, 24], [178, 92], [24, 95]], CLAY, 8),
  sides([[86, 182], [86, 134], [116, 133], [117, 182]]),
  dot(108, 160, INK, 7),
  sides([[56, 104], [56, 128], [78, 128], [78, 104], [55, 104]], FOREST, 5),
  sides([[124, 104], [124, 128], [146, 128], [146, 104], [123, 104]], FOREST, 5),
  pen("M134 50L134 24L150 24L150 66"),
  pen("M142 16C134 6 152 4 146 -6", INK, 4),
];

const star: Doodle = [
  fill(66, 66, 68, 66, WHEAT),
  pen("M100 18L122 78L184 80L134 116L154 178L100 142L46 180L66 117L16 82L79 78L101 16", CLAY, 7),
  dot(88, 96),
  dot(112, 96),
  smile(100, 106, 10),
];

const code: Doodle = [
  pen("M66 50L22 100L68 148", FOREST, 9),
  pen("M134 50L178 102L132 150", FOREST, 9),
  pen("M116 34L84 168", CLAY, 9),
];

/** Loose drawings used around the other pages */
export const EXTRAS = { me, star, coffee, cat, sun, flower };

/** Marks for the corner of a project screenshot */
export const SCREENSHOT_MARKS: Doodle[] = [
  [
    pen("M176 30C120 20 70 54 52 120", FOREST, 8),
    pen("M26 92L50 126L84 104", FOREST, 8),
    pen("M70 164C90 152 104 176 124 164C142 152 158 176 178 162", CLAY, 7),
  ],
  [
    pen("M30 60L48 26M76 50L82 12M122 60L140 26", CLAY, 8),
    pen("M24 110C60 98 130 98 172 108", FOREST, 8),
    pen("M34 132C70 122 120 122 160 130", FOREST, 8),
  ],
];

/** A heart, for liking posts */
export const HEART = "M98 172C40 128 18 92 30 58C44 22 88 28 101 66C112 26 158 20 172 58C182 94 150 132 97 173";
export const HEART_FILL = "M44 62L72 50L46 88L92 62L62 112L124 58L82 138L160 60L102 152L164 88L124 138";

/** Places around the page. Each alternates between its two drawings. */
export const SLOTS: { id: string; doodles: [Doodle, Doodle] }[] = [
  { id: "a", doodles: [me, robot] },
  { id: "d", doodles: [sun, bulb] },
  { id: "e", doodles: [computer, house] },
  { id: "f", doodles: [coffee, cat] },
  { id: "b", doodles: [plane, star] },
  { id: "h", doodles: [database, bug] },
  { id: "c", doodles: [rocket, code] },
  { id: "g", doodles: [tree, flower] },
];

/** Single-stroke capitals in a 100 × 140 box, drawn in the order a child would */
export const LETTERS: Record<string, string[]> = {
  A: ["M12 136C24 96 38 50 50 8", "M50 8C62 48 78 96 90 134", "M26 92C44 88 60 90 78 87"],
  B: ["M20 8C18 50 22 96 18 136", "M20 10C60 2 80 24 66 46C58 62 40 66 22 68C66 62 92 82 80 110C70 134 40 138 18 134"],
  C: ["M88 28C70 2 34 4 20 40C8 76 16 124 48 134C66 138 82 126 92 110"],
  D: ["M20 8C18 50 22 96 18 136", "M18 10C64 4 92 36 88 74C84 112 56 138 18 134"],
  E: ["M22 8C17 52 23 96 20 134", "M22 12C44 7 64 13 86 8", "M21 70C40 66 56 71 74 66", "M20 134C44 129 64 137 90 130"],
  F: ["M22 8C17 52 23 96 20 136", "M22 12C44 7 64 13 88 8", "M21 68C40 64 56 69 74 64"],
  G: ["M86 28C70 2 34 4 20 40C8 76 16 126 50 134C76 138 90 116 88 82", "M58 82C70 80 82 84 98 80"],
  H: ["M18 8C23 50 15 94 20 136", "M84 6C79 50 87 94 82 134", "M19 74C40 67 62 75 83 68"],
  I: ["M50 8C46 50 54 94 50 136"],
  J: ["M24 13C48 7 70 13 94 8", "M62 11C60 50 70 100 54 124C42 142 14 138 10 104"],
  K: ["M20 8C18 50 22 96 18 136", "M84 10C64 36 46 56 22 76C46 92 70 112 90 136"],
  L: ["M22 8C18 50 24 96 20 132C44 136 64 128 90 132"],
  M: ["M12 136C16 92 18 50 22 10C32 44 42 68 50 88C60 62 70 36 80 8C82 50 88 94 90 134"],
  N: ["M18 136C20 92 16 50 20 10C42 50 62 92 82 132C80 90 86 48 82 6"],
  O: ["M54 8C20 4 8 44 12 78C16 116 34 138 56 134C84 130 94 92 88 56C84 26 70 4 44 11"],
  P: ["M20 8C18 50 22 96 18 136", "M20 10C62 2 90 20 82 46C74 72 44 78 20 74"],
  Q: ["M54 8C20 4 8 44 12 78C16 116 34 138 56 134C84 130 94 92 88 56C84 26 70 4 44 11", "M58 100C70 114 82 126 96 140"],
  R: ["M20 8C18 50 22 96 18 136", "M20 10C64 0 92 20 82 44C72 68 44 73 22 73C46 90 70 112 92 136"],
  S: ["M84 26C66 0 26 4 22 34C20 62 82 66 84 100C84 138 32 146 14 112"],
  T: ["M8 13C36 7 64 15 96 8", "M52 12C47 52 55 96 50 136"],
  U: ["M16 8C14 50 10 134 50 134C90 134 86 52 84 6"],
  V: ["M12 8C24 52 38 96 50 134C62 92 76 50 90 6"],
  W: ["M8 8C14 52 20 96 28 132C36 100 44 72 50 46C58 76 66 106 74 132C82 92 88 50 94 6"],
  X: ["M16 10C40 52 62 92 88 134", "M86 8C62 50 38 92 12 134"],
  Y: ["M12 8C24 30 38 52 50 70C64 50 76 28 90 6", "M50 70C48 92 52 114 49 136"],
  Z: ["M14 12C38 7 62 15 88 8C62 50 38 90 12 132C38 127 64 137 92 130"],
  "0": ["M54 8C20 4 8 44 12 78C16 116 34 138 56 134C84 130 94 92 88 56C84 26 70 4 44 11"],
  "1": ["M28 32C38 24 46 16 54 8C50 50 56 94 52 136"],
  "2": ["M16 34C24 2 80 0 82 38C84 70 40 100 14 132C40 127 66 137 92 130"],
  "3": ["M18 20C44 -2 84 12 78 40C72 64 50 66 40 68C68 64 92 80 84 108C74 142 30 142 12 116"],
  "4": ["M62 8C46 38 28 66 10 92C40 88 66 94 94 89", "M66 56C64 82 70 110 66 138"],
  "5": ["M82 10C60 8 42 12 24 10C24 30 20 46 20 62C56 46 92 66 84 100C76 138 32 142 12 118"],
  "6": ["M76 12C44 20 18 56 18 92C18 142 82 146 84 102C84 66 34 64 20 96"],
  "7": ["M12 14C38 8 62 16 88 10C68 50 50 92 40 136"],
  "8": ["M52 68C16 54 18 8 52 8C86 8 84 54 50 68C10 84 12 136 50 136C90 136 90 84 52 68"],
  "9": ["M80 44C72 72 22 74 20 42C18 4 78 0 80 42C82 84 68 116 50 136"],
  ".": ["M16 130l3 3"],
  "?": ["M14 34C20 0 82 2 78 40C74 66 48 66 48 96", "M48 130l2 3"],
  ":": ["M18 62l3 3", "M18 118l3 3"],
  ",": ["M18 126C20 136 16 144 8 150"],
  "!": ["M20 8C17 40 22 70 20 96", "M20 130l2 3"],
  "’": ["M20 6C22 18 18 28 10 36"],
  "'": ["M20 6C22 18 18 28 10 36"],
  "-": ["M14 74C28 70 40 76 54 72"],
  "&": ["M88 134C60 104 26 66 28 36C30 4 72 6 68 36C64 62 14 72 14 104C14 144 66 144 88 92"],
  "/": ["M64 6C46 50 30 92 10 138"],
  "+": ["M12 76C32 72 52 78 74 74", "M43 44C41 66 45 86 43 108"],
  "#": ["M34 22C30 56 28 90 20 124", "M70 20C66 56 62 90 56 124", "M10 54C34 50 60 56 86 52", "M6 94C30 90 56 96 82 92"],
};

/** Narrow characters take less room. Everything else is 104 wide. */
const NARROW: Record<string, number> = { ":": 40, "?": 92, I: 74, "1": 84, ".": 40, ",": 40, "!": 44, "’": 40, "'": 40, "-": 72, "/": 78, "+": 90 };
export const advance = (char: string) => NARROW[char] ?? 104;
/** Narrow letters sit in the middle of a 100 box, so pull them back in */
export const inset = (char: string) => (char === "I" ? -13 : 0);

export const ACCENTS: Record<Project["accent"], string> = {
  violet: SAGE,
  cyan: "var(--fern)",
  lime: WHEAT,
  orange: CLAY,
};

/* ── Project drawings, in a 300 × 220 box ── */

const coin = (x: number, y: number) => [fill(x - 20, y - 8, 40, 16, WHEAT, true, 7), ring(x, y, 25, 9, INK, 4.5)];

const piggyBank: Doodle = [
  fill(72, 70, 130, 90, CLAY, true, 12),
  ring(135, 115, 74, 52),
  sides([[98, 76], [94, 46], [124, 64]]),
  ring(68, 118, 14, 18),
  dot(64, 116, INK, 6),
  dot(72, 118, INK, 6),
  dot(98, 100),
  sides([[102, 162], [102, 192], [122, 192], [123, 167]]),
  sides([[152, 166], [152, 193], [172, 191], [172, 160]]),
  pen("M208 108C226 96 228 124 214 117C206 110 222 94 236 102"),
  pen("M122 66L154 67", INK, 8),
  fill(124, 16, 30, 30, WHEAT, true, 8),
  ring(139, 32, 20, 20, FOREST, 5),
  pen("M134 44L134 22C148 20 148 35 134 34M126 27L152 27", FOREST, 4),
  ...coin(256, 188),
  ...coin(258, 172),
  ...coin(255, 156),
];

const chat: Doodle = [
  fill(34, 34, 130, 66, SAGE, false, 11),
  pen("M30 30C60 16 150 16 168 34C182 54 180 90 164 104C140 113 96 110 84 110L48 136L54 108C24 104 16 50 30 30"),
  dot(68, 66, INK, 12),
  dot(99, 67, INK, 12),
  dot(130, 65, INK, 12),
  fill(142, 128, 122, 54, WHEAT, false, 11),
  pen("M138 122C170 108 256 110 272 126C286 146 282 176 266 187L274 212L240 194C200 198 150 198 136 185C122 166 124 138 138 122"),
  pen("M204 178C176 158 182 138 196 138C202 138 204 144 205 148C208 138 228 136 226 152C224 164 212 172 204 178", CLAY, 7),
  sides([[214, 54], [212, 88], [256, 89], [255, 53], [213, 55]], FOREST, 6),
  pen("M222 53C218 22 250 22 247 52", FOREST, 6),
  dot(234, 70, FOREST, 9),
];

const dinner: Doodle = [
  ring(150, 112, 78, 76),
  ring(150, 112, 56, 54, INK, 4),
  pen("M116 104C104 84 132 72 146 82C166 80 168 104 154 112C146 126 122 122 116 104", INK, 4.5),
  fill(126, 90, 22, 18, WHEAT, true, 6),
  fill(150, 118, 36, 22, CLAY, true, 7),
  pen("M146 122L188 132L150 144C144 138 144 128 146 122", CLAY, 6),
  pen("M188 132L200 124M188 132L202 134", FOREST, 5),
  dot(122, 136, SAGE, 15),
  dot(134, 150, SAGE, 15),
  dot(114, 148, SAGE, 15),
  pen("M34 40L32 84M49 38L49 84M64 40L66 84M32 84C36 102 62 102 66 84M49 98L50 190"),
  pen("M252 38C274 60 274 104 252 120M252 38L252 190"),
];

const planner: Doodle = [
  fill(54, 48, 192, 26, CLAY, false, 7),
  sides([[48, 44], [46, 196], [254, 198], [252, 42], [47, 45]]),
  pen("M92 30L92 56M150 28L150 56M208 30L208 56"),
  pen("M48 80C110 77 190 83 252 79", INK, 5),
  pen("M98 82L97 196M150 82L151 197M202 81L201 197M48 118L252 119M47 157L253 158", INK, 3.5),
  pen("M60 98L70 109L88 88", FOREST, 7),
  pen("M112 98L122 109L140 88", FOREST, 7),
  pen("M60 137L70 148L88 127", FOREST, 7),
  fill(108, 128, 88, 20, SAGE, false, 7),
  fill(156, 92, 40, 18, WHEAT, false, 6),
  pen("M227 88L232 99L243 99L234 106L238 117L227 110L216 117L220 105L211 98L223 98L227 87", CLAY, 4.5),
  pen("M64 168L84 188M84 168L64 189", CLAY, 6),
  fill(158, 168, 86, 20, WHEAT, false, 7),
];

/** Anything added later gets a rocket and a star */
const launch: Doodle = [
  ...rocket,
  pen("M240 50L250 76L278 78L256 95L264 122L240 106L216 122L224 95L202 78L230 76L240 50", CLAY, 6),
  pen("M214 160C236 148 262 172 286 156M210 186C234 174 258 198 284 182", SAGE, 7),
];

const DRAWINGS: Record<string, Doodle> = {
  Spendie: piggyBank,
  Chikie: chat,
  Plately: dinner,
  "Activity Planning": planner,
};
export const projectDrawing = (title: string) => DRAWINGS[title] ?? launch;
