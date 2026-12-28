from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.product import Product
from app.models.order import Order
from app.security import get_current_user
from app.database import get_db

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])
class DashboardStats(BaseModel):
    total_products: int
    total_orders: int
    total_revenue: int
    low_stock_products: int

@router.get("/stats", response_model=DashboardStats)
def get_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    total_products = db.scalar(select(func.count(Product.id))) or 0
    total_orders = db.scalar(select(func.count(Order.id))) or 0
    total_revenue = db.scalar(select(func.sum(Order.total_price))) or 0
    low_stock_products = db.scalar(select(func.count(Product.id)).where(Product.stock<=10)) or 0
    return {"total_products": total_products,
            "total_orders": total_orders,
            "total_revenue": total_revenue,
            "low_stock_products": low_stock_products
    }