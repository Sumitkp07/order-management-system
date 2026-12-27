# Order Management System (OMS)

A full-stack Order Management System developed as a technical assessment for **Business Thrust Techsoft Pvt. Ltd.**

The application provides customer and product management, order creation and lifecycle management, inventory handling, role-based access control, order assignments, activity history, and operational dashboard analytics.

The system follows a React frontend and Laravel REST API architecture backed by MySQL.

## Technology Stack

### Backend
- PHP 8.3+
- Laravel 13
- MySQL 8
- Laravel Sanctum
- Laravel Form Requests
- Laravel API Resources
- Policies and permission-based authorization
- Service-layer business logic
- Database transactions and row-level locking
- Dedoc Scramble (OpenAPI API documentation)

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- TanStack Query
- React Hook Form
- Zod
- React Router
- Axios
- Lucide React

## Features Implemented

### Authentication and Authorization
- Token-based authentication using Laravel Sanctum.
- Login, authenticated-user and logout endpoints.
- Admin, Manager and Staff roles.
- Granular role-permission mapping.
- Backend authorization for protected operations.
- Staff access restricted to assigned orders where applicable.
- Login rate limiting.

### Customer Management
- Customer listing with search, filters and pagination.
- Create and update customers.
- Customer detail page.
- Customer order statistics and recent orders.
- Customer deactivation.
- Backend validation and authorization.

### Product Management
- Product listing and search.
- Product creation and editing.
- Product status management.
- SKU, price and stock quantity management.
- Stock availability validation during order confirmation.

### Order Management
- Create, view and update orders.
- Order listing with search, filters, sorting and pagination.
- Search by order number, customer and product-related fields supported by the API.
- Order priorities and employee assignment.
- Order detail page with customer information, items and financial summary.
- Add order notes.
- View order activity and status history.
- Backend validation of order updates and status transitions.

### Order Lifecycle

Supported statuses:

`Draft → Pending → Confirmed → Processing → Ready → Completed`

Orders can also be cancelled when the current status allows it.

Invalid status transitions are rejected by the backend. Completed and cancelled orders are terminal states.

### Inventory Handling

The application uses the following stock approach:

- Stock is not deducted when an order is initially created.
- Inventory is deducted when an order is confirmed.
- Product rows are locked during stock-sensitive operations.
- Available stock is validated before deduction.
- Cancelling an order restores previously deducted stock.
- Duplicate stock restoration is prevented.
- Critical order and inventory operations run inside database transactions.

### Dashboard
- Total orders.
- Pending, confirmed, processing, completed and cancelled orders.
- Total revenue.
- Average order value.
- Total customers.
- Total products.
- Order status distribution.
- Revenue trend visualization.
- Period-based dashboard filtering.

Dashboard data is retrieved from the backend rather than hardcoded frontend statistics.

## Architecture

### Backend Architecture

The backend follows a separation-of-concerns approach:

| Layer | Responsibility |
|---|---|
| Routes | API endpoints and middleware |
| Controllers | HTTP request coordination |
| Form Requests | Request validation |
| Models | Database entities and relationships |
| API Resources | Consistent API response representation |
| Policies / Permissions | Backend authorization |
| Services | Complex business workflows |
| Database Transactions | Atomic multi-step operations |

Complex order operations are handled through service classes instead of putting business logic directly inside controllers.

### Frontend Architecture

The frontend uses feature-oriented organization.

- React components for reusable UI.
- TypeScript for type safety.
- React Router for navigation.
- TanStack Query for server-state management.
- Axios for API communication.
- React Hook Form and Zod for form handling and validation.
- Tailwind CSS for styling.

Loading, empty and error states are implemented across the main application workflows.

## Database and Seed Data

The application uses Laravel migrations, models, factories and seeders.

The database includes the core entities required for authentication, RBAC, customers, products, orders, order items, order status history, notes and activity tracking.

### Seeded Demo Data

The development seeder creates:

| Entity | Seeded Records |
|---|---:|
| Users | 5 |
| Customers | 102 |
| Products | 51 |
| Orders | 500 |
| Order status histories | 1,800 |
| Activity records | 1,801 |

Seed data includes multiple order statuses, priorities, order items, notes and activity history.

The seeder is designed to support repeatable local development.

## Local Development Setup

### Prerequisites

- PHP 8.3+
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

# Alternative for Windows PowerShell
Copy-Item .env.example .env

Configure the database connection in `backend/.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=oms_db
DB_USERNAME=your_local_mysql_user
DB_PASSWORD=your_local_mysql_password
```

Create the `oms_db` database in MySQL.

Run migrations and seeders:

```bash
php artisan migrate --seed
```

Start the Laravel development server:

```bash
php artisan serve
```

The API will normally be available at:

`http://127.0.0.1:8000`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite.

Ensure the frontend API base URL is configured to point to the running Laravel API.

### 4. Demo Accounts

The development seeder creates the following accounts:

| Role | Email |
|---|---|
| Admin | admin@oms.test |
| Manager | manager@oms.test |
| Staff | staff1@oms.test |
| Staff | staff2@oms.test |
| Staff | staff3@oms.test |

Shared local development password:

`Password@123`

**Security:** These credentials are for local assessment/demo use only. Never use them in production or expose real credentials, tokens, API keys or `.env` files in Git.

## API Documentation

Interactive API documentation is available through Laravel Scramble.

- API documentation: `http://127.0.0.1:8000/docs/api`
- OpenAPI JSON: `http://127.0.0.1:8000/docs/api.json`

Protected endpoints use Laravel Sanctum Bearer token authentication.

Use the Authorize control in the documentation UI to provide a valid access token.

### Main API Areas

| Area | Functionality |
|---|---|
| Authentication | Login, current user, logout |
| Customers | Listing, creation, details, updates and deactivation |
| Products | Listing, creation, updates and status management |
| Orders | Listing, creation, details, updates and deletion where permitted |
| Order Status | Lifecycle transitions |
| Order Assignment | Employee assignment |
| Order Notes | Add notes |
| Order Activity | Activity and status history |
| Dashboard | Metrics and analytics |
| Employees | Employee listing for assignment |

All protected operations enforce backend authentication and authorization.

## Testing

### Backend

Run the Laravel test suite:

```bash
cd backend
php artisan test
```

**Latest verified result:** 57 tests passed.

The backend tests cover authentication, customer and product operations, order workflows, validation, authorization and order lifecycle behavior.

### Frontend

Run a production build:

```bash
cd frontend
npm run build
```

The production build runs TypeScript compilation followed by Vite bundling.

Frontend automated component tests are not currently included.

### Additional Verification

Check registered API routes:

```bash
php artisan route:list --path=api
```

Check migration status:

```bash
php artisan migrate:status
```

## Security and Performance Considerations

- Backend request validation through Laravel Form Requests.
- Backend authorization rather than relying on frontend visibility.
- Mass-assignment protection through model configuration.
- Eloquent and query-builder parameter binding.
- Sanctum token authentication.
- Rate limiting on login.
- Sensitive fields are excluded from API responses.
- Database transactions for critical business operations.
- Row-level locking for inventory-sensitive operations.
- Eager loading to avoid unnecessary relationship queries.
- Database-level filtering, sorting and pagination.
- Server-side calculation of order financial values.
- Product and order data validation before business operations.

## Important Implementation Decisions

### Sanctum Personal Access Tokens

Sanctum token authentication provides a straightforward authentication mechanism for the separate React frontend and Laravel API.

### One Role per User

Each user is associated with one role through `users.role_id`. Permissions are assigned to roles through a many-to-many relationship.

### Service Layer for Complex Workflows

Simple operations use conventional Laravel controllers and models. Complex order workflows use service classes to keep transactional business logic separate from HTTP concerns.

### Inventory Deduction on Confirmation

Stock is deducted when an order is confirmed rather than when a draft order is created. This avoids reserving inventory for incomplete orders. Cancellation restores stock only when a previous deduction occurred.

### Integer-Based Financial Calculations

Financial calculations use integer minor units to avoid floating-point precision issues in order totals.

### Scramble API Documentation

Scramble generates API documentation from the Laravel application, reducing the need to maintain a separate manually written OpenAPI specification.

## Known Limitations

The following limitations are documented intentionally:

- In-app notification management (read/unread, mark as read and mark all as read) is not implemented.
- Real-time notification delivery and WebSocket integration are not implemented.
- Postman collection is available at `postman/OMS-Postman-Collection.json`.
- Interactive API documentation is available through Scramble at `/docs/api`.
- Postman request execution against the local API has not been verified.
- Per-item discount and tax values are not tracked separately. The current financial calculation uses order-level discount and tax values.
- Revenue trend reporting uses the order date because a separate completed timestamp is not currently maintained.
- Frontend automated component tests are not currently included.
- The current production build reports a JavaScript chunk-size warning. The build completes successfully; further code splitting can improve bundle loading.

## Challenges and Solutions

### Concurrent Inventory Updates
Used database transactions and row-level locking to prevent race conditions during stock updates.

### Order Lifecycle Validation
Implemented controlled status transitions to prevent invalid order state changes.

### Financial Calculation Accuracy
Used integer-based calculations in minor currency units to avoid floating-point precision issues.

### Role-Based Authorization
Implemented backend authorization to ensure users can access only the resources permitted by their roles.

## Repository Structure

```text
order-management-system/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   ├── Models/
│   │   └── Services/
│   ├── database/
│   │   ├── factories/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   └── tests/
├── frontend/
│   └── src/
│       ├── components/
│       ├── features/
│       ├── api/
│       └── ...
├── docs/
├── postman/
└── README.md
```

## AI Usage

### Tool Used
- ChatGPT

### Areas of Assistance
- Requirement analysis and technical planning.
- Database and API design discussions.
- Implementation guidance and debugging.
- Code review and edge-case identification.
- README and technical documentation.

### Manual Review and Verification
AI-generated suggestions were reviewed and adapted according to the actual assessment requirements and project architecture.

Backend functionality was verified through Laravel feature tests. Frontend functionality was verified through production builds and manual UI testing.

All final implementation decisions and code changes were reviewed manually.

---

**Developed as a full-stack technical assessment project for Business Thrust Techsoft Pvt. Ltd.**