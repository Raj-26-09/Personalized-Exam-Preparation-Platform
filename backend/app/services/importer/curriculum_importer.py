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

def extract_str(row, col_name: str, default: str = "") -> str:
    if col_name not in row:
        return default
    val = row[col_name]
    if isinstance(val, pd.Series):
        val = val.iloc[0]
    if pd.isna(val):
        return default
    s = str(val).strip()
    return s if s else default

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
        e_id = next((c for c in df.columns if "exam" in c and ("id" in c or "code" in c)), None)
        if not e_id:
            e_id = next((c for c in df.columns if "exam" in c), "exam")
        e_nm = next((c for c in df.columns if "exam" in c and ("name" in c or "title" in c)), e_id)

        s_id = next((c for c in df.columns if "subject" in c and ("id" in c or "code" in c)), None)
        if not s_id:
            s_id = next((c for c in df.columns if "subject" in c), "subject")
        s_nm = next((c for c in df.columns if "subject" in c and ("name" in c or "title" in c)), s_id)

        t_id = next((c for c in df.columns if "topic" in c and "id" in c and "sub" not in c and "pre" not in c), None)
        if not t_id:
            t_id = next((c for c in df.columns if "topic" in c and "sub" not in c and "pre" not in c), "topic")
        t_nm = next((c for c in df.columns if "topic" in c and ("name" in c or "title" in c) and "sub" not in c), t_id)

        prereq_col = next((c for c in df.columns if "prerequisite" in c), "prerequisite")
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
        exam_cols = list(set([e_id, e_nm]))
        exams_df = df[exam_cols].dropna(subset=[e_id]).drop_duplicates(subset=[e_id])
        for _, row in exams_df.iterrows():
            eid = extract_str(row, e_id, "GATE CSE")
            ename = extract_str(row, e_nm, eid)
            duid = get_deterministic_uuid(eid)
            
            exam = self.session.query(Exam).filter_by(id=duid).first()
            if not exam:
                exam = Exam(
                    id=duid,
                    code=eid,
                    name=ename,
                    description=f"Graduate Aptitude Test in Engineering ({ename})"
                )
                self.session.add(exam)
                self.stats["exams"] += 1
            else:
                exam.code = eid
                exam.name = ename
                exam.description = f"Graduate Aptitude Test in Engineering ({ename})"
        self.session.commit()

        # Process Subjects
        sub_cols = list(set([e_id, s_id, s_nm]))
        subs_df = df[sub_cols].dropna(subset=[e_id, s_id]).drop_duplicates(subset=[s_id])
        for _, row in subs_df.iterrows():
            eid = extract_str(row, e_id, "GATE CSE")
            sid = extract_str(row, s_id)
            sname = extract_str(row, s_nm, sid)
            duid_exam = get_deterministic_uuid(eid)
            duid_sub = get_deterministic_uuid(sid)

            sub = self.session.query(Subject).filter_by(id=duid_sub).first()
            if not sub:
                sub = Subject(id=duid_sub, exam_id=duid_exam, name=sname)
                self.session.add(sub)
                self.stats["subjects"] += 1
            else:
                sub.exam_id = duid_exam
                sub.name = sname
        self.session.commit()

        # Process Topics - Pass 1 (without prerequisites)
        top_cols = list(set([s_id, t_id, t_nm] + [c for c in [order_col, diff_col, weight_col, hours_col, desc_col] if c in df.columns]))
        tops_df = df[top_cols].dropna(subset=[s_id, t_id]).drop_duplicates(subset=[t_id])
        for _, row in tops_df.iterrows():
            sid = extract_str(row, s_id)
            tid = extract_str(row, t_id)
            tname = extract_str(row, t_nm, tid)
            duid_sub = get_deterministic_uuid(sid)
            duid_top = get_deterministic_uuid(tid)
            
            topic = self.session.query(Topic).filter_by(id=duid_top).first()
            if not topic:
                topic = Topic(id=duid_top, subject_id=duid_sub, name=tname)
                self.session.add(topic)
                self.stats["topics"] += 1
            else:
                topic.subject_id = duid_sub
                topic.name = tname
            
            # Update generic fields
            order_val = row.get(order_col)
            if isinstance(order_val, pd.Series):
                order_val = order_val.iloc[0]
            topic.learning_order = int(order_val) if pd.notna(order_val) else 1

            diff_val = extract_str(row, diff_col)
            topic.difficulty = diff_val if diff_val else None

            weight_val = extract_str(row, weight_col)
            topic.weightage = weight_val if weight_val else None

            hours_val = row.get(hours_col)
            if isinstance(hours_val, pd.Series):
                hours_val = hours_val.iloc[0]
            topic.estimated_hours = float(hours_val) if pd.notna(hours_val) else None

            desc_val = extract_str(row, desc_col)
            topic.description = desc_val if desc_val else None
        
        self.session.commit()

        # Process Topics - Pass 2 (with prerequisites)
        if prereq_col in df.columns:
            for _, row in tops_df.iterrows():
                tid = extract_str(row, t_id)
                prereq_val = extract_str(row, prereq_col)
                if prereq_val and prereq_val.lower() != "none":
                    duid_top = get_deterministic_uuid(tid)
                    duid_prereq = get_deterministic_uuid(prereq_val)
                    
                    topic = self.session.query(Topic).filter_by(id=duid_top).first()
                    if topic:
                        topic.prerequisite_id = duid_prereq
            
            self.session.commit()

        return self.stats, self.errors
