from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.product import ProductResponse, ProductCreate, ProductUpdate
from app.models.product import Product
from app.models.user import User
from app.security import require_admin

router = APIRouter(prefix="/products", tags=["Products"])

@router.get("", response_model=list[ProductResponse])
def get_products(
        search: str | None = None,
        skip: int = Query(default=0, ge=0),
        limit: int = Query(default=10, ge=0, le=100),
        db: Session = Depends(get_db)
):
    stmt = select(Product)
    if search:
        stmt = stmt.where(Product.name.ilike(f"%{search}%"))
    stmt = stmt.offset(skip).limit(limit)
    return db.scalars(stmt).all()

@router.post("", status_code=201, response_model=ProductResponse)
def create_product(data: ProductCreate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    new_product = Product(
        name=data.name,
        price=data.price,
        stock=data.stock,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm ID = {product_id}")
    return product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, data: ProductUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm ID = {product_id}")
    if data.name is not None:
        product.name = data.name
    if data.price is not None:
        product.price = data.price
    if data.stock is not None:
        product.stock = data.stock
    db.commit()
    db.refresh(product)
    return product

@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_admin)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm ID = {product_id}")
    db.delete(product)
    db.commit()
    return {"message": f"Đã xóa sản phẩm ID = {product_id} thành công"}
