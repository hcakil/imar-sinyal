"""Central, opt-in configuration for optional services and municipality scrapers."""
from __future__ import annotations

import os

SOURCE_DEFAULTS = {
    "abb": True,
    "mamak": True,
    "cankaya": True,
    "polatli": False,
    "kecioren": False,
}


def enabled(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    if value.lower() not in {"true", "false"}:
        raise ValueError(f"{name} must be true or false")
    return value.lower() == "true"


def source_enabled(source: str) -> bool:
    return enabled(f"SOURCE_{source.upper()}_ENABLED", SOURCE_DEFAULTS[source])
