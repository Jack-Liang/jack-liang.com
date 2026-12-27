#!/usr/bin/env python3
"""把本仓库 src/content/blog 下的 Markdown 文章发布到博客园（MetaWeblog API）。

依赖：Python 3 标准库（无需额外安装）

凭据：在仓库根目录的 .env 文件中配置（.env 已在 .gitignore 中，不会入库）：
  CNBLOGS_ENDPOINT=https://rpc.cnblogs.com/metaweblog/JackDev
  CNBLOGS_USER=_Jack_Liang
  CNBLOGS_TOKEN=你的MetaWeblog访问令牌
也可直接用环境变量，优先级高于 .env。

用法（在仓库任意目录执行均可）：
  python3 scripts/cnblogs_publish.py check                    # 验证认证 + 列分类
  python3 scripts/cnblogs_publish.py dry-run --limit 10       # 只解析，不发布
  python3 scripts/cnblogs_publish.py publish --file the-power-of-now  # 发 1 篇草稿
  python3 scripts/cnblogs_publish.py publish --all --draft    # 批量发草稿
  python3 scripts/cnblogs_publish.py publish --all --public   # 批量公开发布
  python3 scripts/cnblogs_publish.py update --file the-power-of-now   # 原地更新已发文章
  python3 scripts/cnblogs_publish.py update --all             # 批量更新全部已发文章

发布记录存于仓库根目录 .cnblogs_state.json（已 gitignore），用于增量跳过已发文章。
publish 只新建文章；已发文章要改内容请用 update（走 editPost，保留原 URL、阅读量、评论）。

注意：博客园靠分类里的 [Markdown] 标记决定解析器，正文必须传 Markdown 原文，
不能转 HTML——否则排版会乱。
"""
import argparse
import json
import os
import re
import sys
import xmlrpc.client
from datetime import datetime
from pathlib import Path


# 自动定位仓库根目录（脚本位于 <repo>/scripts/）
REPO_ROOT = Path(__file__).resolve().parent.parent
BLOG_DIR = REPO_ROOT / "src" / "content" / "blog"
STATE_FILE = REPO_ROOT / ".cnblogs_state.json"
ENV_FILE = REPO_ROOT / ".env"
BLOG_ID = "blog"  # 博客园此值不参与鉴权


def load_env():
    """读取 .env 到 os.environ，已存在的环境变量优先。"""
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip("'\""))


load_env()
ENDPOINT = os.environ.get("CNBLOGS_ENDPOINT", "")
USER = os.environ.get("CNBLOGS_USER", "")
TOKEN = os.environ.get("CNBLOGS_TOKEN", "")


def require_creds():
    missing = [k for k, v in {
        "CNBLOGS_ENDPOINT": ENDPOINT, "CNBLOGS_USER": USER, "CNBLOGS_TOKEN": TOKEN
    }.items() if not v]
    if missing:
        sys.exit("缺少凭据 " + ", ".join(missing) + "（在仓库根目录 .env 中配置）")


def server():
    require_creds()
    return xmlrpc.client.ServerProxy(ENDPOINT, allow_none=True)


def parse_scalar(value):
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        return value[1:-1]
    return value


def parse_frontmatter(raw):
    """解析本仓库 frontmatter 常用子集（标量、行内/块状列表），无需 PyYAML。"""
    meta = {}
    list_key = None
    for line in raw.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        indent = len(line) - len(line.lstrip(" "))
        s = line.strip()
        if indent == 0 and ":" in s:
            key, _, value = s.partition(":")
            key = key.strip()
            value = value.strip()
            if value.startswith("[") and value.endswith("]"):
                meta[key] = [parse_scalar(v) for v in value[1:-1].split(",") if v.strip()]
                list_key = None
            elif value:
                meta[key] = parse_scalar(value)
                list_key = None
            else:
                meta[key] = []
                list_key = key
        elif indent > 0 and list_key and s.startswith("- "):
            meta[list_key].append(parse_scalar(s[2:]))
        else:
            # 嵌套映射（featureImage / seo 等）本脚本不使用，忽略其子行
            list_key = None
    return meta


def parse_post(path: Path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    if not m:
        return None
    meta = parse_frontmatter(m.group(1))
    body = text[m.end():].strip()
    # MDX 专用：去掉组件导入与手绘标注标签，只保留正文文字（博客园不解析 JSX）
    body = re.sub(r"^import\s+Notation\s+from\s+.*;\s*$", "", body, flags=re.M)
    body = re.sub(r"</?Notation\b[^>]*>", "", body)
    body = re.sub(r"\n{3,}", "\n\n", body).strip()
    return {
        "file": str(path),
        "slug": path.stem,
        "title": str(meta.get("title", path.stem)).strip(),
        "excerpt": str(meta.get("excerpt", "")).strip(),
        "tags": [str(t) for t in (meta.get("tags") or [])],
        "categories_override": [str(t) for t in (meta.get("cnblogs_categories") or [])],
        "date": parse_date(meta.get("publishDate")),
        "source_url": str(meta.get("source_url", "")).strip(),
        "body": body,
        "images": len(re.findall(r"!\[[^\]]*\]\([^)]*\)", body)),
    }


def parse_date(value):
    if not value:
        return None
    s = str(value).strip().strip("'\"")
    for fmt in ("%Y-%m-%d", "%b %d %Y", "%B %d %Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(s, fmt)
        except ValueError:
            continue
    return None


def load_state():
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    return {}


def save_state(state):
    STATE_FILE.write_text(
        json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def build_post_obj(post):
    categories = post.get("categories_override") or list(post["tags"]) or ["技术"]
    if "[Markdown]" not in categories:
        categories.insert(0, "[Markdown]")
    body = post["body"]
    if post["source_url"]:
        body += f"\n\n---\n\n原文链接：{post['source_url']}"
    obj = {
        "title": post["title"],
        "description": body,
        "categories": categories,
        "mt_keywords": ",".join(post["tags"]),
    }
    if post["date"]:
        obj["dateCreated"] = xmlrpc.client.DateTime(post["date"].strftime("%Y%m%dT%H:%M:%S"))
    return obj


def all_posts():
    files = sorted(list(BLOG_DIR.glob("*.md")) + list(BLOG_DIR.glob("*.mdx")))
    return [p for f in files if (p := parse_post(f))]


def cmd_check(args):
    s = server()
    try:
        cats = s.metaWeblog.getCategories(BLOG_ID, USER, TOKEN)
        names = [c.get("title") for c in cats if c.get("title")]
        print(f"认证成功。现有分类 {len(names)} 个：")
        for name in names:
            print("  -", name)
    except xmlrpc.client.Fault as e:
        sys.exit(f"认证失败 [{e.faultCode}]: {e.faultString}")


def cmd_dry_run(args):
    posts = all_posts()
    state = load_state()
    print(f"共 {len(posts)} 篇，图片引用合计 "
          f"{sum(p['images'] for p in posts)} 处，已发布 {len(state)} 篇\n")
    print(f"{'标题':<44} {'日期':<12} {'图':>3}  标签")
    for p in posts[:args.limit]:
        d = p["date"].strftime("%Y-%m-%d") if p["date"] else "无"
        mark = "*" if p["slug"] in state else " "
        print(f"{mark}{p['title'][:42]:<43} {d:<12} {p['images']:>3}  {','.join(p['tags'][:3])}")


def cmd_status(args):
    state = load_state()
    print(f"已发布 {len(state)} 篇：")
    for slug, info in state.items():
        print(f"  [{info.get('post_id')}] {info.get('title', slug)}")


def cmd_update(args):
    s = server()
    state = load_state()
    posts = all_posts()
    if args.file:
        posts = [p for p in posts if args.file in p["file"]]
    elif not args.all:
        posts = posts[:args.limit]

    try:
        s.metaWeblog.getCategories(BLOG_ID, USER, TOKEN)  # 先验证认证
    except xmlrpc.client.Fault as e:
        sys.exit(f"认证失败 [{e.faultCode}]: {e.faultString}")

    ok = fail = skip = 0
    for p in posts:
        if p["slug"] not in state:
            print(f"跳过(未发): {p['title']}")
            skip += 1
            continue
        post_id = state[p["slug"]]["post_id"]
        obj = build_post_obj(p)
        obj.pop("dateCreated", None)  # 保留线上发布日期，不改发行时间
        try:
            s.metaWeblog.editPost(
                str(post_id), USER, TOKEN, obj, not args.draft
            )
            print(f"{'转草稿' if args.draft else '更新'} OK [{post_id}] {p['title']}")
            ok += 1
        except xmlrpc.client.Fault as e:
            print(f"失败 {p['title']} -> [{e.faultCode}] {e.faultString[:120]}")
            fail += 1
    print(f"\n完成: 成功 {ok}, 跳过 {skip}, 失败 {fail}")


def cmd_publish(args):
    s = server()
    state = load_state()
    posts = all_posts()
    if args.file:
        posts = [p for p in posts if args.file in p["file"]]
    elif not args.all:
        posts = posts[:args.limit]

    try:
        s.metaWeblog.getCategories(BLOG_ID, USER, TOKEN)  # 先验证认证
    except xmlrpc.client.Fault as e:
        sys.exit(f"认证失败 [{e.faultCode}]: {e.faultString}")

    ok = fail = skip = 0
    for p in posts:
        if p["slug"] in state and not args.force:
            print(f"跳过(已发): {p['title']}")
            skip += 1
            continue
        obj = build_post_obj(p)
        try:
            post_id = s.metaWeblog.newPost(
                BLOG_ID, USER, TOKEN, obj, not args.draft
            )
            state[p["slug"]] = {"post_id": post_id, "title": p["title"]}
            save_state(state)
            print(f"{'草稿' if args.draft else '发布'} OK [{post_id}] {p['title']}")
            ok += 1
        except xmlrpc.client.Fault as e:
            print(f"失败 {p['title']} -> [{e.faultCode}] {e.faultString[:120]}")
            fail += 1
    print(f"\n完成: 成功 {ok}, 跳过 {skip}, 失败 {fail}")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("check", help="验证认证并列分类").set_defaults(func=cmd_check)

    dr = sub.add_parser("dry-run", help="只解析不发布")
    dr.add_argument("--limit", type=int, default=10)
    dr.set_defaults(func=cmd_dry_run)

    sub.add_parser("status", help="查看已发布记录").set_defaults(func=cmd_status)

    pb = sub.add_parser("publish", help="发布文章")
    pb.add_argument("--all", action="store_true", help="发布全部")
    pb.add_argument("--limit", type=int, default=1)
    pb.add_argument("--file", help="只发文件名含此字符串的文章")
    pb.add_argument("--draft", action="store_true", help="发为草稿(默认)")
    pb.add_argument("--public", dest="draft", action="store_false", help="公开发布")
    pb.add_argument("--force", action="store_true", help="忽略已发布记录")
    pb.set_defaults(draft=True, func=cmd_publish)

    ub = sub.add_parser("update", help="原地更新已发文章（保留 URL/阅读量）")
    ub.add_argument("--all", action="store_true", help="更新全部已发文章")
    ub.add_argument("--limit", type=int, default=1)
    ub.add_argument("--file", help="只更新文件名含此字符串的文章")
    ub.add_argument("--public", dest="draft", action="store_false", help="保持/转为公开")
    ub.add_argument("--draft", action="store_true", help="转为草稿")
    ub.set_defaults(draft=False, func=cmd_update)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
