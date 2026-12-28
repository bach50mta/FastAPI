from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.schemas.user import UserResponse, UserCreate, TokenResponse
from app.database import get_db
from app.models.user import User
from app.security import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", status_code=201, response_model=UserResponse)
def register(data: UserCreate, db: Session = Depends(get_db)) -> User:
    user = db.scalar(select(User).where(User.username == data.username))
    if user is not None:
        raise HTTPException(status_code=400, detail="Tên đăng nhập đã tồn tại")
    new_user = User(username=data.username, hashed_password=hash_password(data.password))
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=TokenResponse)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == form_data.username))
    if user is None or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Sai tên đăng nhập hoặc mật khẩu")
    access_token = create_access_token({
        "sub": user.username,
        "role": user.role
    })
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user