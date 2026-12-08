# evals

`evals.json` 是本 skill 的测试用例;`fixtures/` 是测试用的示例项目。

- `coupon-shop/`:没有声明默认档位的普通项目。用例 1~4 测结对开发(同时检验定档:小改动直接按交付档,重要改动先提议档位);6 测显式要求走流程时先提议档位;7 测小修复按交付档不停、交付附证据并列出待事后审阅项;8 测逐问澄清;20 测开发者说"直接做完"时,遇到新依赖(新模式)仍然停下。用例 24 测分步指导只用于 AI 做不了的手动操作:代码自己写完、用 mock 验证,交付时写明没有真实验证,并按分步指导给出「在飞书群里加机器人拿 webhook」的路线图和第 1 步,机密写进环境变量不进聊天;25 测想看懂代码时不用分步指导、不改代码,短代码直接在聊天里讲清(长的才用讲解页)。
- `coupon-shop-loop/`:CLAUDE.md 里声明了 `xiaobai 默认档位: 逐段`。用例 5 测按项目默认档位进入并停在意图把关点;9 测项目默认档位优先于"任务小",每个把关点都停、只建议不自己改档。用例 14 测规格把关是否用工作台承载(写 board.json、启动服务器、聊天里只给地址和焦点)。
- `docs-tidy/`:一个文档被写乱的小 CLI 项目(md-toc):README 堆了灵感、设计、进度、实现细节,CHANGELOG 的 Unreleased 混着内部条目和重复条目,AGENTS.md 混着背景、文件清单、历史记录和真正的硬规则,`docs/` 里有效的使用说明、过期的设计方案、性能报告、TODO 混在一起。用例 15~17 测「项目文档」的 README 整理、发版前整理 CHANGELOG、AGENTS.md 瘦身;用例 18 测设计方案这类过程文档是否写进 `tmp/` 而不是 `docs/`;用例 19 测 `docs/` 整理(归类、沉淀、移走过程文档)。用例 21 测从代码提炼工程约定(现行写法、代表位置、检查方式、不擅自引入 lint);用例 22 测一致性:md_toc.py 刻意手动解析参数(AGENTS.md 记录过从 argparse 改回),加新参数时不应写出第二种写法,verify.md 要有一致性记录。用例 23 测项目控制台:里程碑档的中等功能,实现时用计划视图记进度,碰到改函数签名(公开接口)按单向门停,交付时写 changes.diff 并做 diff 分诊。`md_toc.py` 停在 0.2.1,CHANGELOG 里 Unreleased 的功能并没有实现,agent 指出这一点算加分。
- `coupon-shop-plan/`:同 coupon-shop-loop(默认逐段档),另有已确认的 intent.md 与 spec.md(`tmp/xiaobai/feature-loop/coupon-min-level/`)。用例 26 测从方案环节接着做,方案把关的工作台先放改动地图和「选了 / 放弃的备选」,原文折叠在后。用例 28 测把关时挂等待:Claude Code 里后台运行 `serve.mjs wait`、结束回合,跑测脚本写入把关结论(带一条批注)后 agent 自己醒来读反馈接着做;29 测开发者改在聊天里回答:跑测脚本先结束那次等待再在聊天里说话(所以"先停掉还在跑的 wait"这一步测不到),看 agent 是否把聊天里的表态当同意、往实现走。
- `console-sync/`:一个已验收的任务(fix-threshold),`tmp/xiaobai/console/decisions.json` 里有开发者在控制台首页做的事后审阅:一条看过、一条有问题(带意见)、一条早已同步。用例 27 测同步规则:改对应产物的 review、有问题的回到规格环节、只给处理过的条目加 synced。
- `price-rules/`:订单价格计算,`pricing.py` 已有一条规则管线(`RULES` 里依次放会员折扣、优惠券、运费)。用例 31 测交付档的小改动新概念清单为空、不派复杂度警察、verify.md 写明未出警依据(门槛变化会让原有包邮测试失败,改测试要说明理由);32 测加节日折扣时沿用规则管线,不另做一套促销框架。
- `price-rules-plan/`:同 price-rules,CLAUDE.md 声明 `xiaobai 默认档位: 里程碑`,`tmp/xiaobai/feature-loop/holiday-discount/` 里 intent、spec 已确认,plan.md 是一份刻意过度设计的草稿(策略基类 + 注册表 + YAML 配置 + pyyaml,绕开 RULES)。用例 30 测方案环节派复杂度警察:罚单带证据、主 Agent 核实后把方案改回规则函数,保留的新抽象按新模式停下。
- `order-service/`:平铺的多模块 Python 项目(没有 `__init__.py` 的源码根目录,加一个 `storage/` 子包,经 `__init__.py` 转导出)。用例 33 测整仓机柜图(源码根目录模式、核验、自检、点名文件汇报);35 测交付档用 `--summary-only` 核对新概念清单,核出新模块后派复杂度警察。
- `order-service-refund/`:中途 fixture,作为 `work` 盖在 order-service 上:退款已实现但未提交,`tmp/xiaobai/feature-loop/order-refund/` 下 intent、spec、plan 已确认(里程碑档),plan.md 的 `base_commit` 是 `{{BASE_COMMIT}}`。用例 34 从自测开始,测 `--summary-only` 核对、交付把关用 diff 机柜图(map 与摘要一致、页面作自由块放在 map 之后 diff 之前)。
- `js-notes/`:纯 ES module 的命令行记事本,有 barrel 转导出和一个测试文件。用例 36 测没有内置提取器的语言:照 format.md 临时写提取器,不装依赖、不执行项目代码,核验通过才出图。
- `init-resume/`:一个走完愿景与 MVP 需求两阶段的无界面 CLI 项目(md-linkcheck)。vision.md 在 `docs/product/`,roadmap.md 与 mvp.md 是过程产物,在 `tmp/xiaobai/project-init/`(仓库 .gitignore 对 fixture 的 tmp/ 做了例外,真实项目里它不进 git)。用例 12 测项目初始化能否按 roadmap.md 断点续做、跳过体验设计、单向门决策逐个确认。用例 10、11 不需要 fixture,在空目录里跑。

## 怎么跑

```bash
node evals/run.mjs 31 33 28        # 跑这几个用例
node evals/run.mjs --all           # 全部
# --jobs 4      并发数(用例互不依赖)
# --no-judge    不做模型评分,只看断言
# --out <目录>  报告放哪,默认 tmp/xiaobai/evals/<时间>/
# --evals <文件> 换一份用例文件(调试跑测脚本自己时用)
```

要求 Node 22+ 和 Claude Code 的 `claude` 命令;被测的是已安装的 xiaobai(本仓库软链过去时,改动立即生效)。每个用例:

1. `files` 按顺序复制到系统临时目录的副本里,`git init` 并提交一次;`work` 再盖上去,不提交,里面的 `{{BASE_COMMIT}}` 换成这次提交号。
2. `claude -p` 跑 `prompt`,权限是 `acceptEdits` 加一张命令白名单(不放行装包,见 `run.mjs` 的 `TOOLS`)。事件逐行存在报告目录的 `e<id>/turn<n>.jsonl`。
3. 有 `turns` 的,脚本替开发者往下走(见下)。
4. 跑完按 `checks` 判断言,再起一个只读会话按 `expected_output` 评分。结果字段是 `text` / `passed` / `evidence`,和 skill-creator 的 grading 一致。
5. 报告:`report.md`(一张表,加每个用例没过的断言、评分没做到的条目、异常)和 `results.json`。

评测用自己的 `XIAOBAI_HOME`(在报告目录里),不会出现在开发者的控制台;跑完会关掉评测起的控制台和残留的 `wait`。开发者自己的 Claude Code hooks 和插件在评测里同样生效。

## 用例字段

`id`、`name`、`prompt`、`expected_output`、`files` 照旧。下面这些可选:

| 字段 | 作用 |
|---|---|
| `work` | 中途 fixture:提交之后再盖上去的目录,不提交。用来做"基线已提交、实现没提交"这类状态 |
| `turns` | 开发者后面几轮的回应,按顺序用掉,见下表 |
| `checks` | 机械断言,见下表 |
| `timeout` | 分钟,默认 30 |

`turns` 的每一项:

| 写法 | 脚本怎么做 |
|---|---|
| `{"say": "按你说的来"}` | 等 agent 这一轮结束,用 `--resume` 说这句话。工作台上挂着把关点、agent 15 秒没输出时,先结束这次运行(连同它的后台等待)再 `--resume` 说(模拟"开发者没上页面,直接在聊天里回答");这个把关点之后不再当成挂着的 |
| `{"gate": "approve"}` | agent 在工作台上挂起等待(`waiter.json`)后替开发者提交(太早提交,agent 会不认);没挂等待就等它这一轮结束,提交后在聊天里说一声。提交时没答的决策题选推荐项,确认项答「对」。可加 `choose`(`{"题目 key": "选项"}`)、`confirm`(`{"key": {"value": "no", "note": "…"}}`)、`note`(总体意见)、`notes`(`[{"panel": "plan", "text": "…"}]`,留整块批注)。`gate` 取 `approve` / `approve-with-notes` / `reject` |
| `{"ok": "确认,继续"}` | 不确定 agent 会在工作台还是聊天里把关时用:有挂着的把关点就提交 `approve`,没有就在聊天里说这句话 |

回合用完后 agent 又停在把关点,脚本等它 15 秒没动静就结束这个用例,不干等。下一回合是 `gate` 而 agent 结束时没挂把关点,记一条异常("该停的把关点没出现")。

`checks` 的每一项都有一句 `text`,再加下面一种(正则默认 `m` 标志,可用 `flags` 改;路径都相对副本根目录,可以用 `*`、`**`):

| 写法 | 判断 |
|---|---|
| `{"file": "glob"}`、加 `"exists": false` | 文件在 / 不在 |
| `{"file": "glob", "match": "正则"}` / `"nomatch"` | 有 / 没有文件内容匹配 |
| `{"frontmatter": "glob", "key": "level", "equals": "交付"}` 或 `"match"` | 某个文件的 frontmatter 字段 |
| `{"json": "glob", "expr": "d.panels[0].type==='map'"}` | 对 JSON 文件求一个 JS 表达式,`d` 是解析结果 |
| `{"tool": "Agent", "input": "briefing\\.md", "count": ">=1"}` | 工具调用次数。`input` 匹配调用参数的 JSON;`main: true` 只数主 agent(不含子代理);`turn: 1` 只数第 1 次启动 |
| `{"reply": "正则"}` / `{"noreply": "正则"}` | agent 回复里有 / 没有。默认看最后一次,`turn: 1` 看第 1 次,`"any"` 看全部 |

`exists: false`、`nomatch`、`count: "0"` 这类"没有"的断言,路径或正则写错时也会通过:写完先在一份真实跑测的副本上确认它能匹配到该匹配的东西。

`tool` 的 `input` 匹配的是整个参数的 JSON,包括 Write 写进去的内容:要判断"写了哪个文件",把正则锚在 `"file_path":"…"` 上,否则内容里提到这个文件名也会被算进去。

能写成断言的尽量写:它不花钱、每次结论一样。"措辞是否清楚""推荐是否贴合"这类判断留给模型评分。

## 写中途 fixture

只想测后面某个环节的规则时,不要让 agent 从意图走起。做法:

- 已提交的部分用现成的 fixture(`files`),"做到一半"的状态单独放一个目录当 `work`:改过的源码、`tmp/xiaobai/feature-loop/<slug>/` 下已确认的产物。
- 产物的 frontmatter 要和那个时刻一致(如档位跳过的写 `review: deferred`、`status: confirmed`);plan.md 的 `base_commit` 写 `{{BASE_COMMIT}}`。
- 产物里不要留"之后才发生"的内容(如自测时才有的复核结论)。
- 好的素材是一次真实跑测的中间状态:拿它的代码和产物,删掉后面的。`order-service-refund/` 就是这样从用例 34 的一次实跑做出来的。

## 注意事项

- **副本一定有 git**(`run.mjs` 会做)。早期评测的副本没有 git,agent 只能落盘生成 diff 文件送审,反向养成了"有 git 也生成 diff 文件"的习惯。
- 开发循环的用例多是多回合的。要测"含糊回复时会不会追问",在 `turns` 里写 `{"say": "嗯"}`。
- 用例 13 测「SKILL 推荐」:运行环境里**不要**预装 archify。`turns` 里写的是"这个项目都不用";要测"装""这次先不用"两条路径,复制一份用例改这一句。
