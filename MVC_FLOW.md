# Luồng hoạt động và mô hình MVC trong dự án

## Tổng quan

Dự án xây dựng một **MVC framework tùy chỉnh từ đầu**, không dùng bất kỳ framework PHP nào (không có Composer, không có vendor). Mọi thứ từ routing, controller, model đến render view đều được viết thủ công trong thư mục `core/`.

---

## Sơ đồ luồng xử lý một request

```
Browser gửi HTTP request
        │
        ▼
public/index.php          ← điểm vào duy nhất (web root)
        │
        ├─ require core/Database.php
        ├─ require core/Model.php
        ├─ require core/Controller.php
        ├─ require core/Router.php
        ├─ require core/Autoloader.php
        │
        ├─ Database::getInstance()   ← kết nối MySQL, chạy schema.sql
        ├─ $router = new Router()
        ├─ require app/routes/Product.php  ← đăng ký các routes
        │
        └─ $router->dispatch()
                │
                ├─ Đọc REQUEST_METHOD + REQUEST_URI
                ├─ So khớp với danh sách routes đã đăng ký
                │
                ├─ [Không khớp] → HTTP 404
                │
                └─ [Khớp] → khởi tạo Controller, gọi action
                                │
                                ├─ Controller gọi Model (truy vấn DB)
                                │
                                └─ Controller gọi view() hoặc json()
                                        │
                                  ┌─────┴──────┐
                                  ▼            ▼
                              view()        json()
                         render HTML     trả JSON
                              │
                         render view template
                         (ob_start/ob_get_clean)
                              │
                         nhúng vào layout
                              │
                         echo ra browser
```

---

## Các thành phần chi tiết

### 1. Entry Point — `public/index.php`

Đây là file duy nhất mà web server trỏ vào (document root là `public/`). Nó thực hiện 3 việc:

1. **Require** tất cả file core theo đúng thứ tự (Database trước vì Model phụ thuộc vào nó).
2. **Khởi động database** — `Database::getInstance()` tạo kết nối PDO, sau đó `runSchema()` chạy toàn bộ file `app/database/schema.sql` để đảm bảo các bảng đã tồn tại (`CREATE TABLE IF NOT EXISTS`).
3. **Khởi động router** — tạo instance Router, require các file route, rồi gọi `dispatch()`.

```php
$database = Database::getInstance();
$database->runSchema(__DIR__ . '/../app/database/schema.sql');

$router = new Router();
require __DIR__ . '/../app/routes/Product.php';

$router->dispatch();
```

---

### 2. Autoloader — `core/Autoloader.php`

Dùng `spl_autoload_register` để tự động `require` class khi cần, không cần `require` thủ công từng file model hay controller.

Thứ tự tìm kiếm:
1. `core/ClassName.php`
2. `app/models/ClassName.php`
3. `app/controllers/ClassName.php`

Nhờ autoloader, khi Router `new ProductController()`, PHP tự tìm và load `app/controllers/ProductController.php`.

---

### 3. Router — `core/Router.php`

**Đăng ký route** (trong `app/routes/Product.php`):

```php
$router->get('/products/{id}', [ProductController::class, 'show']);
$router->post('/products', [ProductController::class, 'store']);
```

Handler là một mảng `[ClassName, 'methodName']` hoặc một callable.

**Compile pattern** — `{id}` được chuyển thành regex capture group `([^/]+)`:
```
/products/{id}  →  #^/products/([^/]+)$#
```

**Dispatch** — khi nhận request:
1. Đọc `$_SERVER['REQUEST_METHOD']` và `$_SERVER['REQUEST_URI']`.
2. Duyệt qua danh sách routes, dùng `preg_match` so khớp URL.
3. Trích xuất tham số URL (ví dụ: `{id}` → `$id = "5"`).
4. Dùng **Reflection API** (`ReflectionMethod`) để đọc tên tham số trong method signature của controller, sau đó truyền đúng giá trị vào:

```php
// Router tự ánh xạ: route param 'id' → tham số $id trong method
public function show(string $id): void { ... }
```

---

### 4. Model — `core/Model.php` và `app/models/`

`Model` là abstract class, không có gì ngoài việc inject database vào `$this->db`:

```php
abstract class Model
{
    protected Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance(); // lấy cùng 1 instance (Singleton)
    }
}
```

Mỗi model cụ thể (ví dụ `Product`) kế thừa và viết các phương thức truy vấn bằng raw PDO:

```php
class Product extends Model
{
    public function all(?string $search = null): array
    {
        // dùng $this->db->pdo() để lấy đối tượng PDO gốc
        $stmt = $this->db->pdo()->prepare('SELECT ... WHERE name LIKE :search');
        $stmt->execute([':search' => '%' . $search . '%']);
        return $stmt->fetchAll(); // trả về array thuần
    }
}
```

Model **không biết gì về HTTP** — chỉ nhận/trả dữ liệu thuần.

---

### 5. Controller — `core/Controller.php` và `app/controllers/`

Controller là cầu nối giữa Router và Model/View. Nó:
- Nhận dữ liệu từ `$_GET`, `$_POST`, hoặc tham số URL.
- Gọi model để lấy/lưu dữ liệu.
- Chọn cách trả về: HTML (dùng `view()`) hoặc JSON (dùng `json()`).

```php
class ProductController extends Controller
{
    private Product $productModel;

    public function __construct()
    {
        $this->productModel = new Product(); // inject model
    }

    public function index(): void
    {
        $search = trim($_GET['search'] ?? '');
        $products = $this->productModel->all($search); // gọi model

        $this->view('products.index', [  // truyền data vào view
            'products' => $products,
            'title' => 'Product List',
            'search' => $search,
        ]);
    }

    public function show(string $id): void
    {
        $product = $this->productModel->findById((int) $id);
        $this->json(['data' => $product]); // trả JSON thay vì HTML
    }
}
```

**Hai phương thức trả về** của base Controller:

| Phương thức | Dùng khi | Cơ chế |
|---|---|---|
| `view($template, $data)` | Trả về trang HTML | Render view → nhúng vào layout |
| `json($payload, $statusCode)` | Trả về API JSON | Set header `Content-Type: application/json`, echo JSON |

---

### 6. View và Layout — cơ chế render 2 bước

**Bước 1** — Render view template vào buffer:

```php
// Controller gọi: $this->view('products.index', ['products' => [...]])

extract($data);        // $products, $title, $search trở thành biến cục bộ
ob_start();
require 'app/views/products/index.php';   // view template chạy, echo vào buffer
$content = ob_get_clean();               // $content = toàn bộ HTML của view
```

**Bước 2** — Nhúng `$content` vào layout:

```php
require 'app/views/layouts/main.php';
// Trong layout: <?= $content ?>  ← nội dung view được chèn vào đây
```

Kết quả: layout bao ngoài (`<html>`, `<head>`, `<body>`), view template điền phần `<body>`.

**Quy tắc đặt tên template**: dấu chấm `.` tương ứng với dấu `/` trong đường dẫn:
```
'products.index'  →  app/views/products/index.php
'layouts.main'    →  app/views/layouts/main.php
```

---

### 7. Database — `core/Database.php`

Dùng pattern **Singleton** — toàn bộ ứng dụng chỉ có một kết nối PDO duy nhất:

```php
public static function getInstance(): Database
{
    if (self::$instance === null) {
        self::$instance = new Database(); // kết nối một lần duy nhất
    }
    return self::$instance;
}
```

Cấu hình đọc từ file `.env` thông qua `app/config/database.php`. PDO được thiết lập:
- `ERRMODE_EXCEPTION` — lỗi SQL ném exception thay vì silent fail.
- `FETCH_ASSOC` — mặc định `fetchAll()` trả về mảng kết hợp (không phải object).

---

## Ví dụ end-to-end: `GET /products?search=hoa`

```
1. Browser  →  GET /products?search=hoa

2. public/index.php
   - Kết nối DB, chạy schema
   - Đăng ký route: GET /products → [ProductController, 'index']
   - $router->dispatch()

3. Router::dispatch()
   - method = GET, path = /products
   - Khớp pattern #^/products$#
   - Không có URL param
   - new ProductController() → gọi index()

4. ProductController::index()
   - $search = 'hoa'  (từ $_GET)
   - $products = $this->productModel->all('hoa')

5. Product::all('hoa')
   - Chạy: SELECT ... WHERE name LIKE '%hoa%'
   - Trả về: [['id'=>1, 'name'=>'Hoa hồng', 'price'=>50000, ...], ...]

6. ProductController::index()
   - $this->view('products.index', ['products'=>[...], 'title'=>'...', 'search'=>'hoa'])

7. Controller::view()
   - extract() → $products, $title, $search là biến cục bộ
   - ob_start() + require products/index.php → $content = "<main>...</main>"
   - require layouts/main.php → echo "<html>...$content...</html>"

8. Browser nhận HTML hoàn chỉnh
```

---

## Ví dụ end-to-end: `GET /products/3`

```
1. Browser  →  GET /products/3

2. Router khớp pattern #^/products/([^/]+)$#
   - routeParameters = ['id' => '3']
   - new ProductController() → chuẩn bị gọi show()

3. Router dùng ReflectionMethod để đọc: show(string $id)
   - Ánh xạ routeParameters['id'] = '3' → argument $id = '3'
   - Gọi show('3')

4. ProductController::show('3')
   - ctype_digit('3') → hợp lệ
   - $product = $this->productModel->findById(3)

5. Product::findById(3)
   - SELECT ... WHERE id = 3 LIMIT 1
   - Trả về: ['id'=>3, 'name'=>'...', 'price'=>...] hoặc null

6. ProductController::show()
   - $this->json(['data' => $product])

7. Controller::json()
   - http_response_code(200)
   - header('Content-Type: application/json')
   - echo json_encode(...)

8. Browser nhận JSON response
```

---

## Cấu trúc thư mục theo vai trò MVC

```
core/
├── Router.php       ← điều phối (không thuộc M/V/C, là "front controller")
├── Controller.php   ← base Controller
├── Model.php        ← base Model
├── Database.php     ← hạ tầng, phục vụ Model
└── Autoloader.php   ← hạ tầng, phục vụ toàn bộ

app/
├── routes/          ← khai báo mapping URL → Controller::action
├── controllers/     ← C: xử lý request, điều phối M và V
├── models/          ← M: truy vấn dữ liệu, không biết về HTTP
├── views/           ← V: template HTML, không chứa logic nghiệp vụ
│   └── layouts/     ← layout bao ngoài các view
├── config/          ← cấu hình (đọc .env)
└── database/        ← schema SQL

public/
└── index.php        ← entry point duy nhất
```
