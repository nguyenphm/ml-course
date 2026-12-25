FROM python:3.14-slim
WORKDIR /app

# Cài thư viện trước khi chép code: sửa code thì không phải cài lại
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY gia_thue/ gia_thue/
COPY models/ models/

# Không chạy bằng quyền root
RUN useradd --system app
USER app

EXPOSE 8000
CMD ["uvicorn", "gia_thue.app:app", "--host", "0.0.0.0", "--port", "8000"]
