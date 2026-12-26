# FIELDCOUNT

USDA farm statistics in 3D, built from the public bulk files of the USDA National Agricultural Statistics Service (NASS).

- **County explorer**: 3,078 counties from the 2002 to 2022 Censuses of Agriculture. Pick any of 22 measures for height and colour, switch to five-year change or per square mile.
- **Coverage cube**: every commodity, state and year in Quick Stats as a lit cell, showing what USDA measures, where, for how long, and what it stopped measuring.
- **Response rates**: published NASS survey response rates, year by year, in 3D and as a sortable table.
- **Forecast paths**: monthly Crop Production forecasts against final estimates.
- **Guess the crop**: a forecasting game built on weekly crop condition and past yields.
- **Congressional districts**: farm statistics and federal farm payments by House district, with Agriculture Committee membership and farm bill votes.
- **Foreign-held land**: USDA FSA AFIDA disclosures summed by county, 2010 to 2024, with no owner names.
- **Farmland passing on**: how rarely Nebraska farmland is sold and how it changes hands instead, from state, county and Census Bureau records, with the page's own estimates marked. Initial findings, under review.
- **Drought and insurance**, **Studies** and **State reports**: initial findings, under review.
- **ERS catalog**: every Economic Research Service data product and file.

Live site: https://robotwhitebread.github.io/FIELDCOUNT/

## Data

Numbers come from public USDA files: NASS Quick Stats bulk files and published reports, FSA payment and AFIDA files, RMA cause-of-loss files and ERS data products (public domain). The Passing on page also uses Nebraska's parcel file and inheritance tax reports and Census Bureau data. Values NASS withheld to protect individual operations, coded (D), are shown as withheld, never as zero. Dollar figures are nominal. County shapes are from [us-atlas](https://github.com/topojson/us-atlas) (U.S. Census Bureau cartographic boundaries).

The data files (`explorer/ag.json`, `cube/coverage.json`) are rebuilt by a scheduled pipeline that checks USDA for new releases.

This product uses USDA NASS data but is not endorsed or certified by NASS or USDA.

## Run locally

```
python -m http.server 8000
```
then open http://localhost:8000

## License

Code: MIT. Data: public domain (USDA NASS).
