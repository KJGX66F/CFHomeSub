"""观众部署路径回归测试：部署按钮、运行按钮、没填 DOMAIN 不报红。"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def test_sub_worker_declares_secrets_for_deploy_button():
    # Cloudflare 部署按钮只会询问 .dev.vars.example 里声明的密钥；
    # 没有这个文件，观众部署页填不了 ADMIN，打开 /admin 只会看到 noADMIN。
    example = read("workers/sub/.dev.vars.example")
    assert "ADMIN=" in example
    assert "UUID=" in example


def test_check_workflow_has_run_button_and_schedule():
    workflow = read(".github/workflows/check.yml")
    assert "workflow_dispatch:" in workflow
    assert "schedule:" in workflow


def test_deploy_job_skips_when_domain_missing():
    # 没填 DOMAIN 时 check 友好跳过，deploy 必须跟着跳过，
    # 否则没有 artifact 还去 deploy-pages，Actions 一片红叉。
    workflow = read(".github/workflows/check.yml")
    assert "skip: ${{ steps.validate.outputs.skip }}" in workflow
    assert "if: needs.check.outputs.skip != 'true'" in workflow


def test_readme_has_both_deploy_buttons():
    readme = read("README.md")
    assert "tree/main/workers/check" in readme
    assert "tree/main/workers/sub" in readme
