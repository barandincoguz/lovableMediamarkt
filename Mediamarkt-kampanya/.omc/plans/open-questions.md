# Open Questions

## product-crud-admin-panel - 2026-04-19
- [ ] Slug collision handling: append numeric suffix or random string when duplicate slug detected? — Affects createProduct service logic
- [ ] Gallery images input UX: comma-separated text field vs dynamic add/remove URL list? — Affects ProductFormModal complexity
- [ ] Price input format: should users enter EUR (decimal) or cents (integer)? — Affects form validation and display logic
- [ ] Should existing session API routes (`/api/panel/sessions`) be retrofitted with `isPanelAuthorized()` auth checks in this work or a separate task? — Security gap in current codebase
