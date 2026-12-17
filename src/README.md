# 津梁 · 投稿中控台

本地跑的一个小面板，用来盯两件事：**收录申请走到哪一步**、**站点还能不能被匿名审阅**。
零依赖，只用 Python 标准库。当前交付版本 **v1.0.1**（界面 v5）。

> Windows 自包含分发包见仓库 `release/`：解压后双击 `start.cmd`，内置 Python 运行时，目标机器无需另装 Python。

## 启动

**双击桌面上的「津梁中控台」快捷方式**（会自动开浏览器到 `http://127.0.0.1:8778`）。
关掉：在黑色窗口按 `Ctrl+C`，或直接关窗口。

> 程序本体在项目目录中，桌面只有快捷方式；快捷方式丢了就右键 `start.cmd` → 发送到桌面。
> `start.cmd` 优先使用分发包内的 `runtime\python\python.exe`，源码目录没有内置运行时则回退到系统 `python`。
> 换端口：改 `server.py` 顶部 `PORT = 8778`。

分发包内附桌面快捷方式原文件 `shortcuts\津梁中控台.lnk`（仓库内为 `src/shortcuts/津梁中控台.lnk`）；它指向本机项目目录与图标，内含本机绝对路径，仅用于恢复原桌面入口。

## 四个页签

| 页签 | 干什么 |
| --- | --- |
| **概览** | 两条已投申请的状态/回执/下一步（下一步是可直接编辑的文本框，点「保存」才写盘）；右边是「现在能做什么」，把阻塞项按原因列出来 |
| **站点自检** | 点「立即自检」，服务端并发打 7 个端点（`/`、`/pricing`、`/models`、`/api/pricing`、`/api/status`、`/robots.txt`、`/v1/models`），按「审核员视角」判 PASS/FAIL，并记一条历史 |
| **收录台账** | 36 家榜单/目录/社区，可按状态筛、搜关键词，状态和备注就地改、自动落盘 |
| **投稿素材** | 一句介绍 / 百字介绍 / 反链代码，一键复制 |

右上角进度环 **开门度 2/7** 是全站最该盯的数字：**7/7 之前，人工核站的榜单别投**。环的颜色会跟着变：<50% 红、≥50% 蓝、100% 绿。

页签可深链：`http://127.0.0.1:8778/#probe`、`#ledger`、`#assets`。

## 视觉（v5 · 与中转站同一套）

配色和结构直接取自你的站点（`krysuyvovnonnece.cn`，worldtree 主题），不是"参考风格"，是抄的 CSS 变量：

| 变量 | 值 | 用在哪 |
| --- | --- | --- |
| `--ink` | `#232a2e` | 正文、实心按钮、图标底 |
| `--mist` | `#f0f5f7` | 页面底色 |
| `--pearl` | `#fcfefe` | 卡片面（`rgba(252,254,254,.91)`） |
| `--gold` | `#e0cc96` | 卡片顶部 2px 金线、聚焦环、通过态 |
| `--muted` / `--line` | `#64757d` / `#d3dfe3` | 次要文字、分割线 |

其余同源细节：

- **字体**：`Microsoft YaHei UI → PingFang SC → Noto Sans SC`，字距 `.025em`，标题 650 字重（和你 `h1,h2,h3{font-weight:650}` 一致）
- **圆角**：卡片 24px、输入 10px（对齐站点 `main{border-radius:24px}`、`input{border-radius:10px}`）
- **按钮**：墨黑实心 + 白字 + 600 字重，跟你登录页那颗「登录」按钮同一颗
- **底图**：直接用了站点的 `worldtree.avif` 插画，压到 30% 不透明度当氛围层（`web/assets/`）
- **Logo**：站点的 `logo.svg` 原样引用（`web/assets/logo.svg`）
- **图标**：`icon.ico` 换成俯视蒸笼里三只小笼包（墨黑底 + 金竹屉 + 珍珠白褶），同站点三色

结构上仍是"一屏一个结论"：结论卡（金色压顶）→ 四个数字 → 两个动作 → 五条自带结论的折叠行。

截图：`preview/overview.png`（首屏）、`preview/probe.png`（端点）、`preview/blocked.png`（阻塞）、`preview/ledger.png`（台账）、`preview/station.png`（站点登录页）。已投记录截图含本机提交信息，未随仓库上传。

## 数据在哪

```
data/ledger.json              36 家台账（随仓库与分发包提供）
data/submissions.json         已投记录（私人运行状态；不随仓库/分发包上传）
data/history.json             每次自检的快照，只留最近 200 条（运行日志；不随仓库/分发包上传）
```

`submissions.json` 格式示例见 `data/submissions.example.json`；首次在本机创建该文件时可按示例填写。所有数据都是明文 JSON，用记事本手改也行，改完刷新页面即可（不用重启服务）。文件缺失时面板按空数据启动。

## 参考了哪些社区项目

| 项目 | 借了什么 |
| --- | --- |
| **Uptime Kuma** | 状态灯 + 逐次探测历史 + 延迟数字的呈现方式（这里用一列方格代替折线，够用就行） |
| **Gatus** | "端点 + 期望状态码" 的声明式检查表：`server.py` 里的 `CHECKS` 就是这份表，加一行就多一个检查 |
| **各榜单站的站长中心** | 信息架构：申请 ID、状态、审核说明、下一步动作放一屏，而不是散在邮件里 |

## 边界（重要）

- 它**不保存** Veridrop / API Ranking 的登录态，也**不代替你提交**。榜单后台的登录、验证码、审阅沟通仍然要你本人。
- 自检是**从你的机器**发请求，所以结果可能受你本地网络影响；判定口径和 `开门自检.ps1` 一致。
- Veridrop 的 `待审核` 状态不会自动更新——审核结果靠邮件/QQ，收到后手动改状态。

## 想加东西

- **加一家榜单**：在 `data/ledger.json` 末尾加一条 `{n,name,url,entry,fee,need,priority,status,note}`。
- **加一个检查端点**：在 `server.py` 的 `CHECKS` 里加 `{"path":"/api/xxx","want":200,"name":"...","hint":"..."}`，重启。
- **换站点**：改 `server.py` 顶部 `SITE` 字典（base 一改，自检全部跟着换）。

## 仓库与上传边界

- 仓库 `src/` 保存源码、前端、台账种子、预览图与说明；`release/` 保存 Windows x64 自包含分发包、SHA256 与 `PACKAGE.json`。
- 真实 `submissions.json`（含账号/联系方式/申请回执）、`history.json`（自检日志）与含本机提交信息的截图不进入仓库和分发包。
- 本工具不保存任何榜单站登录态或 API Key；不代替本人提交。自检只从本机向站点发起 GET 探测。
- 分发包内源码与 `PACKAGE.json` 记录的来源提交一致；`release/SHA256SUMS` 可复核包文件。

## 分发（Windows x64）

- 自包含包：`release/JinliangConsole-1.0.1-win10-x64.zip`，解压后双击 `start.cmd`（内置 Python 3.12 运行时；仅支持 Windows x64）。
- 默认监听 `127.0.0.1:8778`，需本机可访问 `krysuyvovnonnece.cn` 才能自检通过。
- 源码运行：在 `src/` 下执行 `python server.py`（Python 3.8+ 标准库即可）。
