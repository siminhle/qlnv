# HRM COMPANY

Nền tảng toàn diện cho nhân sự, quản lý công việc, chấm công và liên lạc nội bộ, hợp lý hóa quy trình làm việc thủ công và nâng cao hiệu quả hoạt động.

---
## Tổng quan 

### Yêu cầu môi trường 

- PHP >= 8.2 (khuyến nghị dùng version tương thích với dự án hiện tại)
- Composer
- Node.js >= 18 + npm
- MySQL/MariaDB
- Extension PHP cơ bản: `mbstring`, `openssl`, `pdo`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`, `fileinfo`

---

### Cấu trúc thư mục 

```text
messapp/
├── app/
│   ├── Events/                          # Event backend (broadcast/realtime)
│   ├── Http/
│   │   ├── Controllers/Api/             # API controllers hiện có (Auth, Friend, Message, User...)
│   │   ├── Middleware/                  # Middleware xử lý request
│   │   ├── Requests/                    # Form Request validate input
│   │   └── Resources/                   # API Resource transform dữ liệu trả về
│   ├── Models/                          # Eloquent models
│   ├── Providers/                       # Service providers Laravel
│   ├── Services/                        # Service/business logic
│   ├── Support/                         # Helper/support
│   └── Traits/                          # Traits dùng chung
│
├── bootstrap/                           # Bootstrap framework Laravel
├── config/                              # Cấu hình app (db, auth, sanctum, broadcasting...)
├── database/
│   ├── migrations/                      # Migration schema DB
│   ├── seeders/                         # Seed dữ liệu
│   ├── factories/                       # Factory dữ liệu test/dev
│   └── database.sqlite                  # SQLite local (nếu dùng)
│
├── public/
│   ├── build/                           # Asset frontend sau khi build Vite
│   ├── icons/                           # Static assets/icons
│   └── index.php                        # Entry public của Laravel
│
├── resources/
│   ├── css/                             # CSS nguồn
│   ├── js/
│   │   ├── api/                         # API clients frontend
│   │   ├── context/                     # React context (AuthContext...)
│   │   ├── realtime/                    # Echo/realtime client logic
│   │   ├── utils/                       # Utility JS
│   │   └── app.js                       # Entry React/Vite
│   └── views/
│       ├── Main.jsx                     # App shell React theo path
│       ├── main.blade.php               # Blade host mount React
│       ├── dashboard/                   # UI dashboard
│       ├── attendance/                  # UI attendance
│       ├── employees/                   # UI employee directory
│       ├── task/
│       │   ├── index.jsx                # Task board
│       │   └── components/dialog-task/
│       │       └── newTask.jsx          # Form tạo task mới
│       ├── message/                     # UI chat
│       ├── components/                  # Component dùng chung
│       └── account/                     # Login/signup/setting
│
├── routes/
│   ├── api.php                          # Định nghĩa REST API
│   ├── web.php                          # Route web (/, /dashboard, /tasks, /tasks/new...)
│   ├── channels.php                     # Channel auth cho broadcast
│   └── console.php                      # Route command artisan
│
├── storage/                             # Log, cache, runtime files
├── tests/
│   └── Feature/                         # Test tích hợp/feature
│
├── vendor/                              # Dependency PHP (Composer)
├── node_modules/                        # Dependency JS (npm)
├── artisan                              # CLI Laravel
├── composer.json                        # Khai báo package PHP
├── package.json                         # Khai báo package frontend
├── vite.config.js                       # Cấu hình Vite build
├── .env / .env.example                  # Biến môi trường
├── README.md                            # README chính
└── README_CODE                          # Tài liệu luồng code nội bộ
```

### Tech stack

- **Backend**: Laravel (PHP), Sanctum Auth, MySQL
- **Frontend**: React, Vite, MUI + Tailwind utility classes
- **Realtime**: Laravel Echo + Pusher protocol (driver `reverb`/`pusher`)
- **Build tools**: Composer, NPM

---

## Hướng dẫn setup dự án

### 1. Cài đặt dependency

```bash
composer install
npm install
```

### 2. Cấu hình môi trường local (SQLite)

```bash
copy .env.example .env
php artisan key:generate
if (!(Test-Path database\database.sqlite)) { New-Item database\database.sqlite -ItemType File }
php artisan migrate
```

SQLite được cấu hình sẵn cho môi trường local; không cần cài MySQL để chạy ứng dụng. Các migration hỗ trợ SQLite và MySQL/MariaDB.

### 3. Chạy ứng dụng

Trong VS Code, nhấn `Ctrl+Shift+B` và chọn **Run HRM Web**. Lệnh này khởi động Laravel, Vite, queue worker và Reverb.
Mở `http://127.0.0.1:8001`; đăng ký tài khoản tại `/signup` nếu chưa có tài khoản.

Để chạy thủ công, mở các terminal riêng:
```bash
php artisan serve --host=127.0.0.1 --port=8001
```

```bash
node node_modules/vite/bin/vite.js --host=127.0.0.1 --port=5185 --strictPort
```

```bash
php artisan reverb:start --host=127.0.0.1 --port=8080
```



### 5. Cách verify realtime

Sau khi chạy xong, kiểm tra:

1. `/api/me` tra ve `200`
2. Mở F12 -> Network kiểm tra:
   - tab socket đã có chưa
   - `POST /api/broadcasting/auth`

### 6. Lỗi thường gặp

### Thiếu APP_KEY

Lỗi:

```text
No application encryption key has been specified.
```

Cách sửa

```bash
cp .env.local .env
php artisan key:generate
php artisan config:clear
```
---

## Tài khoản & phân quyền (RBAC)

### Các role hệ thống
```text
super_admin
hr_admin
manager
employee
```

### Quyền chính (tóm tắt)

super_admin / hr_admin: quản lý tổ chức, nhân sự, attendance, tasks.
manager: quản lý nhân viên team, tasks, xem logs/report theo phạm vi team.
employee: xem/chỉnh trong phạm vi cá nhân (task của mình, attendance của mình).

### Set role admin (test)

```bash
php artisan tinker
```

```bash
$u = App\Models\User::where('phone_number', '01234567890')->first();
$u->role = 'super_admin';
$u->save();
```
