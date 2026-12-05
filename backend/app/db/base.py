# Import all models here so that Base has them registered before being
# imported by Alembic autogenerate
from app.db.base_class import Base  # noqa

# Curriculum / static data models
from app.models.exam import Exam  # noqa
from app.models.subject import Subject  # noqa
from app.models.topic import Topic  # noqa
from app.models.resource import Resource  # noqa

# Question bank
from app.models.question import Question  # noqa

# Runtime / student models
from app.models.student import Student, StudentAssessment, StudentTopicSelection  # noqa
from app.models.assessment import AssessmentSession, AssessmentMessage  # noqa
from app.models.planner import StudySession, StudyProgress  # noqa
from app.models.practice import PracticeAttempt  # noqa
from app.models.audit_log import AdminAuditLog  # noqa
