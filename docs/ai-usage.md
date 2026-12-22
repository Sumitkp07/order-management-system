# AI Usage Disclosure

AI tools are allowed and encouraged by the assessment. This document records the intended transparent use of AI assistance.

## Tools used
- ChatGPT for requirement analysis, architecture mentoring, implementation guidance, debugging discussion, and documentation drafting.

Add any other tools actually used (for example Cursor, Claude, Copilot, Gemini) before submission. Do not list a tool unless it was used.

## Areas where AI assistance was used
- Breaking the assessment into implementation phases.
- Discussing Laravel project structure, RBAC schema, and authentication flow.
- Explaining Sanctum token authentication and API documentation configuration.
- Troubleshooting implementation issues based on observed terminal/API output.
- Drafting technical documentation and README content.

## Developer responsibility and review
The developer is responsible for every line of submitted code. AI-generated suggestions are reviewed against the actual application, adapted where necessary, and tested locally. No implementation should be described as verified unless the corresponding command, test, or API request has actually been run.

## Significant manual verification / correction
- A login password-check condition was corrected after API testing showed valid credentials were rejected.
- The Scramble Bearer authentication configuration was checked in Laravel configuration and the generated OpenAPI document.
- Role-permission mappings were queried to verify the seeded permission counts.

Update this file if additional AI tools, generated code, or substantial AI-assisted changes are used during later days.
