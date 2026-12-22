# Database Design — Day 1

## 1. Implemented tables

The following application tables have been created for the initial RBAC foundation (in addition to Laravel's default users/cache/jobs tables and Sanctum's token table).

### `roles`
- `id` — primary key
- `name` — display name
- `slug` — stable machine-readable role identifier
- `description` — role description

### `permissions`
- `id` — primary key
- `name` — display name
- `slug` — stable permission identifier
- `description` — permission description

### `permission_role`
- `role_id` — foreign key to `roles.id`
- `permission_id` — foreign key to `permissions.id`
- Composite primary key across `role_id` and `permission_id` prevents duplicate mappings.

### `users`
- Laravel user columns.
- `role_id` — nullable foreign key to `roles.id`.
- The current relationship is one role per user.
- Role deletion is restricted while referenced by users.

### `personal_access_tokens`
Created by Laravel Sanctum to store token metadata and hashed token values.

## 2. Relationships

```text
roles 1 ─────── * users
roles * ─────── * permissions
          via permission_role
users 1 ─────── * personal_access_tokens
```

Eloquent relationships implemented:
- `User::role()` — belongsTo
- `Role::users()` — hasMany
- `Role::permissions()` — belongsToMany
- `Permission::roles()` — belongsToMany

## 3. Seeded role model

Three roles are seeded:
- `admin`
- `manager`
- `staff`

The permission seeder currently defines 29 granular permission slugs. Role mappings are assigned by the role-permission seeder. The role-permission counts verified during Day 1 were Admin: 29, Manager: 16, Staff: 9.

Permission slugs are identifiers used by authorization checks; avoid using display labels as programmatic permission keys.

## 4. Planned business tables

These are design areas for upcoming modules, not claims that migrations already exist.

| Table | Purpose | Key design considerations |
|---|---|---|
| `customers` | Customer profile and contact details | Active/deactivated state; searchable name/email/phone |
| `products` | Product catalog | Unique SKU; price; active state; stock quantity |
| `orders` | Order header | Unique order number; customer; assigned user; status; priority; dates; financial totals |
| `order_items` | Products and quantities in an order | Snapshot unit price and item-level calculated values |
| `order_status_histories` | Status transition history | Previous/new status, actor, remarks, timestamp |
| `order_notes` | User notes on an order | Order, author, body, created timestamp |
| `audit_logs` | Important business changes | Actor, action, subject, old/new values, timestamp |
| `inventory_movements` | Stock ledger | Product, quantity delta, movement type, related order, actor |
| Laravel notifications | Read/unread notifications | Recipient, notification payload, read timestamp |

Final columns, constraints, and indexes must be documented after the migrations are designed and implemented.

## 5. Data integrity principles

- Use foreign keys for relational integrity.
- Use unique constraints for stable identifiers such as email and SKU where the business rule requires uniqueness.
- Use decimal columns for money; do not use floating-point columns for financial amounts.
- Store order-item unit-price snapshots so historical orders do not change when the catalog price changes.
- Preserve order/customer history; prefer deactivation over hard deletion for records referenced by orders.
- Define stock deduction and restoration rules before implementing order transitions.
- Use transactions and row locks for inventory-sensitive order operations.
- Add indexes based on actual filters, joins, and sort operations; avoid speculative indexes.

## 6. Day 1 verification

The RBAC migrations ran successfully. The seeded role-permission counts were queried and verified in Tinker. Authentication and Sanctum token storage were also configured.
