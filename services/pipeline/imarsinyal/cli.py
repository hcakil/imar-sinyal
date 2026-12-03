from __future__ import annotations

import argparse
import json
import logging
from datetime import date, timedelta
from pathlib import Path

from dotenv import load_dotenv

from .newsletter import preview_weekly_newsletter, send_weekly_newsletter
from .pipeline import run_pipeline
from .repair import (
    repair_equal_metrics,
    repair_event_districts,
    repair_event_parcels,
)
from .repository import create_repository


def parser() -> argparse.ArgumentParser:
    command = argparse.ArgumentParser(prog="imarsinyal")
    command.add_argument("--log-level", default="INFO")
    subcommands = command.add_subparsers(dest="command", required=True)

    nightly = subcommands.add_parser("nightly")
    nightly.add_argument("--force", action="store_true")
    nightly.add_argument("--skip-council", action="store_true")
    nightly.add_argument("--result-file", type=Path)

    backfill = subcommands.add_parser("backfill")
    backfill.add_argument("--from-date", default="2026-01-01")
    backfill.add_argument("--force", action="store_true")

    newsletter = subcommands.add_parser("newsletter")
    newsletter.add_argument(
        "--dry-run",
        action="store_true",
        help="Preview selected events without sending email.",
    )
    repair = subcommands.add_parser("repair-parcels")
    repair.add_argument(
        "--apply",
        action="store_true",
        help="Write proposed repairs. Without this flag the command is read-only.",
    )
    repair_districts = subcommands.add_parser("repair-districts")
    repair_districts.add_argument(
        "--apply",
        action="store_true",
        help="Write inferred district repairs. Without this flag the command is read-only.",
    )
    repair_metrics = subcommands.add_parser("repair-metrics")
    repair_metrics.add_argument(
        "--apply",
        action="store_true",
        help="Write equal-value cleanup. Without this flag the command is read-only.",
    )
    return command


def main() -> None:
    load_dotenv()
    args = parser().parse_args()
    logging.basicConfig(
        level=getattr(logging, args.log_level.upper()),
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
    repository = create_repository()
    if args.command == "newsletter":
        result = (
            preview_weekly_newsletter(repository)
            if args.dry_run
            else send_weekly_newsletter(repository)
        )
    elif args.command == "repair-parcels":
        result = repair_event_parcels(repository, apply=args.apply)
    elif args.command == "repair-districts":
        result = repair_event_districts(repository, apply=args.apply)
    elif args.command == "repair-metrics":
        result = repair_equal_metrics(repository, apply=args.apply)
    else:
        from_date = (
            date.fromisoformat(args.from_date)
            if args.command == "backfill"
            else date.today() - timedelta(days=90)
        )
        result = run_pipeline(
            repository=repository,
            council_from=from_date,
            include_council=not getattr(args, "skip_council", False),
            force=args.force,
        )
    output = json.dumps(result, ensure_ascii=False, indent=2)
    if result_file := getattr(args, "result_file", None):
        result_file.write_text(output + "\n", encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
