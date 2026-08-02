import pandas as pd
from typing import List

def check_required_columns(df: pd.DataFrame, required: List[str]) -> List[str]:
    """Return a list of missing columns."""
    return [c for c in required if c not in df.columns]

def find_missing_values(df: pd.DataFrame, columns: List[str]) -> pd.DataFrame:
    """Return rows that have missing values in any of the specified columns."""
    available_cols = [c for c in columns if c in df.columns]
    if not available_cols:
        return pd.DataFrame()
    mask = df[available_cols].isna().any(axis=1)
    return df[mask]

def find_duplicates(df: pd.DataFrame, subset: List[str]) -> pd.DataFrame:
    """Return rows that are duplicated based on a subset of columns."""
    available_cols = [c for c in subset if c in df.columns]
    if not available_cols:
        return pd.DataFrame()
    mask = df.duplicated(subset=available_cols, keep=False)
    return df[mask]
