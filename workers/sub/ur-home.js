// URnetwork 家宽线（可选增强）— CFHomeSub 本地改造，借鉴 Jonnyhlkw/free-home-line（MIT）的
// 「账号域名钉家宽 + 巡逻探活」思路。数据面不新增代码：UR 上游是 HTTPS 代理，
// edgetunnel 已有 https 链式代理（TLS+CONNECT），UR 线就是一条链式节点：
//   <前置地址>:443#<节点名>$https://<ur_host>:443
// 本模块只负责：解析配置、生成链式节点行、后台填写页、巡逻状态读写。
// 上游令牌主机名 ur_host 只存在部署者自己的 KV/变量里；生成订阅时 edgetunnel
// 会把链式参数编码进 WS 路径并去掉备注里的 $https:// 部分，不明文出现在节点名里。

export const UR_KV_LINES = 'ur-lines.json';
export const UR_KV_STATUS = 'ur-status.json';

// 账号/风控敏感域名：Clash 分组配置（config/clash-home.ini）里钉到 🔐账号优选 组。
export const ACCOUNT_DOMAINS = [
  'claude.ai', 'anthropic.com', 'openai.com', 'chatgpt.com',
  'google.com', 'googleapis.com', 'gstatic.com', 'youtube.com',
  'github.com', 'githubusercontent.com',
  'x.com', 'twitter.com',
  'paypal.com', 'stripe.com',
  'microsoftonline.com', 'live.com', 'apple.com', 'icloud.com',
];

const HOST_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;

function cleanLine(raw, fallbackName) {
  if (!raw || typeof raw !== 'object') return null;
  const ur_host = String(raw.ur_host || raw.host || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').split('/')[0].split(':')[0];
  if (!HOST_RE.test(ur_host)) return null;
  const ur_port = Number(raw.ur_port || raw.port) || 443;
  if (ur_port < 1 || ur_port > 65535) return null;
  // 节点名不能带 # $ 空白，否则会破坏链式备注解析
  const name = String(raw.name || fallbackName || 'UR-住宅').replace(/[#$\s]/g, '').slice(0, 40) || 'UR-住宅';
  return { name, ur_host, ur_port };
}

// 接受三种写法，坏条目丢弃、永不抛错：
// 1) JSON: {"lines":{"us":{"name":"US-住宅-01","ur_host":"...","ur_port":443}}}
// 2) JSON 数组: [{"name":"...","ur_host":"..."}]
// 3) 纯文本每行一条: 名称|ur_host|端口   （名称和端口可省略，只写 ur_host 也行）
export function parseUrLines(raw) {
  if (!raw) return [];
  if (typeof raw === 'object') {
    const list = Array.isArray(raw) ? raw : Object.entries(raw.lines || {}).map(([id, l]) => ({ name: l?.name || `${id.toUpperCase()}-住宅`, ...l }));
    return list.map((l, i) => cleanLine(l, `UR-住宅-${i + 1}`)).filter(Boolean);
  }
  const text = String(raw).trim();
  if (!text) return [];
  if (text.startsWith('{') || text.startsWith('[')) {
    try { return parseUrLines(JSON.parse(text)); } catch { return []; }
  }
  return text.split(/[\r\n]+/).map((row, i) => {
    const parts = row.split('|').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return null;
    if (parts.length === 1) return cleanLine({ ur_host: parts[0] }, `UR-住宅-${i + 1}`);
    return cleanLine({ name: parts[0], ur_host: parts[1], ur_port: parts[2] }, `UR-住宅-${i + 1}`);
  }).filter(Boolean);
}

// 生成 edgetunnel 自定义列表格式的链式节点行，前置地址用部署者自己的订阅域名。
export function urChainListLines(lines, frontHost) {
  if (!frontHost) return [];
  return lines.map((l) => `${frontHost}:443#${l.name}$https://${l.ur_host}:${l.ur_port}`);
}

export async function loadUrLines(env) {
  if (env.KV && typeof env.KV.get === 'function') {
    try {
      const fromKv = await env.KV.get(UR_KV_LINES);
      if (fromKv) {
        const lines = parseUrLines(fromKv);
        if (lines.length) return lines;
      }
    } catch { /* 落到变量 */ }
  }
  return parseUrLines(env.UR_LINES || '');
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// /admin/ur 填写页（已在 _worker.js 里过后台登录校验才进得来）
export function urAdminHtml(lines, status) {
  const rows = lines.map((l) => {
    const s = status && status[l.name];
    const state = !s ? '未探测（等下一次巡逻）' : s.ok ? `✅ 通 ${s.ms}ms` : `❌ 不通：${esc(s.error || '未知')}`;
    return `<tr><td>${esc(l.name)}</td><td>${esc(l.ur_host)}:${l.ur_port}</td><td>${state}</td></tr>`;
  }).join('') || '<tr><td colspan="3">还没填 UR 线。填了保存后，订阅里会自动多出 UR 家宽节点。</td></tr>';
  const text = lines.map((l) => `${l.name}|${l.ur_host}|${l.ur_port}`).join('\n');
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>URnetwork 家宽线</title>
<style>body{font-family:system-ui,sans-serif;max-width:680px;margin:2rem auto;padding:0 1rem;line-height:1.6}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:.5rem;text-align:left}
textarea{width:100%;height:7rem;box-sizing:border-box;padding:.6rem}button{padding:.6rem 1rem;margin-top:.5rem}
code{background:#f2f2f2;padding:.1rem .3rem;border-radius:4px}</style></head>
<body><h2>🏠 URnetwork 家宽线（可选）</h2>
<p>一行一条，格式 <code>名称|UR上游主机名|端口</code>，例如 <code>US-住宅-01|你的UR上游主机名|443</code>。
上游主机名在你自己的 URnetwork 账号里拿（含令牌，视同密码，不要外发、不要截图）。
保存后刷新订阅即可，账号域名走家宽组需要在 Clash 订阅转换配置里启用
<code>config/clash-home.ini</code>（见仓库 README）。</p>
<textarea id="lines" placeholder="US-住宅-01|你的UR上游主机名|443">${esc(text)}</textarea>
<button onclick="save()">保存</button> <span id="msg"></span>
<h3>线路状态（每 30 分钟巡逻探测）</h3>
<table><tr><th>名称</th><th>上游</th><th>状态</th></tr>${rows}</table>
<p style="color:#888">家宽 ≠ 零风控，只是注册账号更稳。志愿者出口会掉线，承诺是快速发现，不是永不断线。</p>
<script>
async function save(){
  const r = await fetch('/admin/ur/save',{method:'POST',body:document.getElementById('lines').value});
  const j = await r.json().catch(()=>({}));
  document.getElementById('msg').textContent = j.success ? ('已保存 '+j.count+' 条，刷新订阅生效') : ('保存失败：'+(j.error||r.status));
}
</script></body></html>`;
}
