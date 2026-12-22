# API Reference — Authentication (Day 1)

Base URL for local development: `http://127.0.0.1:8000`

All endpoints are prefixed with `/api`.

## Authentication endpoints

### 1. Login

`POST /api/auth/login`

Authentication: Not required. Rate limited to 5 attempts per minute.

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

The permission array contains the permissions associated with the authenticated user's role. Exact user IDs and permission values depend on the current database seed state.

Possible errors:
- `422 Unprocessable Entity` — request validation failure.
- `401 Unauthorized` — invalid email or password.
- `429 Too Many Requests` — login rate limit exceeded.

### 2. Authenticated user

`GET /api/auth/me`

Authentication: Bearer token required.

Header:

```http
Authorization: Bearer <sanctum-token>
Accept: application/json
```

Returns the authenticated user through `UserResource`, including the loaded role and role permissions.

Possible errors:
- `401 Unauthorized` — missing, invalid, or revoked token.

### 3. Logout

`POST /api/auth/logout`

Authentication: Bearer token required.

Header:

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

The current access token is deleted. Subsequent use of that token should fail authentication.

Possible errors:
- `401 Unauthorized` — missing, invalid, or revoked token.

## API documentation UI

Scramble:
- `GET /docs/api`
- `GET /docs/api.json`

Use the UI's authorization control to provide the token for protected endpoints.

## Notes

- The login endpoint returns the token only after successful credential verification.
- Never log raw request bodies containing passwords or tokens.
- The frontend must store and transmit credentials/tokens using an appropriately secure strategy for the deployment environment.
- This document describes the Day 1 authentication endpoints only. New module endpoints should be documented as they are implemented.
