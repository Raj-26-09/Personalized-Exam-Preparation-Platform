import pandas as pd
import os
import glob
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.services.recommendation.rules import (
    HOURS_PER_WEAK_TOPIC,
    HOURS_PER_STRONG_TOPIC,
    HOURS_PER_NORMAL_TOPIC
)
from app.services.recommendation.scoring import calculate_priority_score
from app.services.recommendation.resource_selector import get_resources_for_topic
from app.models.topic import Topic

def generate_roadmap(selected_topics: List[str], weak_topics: List[str], strong_topics: List[str], db: Optional[Session] = None) -> List[Dict[str, Any]]:
    roadmap = []

    # 1. Try querying Database if session provided
    if db:
        try:
            query = db.query(Topic)
            all_topics = query.all()
            if selected_topics:
                matched_topics = [
                    t for t in all_topics
                    if str(t.id) in selected_topics or t.name in selected_topics
                ]
                if not matched_topics:
                    matched_topics = all_topics
            else:
                matched_topics = all_topics

            for topic in matched_topics:
                topic_id = str(topic.id)
                topic_name = topic.name
                learning_order = float(topic.learning_order or 0.0)
                try:
                    weightage = float(topic.weightage or 1.0)
                except (ValueError, TypeError):
                    weightage = 1.0

                prerequisite = str(topic.prerequisite_id) if topic.prerequisite_id else ""

                is_weak = topic_id in weak_topics or topic_name in weak_topics
                is_strong = topic_id in strong_topics or topic_name in strong_topics
                is_prereq = bool(prerequisite and prerequisite != "None")

                priority = calculate_priority_score(topic_id, is_weak, is_prereq, weightage)

                base_hours = float(topic.estimated_hours) if getattr(topic, "estimated_hours", None) is not None else None
                if is_weak:
                    est_hours = round(base_hours * 1.5, 1) if base_hours else HOURS_PER_WEAK_TOPIC
                elif is_strong:
                    est_hours = round(base_hours * 0.6, 1) if base_hours else HOURS_PER_STRONG_TOPIC
                else:
                    est_hours = round(base_hours * 1.0, 1) if base_hours else HOURS_PER_NORMAL_TOPIC

                resources = get_resources_for_topic(topic_id, db)

                roadmap.append({
                    "topic_id": topic_id,
                    "topic_name": topic_name,
                    "priority": priority,
                    "estimated_hours": est_hours,
                    "learning_order": learning_order,
                    "resources": resources
                })

            if roadmap:
                roadmap.sort(key=lambda x: (x["learning_order"], -x["priority"]))
                return roadmap
        except Exception:
            pass

    # 2. Fallback: Search Excel files in data/excel
    excel_files = glob.glob(os.path.join("data", "excel", "*.xlsx"))
    for file_path in excel_files:
        try:
            df = pd.read_excel(file_path)
            t_col = next((c for c in df.columns if "topic" in str(c).lower()), None)
            if t_col:
                filtered_df = df.copy()
                if selected_topics:
                    matching = df[df[t_col].astype(str).isin(selected_topics)].copy()
                    if not matching.empty:
                        filtered_df = matching

                unique_topics = filtered_df.drop_duplicates(subset=[t_col])
                for _, row in unique_topics.iterrows():
                    topic_id = str(row[t_col])
                    topic_name = str(row.get("topic_name", row.get("topic", topic_id)))
                    learning_order = float(row.get("learning_order", 0.0) if not pd.isna(row.get("learning_order")) else 0.0)
                    try:
                        weightage = float(row.get("weightage", 1.0) if not pd.isna(row.get("weightage")) else 1.0)
                    except (ValueError, TypeError):
                        weightage = 1.0
                    prerequisite = str(row.get("prerequisite", ""))

                    is_weak = topic_id in weak_topics or topic_name in weak_topics
                    is_strong = topic_id in strong_topics or topic_name in strong_topics
                    is_prereq = bool(prerequisite and str(prerequisite).strip() != 'nan')

                    priority = calculate_priority_score(topic_id, is_weak, is_prereq, weightage)

                    row_est = row.get("estimated_hours")
                    base_hours = float(row_est) if row_est is not None and not pd.isna(row_est) else None
                    if is_weak:
                        est_hours = round(base_hours * 1.5, 1) if base_hours else HOURS_PER_WEAK_TOPIC
                    elif is_strong:
                        est_hours = round(base_hours * 0.6, 1) if base_hours else HOURS_PER_STRONG_TOPIC
                    else:
                        est_hours = round(base_hours * 1.0, 1) if base_hours else HOURS_PER_NORMAL_TOPIC

                    resources = get_resources_for_topic(topic_id, db)

                    roadmap.append({
                        "topic_id": topic_id,
                        "topic_name": topic_name,
                        "priority": priority,
                        "estimated_hours": est_hours,
                        "learning_order": learning_order,
                        "resources": resources
                    })
                break
        except Exception:
            continue

    roadmap.sort(key=lambda x: (x["learning_order"], -x["priority"]))
    return roadmap

