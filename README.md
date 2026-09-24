# xiaobai skill(小白)

一个优化 AI 与用户协作方式的 Agent SKILL:用小步交互替代一次性长文,并为开发工作提供带把关点的流程。由十个彼此独立、可相互组合的子技能构成,`SKILL.md` 是索引,每个子技能的完整内容在 `references/<name>/README.md`。

**沟通类子技能:**

- **分步指导**(step-guide):带用户自己动手完成一件事,先给路线图,再一步一步走,每步可实操、可验证。
- **快问快答**(qa):替用户完成复杂工作后,不写长报告,结论先行 + 推荐问题,让用户把全貌问出来。所有子技能收尾的默认方式。
- **汇报页**(html-report):内容里有数据对比、结构、流程、前后变化时,生成图表化、可交互的自包含 HTML 页面;系统架构全景用 archify。同时定义所有 HTML 产物共用的技术与图示规范。
- **讲解页**(explain-code):讲解 diff/PR/代码时,生成"背景 → 直觉 → 代码 → 测验"结构的讲解页,先建立心智模型再看实现。
- **测验**(quiz):检验用户是否真的理解了。快问快答帮用户建立认知,测验帮用户巩固认知。
- **逐问澄清**(clarify):请求含糊时一轮只问一个问题,把真正的空填上,收敛成用户能一眼确认的意图陈述。

**工作类子技能:**

- **结对开发**(pair-dev):重要编码任务由两个 AI Agent 结对完成。编码前对齐方案,编码后由搭档 Agent(优先异构模型,如 Codex/Gemini CLI)交叉 review;每条 review 结论先核实再修;同一问题往复 3 次未解决则生成 HTML 报告向用户升级上报。
- **用户视角验证**(user-eval):交付物完成后,派出彼此隔离的虚拟用户在真实入口办自己的事,从行为轨迹里读出反馈。结对开发防"实现错了",这个防"做对了但用户用不上"。
- **开发循环**(feature-loop):把一件开发工作分成意图 → 规格 → 方案 → 实现 → 自测 → 交付六个环节,每个环节留一份产物(intent.md、spec.md、plan.md、verify.md),意图、规格、方案、交付四个环节各有一个必须由用户确认的把关点。方法来自 Anthropic 的 [AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook),取其需求确认到开发自测的部分。项目 CLAUDE.md 里声明一行即可让该项目的所有开发请求走这个流程。
- **项目初始化**(project-init):带一个新项目从零走到第一个 MVP:愿景(Vision/Mission)→ MVP 需求 → 体验设计(线框、品牌与 UX 规范、配色)→ 架构与选型(含 ADR)→ Spike → 工程约定 → MVP 构建 → MVP 验收。难以回头的决定(目标用户、MVP 范围、品牌性格、主技术栈)逐个与用户讨论确认,容易改的按惯例给默认值让用户批量过目;MVP 构建阶段把 backlog 逐项交给开发循环。

子技能之间没有层级,由 AI 在运行时按情境组合:开发循环的意图环节用逐问澄清取信息,用户不会填时换分步指导;实现环节用结对开发;自测环节用用户视角验证;项目初始化的构建阶段逐项交给开发循环;所有收尾用快问快答。

## 目录

```
SKILL.md                         索引:子技能地图、组合原则、SKILL 推荐、铁律、目录约定
references/
  step-guide/  qa/  html-report/  explain-code/  quiz/  clarify/
  pair-dev/                      README + 搭档接入、协议简报、核实规则、升级报告
  user-eval/                     README + 人设写法
  feature-loop/                  README + templates/(intent、spec、plan、verify)
  project-init/                  README + templates/(roadmap、vision、mvp、design、architecture、adr、spike、conventions、backlog)
evals/                           测试用例与 fixture
```

## 安装

发给你的 AI Agent,让它自行安装。

```
请为自己安装这个 SKILL:https://github.com/SandyKidYao/xiaobai-skill
```

## 在项目里开启开发循环

在项目的 CLAUDE.md 里加两行:

```
本项目开发请走 xiaobai 开发循环。
xiaobai 开发循环产物目录: docs/dev/
```

之后该项目内任何会改变软件行为的请求都会进入流程,并在每个把关点等你确认。

## 从零开始一个新项目

在空目录里对 AI 说"我想做一个 X,帮我从零规划到 MVP"即可进入项目初始化。产物默认写进 `docs/`(愿景、MVP 需求、设计规范、架构与 ADR、工程约定、backlog),进度记录在 `docs/roadmap.md`,换了会话也能接着做。

## 致谢

- [The AI-Native SDLC Playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)(Anthropic):开发循环的环节划分、产物链与把关点思想来自这篇文章。
- [explain-diff](https://gist.github.com/geoffreylitt/a29df1b5f9865506e8952488eac3d524)(Geoffrey Litt):讲解页的"背景 → 直觉 → 代码 → 测验"结构,以及测验的出题与防作弊细节,吸收自这个 skill 及其社区反馈。
- [frontend-design](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design)(Anthropic)、[archify](https://github.com/tt-a1i/archify)(tt-a1i)、[effective-html](https://github.com/plannotator/effective-html)、[plannotator](https://github.com/backnotprop/plannotator)(backnotprop)、[kami](https://github.com/tw93/kami)(tw93)、[grilling](https://github.com/mattpocock/skills)(Matt Pocock):「SKILL 推荐」里收录的外部 SKILL,xiaobai 在对应场景下推荐并使用它们,不复制其内容。
- [superpowers](https://github.com/obra/superpowers)(obra):"索引 + 独立小技能,运行时组合"的组织方式参考了它。
