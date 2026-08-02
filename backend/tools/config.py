"""Path configuration for the curriculum validation tool."""

from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
EXCEL_DIRECTORY = PROJECT_ROOT / "data" / "excel"
CURRICULUM_FILE = EXCEL_DIRECTORY / "Curriculum.xlsx"
REPORT_OUTPUT_PATH = PROJECT_ROOT / "data" / "processed" / "curriculum_validation_report.txt"

