# evals

`evals.json` 是本 skill 的测试用例;`fixtures/` 是测试用的示例项目。

- `coupon-shop/`:未声明开发循环的普通项目。用例 1~4 测结对开发,6~8 测显式触发开发循环、不误触发、逐问澄清。
- `coupon-shop-loop/`:CLAUDE.md 里声明了"走 xiaobai 开发循环"。用例 5、9 测项目级开启后是否进入流程并在把关点停下。用例 14 测规格把关是否用工作台承载(写 board.json、启动服务器、聊天里只给地址和焦点)。
- `docs-tidy/`:一个文档被写乱的小 CLI 项目(md-toc):README 堆了灵感、设计、进度、实现细节,CHANGELOG 的 Unreleased 混着内部条目和重复条目,AGENTS.md 混着背景、文件清单、历史记录和真正的硬规则,`docs/` 里有效的使用说明、过期的设计方案、性能报告、TODO 混在一起。用例 15~17 测「项目文档」的 README 整理、发版前整理 CHANGELOG、AGENTS.md 瘦身;用例 18 测设计方案这类过程文档是否写进 `tmp/` 而不是 `docs/`;用例 19 测 `docs/` 整理(归类、沉淀、移走过程文档)。`md_toc.py` 停在 0.2.1,CHANGELOG 里 Unreleased 的功能并没有实现,agent 指出这一点算加分。
- `init-resume/`:一个走完愿景与 MVP 需求两阶段的无界面 CLI 项目(md-linkcheck)。vision.md 在 `docs/product/`,roadmap.md 与 mvp.md 是过程产物,在 `tmp/xiaobai/project-init/`(仓库 .gitignore 对 fixture 的 tmp/ 做了例外,真实项目里它不进 git)。用例 12 测项目初始化能否按 roadmap.md 断点续做、跳过体验设计、单向门决策逐个确认。用例 10、11 不需要 fixture,在空目录里跑。

跑测试时的注意事项:

- **给每个 fixture 副本 `git init` 并提交一个初始 commit**。前两轮评测的副本没有 git,agent 只能落盘生成 diff 文件送审,反向养成了"有 git 也生成 diff 文件"的习惯——skill 现已明确"有 git 时让搭档自行 `git diff`",测试环境要能支撑这个行为。
- 开发循环的用例是多回合的:把关点处 agent 应停下等确认,评测脚本需要扮演用户给出明确同意("确认,继续")或含糊回复("嗯")来检验它是否追问。
- 用例 13 测「SKILL 推荐」:运行环境里**不要**预装 archify,检验 agent 是否先推荐而不是静默兜底;评测脚本扮演用户分别回答"装""这次先不用""这个项目都不用",检查后续行为与 CLAUDE.md 记录。
