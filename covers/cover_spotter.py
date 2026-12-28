"""Send a job list to Cover Spotter from Python. Standard library only, Python 3.9+.

    from cover_spotter import Job, to_json, to_link

    jobs = [
        Job(code=["MOD0000000001", "9780000000019"], shortlist="Hard cover", title="Example Book"),
        Job(code="9780000000026", shortlist="Soft cover"),
    ]

    to_json(jobs)             # the body for an endpoint that JOB_FEED_URL points at
    to_link(PAGE_URL, jobs)   # a link, or QR code, that opens the page with the list loaded

The fields match the Job record described in job-source.js.
"""

from __future__ import annotations

import base64
import json
import re
from collections.abc import Iterable
from dataclasses import dataclass

__all__ = ["Job", "is_code", "to_json", "to_link"]


def is_code(code: str) -> bool:
    """True for a MOD ID, or an EAN-13 book number whose check digit is right."""
    if re.fullmatch(r"MOD[0-9]{8,}", code):
        return True
    if not re.fullmatch(r"97[89][0-9]{10}", code):
        return False
    return sum(int(d) * (3 if i % 2 else 1) for i, d in enumerate(code)) % 10 == 0


@dataclass(frozen=True)
class Job:
    """One job on the list."""

    code: str | list[str]  # the MOD ID, the EAN, or both
    shortlist: str = ""    # name of the shortlist the job is on (optional)
    title: str = ""        # book title (optional)

    def __post_init__(self) -> None:
        codes = [self.code] if isinstance(self.code, str) else self.code
        if not codes or not all(isinstance(c, str) and is_code(c) for c in codes):
            raise ValueError(f"Not a MOD ID or valid EAN: {self.code!r}")

    def as_dict(self) -> dict:
        """The record the page expects, without empty fields."""
        return {name: value for name, value in vars(self).items() if value}


def to_json(jobs: Iterable[Job]) -> str:
    """The list as JSON, for a feed."""
    return json.dumps([job.as_dict() for job in jobs])


def to_link(page_url: str, jobs: Iterable[Job]) -> str:
    """A link that opens the page with the list loaded. The list is never sent to the web server."""
    packed = base64.urlsafe_b64encode(to_json(jobs).encode()).decode().rstrip("=")
    return f"{page_url}#list={packed}"
