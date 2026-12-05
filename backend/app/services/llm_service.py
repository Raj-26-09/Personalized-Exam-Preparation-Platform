import os
import json
from pydantic import BaseModel, Field
from typing import Optional, List

try:
    from google import genai
    from google.genai import types
    HAS_GENAI = True
except ImportError:
    genai = None
    types = None
    HAS_GENAI = False

class AssessmentTurnResult(BaseModel):
    next_question: Optional[str] = Field(description="The next question to ask the student. Null if the assessment is complete.")
    is_complete: bool = Field(description="True if the assessment has gathered enough evidence to determine the student's level, False otherwise.")
    evaluated_level: Optional[str] = Field(description="The evaluated level of the student ('Beginner', 'Intermediate', 'Advanced'). Must be provided if is_complete is True.")
    feedback: Optional[str] = Field(description="Brief feedback on the student's previous answer.")

class LLMDiagnosticQuestion(BaseModel):
    id: str = Field(description="Unique question identifier, e.g. q1, q2")
    topic_id: str = Field(description="The ID of the topic being assessed")
    topic_name: str = Field(description="Name of the topic")
    subject_name: str = Field(description="Name of the parent subject")
    question: str = Field(description="Conversational diagnostic question measuring practical student familiarity")
    difficulty: str = Field(description="'easy', 'medium', or 'hard'")

class LLMDiagnosticQuiz(BaseModel):
    overview: str = Field(description="Brief encouraging overview of the diagnostic test")
    questions: List[LLMDiagnosticQuestion] = Field(description="List of 6 to 10 diagnostic questions covering the chosen topics")

class LLMGeneratedPracticeQuestion(BaseModel):
    question_text: str = Field(description="The complete GATE CSE style question text including any problem parameters")
    options: List[str] = Field(description="List of exactly 4 distinct answer choices")
    answer: str = Field(description="The exact text of the correct option matching one of the 4 items in options")
    difficulty: str = Field(description="'Easy', 'Medium', or 'Hard'")
    source: str = Field(description="Source citation, e.g. 'AI Adaptive Practice (GATE CSE)'")
    explanation: str = Field(description="Structured explanation with Concept, Step-by-Step Breakdown, and Conclusion")

class LLMService:
    def __init__(self):
        self.api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("LLM_API_KEY")
        # Initialize client only if key and library are present
        self.client = genai.Client(api_key=self.api_key) if (HAS_GENAI and genai and self.api_key) else None
        self.model_name = os.environ.get("LLM_MODEL", "gemini-2.5-flash")

    def _build_system_instruction(self, topic_name: str, ai_context: str) -> str:
        return f"""You are an expert computer science tutor conducting a diagnostic assessment for GATE CSE preparation.
The student is being assessed on the topic: {topic_name}.
Here is the bounding context for this topic:
{ai_context}

Your goal is to evaluate if the student is a 'Beginner', 'Intermediate', or 'Advanced' in this topic.
- Start with a foundational conceptual question.
- Based on their answer, ask a follow-up to probe deeper or clarify misunderstandings.
- Do not ask more than 3-4 questions total.
- Once you have enough evidence, mark the assessment as complete and provide the evaluated level.

You must respond with valid JSON matching the required schema."""

    def generate_turn(self, topic_name: str, ai_context: str, chat_history: List[dict]) -> AssessmentTurnResult:
        """
        chat_history format: [{"sender": "ai"|"student", "content": "..."}]
        """
        if not self.client:
            # Fallback mock engine when LLM API key is not set
            student_turns = [m for m in chat_history if m.get("sender") == "student"]
            turn_count = len(student_turns)
            if turn_count == 0:
                return AssessmentTurnResult(
                    next_question=f"Welcome to the diagnostic assessment for {topic_name}. Could you explain the fundamental concepts of {topic_name}?",
                    is_complete=False,
                    evaluated_level=None,
                    feedback=None
                )
            elif turn_count >= 2:
                # Determine evaluated level based on response length heuristic
                last_answer = student_turns[-1]["content"] if student_turns else ""
                level = "Advanced" if len(last_answer) > 40 else "Intermediate"
                return AssessmentTurnResult(
                    next_question=None,
                    is_complete=True,
                    evaluated_level=level,
                    feedback=f"Diagnostic complete! Your evaluated proficiency level for {topic_name} is {level}."
                )
            else:
                return AssessmentTurnResult(
                    next_question=f"Understood. How would you solve a scenario involving edge cases or performance bottlenecks in {topic_name}?",
                    is_complete=False,
                    evaluated_level=None,
                    feedback="Good start. Let's delve deeper into practical application."
                )

        system_instruction = self._build_system_instruction(topic_name, ai_context)
        
        contents = []
        for msg in chat_history:
            role = "user" if msg["sender"] == "student" else "model"
            contents.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=msg["content"])]
                )
            )

        if not contents:
            contents.append(
                types.Content(
                    role="user",
                    parts=[types.Part.from_text(text="Please start the assessment.")]
                )
            )

        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=AssessmentTurnResult,
            temperature=0.2
        )

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=contents,
                config=config
            )
            result_dict = json.loads(response.text)
            return AssessmentTurnResult(**result_dict)
        except Exception:
            student_turns = [m for m in chat_history if m.get("sender") == "student"]
            if len(student_turns) >= 2:
                return AssessmentTurnResult(
                    next_question=None,
                    is_complete=True,
                    evaluated_level="Intermediate",
                    feedback="Assessment completed."
                )
            return AssessmentTurnResult(
                next_question=f"Could you elaborate further on {topic_name}?",
                is_complete=False,
                evaluated_level=None,
                feedback="Response processed."
            )

    def generate_diagnostic_quiz(self, exam_name: str, topics_info: List[dict]) -> LLMDiagnosticQuiz:
        """
        Dynamically generates a 6-10 question diagnostic quiz covering selected topics.
        topics_info: list of dicts with keys (topic_id, topic_name, subject_name, ai_context, difficulty)
        """
        if not self.client:
            return self._build_fallback_quiz(exam_name, topics_info)

        topics_prompt_lines = []
        for i, t in enumerate(topics_info, 1):
            topics_prompt_lines.append(
                f"{i}. Topic ID: {t.get('topic_id')} | Name: '{t.get('topic_name')}' | Subject: '{t.get('subject_name')}' | Difficulty: {t.get('difficulty', 'medium')} | Context: {t.get('ai_context', '')}"
            )
        topics_text = "\n".join(topics_prompt_lines)

        system_instruction = f"""You are an expert diagnostic assessment evaluator for competitive exams ({exam_name}).
The student has selected the following curriculum topics to test their preparation baseline:
{topics_text}

TASK:
Generate a diagnostic assessment quiz containing between 6 and 10 questions total.
Requirements:
1. Each question must evaluate the student's practical familiarity and conceptual comfort with a selected topic (e.g. "How comfortable are you calculating Round Robin and SRTF turnaround times in Operating Systems?", "What is your confidence level in finding candidate keys and 3NF/BCNF violations?").
2. DO NOT write multiple choice options (A/B/C/D). These questions are prompts for student self-assessment.
3. Distribute questions evenly across the provided topics. Ensure every provided topic has at least 1 question.
4. Keep the questions focused, natural, and grounded in the syllabus context.
5. Return structured JSON matching the LLMDiagnosticQuiz schema."""

        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=LLMDiagnosticQuiz,
            temperature=0.2
        )

        try:
            prompt_content = types.Content(
                role="user",
                parts=[types.Part.from_text(text=f"Generate the diagnostic assessment quiz for {exam_name}.")]
            )
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=[prompt_content],
                config=config
            )
            result_dict = json.loads(response.text)
            quiz = LLMDiagnosticQuiz(**result_dict)
            if quiz.questions:
                return quiz
            return self._build_fallback_quiz(exam_name, topics_info)
        except Exception:
            return self._build_fallback_quiz(exam_name, topics_info)

    def _build_fallback_quiz(self, exam_name: str, topics_info: List[dict]) -> LLMDiagnosticQuiz:
        """Deterministic fallback question generator if Gemini API key is missing or quota is exceeded."""
        questions = []
        templates = [
            "How comfortable are you with the fundamental concepts and standard calculations of {topic_name}?",
            "What is your confidence level in identifying edge cases and solving numerical problems in {topic_name}?",
            "How well do you understand the core theorems, mechanisms, and practical applications of {topic_name}?",
            "How proficient are you in applying {topic_name} principles to previous year exam problems?"
        ]

        q_idx = 1
        for i, t in enumerate(topics_info):
            t_id = str(t.get("topic_id", f"top_{i}"))
            t_name = t.get("topic_name", "Core Topic")
            s_name = t.get("subject_name", "Computer Science")
            diff = t.get("difficulty", "medium")

            tmpl = templates[(q_idx - 1) % len(templates)]
            q_text = tmpl.format(topic_name=t_name, subject_name=s_name)

            questions.append(
                LLMDiagnosticQuestion(
                    id=f"q{q_idx}",
                    topic_id=t_id,
                    topic_name=t_name,
                    subject_name=s_name,
                    question=q_text,
                    difficulty=diff.lower() if diff else "medium"
                )
            )
            q_idx += 1
            if len(questions) >= 10:
                break

        # If we had fewer than 6 topics, add a secondary deeper question for first few topics
        if len(questions) < 6 and topics_info:
            for t in topics_info:
                if len(questions) >= 6:
                    break
                t_id = str(t.get("topic_id", "top_extra"))
                t_name = t.get("topic_name", "Core Topic")
                s_name = t.get("subject_name", "Computer Science")
                questions.append(
                    LLMDiagnosticQuestion(
                        id=f"q{q_idx}",
                        topic_id=t_id,
                        topic_name=t_name,
                        subject_name=s_name,
                        question=f"How confident are you with advanced optimizations and complex scenarios in {t_name}?",
                        difficulty="hard"
                    )
                )
                q_idx += 1

        return LLMDiagnosticQuiz(
            overview=f"Personalized Diagnostic Assessment for {exam_name}",
            questions=questions
        )

    def generate_practice_question(
        self,
        topic_name: str,
        difficulty: str = "Medium",
        subject_name: Optional[str] = None
    ) -> LLMGeneratedPracticeQuestion:
        """
        Dynamically generates an authentic GATE CSE practice MCQ using Gemini, with structured explanation.
        """
        subject_str = f" in {subject_name}" if subject_name else ""
        system_instruction = f"""You are a senior computer science professor and GATE question setter.
Generate a challenging, authentic GATE CSE examination multiple choice question (MCQ) for the topic: '{topic_name}'{subject_str} at '{difficulty}' difficulty.

CRITICAL REQUIREMENTS:
1. The question must be realistic and test real concepts or numerical calculations expected in the GATE exam.
2. Structure the 'question_text' cleanly with proper markdown:
   - If code is involved (C, Python, SQL, pseudocode), enclose it in standard fenced code blocks (```c ... ```).
   - If multiple statements are provided, list them clearly as 'I. ...', 'II. ...' or 'Statement 1: ...' on separate lines.
   - If tabular data is involved (e.g. process arrival/burst times, routing table, truth table), format it as a markdown table with | pipes.
   - Use bold (**text**) for key terms and inline code (`code`) for variables/identifiers.
3. Provide exactly 4 distinct, plausible answer choices in 'options'. Do NOT prefix options with '(A)' or '(B)' inside the option text strings.
4. The 'answer' field MUST exactly match one of the 4 options verbatim.
5. The 'explanation' field MUST be formatted with clean sections:
   Concept: [1-2 sentences on core principle]
   Step-by-Step Breakdown:
   • Step 1: [Given parameters]
   • Step 2: [Formula/theorem applied]
   • Step 3: [Calculation or logic trace]
   Conclusion: [Why the selected answer is correct]
6. Return strictly valid JSON adhering to the schema."""

        import random
        if self.client:
            config = types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=LLMGeneratedPracticeQuestion,
                temperature=0.3
            )
            try:
                prompt_content = types.Content(
                    role="user",
                    parts=[types.Part.from_text(text=f"Generate a {difficulty} GATE CSE practice question on {topic_name}.")]
                )
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=[prompt_content],
                    config=config
                )
                result_dict = json.loads(response.text)
                if result_dict.get("options"):
                    random.shuffle(result_dict["options"])
                return LLMGeneratedPracticeQuestion(**result_dict)
            except Exception as e:
                print(f"[Warning] Gemini question generation failed, using fallback: {e}")

        # Fallback question generation if Gemini is not accessible
        return self._build_fallback_practice_question(topic_name, difficulty, subject_name)

    def _build_fallback_practice_question(
        self,
        topic_name: str,
        difficulty: str = "Medium",
        subject_name: Optional[str] = None
    ) -> LLMGeneratedPracticeQuestion:
        """
        Dynamically synthesize a parameter-specific, mathematically verified question
        using the procedural simulation engine when Gemini LLM API is unavailable.
        """
        from app.services.question_generator import generate_parameterized_question
        return generate_parameterized_question(topic_name, difficulty, subject_name)

