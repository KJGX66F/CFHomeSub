# URnetwork 家宽线补丁说明（给以后同步 edgetunnel 上游的人）

`_worker.js` 是 cmliu/edgetunnel 的单文件，本项目在它上面打了 4 处小补丁，
其余 UR 逻辑都在独立模块 `ur-home.js`。上游更新时按下面 4 处重新打即可：

1. **文件头 import**（第 1–2 行）：`cloudflare:sockets` 的 connect +
   `./ur-home.js` 的 parseUrLines / urChainListLines / loadUrLines /
   urAdminHtml / UR_KV_LINES / UR_KV_STATUS。
   注意：因此订阅 Worker 不能再单文件粘贴部署，必须走部署按钮/wrangler 打包。
2. **`/admin/ur` 路由**：插在 `admin/log.json` 分支之前（已在后台登录校验内）。
   GET 出填写页，POST `/admin/ur/save` 把线路存 KV `ur-lines.json`。
3. **订阅注入**：`完整优选IP = [...new Set(优选IP.concat(优选API的IP))];`
   之后把 UR 链式节点行并入列表。数据面零新增：UR 上游是 HTTPS 代理，
   走 edgetunnel 已有的 https 链式代理（TLS+CONNECT）。
4. **`scheduled` 巡逻**：export default 里 fetch 之后加 Cron 处理器，
   每 30 分钟逐条经上游 CONNECT 探活（拨号与数据面同一条 httpConnect 路径），
   状态写 KV `ur-status.json`。wrangler.toml 里有对应 `[triggers]`。

借鉴来源：Jonnyhlkw/free-home-line（MIT）的账号域名钉家宽与巡逻思路；
四档门筛选搬不进 Worker，未实现，线死了靠客户端分组 fallback + 面板标红。

## 单文件复制版同步

`workers/sub/_worker.copy.js` 是 `_worker.js` + `ur-home.js` 的打包快照，手动部署版用。改了源码必须重新打包覆盖它：`npx wrangler deploy --dry-run --outdir /tmp/bundle` 后把产物 `_worker.js` 复制为 `_worker.copy.js`，否则手动版和一键版功能不一致。
