# Petal Bloom

机械对齐 florr.io 的完整可玩网页游戏（**原创名称与美术**，不使用官方资产）。

## 在线试玩

部署完成后访问（GitHub Pages）：

**https://jiangzimi.github.io/petal-bloom/**

> 若 404：到仓库 **Settings → Pages**，Source 选 **GitHub Actions**，等 `Deploy GitHub Pages` 工作流跑绿。

## 本地运行

```bash
cd client
npm install
npm run dev
```

打开 http://127.0.0.1:5173/

```bash
npm test
npm run build
```

## 分享离线包

仓库根目录可打包 `client/dist`（或使用 Actions 产物）。解压后：

```bash
npx --yes serve -p 3000
```

## 已实现系统

| 系统 | 内容 |
|------|------|
| 核心战斗 | 花 + 绕转花瓣、左扩/右收、碰撞破碎重生 |
| 新手引导 | 5 步：移动 → 进攻 → 击杀 3 → 背包 → 传送门 |
| 控制 | 鼠标 / WASD、空格/Shift、触控摇杆 |
| 花瓣 / 怪物 | 25 瓣 + 16 怪（含蚁穴、精英） |
| 成长 | 稀有度、5 合 1、背包、升级、天赋 |
| 世界 | 训练场 / 花园 / 沙漠 / 海洋 + 地图传送 |
| 商店 / 挑战 / 成就 | 星星、每日任务、12 成就 |
| 存档 | localStorage（`petal-bloom-save-v3`） |

## 操作

| 键 | 功能 |
|----|------|
| 鼠标 / WASD | 移动 |
| 左键 / 空格 | 进攻（花瓣外扩） |
| 右键 / Shift | 防守（花瓣内收） |
| Q / E | 转速 |
| R | 主副栏切换 |
| 1–9 | 主副同槽互换 |
| F | 泡泡冲刺 |
| Z / C / X / B / H / M | 背包 / 合成 / 天赋 / 商店 / 成就 / 地图 |
| P / Esc | 暂停 / 关面板 |
| 传送门 | 站立约 1 秒 |

## 清档

浏览器控制台：

```js
localStorage.removeItem('petal-bloom-save-v3')
```

## 进度与平衡

见 [docs/PROGRESSION.md](./docs/PROGRESSION.md)  
完整规则见 [docs/GAME_RULES.md](./docs/GAME_RULES.md)

## 未做

- 真·跨玩家实时联机（需独立服务器）
