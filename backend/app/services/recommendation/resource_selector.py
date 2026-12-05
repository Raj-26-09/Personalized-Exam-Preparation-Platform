import pandas as pd
from typing import Dict, Optional
import os
import glob
from sqlalchemy.orm import Session
from app.models.resource import Resource

def get_resources_for_topic(topic_id: str, db: Optional[Session] = None) -> Dict[str, Optional[str]]:
    resources = {
        "youtube": None,
        "course": None,
        "article": None
    }

    # 1. Query Database if session is provided
    if db:
        try:
            db_res = db.query(Resource).filter(
                Resource.topic_id == topic_id,
                Resource.is_active == True
            ).all()
            for r in db_res:
                r_type = str(r.resource_type or "").lower()
                r_platform = str(r.platform or "").lower()
                if "youtube" in r_type or "youtube" in r_platform or "video" in r_type:
                    resources["youtube"] = r.url
                elif "course" in r_type:
                    resources["course"] = r.url
                else:
                    resources["article"] = r.url
            if any(resources.values()):
                return resources
        except Exception:
            pass

    # 2. Check Excel files in data/excel as fallback
    excel_files = glob.glob(os.path.join("data", "excel", "*.xlsx"))
    for file_path in excel_files:
        try:
            df = pd.read_excel(file_path)
            if "topic_id" in df.columns:
                topic_row = df[df["topic_id"] == topic_id]
                if not topic_row.empty:
                    row = topic_row.iloc[0]
                    if "youtube_url" in df.columns and not pd.isna(row.get("youtube_url")):
                        resources["youtube"] = str(row["youtube_url"])
                    if "course_url" in df.columns and not pd.isna(row.get("course_url")):
                        resources["course"] = str(row["course_url"])
                    if "article_url" in df.columns and not pd.isna(row.get("article_url")):
                        resources["article"] = str(row["article_url"])
                    if "url" in df.columns and not pd.isna(row.get("url")):
                        resources["course"] = str(row["url"])
                    break
        except Exception:
            continue

    return resources

