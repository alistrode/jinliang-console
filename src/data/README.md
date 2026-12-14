# data 目录

| 文件 | 说明 | 是否进入仓库/分发包 |
| --- | --- | --- |
| `ledger.json` | 36 家榜单/目录/社区的公开台账种子（名称、网址、投稿入口、要求、状态） | 是 |
| `submissions.json` | 已投记录与回执，含个人账号/联系方式 | 否（本机运行状态） |
| `history.json` | 每次站点自检的快照与响应摘要，只保留最近 200 条 | 否（运行日志） |
| `submissions.example.json` | 已投记录格式示例 | 是 |

`submissions.json` 首次在本机创建时可复制 `submissions.example.json` 为 `submissions.json` 后修改。文件缺失时面板按空数据启动，不会报错。
