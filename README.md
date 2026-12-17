# 津梁中控台 · Jinliang Console

本地中控面板：盯收录申请进度与站点匿名可审阅性。零外部依赖，仅用 Python 标准库。版本 v1.0.1（界面 v5）。

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| [src/](src/) | 源码、前端、台账种子、预览图与说明；使用说明见 [src/README.md](src/README.md) |
| [release/](release/) | Windows x64 自包含分发包、SHA256 与 PACKAGE.json |
| [src/shortcuts/](src/shortcuts/) | 桌面快捷方式原文件（津梁中控台.lnk）；随分发包提供，含本机绝对路径 |

## 分发

- `release/JinliangConsole-1.0.1-win10-x64.zip`（同一文件也发布在 [Releases](https://github.com/alistrode/jinliang-console/releases)）：解压后双击 `start.cmd`，内置 Python 3.12 运行时；默认打开 `http://127.0.0.1:8778`。自检需本机可访问 `krysuyvovnonnece.cn`。包内附 `shortcuts/津梁中控台.lnk` 快捷方式原文件（含本机绝对路径，仅用于恢复原桌面入口）。
- 校验：`release/SHA256SUMS`；包清单：`release/PACKAGE.json`。
- 源码运行：在 `src/` 下执行 `python server.py`（Python 3.8+ 标准库即可）。

## 上传边界

真实 `data/submissions.json`（账号、联系方式、申请回执）、`data/history.json`（自检日志）与含本机提交信息的截图不进入仓库/分发包。仓库与分发包只带 36 家公开台账（`data/ledger.json`）、示例文件和经用户确认的桌面快捷方式原文件。

## 来源

独立实现；参考 Uptime Kuma 的状态灯/探测历史呈现、Gatus 的声明式检查表，以及各榜单站站长中心的信息架构。界面视觉（配色、worldtree 背景、logo）取自津梁站点现有主题，详见 [src/README.md](src/README.md)。当前仓库未附开源许可证；第三方商标/素材归各自权利人。

## 组织约定

本仓库遵循 `alistrode` 组织的上传规则：承载源码、文档、经用户确认的桌面快捷方式与自包含分发包；已有运行包随源码交付且源码匹配当前版本；不提交个人配置、日志、密钥或私密状态；大文件走 Git LFS 或 Release 附件；发布后同步项目索引与组织导航。详见 [AGENTS.md](AGENTS.md)。
