# Project guidance

This repository is used for AMDS Mobile Automation. Keep this file as the durable handoff for future ChatGPT/Codex sessions, including when the user switches to their office ChatGPT account.

## Working with the user

- Treat this repository and its current contents as the source of truth; do not assume a previous account's chat history will be available.
- Before making changes, inspect the relevant files and preserve existing project conventions.
- Keep this file current when the user establishes durable project preferences, workflows, or environment details. Record only information useful to future work; do not store passwords, tokens, or other secrets.
- For changes, summarize the files changed and any verification performed.

## Automation preferences

- Keep framework code and scenario wording direct and easy to follow; screen state checks should match what the app visibly displays.
- Keep helpers small and shared; configure test accounts/device IDs through environment variables.
- Fixed OTP `123456` is opt-in only for an exact matching designated test mobile account or email account; the backend must support it. Do not record account values here.
- `AMDS_RESET_APP_DATA` applies to Login Suite sessions; dashboard suites must preserve saved sign-in and app data.
- Defer CI/CD pipeline integration until requested. Keep physical-device runs serial.
- Local test data lives in ignored `test-data/local.json`; keep only placeholders in `test-data/example.json`. Environment variables take precedence.
- SMS extraction must not depend on a specific brand or message template. Never log inbox bodies or OTP values.

## Planned login coverage

- Email coverage includes first-time password setup and OTP, email password sign-in, and OTP-based password reset. Successful flows should land on the dashboard and preserve the saved session for Dashboard Suite. Add MPIN after its app screen and transition are available; do not add incomplete placeholders.
