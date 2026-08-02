import uuid
import pandas as pd
from sqlalchemy.orm import Session
import logging

from app.models.question import Question
from app.models.topic import Topic

logger = logging.getLogger(__name__)
NAMESPACE_EXAM_PREP = uuid.NAMESPACE_OID

def get_deterministic_uuid(string_id: str) -> uuid.UUID:
    return uuid.uuid5(NAMESPACE_EXAM_PREP, str(string_id).strip().lower())

class QuestionImporter:
    def __init__(self, session: Session, file_path: str):
        self.session = session
        self.file_path = file_path
        self.errors = []
        self.stats = {"questions": 0, "skipped": 0}

    def run(self):
        try:
            df = pd.read_excel(self.file_path)
        except Exception as e:
            self.errors.append(f"Failed to read Questions Excel: {e}")
            return self.stats, self.errors

        # Standardize column names
        df.columns = [str(c).strip().lower() for c in df.columns]

        # Resolve topic_id column (supports both old "subtopic_id" and new "topic_id" headers)
        topic_id_col = next(
            (c for c in df.columns if "topic" in c and "id" in c and "sub" not in c),
            next((c for c in df.columns if "subtopic" in c and "id" in c), "topic_id")
        )
        q_id_col = next((c for c in df.columns if "question" in c and "id" in c), "question_id")
        text_col = next((c for c in df.columns if "text" in c), "question_text")
        ans_col = next((c for c in df.columns if "answer" in c), "answer")
        type_col = next((c for c in df.columns if "type" in c), "question_type")

        for idx, row in df.iterrows():
            if pd.isna(row.get(topic_id_col)) or pd.isna(row.get(text_col)) or pd.isna(row.get(ans_col)):
                self.errors.append(f"Row {idx} skipped: missing required fields.")
                self.stats["skipped"] += 1
                continue
                
            tid_raw = str(row[topic_id_col])
            duid_topic = get_deterministic_uuid(tid_raw)
            
            # Validate topic exists in DB
            if not self.session.query(Topic).filter_by(id=duid_topic).first():
                self.errors.append(f"Row {idx} skipped: Topic ID '{tid_raw}' not found in database.")
                self.stats["skipped"] += 1
                continue

            qid = str(row.get(q_id_col, f"q_{idx}"))
            duid_q = get_deterministic_uuid(qid)
            
            if not self.session.query(Question).filter_by(id=duid_q).first():
                q = Question(
                    id=duid_q,
                    topic_id=duid_topic,
                    question_text=str(row[text_col]),
                    question_type=str(row.get(type_col, "multiple_choice")),
                    difficulty=str(row.get("difficulty", "medium")) if pd.notna(row.get("difficulty")) else None,
                    source=str(row.get("source", "")) if pd.notna(row.get("source")) else None,
                    year=int(row["year"]) if "year" in row and pd.notna(row["year"]) else None,
                    answer=str(row[ans_col]),
                    explanation=str(row.get("explanation", "")) if pd.notna(row.get("explanation")) else None
                )
                self.session.add(q)
                self.stats["questions"] += 1

        self.session.commit()
        return self.stats, self.errors

