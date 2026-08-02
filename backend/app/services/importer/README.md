# Excel Import Service

This service parses `Curriculum.xlsx` and `Questions.xlsx` into the application's database. 

## Strategy
- **Flattened Curriculum Parsing:** It reads the single `Curriculum.xlsx` worksheet and safely dedupes across hierarchy levels (Exams, Subjects, Topics, Subtopics).
- **ID Preservation:** Due to the database schema mandating UUIDs, the service uses `uuid.uuid5` deterministically against the raw string identifiers from the Excel file. This guarantees that relational links are perfectly restored without altering the models or modifying the Excel sheet structure.
- **Validation:** Missing requisite columns or unresolved relations are skipped securely without breaking the rest of the import.

## How to Run

Execute the `import_manager.py` script locally from the `backend` directory:

```bash
cd backend
python -m app.services.importer.import_manager
```

## Logs and Reports

- **Logs:** Review `backend/logs/import.log` to trace execution and see skipped rows in real-time.
- **Report:** Check `backend/reports/import_report.json` for summary statistics of inserted counts vs errors.
