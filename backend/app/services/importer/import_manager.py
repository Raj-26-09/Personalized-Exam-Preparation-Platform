import os
import json
import logging
import sys
from pathlib import Path

# Fix python path if running directly
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.services.importer.curriculum_importer import CurriculumImporter
from app.services.importer.resource_importer import ResourceImporter

# Configure logging
log_dir = Path("logs")
log_dir.mkdir(exist_ok=True)
logging.basicConfig(
    filename=log_dir / "import.log",
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class ImportManager:
    def __init__(self, data_dir: str = "data/excel"):
        self.data_dir = Path(data_dir)
        self.report_dir = Path("reports")
        self.report_dir.mkdir(exist_ok=True)
        
    def run_all(self):
        logger.info("Starting complete import process.")
        db: Session = SessionLocal()
        try:
            curr_file = self.data_dir / "GATE_CSE_Curriculum.xlsx"
            res_file = self.data_dir / "GATE_CSE_Resources.xlsx"
            
            report = {}
            
            if curr_file.exists():
                logger.info("Running Curriculum Importer...")
                c_importer = CurriculumImporter(db, str(curr_file))
                c_stats, c_errors = c_importer.run()
                report["curriculum"] = {"stats": c_stats, "errors": c_errors}
            else:
                logger.error(f"Curriculum file not found at {curr_file}")
                report["curriculum"] = {"error": f"File not found: {curr_file}"}
                
            if res_file.exists():
                logger.info("Running Resource Importer...")
                r_importer = ResourceImporter(db, str(res_file))
                r_stats, r_errors = r_importer.run()
                report["resources"] = {"stats": r_stats, "errors": r_errors}
            else:
                logger.error(f"Resources file not found at {res_file}")
                report["resources"] = {"error": f"File not found: {res_file}"}
            
            report_path = self.report_dir / "import_report.json"
            with open(report_path, "w") as f:
                json.dump(report, f, indent=4)
                
            logger.info(f"Import process completed. Report saved to {report_path}")
            return report
        except Exception as e:
            logger.error(f"Critical failure during import: {e}")
            db.rollback()
            raise
        finally:
            db.close()

if __name__ == "__main__":
    manager = ImportManager(data_dir="../data/excel")
    print("Running importers...")
    res = manager.run_all()
    print("Done. Report:")
    print(json.dumps(res, indent=4))
