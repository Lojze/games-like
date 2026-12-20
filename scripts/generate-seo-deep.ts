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
import { TAG_FLAVOR } from '../config/why-it-fits.ts';
import {
  hash32,
  VariantPicker,
  WHY_FIRST_BANDS,
  WHY_MIDDLE_BANDS,
  WHY_TAIL_BANDS,
  FOR_YOU_LEAD,
  FOR_YOU_LAND,
  FOR_YOU_GENRE,
  FOR_YOU_MECHANICS,
  SCORE_LEAD,
  NOT_FOR_YOU_LEAD,
  NOT_FOR_YOU_FIT,
  NOT_FOR_YOU_TAIL,
  DIFF_LEAD,
  DIFF_SHARE,
  DIFF_END,
} from '../config/seo-variants.ts';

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

// 阶段二补丁：一个共享的确定性变体选择器。调用方按 slug 排序遍历，
// 保证同一槽位相邻页面不撞同一变体；hash 保证同一 slug 每次结果一致。
const picker = new VariantPicker();
const pick = (slug: string, slot: string, pool: readonly string[], salt = ''): string =>
  pool[picker.pick(slug, slot, pool.length, salt)];

// 体验短语池：覆盖全部 19 个 feel tag。
// 数据源优先级：
//   1) config/why-it-fits.ts 的 TAG_FLAVOR（15 tag × 4 条真实短语，站内既有数据）；
//   2) 缺失的 4 个 tag 按用户确认方案补齐：
//      - cozy：复制 cute 的 4 条（cute 仍保留自己的 4 条）；
//      - satisfying：复制 difficult + punishing 的 4 条；
//      - immersive：复原旧池 1 条 + 新写 1 条；
//      - linear：复原旧池 1 条 + 新写 1 条。
// 每条提供两个变体，配合冠词根因修复：
//   - withArticle：方案 a 使用——骨架已去掉冠词，由 flavor 自带冠词；
//   - bare：供「骨架自带冠词」的模板（方案 b）备用，避免 "the a ..." 叠加。
interface FlavorEntry {
  tag: string;
  withArticle: string;
  bare: string;
}
const mkFlavor = (tag: string, withArticle: string, bare: string): FlavorEntry => ({ tag, withArticle, bare });

/** TAG_FLAVOR 的短语多数自带冠词（a/an/the）；bare 变体去掉首冠词 */
const stripArticle = (phrase: string): string => phrase.replace(/^(a|an|the)\s+/i, '');

/** 从 TAG_FLAVOR 构建某 tag 的 4 条 FlavorEntry */
const entriesFrom = (tag: string, phrases: readonly string[]): FlavorEntry[] =>
  phrases.map((p) => mkFlavor(tag, p, stripArticle(p)));

// tag → 4 条 flavor（19 tag 全覆盖）
const FLAVOR_BY_TAG: Record<string, FlavorEntry[]> = {};
for (const [tag, phrases] of Object.entries(TAG_FLAVOR)) {
  FLAVOR_BY_TAG[tag] = entriesFrom(tag, phrases);
}
// cozy ← cute 的 4 条（复制，cute 保留）
FLAVOR_BY_TAG['cozy'] = entriesFrom('cozy', TAG_FLAVOR['cute']);
// satisfying ← difficult(2) + punishing(2) 的 4 条
FLAVOR_BY_TAG['satisfying'] = entriesFrom('satisfying', [
  TAG_FLAVOR['difficult'][0], TAG_FLAVOR['difficult'][2],
  TAG_FLAVOR['punishing'][0], TAG_FLAVOR['punishing'][2],
]);
// immersive：复原旧池 1 条 + 新写 1 条（基于 Thief/System Shock/Deus Ex 的第一人称沉浸体验）
FLAVOR_BY_TAG['immersive'] = [
  mkFlavor('immersive', 'a place you settle into rather than watch', 'place you settle into rather than watch'),
  mkFlavor('immersive', 'a world that holds you inside its own rhythm', 'world that holds you inside its own rhythm'),
];
// linear：复原旧池 1 条 + 新写 1 条（基于 Half-Life/Call of Duty/Brothers 的单线叙事体验）
FLAVOR_BY_TAG['linear'] = [
  mkFlavor('linear', 'a path that knows exactly where it is going', 'path that knows exactly where it is going'),
  mkFlavor('linear', 'a story that unfolds in a deliberate order', 'story that unfolds in a deliberate order'),
];

const FALLBACK: FlavorEntry = {
  tag: 'fallback',
  withArticle: 'a rhythm of tension and release',
  bare: 'rhythm of tension and release',
};
// 全量池（用于 feel=0 极端情况的通用 fallback），tag 去重后的全部短语
const FLAVOR_POOL_ALL: FlavorEntry[] = Object.values(FLAVOR_BY_TAG).flat();

/** 取 flavor 文本：needArticle=true 用带冠词变体（方案 a 默认），false 用无冠词变体 */
const flavorText = (entry: FlavorEntry, needArticle = true): string =>
  needArticle ? entry.withArticle : entry.bare;

const prettyTag = (tag: string): string => tag.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const lowerTag = (tag: string): string => prettyTag(tag).toLowerCase();
const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

/* ---------------- flavor 取用：按该页真实 feel tag 轮转 ---------------- */

/** tag 共现矩阵 co[a][b] = a 与 b 在同一条推荐 shared_tags 中同时出现的次数 */
const co: Record<string, Record<string, number>> = {};
for (const recs of Object.values(matches)) {
  for (const r of recs) {
    const tags = [...new Set(r.shared_tags ?? [])];
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        (co[tags[i]] ??= {})[tags[j]] = (co[tags[i]][tags[j]] ?? 0) + 1;
        (co[tags[j]] ??= {})[tags[i]] = (co[tags[j]][tags[i]] ?? 0) + 1;
      }
    }
  }
}
/** 某 tag 的最近邻：共现次数降序（用于 feel<4 类时补足） */
const neighborsOf = (tag: string): string[] =>
  Object.entries(co[tag] ?? {}).sort((a, b) => b[1] - a[1]).map(([t]) => t);

/**
 * 一页的 feel tag 权重排序：按该 tag 在 matches 推荐里累计 score 降序。
 * 无分数（score=0）时按 feel 列表原始顺序（feelTags 已是编辑器有序列表）。
 */
function rankedFeel(slug: string): string[] {
  const tags = feelTags[slug] ?? [];
  if (!tags.length) return [];
  const score = new Map<string, number>();
  for (const r of matches[slug] ?? []) {
    const st = new Set(r.shared_tags ?? []);
    for (const t of tags) if (st.has(t)) score.set(t, (score.get(t) ?? 0) + (r.score ?? 0));
  }
  return [...tags].sort((a, b) => {
    const sa = score.get(a) ?? 0, sb = score.get(b) ?? 0;
    if (sa !== sb) return sb - sa;
    return tags.indexOf(a) - tags.indexOf(b);
  });
}

/**
 * 构建一页 8 条 Why 的 flavor 计划（首句 flavor 序列）。
 * 规则（用户确认方案）：
 *   - 该页 feel 按权重降序，取前 4 类（>4 类截断，<4 类用共现最近邻补足到 4 类）；
 *   - 每类取 2 条 flavor → 8 条；
 *   - 短语去重：cozy/cute 等重叠短语跳过已用，保证 8 条首句 flavor 字符串互不重复；
 *   - feel=0 极端页：用全池 fallback 顺序，不足则用通用短语补，标记 usedFallback。
 * 返回 plan[i] 供第 i 条 Why 首句使用。
 */
function buildFlavorPlan(slug: string): { plan: FlavorEntry[]; usedFallback: boolean } {
  const ranked = rankedFeel(slug);
  // feel=0：通用池兜底，不 noindex，标记
  if (!ranked.length) {
    const plan = [...FLAVOR_POOL_ALL].slice(0, 8);
    while (plan.length < 8) plan.push(FALLBACK);
    return { plan, usedFallback: true };
  }

  // 取前 4 类；不足 4 类用最近邻补足（排除已选、排除无 flavor 的 tag）
  const classes = ranked.slice(0, 4);
  const seenClass = new Set(classes);
  for (const c of [...classes]) {
    for (const nb of neighborsOf(c)) {
      if (classes.length >= 4) break;
      if (!seenClass.has(nb) && FLAVOR_BY_TAG[nb]) {
        classes.push(nb);
        seenClass.add(nb);
      }
    }
    if (classes.length >= 4) break;
  }

  // 每类取 2 条，字符串去重（重叠短语跳过已用）；不足 8 条用最近邻/全池补
  const plan: FlavorEntry[] = [];
  const usedPhrase = new Set<string>();
  const take = (tag: string, want: number): number => {
    let got = 0;
    for (const e of FLAVOR_BY_TAG[tag] ?? []) {
      if (got >= want) break;
      if (usedPhrase.has(e.withArticle)) continue;
      usedPhrase.add(e.withArticle);
      plan.push(e);
      got++;
    }
    return got;
  };
  for (const c of classes) take(c, 2);
  let usedFallback = false;
  if (plan.length < 8) {
    // 先按最近邻扩展类继续取，仍不足则用全池（含通用短语）兜底
    for (const c of [...classes]) {
      for (const nb of neighborsOf(c)) {
        if (plan.length >= 8) break;
        if (!seenClass.has(nb) && FLAVOR_BY_TAG[nb]) {
          seenClass.add(nb);
          take(nb, 2);
        }
      }
      if (plan.length >= 8) break;
    }
  }
  if (plan.length < 8) {
    usedFallback = true;
    for (const e of FLAVOR_POOL_ALL) {
      if (plan.length >= 8) break;
      if (usedPhrase.has(e.withArticle)) continue;
      usedPhrase.add(e.withArticle);
      plan.push(e);
    }
    while (plan.length < 8) plan.push(FALLBACK);
  }
  return { plan: plan.slice(0, 8), usedFallback };
}

/**
 * 扩写一条 Why：首句（24 套模板池按 slug band 选）+ 体验句，按句数截断。
 *
 * 阶段二补丁：
 *   - 首句骨架：从 WHY_FIRST_BANDS 的 3 个 band 中按 slug hash 选一个，同页 8 条
 *     取该 band 的 8 套模板（index 0..7），同页不重复；跨页 band 不同则首句
 *     集合完全不重叠。{A}/{B}/{K} 仍为真实数据。
 *   - 体验短语：由 buildFlavorPlan 按该页真实 feel tag 轮转生成 8 条（每类 2 条，
 *     不足按共现最近邻补足，重叠短语去重）。首句取 plan[index]，8 条首句互不重复；
 *     中间句/尾句分别取 plan[(index+2)%8] / plan[(index+4)%8]，三句之间也不撞，
 *     且 flavor 所属 tag 均为该页 feel（或最近邻）。保留 withArticle/bare 双变体。
 */
function expandWhy(
  sourceName: string,
  recName: string,
  targetSentences: number,
  index: number,
  firstTemplates: readonly string[],
  midTemplates: readonly string[],
  tailTemplates: readonly string[],
  plan: readonly FlavorEntry[],
): string {
  const at = (k: number): FlavorEntry => plan[k % plan.length] ?? FALLBACK;

  // 首句：24 套骨架按 slug band 选，体验短语 {K} 带冠词（方案 a）。
  const firstTpl = firstTemplates[index % firstTemplates.length];
  const first = firstTpl
    .replaceAll('{A}', sourceName)
    .replaceAll('{B}', recName)
    .replaceAll('{K}', flavorText(at(index), true))
    .replace(/\s+/g, ' ')
    .trim();
  if (!first) return first;
  const sentences = [first];

  // 追加句上限：S/A-major 加 2 句（共 3 句），A-minor 只加 1 句（共 2 句）。
  const extra = targetSentences >= 5 ? 2 : 1;
  if (extra >= 1) {
    const midEntry = at(index + 2);
    const midTpl = midTemplates[index % midTemplates.length];
    sentences.push(
      midTpl
        .replace('{tag}', prettyTag(midEntry.tag))
        .replace('{flavor}', flavorText(midEntry, true)),
    );
  }
  if (extra >= 2) {
    const tailEntry = at(index + 4);
    const tailTpl = tailTemplates[index % tailTemplates.length];
    sentences.push(tailTpl.replace('{flavor}', flavorText(tailEntry, true)));
  }
  return sentences.join(' ');
}

/**
 * 阶段二补丁（内链修复）：批量构造 S 层 25 页的 consider。
 *
 * 目标（全部经离线规划脚本验证）：
 *   - 每个 S 页 3 条，至少 1 条指向 A-major（7 个 A-major 各恰好 1 条 S 入链）；
 *   - 25 个 S 页各至少 1 条 S 层入链（零入链清零），且与出链页 feel 相关；
 *   - bastion 至少 1 入 1 出，出链指向 S 层；
 *   - half-life-2 / grindstone-2 / year-walk 各 ≥1 条 S 入链。
 *
 * 做法：feel 重叠度作为相关性度量，贪心分配 A-major owner 与入链 donor，
 * 每个 S 页 = [A-major 或自然推荐] + [承担的入链补给] + [feel 最相关 S 页]。
 * 全部按 slug 排序遍历，结果确定可复现。
 */
function buildConsiderAll(sTier: Set<string>, aMajor: Set<string>): Record<string, string[]> {
  const S = [...sTier].sort((a, b) => a.localeCompare(b));
  const AM = [...aMajor].sort((a, b) => a.localeCompare(b));
  const sim = (a: string, b: string): number => {
    const fa = new Set(feelTags[a] ?? []);
    return (feelTags[b] ?? []).filter((t) => fa.has(t)).length;
  };
  const rank = (target: string, from: string[]): string[] =>
    [...from].filter((s) => s !== target).sort((a, b) => sim(target, b) - sim(target, a) || a.localeCompare(b));

  // 1) A-major owner：每个 A-major 分配给 feel 最相关、且尚未承担的 S 页
  const amOwner: Record<string, string> = {};
  const amOfS: Record<string, string[]> = {};
  for (const am of AM) {
    const owner = rank(am, S).find((s) => !Object.values(amOwner).includes(s)) ?? rank(am, S)[0];
    if (!owner) continue;
    amOwner[am] = owner;
    (amOfS[owner] ||= []).push(am);
  }

  // 2) 入链 donor：每个 S 页分配一个 feel 最相关、非自身、负载最轻的 donor
  const donorOf: Record<string, string> = {};
  const donorLoad: Record<string, number> = {};
  for (const z of S) {
    const ranked = rank(z, S);
    const donor = ranked.find((s) => s !== z && (donorLoad[s] ?? 0) === 0) ?? ranked.find((s) => s !== z);
    if (!donor) continue;
    donorOf[z] = donor;
    donorLoad[donor] = (donorLoad[donor] ?? 0) + 1;
  }

  // 3) 组装每页 3 条
  const outMap: Record<string, string[]> = {};
  for (const s of S) {
    const arr: string[] = [];
    const ownedAm = amOfS[s] ?? [];
    if (ownedAm.length) arr.push(ownedAm[0]);
    else {
      const natural = (matches[s] ?? []).slice(1, 4).map((r) => r.slug).find((t) => t !== s);
      if (natural) arr.push(natural);
    }
    for (const z of S.filter((z) => donorOf[z] === s)) {
      if (!arr.includes(z) && z !== s) arr.push(z);
    }
    for (const e of [...rank(s, S), ...(matches[s] ?? []).slice(1, 4).map((r) => r.slug), ...AM]) {
      if (arr.length >= 3) break;
      if (e !== s && !arr.includes(e)) arr.push(e);
    }
    outMap[s] = arr.slice(0, 3);
  }
  // bastion 保底：出链至少 1 条指向 S 层
  const b = outMap['bastion'];
  if (b && !b.some((t) => sTier.has(t))) {
    const cand = rank('bastion', S).find((t) => !b.includes(t));
    if (cand) b[b.length - 1] = cand;
  }
  return outMap;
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

// 阶段二补丁：按 slug 排序遍历，保证 VariantPicker 的「相邻页面顺延」是确定性的。
const sortedHooks = Object.entries(ALL_HOOKS).sort(([a], [b]) => a.localeCompare(b));
// 内链修复：一次性规划 S 层 25 页的 consider，主循环内查表
const considerMap = buildConsiderAll(S, MAJOR);

for (const [slug, { hook }] of sortedHooks) {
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
  // S 层用修复后的内链规划；A 层薄页保持原 matches 逻辑（不动）
  const consider = S.has(slug)
    ? (considerMap[slug] ?? [])
    : (matches[slug] ?? []).slice(1, 4).map((r) => r.slug).filter((s) => s !== slug);
  // Why 骨架 band：按 slug hash 选 3 个 band 之一，首句/中间句/尾句共用同一 band。
  // 同页 8 条取该 band 的 8 套模板（index 0..7 互不重复）；
  // 跨页 band 不同则三处骨架集合完全不重叠，彻底消除逐字相同的完整句子。
  const whyBand = hash32(`${slug}::whyFirst::first`) % WHY_FIRST_BANDS.length;
  const firstTemplates = WHY_FIRST_BANDS[whyBand];
  const midTemplates = WHY_MIDDLE_BANDS[whyBand];
  const tailTemplates = WHY_TAIL_BANDS[whyBand];

  // Why 扩写：首句/中间句/尾句骨架按 band 选；flavor 按该页真实 feel tag 轮转
  const { plan: flavorPlan, usedFallback } = buildFlavorPlan(slug);
  if (usedFallback) console.warn(`[flavor fallback] ${slug}: feel tag 不足或重叠，已用最近邻/通用池补足`);
  const why: Record<string, string> = {};
  (matches[slug] ?? []).forEach((rec, i) => {
    const recName = nameOf(rec.slug);
    why[rec.slug] = expandWhy(name, recName, targetSentences, i, firstTemplates, midTemplates, tailTemplates, flavorPlan);
  });

  // 决策块 1：适合谁 / 不适合谁（骨架走变体池，hook / feel / 体裁 / 评分数据不改）
  const scoreLine = meta
    ? ` ${pick(slug, 'scoreLead', SCORE_LEAD)} ${meta}${year ? ` and was released in ${year}` : ''}.`
    : (year ? ` It was released in ${year}.` : '');
  const forYou =
    `${name} is ${hook}. ` +
    `${pick(slug, 'fyLead', FOR_YOU_LEAD)} ${feelNames || 'a strong sense of mood'}, ${pick(slug, 'fyLand', FOR_YOU_LAND)}. ` +
    `${pick(slug, 'fyGenre', FOR_YOU_GENRE, 'genre')} ${genres || 'its own niche'}, ${pick(slug, 'fyMech', FOR_YOU_MECHANICS)}.${scoreLine}`;
  const nfLeadTpl = pick(slug, 'nfLead', NOT_FOR_YOU_LEAD, (feels[0] ?? '').toLowerCase());
  const notForYou = feels.length
    ? `${nfLeadTpl.replace('{feel}', lowerTag(feels[0]))} ${genres || 'a single mechanic'}, ${pick(slug, 'nfFit', NOT_FOR_YOU_FIT)}. ${pick(slug, 'nfTail', NOT_FOR_YOU_TAIL)}`
    : `If you are looking for something defined purely by ${genres || 'a single mechanic'}, the picks below may suit you better than this page.`;

  // 决策块 2：与相似游戏的差异（hook + 真实 feel 数据不改，骨架走变体池）
  const topName = nameOf((matches[slug] ?? [])[0]?.slug ?? '');
  const firstFeel = feels[0] ? lowerTag(feels[0]) : 'similar';
  const diffLeadTpl = pick(slug, 'diffLead', DIFF_LEAD);
  const diffShareTpl = pick(slug, 'diffShare', DIFF_SHARE);
  const difference = topName && topName !== name
    ? `${diffLeadTpl.replace('{A}', name).replace('{B}', topName)} ${hook}. ${diffShareTpl.replace('{article}', article(firstFeel)).replace('{feel}', firstFeel).replace('{A}', name)} ${pick(slug, 'diffEnd', DIFF_END)}.`
    : `${diffLeadTpl.replace('{A}', name).replace('{B}', 'similar games')} ${hook}. ${diffShareTpl.replace('{article}', article(firstFeel)).replace('{feel}', firstFeel).replace('{A}', name)} ${pick(slug, 'diffEnd', DIFF_END)}.`;

  // A-minor 按 A 层标准：不加三个决策块，只保留 Why 扩写 + If you liked 内链。
  // decide 置空，渲染层据此只输出内链块，不输出决策块。
  const decide = tier === 'A-minor'
    ? { forYou: '', notForYou: '', difference: '' }
    : { forYou, notForYou, difference };

  // 阶段二补丁（词数口径修正）：wordCount = 页面独有的真实可见正文
  //   = 三块可见文本（S/A-major）+ 8 条扩写后的 Why 全文。
  // 不再计入内链块的标题 / 引导语 / "Games like X" 锚文本（那是导航，不是独有正文）。
  // 与页面实际渲染一致：Why 卡片正文完整可见，故按全文计，不按相对原句的增量计。
  const decideWords = tier === 'A-minor'
    ? 0
    : words(forYou) + words(notForYou) + words(difference);
  const expandedWhyWords = Object.values(why).reduce((sum, w) => sum + words(w), 0);
  const wordCount = decideWords + expandedWhyWords; // 剔除内链块后的真实可见正文
  const originalWhyWords = Object.values(reasons[slug] ?? {}).reduce((sum, w) => sum + words(w), 0);
  const totalWordCount = wordCount + originalWhyWords; // 保留字段兼容（含基线，非验收口径）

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
