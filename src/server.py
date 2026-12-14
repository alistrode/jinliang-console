#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
津梁 · 投稿中控台（本地版）
零依赖：只用 Python 标准库。启动后自动打开浏览器。

设计参考（社区项目）：
  - Uptime Kuma   → 状态灯 / 逐次探测历史 / 延迟数字的呈现方式
  - Gatus         → 「端点 + 期望状态码」的声明式检查表
  - 各榜单站站长中心 → 收录申请台账与「下一步该做什么」的信息架构

用法：双击 start.cmd，或   python server.py
"""

import json
import os
import sys
import time
import threading
import urllib.request
import urllib.error
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
WEB = os.path.join(ROOT, "web")
PORT = 8778

SITE = {
    "name": "津梁",
    "domain": "krysuyvovnonnece.cn",
    "base": "https://krysuyvovnonnece.cn",
    "apiBase": "https://krysuyvovnonnece.cn/v1",
    "email": "napolunbonaba277@gmail.com",
}

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

# 审核员会看的端点（与 开门自检.ps1 同口径）
CHECKS = [
    {"path": "/",            "want": 200, "name": "首页匿名可读",   "hint": "不能整页 302 到 login.html"},
    {"path": "/pricing",     "want": 200, "name": "价格页匿名可读", "hint": "zzznav/apisou/tokenscan 的硬门槛"},
    {"path": "/models",      "want": 200, "name": "模型页匿名可读", "hint": "至少看得到模型清单"},
    {"path": "/api/pricing", "want": 200, "name": "公开价格 JSON",  "hint": "决定能否进 awesome-ai-api-proxy Tier B"},
    {"path": "/api/status",  "want": 200, "name": "公开状态 JSON",  "hint": "Veridrop/Folkbench 的可用率口径"},
    {"path": "/robots.txt",  "want": 200, "name": "robots.txt",     "hint": "被 302 说明有全局登录中间件"},
    {"path": "/v1/models",   "want": 401, "name": "/v1/models 带鉴权", "hint": "401 + authentication_error = 真 API 证据"},
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None  # 3xx 原样返回，不跟跳转


opener = urllib.request.build_opener(NoRedirect)


def probe(path):
    url = SITE["base"] + path
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    t0 = time.time()
    code, body = 0, ""
    last_err = ""
    for _ in range(2):
        try:
            with opener.open(req, timeout=12) as r:
                code = r.status
                body = r.read(600).decode("utf-8", "replace")
            break
        except urllib.error.HTTPError as e:
            code = e.code
            try:
                body = e.read(600).decode("utf-8", "replace")
            except Exception:
                body = ""
            break
        except Exception as e:
            last_err = "%s: %s" % (type(e).__name__, e)
            code, body = 0, ""
            time.sleep(0.4)
    if code == 0:
        body = last_err
    return {
        "code": code,
        "body": body.strip()[:300],
        "ms": int((time.time() - t0) * 1000),
        "url": url,
    }


def run_all_checks():
    with ThreadPoolExecutor(max_workers=7) as ex:
        raws = list(ex.map(lambda c: probe(c["path"]), CHECKS))
    results, passed = [], 0
    for c, r in zip(CHECKS, raws):
        ok = r["code"] == c["want"]
        passed += 1 if ok else 0
        results.append({
            "path": c["path"], "name": c["name"], "hint": c["hint"],
            "want": c["want"], "code": r["code"], "ok": ok,
            "ms": r["ms"], "body": r["body"],
        })
    return {"ts": int(time.time()), "passed": passed, "total": len(CHECKS), "results": results}


# ---------- 存储 ----------

def _read(name, default):
    p = os.path.join(DATA, name)
    try:
        with open(p, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write(name, obj):
    os.makedirs(DATA, exist_ok=True)
    p = os.path.join(DATA, name)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
    os.replace(tmp, p)


# ---------- HTTP ----------

class Handler(BaseHTTPRequestHandler):
    server_version = "JinliangConsole/1.0"

    def log_message(self, fmt, *args):
        pass

    def _send(self, code, body, ctype="application/json; charset=utf-8"):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False)
        raw = body.encode("utf-8") if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(raw)
        except Exception:
            pass

    def _static(self, rel):
        p = os.path.normpath(os.path.join(WEB, rel.lstrip("/")))
        if not p.startswith(WEB) or not os.path.isfile(p):
            return self._send(404, {"error": "not found"})
        ctype = {
            ".html": "text/html; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".svg": "image/svg+xml",
            ".avif": "image/avif",
            ".webp": "image/webp",
            ".woff2": "font/woff2",
        }.get(os.path.splitext(p)[1].lower(), "application/octet-stream")
        with open(p, "rb") as f:
            raw = f.read()
        self._send(200, raw, ctype)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path in ("/", "/index.html"):
            return self._static("index.html")
        if u.path.startswith("/web/"):
            return self._static(u.path[5:])
        if u.path == "/api/overview":
            hist = _read("history.json", [])
            return self._send(200, {
                "site": SITE,
                "submissions": _read("submissions.json", []),
                "ledger": _read("ledger.json", []),
                "lastProbe": hist[0] if hist else None,
                "historyCount": len(hist),
            })
        if u.path == "/api/history":
            return self._send(200, _read("history.json", [])[:40])
        return self._send(404, {"error": "not found"})

    def do_POST(self):
        u = urlparse(self.path)
        n = int(self.headers.get("Content-Length") or 0)
        try:
            payload = json.loads(self.rfile.read(n).decode("utf-8")) if n else {}
        except Exception:
            payload = {}

        if u.path == "/api/probe":
            res = run_all_checks()
            hist = _read("history.json", [])
            hist.insert(0, res)
            _write("history.json", hist[:200])
            return self._send(200, res)

        if u.path == "/api/ledger":
            rows = _read("ledger.json", [])
            i = payload.get("index")
            if isinstance(i, int) and 0 <= i < len(rows):
                for k in ("status", "note"):
                    if k in payload:
                        rows[i][k] = payload[k]
                _write("ledger.json", rows)
                return self._send(200, {"ok": True, "row": rows[i]})
            return self._send(400, {"error": "bad index"})

        if u.path == "/api/submissions":
            subs = _read("submissions.json", [])
            sid = payload.get("id")
            for s in subs:
                if s.get("id") == sid:
                    for k in ("status", "note", "nextAction", "ref"):
                        if k in payload:
                            s[k] = payload[k]
                    _write("submissions.json", subs)
                    return self._send(200, {"ok": True, "item": s})
            return self._send(404, {"error": "no such submission"})

        return self._send(404, {"error": "not found"})


def main():
    os.makedirs(DATA, exist_ok=True)
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    url = "http://127.0.0.1:%d" % PORT
    print("=" * 52)
    print(" 津梁 · 投稿中控台")
    print(" 站点: %s" % SITE["base"])
    print(" 地址: %s" % url)
    print(" 关闭: 按 Ctrl+C 或直接关掉这个窗口")
    print("=" * 52)
    if os.environ.get("JL_NO_OPEN") != "1":
        threading.Timer(1.0, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
