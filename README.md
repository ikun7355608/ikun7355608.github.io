# 别感冒. 的游戏生涯报表

Steam 玩家「别感冒.」（[76561198982710539](https://steamcommunity.com/profiles/76561198982710539/)）的个人游戏生涯报表，基于 Steam 公开数据生成，替代原先的 Hexo 博客首页。

- 在线访问：<https://ikun7355608.github.io/>
- 旧版 Hexo 博客备份：分支 [`backup/hexo-blog-before-rebuild`](https://github.com/ikun7355608/ikun7355608.github.io/tree/backup/hexo-blog-before-rebuild)

## 页面内容

| 板块 | 内容 |
| --- | --- |
| 生涯总览 | 累计时长、游戏库、本命占比、类型覆盖、时长构成 |
| 2026 年度回顾 | 月度时长、年度 Top 10、设备占比、玩家画像标签、全成就集合 |
| 最爱的游戏 · 八大类型 | 竞技 / 类魂动作 / 肉鸽 / 电影化叙事 / 刷宝 ARPG / 视觉小说 / 卡牌策略 / 解谜文艺 |
| 时长榜与完整游戏库 | 生涯 Top 12 + 全部 334 款游戏（搜索、筛选、排序） |
| 60 条评测 | 推荐率、精选评测、全部评测（按推荐/不推荐筛选） |
| 数据说明 | 口径、来源与隐私说明 |

## 技术说明

- 纯静态站点，无构建步骤、无外部 JS 库；样式与交互全部手写（原生 HTML / CSS / JS）。
- 图表使用 CSS / 内联数据渲染：月度柱状图、环形占比、横向条形图、时长构成堆叠条。
- 数据在 `assets/js/data.js`（挂载到 `window.REPORT_DATA`），页面逻辑在 `assets/js/app.js`。
- 图片素材（头像除外）通过 Steam 公共图片 CDN 加载；加载失败时自动显示渐变占位。
- 页面为 UTF-8 编码、响应式布局，支持 `prefers-reduced-motion`。

## 数据来源与口径

- **Steam Web API**：`IPlayerService/GetOwnedGames`（334 款，含免费游戏，累计 325,149 分钟 ≈ 5,419.2 小时）、`ISteamUser/GetPlayerSummaries`。抓取于 2026-12-31。
- **Steam 2026 年度回顾**：公开页面 `store.steampowered.com/yearinreview/76561198982710539/2026`，统计区间 2026-01-01 至 2026-12-14（GMT），不含离线时长；各游戏 2026 时长由月度明细中每个应用的 `total_playtime_seconds` 加总得到。
- **Steam 商店公开接口**：`IStoreBrowseService/GetItems` 与 `store.steampowered.com/api/appdetails`，用于中文名称、类型、发行日期、好评率、封面。
- **Steam 个人主页**：等级 35、94 位好友、5,394 项成就、25 张截图，以及「评测」页全部 60 条评测。
- 2026 年度回顾正文为 217 款游戏 + 4 款试玩版，月度明细共 221 个应用；其中《魔法使之夜》《最后生还者 第二部 重制版》不在当前游戏库，仅统计 2026 年时长。
- 本仓库不包含任何 API 密钥、Cookie 或登录凭据；数据抓取脚本与原始 JSON 仅保存在本地工作目录。

## 本地预览

直接打开 `index.html` 即可（所有数据都在 `data.js` 中）；或使用任意静态服务器：

```powershell
# 例：Node 一行静态服务器（Node 18+，无需安装依赖）
node -e "const h=require('http'),f=require('fs'),p=require('path');h.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const fp=p.join(process.cwd(),u);f.readFile(fp,(e,d)=>{if(e){s.writeHead(404);return s.end('404');}const ext=p.extname(fp);const m={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg'};s.writeHead(200,{'Content-Type':m[ext]||'application/octet-stream'});s.end(d);});}).listen(8765,()=>console.log('http://127.0.0.1:8765'));"
```

## 目录结构

```
index.html              页面结构
assets/css/style.css    主题与响应式样式
assets/js/data.js       报表数据（自动生成）
assets/js/app.js        渲染与交互逻辑
assets/img/avatar.jpg   头像（本地副本）
assets/img/favicon.svg  站点图标
.nojekyll               关闭 GitHub Pages 的 Jekyll 处理
```

## 声明

非官方个人页面，与 Valve 无关。Steam 及相关内容为 Valve Corporation 的商标或注册商标。
