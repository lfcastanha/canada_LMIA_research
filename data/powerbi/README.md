# LMIA data for Power BI

Positive LMIA employer lists, 2020 Q1 to 2026 Q2 (26 quarterly lists, 344,844 rows), compiled from the LMIA Fit Finder site. Same data, same job filter (your 29 NOC jobs) and same municipality matching as the site.

Parquet files keep data types and are small. CSV versions are in the zip download, not on the site.

## Tables

| Table | One row per | Key |
|---|---|---|
| `fact_lmia` | row in an LMIA list | `row_key` |
| `dim_job` | job (NOC 2021 code; NOC 2011 codes mapped to it) | `job_key` |
| `dim_employer` | employer in a province | `employer_key` |
| `dim_municipality` | census subdivision, with latitude/longitude | `csd_uid` |
| `dim_list` | quarterly list | `list_id` |
| `dim_province` | province | `province_code` |
| `dim_job_group` | job group from the site (your filter) | `job_group` |
| `dim_teer` | NOC TEER level (training, education, experience) | `teer_label` |
| `dim_broad_category` | NOC broad occupational category | `broad_category_label` |

## Connect by URL (no download)

The tables are published with the site, so Power BI can read them straight from the web:

- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/fact_lmia.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_job.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_employer.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_municipality.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_list.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_province.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_job_group.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_teer.parquet`
- `https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/dim_broad_category.parquet`

In Power BI Desktop: **Get data → Parquet**, paste one URL in the **URL** box, then **Load**. Repeat for each table. Or **Get data → Blank query → Advanced editor** and paste:

```
let
    Base = "https://lfcastanha.github.io/canada_LMIA_research/data/powerbi/",
    Source = Parquet.Document(Binary.Buffer(Web.Contents(Base & "fact_lmia.parquet")))
in
    Source
```

Duplicate that query and change the file name for each table. **Refresh** pulls the latest version after the data is updated on the site.

## Load and relate

1. Power BI Desktop → **Get data → Parquet** (or **Text/CSV**), once per file. Load all nine.
2. In **Model view**, link each `dim_` table to `fact_lmia`, one-to-many, single direction:
   - `dim_job[job_key]` → `fact_lmia[job_key]`
   - `dim_employer[employer_key]` → `fact_lmia[employer_key]`
   - `dim_municipality[csd_uid]` → `fact_lmia[csd_uid]`
   - `dim_list[list_id]` → `fact_lmia[list_id]`
   - `dim_province[province_code]` → `fact_lmia[province_code]`
   - Then link the three job classification tables to `dim_job` (one-to-many, single direction):
   - `dim_job_group[job_group]` → `dim_job[job_group]`
   - `dim_teer[teer_label]` → `dim_job[teer_label]`
   - `dim_broad_category[broad_category_label]` → `dim_job[broad_category_label]`
3. Mark `dim_list[quarter_start]` as a date column. Set **Sort by column** so slicers and charts keep a fixed order: `quarter_label` by `quarter_start`, `job_group` by `job_group_order`, `teer_label` by `teer_order`, `broad_category_label` by `broad_category_order`.
4. Optional: **View → Themes → Browse for themes** → `lmia-theme.json` (the site's colours).

## Starter measures (DAX)

```
Positions = SUM ( fact_lmia[approved_positions] )
LMIAs = SUM ( fact_lmia[lmias] )
Employers = DISTINCTCOUNT ( fact_lmia[employer_key] )
Repeat sponsors = CALCULATE ( [Employers], dim_employer[repeat_sponsor] = TRUE () )
My jobs positions = CALCULATE ( [Positions], dim_job[in_my_filter] = TRUE () )
Strong fit positions = CALCULATE ( [Positions], dim_job_group[job_group_fit] = 3 )
Skilled share = DIVIDE ( CALCULATE ( [Positions], dim_teer[teer] <= 3 ), [Positions] )
Positions avg per employer = DIVIDE ( [Positions], [Employers] )
```

## Things to know

- **LMIA counts:** lists 2020 Q1 – 2021 Q3 report no LMIA count. `approved_lmias_reported` is blank there; `lmias` counts each of those rows as 1, as the site does.
- **NOC versions:** lists from 2024 Q2 use NOC 2021; older lists use NOC 2011. `job_key` joins both. `noc_code_listed` keeps the code as printed.
- **Job filter classification:** `dim_job[in_my_filter]` marks your 29 jobs. `dim_job_group` lists the 7 groups with their fit score (3 strong, 2 good, 1 entry/labour, 0 not in filter), display order and NOC codes. Jobs you didn't pick are in "Not in my filter".
- **TEER and broad category:** read from the NOC 2021 code (2nd and 1st digits). 80 old NOC 2011 codes with no NOC 2021 match show "Not mapped (NOC 2011 code only)". TEER 0–3 are the skilled levels.
- **Province "Other":** employers based outside Canada.
- **Municipalities:** `csd_uid` is blank for 5,850 rows that couldn't be placed. `placement` says how each row was matched; "postal area or shared name" is less certain.
- **Maps:** use `dim_municipality[latitude]`/`[longitude]` in a Map or Azure Maps visual. `map_label` also works as a location.
- **Employers:** rows are grouped by name with suffixes like Inc./Ltd. removed, within a province.

Sources: ESDC positive LMIA employer lists (Open Government Licence – Canada); Statistics Canada 2026 census subdivisions.
