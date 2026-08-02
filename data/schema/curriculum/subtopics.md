# Subtopics dataset

## Purpose

Defines the smallest required curriculum units used for granular teaching, progress tracking, and resource mapping. Every subtopic is owned by one topic.

## Primary Key

- `subtopic_id` — unique, immutable identifier for a subtopic.

## Foreign Keys

- `topic_id` → `topics.topic_id`.

## Required Columns

| Column | Description |
| --- | --- |
| `subtopic_id` | Unique subtopic identifier. |
| `topic_id` | Topic that owns the subtopic. |
| `subtopic_code` | Stable code unique within its topic. |
| `subtopic_name` | Display name. |
| `display_order` | Positive integer used for presentation order. |
| `status` | Lifecycle state: `active`, `inactive`, or `archived`. |
| `created_at` | UTC creation timestamp. |
| `updated_at` | UTC last-update timestamp. |

## Optional Columns

| Column | Description |
| --- | --- |
| `description` | Scope description for the subtopic. |
| `learning_objective` | Specific learner outcome. |
| `estimated_study_minutes` | Indicative estimated learning time. |
| `metadata` | Extensible structured metadata object. |

## Constraints

- The referenced `topic_id` must exist.
- The pair (`topic_id`, `subtopic_code`) must be unique.
- The pair (`topic_id`, `display_order`) must be unique among non-archived subtopics.
- `estimated_study_minutes`, when present, must be a positive integer.

## Validation Rules

- `subtopic_name` must be non-empty after trimming.
- `learning_objective` must be plain text, not markup or executable content.
- Timestamps must be valid UTC ISO 8601 values, with `created_at` less than or equal to `updated_at`.

## Example Record

```json
{
  "subtopic_id": "subtopic_sample_basics",
  "topic_id": "topic_sample_concepts",
  "subtopic_code": "BASICS",
  "subtopic_name": "Sample Basics",
  "display_order": 1,
  "status": "active",
  "estimated_study_minutes": 30,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

## Relationship with Other Datasets

- Each subtopic belongs to one topic.
- Learning resources, questions, and learner progress records can later attach to `subtopic_id`.

## Future Extensibility Notes

- More levels of curriculum granularity can be added as a separate hierarchy extension without changing existing identifiers.
- Subtopics can be reused in cross-exam content catalogues through explicit mapping datasets when reuse is desirable.
