# xiaobai skill(小白)

面向开发者的 AI 协作开发 SKILL。

AI 写代码已经很快,软件开发的瓶颈转到了人身上:开发者没法在短时间里读完 AI 产出的大量代码和文档。xiaobai 做两件事:

- **降低理解负担**:让开发者直观、有效地看懂 AI 的产出并做出决策,保持对系统的掌控。
- **规范开发管线**:像软件工程规范约束人的开发过程一样约束 AI Agent,让它在没有人全程指导时也能稳定交付。

结构是一条主干加两类组件,共十四个子技能。主干负责改代码的事,组件既被主干调用,也能单独用。索引见 `SKILL.md`,详情见 `references/<name>/README.md`。

**主干:开发管线**

- **开发循环**(feature-loop):任何会改变软件行为的请求都走它。分意图 → 规格 → 方案 → 实现 → 自测 → 交付六个环节,每个环节留一份产物(intent.md、spec.md、plan.md、verify.md)。把关的松紧按任务分**逐段、里程碑、交付**三档:关键功能逐段审,小改动直接做到交付。单向门(删数据、改公开接口、定技术栈这类难以回头的决定)和新模式(新依赖、新抽象、同一件事的第二种写法)任何档位都停下等开发者拍板。完成必须附可复查的证据。方法来自 Anthropic 的 [AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)。
- **项目初始化**(project-init):带一个新项目从零走到第一个 MVP:愿景 → MVP 需求 → 体验设计 → 架构与选型(含 ADR)→ Spike → 工程约定 → MVP 构建 → MVP 验收。单向门逐个与开发者确认,容易改的按惯例给默认值批量过目;构建阶段把 backlog 逐项交给开发循环。

**管线组件:让 AI 稳定**

- **结对开发**(pair-dev):重要改动由两个 Agent 结对完成。编码前对齐方案,编码后由搭档(优先异构模型,如 Codex/Gemini CLI)交叉 review;每条 review 结论先核实再修;同一问题往复 3 次未解决就向开发者升级上报。
- **复杂度警察**(complexity-cop):方案和代码 review 时另派一个只读子代理,专查两类事:**炫技**(只有一种实现的接口、为"以后可能"留的扩展点)和**另起炉灶**(项目已有的管线、分层、统一写法不用,另做一套)。罚单必须带证据:已有对应物的位置,或更简单的写法草稿;被指控的设计只认现在就存在的理由。成立又改不掉的按新模式停下交开发者拍板。每次交付附一张新概念清单,告诉你这次系统里多了几样要学的东西;交付档的小改动只在清单里有新类型、新模块或新依赖时才出警。
- **用户视角验证**(user-eval):交付物完成后,派出彼此隔离的虚拟用户在真实入口办自己的事,从行为轨迹里读出反馈。结对开发防"实现错了",这个防"做对了但用户用不上"。
- **项目文档**(project-docs):管理项目的文档体系,也是项目约定的家。`docs/` 只放现在仍然成立的正式文档;会过期的过程文档放 `tmp/`,不进版本控制,收尾时把仍然成立的结论**沉淀**进正式文档。README、AGENTS.md、CHANGELOG、项目页各有细则。

**理解与决策组件:减轻人的负担**

- **工作台**(workbench):研发过程中和开发者交互的主界面。整台机器一个常驻的本地控制台,所有项目、所有 Agent 共用:首页像 `tmux ls`,一个任务一行,标出哪里在等你、哪里受阻、Agent 在不在等;任务页是一条单栏,先放「要你定的」,再放帮你判断的视图(改动地图、改前改后、流程图、场景表)、按「必看 / 可略」分诊并可逐行批注的 diff,底部一个提交按钮。Agent 在把关点挂上等待后,你在页面上一提交它就自动接着做(Claude Code;Codex 装一个 hook),不用回聊天。有新把关点时标签页标题显示数量,可选桌面通知;亮色、暗色两套主题。AI 只写 JSON 数据,页面由 skill 自带的固定模板渲染,开发者的选择和批注写回文件。需要 Node 18+。
- **快问快答**(qa):做完工作后不写长报告,结论先行 + 推荐问题,让开发者按自己关心的顺序把全貌问出来。所有子技能收尾的默认方式。
- **讲解页**(explain-code):讲解 diff/PR/代码时,生成"背景 → 直觉 → 代码 → 测验"结构的讲解页,先建立心智模型再看实现。
- **汇报页**(html-report):内容里有数据对比、结构、流程、前后变化时,生成图表化、可交互的自包含 HTML 页面;系统架构全景用 archify。同时定义所有展示型 HTML 产物共用的规范。
- **机柜图**(code-rack):把代码结构**算出来**画成机柜:文件是设备,被别的文件用到的符号是端口,引用是跳线,目录逐层折叠成机柜,能一路点进单个文件、跳到源码。也能画 diff:新增和删除的接线、新出现的循环、新方向的跨目录依赖一目了然,交付时据此写改动地图、核对新概念清单。内置 Python 提取器,其他语言由 AI 照着它临时写一个,抽样核验通过才算数。出图需要 Python 3.11+。
- **逐问澄清**(clarify):请求含糊时一轮只问一个问题,收敛成开发者能一眼确认的意图陈述。
- **测验**(quiz):后续操作依赖开发者真的懂了时(要接手维护、要拍单向门),检验理解。
- **分步指导**(step-guide):带开发者亲自完成 AI 做不了的手动操作,比如去控制台申请密钥、配置第三方服务。

## 目录

```
SKILL.md                         索引:定位、结构、开发管线规则、子技能地图、组合原则、SKILL 推荐、铁律、目录约定
references/
  step-guide/  qa/  html-report/  explain-code/  quiz/  clarify/
  workbench/                     README(协议)+ workbench.html(固定模板:控制台首页与任务页)+ serve.mjs(零依赖本地服务器)
  pair-dev/                      README + 搭档接入、协议简报、核实规则、升级报告
  complexity-cop/                README + 发给警察子代理的简报(罪名、证据规则、罚单格式)
  code-rack/                     README + format.md(数据格式)+ Python 提取器、生成 / diff / 报告 / 核验脚本、无头自检、页面模板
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

## 开发管线怎么工作

装好之后不需要任何配置。在项目里提出任何会改变软件行为的请求,AI 会按任务的大小和风险选一个档位:

- 小改动:开头说一句"按交付档做",直接做完,交付时附上证据。
- 较大的功能:先说明建议的档位和理由,等你点头。
- 你随时一句话改档:"这个逐段审""直接做完"。

intent、spec、plan 这些过程产物放在 `tmp/xiaobai/feature-loop/` 下,不进版本控制;交付时 AI 把仍然成立的结论沉淀进测试、`docs/`、CHANGELOG 和提交说明。小事直接在聊天里把关;要裁决的点多、产物超过一屏时,AI 会给你一个本地网页地址:在上面选择、逐条确认、批注,点一个提交按钮;AI 挂着等待时它会自动接着做,页面上没写「Agent 在等」时回聊天说一声即可。

想给项目定一个默认档位,在 AGENTS.md(或 CLAUDE.md)里加一行:

```
xiaobai 默认档位: 里程碑
```

## 从零开始一个新项目

在空目录里对 AI 说"我想做一个 X,帮我从零规划到 MVP"即可进入项目初始化。长期有效的产物(愿景、设计规范、架构与 ADR、工程约定)写进 `docs/`;MVP 需求、backlog、Spike 和进度记录 `roadmap.md` 是过程产物,放在 `tmp/xiaobai/project-init/`,换了会话也能接着做,MVP 验收时沉淀进 `docs/`。

## 致谢

- [The AI-Native SDLC Playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)(Anthropic):开发循环的环节划分、产物链与把关点思想来自这篇文章。
- [explain-diff](https://gist.github.com/geoffreylitt/a29df1b5f9865506e8952488eac3d524)(Geoffrey Litt):讲解页的"背景 → 直觉 → 代码 → 测验"结构,以及测验的出题与防作弊细节,吸收自这个 skill 及其社区反馈。
- [frontend-design](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design)(Anthropic)、[archify](https://github.com/tt-a1i/archify)(tt-a1i)、[effective-html](https://github.com/plannotator/effective-html)、[plannotator](https://github.com/backnotprop/plannotator)(backnotprop)、[kami](https://github.com/tw93/kami)(tw93)、[grilling](https://github.com/mattpocock/skills)(Matt Pocock):「SKILL 推荐」里收录的外部 SKILL,xiaobai 在对应场景下推荐并使用它们,不复制其内容。
- [superpowers](https://github.com/obra/superpowers)(obra):"索引 + 独立小技能,运行时组合"的组织方式参考了它。
