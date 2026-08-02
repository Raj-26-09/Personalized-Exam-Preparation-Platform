from app.services.recommendation.rules import (
    BASE_PRIORITY_WEAKNESS, 
    BASE_PRIORITY_PREREQUISITE,
    BASE_PRIORITY_WEIGHTAGE_MULTIPLIER
)

def calculate_priority_score(
    topic_id: str, 
    is_weak: bool, 
    is_prerequisite: bool, 
    weightage: float
) -> float:
    score = 0.0
    
    if is_weak:
        score += BASE_PRIORITY_WEAKNESS
        
    if is_prerequisite:
        score += BASE_PRIORITY_PREREQUISITE
        
    score += (weightage * BASE_PRIORITY_WEIGHTAGE_MULTIPLIER)
    
    return score
