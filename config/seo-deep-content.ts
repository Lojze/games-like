/**
 * 阶段二「深度内容」的编辑素材 —— S 层 25 款。
 *
 * 设计原则（对应需求「不编造机制/数据」）：
 *   - hook 一律从 data/games.json 的官方 RAWG description 提炼，只用描述里
 *     真实存在的机制 / 剧情 / 设定，不添加任何推测内容。
 *   - 其余文案（适合谁 / 不适合谁 / 差异 / 内链）由
 *     scripts/generate-seo-deep.ts 结合真实字段（feel tags、genres、年份、
 *     metacritic、matches.json 推荐）组装，不写死任何数字。
 *   - 新增内容全部作为可见正文渲染到详情页，不进 JSON-LD 伪装正文。
 *
 * 这是内容策略配置，不挂进 build:full；改完重跑：
 *     node scripts/generate-seo-deep.ts
 *
 * A 层最薄 10 页的钩子在 config/seo-deep-content-a.ts（阶段二 commit 2 加入），
 * 脚本会可选加载，本文件缺失它时只生成 S 层。
 */

export interface DeepHook {
  /** 一句来自官方 description 的真实特征提炼（英文，15-30 词） */
  hook: string;
}

/**
 * S 层 25 款的真实特征钩子。key = games.json 的 slug。
 * 缺失条目的页面不会被深做（生成脚本会跳过）。
 */
export const DEEP_HOOKS: Record<string, DeepHook> = {
  'a-space-for-the-unbound': {
    hook: 'a slice-of-life adventure set in late-90s rural Indonesia, following two high-school sweethearts through supernatural events and their own anxiety',
  },
  bastion: {
    hook: 'an isometric action RPG whose story is carried almost entirely by reactive narration and a celebrated original score',
  },
  'dark-souls-prepare-to-die-edition': {
    hook: 'a seamless, hostile world where constant danger and easily overpowering enemies define the rhythm of every step',
  },
  'dragon-age-inquisition': {
    hook: 'a party-based RPG where pausable real-time combat and dialogue choices that can reshape the ending carry the story',
  },
  'dust-an-elysian-tail': {
    hook: 'a hand-drawn metroidvania built around a sentient sword, upgradeable stats and secrets gated behind ability gains',
  },
  'final-fantasy-iv': {
    hook: 'a full 3D remake whose Active Time Battle system and ten interlocking tales branch across multiple playable characters',
  },
  'god-of-war-2': {
    hook: 'an over-the-shoulder Norse reimagining that pairs demanding combat with a father-and-son story and a vast world to explore',
  },
  'hades-2018': {
    hook: 'a roguelike dungeon crawler where each escape attempt reshapes your build through Olympian Boons and a fully voiced cast',
  },
  'half-life': {
    hook: 'a landmark first-person shooter that tells its story entirely through scripted in-game sequences rather than cutscenes',
  },
  'hollow-knight': {
    hook: 'a Metroidvania whose story lives in items, tablets and secrets scattered across an interconnected ruined kingdom',
  },
  'monster-hunter-world-2': {
    hook: 'an open-world hunt where tracking, preparation and crafted gear matter more than character levels',
  },
  'night-in-the-woods': {
    hook: 'a narrative exploration game about an anthropomorphic cat returning to a decaying hometown, told through conversation',
  },
  'nioh-2-the-complete-edition': {
    hook: 'a brutal Sengoku-era action RPG with Yokai Shift forms and enemies that carve out dangerous Dark Realms',
  },
  'ori-and-the-will-of-the-wisps': {
    hook: 'a hand-crafted platformer with a new spirit-weapon combat system, shard customization and large boss encounters',
  },
  owlboy: {
    hook: 'a pixel-art platformer where you fly, carry allies with distinct powers and solve the same mission more than one way',
  },
  'pony-island': {
    hook: 'a point-and-click game that disguises itself as a cursed arcade machine and keeps changing its own rules',
  },
  psychonauts: {
    hook: 'a 3D platformer about entering people’s minds, where psychic abilities resolve psychological knots',
  },
  'ratchet-clank-rift-apart': {
    hook: 'an interdimensional action-adventure built on outrageous weaponry, rift travel and alternate versions of familiar planets',
  },
  'shadows-die-twice': {
    hook: 'a Sengoku-era ninja game whose combat discards hit points in favour of precision strikes, parries and a prosthetic arm',
  },
  'the-stanley-parable': {
    hook: 'a first-person story about an office worker with 19 endings and a narrator who reacts to your disobedience',
  },
  'the-stanley-parable-ultra-deluxe': {
    hook: 'an expanded edition of the original with new endings, new content and the same narrator playing along with your choices',
  },
  'the-witcher-3-wild-hunt': {
    hook: 'a vast open-world RPG where decisions reshape the world around Geralt’s hunt for the child of prophecy',
  },
  'the-witness': {
    hook: 'a wordless 3D puzzle game on an island, using symmetry and perception tricks across eleven distinct regions',
  },
  undertale: {
    hook: 'an RPG where bullet-hell battles let you spare or kill monsters, and that choice decides the ending you receive',
  },
  'world-of-goo': {
    hook: 'a physics construction puzzle about building towers and bridges from goo balls, each with its own properties',
  },
};
