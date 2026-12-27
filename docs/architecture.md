# Order Management System — Architecture

## 1. System Overview

The Order Management System (OMS) is a full-stack web application developed using Laravel, MySQL, React, and TypeScript.

The application provides authentication, role-based authorization, customer management, product management, order management, inventory handling, dashboard analytics, and REST API documentation.

The system follows a client-server architecture:

```text
React Frontend
      |
      | HTTP / JSON
      v
Laravel REST API
      |
      v
Authentication & Authorization
      |
      v
Controllers
      |
      v
Form Requests / Validation
      |
      v
Service Layer
      |
      v
Eloquent ORM
      |
      v
MySQL Database
```

The backend is responsible for business rules, validation, authorization, financial calculations, inventory updates, and order lifecycle management.

The frontend is responsible for presentation, user interaction, form handling, navigation, and API state management.

## 2. Technology Stack

### Backend

- Laravel 13
- PHP 8.3+
- MySQL 8
- Laravel Sanctum
- Laravel Policies and authorization
- Form Requests
- API Resources
- Eloquent ORM
- Laravel Service Classes
- Scramble API documentation

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- React Hook Form
- Zod
- Tailwind CSS
- Lucide React

### Testing and Development

- PHPUnit / Laravel Feature Tests
- Vite production build
- Git and GitHub
- Postman for API testing

## 3. Backend Architecture

The backend follows a layered architecture to keep responsibilities separated.

### Controllers

Controllers handle HTTP requests and responses.

Responsibilities:

- Receive validated requests.
- Call the appropriate service methods.
- Return consistent API responses.
- Avoid containing complex business logic.

### Form Requests

Form Requests handle request validation.

They are responsible for:

- Validating incoming data.
- Defining validation rules.
- Keeping validation logic separate from controllers.

### Service Layer

Service classes contain application-specific business logic.

Examples:

- Order creation and updates.
- Order status transitions.
- Inventory deduction and restoration.
- Financial calculations.
- Order assignment and activity recording.

Critical order operations are handled through database transactions.

### Models and Eloquent ORM

Eloquent models represent database entities and their relationships.

Relationships are used to retrieve related customers, products, users, order items, status histories, and activity records.

### API Resources

API Resources control the structure of API responses and prevent exposing internal model attributes that should not be returned to clients.

### Policies and Authorization

Backend authorization is implemented through Laravel authorization mechanisms.

Access is checked on the server rather than relying only on frontend visibility.

The application supports Admin, Manager, and Staff roles with permission-based access.

## 4. Authentication and Authorization

Laravel Sanctum is used for API token authentication.

Authentication flow:

1. User submits email and password.
2. Backend validates credentials.
3. Backend creates a Sanctum access token.
4. Frontend stores and sends the token with authenticated API requests.
5. Backend authenticates protected requests using Sanctum.

Authorization is enforced through roles, permissions, and policies.

The application supports:

- Admin
- Manager
- Staff

Staff access to orders is restricted according to assignment and permissions. Admin and Manager access is controlled by their assigned permissions.

## 5. Database Architecture

MySQL is used as the primary relational database.

The database is designed around the main business entities:

- Users
- Roles
- Permissions
- Customers
- Products
- Orders
- Order Items
- Order Notes
- Order Status Histories
- Activity Logs

Role and permission relationships are used for access control.

Orders are associated with customers, users, and order items.

Order items preserve product-related snapshots such as product name, SKU, and unit price so historical order information remains meaningful even if product details change later.

Order status histories and activity records maintain an operational history of important changes.

Foreign keys, indexes, and Eloquent relationships are used to maintain data integrity and support efficient queries.

## 6. Transaction Boundaries and Inventory Handling

Critical order operations use database transactions to maintain data consistency.

- Order creation and updates use transactional workflows.
- Product rows are locked using `lockForUpdate()` during inventory operations.
- Stock is deducted when an order is confirmed.
- Stock is restored when an eligible order is cancelled.
- Duplicate stock restoration is prevented.
- Financial calculations use integer minor currency units to avoid floating-point precision issues.
- Order status transitions are validated before updating the order.
- Status-change transactions use retry handling for concurrency-related failures.

The inventory policy is based on confirmation:

- Draft and Pending orders do not reduce available stock.
- Confirming an order checks available stock and deducts the required quantity.
- Cancelling an order after stock deduction restores the deducted quantity.
- Stock cannot be deducted when sufficient inventory is unavailable.

This approach keeps inventory updates consistent when multiple users attempt to confirm orders involving the same product.

## 7. Order Lifecycle

Orders follow controlled status transitions:

```text
Draft
  |
  v
Pending
  |
  v
Confirmed
  |
  v
Processing
  |
  v
Ready
  |
  v
Completed
```

Eligible orders can also be cancelled.

The backend validates every status transition and rejects invalid transitions.

Completed and Cancelled orders are terminal states.

Status changes are recorded in order status history and activity records to maintain traceability.

## 8. Frontend Architecture

The frontend is developed using React and TypeScript with a feature-oriented structure.

Main feature areas:

- Authentication
- Dashboard
- Customers
- Products
- Orders

### API Communication

Axios is used for HTTP communication with the Laravel REST API.

Authentication tokens are included in protected API requests.

### Server State Management

TanStack Query manages server state.

It provides:

- API data fetching.
- Query caching.
- Mutation handling.
- Query invalidation.
- Loading and error states.

### Forms and Validation

React Hook Form manages form state and submission.

Zod is used for frontend schema validation.

Backend validation remains authoritative.

### Routing

React Router manages application navigation and protected application routes.

### User Interface

Reusable components are used for common interface elements.

Major screens provide loading, empty, and error states.

## 9. Dashboard Analytics

Dashboard metrics are calculated from database records through backend APIs.

The dashboard provides:

- Total orders.
- Pending orders.
- Confirmed orders.
- Processing orders.
- Completed orders.
- Cancelled orders.
- Total revenue.
- Average order value.
- Total customers.
- Total products.
- Order status distribution.
- Revenue trends.

Revenue trends currently use `order_date` because a separate `completed_at` timestamp is not maintained.

## 10. Performance Considerations

The following practices are used to support maintainability and query performance:

- Eager loading of related models where required.
- Backend pagination for listing APIs.
- Database indexes for frequently queried fields.
- Filtering and sorting at the database level.
- TanStack Query caching for server state.
- Database transactions for critical operations.
- Row-level locking for inventory updates.

For larger workloads, further improvements could include Redis caching, background jobs, query monitoring, and database read replicas.

## 11. Security Considerations

Security is enforced at the backend and API levels.

- Sanctum authentication protects private API routes.
- Role and permission checks restrict access.
- Policies enforce resource-level authorization.
- Form Requests validate incoming data.
- Financial values are calculated on the backend.
- Passwords are stored using secure hashing.
- Sensitive model attributes are excluded from API responses.
- Database transactions protect critical business operations.
- Local environment secrets are kept outside version control.

Frontend restrictions are not treated as a replacement for backend authorization.

## 12. Testing

Backend functionality is covered through Laravel feature tests.

The test coverage includes authentication, customer APIs, product APIs, order operations, status transitions, and authorization.

The latest verified backend test run reported 57 passing tests.

Frontend functionality was verified through production builds and manual UI testing. Dedicated frontend automated component tests are not included.

## 13. Current Limitations

- Basic in-app notification management, including read/unread and mark-as-read operations, is not implemented.
- Real-time notification delivery and WebSockets are not implemented.
- Frontend automated component tests are not included.
- A Postman collection is not included; API documentation is available through Laravel Scramble.
- Per-item discounts and taxes are not separately tracked; financial adjustments are handled at the order level.
- Revenue trends use `order_date` because a separate completion timestamp is not maintained.

## 14. Future Improvements

Possible improvements include:

- In-app notification management.
- Queue-based notification delivery.
- Real-time updates using WebSockets.
- Frontend automated tests.
- CSV and PDF order exports.
- Redis caching for frequently accessed data.
- More detailed reporting and analytics.
- Dedicated order completion timestamps.

These improvements are outside the currently implemented scope.