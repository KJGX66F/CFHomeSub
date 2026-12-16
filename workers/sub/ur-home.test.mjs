// node --test workers/sub/ur-home.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUrLines, urChainListLines } from './ur-home.js';

test('parseUrLines: 纯文本三段式', () => {
  const lines = parseUrLines('US-住宅-01|token-host.example.com|443\nJP-住宅-01|jp.example.net');
  assert.equal(lines.length, 2);
  assert.deepEqual(lines[0], { name: 'US-住宅-01', ur_host: 'token-host.example.com', ur_port: 443 });
  assert.equal(lines[1].ur_port, 443);
});

test('parseUrLines: JSON 与坏条目清洗', () => {
  const lines = parseUrLines(JSON.stringify({
    lines: {
      us: { name: 'US-住宅-01', ur_host: 'https://Token-Host.Example.com/path' },
      bad: { name: 'x', ur_host: 'not a host!' },
      empty: {},
    },
  }));
  assert.equal(lines.length, 1);
  assert.equal(lines[0].ur_host, 'token-host.example.com');
  assert.deepEqual(parseUrLines(''), []);
  assert.deepEqual(parseUrLines('not json {'), []);
  assert.deepEqual(parseUrLines(null), []);
});

test('parseUrLines: 节点名去掉会破坏链式解析的字符', () => {
  const [l] = parseUrLines('US 住宅#1$x|a.example.com|443');
  assert.ok(!/[#$\s]/.test(l.name));
});

test('urChainListLines: edgetunnel 链式节点格式', () => {
  const out = urChainListLines(
    [{ name: 'US-住宅-01', ur_host: 'token-host.example.com', ur_port: 443 }],
    'sub.example.com',
  );
  assert.deepEqual(out, ['sub.example.com:443#US-住宅-01$https://token-host.example.com:443']);
  // 与 _worker.js 里的链式代理正则对得上
  const m = out[0].split('#')[1].match(/\$(socks5|http|https|turn|sstp):\/\/([^#\s]+)/i);
  assert.equal(m[1], 'https');
  assert.equal(m[2], 'token-host.example.com:443');
  assert.deepEqual(urChainListLines([{ name: 'x', ur_host: 'a.example.com', ur_port: 443 }], ''), []);
});
