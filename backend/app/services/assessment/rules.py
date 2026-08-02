# Assessment configuration rules

DEFAULT_QUESTION_COUNT = 10

CATEGORY_THRESHOLDS = {
    "Advanced": 80.0,
    "Intermediate": 50.0,
    "Beginner": 0.0
}

# Threshold percentages for identifying strengths and weaknesses
STRENGTH_THRESHOLD = 70.0
WEAKNESS_THRESHOLD = 50.0

def determine_category(percentage: float) -> str:
    for category, threshold in CATEGORY_THRESHOLDS.items():
        if percentage >= threshold:
            return category
    return "Beginner"
