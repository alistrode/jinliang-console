# 津梁中控台 · 仓库范围与上传规则

本仓库只承载津梁投稿中控台的源码、文档、经用户确认的桌面快捷方式原文件与 Windows 自包含分发包。

## 边界

- 不提交个人 profile、账号/联系方式、`data/submissions.json`、`data/history.json`、真实申请回执或含本机提交信息的截图。`.gitignore` 已排除这些运行时私密状态。
- 除 `src/shortcuts/` 下经用户确认的 `津梁中控台.lnk` 外，不提交其他桌面快捷方式；该快捷方式含本机绝对路径，随分发包提供（包内 `shortcuts/`），仅用于恢复原桌面入口。`.gitignore` 只放行 `src/shortcuts/*.lnk`。
- 除上述快捷方式外，仓库与分发包只包含脱敏源码、前端、公开台账种子、预览图与运行时；`src/` 是源码唯一来源，`release/` 中包内源码必须与 `PACKAGE.json` 记录的来源提交一致。
- 工具本身不保存榜单站登录态、API Key 或代理凭据；不代替用户提交。

## 分发规则

- `release/JinliangConsole-<version>-win10-x64.zip` 为自包含分发包（内置 Python 3.12 运行时），使用 Git LFS。
- 每个包同时提交 `.sha256`、`SHA256SUMS` 与 `PACKAGE.json`（版本、运行时、来源提交、源码文件哈希、是否含凭据）。
- 单文件超过 100 MB 必须走 LFS 或 Release 附件，禁止直接作为普通 Git 对象提交。

## 构建与验证

- 源码：`cd src` 后执行 `python server.py`（仅标准库）；自检使用页面「立即自检」或 `POST /api/probe`。
- 打包：把 `src/` 内容（含 `src/shortcuts/`）与 `runtime/python/` 放入包目录，按 `release/PACKAGE.json` 生成，压缩为 zip 后计算 SHA256；包内快捷方式位于 `shortcuts/`。

## 发布

- 默认分支 `main`；发布后同步 `alistrode/project-index` 与组织项目导航，保持分发形态 / 上传进度描述与实际一致。
