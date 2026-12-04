# FIELDCOUNT

USDA farm statistics in 3D, built from the public bulk files of the USDA National Agricultural Statistics Service (NASS).

- **County explorer**: 3,078 counties from the 2017 and 2022 Census of Agriculture. Pick any of 22 measures for height and colour, switch to five-year change or per square mile.
- **Coverage cube**: every commodity, state and year in Quick Stats as a lit cell, showing what USDA measures, where, for how long, and what it stopped measuring.

Live site: https://robotwhitebread.github.io/FIELDCOUNT/

## Data

All numbers come from USDA NASS Quick Stats bulk files (public domain). Values NASS withheld to protect individual operations, coded (D), are shown as withheld, never as zero. Dollar figures are nominal. County shapes are from [us-atlas](https://github.com/topojson/us-atlas) (U.S. Census Bureau cartographic boundaries).

The data files (`explorer/ag.json`, `cube/coverage.json`) are rebuilt by a scheduled pipeline that checks USDA for new releases.

This product uses USDA NASS data but is not endorsed or certified by NASS or USDA.

## Run locally

```
python -m http.server 8000
```
then open http://localhost:8000

## License

Code: MIT. Data: public domain (USDA NASS).
