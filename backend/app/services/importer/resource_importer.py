import uuid
import pandas as pd
from sqlalchemy.orm import Session
import logging
from app.models.topic import Topic
from app.models.resource import Resource

logger = logging.getLogger(__name__)
NAMESPACE_EXAM_PREP = uuid.NAMESPACE_OID

def get_deterministic_uuid(string_id: str) -> uuid.UUID:
    return uuid.uuid5(NAMESPACE_EXAM_PREP, str(string_id).strip().lower())

class ResourceImporter:
    def __init__(self, session: Session, file_path: str):
        self.session = session
        self.file_path = file_path
        self.errors = []
        self.stats = {"resources": 0, "skipped": 0, "updated": 0}

    def run(self):
        try:
            df = pd.read_excel(self.file_path)
        except Exception as e:
            self.errors.append(f"Failed to read Resources Excel: {e}")
            return self.stats, self.errors

        # Standardize column names
        df.columns = [str(c).strip().lower() for c in df.columns]

        t_id = next((c for c in df.columns if "topic" in c and "id" in c), "topic")
        level_col = next((c for c in df.columns if "level" in c), "level")
        name_col = next((c for c in df.columns if "name" in c and "resource" in c), "resource_name")
        platform_col = next((c for c in df.columns if "platform" in c), "platform")
        type_col = next((c for c in df.columns if "type" in c), "resource_type")
        url_col = next((c for c in df.columns if "url" in c or "link" in c), "url")
        priority_col = next((c for c in df.columns if "priority" in c or "recommendation" in c), "recommendation_priority")

        required = [t_id, name_col]
        missing = [c for c in required if c not in df.columns]
        if missing:
            self.errors.append(f"Missing required columns in Resources: {missing}")
            return self.stats, self.errors

        for _, row in df.dropna(subset=[t_id, name_col]).iterrows():
            tid = str(row[t_id])
            duid_top = get_deterministic_uuid(tid)  # uuid.UUID object
            
            # Ensure topic exists
            if not self.session.query(Topic).filter_by(id=duid_top).first():
                self.stats["skipped"] += 1
                self.errors.append(f"Topic {tid} not found for resource {row[name_col]}")
                continue

            r_name = str(row[name_col])
            r_level = str(row.get(level_col)) if pd.notna(row.get(level_col)) else None
            try:
                r_priority = int(row.get(priority_col)) if pd.notna(row.get(priority_col)) else None
            except ValueError:
                r_priority = None

            # Upsert using composite key (topic_id, level, recommendation_priority, resource_name)
            existing = self.session.query(Resource).filter_by(
                topic_id=duid_top,
                level=r_level,
                recommendation_priority=r_priority,
                resource_name=r_name
            ).first()

            r_platform = str(row.get(platform_col)) if pd.notna(row.get(platform_col)) else None
            r_type = str(row.get(type_col)) if pd.notna(row.get(type_col)) else None
            r_url = str(row.get(url_col)) if pd.notna(row.get(url_col)) else None

            if existing:
                existing.platform = r_platform
                existing.resource_type = r_type
                existing.url = r_url
                self.stats["updated"] += 1
            else:
                new_resource = Resource(
                    topic_id=duid_top,
                    level=r_level,
                    resource_name=r_name,
                    platform=r_platform,
                    resource_type=r_type,
                    url=r_url,
                    recommendation_priority=r_priority
                )
                self.session.add(new_resource)
                self.stats["resources"] += 1

        self.session.commit()
        return self.stats, self.errors
