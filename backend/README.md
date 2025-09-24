# Website 2025 Backend

Backend API cho website 2025 sử dụng Flask và PostgreSQL.

## Cài đặt

1. Cài đặt dependencies:
```bash
pip install -r requirements.txt
```

2. Tạo file `.env` với các biến môi trường:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=website2025_db
DB_USER=lehuuthu
DB_PASSWORD=123456
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
```

## Khởi tạo Database

Chạy script để tạo bảng users:
```bash
python init_db.py
```

Script này sẽ:
- Tạo tất cả bảng trong database
- Tạo admin user mặc định (nếu chưa có user nào)



Ứng dụng sẽ chạy tại `http://localhost:5000`

## API Endpoints

### Users

- `GET /api/users` - Lấy danh sách tất cả users
- `GET /api/users/<id>` - Lấy thông tin user theo ID
- `POST /api/users` - Tạo user mới
- `PUT /api/users/<id>` - Cập nhật user
- `DELETE /api/users/<id>` - Xóa user

### Tạo User mới

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "first_name": "Test",
    "last_name": "User",
    "phone": "0123456789"
  }'
```

## Cấu trúc Database

### Bảng Users

| Trường | Kiểu dữ liệu | Mô tả |
|--------|-------------|-------|
| id | Integer | Primary Key |
| username | String(80) | Tên đăng nhập (unique) |
| email | String(120) | Email (unique) |
| password_hash | String(255) | Mật khẩu đã mã hóa |
| first_name | String(50) | Tên |
| last_name | String(50) | Họ |
| phone | String(20) | Số điện thoại |
| is_active | Boolean | Trạng thái hoạt động |
| is_admin | Boolean | Quyền admin |
| created_at | DateTime | Thời gian tạo |
| updated_at | DateTime | Thời gian cập nhật | 