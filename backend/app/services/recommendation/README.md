# Recommendation Engine

This module builds a personalized learning roadmap based on a student's chosen curriculum, topic prerequisites, curriculum weightage, and adaptive assessment performance. 

## Features
- **Resource Selector (`resource_selector.py`)**: Mines `Curriculum.xlsx` to attach pre-existing video, article, and course links to roadmap items.
- **Scoring Logic (`scoring.py` & `rules.py`)**: Prioritizes topics systematically. Weak topics get a heavy priority bump. Prerequisites get an essential bump. High weightage items scale proportionally.
- **Roadmap Generator (`roadmap_generator.py`)**: Organizes topics by global learning sequence and priority, outputting exact hour estimates.
- **Engine (`recommendation_engine.py`)**: Reads the database state for the latest Assessment, parses strong and weak topics, computes the final roadmap array, and generates the time estimation.
