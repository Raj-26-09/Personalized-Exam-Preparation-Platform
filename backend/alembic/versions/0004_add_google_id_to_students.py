"""add google_id and profile_picture to students

Revision ID: 0004_add_google_id
Revises: d006fac11340
Create Date: 2026-08-17 12:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '0004_add_google_id'
down_revision: Union[str, None] = 'd006fac11340'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # Add google_id and profile_picture to students table
    op.add_column('students', sa.Column('google_id', sa.String(length=255), nullable=True))
    op.add_column('students', sa.Column('profile_picture', sa.String(length=1024), nullable=True))
    op.create_index(op.f('ix_students_google_id'), 'students', ['google_id'], unique=True)

def downgrade() -> None:
    op.drop_index(op.f('ix_students_google_id'), table_name='students')
    op.drop_column('students', 'profile_picture')
    op.drop_column('students', 'google_id')
