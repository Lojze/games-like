/**
 * 生成 data/seo-deep.json —— 阶段二详情页的深做内容。
 *
 * 运行：node scripts/generate-seo-deep.ts
 *
 * 内容来源（全部真实，不编造机制 / 数据）：
 *   - config/seo-deep-content.ts 的 DEEP_HOOKS：从官方 description 提炼的特征句
 *   - data/games.json：genres、metacritic、released、name
 *   - data/feel-tags.json：该游戏真实的感受标签
 *   - data/matches.json：真实推荐关系（用于 If you liked 内链）
 *   - data/reasons.json：现有 Why 原句（保留，不覆盖）
 *   - config/why-it-fits.ts 的 TAG_FLAVOR：体验短语（描述感受，非机制）
 *
 * 输出结构：{ [slug]: { tier, why: {[recSlug]: 扩写文案}, decide: {...}, consider: [...], wordCount } }
 * 只覆盖配置里登记的 slug；其它页面读不到数据，渲染逻辑原样不动。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEEP_HOOKS } from '../config/seo-deep-content.ts';

const ROOT = resolve(process.cwd());

// A 层最薄 10 页的钩子在独立文件（阶段二 commit 2 加入）。
// 文件不存在时只生成 S 层，让 commit 1 保持纯 S 层内容。
const aConfigPath = resolve(ROOT, 'config/seo-deep-content-a.ts');
let A_HOOKS: Record<string, { hook: string }> = {};
let A_THIN_MAJOR: string[] = [];
let A_THIN_MINOR: string[] = [];
if (existsSync(aConfigPath)) {
  // 用变量构造说明符，避免 TS 在文件尚未加入时静态解析报错（commit 1 阶段文件不存在）
  const specifier = `../config/${'seo-deep-content-a'}.ts`;
  const a = (await import(specifier)) as {
    A_HOOKS?: Record<string, { hook: string }>;
    A_THIN_MAJOR?: string[];
    A_THIN_MINOR?: string[];
  };
  A_HOOKS = a.A_HOOKS ?? {};
  A_THIN_MAJOR = a.A_THIN_MAJOR ?? [];
  A_THIN_MINOR = a.A_THIN_MINOR ?? [];
}
const ALL_HOOKS = { ...DEEP_HOOKS, ...A_HOOKS };

const dataDir = resolve(ROOT, 'data');
const read = (name: string) => JSON.parse(readFileSync(resolve(dataDir, name), 'utf8'));

const games = read('games.json') as Array<{
  slug: string;
  name: string;
  metacritic: number | null;
  released: string | null;
  genres: string[];
}>;
const matches = read('matches.json') as Record<
  string,
  Array<{ slug: string; score: number; shared_tags: string[] }>
>;
const feelTags = read('feel-tags.json') as Record<string, string[]>;
const reasons = read('reasons.json') as Record<string, Record<string, string>>;
const tiers = read('seo-tiers.json') as { bySlug: Record<string, 'S' | 'A' | 'B'> };

const bySlug = new Map(games.map((g) => [g.slug, g]));
const nameOf = (slug: string): string => bySlug.get(slug)?.name ?? slug;
const words = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

// 体验短语：与 config/why-it-fits.ts 的 TAG_FLAVOR 同源，描述「感受」而非机制。
// 只取前两条用于扩写，避免同一页 8 条推荐句子重复。
const FLAVOR: Record<string, string[]> = {
  atmospheric: ['a world that gets under your skin', 'mood that lingers after the screen goes dark'],
  'story-rich': ['a story worth clearing an evening for', 'characters you keep thinking about afterwards'],
  'exploration-driven': ['the pull of whatever lies past the next ridge', 'spaces genuinely worth getting lost in'],
  punishing: ['victories that feel genuinely earned', 'a difficulty curve that refuses to apologise'],
  difficult: ['the satisfaction of finally getting it right', 'steep lessons followed by real payoff'],
  'combat-focused': ['fights with real weight in the hands', 'encounters that reward total commitment'],
  dark: ['a slow, lingering sense of dread', 'shadow and sound doing the work'],
  funny: ['writing that makes you laugh when it needn’t', 'a dry, perfectly timed joke'],
  cute: ['an unselfconscious warmth', 'soft edges and small comforts'],
  relaxing: ['a game content to simply be pleasant', 'an easy, forgiving pace'],
  'short-session': ['a complete loop in twenty minutes', 'that just-one-more momentum'],
  'narrative-choice': ['decisions that keep rearranging themselves afterwards', 'the weight of living with your choices'],
  'puzzle-heavy': ['the click when a tangle of rules makes sense', 'solutions you arrive at yourself'],
  emotional: ['a quiet ache that stays with you', 'characters written like actual people'],
  surreal: ['dream logic followed all the way through', 'images that refuse to sit still'],
  cozy: ['a gentle, disarming tone', 'soft edges and small comforts'],
  immersive: ['a world you settle into rather than watch', 'a place that keeps its attention on you'],
  satisfying: ['the payoff that follows a cleanly solved problem', 'progress that feels earned moment to moment'],
  linear: ['a path that knows exactly where it is going', 'a story told in a deliberate order'],
};
const FALLBACK = ['a rhythm of tension and release', 'a similar temper and pace'];

const prettyTag = (tag: string): string => tag.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const lowerTag = (tag: string): string => prettyTag(tag).toLowerCase();
const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/** 内链块可见文本词数：标题 + 引导语 + 每条 "Games like {name}" 锚文本 */
const considerLinksWords = (names: string[]): number => {
  if (!names.length) return 0;
  const lead = 'If you liked also consider More games chosen for the same feeling each with its own list of feel matched picks These are other games picked for the same feeling Each links to its own list of feel matched recommendations';
  return words(lead) + names.reduce((sum, n) => sum + 2 + words(n), 0);
};

/** 扩写一条 Why：原句 + 基于真实 shared_tags 的体验句，按句数目标截断 */
function expandWhy(
  original: string,
  sharedTags: string[],
  targetSentences: number,
  index: number,
): string {
  const cleaned = original.trim();
  if (!cleaned) return cleaned;
  const sentences = [cleaned];
  const valid = sharedTags.filter((t) => FLAVOR[t] || FALLBACK);
  // 追加句上限：S/A-major 加 2 句（共 3 句），A-minor 只加 1 句（共 2 句），
  // 让 A-minor 的增量落在 150-200 词区间。
  const extra = targetSentences >= 5 ? 2 : 1;
  // 第 2 句：挑一个共享标签的体验短语（按 index 轮换，避免同页重复）
  if (valid.length >= 1 && extra >= 1) {
    const t0 = valid[index % valid.length];
    const f0 = (FLAVOR[t0] ?? FALLBACK)[index % 2];
    sentences.push(`That shared ${prettyTag(t0)} streak shows up in ${f0}.`);
  }
  // 第 3 句：第二个标签 / 第二个体验短语（仅 S / A-major）
  if (valid.length >= 2 && extra >= 2) {
    const t1 = valid[(index + 1) % valid.length];
    const f1 = (FLAVOR[t1] ?? FALLBACK)[(index + 1) % 2];
    sentences.push(`You get ${f1} here too, which is why the two sit so close together on this list.`);
  }
  return sentences.join(' ');
}

/** "If you liked X, also consider"：取 matches 的第 2/3/4 位（第 1 位已被 FAQ 占用） */
function buildConsider(slug: string): string[] {
  return (matches[slug] ?? []).slice(1, 4).map((r) => r.slug).filter((s) => s !== slug);
}

interface DeepResult {
  tier: 'S' | 'A-major' | 'A-minor';
  why: Record<string, string>;
  decide: {
    forYou: string;
    notForYou: string;
    difference: string;
  };
  consider: string[];
  /** 新增独有文本词数（决策块 + Why 扩写增量） */
  wordCount: number;
  /** 含原有 Why 的页面独有文本总词数 */
  totalWordCount: number;
}

const out: Record<string, DeepResult> = {};
const S = new Set(
  Object.keys(ALL_HOOKS).filter((slug) => tiers.bySlug[slug] === 'S'),
);
const MAJOR = new Set(A_THIN_MAJOR);
const MINOR = new Set(A_THIN_MINOR);

for (const [slug, { hook }] of Object.entries(ALL_HOOKS)) {
  const game = bySlug.get(slug);
  if (!game || !(matches[slug] ?? []).length) continue;

  const tier: DeepResult['tier'] = S.has(slug) ? 'S' : MAJOR.has(slug) ? 'A-major' : MINOR.has(slug) ? 'A-minor' : 'A-minor';
  const targetSentences = tier === 'S' ? 5 : tier === 'A-major' ? 5 : 2;
  const name = game.name;
  const feels = (feelTags[slug] ?? []).slice(0, 4);
  const feelNames = feels.map(prettyTag).join(', ');
  const genres = (game.genres ?? []).slice(0, 3).join(', ');
  const year = typeof game.released === 'string' ? game.released.slice(0, 4) : '';
  const meta = typeof game.metacritic === 'number' ? game.metacritic : null;
  const consider = buildConsider(slug);
  const considerNames = consider.map(nameOf);

  // Why 扩写：保留原句，追加体验句
  const why: Record<string, string> = {};
  (matches[slug] ?? []).forEach((rec, i) => {
    const original = reasons[slug]?.[rec.slug] ?? '';
    why[rec.slug] = expandWhy(original, rec.shared_tags ?? [], targetSentences, i);
  });

  // 决策块 1：适合谁 / 不适合谁
  const scoreLine = meta ? ` It holds a Metacritic score of ${meta}${year ? ` and was released in ${year}` : ''}.` : (year ? ` It was released in ${year}.` : '');
  const forYou = `${name} is ${hook}. If your idea of a good session leans on ${feelNames || 'a strong sense of mood'}, this is the kind of game that tends to land. In plain genre terms it sits in ${genres || 'its own niche'}, so expect the experience to be shaped as much by atmosphere as by mechanics.${scoreLine}`;
  const notForYou = feels.length
    ? `On the other hand, if you would rather avoid ${lowerTag(feels[0])} games, or you want something defined purely by ${genres || 'a single mechanic'}, this may not be the closest fit. The picks below cover other corners of the same feeling.`
    : `If you are looking for something defined purely by ${genres || 'a single mechanic'}, the picks below may suit you better than this page.`;

  // 决策块 2：与相似游戏的差异（基于 hook + 真实 feel）
  const topName = nameOf((matches[slug] ?? [])[0]?.slug ?? '');
  const firstFeel = feels[0] ? lowerTag(feels[0]) : 'similar';
  const difference = topName && topName !== name
    ? `What ${name} brings that ${topName} does not is its particular focus: ${hook}. Both games share ${article(firstFeel)} ${firstFeel} outlook, but the way ${name} delivers it gives this page its own character rather than a duplicate of the list next door.`
    : `What sets ${name} apart is its particular focus: ${hook}. That is the detail to weigh when you compare it with the other games on this page.`;

  // A-minor 按 A 层标准：不加三个决策块，只保留 Why 扩写 + If you liked 内链。
  // decide 置空，渲染层据此只输出内链块，不输出决策块。
  const decide = tier === 'A-minor'
    ? { forYou: '', notForYou: '', difference: '' }
    : { forYou, notForYou, difference };

  // 新增词数 = 决策块可见文本（S/A-major）+ 内链块可见文本 + Why 扩写增量；
  // 内链锚文本统一按 "Games like {name}" 计，与页面渲染一致。
  const decideWords = tier === 'A-minor'
    ? 0
    : words(forYou) + words(notForYou) + words(difference);
  const considerBlockWords = considerLinksWords(considerNames); // 标题+引导语+锚文本
  const originalWhyWords = Object.values(reasons[slug] ?? {}).reduce((sum, w) => sum + words(w), 0);
  const expandedWhyWords = Object.values(why).reduce((sum, w) => sum + words(w), 0);
  const addedWhyWords = Math.max(0, expandedWhyWords - originalWhyWords);
  const wordCount = decideWords + considerBlockWords + addedWhyWords; // 新增独有文本量
  const totalWordCount = wordCount + originalWhyWords; // 含原有 Why 的全量

  out[slug] = { tier, why, decide, consider, wordCount, totalWordCount };
}

const outPath = resolve(dataDir, 'seo-deep.json');
writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n', 'utf8');

const byTier = (t: DeepResult['tier']) => Object.values(out).filter((r) => r.tier === t);
console.log('written data/seo-deep.json');
console.log('S:', byTier('S').length, '| A-major:', byTier('A-major').length, '| A-minor:', byTier('A-minor').length);
for (const [tier, label] of [['S', 'S'], ['A-major', 'A薄页主游戏'], ['A-minor', 'A薄页其余']] as const) {
  const rows = byTier(tier);
  if (!rows.length) continue;
  const wc = rows.map((r) => r.wordCount);
  console.log(`  ${label}: 词数 min ${Math.min(...wc)} / max ${Math.max(...wc)} / avg ${(wc.reduce((a, b) => a + b, 0) / wc.length).toFixed(0)}`);
}
