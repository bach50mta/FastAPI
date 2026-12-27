# 1. Chọn sẵn bản Python gọn nhẹ trên Linux
FROM python:3.12-slim

# 2. Tạo thư mục làm việc /code bên trong container
WORKDIR /code

# 3. Copy requirements.txt và cài thư viện trước (để tận dụng cache build siêu nhanh)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 4. Copy code thư mục app/ vào container
COPY ./app ./app

# 5. Mở cổng 8000
EXPOSE 8000

# 6. Chạy server (bắt buộc --host 0.0.0.0 để bên ngoài container gọi vào được!)
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]