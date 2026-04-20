from pydantic import BaseModel, Field
from typing import List, Optional

class FlowStep(BaseModel):
    """A single step in a conversational or interaction flow."""
    id: str
    instruction: str
    description: Optional[str] = None
    expected_user_input: Optional[str] = None

class Flow(BaseModel):
    """Definition of a user interaction flow."""
    id: str
    name: str
    description: str
    thumbnail_url: str
    personality: str
    steps: List[FlowStep]
