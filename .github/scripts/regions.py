"""Extract the top six country totals from our own public Flag Counter report."""
import json
import re
import sys
from datetime import datetime, timezone
from html.parser import HTMLParser


class Countries(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
        self.cells = []
        self.code = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.cells = []
            self.code = None
        elif tag == "td":
            self.cells.append("")
        elif tag == "a":
            match = re.fullmatch(r"flag-([a-z]{2})-png", dict(attrs).get("class") or "")
            if match:
                self.code = match[1].upper()
                self.flag_cell = len(self.cells) - 1

    def handle_data(self, data):
        if self.cells:
            self.cells[-1] += data

    def handle_endtag(self, tag):
        if tag == "tr" and self.code:
            visitors = self.cells[self.flag_cell + 2].strip().replace(",", "")
            if not visitors.isdecimal() or int(visitors) <= 0:
                raise ValueError("Invalid country total")
            self.rows.append([self.code, int(visitors)])
            self.code = None


def summarize(html):
    table = Countries()
    table.feed(html)
    total = re.search(r"Countries\s+1\s*-\s*([\d,]+)\s+of\s+([\d,]+)", html)
    if not total or not table.rows:
        raise ValueError("No valid country summary found")
    listed, count = (int(value.replace(",", "")) for value in total.groups())
    rows = table.rows
    if not (len(rows) == listed <= count <= 500 and len(set(x[0] for x in rows)) == listed):
        raise ValueError("Incomplete country summary")
    if rows != sorted(rows, key=lambda row: -row[1]):
        raise ValueError("Unexpected reporting order")
    return {"asOf": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
            "regions": count, "top": rows[:6]}


if __name__ == "__main__":
    print(json.dumps(summarize(sys.stdin.buffer.read().decode("utf-8", errors="replace"))))
