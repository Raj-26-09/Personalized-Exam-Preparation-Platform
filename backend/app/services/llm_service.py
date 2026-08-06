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
        
        # Convert simple chat_history list to genai.types.Content objects
        contents = []
        for msg in chat_history:
            role = "user" if msg["sender"] == "student" else "model"
            contents.append(
                types.Content(
                    role=role,
                    parts=[types.Part.from_text(text=msg["content"])]
                )
            )

        # If it's the very first turn (empty chat_history), we simulate the user asking to start.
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
        except Exception as e:
            # Fallback if API call or parsing fails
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
