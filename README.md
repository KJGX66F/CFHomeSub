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

点下面按钮部署订阅 Worker，部署页填 `ADMIN`（后台密码，自己设）和
`UUID`（可选），KV 会自动创建绑定。部署后同样绑定自定义域名，
打开 `https://你的订阅域名/admin` 登录，把优选列表模式改「自定义」，
在自定义列表里填第 2 步的 `nodes.txt` 地址，保存后复制订阅链接，
导入 v2rayN / Clash / sing-box 更新即可。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/KJGX66F/CFHomeSub/tree/main/workers/sub)

## 注意事项

- 新注册的 Cloudflare 账号别刚注册就部署，有暂停风险；Worker 名称避开代理相关词。
- GitHub 公共仓库连续 60 天无提交会自动暂停定时，去 Actions 页点一下启用恢复。
- 可用国家取决于当时 VPN Gate 节源，不保证某国一定有节点。

## 来源与许可证

本项目整合三个开源项目，整体按 GPL 分发，保留原作者署名：

- 节点流水线：[hezhanleiok/gate](https://github.com/hezhanleiok/gate)（MIT）
- 检测 Worker：[lsh8848/cm-Workers-CheckSocks5](https://github.com/lsh8848/cm-Workers-CheckSocks5)（GPL-3.0，见 `workers/check/LICENSE`）
- 订阅 Worker：[cmliu/edgetunnel](https://github.com/cmliu/edgetunnel)（GPL-2.0，见 `workers/sub/LICENSE`）
