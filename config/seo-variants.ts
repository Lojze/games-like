/**
 * 阶段二补丁：句式变体池（config/seo-variants.ts）
 *
 * 目的：消除深做页之间 100% 共享的骨架句 / 过渡句。每个固定槽位提供
 * 3–6 个语义等价的骨架变体，按 slug 的确定性 hash 选择；VariantPicker
 * 额外保证按 slug 排序后「相邻页面不撞同一变体」。
 *
 * 约定：只替换「骨架」与「过渡」，占位符保留真实内容——
 *   {hook}                 官方 description 提炼的核心句（不改）
 *   {A} / {B}              游戏名（不改）
 *   {feels} / {feel} / {genres}  真实感受标签 / 体裁数据（不改）
 *   {tag} / {flavor}       来自规则引擎的真实体验短语（不改内容，只换承载骨架）
 *   {meta} / {year}        真实评分 / 年份数据（不改）
 */

/** 32-bit 确定性 hash（FNV-1a），同一输入永远得到同一结果 */
export function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * 变体选择器。按 slug + 槽位名取 hash 索引；若与「上一个页面」在同一槽位
 * 撞了同一变体，则顺延一位，保证相邻页面不同。调用方须按 slug 排序遍历。
 */
export class VariantPicker {
  private readonly last = new Map<string, number>();

  pick(slug: string, slot: string, count: number, salt = ''): number {
    if (count <= 1) return 0;
    let idx = hash32(`${slug}::${slot}::${salt}`) % count;
    if (this.last.get(slot) === idx) idx = (idx + 1) % count;
    this.last.set(slot, idx);
    return idx;
  }
}

/* ------------------------------------------------------------------ *
 * forYou 骨架（5 个槽位）
 * ------------------------------------------------------------------ */

/** "If your idea of a good session leans on" */
export const FOR_YOU_LEAD: readonly string[] = [
  'If your idea of a good session leans on',
  'When the appeal of a game comes down to',
  'If what you want from a session is',
  'For a session shaped around',
  'Should your taste run to',
];

/** "this is the kind of game that tends to land" */
export const FOR_YOU_LAND: readonly string[] = [
  'this is the kind of game that tends to land',
  'this is a title that usually delivers on that promise',
  'this one has a way of hitting the mark',
  'you are likely to find it right up your street',
  'this fits that brief rather well',
];

/** "In plain genre terms it sits in" */
export const FOR_YOU_GENRE: readonly string[] = [
  'In plain genre terms it sits in',
  'File it under',
  'By the standard genre labels it belongs to',
  'On paper it is filed under',
  'If you insist on a genre, call it',
];

/** "expect the experience to be shaped as much by atmosphere as by mechanics" */
export const FOR_YOU_MECHANICS: readonly string[] = [
  'so expect the experience to be shaped as much by atmosphere as by mechanics',
  'so the feel comes as much from mood as from the rules',
  'and the mood tends to matter as much here as the systems',
  'so do not be surprised if atmosphere does half the work',
  'meaning the texture counts for as much as the mechanics',
];

/** "It holds a Metacritic score of" */
export const SCORE_LEAD: readonly string[] = [
  'It holds a Metacritic score of',
  'It carries a Metacritic score of',
  'It sits at a Metacritic score of',
];

/* ------------------------------------------------------------------ *
 * notForYou 骨架（首句 ≥4，按 feel[0] + hash 选择）
 * ------------------------------------------------------------------ */

/** 首句前半，后接 {genres} */
export const NOT_FOR_YOU_LEAD: readonly string[] = [
  'On the other hand, if you would rather avoid {feel} games, or you want something defined purely by',
  'If {feel} is not really your speed, or you would rather stay within',
  'Should you prefer to steer clear of {feel} titles, or you want a game pinned down by',
  'When the last thing you need is another {feel} experience, or a title boxed into',
  'Conversely, if {feel} is what you are trying to dodge, or you crave something defined only by',
];

/** "this may not be the closest fit" */
export const NOT_FOR_YOU_FIT: readonly string[] = [
  'this may not be the closest fit',
  'it is probably not your best match',
  'you may want to look elsewhere',
  'this is unlikely to be the one',
];

/** "The picks below cover other corners of the same feeling." */
export const NOT_FOR_YOU_TAIL: readonly string[] = [
  'The picks below cover other corners of the same feeling.',
  'The list underneath looks for that feeling somewhere else.',
  'You may find a better fit among the recommendations below.',
  'The games further down explore the same mood from another side.',
];

/* ------------------------------------------------------------------ *
 * difference 骨架（结尾 ≥3）
 * ------------------------------------------------------------------ */

/** 首句，含 {A}{B}，末尾接 {hook} */
export const DIFF_LEAD: readonly string[] = [
  'What {A} brings that {B} does not is its particular focus:',
  'The thing {A} has over {B} is its particular focus:',
  'Where {A} sets itself apart from {B} is its focus:',
  'The quality {A} owns that {B} does not comes down to one focus:',
];

/**
 * 第二句前半，含 {article}{feel}{A}，末尾统一以 "the way {A} <verb> it" 收束，
 * 使其能与 DIFF_END（均以动词 gives / is / sets / keeps / earns 开头）无缝衔接。
 */
export const DIFF_SHARE: readonly string[] = [
  'Both games share {article} {feel} outlook, but the way {A} delivers it',
  'The two trade in {article} {feel} sensibility, and the way {A} delivers it',
  'Each carries {article} {feel} streak, but the way {A} expresses it',
  'They both work in {article} {feel} mood, and the way {A} handles it',
];

/** "gives this page its own character rather than a duplicate of the list next door" */
export const DIFF_END: readonly string[] = [
  'gives this page its own character rather than a duplicate of the list next door',
  'is what makes this page worth its own look instead of an echo of the next',
  'sets it apart from the other lists you could be reading',
  'keeps it from feeling like a copy of the list beside it',
  'earns this page its own voice rather than borrowing another',
];

/* ------------------------------------------------------------------ *
 * Why 首句骨架（3 band × 8 = 24 套）
 *
 * 每页 8 条 Why 按 index 0..7 取同一 band 的 8 套，保证同页不重复；
 * band 由 slug 的确定性 hash 选出（hash % 3），三页抽检的 band 各异时
 * 首句集合完全不重叠，彻底消除跨页逐字相同的完整句子。
 * {A} = 源游戏名，{B} = 被推荐游戏名，{K} = 真实体验短语（来自 shared_tags）。
 * 只改句式骨架，{A}/{B}/{K} 三处内容主体保持真实数据。
 * ------------------------------------------------------------------ */

export const WHY_FIRST_BANDS: readonly (readonly string[])[] = [
  // band 0 —— 记忆锚点型
  [
    'If {K} is what kept {A} in your head, {B} is working the same territory by a different route.',
    '{B} understands the thing {A} got right: {K}, delivered with a quiet confidence that needs no explanation.',
    'What you probably remember most about {A} is {K}; {B} is built around that very same feeling from its opening minutes.',
    'Fans of {A} will recognise {K} in {B} straight away, even if the two go about it in completely different ways.',
    'There is a reason {A} was hard to put down, and {B} chases it deliberately: {K}, with none of the usual shortcuts.',
    '{B} picks up the assignment {A} set down, namely {K}, and handles it with a patience that makes it feel effortless.',
    'If {A} won you over with {K}, expect {B} to feel like coming back somewhere familiar, just seen from another angle.',
    'The pull of {A} was always {K}, and {B} has it in good measure, which is why this pairing makes sense.',
  ],
  // band 1 —— 体验承诺型
  [
    'Want more of {K} after {A}? {B} answers with the same promise, kept in a slightly different key.',
    'You liked how {A} handled {K}; {B} takes that same thread and runs it all the way through.',
    '{B} is the sort of game that understands why {A} lodged in your memory: {K}, done with real care.',
    'If {K} is the part of {A} you keep coming back to, {B} is built to give you more of it.',
    'Players who stuck with {A} for {K} tend to find the same patience rewarded in {B}.',
    'There is a clear line from {A} to {B}, and it is drawn in {K} rather than in genre labels.',
    '{B} delivers {K} with the same conviction {A} brought, minus the things you did not love.',
    'Think of {B} as {A} seen from another angle: {K}, different scenery.',
  ],
  // band 2 —— 编辑口吻型
  [
    'Consider {B} the natural next step after {A}, especially if {K} was your hook.',
    'It is no accident {B} sits beside {A} here: both are anchored in {K}.',
    'The case for {B} is simple — anyone who valued {K} in {A} will find it again here.',
    '{A} made {K} feel effortless; {B} does much the same, with its own accents.',
    'Where {A} offered {K}, {B} offers a close cousin, familiar without being a copy.',
    'If {A} felt like it was built around {K}, {B} follows the same blueprint.',
    'You could hand {B} to a fan of {A} and expect {K} to land.',
    'The overlap between {A} and {B} is {K}, and that is reason enough to start here.',
  ],
];

/* ------------------------------------------------------------------ *
 * Why 骨架
 * ------------------------------------------------------------------ */

/** "That shared {tag} streak shows up in {flavor}." */
export const WHY_MIDDLE: readonly string[] = [
  'That shared {tag} streak shows up in {flavor}.',
  'The {tag} thread running through both comes through in {flavor}.',
  'You will catch that {tag} connection in {flavor}.',
  'Their common {tag} side surfaces as {flavor}.',
  'It is the {tag} in both that shows up as {flavor}.',
];

/**
 * Why 中间句 / 尾句（3 band × 8 套，与首句共用同一 slug band）。
 * 每页 8 条取同一 band 的 8 套，同页不重复；三页 band 各异则模板集合完全不重叠，
 * 彻底消除跨页逐字相同的完整句子。
 *
 * 注意 {flavor} 本身可能带冠词（a world… / the pull…），句式不在其前面再加
 * the / that + 名词，避免 "The same the pull…"；统一让 {flavor} 作宾语或表语。
 * {tag} = 真实共享感受标签，{flavor} = 真实体验短语，均来自数据，不编造。
 */

export const WHY_MIDDLE_BANDS: readonly (readonly string[])[] = [
  // band 0
  [
    'That shared {tag} streak shows up in {flavor}.',
    'The {tag} thread running through both comes through in {flavor}.',
    'You will catch that {tag} connection in {flavor}.',
    'Their common {tag} side surfaces as {flavor}.',
    'It is the {tag} in both that shows up as {flavor}.',
    'Look closely and the {tag} in each resolves into {flavor}.',
    'Both games carry {tag} in them, and here it reads as {flavor}.',
    'That {tag} they share is expressed through {flavor}.',
  ],
  // band 1
  [
    'The {tag} overlap is doing real work here, landing as {flavor}.',
    'What binds them is {tag}, which turns into {flavor} on screen.',
    'Shared {tag} shows its hand in {flavor}.',
    'Their {tag} common ground produces {flavor}.',
    'You can trace the {tag} straight to {flavor}.',
    'It is the {tag} they have in common that gives you {flavor}.',
    'That {tag} runs through both, and it feels like {flavor}.',
    'Between the two sits {tag}, showing up as {flavor}.',
  ],
  // band 2
  [
    'Their shared {tag} is never far from {flavor}.',
    'Because of that {tag}, both games arrive at {flavor}.',
    'The {tag} they trade in comes across as {flavor}.',
    'Somewhere in the {tag} lies {flavor}.',
    'Follow the {tag} and you reach {flavor}.',
    'That {tag} is why {flavor} feels familiar here.',
    'Both lean on {tag}, so expect {flavor}.',
    'The {tag} between them is written in {flavor}.',
  ],
];

export const WHY_TAIL_BANDS: readonly (readonly string[])[] = [
  // band 0
  [
    'You get {flavor} here too, which is why the two sit so close together on this list.',
    'There is {flavor} on offer as well, and that is what puts them side by side here.',
    'Expect {flavor} again, which is the reason they land next to each other on this list.',
    'You will find {flavor} in this one as well, hence the pairing.',
    'On top of that, {flavor} turns up here too, which is enough to justify the match.',
    'It delivers {flavor} just as well, so the two naturally belong on the same list.',
    'You will find {flavor} waiting here too, which is reason enough for the pairing.',
    'Expect {flavor} to carry over here too, and that is why they sit together.',
  ],
  // band 1
  [
    'And {flavor}? It is right here too, which seals the match.',
    'You will not miss {flavor} in this one either — that is the connection.',
    'Part of the appeal is {flavor}, present here as well.',
    'Add {flavor} to the column, and the two line up neatly.',
    'Rest assured, {flavor} is waiting here as well.',
    'And {flavor} shows up here too, so the match holds.',
    'The list puts them together because of {flavor}, plain and simple.',
    'Expect {flavor} on this side too; that is the tie.',
  ],
  // band 2
  [
    'Here, {flavor} is part of the deal as well.',
    'You can count on {flavor} here just as much.',
    'Nor is {flavor} absent from this one.',
    'On top of that, {flavor} keeps them close.',
    'Expect {flavor} here as well — same feeling, different game.',
    'Here too, {flavor} is what earns the spot.',
    'This one also brings {flavor} to the table.',
    'Both games deliver {flavor} in their own way.',
  ],
];
