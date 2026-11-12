# xiaobai skill(小白)

优化 AI 与用户协作的 Agent SKILL：以小步交互替代一次性长文，让用户更容易理解进展、表达反馈并参与关键决策。既适用于日常的分步指导、需求澄清、代码讲解与成果汇报，也覆盖结对开发、用户视角验证，以及从零规划到 MVP 的完整开发过程。在开发流程中，通过明确的阶段产物和用户确认的把关点，让需求、方案与交付逐步对齐。

包含十二个可独立使用、自由组合的子技能，由 AI 根据任务情境选用和衔接。索引见 `SKILL.md`，详情见 `references/<name>/README.md`。

**沟通类子技能:**

- **分步指导**(step-guide):带用户自己动手完成一件事,先给路线图,再一步一步走,每步可实操、可验证。
- **快问快答**(qa):替用户完成复杂工作后,不写长报告,结论先行 + 推荐问题,让用户把全貌问出来。所有子技能收尾的默认方式。
- **汇报页**(html-report):内容里有数据对比、结构、流程、前后变化时,生成图表化、可交互的自包含 HTML 页面;系统架构全景用 archify。同时定义所有 HTML 产物共用的技术与图示规范。
- **讲解页**(explain-code):讲解 diff/PR/代码时,生成"背景 → 直觉 → 代码 → 测验"结构的讲解页,先建立心智模型再看实现。
- **测验**(quiz):检验用户是否真的理解了。快问快答帮用户建立认知,测验帮用户巩固认知。
- **逐问澄清**(clarify):请求含糊时一轮只问一个问题,把真正的空填上,收敛成用户能一眼确认的意图陈述。

- **工作台**(workbench):要用户集中做判断时(把关、裁决、逐条确认、对着截图画框批注、看长时间工作的进展),给一个本地网页。AI 只写 JSON 数据,页面由 skill 自带的固定模板渲染,用户的选择和批注写回文件,AI 下一轮读取。需要 Node 18+。

**工作类子技能:**

- **结对开发**(pair-dev):重要编码任务由两个 AI Agent 结对完成。编码前对齐方案,编码后由搭档 Agent(优先异构模型,如 Codex/Gemini CLI)交叉 review;每条 review 结论先核实再修;同一问题往复 3 次未解决则生成 HTML 报告向用户升级上报。
- **用户视角验证**(user-eval):交付物完成后,派出彼此隔离的虚拟用户在真实入口办自己的事,从行为轨迹里读出反馈。结对开发防"实现错了",这个防"做对了但用户用不上"。
- **开发循环**(feature-loop):把一件开发工作分成意图 → 规格 → 方案 → 实现 → 自测 → 交付六个环节,每个环节留一份产物(intent.md、spec.md、plan.md、verify.md),意图、规格、方案、交付四个环节各有一个必须由用户确认的把关点,把关在工作台上一次做完,决策和批注随产物留档。方法来自 Anthropic 的 [AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook),取其需求确认到开发自测的部分。项目 CLAUDE.md 里声明一行即可让该项目的所有开发请求走这个流程。
- **项目初始化**(project-init):带一个新项目从零走到第一个 MVP:愿景(Vision/Mission)→ MVP 需求 → 体验设计(线框、品牌与 UX 规范、配色)→ 架构与选型(含 ADR)→ Spike → 工程约定 → MVP 构建 → MVP 验收。难以回头的决定(目标用户、MVP 范围、品牌性格、主技术栈)逐个与用户讨论确认,容易改的按惯例给默认值让用户批量过目;MVP 构建阶段把 backlog 逐项交给开发循环。
- **项目文档**(project-docs):管理项目的文档体系。正式文档(`docs/`)像代码一样稳定,只放现在仍然成立、代码说不清的内容,按产品、设计、技术、开发、使用指南、参考固定分类;设计草稿、规格、实验记录、报告这类会过期的过程文档放 `tmp/`,不进版本控制,工作收尾时把仍然成立的结论**沉淀**进正式文档。四份门面文档各有细则:README 按项目类型(应用、库、实验代码、模板、monorepo、内部服务)选章节;AGENTS.md 像 SKILL 一样分根、子目录、`docs/` 三层渐进披露,每条内容先过准入测试,有篇幅阈值;CHANGELOG 用 Keep a Changelog 规范未发布记录、发布整理和按大版本归档;项目页只约束内容,不约束视觉。

子技能之间没有层级,由 AI 在运行时按情境组合:开发循环的意图环节用逐问澄清取信息,用户不会填时换分步指导;实现环节用结对开发;自测环节用用户视角验证;项目初始化的构建阶段逐项交给开发循环;开发循环交付、项目初始化验收时由项目文档把过程产物里的结论沉淀进 `docs/`;所有收尾用快问快答。

## 目录

```
SKILL.md                         索引:子技能地图、组合原则、SKILL 推荐、铁律、目录约定
references/
  step-guide/  qa/  html-report/  explain-code/  quiz/  clarify/
  workbench/                     README(协议)+ workbench.html(固定模板)+ serve.mjs(零依赖本地服务器)
  pair-dev/                      README + 搭档接入、协议简报、核实规则、升级报告
  user-eval/                     README + 人设写法
  feature-loop/                  README + templates/(intent、spec、plan、verify)
  project-init/                  README + templates/(roadmap、vision、mvp、design、architecture、adr、spike、conventions、backlog)
  project-docs/                  README(总纲:正式与过程文档、docs/ 结构、沉淀、体检)+ 四份门面文档的细则 + templates/(六类 README 骨架、根与子目录 AGENTS.md、CHANGELOG)
evals/                           测试用例与 fixture
```

## 安装

发给你的 AI Agent,让它自行安装。

```
请为自己安装这个 SKILL:https://github.com/SandyKidYao/xiaobai-skill
```

## 在项目里开启开发循环

在项目的 AGENTS.md(或 CLAUDE.md)里加一行:

```
本项目开发请走 xiaobai 开发循环。
```

之后该项目内任何会改变软件行为的请求都会进入流程,并在每个把关点等你确认。intent、spec、plan 这些过程产物放在 `tmp/xiaobai/feature-loop/` 下,不进版本控制;交付时 AI 把仍然成立的结论沉淀进测试、`docs/`、CHANGELOG 和提交说明。把关时 AI 会给你一个本地网页地址:在上面选择、逐条确认、批注,点「通过」或「退回」,再回聊天说一声即可。

## 从零开始一个新项目

在空目录里对 AI 说"我想做一个 X,帮我从零规划到 MVP"即可进入项目初始化。长期有效的产物(愿景、设计规范、架构与 ADR、工程约定)写进 `docs/`;MVP 需求、backlog、Spike 和进度记录 `roadmap.md` 是过程产物,放在 `tmp/xiaobai/project-init/`,换了会话也能接着做,MVP 验收时沉淀进 `docs/`。

## 致谢

- [The AI-Native SDLC Playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)(Anthropic):开发循环的环节划分、产物链与把关点思想来自这篇文章。
- [explain-diff](https://gist.github.com/geoffreylitt/a29df1b5f9865506e8952488eac3d524)(Geoffrey Litt):讲解页的"背景 → 直觉 → 代码 → 测验"结构,以及测验的出题与防作弊细节,吸收自这个 skill 及其社区反馈。
- [frontend-design](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design)(Anthropic)、[archify](https://github.com/tt-a1i/archify)(tt-a1i)、[effective-html](https://github.com/plannotator/effective-html)、[plannotator](https://github.com/backnotprop/plannotator)(backnotprop)、[kami](https://github.com/tw93/kami)(tw93)、[grilling](https://github.com/mattpocock/skills)(Matt Pocock):「SKILL 推荐」里收录的外部 SKILL,xiaobai 在对应场景下推荐并使用它们,不复制其内容。
- [superpowers](https://github.com/obra/superpowers)(obra):"索引 + 独立小技能,运行时组合"的组织方式参考了它。
