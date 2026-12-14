# jinliang-console

## 何时使用

在本仓库（`src/`）上做津梁中控台的启动、配置、自检、台账维护或打包时加载。

## 命令索引

| 目的 | 命令/入口 | 等价源码 |
| --- | --- | --- |
| 启动面板 | 双击 `start.cmd`，或 `python server.py` | `server.py` → `main()` |
| 换端口 | 改 `server.py` 顶部 `PORT = 8778` | `server.py` |
| 换站点 | 改 `server.py` 顶部 `SITE` 字典 | `server.py` |
| 立即自检 | 页面按钮「立即自检」，或 `POST /api/probe` | `server.py` → `run_all_checks()` |
| 修改台账 | 直接改 `data/ledger.json`，或页面内就地编辑 | `server.py` → `/api/ledger` |
| 修改已投记录 | 编辑 `data/submissions.json`（私有，本机） | `server.py` → `/api/submissions` |

## 关键源码职责

| 文件 | 职责 |
| --- | --- |
| `server.py` | 本地 HTTP 服务、7 个匿名可读性检查、JSON 读写 |
| `web/index.html` | 页面结构与页签 |
| `web/app.js` | 拉取 `/api/overview`、触发自检、编辑台账/已投记录 |
| `web/style.css` | worldtree 主题样式 |
| `data/ledger.json` | 36 家公开台账种子 |
| `data/submissions.example.json` | 私有已投记录格式示例 |

## 运行前提与边界

- 零第三方依赖，只用 Python 标准库（源码运行需 Python 3.8+；分发包内置 Python 3.12）。
- 只监听 `127.0.0.1`；自检从本机向 `krysuyvovnonnece.cn` 发起 GET。
- 不保存任何榜单站登录态或 API Key，不代替本人提交。
- `data/submissions.json` 与 `data/history.json` 属于本机运行状态，上传前必须排除。
