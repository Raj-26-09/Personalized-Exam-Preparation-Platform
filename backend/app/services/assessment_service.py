from sqlalchemy.orm import Session
from fastapi import HTTPException
import uuid
from datetime import datetime, timezone

from app.models.student import Student
from app.models.topic import Topic
from app.models.resource import Resource
from app.models.assessment import AssessmentSession, AssessmentMessage
from app.schemas.assessment import AssessmentMessageDTO
from app.services.llm_service import LLMService

class AssessmentService:
    def __init__(self):
        self.llm_service = LLMService()

    def start_assessment(self, db: Session, student_id: uuid.UUID, topic_id: uuid.UUID):
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            raise HTTPException(status_code=404, detail="Topic not found")

        # Create session
        session = AssessmentSession(
            student_id=student_id,
            topic_id=topic_id,
            status="in_progress"
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        # Call LLM for first turn
        turn_result = self.llm_service.generate_turn(
            topic_name=topic.name,
            ai_context=topic.ai_context or "Standard computer science topic.",
            chat_history=[]
        )

        # Save AI's opening message
        message = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=turn_result.next_question or "Let's begin. What do you know about this topic?",
            turn_number=1
        )
        db.add(message)
        db.commit()
        db.refresh(message)
        
        msg_dto = AssessmentMessageDTO.model_validate(message)

        return {
            "session_id": session.id,
            "topic_id": topic.id,
            "initial_message": msg_dto
        }

    def submit_answer(self, db: Session, session_id: uuid.UUID, student_answer: str):
        session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        if session.status == "completed":
            raise HTTPException(status_code=400, detail="Session is already completed")
            
        topic = db.query(Topic).filter(Topic.id == session.topic_id).first()

        # Get history to determine turn number
        history = db.query(AssessmentMessage).filter(AssessmentMessage.session_id == session_id).order_by(AssessmentMessage.turn_number).all()
        current_turn = len(history) + 1

        # Save student message
        student_msg = AssessmentMessage(
            session_id=session.id,
            sender="student",
            content=student_answer,
            turn_number=current_turn
        )
        db.add(student_msg)
        db.commit()
        
        # Build chat history for LLM
        chat_history = [{"sender": msg.sender, "content": msg.content} for msg in history]
        chat_history.append({"sender": "student", "content": student_answer})

        # Call LLM
        turn_result = self.llm_service.generate_turn(
            topic_name=topic.name,
            ai_context=topic.ai_context or "Standard computer science topic.",
            chat_history=chat_history
        )
        
        # Handle completion
        if turn_result.is_complete:
            session.status = "completed"
            session.completed_at = datetime.utcnow()
            session.predicted_level = turn_result.evaluated_level or "Intermediate"
            
            ai_content = turn_result.feedback or f"Assessment complete. Evaluated level: {session.predicted_level}"
        else:
            ai_content = f"{turn_result.feedback}\n\n{turn_result.next_question}" if turn_result.feedback else turn_result.next_question
            
        # Save AI message
        ai_msg = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=ai_content,
            turn_number=current_turn + 1
        )
        db.add(ai_msg)
        db.commit()
        db.refresh(ai_msg)
        
        ai_msg_dto = AssessmentMessageDTO.model_validate(ai_msg)

        return {
            "session_id": session.id,
            "ai_response": ai_msg_dto,
            "is_complete": turn_result.is_complete
        }

    def get_results(self, db: Session, session_id: uuid.UUID):
        session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
            
        history = db.query(AssessmentMessage).filter(AssessmentMessage.session_id == session_id).order_by(AssessmentMessage.turn_number).all()
        transcript = [AssessmentMessageDTO.model_validate(msg) for msg in history]
        
        resources = []
        if session.status == "completed" and session.predicted_level:
            # Map resources
            db_resources = db.query(Resource)\
                .filter(Resource.topic_id == session.topic_id)\
                .filter(Resource.level == session.predicted_level)\
                .filter(Resource.is_active == True)\
                .order_by(Resource.recommendation_priority.desc())\
                .all()
                
            if not db_resources:
                db_resources = db.query(Resource)\
                    .filter(Resource.topic_id == session.topic_id)\
                    .filter(Resource.is_active == True)\
                    .order_by(Resource.recommendation_priority.desc())\
                    .all()

            for res in db_resources:
                resources.append({
                    "id": res.id,
                    "resource_name": res.resource_name,
                    "platform": res.platform,
                    "resource_type": res.resource_type,
                    "url": res.url,
                    "level": res.level,
                    "recommendation_priority": res.recommendation_priority
                })

        return {
            "session_id": session.id,
            "topic_id": session.topic_id,
            "status": session.status,
            "predicted_level": session.predicted_level,
            "completed_at": session.completed_at,
            "transcript": transcript,
            "recommended_resources": resources
        }

    # ── Dynamic Multi-Topic Diagnostic Assessment (Onboarding Flow) ──────────

    MIN_DIAGNOSTIC_QUESTIONS = 3
    MAX_DIAGNOSTIC_QUESTIONS = 10
    CONFIDENCE_THRESHOLD = 0.75

    def _calculate_diagnostic_prediction(self, responses: list[dict]) -> tuple[str, float, int]:
        """Calculates deterministic category, confidence score, and normalized readiness score from responses."""
        if not responses:
            return "INTERMEDIATE", 0.0, 50

        scores = [r["score"] for r in responses]
        n = len(scores)
        avg_score = sum(scores) / n

        # Category Determination
        if avg_score >= 4.0:
            category = "ADVANCED"
        elif avg_score >= 2.6:
            category = "INTERMEDIATE"
        else:
            category = "BEGINNER"

        # Statistical Consistency (Variance & Standard Deviation)
        variance = sum((s - avg_score) ** 2 for s in scores) / n
        std_dev = variance ** 0.5
        consistency = max(0.0, 1.0 - (std_dev / 2.0))

        # Category Boundary Distance
        if category == "ADVANCED":
            boundary_dist = max(0.0, min(1.0, (avg_score - 3.8) / 1.2))
        elif category == "BEGINNER":
            boundary_dist = max(0.0, min(1.0, (2.8 - avg_score) / 1.8))
        else:
            boundary_dist = max(0.0, 1.0 - (abs(avg_score - 3.3) / 0.8))

        # Sample Volume Weight (scales confidence reliably between 3 and 6 questions)
        volume_weight = min(1.0, 0.6 + 0.4 * (n / 5.0))
        raw_confidence = (consistency * 0.55 + boundary_dist * 0.45) * volume_weight
        confidence = min(1.0, max(0.05, raw_confidence))

        normalized_score = int(min(100, max(20, (avg_score / 5.0) * 100)))
        return category, confidence, normalized_score

    def create_diagnostic_session(self, db: Session, student_id: uuid.UUID, exam_id: str | None, topic_ids: list[str]):
        """Generates dynamic diagnostic questions via Gemini from selected topics and initializes session."""
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        # Parse topic UUIDs
        parsed_uuids = []
        for tid in topic_ids:
            try:
                parsed_uuids.append(uuid.UUID(str(tid)))
            except (ValueError, TypeError):
                continue

        # Load topics from PostgreSQL
        db_topics = []
        if parsed_uuids:
            db_topics = db.query(Topic).filter(Topic.id.in_(parsed_uuids)).all()
        
        # Fallback if specific topic UUIDs were not found
        if not db_topics:
            db_topics = db.query(Topic).limit(6).all()

        if not db_topics:
            raise HTTPException(status_code=400, detail="No valid curriculum topics found for diagnostic generation.")

        exam_name = student.selected_exam or "GATE CSE 2026"
        topics_info = [
            {
                "topic_id": str(t.id),
                "topic_name": t.name,
                "subject_name": t.subject.name if t.subject else "Computer Science",
                "ai_context": t.ai_context or t.description or "Standard exam syllabus topic",
                "difficulty": t.difficulty or "medium"
            }
            for t in db_topics
        ]

        # Call Gemini to generate structured diagnostic questions (capped at MAX_DIAGNOSTIC_QUESTIONS)
        quiz = self.llm_service.generate_diagnostic_quiz(exam_name, topics_info)

        # Standard 5-tier familiarity options
        standard_options = [
            {"label": "I know this well — can solve complex & numerical problems", "value": "expert", "score": 5},
            {"label": "I understand the core concepts & standard problems", "value": "strong", "score": 4},
            {"label": "I have basic knowledge but need more practice", "value": "basic", "score": 3},
            {"label": "I know basic definitions but not confident", "value": "limited", "score": 2},
            {"label": "I haven't studied this topic yet", "value": "none", "score": 1}
        ]

        formatted_questions = []
        for q in quiz.questions[:self.MAX_DIAGNOSTIC_QUESTIONS]:
            formatted_questions.append({
                "id": q.id,
                "topic_id": q.topic_id,
                "topic_name": q.topic_name,
                "subject_name": q.subject_name,
                "question": q.question,
                "difficulty": q.difficulty,
                "options": standard_options
            })

        primary_topic_id = db_topics[0].id

        # Create session record in PostgreSQL
        session = AssessmentSession(
            student_id=student_id,
            topic_id=primary_topic_id,
            status="in_progress"
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        opening_text = f"Welcome {student.full_name.split(' ')[0]}! I've reviewed your chosen subjects and prepared a tailored diagnostic assessment for {exam_name}. Let's begin."
        first_q = formatted_questions[0]

        initial_msg = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=opening_text,
            turn_number=1,
            metadata_json={
                "type": "diagnostic_init",
                "quiz_questions": formatted_questions,
                "current_question_index": 0,
                "responses": []
            }
        )
        db.add(initial_msg)
        db.commit()
        db.refresh(initial_msg)

        return {
            "session_id": session.id,
            "total_questions": len(formatted_questions),
            "current_question_index": 0,
            "initial_message": {
                "id": str(initial_msg.id),
                "sender": "ai",
                "content": opening_text,
                "created_at": initial_msg.created_at.isoformat() if hasattr(initial_msg, "created_at") else datetime.now(timezone.utc).isoformat()
            },
            "question": first_q
        }

    def submit_diagnostic_answer(
        self,
        db: Session,
        session_id: uuid.UUID,
        student_id: uuid.UUID,
        question_id: str,
        knowledge_level: str,
        knowledge_label: str
    ):
        """Processes a single self-assessment answer turn with guaranteed termination and confidence checks."""
        from sqlalchemy.orm.attributes import flag_modified

        session = db.query(AssessmentSession).filter(AssessmentSession.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Assessment session not found")

        if session.student_id != student_id:
            raise HTTPException(status_code=403, detail="Forbidden: Session does not belong to current student")

        # ── Safe Return if already completed ─────────────────────────────────
        if session.status == "completed":
            cat = session.predicted_level or "Intermediate"
            return {
                "assessment_complete": True,
                "completed": True,
                "predicted_category": cat.upper(),
                "confidence_score": 1.0,
                "questions_answered": self.MAX_DIAGNOSTIC_QUESTIONS,
                "progress_percentage": 100,
                "ai_message": {
                    "id": str(uuid.uuid4()),
                    "sender": "ai",
                    "content": f"Assessment complete! Your preparation profile is evaluated as {cat.upper()}.",
                    "created_at": datetime.now(timezone.utc).isoformat()
                },
                "next_question": None,
                "result": {
                    "category": cat.upper(),
                    "score": 70,
                    "description": "Your diagnostic assessment is complete.",
                    "strengths": ["Curriculum Subjects"],
                    "priority_focus": ["High-Yield Topics"],
                    "recommended_resources": []
                }
            }

        # 1. Retrieve session initial metadata containing the question queue & history
        init_msg = db.query(AssessmentMessage)\
            .filter(AssessmentMessage.session_id == session_id)\
            .order_by(AssessmentMessage.turn_number.asc())\
            .first()

        metadata = dict(init_msg.metadata_json or {}) if init_msg else {}
        quiz_questions = metadata.get("quiz_questions", [])
        current_idx = metadata.get("current_question_index", 0)
        responses = list(metadata.get("responses", []))

        # 2. Score mapping
        score_map = {"expert": 5, "strong": 4, "basic": 3, "limited": 2, "none": 1}
        score = score_map.get(knowledge_level.lower(), 3)

        # 3. Get current question details
        current_q = quiz_questions[current_idx] if current_idx < len(quiz_questions) else {}

        # 4. Record student response in history
        response_record = {
            "question_id": question_id,
            "topic_id": current_q.get("topic_id"),
            "topic_name": current_q.get("topic_name"),
            "subject_name": current_q.get("subject_name"),
            "knowledge_level": knowledge_level,
            "knowledge_label": knowledge_label,
            "score": score
        }
        responses.append(response_record)

        # 5. Save student message turn in DB
        history_count = db.query(AssessmentMessage).filter(AssessmentMessage.session_id == session_id).count()
        student_msg = AssessmentMessage(
            session_id=session.id,
            sender="student",
            content=knowledge_label,
            turn_number=history_count + 1,
            metadata_json={"knowledge_level": knowledge_level, "score": score}
        )
        db.add(student_msg)

        # 6. Calculate prediction & cumulative confidence
        questions_answered = len(responses)
        category, confidence, normalized_score = self._calculate_diagnostic_prediction(responses)

        # 7. Guaranteed Termination Checks
        should_stop_early = (questions_answered >= self.MIN_DIAGNOSTIC_QUESTIONS and confidence >= self.CONFIDENCE_THRESHOLD)
        should_force_stop = (questions_answered >= self.MAX_DIAGNOSTIC_QUESTIONS or (current_idx + 1) >= len(quiz_questions))
        should_finalize = should_stop_early or should_force_stop

        # Logging for debugging
        print(f"[DIAGNOSTIC] session_id={session_id} questions_answered={questions_answered} predicted_category={category} confidence={confidence:.2f} should_continue={not should_finalize} assessment_complete={should_finalize} (early={should_stop_early}, force={should_force_stop})")

        if not should_finalize:
            # Advance to Next Question
            next_idx = current_idx + 1
            next_q = quiz_questions[next_idx]

            metadata["current_question_index"] = next_idx
            metadata["responses"] = responses
            if init_msg:
                init_msg.metadata_json = metadata
                flag_modified(init_msg, "metadata_json")
                db.add(init_msg)

            next_sub = next_q.get("subject_name", "the next area")
            if score >= 4:
                ai_reply_text = f"Great foundation in that concept! Now let's test your familiarity with {next_sub}."
            elif score <= 2:
                ai_reply_text = f"Got it. We will reinforce that area. Next, let's explore {next_sub}."
            else:
                ai_reply_text = f"Understood. Moving forward to our next focus area in {next_sub}."

            ai_msg = AssessmentMessage(
                session_id=session.id,
                sender="ai",
                content=ai_reply_text,
                turn_number=history_count + 2,
                metadata_json={"next_question_id": next_q.get("id")}
            )
            db.add(ai_msg)
            db.commit()
            db.refresh(ai_msg)

            progress_pct = min(95, int((questions_answered / min(self.MAX_DIAGNOSTIC_QUESTIONS, len(quiz_questions))) * 100))

            return {
                "assessment_complete": False,
                "completed": False,
                "predicted_category": category,
                "confidence_score": round(confidence, 2),
                "questions_answered": questions_answered,
                "progress_percentage": progress_pct,
                "ai_message": {
                    "id": str(ai_msg.id),
                    "sender": "ai",
                    "content": ai_reply_text,
                    "created_at": datetime.now(timezone.utc).isoformat()
                },
                "next_question": next_q,
                "result": None
            }

        # ── 8. FINALIZE ASSESSMENT (Guaranteed Termination) ───────────────────
        if category == "ADVANCED":
            desc = "You have demonstrated strong mastery across core concepts with high problem-solving readiness. Focus on speed drills, mock exams, and advanced numerical optimizations."
        elif category == "INTERMEDIATE":
            desc = "You have a solid conceptual foundation in standard curriculum modules. Prioritize high-yield numerical problem solving and revise weak subtopics to accelerate your score."
        else:
            desc = "You are starting your foundational preparation journey. We have structured step-by-step video lectures and guided concept notes to build your core strengths."

        strengths = [r["topic_name"] for r in responses if r.get("topic_name") and r["score"] >= 4]
        priority_focus = [r["topic_name"] for r in responses if r.get("topic_name") and r["score"] <= 2]

        if not strengths:
            strengths = [responses[0]["topic_name"]] if (responses and responses[0].get("topic_name")) else ["Computer Science Fundamentals"]
        if not priority_focus:
            priority_focus = [responses[-1]["topic_name"]] if (responses and responses[-1].get("topic_name")) else ["High Weightage Topics"]

        # Finalize main assessment session
        session.status = "completed"
        session.predicted_level = category.capitalize()
        session.completed_at = datetime.now(timezone.utc)

        metadata["responses"] = responses
        if init_msg:
            init_msg.metadata_json = metadata
            flag_modified(init_msg, "metadata_json")
            db.add(init_msg)

        # Update student profile
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            student.degree = category

        # Record individual topic-level assessment sessions for RecommendationEngine
        for r in responses:
            t_id_raw = r.get("topic_id")
            if not t_id_raw:
                continue
            try:
                t_uuid = uuid.UUID(str(t_id_raw))
                r_level = "Advanced" if r["score"] >= 4 else ("Beginner" if r["score"] <= 2 else "Intermediate")
                existing_topic_session = db.query(AssessmentSession)\
                    .filter(AssessmentSession.student_id == student_id, AssessmentSession.topic_id == t_uuid)\
                    .first()
                if not existing_topic_session:
                    new_ts = AssessmentSession(
                        student_id=student_id,
                        topic_id=t_uuid,
                        status="completed",
                        predicted_level=r_level,
                        completed_at=datetime.now(timezone.utc)
                    )
                    db.add(new_ts)
                else:
                    existing_topic_session.predicted_level = r_level
                    existing_topic_session.status = "completed"
                    existing_topic_session.completed_at = datetime.now(timezone.utc)
            except Exception:
                continue

        # Fetch curated learning resources
        topic_uuids = []
        for r in responses:
            if r.get("topic_id"):
                try:
                    topic_uuids.append(uuid.UUID(str(r.get("topic_id"))))
                except Exception:
                    pass

        db_resources = db.query(Resource)\
            .filter(Resource.topic_id.in_(topic_uuids))\
            .filter(Resource.is_active == True)\
            .order_by(Resource.recommendation_priority.desc())\
            .limit(4)\
            .all()

        recommended_resources = [
            {
                "id": str(res.id),
                "resource_name": res.resource_name,
                "platform": res.platform,
                "resource_type": res.resource_type,
                "url": res.url,
                "level": res.level,
                "recommendation_priority": res.recommendation_priority
            }
            for res in db_resources
        ]

        final_ai_text = f"Assessment complete! I've analyzed your responses across all selected topics. Your preparation profile is evaluated as {category} ({normalized_score}% readiness). Your personalized study plan and roadmap are now generated."

        final_msg = AssessmentMessage(
            session_id=session.id,
            sender="ai",
            content=final_ai_text,
            turn_number=history_count + 2,
            metadata_json={"type": "diagnostic_complete", "category": category, "score": normalized_score}
        )
        db.add(final_msg)
        db.commit()
        db.refresh(session)

        return {
            "assessment_complete": True,
            "completed": True,
            "predicted_category": category,
            "confidence_score": round(confidence, 2),
            "questions_answered": questions_answered,
            "progress_percentage": 100,
            "ai_message": {
                "id": str(final_msg.id),
                "sender": "ai",
                "content": final_ai_text,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            "next_question": None,
            "result": {
                "category": category,
                "score": normalized_score,
                "description": desc,
                "strengths": strengths[:3],
                "priority_focus": priority_focus[:3],
                "recommended_resources": recommended_resources
            }
        }


