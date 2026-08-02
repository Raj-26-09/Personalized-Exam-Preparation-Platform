# Subjects dataset

## Purpose

Defines the subject-level curriculum divisions within an exam. Subjects provide the parent grouping for topics and can be ordered for presentation without determining learning dependencies.

## Primary Key

- `subject_id` — unique, immutable identifier for a subject.

## Foreign Keys

- `exam_id` → `exams.exam_id`.

## Required Columns

| Column | Description |
| --- | --- |
| `subject_id` | Unique subject identifier. |
| `exam_id` | Exam to which the subject belongs. |
| `subject_code` | Stable code unique within its exam. |
| `subject_name` | Display name. |
| `display_order` | Positive integer used for presentation order. |
| `status` | Lifecycle state: `active`, `inactive`, or `archived`. |
| `created_at` | UTC creation timestamp. |
| `updated_at` | UTC last-update timestamp. |

## Optional Columns

| Column | Description |
| --- | --- |
| `description` | Short subject description. |
| `weightage_hint` | Non-authoritative curriculum weighting note. |
| `metadata` | Extensible structured metadata object. |

## Constraints

- The referenced `exam_id` must exist.
- The pair (`exam_id`, `subject_code`) must be unique.
- The pair (`exam_id`, `display_order`) must be unique among non-archived subjects.
- `display_order` must be a positive integer.

## Validation Rules

- `subject_name` must be non-empty after trimming.
- `weightage_hint`, when present, must be a non-negative decimal number or a textual range explicitly marked as indicative.
- Timestamps must be valid UTC ISO 8601 values, with `created_at` less than or equal to `updated_at`.

## Example Record

```json
{
  "subject_id": "subject_sample_foundations",
  "exam_id": "exam_sample_cse",
  "subject_code": "FOUNDATIONS",
  "subject_name": "Sample Foundations",
  "display_order": 1,
  "status": "active",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

## Relationship with Other Datasets

- Each subject belongs to one exam.
- One subject has many topics through `topics.subject_id`.

## Future Extensibility Notes

- An exam can have a completely different subject structure without changing the schema.
- Cross-listed subject groupings and curriculum versions can be added with link tables while retaining this core ownership relationship.
