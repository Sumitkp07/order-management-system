# Development Log

## Day 1 — Foundation and authentication

### Completed
- Initialized repository structure with backend, frontend, docs, and postman areas.
- Created Laravel backend and React + TypeScript + Vite frontend.
- Configured local MySQL database.
- Created role, permission, and role-permission tables.
- Added nullable `role_id` foreign key to users; one role per user.
- Implemented Eloquent relationships for User, Role, and Permission.
- Seeded Admin, Manager, and Staff roles.
- Seeded 29 permissions and role mappings.
- Seeded five local demo users.
- Installed Laravel Sanctum and created personal access token storage.
- Implemented login, authenticated-user, and logout API routes.
- Added login throttling.
- Installed and configured Dedoc Scramble.
- Verified Bearer security scheme in generated OpenAPI document.
- Exercised authentication routes through the API documentation UI.

### Verification evidence recorded
- Laravel migrations reported as executed.
- Role-permission counts queried in Tinker: Admin 29, Manager 16, Staff 9.
- Password hash check for the seeded admin account returned true.
- Login API was initially returning 401 due to an incorrect password-check condition; the condition was corrected and login then worked.
- User reported that all current routes work through the API documentation UI.

### Not yet verified / not claimed
- Automated authentication feature tests.
- Full frontend login integration.
- Production deployment configuration.
- Customer/product/order modules.

### Suggested commit
```bash
git add .
git commit -m "feat: implement authentication and RBAC foundation"
```

Only record this commit as completed after checking `git log -1` and `git status`.
