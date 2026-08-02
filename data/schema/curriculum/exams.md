# Exams dataset

## Purpose

Defines each supported examination. An exam is the top-level curriculum boundary and may have one or more associated subjects.

## Primary Key

- `exam_id` — unique, immutable identifier for an exam.

## Foreign Keys

- None.

## Required Columns

| Column | Description |
| --- | --- |
| `exam_id` | Unique exam identifier. |
| `exam_code` | Stable, human-readable code unique across exams. |
| `exam_name` | Display name of the examination. |
| `status` | Lifecycle state: `active`, `inactive`, or `archived`. |
| `created_at` | UTC creation timestamp in ISO 8601 format. |
| `updated_at` | UTC last-update timestamp in ISO 8601 format. |

## Optional Columns

| Column | Description |
| --- | --- |
| `description` | Short description of the examination. |
| `conducting_body` | Organization responsible for the exam. |
| `exam_category` | Broad classification, such as `engineering` or `admissions`. |
| `official_url` | Canonical public information URL. |
| `metadata` | Extensible structured metadata object. |

## Constraints

- `exam_id` and `exam_code` must each be unique.
- `exam_name` must be non-empty.
- `status` must use an allowed lifecycle value.
- `official_url`, when supplied, must be an absolute HTTPS URL.

## Validation Rules

- Trim whitespace from text values before storage.
- Store `exam_code` in uppercase letters, digits, and underscores only.
- `created_at` must be less than or equal to `updated_at`.
- `metadata` must be a valid object with namespaced keys for provider-specific additions.

## Example Record

```json
{
  "exam_id": "exam_sample_cse",
  "exam_code": "SAMPLE_CSE",
  "exam_name": "Sample Computer Science Examination",
  "status": "active",
  "description": "Illustrative record only; not an actual examination dataset.",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

## Relationship with Other Datasets

- One exam has many subjects through `subjects.exam_id`.

## Future Extensibility Notes

- New exams are introduced by adding a row, not new tables or columns.
- Exam versions, years, eligibility, and regional variants can be represented in separate datasets linked to `exam_id` when needed.
