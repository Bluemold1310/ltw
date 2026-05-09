# LTWeb 252 PHP

Website ban hang duoc xay dung cho bai tap lon mon Lap trinh Web. Project su dung PHP thuan theo mo hinh MVC tu viet, MySQL de luu tru du lieu, Tailwind CSS va jQuery cho giao dien va tuong tac phia client.

## Cong nghe su dung

- PHP >= 8.0
- MySQL >= 5.0
- NodeJS >= 20.14
- Tailwind CSS
- jQuery

Project khong su dung PHP Framework, CMF hoac CMS. Cac thanh phan MVC nhu router, controller, model, database va autoloader duoc viet trong thu muc `core/`.

## Cai dat va chay project

### 1. Cau hinh database

Tao database MySQL:

```sql
CREATE DATABASE ltweb_252 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Tao file `.env` tu file mau:

```bash
cp .env.example .env
```

Cap nhat thong tin ket noi database trong `.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ltweb_252
DB_USER=root
DB_PASSWORD=
DB_CHARSET=utf8mb4
```

Khi ung dung duoc chay, file `app/database/schema.sql` se duoc nap tu dong de tao cac bang can thiet neu chua ton tai.

### 2. Cai dat package frontend

Co the dung `npm` hoac `yarn`:

```bash
npm install
```

Hoac:

```bash
yarn install
```

Build file CSS:

```bash
npm run build:css
```

Trong qua trinh phat trien giao dien, co the dung:

```bash
npm run watch:css
```

### 3. Seed du lieu mau

Chay lenh sau de tao danh muc, san pham va tai khoan mau:

```bash
php app/database/seeders/run.php
```

Tai khoan demo:

| Vai tro | Email | Mat khau |
| --- | --- | --- |
| Admin | `admin@bloomy.com` | `password1!` |
| Member | `huy.821183@gmail.com` | `password1!` |

### 4. Khoi dong server

Chay project bang PHP built-in server:

```bash
php -S localhost:8000 -t public
```

Sau do truy cap:

```text
http://localhost:8000
```

Trang quan tri:

```text
http://localhost:8000/admin
```

## Cau truc thu muc

```text
ltweb-252-php/
├── app/
│   ├── config/          Cau hinh ket noi database
│   ├── controllers/     Controller xu ly request
│   ├── database/        Schema SQL va seeders
│   ├── models/          Model thao tac voi database
│   ├── routes/          Khai bao URL va controller tuong ung
│   └── views/           Giao dien nguoi dung va admin
├── core/
│   ├── Autoloader.php   Tu dong load class
│   ├── Controller.php   Base controller
│   ├── Database.php     Ket noi MySQL va chay schema
│   ├── Model.php        Base model
│   └── Router.php       Dieu huong request
├── public/
│   ├── index.php        Entry point cua ung dung
│   └── assets/          CSS, hinh anh va tai nguyen public
├── resources/
│   └── css/             Source CSS dung de build Tailwind
├── MVC_FLOW.md          Mo ta chi tiet luong MVC
└── README.md
```

## Luong hoat dong cua project

Tat ca request di vao `public/index.php`. File nay khoi tao session, nap cac class trong `core/`, ket noi database, chay schema, nap cac file route trong `app/routes/`, sau do goi router de dispatch request.

Router so khop URL voi cac route da khai bao. Khi tim thay route phu hop, router khoi tao controller va goi action tuong ung. Controller nhan input tu request, goi model de truy van hoac cap nhat database, sau do render view hoac tra ve JSON.

Chi tiet luong MVC duoc trinh bay trong `MVC_FLOW.md`.

## Chuc nang chinh

### Khach

- Xem danh sach san pham
- Tim kiem san pham
- Xem chi tiet san pham
- Dang ky, dang nhap
- Them san pham vao gio hang
- Dat hang va thanh toan

### Thanh vien

- Cap nhat thong tin ca nhan
- Doi mat khau
- Xem danh sach don hang

### Quan tri vien

- Quan ly dashboard admin
- Quan ly san pham
- Quan ly danh muc
- Quan ly don hang va trang thai don hang
- Quan ly nguoi dung
- Quan ly danh gia san pham

## Quy tac dat ten

### Model

Ten file model dung dang so it va trung voi ten class:

```text
Product.php
Order.php
User.php
```

### Controller

Ten controller co hau to `Controller`:

```text
ProductController.php
OrderController.php
AuthController.php
```

### Route

Moi nhom route duoc tach thanh mot file rieng trong `app/routes/`:

```text
Product.php
Auth.php
Cart.php
Admin.php
```

### View

View duoc chia theo tung nhom tinh nang:

```text
app/views/
├── auth/
├── products/
├── admin/
├── layouts/
└── errors/
```

Controller render view bang ten co dau cham, vi du `products.index` se duoc map toi `app/views/products/index.php`.
