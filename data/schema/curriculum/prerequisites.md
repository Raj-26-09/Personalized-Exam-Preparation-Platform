# Prerequisites dataset

## Purpose

Represents directed learning dependencies between curriculum nodes. It records that one topic must, should, or may be understood before another topic. This dataset models a graph rather than imposing a fixed sequence.

## Primary Key

- `prerequisite_id` — unique, immutable identifier for a prerequisite relationship.

## Foreign Keys

- `prerequisite_topic_id` → `topics.topic_id`.
- `dependent_topic_id` → `topics.topic_id`.

## Required Columns

| Column | Description |
| --- | --- |
| `prerequisite_id` | Unique relationship identifier. |
| `prerequisite_topic_id` | Topic to learn first. |
| `dependent_topic_id` | Topic that depends on the prerequisite. |
| `dependency_type` | Dependency strength: `required`, `recommended`, or `helpful`. |
| `created_at` | UTC creation timestamp. |
| `updated_at` | UTC last-update timestamp. |

## Optional Columns

| Column | Description |
| --- | --- |
| `rationale` | Brief explanation of the dependency. |
| `metadata` | Extensible structured metadata object. |

## Constraints

- Both referenced topic IDs must exist.
- `prerequisite_topic_id` must not equal `dependent_topic_id`.
- The pair (`prerequisite_topic_id`, `dependent_topic_id`) must be unique.
- `dependency_type` must be one of the allowed controlled values.
- The active prerequisite graph must not contain cycles.

## Validation Rules

- Reject self-references and duplicate directed edges.
- On every create or update, validate that adding the edge does not create a cycle.
- Cross-subject dependencies are allowed when both topics belong to the same exam; cross-exam dependencies require an explicit future policy.
- Timestamps must be valid UTC ISO 8601 values, with `created_at` less than or equal to `updated_at`.

## Example Record

```json
{
  "prerequisite_id": "prerequisite_sample_001",
  "prerequisite_topic_id": "topic_sample_basics",
  "dependent_topic_id": "topic_sample_concepts",
  "dependency_type": "required",
  "rationale": "Illustrative dependency only.",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

## Relationship with Other Datasets

- Each row connects two topic records in a directed many-to-many self-relationship.
- A topic can have multiple prerequisites and can be a prerequisite for multiple other topics.

## Future Extensibility Notes

- If dependencies are needed at subtopic level, add a parallel `subtopic_prerequisites` dataset instead of weakening the meaning of this table.
- Dependency strength, evidence source, and curriculum-version applicability can be extended without changing the core directed-edge model.
