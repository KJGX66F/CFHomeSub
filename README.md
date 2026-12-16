# CFHomeSub · Cloudflare 免费家宽住宅 IP 订阅

不用 VPS、不用机场前置：Cloudflare 边缘当前置，出口是 VPN Gate 志愿者家宽 IP，
订阅每 2 小时自动更新，443/8443 双端口、每节点 3 条优选线，支持按国家挑节点
（节点名形如 `日本-住宅-47-线2`）。安卓 / iOS / Windows 客户端通用
（v2rayN / sing-box / Clash / Shadowrocket）。

> 家宽 ≠ 零风控，只是注册账号更稳；志愿者节点会掉线、IP 会变，
> 不要登录银行、支付和重要账号。

## 三步部署（纯小白版）

准备：GitHub 账号、Cloudflare 账号、一个托管在 Cloudflare 的自有域名
（workers.dev 直连受限，必须绑自有域名）。

### 第 1 步：部署检测 Worker，拿到域名

点下面按钮部署检测 Worker，部署后在 Cloudflare 后台给它绑定自定义域名
（例如 `check.你的域名`），记下这个域名。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/KJGX66F/CFHomeSub/tree/main/workers/check)

### 第 2 步：Fork 本仓库，填一个 Secret，点运行

1. 点右上角 **Fork** 把本仓库复制到你自己的 GitHub 账号。
2. 打开你 Fork 的仓库 → **Settings → Secrets and variables → Actions** →
   **New repository secret**：Name 填 `DOMAIN`，值填第 1 步的检测域名
   （只填域名，不带 `https://`、不带路径）。
3. 打开 **Actions** 页，点绿色按钮启用工作流，左侧选
   **VPN Gate Node Check**，点 **Run workflow** 运行。
   跑绿后状态页在 `https://你的用户名.github.io/CFHomeSub/`，
   节点文件在同地址的 `nodes.txt`。之后每 2 小时自动更新，不用再管。

### 第 3 步：部署订阅 Worker，导入客户端

点下面按钮部署订阅 Worker，部署页把 `ADMIN` 改成你自己的后台密码
（**不要用默认值**，不改等于后台密码公开），`UUID` 留空会自动生成，
KV 会自动创建绑定。部署后同样绑定自定义域名，
打开 `https://你的订阅域名/admin` 登录，把优选列表模式改「自定义」，
在自定义列表里填第 2 步的 `nodes.txt` 地址，保存后复制订阅链接，
导入 v2rayN / Clash / sing-box 更新即可。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/KJGX66F/CFHomeSub/tree/main/workers/sub)

## 手动部署版（推荐小白走这条，不用一键按钮）

一键部署按钮要连 GitHub 授权，网络不好、账号连接老失败就卡死。
手动版全程只在 Cloudflare 控制台复制粘贴，哪步错了看得见、重来也快。

### 手动第 1 步：检测 Worker

1. 打开检测 Worker 代码链接，全选复制：
   https://raw.githubusercontent.com/KJGX66F/CFHomeSub/main/workers/check/_worker.js
2. 登录 Cloudflare 控制台 → 左侧 **Workers 和 Pages** → **创建** →
   **创建 Worker**，名字随便起（别带 proxy 等词），点部署先建好。
3. 进这个 Worker → **编辑代码**，删掉编辑器里默认的全部内容，
   粘贴刚复制的代码，点右上角 **部署**。
4. 回到 Worker 页 → **设置 → 域和路由 → 添加 → 自定义域名**，
   填 `check.你的域名` 保存，等几分钟证书生效。
5. 浏览器打开 `https://check.你的域名` 能打开页面，这步完成。

### 手动第 2 步：Fork 仓库出节点文件

同上面三步部署的第 2 步：Fork 本仓库 → Settings 里加 Secret
`DOMAIN` = `check.你的域名` → Actions 页启用工作流 →
选 **VPN Gate Node Check** 点 **Run workflow**。
跑绿后节点文件在 `https://你的用户名.github.io/CFHomeSub/nodes.txt`。

### 手动第 3 步：订阅 Worker

1. 打开订阅 Worker 代码链接（单文件复制版，含 UR 家宽线），全选复制：
   https://raw.githubusercontent.com/KJGX66F/CFHomeSub/main/workers/sub/_worker.copy.js
   文件较大，打开和复制时浏览器卡几秒是正常的，等它加载完再全选。
2. 同手动第 1 步：控制台新建一个 Worker → 编辑代码 → 删默认内容 →
   粘贴 → 部署。
3. 给它绑 KV：Worker 页 → **设置 → 绑定 → 添加 → KV 命名空间**，
   变量名填 `KV`，命名空间选新建一个，保存。
4. 加后台密码：**设置 → 变量和机密 → 添加**，名称 `ADMIN`，
   值填你自己的密码（不要用默认值），保存。`UUID` 不填会自动生成。
5. 绑自定义域名：**设置 → 域和路由 → 添加 → 自定义域名**，
   填 `sub.你的域名` 保存。
6. （可选）UR 线巡逻：**设置 → 触发器 → Cron 触发器 → 添加**，
   填 `*/30 * * * *`。不加不影响连通，只是不自动标记线路状态。
7. 打开 `https://sub.你的域名/admin` 用 ADMIN 密码登录，
   优选列表模式改「自定义」，填第 2 步的 nodes.txt 地址保存，
   复制订阅链接导入客户端（Clash Verge / FlClash / v2rayN）更新即可。

手动版卡住对照：粘贴后部署报错 = 代码没复制全，重新全选复制；
后台打不开或 noADMIN = ADMIN 变量没加或名字写错；
订阅没节点 = KV 没绑好，或 nodes.txt 地址填错；
域名打不开 = 证书还没生效，等几分钟再试。

## 可选增强：URnetwork 家宽线

默认出口是 VPN Gate 家宽（免注册、自动更新）。想要更干净的出口，可以再挂
URnetwork 的真家宽线：一账号一条出口，需要你自己注册 URnetwork 账号。

1. 在 URnetwork 拿到你的上游代理主机名（含令牌，视同密码，不要外发、不要截图）。
2. 打开 `https://你的订阅域名/admin/ur` 登录后台，一行一条填
   `名称|UR上游主机名|端口`（如 `US-住宅-01|你的UR上游主机名|443`），保存。
3. 刷新订阅，UR 节点会和 VPN Gate 节点一起出现。线路状态每 30 分钟自动
   探测一次，在 `/admin/ur` 页面看通不通。

Clash / FlClash 用户想要「账号域名自动走家宽、日常走最快」：后台
「订阅转换配置」的 SUBCONFIG 改成仓库 `config/clash-home.ini` 的 raw 地址，
订阅会带 🚀速度优先 / 🔐账号优选 / 🏠全部家宽 三组，Claude、Google、X、
支付等账号域名自动钉家宽组。UR 线命名请带「住宅」二字才会进家宽组。

家宽 ≠ 零风控，只是注册账号更稳；志愿者出口会掉线，不要登录银行和重要账号。

## 注意事项

- 新注册的 Cloudflare 账号别刚注册就部署，有暂停风险；Worker 名称避开代理相关词。
- GitHub 公共仓库连续 60 天无提交会自动暂停定时，去 Actions 页点一下启用恢复。
- 可用国家取决于当时 VPN Gate 节源，不保证某国一定有节点。

## 来源与许可证

本项目整合三个开源项目，整体按 GPL 分发，保留原作者署名：

- 节点流水线：[hezhanleiok/gate](https://github.com/hezhanleiok/gate)（MIT）
- 检测 Worker：[lsh8848/cm-Workers-CheckSocks5](https://github.com/lsh8848/cm-Workers-CheckSocks5)（GPL-3.0，见 `workers/check/LICENSE`）
- 订阅 Worker：[cmliu/edgetunnel](https://github.com/cmliu/edgetunnel)（GPL-2.0，见 `workers/sub/LICENSE`）
- UR 家宽线思路：[Jonnyhlkw/free-home-line](https://github.com/Jonnyhlkw/free-home-line)（MIT，账号域名钉家宽与巡逻探活）
