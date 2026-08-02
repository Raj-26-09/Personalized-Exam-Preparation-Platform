# Study Planner & Progress Tracker

This module organizes the prioritized `study_plan` emitted by the **Recommendation Engine** into actionable timeline milestones and logs real-time student activity.

## Services
- **`study_planner.py`**: Intercepts the generated curriculum roadmap and binds it to database `StudySession` models. This transforms abstract "priorities" into concrete scheduled days, calculating estimated hourly chunks based on their onboarding.
- **`progress_tracker.py`**: Interacts with the `StudyProgress` database entity. It incrementally calculates `overall_completion_percentage`, time spent mapping, and dynamically updates overlapping `StudySession` statuses as a student works.
- **`analytics.py`**: Aggregates all historic test and study data into a summarized format providing `study_streak`, weakest vs strongest comparisons, and average study hours.
- **`rules.py`**: Contains limits for daily scheduling constraints.
