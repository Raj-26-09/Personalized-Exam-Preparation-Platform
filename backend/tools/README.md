# Curriculum Validation Tool

## Purpose

`validator.py` validates `data/excel/Curriculum.xlsx` without changing the workbook. It prints a concise result to the terminal and writes the same report to `data/processed/curriculum_validation_report.txt`.

## Folder structure

```text
backend/tools/
├── config.py       Path configuration for the tool
├── validator.py    Validation entry point
└── README.md       Tool documentation
```

## How to run

Install the tool dependencies if they are not already available:

```bash
pip install pandas openpyxl
```

From the project root, run:

```bash
python backend/tools/validator.py
```

The command exits with `0` when validation has no errors, and `1` when one or more errors are found. Warnings do not change a successful exit code.

## Report format

The report has three sections:

- `✓ Passed checks` lists completed validations.
- `⚠ Warnings` lists non-blocking observations.
- `✗ Errors` lists failed validations and the affected rows or IDs where possible.

Prerequisites may contain one ID or multiple IDs separated by commas, semicolons, or vertical bars. Each supplied ID must match a `curriculum_id`, `topic_id`, or `subtopic_id` in the workbook.
