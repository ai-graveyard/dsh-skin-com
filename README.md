# 皮肤大全 · Skin Collection

[English](./README.en.md) | 简体中文

DeepSeek Harness Desktop 的主题插件。内置 10 套经典风格和 10 套特色形象，均随 Harness 外观自动切换明暗。[dshskin.com](https://dshskin.com) 展示皮肤预览，另有独立的[安装指南](https://dshskin.com/install)。

> 这是非官方社区项目，与 DeepSeek、Braun 或 Dieter Rams 没有隶属或授权关系。项目只借鉴工业设计语言，不包含 Braun 的商标、产品图或专有素材。

## 内置主题

### 经典风格

| 皮肤 | 中文名 | 设计模式 |
| --- | --- | --- |
| [Braun Control](./plugin/skins/braun-control) | 工业控制 | braun |
| [Night Signal](./plugin/skins/night-signal) | 夜航信号 | terminal |
| [Alpine Light](./plugin/skins/alpine-light) | 雪岭 | apple |
| [Material Orchid](./plugin/skins/material-orchid) | 兰序 | material |
| [Swiss Grid](./plugin/skins/swiss-grid) | 瑞士网格 | swiss |
| [Nordic Linen](./plugin/skins/nordic-linen) | 北欧亚麻 | scandinavian |
| [Washi Ink](./plugin/skins/washi-ink) | 和纸墨 | japanese |
| [Editorial Paper](./plugin/skins/editorial-paper) | 纸上编辑 | editorial |
| [Frosted Tide](./plugin/skins/frosted-tide) | 雾潮 | glassmorphism |
| [Liquid Glass](./plugin/skins/liquid-glass) | 液态玻璃 | liquid glass |

### 特色形象

| 皮肤 | 中文名 |
| --- | --- |
| [Whale Courier](./plugin/skins/whale-courier) | 鲸鱼娘 |
| [Sunset Boulevard](./plugin/skins/sunset-boulevard) | 落日大道 |
| [Night Circuit](./plugin/skins/night-circuit) | 夜城骇客 |
| [Taiji Ink](./plugin/skins/taiji-ink) | 太极水墨 |
| [Starlight Conductor](./plugin/skins/starlight-conductor) | 星穹列车长 |
| [Midnight Roaster](./plugin/skins/midnight-roaster) | 深夜烘焙师 |
| [Tabby Desk](./plugin/skins/tabby-desk) | 橘猫桌伴 |
| [Capy Onsen](./plugin/skins/capy-onsen) | 卡皮巴拉温泉 |
| [Dunhuang Melody](./plugin/skins/dunhuang-melody) | 敦煌飞天 |
| [Jiangnan Rain](./plugin/skins/jiangnan-rain) | 江南烟雨 |

在「设置 → 通用设置 → 外观」可选择浅色、深色或跟随系统。各版本的桌面验收记录见 [DESKTOP-QA.md](./DESKTOP-QA.md)。

## 安装

首次启动 DeepSeek Harness 桌面端后，在客户端菜单「管理 dsh 命令…」中配置 `dsh` 命令，然后完全退出客户端。运行以下命令从 GitHub 安装 v0.2.0。Linux Web 用户请先停止服务，把命令中的 `--profile desktop` 换成 `--profile web`。

```sh
dsh plugin --profile desktop add https://github.com/ai-graveyard/dsh-skin-com/releases/download/v0.2.0/dsh-skin-com-0.2.0.tgz
```

离线安装可从 [GitHub Releases](https://github.com/ai-graveyard/dsh-skin-com/releases) 下载已发布的安装包，也可按[发布指南](./RELEASING.md)在本地打包。以下以 0.2.0 为例，请在安装包所在目录使用实际文件名运行命令。

```sh
dsh plugin --profile desktop add ./dsh-skin-com-0.2.0.tgz
```

macOS 也可直接使用 `"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"` 替换 `dsh`。重新打开客户端，在「插件」中启用并打开 **皮肤大全**。点击主题预览卡片即可切换外观，当前主题带有勾选标记。客户端重启后会读取这台设备上的上次选择。

如果已经安装旧包 `dsh-skin`，请先在「插件」中停用旧包，再启用 `dsh-skin-com`。选择「原生外观」即可恢复默认样式。

## 卸载

```sh
dsh plugin --profile desktop remove dsh-skin-com
```

## 开发与检查

使用 Node.js `^22.19.0 || >=24.0.0` 和 pnpm。在仓库根目录运行：

```sh
pnpm install
pnpm dev
```

修改主题或插件后，重新生成客户端代码，并检查网站和安装包。

```sh
pnpm run build
pnpm run check
pnpm run pack:plugin
pnpm run release:assets
```

`check` 覆盖生成文件一致性、元数据、作用域 CSS、主题切换和清理、配色对比度与 TypeScript。安装后可运行 `node scripts/check-installed.mjs <桌面-profile-目录>` 比对实际安装的运行代码。

`release:assets` 在 `dist/releases/` 生成一个 `dsh-skin-com-<version>.tgz`，附校验和和发布清单。清单只包含本次生成的安装包，目录中的历史 tarball 可供旧版安装继续使用。发布步骤见 [RELEASING.md](./RELEASING.md)。

静态文件输出到 `out/`，可直接部署到任意静态托管平台。`plugin/client.js` 是提交到仓库的生成文件。CI 会在 Node.js 22.19 与 24 上检查站点构建、生成结果、插件生命周期和发布包清单。

插件和网站构建时会扫描 `plugin/skins/*/skin.json`。CI 保存安装包和校验文件，并预检 Cloudflare 配置。每小时检查正式站的中英文首页、安装页、详情页、`robots.txt` 和 sitemap。

## 网站发布

Cloudflare Workers 从 `out/` 提供正式站。推送到 `main` 后，GitHub Actions 等两个 Node.js 校验任务通过，再发布本次构建并检查正式域名。发布任务使用仓库变量 `CLOUDFLARE_ACCOUNT_ID` 和仓库 Secret `CLOUDFLARE_API_TOKEN`。Token 只需要两个 DSH Skin Worker 的编辑权限。域名配置在 Cloudflare 侧单独管理。

需要手动发布时，使用已授权的 Wrangler 会话：

```sh
pnpm run build
pnpm dlx wrangler@4.156.0 deploy --autoconfig=false
```

HTTP 和 `www` 的跳转由 [独立 Worker](./deploy/cloudflare/redirect.wrangler.jsonc) 提供。手动发布跳转 Worker 时，用 Wrangler 的 `--config` 指定该配置文件。Cloudflare 路由使用代理 DNS 记录。

站点通过 `robots.txt` 公布 `/sitemap.xml`。IndexNow 验证值保存在主 Worker 的 `INDEXNOW_KEY` Secret 中，验证文件从根路径提供。

## 仓库结构

```text
app/                    Next.js 页面和全局样式
components/             站点 UI 组件与皮肤预览
lib/skins.ts            构建时读取皮肤元数据
plugin/
  package.json          dsh-skin-com 插件和版本
  client-source.js      主题选择与应用
  client.js             生成的客户端 bundle
  skins/                主题及预览
scripts/                元数据、配色、安装和打包校验
deploy/
  cloudflare/      正式网站的 IndexNow 与域名跳转
  nginx.conf       容器内静态路由、缓存与 404 配置
wrangler.jsonc     Cloudflare 静态托管与正式路由
Dockerfile         Node 构建 + Nginx 运行的两阶段镜像
docker-compose.yml 容器与默认 8092 端口映射
Makefile           本地容器操作与服务器部署入口
.github/           CI、Issue 与 Pull Request 模板
```

## 参与项目

提交修改前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。安全问题请按 [SECURITY.md](./SECURITY.md) 私下报告。版本变化记录在 [CHANGELOG.md](./CHANGELOG.md)。

## 许可证

代码采用 [MIT License](./LICENSE)。DeepSeek、Harness、Braun 与 Dieter Rams 等名称和标识的权利归各自权利人所有。
