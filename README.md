# Backend Call Demo

Backend API demo cho ứng dụng VoIP Call với PushKit.

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Tạo file `.env` và cấu hình APNs:
```bash
# Tạo file .env
touch .env
```

Thêm các biến môi trường vào `.env`:
```env
PORT=3000
NODE_ENV=development

# APNs Configuration
APNS_KEY_PATH=./AuthKey_XXXX.p8
APNS_KEY_ID=YOUR_KEY_ID
APNS_TEAM_ID=YOUR_TEAM_ID
APNS_BUNDLE_ID=com.yourcompany.yourapp
APNS_PRODUCTION=false
```

**Lưu ý:** Nếu chưa cấu hình APNs, hệ thống sẽ tự động chuyển sang chế độ mock (chỉ log, không gửi push thật).

3. Chạy server:
```bash
# Development mode (với nodemon)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Health Check
- `GET /` - Thông tin API
- `GET /health` - Kiểm tra trạng thái server

### VoIP APIs

#### 1. POST /register - Đăng ký thiết bị
Lưu VoIP push token và gắn với userId.

**Khi nào gọi:**
- App mở lần đầu
- User login
- PushKit trả token mới

**Request:**
```json
{
  "userId": "userA",
  "voipToken": "abcdef123456"
}
```

**Response:**
```json
{
  "ok": true
}
```

#### 2. POST /call - Gửi VoIP push khi user bấm gọi
Gửi VoIP push cho người nhận để kích hoạt CallKit UI.

**Request:**
```json
{
  "fromUserId": "userA",
  "toUserId": "userB",
  "callUUID": "uuid-string"
}
```

**Response:**
```json
{
  "ok": true
}
```

## Ví dụ sử dụng

### Đăng ký thiết bị
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "userA",
    "voipToken": "abcdef123456"
  }'
```

### Gửi call
```bash
curl -X POST http://localhost:3000/call \
  -H "Content-Type: application/json" \
  -d '{
    "fromUserId": "userA",
    "toUserId": "userB",
    "callUUID": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

## Flow hoạt động

1. **User A mở app** → Gọi `POST /register` với userId và voipToken
2. **User B mở app** → Gọi `POST /register` với userId và voipToken
3. **User A bấm Call** → Gọi `POST /call` → BE gửi VoIP push
4. **iPhone B nhận push** → App gọi CallKit → UI gọi hiện
5. **User B Accept** → 2 app tự gọi ACS
6. **BE kết thúc nhiệm vụ tại đây**

## Cấu trúc thư mục

```
be-call-demo/
├── src/
│   ├── server.js              # File server chính
│   ├── routes/                 # Định nghĩa routes
│   │   └── index.js
│   ├── controllers/            # Logic xử lý
│   │   ├── register.controller.js
│   │   └── call.controller.js
│   └── services/               # Business logic
│       ├── tokenStorage.js     # Lưu userId -> voipToken (RAM)
│       └── pushService.js      # Gửi VoIP push qua APNs
├── .env.example                # Template cho biến môi trường
├── .gitignore
├── package.json
└── README.md
```

## Cấu hình APNs (Apple Push Notification service)

Để gửi VoIP push thật, cần cấu hình APNs:

### Bước 1: Tạo APNs Key trên Apple Developer Portal

1. Đăng nhập: https://developer.apple.com/account/resources/authkeys/list
2. Click **+** để tạo key mới
3. Đặt tên key (ví dụ: "VoIP Push Key")
4. Chọn **Apple Push Notifications service (APNs)**
5. Click **Continue** → **Register**
6. Download file `.p8` (chỉ download được 1 lần!)
7. Lưu file vào thư mục project (ví dụ: `AuthKey_XXXX.p8`)

### Bước 2: Lấy Key ID và Team ID

- **Key ID**: Hiển thị ngay sau khi tạo key (ví dụ: `ABC123XYZ`)
- **Team ID**: Tìm trong https://developer.apple.com/account (góc trên bên phải)

### Bước 3: Cấu hình trong `.env`

```env
# Đường dẫn đến file .p8 (tương đối hoặc tuyệt đối)
APNS_KEY_PATH=./AuthKey_XXXX.p8

# Key ID từ bước 2
APNS_KEY_ID=ABC123XYZ

# Team ID từ bước 2
APNS_TEAM_ID=YOUR_TEAM_ID

# Bundle ID của app iOS (phải khớp với Xcode project)
APNS_BUNDLE_ID=com.yourcompany.yourapp

# Môi trường: false = Sandbox, true = Production
APNS_PRODUCTION=false
```

### Bước 4: Kiểm tra

Khi server khởi động, nếu cấu hình đúng sẽ thấy:
```
✅ APNs Provider initialized
   Bundle ID: com.yourcompany.yourapp
   Environment: Sandbox
```

Nếu thiếu config sẽ thấy:
```
⚠️ APNs config missing. VoIP push will be mocked.
```

## Lưu ý

- **Không dùng Database**: Token được lưu trong RAM (Map), sẽ mất khi server restart
- **Không validate phức tạp**: Chỉ kiểm tra các field bắt buộc
- **VoIP Push**: Tự động dùng APNs thật nếu đã cấu hình, nếu không sẽ mock
- **File .p8**: Phải được lưu an toàn, không commit lên Git (thêm vào `.gitignore`)

## Expose với ngrok (cho testing trên thiết bị thật)

Để test VoIP push trên iPhone thật, cần expose local server ra internet:

1. **Đăng ký tài khoản ngrok** (miễn phí):
   - Truy cập: https://dashboard.ngrok.com/signup

2. **Lấy authtoken**:
   - Đăng nhập và vào: https://dashboard.ngrok.com/get-started/your-authtoken
   - Copy authtoken của bạn

3. **Cấu hình authtoken**:
```bash
ngrok config add-authtoken <YOUR_AUTHTOKEN>
```

4. **Chạy ngrok**:
```bash
ngrok http 3000
```

5. **Sử dụng URL ngrok**:
   - Copy URL `https://xxxx.ngrok-free.app` 
   - Dùng URL này trong app iOS thay vì `localhost:3000`

## Technologies

- Node.js
- Express.js
- CORS
- Morgan (logging)
- Dotenv (environment variables)
- **node-apn** (APNs client để gửi VoIP push)

