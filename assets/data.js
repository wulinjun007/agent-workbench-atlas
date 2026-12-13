/* 20 个项目：元数据取自 GitHub REST API，检索日 2026-12-14。
   评分为四项加权（业务适配 40 / 本地远程协同 30 / 追踪恢复 20 / 维护许可 10），
   Stars 仅在同分时参考。flow 为按源码与文档重绘的机制示意，不是官方截图。 */
window.PROJECTS = [
  {
    id: "paperclip", name: "Paperclip", repo: "paperclipai/paperclip",
    layer: "工作台", stars: 121481, license: "MIT", pushed: "2026-12-13",
    verdict: "演示",
    desc: "把一支 agent 队伍当公司来管：组织图、预算、目标、成本同屏。",
    scores: { fit: 95, collab: 90, trace: 80, maint: 85 },
    facts: {
      client: "浏览器 UI（Node 服务 + React，默认 :3100）",
      inference: "由各 agent 自带 harness 决定（Claude Code / Codex / Pi 等），本地 CLI 或远端均可",
      handoff: "组织架构 + 目标/预算；任务在看板上从 todo 交到 review",
      artifact: "内嵌 PostgreSQL + 本地文件存储，历史与成本入库"
    },
    borrow: "把「人管 agent」做成组织图：预算、权限、目标挂在 agent 身上，产物和成本同一屏可见。",
    cmd: "git clone https://github.com/paperclipai/paperclip.git\ncd paperclip && pnpm install && pnpm dev",
    pass: "打开 :3100，建 1 个 agent + 1 个任务；看板出现任务，成本栏有数",
    flow: ["目标定义", "雇佣 agent", "任务看板", "审批放行", "成本归档"],
    shot: { src: "assets/img/paperclip-banner.jpg", cap: "Paperclip 工作台视觉。来源：仓库 doc/assets/banner.jpg，master 分支。" }
  },
  {
    id: "openhands", name: "OpenHands", repo: "OpenHands/OpenHands",
    layer: "运行时", stars: 95474, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "Agent Canvas：同一前端切换本地、Docker、VM、云四类 agent 后端。",
    scores: { fit: 90, collab: 88, trace: 90, maint: 88 },
    facts: {
      client: "浏览器（agent-canvas 起全栈，:8000；也可 --frontend-only）",
      inference: "自带模型（本地/远端皆可），agent server 可在本机 / Docker / VM / 云",
      handoff: "多个 agent 后端并存，会话按后端路由；每会话可独立容器",
      artifact: "会话状态卷（openhands-state）+ trajectory，可回看每一步"
    },
    borrow: "「前端固定、后端可换」：会话 ID 不变，执行环境随便换。",
    cmd: "npm i -g @openhands/agent-canvas\nagent-canvas   # 需 Node 24+，打开 :8000",
    pass: "新建会话 → 切换一次后端 → 会话 ID 与历史不丢",
    flow: ["Canvas 前端", "Agent Server", "本地/容器/VM", "Trajectory", "状态卷"]
  },
  {
    id: "orca", name: "Orca", repo: "stablyai/orca",
    layer: "工作台", stars: 179253, license: "MIT", pushed: "2026-12-13",
    verdict: "演示",
    desc: "桌面端 bot 舰队：协调者拆活，worker 在各自 workspace 并行。",
    scores: { fit: 92, collab: 92, trace: 78, maint: 90 },
    facts: {
      client: "桌面 app（macOS/Win/Linux）+ 手机端",
      inference: "用你自己的 Claude Code / Codex 订阅；可指向本机、SSH 主机、云 VM",
      handoff: "coordinator 拆任务 → worker 各占一个 workspace/worktree",
      artifact: "workspace + PR；Remote Orca Server 让笔记本合盖后继续跑"
    },
    borrow: "Chat 与 Terminal 是同一个会话的两种视图，切换不丢上下文。",
    cmd: "brew install --cask stablyai/orca/orca\n# 或从 github.com/stablyai/orca/releases 下载",
    pass: "建 1 个 bot 任务，Chat ↔ Terminal 切换后上下文连续",
    flow: ["Slack/Linear", "Coordinator", "Worker ×N", "Review 面板", "PR"],
    shot: { src: "assets/img/orca-hero.jpg", cap: "Orca 桌面端：协调者与并行 worker。来源：仓库 docs/assets/readme-hero.jpg，main 分支。" }
  },
  {
    id: "langgraph", name: "LangGraph", repo: "langchain-ai/langgraph",
    layer: "编排", stars: 46270, license: "MIT", pushed: "2026-12-13",
    verdict: "实测",
    desc: "把 agent 写成状态图；检查点让「超时后续跑」变成默认能力。",
    scores: { fit: 78, collab: 70, trace: 98, maint: 95 },
    facts: {
      client: "代码内（Python / JS），不自带 UI",
      inference: "任意 LangChain 模型：本地 Ollama 或远端 API",
      handoff: "图节点 / 子图，状态显式传递，不靠对话历史",
      artifact: "checkpointer（SQLite / Postgres）逐步落盘，可列历史、可回放"
    },
    borrow: "恢复入口用 snapshot.interrupts 判定，不要用 snapshot.next——实测踩过。",
    cmd: "pip install langgraph langgraph-checkpoint-sqlite\n# 最小图见站内「试跑记录」，约 40 行",
    pass: "进程被杀后重跑：audit 里 draft 只出现 1 次，产物仍在",
    flow: ["START", "allocate", "draft", "review", "human_gate", "finalize"]
  },
  {
    id: "n8n", name: "n8n", repo: "n8n-io/n8n",
    layer: "自动化", stars: 214037, license: "Fair-code", pushed: "2026-12-13",
    verdict: "受限",
    desc: "节点式自动化；执行记录细到每个节点的输入输出。",
    scores: { fit: 82, collab: 75, trace: 88, maint: 80 },
    facts: {
      client: "浏览器 UI（默认 :5678），也有桌面版",
      inference: "节点内调 OpenAI / Ollama / 任意 HTTP",
      handoff: "连线 + 子工作流；失败可只重跑某个节点",
      artifact: "Executions 保存每次运行的节点级数据，可复制重放"
    },
    borrow: "「执行」是一等对象：有 ID、有状态、有每步输入输出，可单步重跑。",
    cmd: "docker run -it --rm -p 5678:5678 \\\n  -v n8n_data:/home/node/.n8n \\\n  docker.n8n.io/n8nio/n8n",
    pass: "建 2 节点流程并执行，Executions 里能看到逐节点输入输出",
    flow: ["Trigger", "LLM 节点", "IF 分支", "人工审批", "执行记录"],
    shot: { src: "assets/img/n8n-ui.png", cap: "n8n 编辑器实拍。来源：仓库 assets/n8n-screenshot-readme.png，master 分支，2026-12-14 取。" }
  },
  {
    id: "cherry", name: "Cherry Studio", repo: "CherryHQ/cherry-studio",
    layer: "客户端", stars: 54395, license: "AGPL-3.0", pushed: "2026-12-13",
    verdict: "演示",
    desc: "桌面客户端：云模型、Ollama、LM Studio 与 agent 共用一套工作区。",
    scores: { fit: 80, collab: 88, trace: 70, maint: 75 },
    facts: {
      client: "桌面 app（Electron，三平台）",
      inference: "云 provider + 本地 Ollama / LM Studio",
      handoff: "每个 agent 独立 instructions / workspace / model / 工具权限",
      artifact: "本地知识库、文件库、会话导出"
    },
    borrow: "provider 配置与 agent 权限分开：换模型不动 agent，换 agent 不动密钥。",
    cmd: "curl -L https://cherryai.com/download -o cherry.dmg\n# 或按官网选择 Windows / Linux 包",
    pass: "同一会话里接 1 个云模型 + 1 个 Ollama 模型，代理设置各自独立",
    flow: ["Provider 配置", "模型目录", "Agent 工作区", "工具权限", "本地知识库"],
    shot: { src: "assets/img/cherry-provider.webp", cap: "Cherry Studio 模型服务设置。来源：仓库 .github/images/readme/provider-light-en.webp，main 分支。" }
  },
  {
    id: "dify", name: "Dify", repo: "langgenius/dify",
    layer: "编排", stars: 162975, license: "自定义", pushed: "2026-12-13",
    verdict: "文档",
    desc: "工作流 + RAG + agent 的应用平台，模型供应商可插拔。",
    scores: { fit: 80, collab: 72, trace: 85, maint: 82 },
    facts: {
      client: "浏览器（Docker Compose 自托管）",
      inference: "模型供应商插件，含本地部署端点",
      handoff: "工作流节点 / Agent 节点 / 工具调用",
      artifact: "运行日志、标注、数据集、应用版本"
    },
    borrow: "模型供应商与流程解耦：换模型只改 provider，不改图。",
    cmd: "git clone https://github.com/langgenius/dify.git\ncd dify/docker && cp .env.example .env && docker compose up -d",
    pass: "建一个 2 节点工作流，切换 provider 后原流程可直接再跑",
    flow: ["应用入口", "工作流节点", "模型供应商", "知识库", "日志/标注"],
    shot: { src: "assets/img/dify-cover.png", cap: "Dify 工作流界面。来源：仓库 images/GitHub_README_if.png，main 分支。" }
  },
  {
    id: "openwebui", name: "Open WebUI", repo: "open-webui/open-webui",
    layer: "客户端", stars: 160966, license: "自定义", pushed: "2026-12-13",
    verdict: "演示",
    desc: "自托管多模型入口：Ollama 与 OpenAI 兼容端点放在同一个聊天框。",
    scores: { fit: 76, collab: 85, trace: 68, maint: 88 },
    facts: {
      client: "浏览器（Docker，:3000；也可本地 pip）",
      inference: "Ollama / 任意 OpenAI 兼容端点",
      handoff: "Pipelines / Functions 插件；用户与权限分组",
      artifact: "聊天历史、知识库、反馈评分"
    },
    borrow: "一个入口聚合本地与远端模型，并带用户/权限，不用每人配一套密钥。",
    cmd: "docker run -d -p 3000:8080 -v open-webui:/app/backend/data \\\n  --name open-webui ghcr.io/open-webui/open-webui:main",
    pass: "同一下拉框里同时出现 Ollama 模型与远端模型，均可对话",
    flow: ["浏览器", "Open WebUI", "Ollama", "远端 API", "历史/反馈"],
    shot: { video: "assets/img/openwebui-demo.mp4", poster: "assets/img/openwebui-demo-poster.jpg", cap: "Open WebUI 操作录屏。由仓库 README 引用的官方 GIF 转码（820px / 12fps，截取 16–28s），来源：cdn.openwebui.com/open-webui-demo.gif。" }
  },
  {
    id: "deerflow", name: "DeerFlow", repo: "bytedance/deer-flow",
    layer: "运行时", stars: 86412, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "长程 super agent harness：sub-agent、记忆、沙箱三件套。",
    scores: { fit: 76, collab: 78, trace: 80, maint: 80 },
    facts: {
      client: "浏览器（Docker 或本地，make setup 生成配置）",
      inference: "config.yaml 配模型，可接本地端点",
      handoff: "主 agent 编排 sub-agents，任务在沙箱内执行",
      artifact: "会话与产物落盘；沙箱镜像隔离执行环境"
    },
    borrow: "长任务拆成「研究 → 编码 → 产出」阶段，每阶段有独立沙箱边界。",
    cmd: "git clone https://github.com/bytedance/deer-flow.git\ncd deer-flow && make setup && make docker-start",
    pass: "跑通一个研究型任务，能在界面看到 sub-agent 分工与产物文件",
    flow: ["任务输入", "主 Agent", "Sub-agents", "Sandbox", "产物"]
  },
  {
    id: "langfuse", name: "Langfuse", repo: "langfuse/langfuse",
    layer: "观测", stars: 38544, license: "MIT + EE", pushed: "2026-12-13",
    verdict: "文档",
    desc: "trace、评分、数据集、提示词版本：把「好不好」变成可统计的量。",
    scores: { fit: 72, collab: 65, trace: 96, maint: 88 },
    facts: {
      client: "浏览器（Cloud 或自托管）",
      inference: "不推理；通过 SDK / OTel / 网关收集调用",
      handoff: "session 把多 agent 的 span 串成一条链",
      artifact: "trace、score、dataset、prompt 版本"
    },
    borrow: "人工评审也记成 score 并挂到 trace 上——评审从此可统计、可对比。",
    cmd: "git clone https://github.com/langfuse/langfuse.git\ncd langfuse && docker compose up -d",
    pass: "接入一条调用后，能在 trace 里看到 input/output，并手工打一个 score",
    flow: ["应用/SDK", "OTel 采集", "Trace 树", "人工 Score", "数据集"],
    shot: { src: "assets/img/langfuse-demo.png", cap: "Langfuse 追踪界面。来源：仓库 .github/watch-demo.png，main 分支。" }
  },
  {
    id: "cline", name: "Cline", repo: "cline/cline",
    layer: "运行时", stars: 72221, license: "Apache-2.0", pushed: "2026-12-13",
    verdict: "文档",
    desc: "IDE 里的 agent：先 Plan 再 Act，每次工具调用都要你点头。",
    scores: { fit: 74, collab: 70, trace: 82, maint: 85 },
    facts: {
      client: "VS Code 扩展（本地）",
      inference: "自带模型：云 API 或 Ollama / LM Studio",
      handoff: "Plan / Act 两段式；工具调用逐步审批",
      artifact: "文件 diff + checkpoint，可回滚工作区"
    },
    borrow: "把「人工批准」做成每个工具调用的默认动作，而不是最后一道弹窗。",
    cmd: "# VS Code 扩展市场搜索 Cline 安装\ncode --install-extension saoudrizwan.claude-dev",
    pass: "让它改 1 个文件：先出计划，批准后才写盘，checkpoint 可回滚",
    flow: ["任务", "Plan", "逐步批准", "Act/写盘", "Checkpoint"]
  },
  {
    id: "pi", name: "Pi", repo: "earendil-works/pi",
    layer: "运行时", stars: 126985, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "极简 agent harness：可交互、可 print/JSON、可 RPC 被别的程序调用。",
    scores: { fit: 72, collab: 80, trace: 72, maint: 82 },
    facts: {
      client: "TUI / CLI；也可 RPC 嵌入",
      inference: "统一 LLM API，内置 provider 目录（含本地）",
      handoff: "单 agent + 扩展/技能；明确不做 sub-agents",
      artifact: "会话文件；print/JSON 模式便于流水线取结果"
    },
    borrow: "把 agent 做成可被调用的进程（JSON/RPC），工作台只负责调度。",
    cmd: "npm i -g @earendil-works/pi-coding-agent\npi   # 进入 /login 配 provider",
    pass: "用 --print 模式跑一条任务，stdout 得到可解析结果",
    flow: ["CLI/RPC", "Agent Loop", "工具", "Provider", "会话文件"]
  },
  {
    id: "ollama", name: "Ollama", repo: "ollama/ollama",
    layer: "模型接入", stars: 190092, license: "MIT", pushed: "2026-12-13",
    verdict: "实测",
    desc: "本机模型运行时：一条命令拉起，OpenAI 兼容端点。",
    scores: { fit: 68, collab: 88, trace: 40, maint: 95 },
    facts: {
      client: "本机服务（:11434），CLI 调用",
      inference: "本机 GPU / CPU",
      handoff: "无（模型层，不涉及 agent 交接）",
      artifact: "模型权重文件"
    },
    borrow: "本地兜底路由：远端超时/限流时切到本机模型，任务不至于全挂。",
    cmd: "ollama run qwen2.5-coder:7b\n# 兼容端点 http://localhost:11434/v1",
    pass: "curl /v1/chat/completions 返回 200，且首 token < 2s",
    flow: ["CLI", "Ollama 服务", "本地 GPU", "OpenAI 兼容层"]
  },
  {
    id: "ccswitch", name: "CC Switch", repo: "farion1231/cc-switch",
    layer: "客户端", stars: 160923, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "一键切换十几个 CLI 的 provider 配置，带备份与回滚。",
    scores: { fit: 70, collab: 80, trace: 45, maint: 85 },
    facts: {
      client: "桌面 app（Tauri，三平台）",
      inference: "不改推理，只改 CLI 指向的 provider",
      handoff: "无（配置层）",
      artifact: "各 CLI 的 JSON/TOML/YAML 配置 + 备份"
    },
    borrow: "手动切模型也该有「配置快照」：切错了能一键回到上一套。",
    cmd: "brew install --cask cc-switch\n# 或 github.com/farion1231/cc-switch/releases",
    pass: "保存两套 provider 配置，切换后 CLI 实际请求地址随之改变",
    flow: ["配置快照 A", "配置快照 B", "写入 CLI", "请求端点"]
  },
  {
    id: "crewai", name: "CrewAI", repo: "crewAIInc/crewAI",
    layer: "编排", stars: 61825, license: "MIT", pushed: "2026-12-12",
    verdict: "文档",
    desc: "用 role / goal / task 定义一支 crew，顺序或层级执行。",
    scores: { fit: 70, collab: 66, trace: 68, maint: 80 },
    facts: {
      client: "Python 库 + CLI（无自带 UI）",
      inference: "LiteLLM 支持的任意模型（含本地）",
      handoff: "role/goal 委派，sequential 或 hierarchical",
      artifact: "任务输出 + 短期/长期记忆"
    },
    borrow: "把交接写成显式契约（role/goal/expected_output），不靠 prompt 口头分工。",
    cmd: "pip install crewai crewai-tools\ncrewai create crew demo && cd demo && crewai run",
    pass: "两个角色按顺序交接，第二个角色的输入里能看到第一个的产出",
    flow: ["Crew", "Role A", "Task 交接", "Role B", "输出"]
  },
  {
    id: "activepieces", name: "Activepieces", repo: "activepieces/activepieces",
    layer: "自动化", stars: 26064, license: "MIT + EE", pushed: "2026-12-13",
    verdict: "文档",
    desc: "开源自动化平台，AI 节点与 MCP 之外，把人工审批做成节点。",
    scores: { fit: 68, collab: 62, trace: 78, maint: 76 },
    facts: {
      client: "浏览器（Docker，:8080）",
      inference: "AI 节点 / MCP 工具，可接远端",
      handoff: "flow 分支与等待点",
      artifact: "每次 run 的历史与每步输出"
    },
    borrow: "人工审批是流程里的一个节点，而不是流程外的口头确认。",
    cmd: "docker run -d -p 8080:80 -v ~/.activepieces:/root/.activepieces \\\n  activepieces/activepieces:latest",
    pass: "流程里插入一个等待人工确认的节点，未确认时下游不执行",
    flow: ["Trigger", "AI 节点", "等待审批", "分支", "Run 历史"],
    shot: { video: "assets/img/activepieces.mp4", poster: "assets/img/activepieces-poster.jpg", cap: "Activepieces 模板演示。由仓库 docs/resources/templates.gif 转码（820px / 12fps）。" }
  },
  {
    id: "temporal", name: "Temporal", repo: "temporalio/temporal",
    layer: "耐久", stars: 25046, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "耐久执行的基础设施：事件历史重放，失败不丢进度。",
    scores: { fit: 58, collab: 55, trace: 99, maint: 92 },
    facts: {
      client: "服务端 + 各语言 SDK（自带 Web UI :8233）",
      inference: "不推理（执行层）",
      handoff: "Workflow / Activity 边界，跨服务交接",
      artifact: "事件历史（Event History），可重放"
    },
    borrow: "「恢复 = 重放事件历史 + 跳过已完成 activity」，幂等由架构保证。",
    cmd: "brew install temporal\ntemporal server start-dev   # UI :8233",
    pass: "跑一个含 2 个 activity 的 workflow，杀掉 worker 后重启能续跑",
    flow: ["Client", "Workflow", "Activity", "Event History", "Replay"]
  },
  {
    id: "langflow", name: "Langflow", repo: "langflow-ai/langflow",
    layer: "编排", stars: 157253, license: "MIT", pushed: "2026-12-13",
    verdict: "文档",
    desc: "拖拽式画布直接生成可运行流程，非工程同学也能改。",
    scores: { fit: 64, collab: 66, trace: 66, maint: 82 },
    facts: {
      client: "浏览器（uv/pip 起，:7860）",
      inference: "多 provider，含本地端点",
      handoff: "组件图连线",
      artifact: "运行输出与日志"
    },
    borrow: "把图直接当程序跑：改流程不用改代码，评审时能当面改。",
    cmd: "uv pip install langflow\nlangflow run   # :7860",
    pass: "拖 2 个节点连线并运行，输出面板出现结果",
    flow: ["画布", "组件节点", "模型", "运行", "输出"]
  },
  {
    id: "autogen", name: "AutoGen", repo: "microsoft/autogen",
    layer: "编排", stars: 61997, license: "CC-BY-4.0", pushed: "2026-11-12",
    verdict: "文档",
    desc: "多智能体对话框架：谁下一个说话，由 selector 显式决定。",
    scores: { fit: 66, collab: 64, trace: 70, maint: 70 },
    facts: {
      client: "Python 库（无 UI）",
      inference: "任意 OpenAI 兼容模型",
      handoff: "GroupChat + speaker selection 规则",
      artifact: "对话记录（可落盘）"
    },
    borrow: "用 selector 决定发言顺序，顺序可审计，而不是让模型自由插话。",
    cmd: "pip install autogen-agentchat autogen-ext[openai]\n# 跑 GroupChat 示例，观察 speaker 选择",
    pass: "3 个 agent 的群聊里，每轮发言者由 selector 明确给出",
    flow: ["GroupChat", "Selector", "Agent A/B/C", "终止条件"]
  },
  {
    id: "vllm", name: "vLLM", repo: "vllm-project/vllm",
    layer: "模型接入", stars: 98792, license: "Apache-2.0", pushed: "2026-12-13",
    verdict: "文档",
    desc: "自托管高吞吐推理，OpenAI 兼容，把远端模型变成自己的端点。",
    scores: { fit: 55, collab: 82, trace: 45, maint: 92 },
    facts: {
      client: "服务端（:8000），HTTP 调用",
      inference: "自托管 GPU",
      handoff: "无（模型层）",
      artifact: "无（仅推理）"
    },
    borrow: "团队共享一个端点 + 一把 key，工作台里只配 base_url。",
    cmd: "pip install vllm\nvllm serve Qwen/Qwen2.5-7B-Instruct",
    pass: "curl /v1/models 列出模型，chat/completions 200",
    flow: ["HTTP", "vLLM", "GPU 调度", "OpenAI 兼容"]
  }
];
