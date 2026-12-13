# LMIA Fit Finder

Live site: https://lfcastanha.github.io/canada_LMIA_research/

A single-page tool that filters Canada's **positive LMIA employer lists** (Temporary Foreign Worker Program) down to the NOC occupations that fit a chosen profile, and maps the results by municipality.

Everything runs in the browser: the LMIA spreadsheets you load are read and stored locally (IndexedDB) and are never uploaded anywhere.

## Features
- Load several LMIA lists at once (`.xlsx` / `.csv`, any year; NOC 2011 and NOC 2021 codes).
- Each row gets the list **Year**, a **List ID** (e.g. `2026Q2`) and a **Row ID** pointing back to its row in the source file.
- Pick NOC jobs to keep (suggested groups + every other NOC found in your lists); civil construction jobs are flagged and off by default.
- Filter by province, program stream, years and text search.
- Employer view (repeat sponsors across lists) and row view, with CSV export.
- Map: municipalities (census subdivisions) coloured by LMIAs, positions or employers; click for details; full-screen mode.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app (HTML, CSS, JS) |
| `csd.json` | Census subdivision boundaries (TopoJSON, simplified, clipped to coastline) |
| `geo.json` | Province/state outlines and lakes (GeoJSON) |
| `cities.json` | Canadian towns (pop. ≥ 500) with coordinates and the census subdivision they fall in |
| `topojson-client.js` | TopoJSON decoder (vendored) |

## Run locally
Any static server works, e.g. `python3 -m http.server` then open `http://localhost:8000`.
Opening `index.html` directly from disk will not load the map data (browsers block `fetch` on `file://`).

## Data sources
- LMIA lists: Employment and Social Development Canada, *Temporary Foreign Worker Program — positive LMIA employers* (Open Government Licence – Canada). Not included in this repo; load them in the app.
- Census subdivision boundaries: Statistics Canada, 2026 Census boundary files (Statistics Canada Open Licence).
- Province outlines and lakes: Natural Earth, via [`sane-topojson`](https://github.com/plotly/sane-topojson) (public domain).
- Towns: GeoNames via [`geonamescache`](https://github.com/yaph/geonamescache) (CC BY 4.0).
- Libraries: d3 v7, SheetJS (xlsx) 0.18.5 from cdnjs; topojson-client 3 (ISC).

## Notes
A positive LMIA shows an employer previously received approval to hire a foreign worker in that occupation; it is not a job posting.

## Publishing LMIA lists with the site
Put the spreadsheet files in `data/lmia/` and add each file name to `data/lmia/manifest.json`, e.g.

```json
["tfwp_2025q4_pos_en.xlsx", "tfwp_2026q1_pos_en.xlsx", "tfwp_2026q2_pos_en.xlsx"]
```

Visitors then get those lists loaded automatically (they are parsed in the browser and cached locally); lists uploaded by hand still work as before.
