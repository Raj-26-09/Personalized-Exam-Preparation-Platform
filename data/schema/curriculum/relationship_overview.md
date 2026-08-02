# Curriculum relationship overview

## Hierarchy

```text
exam (1) ──< subjects (many) ──< topics (many) ──< subtopics (many)
                                  ↑                  
                                  └── prerequisites ──┘
```

## Exams and Subjects

An exam is the top-level container. Each subject references exactly one `exam_id`, so an exam can contain any number of subjects. This accommodates examinations with very different subject structures.

## Subjects and Topics

Each topic references one `subject_id`. A subject therefore owns an ordered collection of topics, while `display_order` controls presentation only and does not express learning dependency.

## Topics and Subtopics

Each subtopic references one `topic_id`. This provides a consistent level of detail for future study plans, resources, assessments, and learner-progress records without requiring those features now.

## Prerequisites

`prerequisites` is a directed edge table: `prerequisite_topic_id` is learned before `dependent_topic_id`. The table permits many-to-many dependencies and cross-subject dependencies within an exam. Cycle validation keeps the resulting learning graph navigable.

## Why this supports future exams

Every curriculum record belongs to an exam through the hierarchy rather than relying on exam-specific columns or tables. Adding a new exam only requires a new exam record and its subject, topic, and subtopic records. Stable IDs, scoped codes, metadata fields, and separate prerequisite edges allow exam-specific needs to evolve without redesigning the core model.
