# 分发包

| 文件 | 说明 |
| --- | --- |
| `JinliangConsole-1.0.0-win10-x64.zip` | Windows x64 自包含分发包：内置 Python 3.12.2 运行时（仅标准库）+ 完整源码 |
| `JinliangConsole-1.0.0-win10-x64.zip.sha256` | 包 SHA256（`sha256sum` 格式） |
| `SHA256SUMS` | 分发包与清单校验值 |
| `PACKAGE.json` | 版本、运行时、来源提交、源码文件哈希、是否含凭据 |

## 安装与运行

1. 解压 zip 到任意目录（建议路径不含空格）。
2. 双击 `start.cmd`，浏览器会打开 `http://127.0.0.1:8778`。
3. 关闭：在黑色窗口按 `Ctrl+C`，或直接关闭窗口。

需要本机能访问 `krysuyvovnonnece.cn` 才能完成站点自检。默认只监听 `127.0.0.1`，不保存榜单站登录态或 API Key。

分发包不包含真实的 `data/submissions.json`（含账号/联系方式/申请回执）、`data/history.json`（自检日志）或含本机提交信息的截图。随包提供的 `data/ledger.json` 为 36 家公开台账种子，`data/submissions.example.json` 为格式示例。

## 校验

```powershell
Get-FileHash .\JinliangConsole-1.0.0-win10-x64.zip -Algorithm SHA256
Get-Content .\JinliangConsole-1.0.0-win10-x64.zip.sha256
```

包 SHA256：`87b7b5d432cbb2dd1ca7b36c10f68265d0942cc1d44d74376c86d65720b62a04`

## 来源

源码提交：`e8da9985c4ed0737065ab802f1de59d6e56ec97c`（仓库 `src/`）。包内非运行时文件与该提交的 `src/` 逐字节一致（22 个文件），清单见 `PACKAGE.json`。
