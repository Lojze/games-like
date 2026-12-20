/**
 * 阶段二「深度内容」—— A 层最薄 10 页的编辑素材（commit 2 加入）。
 *
 * 从审计「最薄 10 页」中按 metacritic >= 85 且公开知名度高筛出主游戏页，
 * 用 S 层标准深做（决策块 + Why 扩写）；其余按 A 层标准（Why 3-4 句 + 内链块）。
 *
 * hook 一律从 data/games.json 官方 RAWG description 提炼，不编造机制。
 */

export interface ADeepHook {
  hook: string;
}

export const A_HOOKS: Record<string, ADeepHook> = {
  // ---- 主游戏（metacritic >= 85 且公开知名度高）→ S 层标准 ----
  inside: {
    hook: 'a monochrome 2.5D platform adventure through a dystopian world, told almost entirely without words',
  },
  'half-life-2': {
    hook: 'a physics-driven first-person shooter that returns to City 17 with the Source engine and interactive environments',
  },
  fez: {
    hook: 'a puzzle platformer that lets you rotate the world itself, turning a 2D game into a 3D one',
  },
  threes: {
    hook: 'a tiny number-merging puzzle whose rules click within seconds and then sustain hours of play',
  },
  florence: {
    hook: 'an interactive storybook about a first love, told through a series of intimate mini-game vignettes',
  },
  'grindstone-2': {
    hook: 'a puzzle game about sliding coloured blocks into a grinder, with a darkly comic story threaded between levels',
  },
  'year-walk': {
    hook: 'a first-person adventure built on 19th-century Swedish folklore, blurring 2D and 3D and reality and the supernatural',
  },

  // ---- 其余 → A 层标准 ----
  'bulb-boy': {
    hook: 'a 2D point-and-click horror adventure about a boy with a glowing bulb for a head, solving puzzles in a haunted house',
  },
  'unpacking-2': {
    hook: 'a puzzle game about unpacking a character’s belongings into a new home, telling a life story through the objects you place',
  },
  obsidian: {
    hook: 'a surreal first-person adventure where the laws of physics and your assumptions about the world cannot be trusted',
  },
};

/** A 层薄页里按 S 层标准深做的 slug（metacritic >= 85 且公开知名度高） */
export const A_THIN_MAJOR: string[] = [
  'inside',
  'half-life-2',
  'fez',
  'threes',
  'florence',
  'grindstone-2',
  'year-walk',
];

/** A 层薄页里按 A 层标准深做的 slug（Why 3-4 句 + If you liked 内链，150-200 词） */
export const A_THIN_MINOR: string[] = [
  'bulb-boy',
  'unpacking-2',
  'obsidian',
];
