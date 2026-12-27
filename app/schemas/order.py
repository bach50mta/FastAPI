from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class OrderCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)

class OrderResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    total_price: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)