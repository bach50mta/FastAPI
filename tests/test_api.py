from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.database import Base, get_db
from app.main import app

TEST_DB_URL = "sqlite:///./test.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def test_get_products_empty():
    response = client.get("/products")
    assert response.status_code == 200
    assert response.json() == []

def test_get_products_invalid_limit():
    response = client.get("/products?limit=500")
    assert response.status_code == 422

def test_register_and_login():
    response1 = client.post("/auth/register", json={"username": "testuser", "password": "password123"})
    assert response1.status_code == 201
    response2 = client.post("/auth/login", data={"username": "testuser", "password": "password123"})
    assert response2.status_code == 200
    assert "access_token" in response2.json()
