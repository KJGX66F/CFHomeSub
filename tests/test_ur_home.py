"""URnetwork 家宽线并入的回归测试：补丁点、巡逻、分组配置、部署声明。"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def test_worker_imports_ur_module_and_routes_admin_page():
    worker = read("workers/sub/_worker.js")
    assert "from './ur-home.js'" in worker
    assert "admin/ur" in worker
    # 填写页必须在后台登录校验之后（admin/log.json 同一区块）
    assert worker.index("admin/ur") < worker.index("admin/log.json")


def test_subscription_injects_ur_chain_lines():
    worker = read("workers/sub/_worker.js")
    assert "urChainListLines(urLines, host)" in worker


def test_patrol_scheduled_and_cron():
    worker = read("workers/sub/_worker.js")
    assert "async scheduled(event, env, ctx)" in worker
    assert "UR_KV_STATUS" in worker
    # 巡逻拨号与数据面 https 链式（主机名上游）同一条路径
    assert "httpConnect('www.gstatic.com', 443, new Uint8Array(0), true" in worker
    assert 'crons = ["*/30 * * * *"]' in read("workers/sub/wrangler.toml")


def test_deploy_button_declares_ur_lines_optional():
    assert "UR_LINES=" in read("workers/sub/.dev.vars.example")
    assert "UR_LINES" in read("workers/sub/package.json")


def test_clash_grouping_config_pins_account_domains():
    ini = read("config/clash-home.ini")
    assert "🔐账号优选" in ini and "🚀速度优先" in ini and "🏠全部家宽" in ini
    assert "DOMAIN-SUFFIX,claude.ai" in ini
    # 家宽组只收住宅/UR 节点，机房节点不进账号组
    assert "fallback`(住宅|UR-)" in ini
