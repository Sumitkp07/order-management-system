# Architecture — Day 1 Baseline

## 1. System shape

The application is organized as a React client consuming a Laravel REST API backed by MySQL.

```text
React + TypeScript SPA
        |
        | HTTPS / JSON + Bearer token
        v
Laravel API
  ├── Routes + Middleware
  ├── Form Requests
  ├── Controllers
  ├── API Resources
  ├── Eloquent Models
  └── Authorization (Policies / Gates / permission checks)
        |
        v
      MySQL
```

This is the intended system boundary. The current Day 1 implementation covers the project foundation, RBAC persistence, token authentication, and API documentation. Business modules are not yet implemented.

## 2. Backend responsibilities

| Layer | Responsibility |
|---|---|
| Routes | HTTP method, URL, middleware, controller action |
| Middleware | Authentication, throttling, and later permission checks |
| Form Requests | Input validation and request authorization where appropriate |
| Controllers | HTTP orchestration; avoid complex domain logic |
| Models | Persistence, relationships, casts, mass-assignment protection |
| API Resources | Stable and intentional JSON output |
| Policies/Gates | Resource/action authorization |
| Services | Complex use cases and transactional workflows only |
| Events/Listeners/Jobs | Decoupled side effects where useful; not added without a concrete need |

## 3. Authentication

Laravel Sanctum personal access tokens are used for API authentication.

1. Client sends email and password to `POST /api/auth/login`.
2. The backend validates the request and verifies the password hash.
3. The backend issues a Sanctum token.
4. Client sends `Authorization: Bearer <token>` to protected endpoints.
5. `auth:sanctum` resolves the authenticated user.
6. `POST /api/auth/logout` deletes the current access token.

The login route is rate-limited. Tokens and passwords must never be written to application logs or returned except for the token returned once at successful login.

## 4. Authorization and RBAC

A user has one role through `users.role_id`. A role can have many permissions and a permission can belong to many roles.

Role assignment is not itself sufficient authorization: each protected operation must check the required permission on the backend. React may hide unavailable actions for usability, but direct API calls must still be rejected.

The current seed data defines Admin, Manager, and Staff roles and maps granular permission slugs to each role. Review the role-permission seeder whenever permissions are added or changed.

## 5. API documentation

Dedoc Scramble generates an OpenAPI document from the Laravel application.

- Interactive UI: `/docs/api`
- OpenAPI JSON: `/docs/api.json`
- HTTP Bearer security scheme is configured.
- Login is public; authenticated endpoints use Bearer authentication.

Keep route names, validation rules, request examples, and response structures clear so generated documentation remains useful. Verify docs after adding each API module.

## 6. Transaction boundaries

Simple read operations do not need a service layer or explicit transaction. Multi-step business operations must use a database transaction. Order creation will eventually need a carefully designed transaction covering order, items, totals, stock changes, history/activity, and audit records.

Inventory updates must be concurrency-safe (for example, locking the relevant product rows within the transaction) to prevent overselling.

## 7. Error handling and response format

Use Laravel validation responses for invalid requests and explicit HTTP status codes for authentication, authorization, missing resources, and business-rule conflicts. Keep successful responses and errors predictable. Do not introduce a global response abstraction unless the project develops a real need for it.

## 8. Frontend boundaries

The React application owns presentation, form interaction, client-side validation, navigation, and API state. The backend remains authoritative for validation, permissions, financial calculations, and order lifecycle rules.

The intended frontend libraries should be documented as implemented only after they are installed and used. Major screens must eventually provide loading, empty, and error states.

## 9. Performance approach

- Paginate large collections on the server.
- Filter and sort in SQL rather than loading all rows into React.
- Eager-load relationships used by list/detail resources.
- Add indexes to foreign keys and frequently queried filter/sort columns.
- Select only required columns where appropriate.
- Inspect query plans and query counts when list endpoints are implemented.
