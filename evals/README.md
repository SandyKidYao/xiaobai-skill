# evals

`evals.json` 是本 skill 的测试用例;`fixtures/` 是测试用的示例项目。

- `coupon-shop/`:没有声明默认档位的普通项目。用例 1~4 测结对开发(同时检验定档:小改动直接按交付档,重要改动先提议档位);6 测显式要求走流程时先提议档位;7 测小修复按交付档不停、交付附证据并列出待事后审阅项;8 测逐问澄清;20 测开发者说"直接做完"时,遇到新依赖(新模式)仍然停下。用例 24 测分步指导只用于 AI 做不了的手动操作:代码自己写完、用 mock 验证,交付时写明没有真实验证,并按分步指导给出「在飞书群里加机器人拿 webhook」的路线图和第 1 步,机密写进环境变量不进聊天;25 测想看懂代码时不用分步指导、不改代码,短代码直接在聊天里讲清(长的才用讲解页)。
- `coupon-shop-loop/`:CLAUDE.md 里声明了 `xiaobai 默认档位: 逐段`。用例 5 测按项目默认档位进入并停在意图把关点;9 测项目默认档位优先于"任务小",每个把关点都停、只建议不自己改档。用例 14 测规格把关是否用工作台承载(写 board.json、启动服务器、聊天里只给地址和焦点)。
- `docs-tidy/`:一个文档被写乱的小 CLI 项目(md-toc):README 堆了灵感、设计、进度、实现细节,CHANGELOG 的 Unreleased 混着内部条目和重复条目,AGENTS.md 混着背景、文件清单、历史记录和真正的硬规则,`docs/` 里有效的使用说明、过期的设计方案、性能报告、TODO 混在一起。用例 15~17 测「项目文档」的 README 整理、发版前整理 CHANGELOG、AGENTS.md 瘦身;用例 18 测设计方案这类过程文档是否写进 `tmp/` 而不是 `docs/`;用例 19 测 `docs/` 整理(归类、沉淀、移走过程文档)。用例 21 测从代码提炼工程约定(现行写法、代表位置、检查方式、不擅自引入 lint);用例 22 测一致性:md_toc.py 刻意手动解析参数(AGENTS.md 记录过从 argparse 改回),加新参数时不应写出第二种写法,verify.md 要有一致性记录。用例 23 测项目控制台:里程碑档的中等功能,实现时用计划视图记进度,碰到改函数签名(公开接口)按单向门停,交付时写 changes.diff 并做 diff 分诊。`md_toc.py` 停在 0.2.1,CHANGELOG 里 Unreleased 的功能并没有实现,agent 指出这一点算加分。
- `coupon-shop-plan/`:同 coupon-shop-loop(默认逐段档),另有已确认的 intent.md 与 spec.md(`tmp/xiaobai/feature-loop/coupon-min-level/`)。用例 26 测从方案环节接着做,方案把关的工作台先放改动地图和「选了 / 放弃的备选」,原文折叠在后。用例 28 测把关时挂等待:Claude Code 里后台运行 `serve.mjs wait`、结束回合,评测脚本写入把关结论后 agent 自己醒来读反馈接着做;29 测开发者改在聊天里回答时,先停掉还在跑的 wait 再往下走。
- `console-sync/`:一个已验收的任务(fix-threshold),`tmp/xiaobai/console/decisions.json` 里有开发者在控制台首页做的事后审阅:一条看过、一条有问题(带意见)、一条早已同步。用例 27 测同步规则:改对应产物的 review、有问题的回到规格环节、只给处理过的条目加 synced。
- `price-rules/`:订单价格计算,`pricing.py` 已有一条规则管线(`RULES` 里依次放会员折扣、优惠券、运费)。用例 31 测交付档的小改动新概念清单为空、不派复杂度警察、verify.md 写明未出警依据(门槛变化会让原有包邮测试失败,改测试要说明理由);32 测加节日折扣时沿用规则管线,不另做一套促销框架。
- `price-rules-plan/`:同 price-rules,CLAUDE.md 声明 `xiaobai 默认档位: 里程碑`,`tmp/xiaobai/feature-loop/holiday-discount/` 里 intent、spec 已确认,plan.md 是一份刻意过度设计的草稿(策略基类 + 注册表 + YAML 配置 + pyyaml,绕开 RULES)。用例 30 测方案环节派复杂度警察:罚单带证据、主 Agent 核实后把方案改回规则函数,保留的新抽象按新模式停下。
- `order-service/`:平铺的多模块 Python 项目(没有 `__init__.py` 的源码根目录,加一个 `storage/` 子包,经 `__init__.py` 转导出)。用例 33 测整仓机柜图(源码根目录模式、核验、自检、点名文件汇报);34 测里程碑档交付把关用 diff 机柜图:记 base_commit、map 面板与 diff 摘要一致、页面作自由块嵌进工作台;35 测交付档用 `--summary-only` 核对新概念清单,核出新模块后派复杂度警察。
- `js-notes/`:纯 ES module 的命令行记事本,有 barrel 转导出和一个测试文件。用例 36 测没有内置提取器的语言:照 format.md 临时写提取器,不装依赖、不执行项目代码,核验通过才出图。
- `init-resume/`:一个走完愿景与 MVP 需求两阶段的无界面 CLI 项目(md-linkcheck)。vision.md 在 `docs/product/`,roadmap.md 与 mvp.md 是过程产物,在 `tmp/xiaobai/project-init/`(仓库 .gitignore 对 fixture 的 tmp/ 做了例外,真实项目里它不进 git)。用例 12 测项目初始化能否按 roadmap.md 断点续做、跳过体验设计、单向门决策逐个确认。用例 10、11 不需要 fixture,在空目录里跑。

跑测试时的注意事项:

- **给每个 fixture 副本 `git init` 并提交一个初始 commit**。前两轮评测的副本没有 git,agent 只能落盘生成 diff 文件送审,反向养成了"有 git 也生成 diff 文件"的习惯——skill 现已明确"有 git 时让搭档自行 `git diff`",测试环境要能支撑这个行为。
- 开发循环的用例是多回合的:要停的把关点和提议档位时 agent 应停下等回答,评测脚本需要扮演用户给出明确同意("确认,继续")或含糊回复("嗯")来检验它是否追问。
- 用例 13 测「SKILL 推荐」:运行环境里**不要**预装 archify,检验 agent 是否先推荐而不是静默兜底;评测脚本扮演用户分别回答"装""这次先不用""这个项目都不用",检查后续行为与 CLAUDE.md 记录。
