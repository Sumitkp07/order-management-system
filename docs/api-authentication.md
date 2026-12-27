# API Reference — Authentication

## 1. API Overview

The OMS backend exposes RESTful APIs through Laravel.

Local development base URL:

```text
http://127.0.0.1:8000
```

All API endpoints are prefixed with `/api`.

Protected endpoints require a valid Laravel Sanctum Bearer token.

## 2. Authentication Endpoints

### 2.1 Login

`POST /api/auth/login`

Authentication: Not required.

Rate limit: 5 attempts per minute.

Request:

```json
{
  "email": "admin@oms.test",
  "password": "Password@123"
}
```

Successful response shape:

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": 1,
      "name": "Administrator",
      "email": "admin@oms.test",
      "role": {
        "id": 1,
        "name": "Administrator",
        "slug": "admin",
        "permissions": []
      }
    },
    "token": "<sanctum-token>",
    "token_type": "Bearer"
  }
}
```

The permissions array contains the permission slugs assigned to the authenticated user's role.

Exact user IDs and permission values depend on the current database seed state.

Possible errors:

- `422 Unprocessable Entity` — request validation failure.
- `401 Unauthorized` — invalid email or password.
- `429 Too Many Requests` — login rate limit exceeded.

### 2.2 Authenticated User

`GET /api/auth/me`

Authentication: Bearer token required.

Headers:

```http
Authorization: Bearer <sanctum-token>
Accept: application/json
```

Returns the authenticated user through `UserResource`, including the loaded role and role permissions.

Possible errors:

- `401 Unauthorized` — missing, invalid, or revoked token.

### 2.3 Logout

`POST /api/auth/logout`

Authentication: Bearer token required.

Headers:

```http
Authorization: Bearer <sanctum-token>
Accept: application/json
```

Successful response:

```json
{
  "success": true,
  "message": "Logout successful."
}
```

The current access token is deleted. Subsequent requests using that token should fail authentication.

Possible errors:

- `401 Unauthorized` — missing, invalid, or revoked token.

## 3. Authorization

The application supports the following roles:

- Admin
- Manager
- Staff

Authorization is enforced by the backend using permissions and Laravel authorization mechanisms.

Protected routes require authentication, and individual operations enforce their required permissions.

Staff order access is restricted according to order assignment and permissions.

Frontend visibility restrictions are not considered a replacement for backend authorization.

## 4. Authenticated Request Example

Example request to a protected endpoint:

```http
GET /api/orders
Authorization: Bearer <sanctum-token>
Accept: application/json
```

The backend validates the token and checks the authenticated user's permissions before returning the requested data.

## 5. API Documentation

Laravel Scramble provides generated API documentation.

Documentation UI:

```text
GET /docs/api
```

OpenAPI JSON:

```text
GET /docs/api.json
```

Use the documentation UI's authorization control to provide a Bearer token when testing protected endpoints.

The generated documentation covers the available API routes and their request and response definitions.

## 6. Security Notes

- Never commit real credentials, API tokens, or environment secrets.
- Never log raw request bodies containing passwords or tokens.
- Passwords are verified using secure hashing.
- Login requests are rate limited.
- Protected API routes use Sanctum authentication.
- Authorization is checked on the backend.
- The frontend must send the access token with protected API requests.
- Production deployments must use HTTPS and an appropriately secure token-handling strategy.

## 7. Local Demo Accounts

The local seed data provides demo accounts for Admin, Manager, and Staff roles.

The shared local development password is:

```text
Password@123
```

These credentials are for local assessment/demo use only and must not be used in production.