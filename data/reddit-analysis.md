# Reddit 玩家讨论 · 隐藏感受需求词分析

> 生成时间：2026-12-01 18:31:41 UTC
> 数据源：Arctic Shift API `/api/posts/search`，r/gamingsuggestions，`limit=100` · `sort=desc` · `before` 游标分页 · 每次请求间隔 1000ms
> 性质：只读分析。未修改任何核心管道代码，未写回标签体系。

## 数据概览

| 指标 | 值 |
| --- | --- |
| 请求页数 | 10 |
| 抓取原始帖子 | 1000 |
| 有效语料（正文非空且非 [removed]/[deleted]） | 833 |
| 过滤掉 | 167 |
| 语料时间跨度 | 2026-11-19 ~ 2026-12-01 |
| 清洗后 token 数 | 92755 |
| 描述性候选词/短语总数 | 564 |

## 一、Top 50 高频描述词

`count` = 语料中出现的总次数；`docs` = 出现在多少个不同帖子里（更能反映普遍性）。
主榜只收**描述词与描述性短语**（体验载体名词、X-like 见第二、三节专项榜），并过滤只出现 1 次的长尾词。
类型：`word` 单词 / `phrase` 描述性短语 / `x-like` X-like 组合词。

| # | 词 / 短语 | count | docs | 类型 | 白名单 |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | `fun` | 150 | 109 | word | — |
| 2 | `open` | 145 | 106 | word | — |
| 3 | `open world` | 71 | 57 | phrase | — |
| 4 | `dark` | 50 | 37 | word | ✅ dark |
| 5 | `deep` | 43 | 29 | word | — |
| 6 | `cozy` | 34 | 24 | word | ✅ cozy |
| 7 | `difficult` | 33 | 25 | word | ✅ difficult |
| 8 | `chill` | 28 | 21 | word | — |
| 9 | `boring` | 27 | 20 | word | — |
| 10 | `immersive` | 25 | 21 | word | ✅ immersive |
| 11 | `simple` | 24 | 20 | word | — |
| 12 | `turn-based` | 23 | 20 | word | — |
| 13 | `realistic` | 21 | 20 | word | — |
| 14 | `classic` | 21 | 19 | word | — |
| 15 | `strange` | 21 | 17 | word | — |
| 16 | `open-world` | 21 | 14 | word | — |
| 17 | `fast` | 20 | 19 | word | — |
| 18 | `satisfying` | 20 | 18 | word | ✅ satisfying |
| 19 | `playable` | 19 | 17 | word | — |
| 20 | `mechanic` | 19 | 14 | word | — |
| 21 | `beautiful` | 19 | 12 | word | — |
| 22 | `curious` | 18 | 18 | word | — |
| 23 | `complex` | 18 | 15 | word | — |
| 24 | `meaningful` | 18 | 14 | word | — |
| 25 | `engaging` | 16 | 14 | word | — |
| 26 | `weird` | 16 | 14 | word | — |
| 27 | `enjoyable` | 16 | 13 | word | — |
| 28 | `slow` | 15 | 14 | word | — |
| 29 | `active` | 14 | 11 | word | — |
| 30 | `powerful` | 14 | 11 | word | — |
| 31 | `narrative` | 14 | 8 | word | — |
| 32 | `galactic` | 12 | 12 | word | — |
| 33 | `challenging` | 12 | 11 | word | — |
| 34 | `linear` | 12 | 11 | word | ✅ linear |
| 35 | `story-driven` | 12 | 11 | word | — |
| 36 | `competitive` | 12 | 10 | word | — |
| 37 | `creative` | 12 | 9 | word | — |
| 38 | `library` | 11 | 10 | word | — |
| 39 | `rich` | 11 | 10 | word | — |
| 40 | `casual` | 11 | 9 | word | — |
| 41 | `isometric` | 11 | 9 | word | — |
| 42 | `memorable` | 11 | 9 | word | — |
| 43 | `tactical` | 11 | 9 | word | — |
| 44 | `endless` | 10 | 9 | word | — |
| 45 | `legendary` | 10 | 9 | word | — |
| 46 | `retro` | 10 | 8 | word | — |
| 47 | `pixel` | 9 | 9 | word | — |
| 48 | `aesthetic` | 9 | 8 | word | — |
| 49 | `grindy` | 9 | 8 | word | — |
| 50 | `unless` | 9 | 8 | word | — |

## 二、专项提取：X-like 组合词

玩家常用「某游戏-like」直接表达想要的整体体验，这是白名单体系最容易漏掉的表达形式。

| # | 组合词 | count | docs | 指向 |
| ---: | --- | ---: | ---: | --- |
| 1 | `souls-like` | 8 | 6 | 游戏专名（参照系） |
| 2 | `survivors-like` | 2 | 1 | 玩法/体验类比 |
| 3 | `medieval-like` | 1 | 1 | 玩法/体验类比 |
| 4 | `megastructure-like` | 1 | 1 | 玩法/体验类比 |
| 5 | `mobile-game-like` | 1 | 1 | 玩法/体验类比 |
| 6 | `monster-like` | 1 | 1 | 玩法/体验类比 |
| 7 | `risk-like` | 1 | 1 | 玩法/体验类比 |
| 8 | `rogue-like` | 1 | 1 | 玩法/体验类比 |

## 三、专项提取：高频体验载体名词

这些不是标签，但能说明玩家最常从哪些维度描述需求（Open world / story / combat 等），可用于判断标签覆盖面。

| # | 载体词 | count | docs | | # | 载体词 | count | docs |
| ---: | --- | ---: | ---: | --- | ---: | --- | ---: | ---: |
| 1 | `world` | 175 | 117 | | 11 | `experience` | 48 | 41 |
| 2 | `story` | 162 | 113 | | 12 | `exploration` | 47 | 29 |
| 3 | `feel` | 144 | 97 | | 13 | `horror` | 41 | 33 |
| 4 | `combat` | 121 | 74 | | 14 | `build` | 35 | 29 |
| 5 | `gameplay` | 117 | 84 | | 15 | `grind` | 35 | 27 |
| 6 | `character` | 80 | 63 | | 16 | `vibe` | 29 | 26 |
| 7 | `graphics` | 77 | 59 | | 17 | `fight` | 28 | 25 |
| 8 | `characters` | 63 | 42 | | 18 | `atmosphere` | 28 | 21 |
| 9 | `progression` | 63 | 35 | | 19 | `loot` | 28 | 15 |
| 10 | `mechanics` | 59 | 42 | | 20 | `setting` | 24 | 22 |

## 四、白名单命中与缺失对比

现有 15 个感受标签：`atmospheric`、`story-rich`、`relaxing`、`dark`、`funny`、`cute`、`difficult`、`punishing`、`short-session`、`exploration-driven`、`narrative-choice`、`combat-focused`、`puzzle-heavy`、`emotional`、`surreal`、`cozy`、`immersive`、`satisfying`、`linear`

### 4.1 Top 50 中已命中白名单

| 词 / 短语 | count | 命中的白名单词 |
| --- | ---: | --- |
| `dark` | 50 | `dark` |
| `cozy` | 34 | `cozy` |
| `difficult` | 33 | `difficult` |
| `immersive` | 25 | `immersive` |
| `satisfying` | 20 | `satisfying` |
| `linear` | 12 | `linear` |

### 4.2 白名单词在语料中的独立频次

（同时统计连字符写法与空格写法，例如 `story-rich` 与 `story rich`）

| 白名单词 | count | docs | 是否进 Top 50 |
| --- | ---: | ---: | --- |
| `atmospheric` | 1 | 1 | — |
| `story-rich` | 4 | 3 | — |
| `relaxing` | 8 | 6 | — |
| `dark` | 50 | 37 | ✅ |
| `funny` | 8 | 7 | — |
| `cute` | 7 | 5 | — |
| `difficult` | 33 | 25 | ✅ |
| `punishing` | 1 | 1 | — |
| `short-session` | 0 | 0 | — |
| `exploration-driven` | 0 | 0 | — |
| `narrative-choice` | 0 | 0 | — |
| `combat-focused` | 2 | 2 | — |
| `puzzle-heavy` | 0 | 0 | — |
| `emotional` | 9 | 7 | — |
| `surreal` | 4 | 2 | — |
| `cozy` | 34 | 24 | ✅ |
| `immersive` | 25 | 21 | ✅ |
| `satisfying` | 20 | 18 | ✅ |
| `linear` | 12 | 11 | ✅ |

### 4.3 缺失但极有「感受」价值

筛选规则：不在 15 词白名单内、出现 ≥ 5 次、属于感受形容词 / 严格形容词形态 / 描述性短语；已排除泛评价词、纯负面词、以及只是现有标签口语变体的词。按「感受价值分」排序。

| 词 / 短语 | count | docs | 类型 |
| --- | ---: | ---: | --- |
| `engaging` | 16 | 14 | word |
| `enjoyable` | 16 | 13 | word |
| `challenging` | 12 | 11 | word |
| `story-driven` | 12 | 11 | word |
| `casual` | 11 | 9 | word |
| `meaningful` | 18 | 14 | word |
| `active` | 14 | 11 | word |
| `galactic` | 12 | 12 | word |
| `creative` | 12 | 9 | word |
| `memorable` | 11 | 9 | word |
| `legendary` | 10 | 9 | word |
| `aesthetic` | 9 | 8 | word |
| `unless` | 9 | 8 | word |

### 4.4 Top 50 中的其余缺失项（高频但不建议直接做标签）

以下词虽高频，但因泛化 / 结构性 / 纯负面 / 只是现有标签的口语变体，未进入行动建议：

`fun`(150)、`open`(145)、`open world`(71)、`deep`(43)、`chill`(28)、`boring`(27)、`simple`(24)、`turn-based`(23)、`realistic`(21)、`classic`(21)、`strange`(21)、`open-world`(21)、`fast`(20)、`playable`(19)、`mechanic`(19)、`beautiful`(19)、`curious`(18)、`complex`(18)、`weird`(16)、`slow`(15)、`powerful`(14)、`narrative`(14)、`competitive`(12)、`library`(11)、`rich`(11)、`isometric`(11)、`tactical`(11)、`endless`(10)、`retro`(10)、`pixel`(9)、`grindy`(9)

## 五、行动建议：最值得补充的标签

> 以下仅为**建议**，脚本不会写入 `config/feel-whitelist.ts`。是否纳入标签体系需人工确认。

### 1. `engaging` → 建议标签 `engaging`

- **语料证据**：出现 16 次，覆盖 14 个帖子（Top 50 第 25 位）。
- **维度理由**：持续吸引注意力，属于参与度维度
- **玩家原话**：「…graphics immersive environments a decent story mildly engaging side quests plenty of exploration and most importantly a good loot and progression system with lots of weapons…」
- **落地前置**：先确认 RAWG 原始标签或 aliases 能提供有效供给，再跑 `clean:tags` / `compute:matches` 验证。

### 2. `enjoyable` → 建议标签 `enjoyable`

- **语料证据**：出现 16 次，覆盖 13 个帖子（Top 50 第 27 位）。
- **维度理由**：玩家自发高频使用的描述词，当前 15 词白名单未覆盖该维度；建议先核对 RAWG 标签供给再决定是否纳入。
- **玩家原话**：「looking for a story driven game thats enjoyable without being insanely difficult im looking for a single player story game that i can play casually and return to every few day…」
- **落地前置**：先确认 RAWG 原始标签或 aliases 能提供有效供给，再跑 `clean:tags` / `compute:matches` 验证。

### 3. `challenging` → 建议标签 `challenging`

- **语料证据**：出现 12 次，覆盖 11 个帖子（Top 50 第 33 位）。
- **维度理由**：有挑战但不惩罚，介于 difficult 与 relaxing 之间的独立诉求
- **玩家原话**：「…that are very grindy loot and rng heavy but also very challenging basically in order to beat this hard boss or level i have to go kill this enemy 50 times or level up to fina…」
- **落地前置**：先确认 RAWG 原始标签或 aliases 能提供有效供给，再跑 `clean:tags` / `compute:matches` 验证。

### 4. `story-driven` → 建议标签 `story-driven`

- **语料证据**：出现 12 次，覆盖 11 个帖子（Top 50 第 35 位）。
- **维度理由**：玩家自发高频使用的描述词，当前 15 词白名单未覆盖该维度；建议先核对 RAWG 标签供给再决定是否纳入。
- **玩家原话**：「（语料中未抽到上下文）」
- **落地前置**：先确认 RAWG 原始标签或 aliases 能提供有效供给，再跑 `clean:tags` / `compute:matches` 验证。

### 5. `casual` → 建议标签 `casual`

- **语料证据**：出现 11 次，覆盖 9 个帖子（Top 50 第 40 位）。
- **维度理由**：轻量、低门槛、可随时放下，与 difficult / punishing 互补
- **玩家原话**：「looking for some casual satisfying games i have published my first game on my site and im looking for some similar games to play and get inspired」
- **落地前置**：先确认 RAWG 原始标签或 aliases 能提供有效供给，再跑 `clean:tags` / `compute:matches` 验证。

### 附：白名单精简时被删除的 5 个词在本批语料中的表现

（来自 `config/feel-whitelist.ts` 头部注释：当初因 RAWG 数据源无有效供给而从 20 词精简为 15 词）

| 词 | count | docs | 本批语料中的判断 |
| --- | ---: | ---: | --- |
| `podcast-friendly` | 0 | 0 | 本批语料几乎不出现，删除合理 |
| `immersive` | 25 | 21 | 玩家高频使用，值得重新评估 |
| `wholesome` | 2 | 2 | 本批语料几乎不出现，删除合理 |
| `tense` | 1 | 1 | 本批语料几乎不出现，删除合理 |
| `cozy` | 34 | 24 | 玩家高频使用，值得重新评估 |

## 六、方法与局限

- 清洗：统一小写 → 去 URL / markdown 链接 → 去标点（保留连字符）→ 空白归一。
- 三层过滤：通用停用词 273 个、语境通用词 180 个、游戏专有名词/平台 87 个；另有 62 个非感受形容词黑名单。
- 候选：① 感受形容词种子表 + 严格后缀（ous/ful/less/ive/able/ible/ish/ical/istic/ic/ary，词长 ≥ 6）；刻意排除 -y/-ing/-ed/-al，避免 every / going / loved / survival 这类通用词污染；② 描述性二元短语（描述词 + 体验载体名词）；③ `X-like` 连字符组合词。
- 体验载体名词与 X-like 单独成榜，避免高频名词（world / story / combat）淹没真正的描述词。
- 行动建议按「感受价值分」排序（频次 + 覆盖帖数 + 感受形容词加权 + 历史删除词加权），而非纯词频；泛评价词 / 纯负面词 / 仅能作为现有标签 alias 的词不进入建议。
- 无词性标注、无语义聚类，纯启发式；`count` 为词频而非独立玩家数，长帖会放大个别词。
- 单一 subreddit（r/gamingsuggestions）且有时间窗口偏差；它天然偏「求推荐」句式，高频词反映的是「索取的表达方式」，不等于全平台玩家偏好。
- 游戏专名排除表是简易版，可能残留个别专名，也可能误排除少数多义词；结论需人工复核。

