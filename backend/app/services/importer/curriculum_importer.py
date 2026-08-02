import uuid
import pandas as pd
from sqlalchemy.orm import Session
import logging
from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic

logger = logging.getLogger(__name__)
NAMESPACE_EXAM_PREP = uuid.NAMESPACE_OID

def get_deterministic_uuid(string_id: str) -> uuid.UUID:
    return uuid.uuid5(NAMESPACE_EXAM_PREP, str(string_id).strip().lower())

class CurriculumImporter:
    def __init__(self, session: Session, file_path: str):
        self.session = session
        self.file_path = file_path
        self.errors = []
        self.stats = {"exams": 0, "subjects": 0, "topics": 0, "skipped": 0}

    def run(self):
        try:
            df = pd.read_excel(self.file_path)
        except Exception as e:
            self.errors.append(f"Failed to read Curriculum Excel: {e}")
            return self.stats, self.errors

        # Standardize column names
        df.columns = [str(c).strip().lower() for c in df.columns]

        # Dynamic column resolution
        e_id = next((c for c in df.columns if "exam" in c and "id" in c), "exam")
        e_nm = next((c for c in df.columns if "exam" in c and "name" in c), "exam")
        s_id = next((c for c in df.columns if "subject" in c and "id" in c), "subject")
        s_nm = next((c for c in df.columns if "subject" in c and "name" in c), "subject")
        t_id = next((c for c in df.columns if "topic" in c and "id" in c and "sub" not in c and "pre" not in c), "topic")
        t_nm = next((c for c in df.columns if "topic" in c and "name" in c and "sub" not in c), "topic")
        
        prereq_col = next((c for c in df.columns if "prerequisite" in c), "prerequisite_id")
        diff_col = next((c for c in df.columns if "difficulty" in c), "difficulty")
        order_col = next((c for c in df.columns if "order" in c), "learning_order")
        weight_col = next((c for c in df.columns if "weightage" in c), "weightage")
        hours_col = next((c for c in df.columns if "hours" in c), "estimated_hours")
        desc_col = next((c for c in df.columns if "description" in c), "description")

        required = [e_id, s_id, t_id]
        missing = [c for c in required if c not in df.columns]
        if missing:
            self.errors.append(f"Missing required columns in Curriculum: {missing}")
            return self.stats, self.errors

        # Process Exams
        exams_df = df[[e_id, e_nm]].dropna(subset=[e_id]).drop_duplicates(subset=[e_id])
        for _, row in exams_df.iterrows():
            eid = str(row[e_id])
            duid = get_deterministic_uuid(eid)  # uuid.UUID object
            if not self.session.query(Exam).filter_by(id=duid).first():
                self.session.add(Exam(id=duid, code=eid, name=str(row.get(e_nm, "Unnamed")), description=f"Imported ID: {eid}"))
                self.stats["exams"] += 1
        self.session.commit()

        # Process Subjects
        subs_df = df[[e_id, s_id, s_nm]].dropna(subset=[e_id, s_id]).drop_duplicates(subset=[s_id])
        for _, row in subs_df.iterrows():
            eid = str(row[e_id])
            sid = str(row[s_id])
            duid_exam = get_deterministic_uuid(eid)
            duid_sub = get_deterministic_uuid(sid)
            if not self.session.query(Subject).filter_by(id=duid_sub).first():
                self.session.add(Subject(id=duid_sub, exam_id=duid_exam, name=str(row.get(s_nm, "Unnamed"))))
                self.stats["subjects"] += 1
        self.session.commit()

        # Process Topics - Pass 1 (without prerequisites)
        tops_df = df.dropna(subset=[s_id, t_id]).drop_duplicates(subset=[t_id])
        for _, row in tops_df.iterrows():
            sid = str(row[s_id])
            tid = str(row[t_id])
            duid_sub = get_deterministic_uuid(sid)
            duid_top = get_deterministic_uuid(tid)
            
            topic = self.session.query(Topic).filter_by(id=duid_top).first()
            if not topic:
                topic = Topic(id=duid_top, subject_id=duid_sub, name=str(row.get(t_nm, "Unnamed")))
                self.session.add(topic)
                self.stats["topics"] += 1
            
            # Update generic fields
            topic.learning_order = int(row.get(order_col, 1)) if pd.notna(row.get(order_col)) else 1
            topic.difficulty = str(row.get(diff_col)) if pd.notna(row.get(diff_col)) else None
            topic.weightage = str(row.get(weight_col)) if pd.notna(row.get(weight_col)) else None
            topic.estimated_hours = float(row.get(hours_col)) if pd.notna(row.get(hours_col)) else None
            topic.description = str(row.get(desc_col)) if pd.notna(row.get(desc_col)) else None
        
        self.session.commit()

        # Process Topics - Pass 2 (with prerequisites)
        if prereq_col in df.columns:
            for _, row in tops_df.iterrows():
                tid = str(row[t_id])
                prereq_val = row.get(prereq_col)
                if pd.notna(prereq_val) and str(prereq_val).strip() != "":
                    duid_top = get_deterministic_uuid(tid)
                    duid_prereq = get_deterministic_uuid(str(prereq_val))
                    
                    topic = self.session.query(Topic).filter_by(id=duid_top).first()
                    if topic:
                        topic.prerequisite_id = duid_prereq
            
            self.session.commit()

        return self.stats, self.errors
