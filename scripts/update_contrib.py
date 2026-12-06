#!/usr/bin/env python3
"""从 GitHub GraphQL API 或本地快照刷新多年份 contrib.json（仅日期与计数，不含私仓名）。"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.request
from pathlib import Path

USERNAME = os.environ.get("GITHUB_USERNAME", "johnson-0908")
TOKEN = os.environ.get("PROFILE_TOKEN") or os.environ.get("GITHUB_TOKEN") or ""
OUT = Path(__file__).resolve().parent.parent / "contrib.json"
LVL_MAP = {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}

QUERY = """
query($login: String!) {
  user(login: $login) {
    createdAt
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER) {
      totalCount
      nodes { releases { totalCount } }
    }
    y2026: contributionsCollection(from: "2026-01-01T00:00:00Z", to: "2026-12-31T23:59:59Z") {
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    y2025: contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    y2024: contributionsCollection(from: "2024-01-01T00:00:00Z", to: "2024-12-31T23:59:59Z") {
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}
"""


def fetch(login: str, token: str) -> dict:
    payload = json.dumps({"query": QUERY, "variables": {"login": login}}).encode("utf-8")
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=payload,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": "johnson-0908-site"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if "errors" in data:
        raise RuntimeError(f"GraphQL errors: {data['errors']}")
    return data["data"]["user"]


def pack_year(cc: dict) -> dict:
    cal = cc["contributionCalendar"]
    return {
        "total": cal["totalContributions"],
        "hasPrivate": cc.get("restrictedContributionsCount", 0) > 0,
        "weeks": [
            [[d["date"], d["contributionCount"], LVL_MAP.get(d["contributionLevel"], 0)] for d in w["contributionDays"]]
            for w in cal["weeks"]
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input")
    args = parser.parse_args()

    if args.input:
        raw = json.loads(Path(args.input).read_text(encoding="utf-8"))
        user = raw["data"].get("viewer") or raw["data"]["user"]
    else:
        if not TOKEN:
            print("未设置 GITHUB_TOKEN 或 PROFILE_TOKEN。", file=sys.stderr)
            return 1
        user = fetch(USERNAME, TOKEN)

    result = {
        "pubRepos": user["repositories"]["totalCount"],
        "releases": sum(n["releases"]["totalCount"] for n in user["repositories"]["nodes"]),
        "since": user["createdAt"][:4],
        "years": {
            "2026": pack_year(user["y2026"]),
            "2025": pack_year(user["y2025"]),
            "2024": pack_year(user["y2024"]),
        },
    }
    OUT.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
    print(f"OK contrib.json: 2026={result['years']['2026']['total']} 2025={result['years']['2025']['total']} 2024={result['years']['2024']['total']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
