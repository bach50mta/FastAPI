from fastapi import FastAPI

from app.database import Base, engine
from app.routers import products, orders
from app.routers import auth

app = FastAPI(title="Hệ thống Quản lý Bán hàng và Kho")

Base.metadata.create_all(bind=engine)

app.include_router(products.router)
app.include_router(orders.router)
app.include_router(auth.router)
