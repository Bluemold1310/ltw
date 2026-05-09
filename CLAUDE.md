# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (web root is public/)
php -S localhost:8000 -t public

# Build Tailwind CSS (minified)
npm run build:css        # or: yarn run build:css

# Watch CSS during development
npm run watch:css        # or: yarn run watch:css

# Install Node dependencies (first time only)
npm install              # or: yarn install
```

There is no test suite and no linter configured.

## Setup

1. Copy `.env.example` to `.env` and fill in MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).
2. Run `npm install` to get the Tailwind build toolchain.
3. Run `npm run build:css` to compile `resources/css/app.css` → `public/assets/css/app.css`.
4. Start the PHP dev server — the app auto-runs `app/database/schema.sql` on first request via `core/Database.php`, creating all tables.

## Architecture

This is a **custom lightweight MVC framework** with no external PHP dependencies (no Composer, no vendor directory). Node.js is only used for the Tailwind CSS build step.

**Request flow:** `public/index.php` (bootstrap) → `core/Router.php` (URL matching) → Controller → Model → View → Layout

### Core (`core/`)

| File | Role |
|------|------|
| `Autoloader.php` | PSR-0-style loader; maps class names to `app/models/` and `app/controllers/` |
| `Router.php` | Regex URL matching with `{param}` syntax; dispatches to controller action |
| `Controller.php` | Base class: `view($template, $data)` renders into a layout; `json($data)` returns JSON response |
| `Model.php` | Abstract base: exposes `$this->db` (the singleton PDO wrapper) |
| `Database.php` | Singleton PDO; reads `.env` via `app/config/database.php`; runs `schema.sql` on construction |

### Application (`app/`)

- **`routes/`** — Route registration files (e.g., `Product.php`). All route files must be `require`-d in `public/index.php`.
- **`controllers/`** — One class per resource. Methods map to route actions; receive URL params as arguments.
- **`models/`** — Data-access layer over PDO. No ORM; write raw SQL.
- **`views/`** — Plain PHP templates. Nested under `views/<resource>/`. Rendered inside `views/layouts/main.php`.
- **`config/database.php`** — Parses `.env` and returns config array consumed by `Database.php`.
- **`database/schema.sql`** — Full schema (18 tables). Auto-executed on startup; uses `CREATE TABLE IF NOT EXISTS`.

### Adding a new resource

1. Create `app/models/Foo.php` extending `Model`.
2. Create `app/controllers/FooController.php` extending `Controller`.
3. Create `app/routes/Foo.php` with `$router->get(...)` / `$router->post(...)` calls.
4. `require` the route file in `public/index.php`.
5. Create views under `app/views/foo/`.

## Database

MySQL is required. The schema is defined in `app/database/schema.sql` and covers a full e-commerce domain: users, products, categories, carts, orders, vouchers, reviews, posts, contacts, FAQs, and a navigation/CMS system.

## Code style

Write code like a beginner PHP student, not a senior engineer. Specifically:
- Minimal blank lines between statements — don't add empty lines between every block
- No fancy alignment of `=>` or `=` operators across lines
- Simple, compact style overall

## CSS

Tailwind v3 with a custom `bloomy` pink color palette defined in `tailwind.config.js`. Source: `resources/css/app.css`. Output (committed): `public/assets/css/app.css`. Always rebuild CSS after changing Tailwind classes or config.
