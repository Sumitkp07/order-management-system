# Database Design

## 1. Overview

The OMS uses MySQL as its primary relational database.

The database supports authentication, role-based authorization, customer management, product management, order processing, inventory handling, and activity tracking.

The schema uses foreign keys, relational constraints, and indexes to maintain data integrity and support application queries.

## 2. Implemented Tables

### `users`
Stores application users.

- User identity and authentication details.
- `role_id` references the assigned role.
- Each user has one role.
- Users can be assigned to orders and can create order notes and activities.

### `roles`
Stores application roles.

- `id` — primary key.
- `name` — display name.
- `slug` — machine-readable role identifier.
- `description` — role description.

### `permissions`
Stores granular application permissions.

- `id` — primary key.
- `name` — display name.
- `slug` — permission identifier.
- `description` — permission description.

### `permission_role`
Pivot table connecting roles and permissions.

- `role_id` — foreign key to `roles.id`.
- `permission_id` — foreign key to `permissions.id`.
- Composite primary key prevents duplicate role-permission mappings.

### `personal_access_tokens`
Created by Laravel Sanctum to store API token records.

### `customers`
Stores customer information and contact details.

Supports customer search, filtering, active/inactive status, and customer-related order information.

### `products`
Stores product catalog information.

Includes product identifiers such as SKU, pricing, product status, and available stock.

### `orders`
Stores order-level information.

Includes order number, customer association, assigned user, order status, priority, order date, and financial totals.

### `order_items`
Stores products and quantities associated with an order.

Order items preserve product information snapshots, including product name, SKU, and unit price, so historical order details remain meaningful if catalog information changes later.

### `order_status_histories`
Stores order status transitions.

Records status changes and related information such as the previous status, new status, user responsible for the change, and timestamp.

### `order_notes`
Stores notes associated with orders and the users who created them.

### `activities`
Stores important application and order activity records for operational traceability.

## 3. Relationships

```text
roles 1 -------- * users

roles * -------- * permissions
       via permission_role

users 1 -------- * personal_access_tokens

customers 1 ---- * orders

users 1 -------- * orders
       (assigned user)

users 1 -------- * orders
       (created by)

orders 1 ------- * order_items

products 1 ----- * order_items

orders 1 ------- * order_status_histories

users 1 -------- * order_status_histories

orders 1 ------- * order_notes

users 1 -------- * order_notes
```

Eloquent relationships connect the relevant models and allow related records to be retrieved through the ORM.

## 4. Seeded Data

The database seeders provide realistic development data.

The current seed data includes:

- 5 demo users across Admin, Manager, and Staff roles.
- 29 granular permissions.
- 102 customers.
- 51 products.
- 500 orders.
- Multiple order statuses and priorities.
- Order items and notes.
- Approximately 1,800 order status history records.
- Approximately 1,801 activity records.

Seeders are designed to provide a usable local development environment.

## 5. Data Integrity and Business Rules

### Referential Integrity

Foreign keys maintain relationships between users, roles, customers, products, orders, and related records.

### Unique Identifiers

Unique constraints are used for identifiers such as email addresses, product SKUs, and order numbers where required by the application.

### Historical Order Data

Order items preserve product snapshots so changes to the product catalog do not alter previously created order details.

### Financial Calculations

Financial calculations are performed on the backend using integer minor currency units to avoid floating-point precision issues.

The backend calculates order totals rather than trusting financial values submitted by the frontend.

### Inventory Consistency

Inventory is updated through controlled order lifecycle operations.

- Draft and Pending orders do not deduct stock.
- Stock is deducted when an order is confirmed.
- Eligible cancellations restore previously deducted stock.
- Duplicate stock restoration is prevented.
- Database transactions and row-level locking protect inventory updates from concurrent modifications.

### Record History

Order status histories and activity records provide traceability for important order changes.

Customer and product records support deactivation rather than requiring deletion of records referenced by existing orders.

## 6. Indexing and Query Performance

Indexes are used to support frequently queried fields and relational lookups.

The application uses:

- Database-level filtering and sorting.
- Backend pagination.
- Eager loading for related records where required.
- Foreign key relationships.
- Indexes for frequently queried fields.

Indexes should be evaluated using actual query patterns and execution plans as data volume grows.

## 7. Current Scope and Limitations

- Inventory changes are handled through order lifecycle operations; a separate inventory movement ledger is not implemented.
- A dedicated `audit_logs` table is not part of