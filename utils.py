"""Helper functions."""
from pathlib import Path

FRONTEND = Path(__file__).parent / "frontend"

def read_asset(name: str) -> str:
    path = FRONTEND / name
    if not path.is_file():
        raise FileNotFoundError(f"Missing frontend file: {path}")
    return path.read_text(encoding="utf-8")
