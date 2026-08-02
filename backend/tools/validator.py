"""Validate the curriculum workbook and write a human-readable report."""

from __future__ import annotations

import logging
import sys
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

import pandas as pd
from openpyxl import load_workbook

from config import CURRICULUM_FILE, REPORT_OUTPUT_PATH


LOGGER = logging.getLogger(__name__)
SHEET_NAME = "Curriculum"
REQUIRED_COLUMNS = {
    "curriculum_id",
    "exam_id",
    "exam_name",
    "subject_id",
    "subject_name",
    "topic_id",
    "topic_name",
    "subtopic_id",
    "subtopic_name",
    "learning_order",
    "prerequisite",
    "weightage",
    "difficulty",
}
BASE_REQUIRED_FIELDS = ("curriculum_id", "exam_id", "exam_name", "subject_id", "subject_name")
TOPIC_FIELDS = ("topic_id", "topic_name")
SUBTOPIC_FIELDS = ("subtopic_id", "subtopic_name")
ID_COLUMNS = ("curriculum_id", "topic_id", "subtopic_id")
PREREQUISITE_DELIMITERS = r"[;,|]"


@dataclass
class ValidationReport:
    """Collect validation results for console and file output."""

    passed: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)

    def add_pass(self, message: str) -> None:
        self.passed.append(message)

    def add_warning(self, message: str) -> None:
        self.warnings.append(message)

    def add_error(self, message: str) -> None:
        self.errors.append(message)

    @property
    def is_successful(self) -> bool:
        return not self.errors

    def render(self) -> str:
        lines = ["Curriculum Validation Report", "=" * 28, ""]
        for heading, marker, messages in (
            ("Passed checks", "✓", self.passed),
            ("Warnings", "⚠", self.warnings),
            ("Errors", "✗", self.errors),
        ):
            lines.append(f"{heading} ({len(messages)})")
            lines.extend(f"{marker} {message}" for message in messages)
            if not messages:
                lines.append("None")
            lines.append("")
        lines.append("Result: SUCCESS" if self.is_successful else "Result: FAILED")
        return "\n".join(lines) + "\n"


def configure_logging() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")


def is_empty(value: object) -> bool:
    return pd.isna(value) or (isinstance(value, str) and not value.strip())


def present_values(frame: pd.DataFrame, column: str) -> pd.Series:
    values = frame[column]
    return values[~values.map(is_empty)].astype(str).str.strip()


def display_rows(indexes: Iterable[object]) -> str:
    return ", ".join(str(int(index) + 2) for index in indexes)


def validate_file_and_open_workbook(report: ValidationReport, file_path: Path) -> bool:
    if not file_path.is_file():
        report.add_error(f"Curriculum file does not exist: {file_path}")
        return False

    report.add_pass(f"Curriculum file exists: {file_path}")
    try:
        workbook = load_workbook(file_path, read_only=True, data_only=True)
        try:
            if SHEET_NAME not in workbook.sheetnames:
                report.add_error(f"Required worksheet '{SHEET_NAME}' is missing.")
                return False
        finally:
            workbook.close()
    except Exception as exc:  # openpyxl exceptions vary by workbook corruption type
        LOGGER.exception("Unable to open workbook")
        report.add_error(f"Workbook cannot be opened: {exc}")
        return False

    report.add_pass("Workbook opens successfully.")
    return True


def load_curriculum(file_path: Path, report: ValidationReport) -> pd.DataFrame | None:
    try:
        return pd.read_excel(file_path, sheet_name=SHEET_NAME, engine="openpyxl")
    except Exception as exc:
        LOGGER.exception("Unable to read curriculum worksheet")
        report.add_error(f"Curriculum worksheet cannot be read: {exc}")
        return None


def validate_columns(frame: pd.DataFrame, report: ValidationReport) -> bool:
    missing = sorted(REQUIRED_COLUMNS - set(frame.columns))
    if missing:
        report.add_error(f"Required columns are missing: {', '.join(missing)}.")
        return False
    report.add_pass("All required columns are present.")
    return True


def validate_empty_rows(file_path: Path, report: ValidationReport) -> None:
    """Use openpyxl so blank rows are found even when pandas omits them."""
    workbook = load_workbook(file_path, read_only=True, data_only=True)
    try:
        worksheet = workbook[SHEET_NAME]
        empty_rows = [
            row_number
            for row_number, row in enumerate(worksheet.iter_rows(min_row=2, values_only=True), start=2)
            if all(value is None or (isinstance(value, str) and not value.strip()) for value in row)
        ]
    finally:
        workbook.close()
    if empty_rows:
        report.add_error(f"Completely empty rows found: {', '.join(map(str, empty_rows))}.")
    else:
        report.add_pass("No completely empty rows found.")


def validate_duplicates(frame: pd.DataFrame, report: ValidationReport) -> None:
    for column in ID_COLUMNS:
        values = present_values(frame, column)
        duplicate_mask = values.duplicated(keep=False)
        if duplicate_mask.any():
            duplicates = sorted(values[duplicate_mask].unique())
            report.add_error(f"Duplicate {column} values: {', '.join(duplicates)}.")
        else:
            report.add_pass(f"No duplicate {column} values.")


def validate_required_fields(frame: pd.DataFrame, report: ValidationReport) -> None:
    missing_by_field: dict[str, list[object]] = defaultdict(list)
    for index, row in frame.iterrows():
        required = list(BASE_REQUIRED_FIELDS)
        if any(not is_empty(row[field]) for field in TOPIC_FIELDS + SUBTOPIC_FIELDS):
            required.extend(TOPIC_FIELDS)
        if any(not is_empty(row[field]) for field in SUBTOPIC_FIELDS):
            required.extend(SUBTOPIC_FIELDS)
        for field in required:
            if is_empty(row[field]):
                missing_by_field[field].append(index)

    if missing_by_field:
        details = "; ".join(
            f"{field} (rows {display_rows(indexes)})" for field, indexes in sorted(missing_by_field.items())
        )
        report.add_error(f"Required fields are empty: {details}.")
    else:
        report.add_pass("Required fields are populated for each curriculum level.")


def validate_learning_order(frame: pd.DataFrame, report: ValidationReport) -> None:
    values = frame["learning_order"]
    populated = values[~values.map(is_empty)]
    invalid = populated[pd.to_numeric(populated, errors="coerce").isna()]
    if not invalid.empty:
        report.add_error(f"Learning order must be numeric (rows {display_rows(invalid.index)}).")
    else:
        report.add_pass("Learning order values are numeric when supplied.")


def validate_prerequisites(frame: pd.DataFrame, report: ValidationReport) -> None:
    prerequisites = frame["prerequisite"]
    populated = prerequisites[~prerequisites.map(is_empty)]
    if populated.empty:
        report.add_pass("No prerequisite values require validation.")
        return

    known_ids = set()
    for column in ID_COLUMNS:
        known_ids.update(present_values(frame, column))

    unresolved: list[str] = []
    for index, value in populated.items():
        references = pd.Series([str(value)]).str.split(PREREQUISITE_DELIMITERS, regex=True).iloc[0]
        missing = [reference.strip() for reference in references if reference.strip() and reference.strip() not in known_ids]
        if missing:
            unresolved.append(f"row {int(index) + 2}: {', '.join(missing)}")

    if unresolved:
        report.add_error("Prerequisites reference unknown records: " + "; ".join(unresolved) + ".")
    else:
        report.add_pass("Prerequisite values reference existing curriculum records.")


def validate_name_consistency(frame: pd.DataFrame, report: ValidationReport) -> None:
    for id_column, name_column, label in (
        ("subject_id", "subject_name", "Subject"),
        ("topic_id", "topic_name", "Topic"),
    ):
        pairs = frame[[id_column, name_column]].copy()
        pairs = pairs[~pairs[id_column].map(is_empty) & ~pairs[name_column].map(is_empty)]
        pairs[id_column] = pairs[id_column].astype(str).str.strip()
        pairs[name_column] = pairs[name_column].astype(str).str.strip()
        inconsistent = pairs.groupby(id_column)[name_column].nunique()
        conflicting_ids = sorted(inconsistent[inconsistent > 1].index)
        if conflicting_ids:
            report.add_error(f"{label} names are inconsistent for IDs: {', '.join(conflicting_ids)}.")
        else:
            report.add_pass(f"{label} names are consistent for each {id_column}.")


def write_report(report: ValidationReport) -> None:
    REPORT_OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_OUTPUT_PATH.write_text(report.render(), encoding="utf-8")
    LOGGER.info("Validation report written to %s", REPORT_OUTPUT_PATH)


def run_validation() -> ValidationReport:
    report = ValidationReport()
    if not validate_file_and_open_workbook(report, CURRICULUM_FILE):
        return report

    frame = load_curriculum(CURRICULUM_FILE, report)
    if frame is None or not validate_columns(frame, report):
        return report

    validate_empty_rows(CURRICULUM_FILE, report)
    validate_duplicates(frame, report)
    validate_required_fields(frame, report)
    validate_learning_order(frame, report)
    validate_prerequisites(frame, report)
    validate_name_consistency(frame, report)
    return report


def main() -> int:
    configure_logging()
    report = run_validation()
    try:
        write_report(report)
    except OSError as exc:
        LOGGER.exception("Unable to write validation report")
        report.add_error(f"Validation report could not be written: {exc}")
    print(report.render())
    return 0 if report.is_successful else 1


if __name__ == "__main__":
    sys.exit(main())
