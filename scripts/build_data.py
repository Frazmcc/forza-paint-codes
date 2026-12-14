#!/usr/bin/env python3
"""Generate the browser catalogue from the original CSV."""

import csv
import html
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with (root / "data/vehicle-colours.csv").open(encoding="utf-8-sig", newline="") as source:
    reader = csv.reader(source)
    next(reader)
    rows = []
    for row in reader:
        if not any(cell.strip() for cell in row):
            continue
        if len(row) != 11:
            raise ValueError(f"Unexpected column count at CSV line {reader.line_num}: {len(row)}")
        rows.append([
            html.unescape(row[0]), html.unescape(row[1]), html.unescape(row[2]),
            *row[3:9], html.unescape(row[9]), html.unescape(row[10]),
        ])

with (root / "data/paints.json").open("w", encoding="utf-8") as output:
    json.dump(rows, output, ensure_ascii=False, separators=(",", ":"))
    output.write("\n")
print(f"Generated {len(rows)} paints")
