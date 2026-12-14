# Hue Horizon

A searchable, responsive Forza paint-code catalogue based on the supplied vehicle-colour sheet. Search by make, colour, recipe or notes; filter by make, finish and recipe status. Each card preserves the source's L/R values and flags incomplete or unusual recipes.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The site is static and can also be hosted on GitHub Pages or another static host.

## Update the collection

Replace `data/vehicle-colours.csv` with a CSV using the same columns, then run `python3 scripts/build_data.py`. Commit both the original CSV and generated `data/paints.json`. The original file is retained as the authoritative source; values needing attention are not automatically corrected.

Run the focused checks with `npm test` (Node.js required; no packages to install).

The swatches are approximate HSV previews, not exact representations of in-game finishes. L/R suffixes represent the selectable left/right positions and are displayed as supplied. The sheet references a [Forza Horizon 4 community database](https://www.gtplanet.net/forum/threads/forza-horizon-4-colour-creation-database-work-in-progress.384407/#post-12589813); compatibility with future games is not guaranteed. This project is unofficial and is not affiliated with Forza or Xbox.
