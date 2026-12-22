# Order Management System (OMS)

A full-stack Order Management System being developed as a technical assessment for Business Thrust Techsoft Pvt. Ltd. The application is intended to manage customers, products, inventory, orders, order assignments, order lifecycle, activity history, notifications, and operational reporting.

> **Project status:** Day 1 foundation and authentication work completed. Customer, product, inventory, order, dashboard, notification, and frontend business workflows are planned for subsequent implementation phases. This README intentionally distinguishes implemented functionality from planned functionality.

## Technology Stack

### Backend
- PHP 8.3+
- Laravel 13
- MySQL 8
- Laravel Sanctum (personal access tokens)
- Laravel Form Requests
- Laravel API Resources
- Dedoc Scramble (OpenAPI documentation)

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS / shadcn/ui / TanStack Query / React Hook Form / Zod / React Router are the intended frontend stack; add each to this list as it is installed and integrated.

## Repository Structure

```text
order-management-system/
├── backend/       # Laravel API
├── frontend/      # React + TypeScript application
├── docs/          # Architecture and technical documentation
├── postman/       # Postman collection (to be added)
└── README.md
```

## Implemented in Day 1

- Laravel backend project initialized.
- React + TypeScript + Vite frontend project initialized.
- MySQL database `oms_db` configured for local development.
- Role and permission schema created.
- One role per user is supported through `users.role_id`.
- Admin, Manager, and Staff roles seeded.
- Permission records and role-permission mappings seeded.
- Five demo users seeded.
- Laravel Sanctum installed.
- Authentication endpoints implemented:
  - `POST /api/auth/login`
  - `GET /api/auth/me`
  - `POST /api/auth/logout`
- Login endpoint is rate-limited.
- Scramble API documentation installed and configured with HTTP Bearer authentication.
- Authentication routes are visible and testable through the API documentation UI.

## Local Development Setup

### Prerequisites

- PHP 8.3 or newer
- Composer
- MySQL 8
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone <repository-url>
cd order-management-system
```

### 2. Backend setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configure the database values in `backend/.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=oms_db
DB_USERNAME=your_local_mysql_user
DB_PASSWORD=your_local_mysql_password
```

Create the database in MySQL, then run:

```bash
php artisan migrate --seed
php artisan serve
```

The API will normally be available at `http://127.0.0.1:8000`.

> Use local development credentials only. Never commit `.env`, real passwords, API keys, or access tokens.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Use the URL printed by Vite in the terminal.

## API Documentation

Scramble provides the interactive API documentation:

- UI: `http://127.0.0.1:8000/docs/api`
- OpenAPI JSON: `http://127.0.0.1:8000/docs/api.json`

For protected endpoints, use the **Authorize** control and provide the Sanctum personal access token as a Bearer token.

## Authentication API

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public; rate-limited | Authenticate user and issue token |
| GET | `/api/auth/me` | Bearer token | Return authenticated user and role permissions |
| POST | `/api/auth/logout` | Bearer token | Revoke the current access token |

### Demo accounts

The local database seeder creates these demo users:

| Role | Email |
|---|---|
| Admin | `admin@oms.test` |
| Manager | `manager@oms.test` |
| Staff | `staff1@oms.test` |
| Staff | `staff2@oms.test` |
| Staff | `staff3@oms.test` |

The current development seeder uses the shared local-only password `Password@123`. Change or remove these credentials before any public deployment. Do not use seeded credentials in production.

## Authorization Model

The current design assigns one role to each user. Roles are associated with permissions through a many-to-many pivot table.

- `roles`: available system roles.
- `permissions`: granular permission definitions.
- `permission_role`: role-to-permission mapping.
- `users.role_id`: user's assigned role.

The seeded roles are Admin, Manager, and Staff. Backend authorization must be enforced on every protected business operation; frontend visibility controls are not a security boundary.

## Architecture

The backend follows Laravel's conventional separation of responsibilities:

- **Routes:** define API endpoints and middleware.
- **Controllers:** coordinate HTTP requests and responses.
- **Form Requests:** validate incoming request data.
- **Models:** represent database entities and relationships.
- **API Resources:** control the JSON representation returned to clients.
- **Policies/Gates or permission middleware:** enforce authorization.
- **Services:** introduced only when a workflow has enough business complexity to justify them (for example, transactional order creation).

See [docs/architecture.md](docs/architecture.md) and [docs/database-design.md](docs/database-design.md).

## Database and Seed Data

Run migrations and seeders:

```bash
php artisan migrate --seed
```

The current Day 1 seeders create role, permission, role-permission, and demo-user data. Customer, product, and order seed data will be added with those modules.

## Testing and Verification

Backend test suite:

```bash
cd backend
php artisan test
```

Check routes:

```bash
php artisan route:list --path=api
php artisan route:list --path=docs
```

Check migration state:

```bash
php artisan migrate:status
```

Manual authentication verification can be performed from Scramble at `/docs/api` or with an API client. The login, authenticated-user, and logout routes have been exercised through the API documentation workflow during Day 1.

## Performance and Security Principles

The implementation will apply the following principles as the relevant modules are built:

- Validate all incoming data on the backend.
- Enforce authorization at the API layer.
- Protect mass assignment with explicit fillable fields or guarded attributes.
- Use parameterized Eloquent/query-builder operations.
- Avoid exposing passwords, tokens, secrets, or database credentials.
- Use database transactions for critical multi-table workflows.
- Use eager loading and database-level filtering/pagination.
- Add indexes based on actual query and relationship patterns.
- Recalculate order totals on the server; never trust client-submitted totals.
- Use row-level locking or equivalent concurrency controls for stock-sensitive operations.

## Development Plan

1. **Day 1 — Foundation:** project setup, database connection, RBAC schema and seeders, Sanctum authentication, API documentation.
2. **Day 2 — Core backend:** customers, products/inventory, orders, order items, status lifecycle, notes, audit/history.
3. **Day 3 — Delivery focus:** React workflows, dashboard/list/detail experiences, testing, API collection, documentation review, bug fixing and final verification.

The plan may be adjusted based on implementation and test results.

## Trade-offs and Decisions

- **Sanctum personal access tokens:** a straightforward token-based approach for a separate React SPA/API assessment. Stateful cookie authentication can be considered if the frontend and backend deployment topology calls for it.
- **One role per user:** implemented through a single nullable `role_id` foreign key. Permissions remain granular and are assigned to roles through a pivot table.
- **Scramble instead of manually maintained OpenAPI YAML:** API documentation is generated from Laravel routes and code, reducing duplicated documentation work.
- **No generic response trait/service:** use Laravel's native JSON responses and API Resources. Avoid abstraction that does not currently solve a real duplication or maintenance problem.
- **Services only for complex workflows:** keep simple CRUD logic in conventional Laravel components; introduce a service for multi-step transactional business operations where it improves clarity and testability.

## AI Usage

AI assistance is permitted by the assessment. The developer remains responsible for understanding, reviewing, testing, and being able to explain all submitted code.

AI assistance has been used as a development and mentoring aid for requirement breakdown, architecture discussion, implementation guidance, debugging, and documentation drafting. All generated or suggested code must be checked against the actual repository, run locally, and reviewed before submission. Record any material manual changes and test evidence in [docs/ai-usage.md](docs/ai-usage.md).

## Known Gaps at Day 1

The following are not claimed as complete yet:

- Customer and product CRUD APIs.
- Inventory movements and stock reservation/deduction policy.
- Order CRUD, pricing calculation, and order lifecycle enforcement.
- Order status history, notes, and audit logs.
- Dashboard metrics and revenue trends.
- Advanced order filters, sorting, and pagination.
- Notifications.
- Completed React screens and frontend route protection.
- Automated feature/component tests for the full assessment scope.
- Postman collection and final deployment instructions.
