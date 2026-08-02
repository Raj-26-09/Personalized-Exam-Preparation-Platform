"""Refactor schema: drop subtopics, add resources, update questions FK to topic_id

Revision ID: 0002
Revises: 0001
Create Date: 2026-08-02 17:00:00.000000

This migration:
- Drops the `subtopics` table (model deleted)
- Drops the old `questions` table (which had subtopic_id FK)
- Re-creates `questions` with topic_id FK -> topics.id
- Creates the `resources` table
- Creates all runtime tables: students, student_assessments,
  student_topic_selections, adaptive_assessments,
  study_sessions, study_progress

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0002'
down_revision: Union[str, None] = '0001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── 1. Drop legacy tables that depended on subtopics ─────────────────────
    # Drop questions first (FK -> subtopics), then subtopics
    op.drop_index(op.f('ix_questions_subtopic_id'), table_name='questions', if_exists=True)
    op.drop_index(op.f('ix_questions_question_type'), table_name='questions', if_exists=True)
    op.drop_index(op.f('ix_questions_difficulty'), table_name='questions', if_exists=True)
    op.drop_table('questions', if_exists=True)

    op.drop_index(op.f('ix_subtopics_topic_id'), table_name='subtopics', if_exists=True)
    op.drop_index(op.f('ix_subtopics_name'), table_name='subtopics', if_exists=True)
    op.drop_table('subtopics', if_exists=True)

    # ── 1b. Patch exams table — add code column (was missing from 0001) ────────
    with op.batch_alter_table('exams') as batch_op:
        batch_op.add_column(sa.Column('code', sa.String(length=50), nullable=True))
    op.create_index(op.f('ix_exams_code'), 'exams', ['code'], unique=True)

    # ── 2. Re-create questions table with topic_id FK ─────────────────────────
    op.create_table(
        'questions',
        sa.Column('topic_id', sa.Uuid(), nullable=False),
        sa.Column('question_text', sa.Text(), nullable=False),
        sa.Column('question_type', sa.String(length=50), nullable=False),
        sa.Column('difficulty', sa.String(length=50), nullable=True),
        sa.Column('source', sa.String(length=255), nullable=True),
        sa.Column('year', sa.Integer(), nullable=True),
        sa.Column('answer', sa.Text(), nullable=False),
        sa.Column('explanation', sa.Text(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['topic_id'], ['topics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_questions_topic_id'), 'questions', ['topic_id'], unique=False)
    op.create_index(op.f('ix_questions_question_type'), 'questions', ['question_type'], unique=False)
    op.create_index(op.f('ix_questions_difficulty'), 'questions', ['difficulty'], unique=False)

    # ── 3. Create resources table ─────────────────────────────────────────────
    op.create_table(
        'resources',
        sa.Column('topic_id', sa.Uuid(), nullable=False),
        sa.Column('level', sa.String(length=50), nullable=True),
        sa.Column('resource_name', sa.String(length=255), nullable=False),
        sa.Column('platform', sa.String(length=255), nullable=True),
        sa.Column('resource_type', sa.String(length=100), nullable=True),
        sa.Column('url', sa.String(length=512), nullable=True),
        sa.Column('recommendation_priority', sa.Integer(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['topic_id'], ['topics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_resources_topic_id'), 'resources', ['topic_id'], unique=False)

    # ── 4. Add missing topic columns (if upgrading from 0001) ─────────────────
    # topics in 0001 were bare — add the extended fields added in the ORM model
    with op.batch_alter_table('topics') as batch_op:
        batch_op.add_column(sa.Column('learning_order', sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column('difficulty', sa.String(length=50), nullable=True))
        batch_op.add_column(sa.Column('weightage', sa.String(length=50), nullable=True))
        batch_op.add_column(sa.Column('estimated_hours', sa.Float(), nullable=True))
        batch_op.add_column(sa.Column('prerequisite_id', sa.Uuid(), nullable=True))
        batch_op.add_column(sa.Column('ai_context', sa.Text(), nullable=True))

    # ── 5. Runtime tables ─────────────────────────────────────────────────────
    op.create_table(
        'students',
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=True),
        sa.Column('college_name', sa.String(length=255), nullable=True),
        sa.Column('degree', sa.String(length=255), nullable=True),
        sa.Column('graduation_year', sa.Integer(), nullable=True),
        sa.Column('selected_exam', sa.String(length=255), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )
    op.create_index(op.f('ix_students_email'), 'students', ['email'], unique=True)

    op.create_table(
        'student_assessments',
        sa.Column('student_id', sa.Uuid(), nullable=False),
        sa.Column('assessment_date', sa.DateTime(timezone=True), nullable=True),
        sa.Column('experience_level', sa.String(length=100), nullable=True),
        sa.Column('confidence_score', sa.Integer(), nullable=True),
        sa.Column('preferred_learning_style', sa.String(length=100), nullable=True),
        sa.Column('daily_study_hours', sa.Integer(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_student_assessments_student_id'), 'student_assessments', ['student_id'], unique=False)

    op.create_table(
        'student_topic_selections',
        sa.Column('student_id', sa.Uuid(), nullable=False),
        sa.Column('selected_subject', sa.String(length=255), nullable=False),
        sa.Column('selected_topics', sa.JSON(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_student_topic_selections_student_id'), 'student_topic_selections', ['student_id'], unique=False)

    op.create_table(
        'adaptive_assessments',
        sa.Column('student_id', sa.Uuid(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='pending'),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('selected_question_ids', sa.JSON(), nullable=True),
        sa.Column('score', sa.Float(), nullable=True),
        sa.Column('percentage', sa.Float(), nullable=True),
        sa.Column('category', sa.String(length=100), nullable=True),
        sa.Column('topic_analysis', sa.JSON(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_adaptive_assessments_student_id'), 'adaptive_assessments', ['student_id'], unique=False)

    op.create_table(
        'study_sessions',
        sa.Column('student_id', sa.Uuid(), nullable=False),
        sa.Column('topic_id', sa.Uuid(), nullable=False),
        sa.Column('planned_date', sa.DateTime(timezone=True), nullable=False),
        sa.Column('estimated_hours', sa.Float(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='Pending'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['topic_id'], ['topics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_study_sessions_student_id'), 'study_sessions', ['student_id'], unique=False)
    op.create_index(op.f('ix_study_sessions_topic_id'), 'study_sessions', ['topic_id'], unique=False)

    op.create_table(
        'study_progress',
        sa.Column('student_id', sa.Uuid(), nullable=False),
        sa.Column('topic_id', sa.Uuid(), nullable=False),
        sa.Column('completion_percentage', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('last_studied', sa.DateTime(timezone=True), nullable=True),
        sa.Column('total_time_spent', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('revision_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['topic_id'], ['topics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_study_progress_student_id'), 'study_progress', ['student_id'], unique=False)
    op.create_index(op.f('ix_study_progress_topic_id'), 'study_progress', ['topic_id'], unique=False)


def downgrade() -> None:
    op.drop_table('study_progress', if_exists=True)
    op.drop_table('study_sessions', if_exists=True)
    op.drop_table('adaptive_assessments', if_exists=True)
    op.drop_table('student_topic_selections', if_exists=True)
    op.drop_table('student_assessments', if_exists=True)
    op.drop_table('students', if_exists=True)
    op.drop_table('resources', if_exists=True)
    op.drop_table('questions', if_exists=True)

    # Restore subtopics and old questions schema
    op.create_table(
        'subtopics',
        sa.Column('topic_id', sa.Uuid(), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.String(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['topic_id'], ['topics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_table(
        'questions',
        sa.Column('subtopic_id', sa.Uuid(), nullable=False),
        sa.Column('question_text', sa.Text(), nullable=False),
        sa.Column('question_type', sa.String(length=50), nullable=False),
        sa.Column('difficulty', sa.String(length=50), nullable=True),
        sa.Column('source', sa.String(length=255), nullable=True),
        sa.Column('year', sa.Integer(), nullable=True),
        sa.Column('answer', sa.Text(), nullable=False),
        sa.Column('explanation', sa.Text(), nullable=True),
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['subtopic_id'], ['subtopics.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
