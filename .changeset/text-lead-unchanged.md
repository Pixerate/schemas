---
"@pixerate/schemas": minor
---

Text lead v1: add `acceptsUnchanged` to `JazzTextLeadRequestSchema` and `unchanged` to `JazzTextLeadResponseSchema` (and the generated Swift `TextLeadRequest` / `TextLeadResponse`). A client that sends `acceptsUnchanged: true` understands a response with `unchanged: true`, which means "keep your current genre, palette and disabled rules, no suggestions"; the response still carries placeholder `genre` / `palette` / `why` so older parsers accept it. Servers may skip their model call and answer `unchanged` only when the request set the flag; older clients, which rebuild their settings from every response, keep getting a full answer.
