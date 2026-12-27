from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemas.order import OrderResponse, OrderCreate
from app.database import get_db
from app.models.order import Order
from app.models.product import Product
from app.models.user import User
from app.security import get_current_user

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.get("", response_model=list[OrderResponse])
def get_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    orders = db.scalars(select(Order)).all()
    return orders

@router.post("", status_code=201, response_model=OrderResponse)
def create_order(data: OrderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    product = db.get(Product, data.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm ID = {data.product_id}")
    if product.stock < data.quantity:
        raise HTTPException(status_code=400, detail=f"Không đủ tồn kho! Hiện chỉ còn {product.stock} sản phẩm")
    total_price = product.price * data.quantity
    product.stock -= data.quantity
    new_order = Order(
        product_id = data.product_id,
        quantity = data.quantity,
        total_price = total_price,
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order
