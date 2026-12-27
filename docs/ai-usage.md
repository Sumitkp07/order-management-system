# AI Usage Disclosure

## 1. AI Tools Used

- ChatGPT

ChatGPT was used as an assistance tool during the development of this Order Management System.

AI assistance was used for technical guidance, problem-solving, debugging discussions, code review, and documentation.

## 2. Areas Where AI Assistance Was Used

### Requirement Analysis and Planning

- Breaking the assessment requirements into manageable implementation phases.
- Understanding functional and technical requirements.
- Discussing application architecture and development priorities.
- Identifying important business rules and edge cases.

### Architecture and Database Design

- Discussing Laravel application structure and separation of concerns.
- Reviewing authentication and role-based authorization approaches.
- Discussing database relationships and order management workflows.
- Reviewing transaction boundaries and inventory consistency.

### Backend Development

- Discussing Laravel controllers, Form Requests, API Resources, Policies, and Service classes.
- Reviewing REST API contracts and validation rules.
- Debugging authentication and authorization issues.
- Reviewing order lifecycle and inventory handling logic.
- Identifying possible edge cases in critical operations.

### Frontend Development

- Discussing React component structure and feature organization.
- Reviewing API integration and TanStack Query usage.
- Discussing form validation and error handling.
- Reviewing loading, empty, and error states.

### Testing and Debugging

- Analyzing terminal output and test failures.
- Identifying potential bugs and edge cases.
- Reviewing backend feature test scenarios.
- Discussing API and frontend verification steps.

### Documentation

- Drafting and reviewing README content.
- Preparing architecture documentation.
- Documenting technical decisions and known limitations.
- Preparing this AI usage disclosure.

## 3. AI-Generated Suggestions and Code

ChatGPT provided implementation suggestions, code examples, debugging guidance, and documentation drafts during development.

Suggested code and technical approaches were reviewed and adapted to the actual project structure, Laravel version, API contracts, and assessment requirements.

AI-generated suggestions were not treated as automatically correct or production-ready.

## 4. Manual Implementation and Review

The developer remained responsible for the final application and its implementation.

Manual work included:

- Integrating and adapting implementation suggestions into the existing project.
- Reviewing controllers, services, models, requests, and API responses.
- Verifying authentication and role-based authorization.
- Testing order lifecycle transitions.
- Verifying inventory deduction and restoration behavior.
- Reviewing database consistency and financial calculations.
- Running backend tests and frontend production builds.
- Manually testing important frontend workflows.
- Reviewing and updating project documentation.

## 5. Significant Debugging and Corrections

The following issues were identified and corrected during development:

- Corrected the login password verification condition after API testing showed valid credentials were being rejected.
- Reviewed and corrected API authentication documentation configuration.
- Verified role and permission mappings against seeded database records.
- Corrected product stock casting and order deletion restrictions.
- Reviewed inventory update logic to prevent inconsistent stock changes.
- Verified that invalid order status transitions are rejected.
- Verified that cancellation restores deducted stock without duplicate restoration.
- Reviewed API response structures and frontend integration.

## 6. Verification

The final implementation was verified through:

- Laravel backend feature tests.
- API testing during development.
- Manual testing of authentication and role-based access.
- Manual testing of customer, product, and order workflows.
- Manual verification of order status transitions and inventory behavior.
- Frontend production build.

The latest verified backend test run reported 57 passing tests.

Frontend automated component tests are not included in the current implementation.

## 7. Developer Responsibility

AI tools were used only as development assistance.

The developer is responsible for understanding, reviewing, testing, and maintaining the submitted code.

All final architectural and implementation decisions remain the developer's responsibility.

The developer can explain the application's architecture, database design, API implementation, authorization, order lifecycle, inventory handling, and technical trade-offs during the assessment review.