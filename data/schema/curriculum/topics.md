# Topics dataset

## Purpose

Defines teachable curriculum units within a subject. Topics are the level at which ordering, status, and broad learning scope are maintained.

## Primary Key

- `topic_id` — unique, immutable identifier for a topic.

## Foreign Keys

- `subject_id` → `subjects.subject_id`.

## Required Columns

| Column | Description |
| --- | --- |
| `topic_id` | Unique topic identifier. |
| `subject_id` | Subject that owns the topic. |
| `topic_code` | Stable code unique within its subject. |
| `topic_name` | Display name. |
| `display_order` | Positive integer used for presentation order. |
| `status` | Lifecycle state: `active`, `inactive`, or `archived`. |
| `created_at` | UTC creation timestamp. |
| `updated_at` | UTC last-update timestamp. |

## Optional Columns

| Column | Description |
| --- | --- |
| `description` | Scope description for the topic. |
| `learning_objective` | Expected learner outcome. |
| `difficulty_level` | Controlled value such as `introductory`, `intermediate`, or `advanced`. |
| `metadata` | Extensible structured metadata object. |

## Constraints

- The referenced `subject_id` must exist.
- The pair (`subject_id`, `topic_code`) must be unique.
- The pair (`subject_id`, `display_order`) must be unique among non-archived topics.
- `difficulty_level`, when supplied, must use an approved controlled value.

## Validation Rules

- `topic_name` must be non-empty after trimming.
- `learning_objective` must be plain text, not markup or executable content.
- Timestamps must be valid UTC ISO 8601 values, with `created_at` less than or equal to `updated_at`.

## Example Record

```json
{
  "topic_id": "topic_sample_concepts",
  "subject_id": "subject_sample_foundations",
  "topic_code": "CONCEPTS",
  "topic_name": "Sample Core Concepts",
  "display_order": 1,
  "status": "active",
  "difficulty_level": "introductory",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

## Relationship with Other Datasets

- Each topic belongs to one subject.
- One topic has many subtopics through `subtopics.topic_id`.
- Topics may appear on either side of a prerequisite relationship.

## Future Extensibility Notes

- Topic-level mappings to questions, study resources, or learning outcomes can reference `topic_id` directly.
- Tags and alternative taxonomies should be stored in separate link datasets rather than duplicating topics.
