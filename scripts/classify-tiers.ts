/**
 * 生成 data/seo-tiers.json —— 推荐页的 S/A/B 分层。
 *
 * 设计原则（对应需求「不要编造数据」）：
 *   - 本站没有 Google 搜索量数据，绝不臆造。用两个真实可计算的站内信号做代理：
 *       1. inbound：一款游戏被多少份其它游戏的推荐清单收录（枢纽度 / 站内热度代理）
 *       2. metacritic：games.json 里的真实评分（质量信号，缺失记 -1）
 *     score = inbound * 10 + metacritic
 *   - S = 前 25，A = 其后 100，B = 其余（与阶段二规划 20-30 / ~100 / 其余一致）。
 *   - 排序完全确定（score 相同按 slug 字典序），保证每次生成结果一致、可复现。
 *
 * 这是策略配置而非数据管道的一环，故不挂进 build:full。
 * 阶段二要调整分层时，改下面的常量或 MANUAL_* 覆盖表后重跑：
 *     node scripts/classify-tiers.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dataDir = resolve(process.cwd(), 'data');
const games = JSON.parse(readFileSync(resolve(dataDir, 'games.json'), 'utf8')) as Array<{
  slug: string;
  metacritic: number | null;
}>;
const matches = JSON.parse(readFileSync(resolve(dataDir, 'matches.json'), 'utf8')) as Record<
  string,
  unknown[]
>;

// 手动覆盖：阶段二确认名单后在此登记，优先级高于自动计算。
// 填 'S' | 'A' | 'B'；不在 matches.json 里的 slug 会被忽略。
//
// 阶段二调整（用户 2026-12-20 确认）：score 代理偏向"站内枢纽度"，
// 会高估高分独立游戏、低估有真实搜索需求的主流作品。因此：
//   - 拉入 S：Hades（rank 40）、Ratchet & Clank: Rift Apart（rank 65）
//   - 踢出 S→A：80 Days（rank 2）、A Monster's Expedition（rank 3）
// 净效果 S 仍为 25，A 仍为 100（两进两出），B 不变。
const MANUAL_OVERRIDES: Record<string, 'S' | 'A' | 'B'> = {
  'hades-2018': 'S',
  'ratchet-clank-rift-apart': 'S',
  '80-days': 'A',
  'a-monsters-expedition': 'A',
};

const S_SIZE = 25;
const A_SIZE = 100;

// 统计每个游戏被多少份推荐清单收录
const inbound = new Map<string, number>();
for (const recommendations of Object.values(matches)) {
  for (const rec of recommendations) {
    const slug = (rec as { slug?: unknown })?.slug;
    if (typeof slug === 'string') inbound.set(slug, (inbound.get(slug) ?? 0) + 1);
  }
}

const metaBySlug = new Map(
  games.map((g) => [g.slug, typeof g.metacritic === 'number' ? g.metacritic : -1]),
);
const scoreOf = (slug: string): number => (inbound.get(slug) ?? 0) * 10 + (metaBySlug.get(slug) ?? -1);

const ranked = Object.keys(matches).sort(
  (a, b) => scoreOf(b) - scoreOf(a) || a.localeCompare(b),
);

const tierOfSlug = new Map<string, 'S' | 'A' | 'B'>();
ranked.forEach((slug, index) => {
  const auto = index < S_SIZE ? 'S' : index < S_SIZE + A_SIZE ? 'A' : 'B';
  tierOfSlug.set(slug, MANUAL_OVERRIDES[slug] ?? auto);
});

const tiers: Record<'S' | 'A' | 'B', string[]> = { S: [], A: [], B: [] };
for (const slug of ranked) tiers[tierOfSlug.get(slug)!].push(slug);

// 稳定排序：每层的 slug 按字典序输出，方便人工 diff 与审阅
for (const key of ['S', 'A', 'B'] as const) tiers[key].sort((a, b) => a.localeCompare(b));

const bySlug = Object.fromEntries([...tierOfSlug.entries()].sort(([a], [b]) => a.localeCompare(b)));

const output = {
  meta: {
    source: 'data/games.json + data/matches.json',
    signals: 'inbound recommendation count (popularity proxy) + metacritic (quality)',
    formula: 'score = inbound * 10 + metacritic; missing metacritic = -1',
    note: '非真实搜索量；站内代理信号。阶段二可按 GSC 数据用 MANUAL_OVERRIDES 修正。',
    sizes: { S: tiers.S.length, A: tiers.A.length, B: tiers.B.length },
    generated_by: 'scripts/classify-tiers.ts',
  },
  tiers,
  bySlug,
};

writeFileSync(resolve(dataDir, 'seo-tiers.json'), JSON.stringify(output, null, 2) + '\n', 'utf8');
console.log('written data/seo-tiers.json');
console.log('sizes:', JSON.stringify(output.meta.sizes));
