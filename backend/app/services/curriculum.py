from sqlalchemy.orm import Session
from fastapi import HTTPException, status
import uuid
import os
import re
from typing import Optional, List

from app.models.exam import Exam
from app.models.subject import Subject
from app.models.topic import Topic
from app.models.resource import Resource

def _format_file_size(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    elif size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.1f} KB"
    else:
        return f"{size_bytes / (1024 * 1024):.1f} MB"

class CurriculumService:
    def get_exams(self, db: Session):
        return db.query(Exam).all()

    def get_exam(self, db: Session, exam_id: uuid.UUID):
        exam = db.query(Exam).filter(Exam.id == exam_id).first()
        if not exam:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam not found")
        return exam

    def get_subjects_by_exam(self, db: Session, exam_id: uuid.UUID):
        self.get_exam(db, exam_id)  # validates existence
        return db.query(Subject).filter(Subject.exam_id == exam_id).all()

    def get_subject(self, db: Session, subject_id: uuid.UUID):
        subject = db.query(Subject).filter(Subject.id == subject_id).first()
        if not subject:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subject not found")
        return subject

    def get_topics_by_subject(self, db: Session, subject_id: uuid.UUID):
        self.get_subject(db, subject_id)  # validates existence
        return db.query(Topic).filter(Topic.subject_id == subject_id).all()

    def get_topic(self, db: Session, topic_id: uuid.UUID):
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
        return topic

    def get_resources_by_topic(self, db: Session, topic_id: uuid.UUID, active_only: bool = True):
        self.get_topic(db, topic_id)  # validates existence
        query = db.query(Resource).filter(Resource.topic_id == topic_id)
        if active_only:
            query = query.filter(Resource.is_active == True)
        return query.all()

    def get_resource(self, db: Session, resource_id: uuid.UUID, active_only: bool = False):
        resource = db.query(Resource).filter(Resource.id == resource_id).first()
        if not resource:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
        if active_only and not resource.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource is inactive or unavailable")
        return resource

    def get_media_dir(self) -> str:
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        media_dir = os.path.join(base_dir, "media")
        os.makedirs(media_dir, exist_ok=True)
        return media_dir

    def get_resource_file_path(self, resource: Resource) -> Optional[str]:
        if not resource.url or not resource.url.startswith("/media/"):
            return None
        media_dir = self.get_media_dir()
        rel_path = resource.url.replace("/media/", "", 1).replace("/", os.sep)
        full_path = os.path.join(media_dir, rel_path)
        return full_path if os.path.exists(full_path) else None

    def sync_question_papers_from_storage(self, db: Session):
        """
        Dynamically discovers PDF files in backend/media/question_papers/<exam_code>/
        and ensures corresponding Resource records exist in PostgreSQL.
        Automatically updates file sizes and active statuses.
        """
        media_dir = self.get_media_dir()
        qp_dir = os.path.join(media_dir, "question_papers")
        if not os.path.exists(qp_dir):
            os.makedirs(qp_dir, exist_ok=True)
            return

        all_exams = db.query(Exam).all()
        # Map exam folder names to Exam model
        exam_map = {}
        for exam in all_exams:
            sanitized_code = re.sub(r'[^a-zA-Z0-9]+', '_', exam.code.upper()).strip('_')
            exam_map[sanitized_code] = exam
            sanitized_name = re.sub(r'[^a-zA-Z0-9]+', '_', exam.name.upper()).strip('_')
            exam_map[sanitized_name] = exam

        found_urls = set()
        changed = False

        for folder in os.listdir(qp_dir):
            folder_path = os.path.join(qp_dir, folder)
            if not os.path.isdir(folder_path):
                continue

            folder_upper = re.sub(r'[^a-zA-Z0-9]+', '_', folder.upper()).strip('_')
            matched_exam = exam_map.get(folder_upper)
            if not matched_exam:
                for key, ex in exam_map.items():
                    if key in folder_upper or folder_upper in key:
                        matched_exam = ex
                        break

            for file_name in os.listdir(folder_path):
                if not file_name.lower().endswith('.pdf'):
                    continue

                file_path = os.path.join(folder_path, file_name)
                if not os.path.isfile(file_path):
                    continue

                size_bytes = os.path.getsize(file_path)
                size_str = _format_file_size(size_bytes)
                rel_url = f"/media/question_papers/{folder}/{file_name}"
                found_urls.add(rel_url)

                year_match = re.search(r'\b(19\d\d|20\d\d)\b', file_name)
                year = int(year_match.group(1)) if year_match else None

                exam_name = matched_exam.name if matched_exam else "GATE CSE"
                exam_id = matched_exam.id if matched_exam else (all_exams[0].id if all_exams else None)
                res_name = f"{exam_name} {year} Question Paper" if year else f"{exam_name} Question Paper ({file_name})"

                existing = db.query(Resource).filter(Resource.url == rel_url).first()
                if not existing and year and exam_id:
                    existing = db.query(Resource).filter(
                        Resource.exam_id == exam_id,
                        Resource.year == year,
                        Resource.resource_type == "QUESTION_PAPER"
                    ).first()

                if existing:
                    meta_changed = False
                    if existing.file_size != size_str:
                        existing.file_size = size_str
                        meta_changed = True
                    if existing.file_name != file_name:
                        existing.file_name = file_name
                        meta_changed = True
                    if existing.url != rel_url:
                        existing.url = rel_url
                        meta_changed = True
                    if meta_changed:
                        changed = True
                else:
                    new_res = Resource(
                        id=uuid.uuid4(),
                        exam_id=exam_id,
                        topic_id=None,
                        resource_name=res_name,
                        platform="PrepAI",
                        resource_type="QUESTION_PAPER",
                        url=rel_url,
                        year=year,
                        file_name=file_name,
                        file_size=size_str,
                        is_active=True
                    )
                    db.add(new_res)
                    changed = True

        # Deactivate any question papers whose files were removed
        stored_qps = db.query(Resource).filter(
            Resource.resource_type == "QUESTION_PAPER",
            Resource.url.like("/media/question_papers/%")
        ).all()
        for qp in stored_qps:
            if qp.url not in found_urls and qp.is_active:
                qp.is_active = False
                changed = True

        if changed:
            try:
                db.commit()
            except Exception:
                db.rollback()

    def get_all_resources(
        self,
        db: Session,
        limit: int = 100,
        category: Optional[str] = None,
        resource_type: Optional[str] = None,
        exam: Optional[str] = None,
        exam_id: Optional[uuid.UUID] = None,
        active_only: bool = True
    ):
        # Auto-sync filesystem question papers on query
        try:
            self.sync_question_papers_from_storage(db)
        except Exception:
            pass

        cat = (category or resource_type or "").upper()
        if cat in ["PYQ", "PYQS", "QUESTION_PAPER", "QUESTION_PAPERS", "PAPERS"]:
            query = db.query(Resource).filter(
                Resource.resource_type.in_(["QUESTION_PAPER", "PYQ"])
            )
            if active_only:
                query = query.filter(Resource.is_active == True)

            if exam_id:
                query = query.filter(Resource.exam_id == exam_id)
            elif exam:
                clean_exam = exam.replace("_", " ").strip()
                query = query.join(Exam, Resource.exam_id == Exam.id, isouter=True).filter(
                    (Exam.name.ilike(f"%{clean_exam}%")) |
                    (Exam.code.ilike(f"%{clean_exam}%")) |
                    (Resource.resource_name.ilike(f"%{clean_exam}%"))
                )

            # Sort descending by year (latest 10)
            query = query.order_by(Resource.year.desc().nulls_last(), Resource.created_at.desc())
            # For PYQ question papers, return up to 10 (or explicit limit if < 10)
            target_limit = limit if (limit and limit < 10) else 10
            return query.limit(target_limit).all()

        # General resources query
        query = db.query(Resource)
        if active_only:
            query = query.filter(Resource.is_active == True)

        return query.limit(limit).all()
